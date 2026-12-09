import React, { useEffect, useId, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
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
        <span aria-hidden="true" className="page-icon" />{node.title}</a>
    }
    const visible = flatten(node.children).filter(item => !tag || item.metadata.tags.includes(tag))
    if (!visible.length) return null
    return <details className="folder" key={node.slug} open={!!tag || slug.startsWith(node.slug + '/') || undefined}>
      <summary>{sectionName(node.title)}<small>{visible.length}</small></summary>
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
    return <a href={target}>{children}</a>
  }
  return <>
    <div className="breadcrumb">Библиотека <span>/</span> {slug.includes('/') ? sectionName(slug.split('/')[0]) : 'Обзор'}</div>
    <h1>{metadata.title}</h1>
    <div className="metadata"><b>{metadata.status === 'draft' ? 'Черновик' : metadata.status}</b>
      {metadata.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    <article><Markdown remarkPlugins={[remarkGfm]} components={{a: link}}>{markdown}</Markdown></article>
    {refs.length > 0 && <section className="refs"><h2>Источники</h2>{refs.map(source =>
      <a key={source.id} href={source.url}>{source.title}<span aria-hidden="true">↗</span></a>)}</section>}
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
    <main><div className="breadcrumb">Библиотека <span>/</span> Реестр</div><h1>Ссылки</h1>
      {!result ? <Status error={filtered.error} /> : <>
        <p className="count">Найдено источников · {result.length}</p>
        {result.length === 0 && <p>Для этой темы и системы источников нет.</p>}
        {result.map(s => <section key={s.id} className="source"><small>{s.type}</small>
          <h2><a href={s.url}>{s.title} ↗</a></h2><p>{s.relevance}</p>
          {s.quote && <blockquote>{s.quote}</blockquote>}
          <div className="systems">{s.systems.join(' · ')}</div></section>)}
      </>}
    </main>
  </div>
}

function App() {
  const [path, setPath] = useState(route)
  const [tag, setTag] = useState('')
  const tree = useJson('/api/docs')
  const sources = useJson('/api/links')
  useEffect(() => {
    const navigate = () => { setPath(route()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const links = path === '/links'
  const slug = path.startsWith('/docs/') ? path.slice(6) : ''
  const docs = flatten(tree.data || [])
  const tabs = [['#/docs/' + (slug || '00-overview'), 'Документы', !links], ['#/links', 'Ссылки', links]]
  return <>
    <header><a className="brand" href="#/docs/00-overview"><i aria-hidden="true" />Атлас интеграций</a>
      <nav aria-label="Разделы">{tabs.map(([href, label, active]) =>
        <a key={label} href={href} aria-current={active ? 'page' : undefined}>{label}</a>)}</nav>
      <span className="discipline">PDM / CAD</span>
    </header>
    {!tree.data || !sources.data ? <main><Status error={tree.error || sources.error} /></main> :
      links ? <Registry sources={sources.data} /> : <div className="layout"><aside>
        <div className="aside-title"><h2>Содержание</h2><small>{docs.length}</small></div>
        <Select label="Тег документа" value={tag} onChange={setTag} empty="Все теги"
          options={terms(docs.flatMap(doc => doc.metadata.tags))} />
        <nav aria-label="Дерево документов"><Tree nodes={tree.data} slug={slug} tag={tag} /></nav>
      </aside><main>{slug ? <Reader slug={slug} sources={sources.data} /> : <Status error="Раздел не найден" />}</main></div>}
  </>
}

createRoot(document.getElementById('root')).render(<App />)
