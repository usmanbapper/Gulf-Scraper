import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import { Search, Bookmark, BriefcaseBusiness, MapPin, ExternalLink, LogOut, Plus, RefreshCw, GraduationCap, SlidersHorizontal, X, CheckCircle2, Clock3 } from 'lucide-react'
import './style.css'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = url && key ? createClient(url, key) : null

const demoJobs = [
  { id:'demo-1', title:'Primary Classroom Teacher', school:'Example International School', country:'UAE', city:'Dubai', subject:'Primary', level:'Primary', posted_at:null, closing_date:null, salary:null, qualification:'Not published', experience:'Not published', visa_status:'Not stated by school', application_url:'', description:'This is a sample preview only. Replace it with a vacancy verified on the school’s official recruitment page.', verification_status:'sample' },
  { id:'demo-2', title:'Mathematics Teacher', school:'Example Academy', country:'Saudi Arabia', city:'Riyadh', subject:'Mathematics', level:'Secondary', posted_at:null, closing_date:null, salary:null, qualification:'Not published', experience:'Not published', visa_status:'Not stated by school', application_url:'', description:'This is a sample preview only. It is not a real job vacancy.', verification_status:'sample' }
]

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState([])
  const [saved, setSaved] = useState([])
  const [applications, setApplications] = useState([])
  const [tab, setTab] = useState('jobs')
  const [country, setCountry] = useState('All countries')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [notice, setNotice] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadData()
  }, [session])

  async function loadData() {
    if (!supabase) return
    const [j, s, a] = await Promise.all([
      supabase.from('jobs').select('*').eq('verification_status','verified').order('created_at',{ascending:false}),
      supabase.from('saved_jobs').select('job_id'),
      supabase.from('applications').select('*').order('created_at',{ascending:false})
    ])
    if (j.error) setNotice(j.error.message)
    else setJobs(j.data || [])
    setSaved((s.data || []).map(x => x.job_id))
    setApplications(a.data || [])
  }

  async function login(e) {
    e.preventDefault(); setLoginBusy(true); setNotice('')
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword })
    if (error) setNotice(error.message)
    setLoginBusy(false)
  }

  async function logout() { await supabase.auth.signOut(); setSession(null); setJobs([]) }

  async function toggleSave(jobId) {
    if (!supabase || String(jobId).startsWith('demo-')) return
    if (saved.includes(jobId)) {
      const { error } = await supabase.from('saved_jobs').delete().eq('job_id',jobId)
      if (!error) setSaved(saved.filter(id => id !== jobId))
    } else {
      const { error } = await supabase.from('saved_jobs').insert({ job_id: jobId })
      if (!error) setSaved([...saved,jobId])
    }
  }

  async function addJob(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const payload = Object.fromEntries(form.entries())
    payload.verification_status = 'verified'
    const { error } = await supabase.from('jobs').insert(payload)
    if (error) setNotice(error.message)
    else { setShowAdd(false); setNotice('Job added.'); loadData() }
  }

  async function updateApplication(jobId, status) {
    if (!supabase) return
    const existing = applications.find(a => a.job_id === jobId)
    let result
    if (existing) result = await supabase.from('applications').update({status}).eq('id',existing.id)
    else result = await supabase.from('applications').insert({job_id:jobId,status})
    if (result.error) setNotice(result.error.message)
    else { setNotice('Application status saved.'); loadData() }
  }

  const visibleJobs = useMemo(() => {
    let list = jobs
    if (!supabase) list = demoJobs
    if (tab === 'saved') list = list.filter(j => saved.includes(j.id))
    if (tab === 'applied') list = list.filter(j => applications.some(a => a.job_id === j.id))
    if (country !== 'All countries') list = list.filter(j => j.country === country)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(j => [j.title,j.school,j.city,j.subject,j.country].some(v => (v || '').toLowerCase().includes(q)))
    }
    return list
  }, [jobs, saved, applications, tab, country, query])

  if (loading) return <div className="center-screen">Loading your dashboard…</div>
  if (!supabase) return <SetupScreen />
  if (!session) return <div className="login-wrap"><div className="login-card"><div className="brand-mark"><GraduationCap size={30}/></div><p className="eyebrow">PRIVATE JOB DASHBOARD</p><h1>Gulf Teaching Jobs</h1><p className="muted">Sign in to view verified teaching vacancies in the UAE and Saudi Arabia.</p><form onSubmit={login}><label>Email address<input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} required autoComplete="username"/></label><label>Password<input type="password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} required autoComplete="current-password"/></label><button className="primary full" disabled={loginBusy}>{loginBusy?'Signing in…':'Sign in'}</button></form>{notice && <p className="notice">{notice}</p>}<p className="tiny muted">Private access only. Account creation is disabled in this app.</p></div></div>

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><GraduationCap size={23}/></div><div><strong>Gulf Teaching Jobs</strong><small>UAE · Saudi Arabia</small></div></div><button className="icon-btn" onClick={logout} aria-label="Sign out"><LogOut size={19}/></button></header>
    <main className="content">
      <section className="welcome"><div><p className="eyebrow">YOUR PRIVATE JOB BOARD</p><h1>Find your next teaching role.</h1><p className="muted">Only vacancies marked as verified are shown here.</p></div><div className="welcome-icon"><BriefcaseBusiness size={28}/></div></section>
      <section className="stats"><div><span>Verified jobs</span><strong>{jobs.length}</strong></div><div><span>Saved jobs</span><strong>{saved.length}</strong></div><div><span>Applications</span><strong>{applications.length}</strong></div></section>
      <div className="search-row"><div className="searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search role, school or city"/></div><select value={country} onChange={e=>setCountry(e.target.value)} aria-label="Filter country"><option>All countries</option><option>UAE</option><option>Saudi Arabia</option></select></div>
      <nav className="tabs"><button className={tab==='jobs'?'active':''} onClick={()=>setTab('jobs')}>All jobs</button><button className={tab==='saved'?'active':''} onClick={()=>setTab('saved')}>Saved</button><button className={tab==='applied'?'active':''} onClick={()=>setTab('applied')}>Applications</button></nav>
      {notice && <div className="notice-bar" onClick={()=>setNotice('')}>{notice}<X size={15}/></div>}
      {!jobs.length && <div className="empty-state"><div className="empty-icon"><Search size={27}/></div><h2>No verified vacancies yet</h2><p>When verified jobs are added to your private database, they will appear here. We won't invent listings or treat unverified search results as confirmed vacancies.</p><button className="secondary" onClick={loadData}><RefreshCw size={16}/> Refresh jobs</button></div>}
      {visibleJobs.length>0 && <div className="job-list">{visibleJobs.map(job=><article className="job-card" key={job.id}><div className="job-top"><span className="country-tag">{job.country}</span><button className={`save-btn ${saved.includes(job.id)?'saved':''}`} onClick={()=>toggleSave(job.id)} aria-label="Save job"><Bookmark size={19} fill={saved.includes(job.id)?'currentColor':'none'}/></button></div><h2>{job.title}</h2><p className="school">{job.school}</p><div className="job-meta"><span><MapPin size={14}/>{job.city || 'Location not stated'}</span><span><GraduationCap size={14}/>{job.level || job.subject || 'Teaching'}</span></div><div className="job-bottom"><span className="verified"><CheckCircle2 size={14}/> Verified</span><button className="text-button" onClick={()=>setSelected(job)}>View details <ExternalLink size={14}/></button></div></article>)}</div>}
      <div className="admin-row"><span className="muted tiny">Private workspace</span><button className="secondary small" onClick={()=>setShowAdd(true)}><Plus size={15}/> Add verified job</button></div>
    </main>
    <footer>Gulf Teaching Jobs <span>·</span> Private dashboard</footer>
    {selected && <div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><span className="country-tag">{selected.country}</span><h2>{selected.title}</h2><p className="school">{selected.school} · {selected.city || 'Location not stated'}</p><div className="detail-grid"><div><small>Subject / level</small><strong>{selected.subject || selected.level || 'Not stated'}</strong></div><div><small>Salary</small><strong>{selected.salary || 'Not published'}</strong></div><div><small>Qualifications</small><strong>{selected.qualification || 'Not published'}</strong></div><div><small>Experience</small><strong>{selected.experience || 'Not published'}</strong></div><div><small>Visa / work permit</small><strong>{selected.visa_status || 'Not stated by school'}</strong></div><div><small>Closing date</small><strong>{selected.closing_date || 'Not published'}</strong></div></div><p>{selected.description || 'No further details supplied.'}</p>{selected.application_url && <a className="primary link-button" href={selected.application_url} target="_blank" rel="noreferrer">Official application page <ExternalLink size={16}/></a>}<label className="status-label">Application status<select value={applications.find(a=>a.job_id===selected.id)?.status || 'interested'} onChange={e=>updateApplication(selected.id,e.target.value)}><option value="interested">Interested</option><option value="applied">Applied</option><option value="interview">Interview</option><option value="rejected">Rejected</option><option value="offer">Offer received</option></select></label></div></div>}
    {showAdd && <div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal add-form" onSubmit={addJob} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setShowAdd(false)}><X/></button><h2>Add a verified vacancy</h2><p className="muted tiny">Only add jobs you have checked on the school's official recruitment page.</p><label>Job title<input name="title" required/></label><label>School<input name="school" required/></label><div className="form-two"><label>Country<select name="country"><option>UAE</option><option>Saudi Arabia</option></select></label><label>City<input name="city"/></label></div><div className="form-two"><label>Subject / level<input name="subject"/></label><label>Salary<input name="salary" placeholder="If published"/></label></div><label>Official application URL<input name="application_url" type="url"/></label><label>Qualifications<input name="qualification"/></label><label>Experience<input name="experience"/></label><label>Visa / work permit statement<input name="visa_status" placeholder="Only if explicitly stated"/></label><label>Closing date<input name="closing_date" placeholder="YYYY-MM-DD"/></label><label>Description<textarea name="description" rows="3"/></label><button className="primary full">Save verified job</button></form></div>}
  </div>
}

function SetupScreen(){return <div className="setup-wrap"><div className="setup-card"><div className="brand-mark"><GraduationCap size={28}/></div><p className="eyebrow">FIRST-TIME SETUP</p><h1>Connect your private database</h1><p>This app is ready for Supabase. Add your project URL and public anon key to a local <code>.env</code> file, then deploy it to Netlify.</p><ol><li>Create a Supabase project.</li><li>Run the SQL in <code>supabase/schema.sql</code>.</li><li>Disable public sign-ups and create your own user in Supabase Authentication.</li><li>Copy <code>.env.example</code> to <code>.env</code> and add your project details.</li></ol><p className="tiny muted">No jobs are shown until your private database is connected. Never put a Supabase service-role key in this app.</p></div></div>}

createRoot(document.getElementById('root')).render(<App />)
