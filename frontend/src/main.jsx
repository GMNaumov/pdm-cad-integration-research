import React, { useEffect, useId, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Icon } from './icons'
import { PreviewLink, PreviewProvider } from './link-preview'
import './style.css'

const sectionNames = {
  '01-integration-patterns': 'Подходы к интеграции',
  '02-vendor-analysis': 'Системы и интеграции',
  '03-own-system-concept': 'Концепция своей PDM',
  '04-tech-stack': 'Технологии сервиса'
}
const sectionName = node => sectionNames[node] ?? node
const flatten = nodes => nodes.flatMap(node => node.metadata ? [node] : flatten(node.children))
const terms = items => [...new Set(items)].sort()
const route = () => location.hash.slice(1) || '/docs/00-overview'

function useJson(url) {
  const [response, setResponse] = useState({})
  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    fetch(url, { signal: controller.signal }).then(async res => {
      if (!res.ok) throw new Error(res.status === 404 ? 'Документ не найден' : 'Ошибка загрузки: HTTP ' + res.status)
      return res.json()
    }).then(data => setResponse({ url, data })).catch(error => {
      if (!controller.signal.aborted) setResponse({ url, error: error.message })
    })
    return () => controller.abort()
  }, [url])
  return response.url === url ? response : {}
}

function Select({label, value, options, onChange, empty}) {
  const id = useId()
  return <div className="filter"><label htmlFor={id}>{label}</label>
    <select id={id} value={value} onChange={e => onChange(e.target.value)}>
      <option value="">{empty}</option>
      {options.map(option => <option key={option}>{option}</option>)}
    </select>
  </div>
}

function Tree({nodes, slug, tag}) {
  return nodes.map(node => {
    if (node.metadata) {
      if (tag && !node.metadata.tags.includes(tag)) return null
      return <a key={node.slug} className={'leaf ' + (slug === node.slug ? 'current' : '')}
        aria-current={slug === node.slug ? 'page' : undefined} href={'#/docs/' + node.slug}>
        <Icon name="document" /><span>{node.title}</span></a>
    }
    const visible = flatten(node.children).filter(item => !tag || item.metadata.tags.includes(tag))
    if (!visible.length) return null
    return <details className="folder" key={node.slug} open={!!tag || slug.startsWith(node.slug + '/') || undefined}>
      <summary><Icon name="chevron" /><span>{sectionName(node.title)}</span><small>{visible.length}</small></summary>
      <div><Tree nodes={node.children} slug={slug} tag={tag} /></div>
    </details>
  })
}

function Status({error}) {
  return <p role="status">{error || 'Загрузка…'}</p>
}

