import React, { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons'

const PreviewContext = createContext(null)
const cache = new Map()

function linkLabel(children) {
  return React.Children.toArray(children).map(child => React.isValidElement(child) ? linkLabel(child.props.children) : String(child)).join('')
}

function excerpt(markdown) {
  const paragraph = markdown.split(/\n\s*\n/).find(text => !/^(#|\||```|>|[-*] )/.test(text.trim())) || ''
  const text = paragraph.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim()
  return text.length > 320 ? text.slice(0, 317).replace(/\s+\S*$/, '') + '…' : text
}

export function PreviewProvider({children, sources}) {
  const [active, setActive] = useState(null)
  const [document, setDocument] = useState(null)
  const [error, setError] = useState(false)
  const [position, setPosition] = useState({left: 16, top: 16})
  const timer = useRef()
  const card = useRef()
  const clear = () => window.clearTimeout(timer.current)
  const close = () => { clear(); setActive(null) }
  const show = item => {
    clear()
    setActive(item)
  }
  const schedule = item => { clear(); timer.current = window.setTimeout(() => show(item), 350) }
  const leave = () => {
    clear()
    timer.current = window.setTimeout(() => {
      if (!card.current?.contains(window.document.activeElement)) close()
    }, 220)
  }
  useEffect(() => {
    window.addEventListener('hashchange', close)
    return () => { clear(); window.removeEventListener('hashchange', close) }
  }, [])
  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    setDocument(null)
    setError(false)
    const slug = active.href.startsWith('#/docs/') ? active.href.slice(7) : null
    if (slug) {
      if (cache.has(slug)) setDocument(cache.get(slug))
      else fetch('/api/docs/' + slug, {signal: controller.signal}).then(res => {
        if (!res.ok) throw new Error('preview')
        return res.json()
      }).then(data => {
        if (!controller.signal.aborted) { cache.set(slug, data); setDocument(data) }
      }).catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    }
    return () => controller.abort()
  }, [active?.href])
  useEffect(() => {
    if (!active) return
    if (active.focus) card.current?.querySelector('button')?.focus()
    const place = () => {
      const rect = active.trigger.getBoundingClientRect()
      const height = card.current?.offsetHeight || 300
      const width = Math.min(380, window.innerWidth - 32)
      const below = rect.bottom + 10
      setPosition({
        left: Math.max(16, Math.min(rect.left, window.innerWidth - width - 16)),
        top: below + height <= window.innerHeight - 16 ? below : Math.max(16, rect.top - height - 10)
      })
    }
    place()
    const observer = new ResizeObserver(place)
    if (card.current) observer.observe(card.current)
    const dismiss = event => {
      if (event.key === 'Escape') {
        if (card.current?.contains(window.document.activeElement)) active.trigger.focus()
        close()
      }
    }
    const outside = event => {
      if (!card.current?.contains(event.target) && !active.trigger.closest('.preview-link')?.contains(event.target)) close()
    }
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', outside)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [active])

  const internal = active?.href.startsWith('#/docs/')
  const source = sources.find(source => source.url === active?.href)
  let domain = ''
  try { domain = new URL(active?.href).hostname } catch { /* Internal document. */ }
  return <PreviewContext.Provider value={{active, show, schedule, leave, close}}>
    {children}
    {active && createPortal(<div ref={card} id="link-preview" className="link-preview" style={position}
      role="dialog" aria-modal="false" aria-labelledby="preview-title" onMouseEnter={clear} onMouseLeave={leave}
      onFocus={clear} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) leave() }}>
      <div className="preview-top"><span>{internal ? 'Статья библиотеки' : 'Внешний источник'}</span>
        <button className="icon-button" aria-label="Закрыть предпросмотр" onClick={() => { active.trigger.focus(); close() }}><Icon name="close" /></button></div>
      <h2 id="preview-title">{(internal ? document?.metadata.title : source?.title) || active.title}</h2>
      {internal ? <>
        <p role="status">{document ? excerpt(document.markdown) || 'Откройте статью, чтобы прочитать материал.' : error ? 'Не удалось загрузить предпросмотр. Попробуйте открыть статью.' : 'Загрузка предпросмотра…'}</p>
        {document && <div className="preview-detail">{document.metadata.status === 'draft' ? 'Черновик' : document.metadata.status} · {document.metadata.tags.join(' · ')}</div>}
      </> : <>
        <div className="preview-domain">{domain}</div>
        <p>{source?.relevance || 'Для этой ссылки нет аннотации в реестре. Адрес можно проверить перед переходом.'}</p>
        {source && <div className="preview-detail">{[source.type, ...source.systems].join(' · ')}</div>}
        <div className="preview-url">{active.href}</div>
      </>}
      <a className="preview-open" href={active.href} onClick={close}>{internal ? 'Читать статью' : 'Открыть источник'}<Icon name={internal ? 'chevron' : 'external'} /></a>
    </div>, window.document.body)}
  </PreviewContext.Provider>
}

export function PreviewLink({href, children, title, className = ''}) {
  const context = useContext(PreviewContext)
  const id = useId()
  if (!href || (!href.startsWith('#/docs/') && !/^https?:\/\//i.test(href))) return <a href={href}>{children}</a>
  const label = title || linkLabel(children) || href
  const item = trigger => ({id, href, title: label, trigger})
  const expanded = context.active?.id === id
  return <span className={'preview-link ' + className}
    onMouseEnter={event => context.schedule(item(event.currentTarget.querySelector('button')))} onMouseLeave={context.leave}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) context.leave() }}>
    <a href={href} onClick={context.close}>{children}</a>
    <button className="preview-trigger icon-button" aria-label={'Предпросмотр: ' + label}
      aria-haspopup="dialog" aria-expanded={expanded} aria-controls={expanded ? 'link-preview' : undefined}
      onClick={event => expanded ? context.close() : context.show({...item(event.currentTarget), focus: true})}>
      <Icon name="eye" />
    </button>
  </span>
}
