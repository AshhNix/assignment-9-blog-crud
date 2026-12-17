import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import './App.css'

const fallback = [
  { id: 1, title: 'The Future of Frontend', category: 'Technology', author: 'Maya Chen', excerpt: 'How component systems are reshaping digital products.', body: 'Modern frontend architecture favors composable, accessible components and thoughtful state boundaries.', date: '2026-12-10' },
  { id: 2, title: 'A Better Morning Routine', category: 'Lifestyle', author: 'Leo Martin', excerpt: 'Small rituals that make busy mornings calmer.', body: 'Prepare the essentials the night before and protect ten quiet minutes for your own priorities.', date: '2026-12-08' },
  { id: 3, title: 'Designing for Everyone', category: 'Design', author: 'Aisha Patel', excerpt: 'Accessibility is a design advantage.', body: 'Inclusive interfaces begin with clear hierarchy, keyboard support, readable contrast and resilient layouts.', date: '2026-12-04' },
]
const empty = { title: '', category: 'Technology', author: '', excerpt: '', body: '', date: new Date().toISOString().slice(0,10) }
const api = axios.create({ baseURL: 'http://localhost:5001', timeout: 1200 })

function App() {
  const [posts, setPosts] = useState(() => JSON.parse(localStorage.getItem('blog-posts') || 'null') || fallback)
  const [form, setForm] = useState(empty), [editing, setEditing] = useState(null), [search, setSearch] = useState(''), [category, setCategory] = useState('All'), [offline, setOffline] = useState(false)
  useEffect(() => { api.get('/posts').then(r => { setPosts(r.data); setOffline(false) }).catch(() => setOffline(true)) }, [])
  useEffect(() => localStorage.setItem('blog-posts', JSON.stringify(posts)), [posts])
  const filtered = useMemo(() => posts.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.author} ${p.excerpt}`.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.id-a.id), [posts, category, search])
  async function save(e) {
    e.preventDefault()
    try {
      if (editing) { const r = await api.put(`/posts/${editing}`, form); setPosts(v => v.map(p => p.id === editing ? r.data : p)) }
      else { const r = await api.post('/posts', form); setPosts(v => [r.data, ...v]) }
    } catch { const entry = { ...form, id: editing || Date.now() }; setPosts(v => editing ? v.map(p => p.id === editing ? entry : p) : [entry, ...v]); setOffline(true) }
    setForm(empty); setEditing(null)
  }
  async function remove(id) {
    try { await api.delete(`/posts/${id}`) } catch { setOffline(true) }
    setPosts(v => v.filter(p => p.id !== id))
  }
  function edit(p) { setEditing(p.id); setForm({ ...p }) }
  return <main className="app">
    <header><div><p>Stories & ideas</p><h1>Blog Studio</h1></div><span className={offline ? 'status offline' : 'status'}>{offline ? 'Offline fallback active' : 'JSON Server connected'}</span></header>
    <section className="toolbar"><input placeholder="Search posts..." value={search} onChange={e=>setSearch(e.target.value)} /><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{['Technology','Lifestyle','Design','Business'].map(x=> <option key={x}>{x}</option>)}</select></section>
    <section className="layout"><form className="card" onSubmit={save}><h2>{editing ? 'Edit post' : 'Create post'}</h2>{['title','author','excerpt','body'].map(key => key === 'body' ? <textarea key={key} required placeholder="Article body" value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/> : <input key={key} required placeholder={key[0].toUpperCase()+key.slice(1)} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>)}<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Technology','Lifestyle','Design','Business'].map(x=><option key={x}>{x}</option>)}</select><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><button>Publish post</button></form>
      <div className="posts">{filtered.map(p=> <article className="card" key={p.id}><small>{p.category} · {p.date}</small><h2>{p.title}</h2><p>{p.excerpt}</p><div className="meta">By {p.author}<span><button onClick={()=>edit(p)}>Edit</button><button onClick={()=>remove(p.id)}>Delete</button></span></div></article>)}</div>
    </section>
  </main>
}
export default App