function Reader({slug, sources}) {
  const {data, error} = useJson('/api/docs/' + slug)
  if (!data) return <Status error={error} />
  const {metadata, markdown} = data
  const refs = metadata.sources.map(id => sources.find(source => source.id === id)).filter(Boolean)
  function link({href, children}) {
    let target = href
    if (href && !/^[a-z]+:/i.test(href) && href.endsWith('.md')) {
      const path = new URL(href, location.origin + '/docs/' + slug + '.md').pathname
      if (path.startsWith('/docs/')) target = '#' + path.slice(0, -3)
    }
    return <PreviewLink href={target}>{children}</PreviewLink>
  }
  return <>
    <div className="breadcrumb"><a href="#/docs/00-overview">Библиотека</a> <span>/</span> {slug.includes('/') ? sectionName(slug.split('/')[0]) : 'Обзор'}</div>
    <h1>{metadata.title}</h1>
    <div className="metadata"><b>{metadata.status === 'draft' ? 'Черновик' : metadata.status}</b>
      {metadata.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    <article><Markdown remarkPlugins={[remarkGfm]} components={{a: link}}>{markdown}</Markdown></article>
    {refs.length > 0 && <section className="refs"><h2>Источники</h2><p className="preview-hint">Наведите на ссылку или нажмите на значок глаза, чтобы узнать больше.</p>{refs.map(source =>
      <PreviewLink key={source.id} href={source.url} title={source.title} className="reference-link">{source.title}<Icon name="external" /></PreviewLink>)}</section>}
  </>
}

function Registry({sources}) {
  const [topic, setTopic] = useState('')
  const [system, setSystem] = useState('')
  const query = new URLSearchParams()
  if (topic) query.set('topic', topic)
  if (system) query.set('system', system)
  const filtered = useJson(query.size ? '/api/links?' + query : null)
  const result = query.size ? filtered.data : sources
  return <div className="layout">
    <aside><h2>Фильтры источников</h2>
      <Select label="Тема" value={topic} onChange={setTopic} options={terms(sources.flatMap(s => s.topics))} empty="Все темы" />
      <Select label="Система" value={system} onChange={setSystem} options={terms(sources.flatMap(s => s.systems))} empty="Все системы" />
    </aside>
    <main id="main-content" tabIndex="-1"><div className="breadcrumb"><a href="#/docs/00-overview">Библиотека</a> <span>/</span> Реестр</div><h1>Ссылки</h1>
      <p className="page-intro">Документация и публикации, на которые опирается исследование. В предпросмотре — описание и адрес источника.</p>
      {!result ? <Status error={filtered.error} /> : <>
        <p className="count">Найдено источников · {result.length}</p>
        {result.length === 0 && <p>Для этой темы и системы источников нет.</p>}
        {result.map(s => <section key={s.id} className="source"><small>{s.type}</small>
          <h2><PreviewLink href={s.url} title={s.title}>{s.title}<Icon name="external" /></PreviewLink></h2><p>{s.relevance}</p>
          {s.quote && <blockquote>{s.quote}</blockquote>}
          <div className="systems">{s.systems.join(' · ')}</div></section>)}
      </>}
    </main>
  </div>
}

function App() {
  const [path, setPath] = useState(route)
  const [tag, setTag] = useState('')
  const [navigationOpen, setNavigationOpen] = useState(false)
  const tree = useJson('/api/docs')
  const sources = useJson('/api/links')
  useEffect(() => {
    const navigate = () => { setPath(route()); setNavigationOpen(false); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const links = path === '/links'
  const slug = path.startsWith('/docs/') ? path.slice(6) : ''
  const docs = flatten(tree.data || [])
  const tabs = [['#/docs/' + (slug || '00-overview'), 'Документы', !links], ['#/links', 'Ссылки', links]]
  return <PreviewProvider sources={sources.data || []}>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>К содержимому статьи</a>
    <header><a className="brand" href="#/docs/00-overview"><Icon name="book" />Атлас интеграций</a>
      <nav aria-label="Разделы">{tabs.map(([href, label, active]) =>
        <a key={label} href={href} aria-current={active ? 'page' : undefined}>{label}</a>)}</nav>
      <span className="discipline">PDM / CAD</span>
    </header>
    {!tree.data || !sources.data ? <main id="main-content" tabIndex="-1"><Status error={tree.error || sources.error} /></main> :
      links ? <Registry sources={sources.data} /> : <div className="layout"><aside className="document-sidebar">
        <div className="aside-title"><h2>Содержание</h2><small>{docs.length}</small></div>
        <button className="navigation-toggle" aria-expanded={navigationOpen} aria-controls="document-navigation" onClick={() => setNavigationOpen(!navigationOpen)}>
          <Icon name="book" />Содержание <small>{docs.length}</small><Icon name="chevron" /></button>
        <div id="document-navigation" className={navigationOpen ? 'navigation-content is-open' : 'navigation-content'}>
        <Select label="Тег документа" value={tag} onChange={setTag} empty="Все теги"
          options={terms(docs.flatMap(doc => doc.metadata.tags))} />
        {tag && <button className="reset-filter" onClick={() => setTag('')}>Сбросить фильтр</button>}
        <nav aria-label="Дерево документов" onClick={event => { if (event.target.closest('a')) setNavigationOpen(false) }}><Tree nodes={tree.data} slug={slug} tag={tag} /></nav>
        </div>
      </aside><main id="main-content" tabIndex="-1">{slug ? <Reader slug={slug} sources={sources.data} /> : <Status error="Раздел не найден" />}</main></div>}
  </PreviewProvider>
}

createRoot(document.getElementById('root')).render(<App />)
