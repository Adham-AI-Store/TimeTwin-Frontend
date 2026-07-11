import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, ArrowRight, BarChart3, Bot, Brain, CalendarDays, Check, ChevronRight, Command,
  Download, Globe2, HelpCircle, Home, Languages, LayoutDashboard, Lock, Mail, Menu, Play,
  Plus, Settings, Shield, Sparkles, Star, Target, Trash2, User, X, Zap
} from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

type Lang = 'en' | 'ar';
type Theme = 'dark' | 'light' | 'system';
type Metric = { id: number; label: string; value: string; change: string; series: number[]; icon: string };
type Task = { id: number; title: string; type: string; priority: string; due_date: string; progress: number; notes: string; completed: boolean };
type EventItem = { id: number; title: string; starts_at: string; category: string; duration_minutes: number };
type NotificationItem = { id: number; title: string; body: string; read: boolean; created_at: string };
type ChatMessage = { id: number; role: 'user' | 'assistant'; message: string; created_at: string };
type Simulation = { id: number; scenario: string; hours_saved: number; confidence: number; recommendation: string; created_at: string };
type Report = { id: number; title: string; format: string; status: string; created_at: string };
type Plan = { id: number; name: string; price: string; description: string; features: string[]; highlighted: boolean };
type Faq = { id: number; question: string; answer: string };
type Testimonial = { id: number; name: string; role: string; quote: string; rating: number };
type Roadmap = { id: number; title: string; status: string; description: string };
type SaaSUser = { id: number; name: string; email: string; role: string; plan: string; status: string; productivity_score: number };

const tr = {
  en: {
    product: 'TimeTwin AI', navHome: 'Home', navDashboard: 'Dashboard', pricing: 'Pricing', faq: 'FAQ', contact: 'Contact', login: 'Sign in', getStarted: 'Start free',
    heroTitle: 'Your AI twin for compounding time, focus, and outcomes.',
    heroBody: 'TimeTwin AI learns your energy, habits, meetings, goals, and study patterns to simulate better schedules and automate high-leverage productivity decisions.',
    dashboard: 'Command Center', workspace: 'AI Simulation', chat: 'AI Assistant', settings: 'Settings', profile: 'Profile', admin: 'Admin',
    addTask: 'Add focus item', save: 'Save', export: 'Export report', theme: 'Theme', accent: 'Accent', language: 'Language', notifications: 'Notifications'
  },
  ar: {
    product: 'تايم توين AI', navHome: 'الرئيسية', navDashboard: 'لوحة التحكم', pricing: 'الأسعار', faq: 'الأسئلة', contact: 'تواصل', login: 'دخول', getStarted: 'ابدأ مجاناً',
    heroTitle: 'توأمك الذكي لمضاعفة الوقت والتركيز والنتائج.',
    heroBody: 'يتعلم TimeTwin AI طاقتك وعاداتك واجتماعاتك وأهدافك ليحاكي جداول أفضل ويؤتمت قرارات الإنتاجية عالية الأثر.',
    dashboard: 'مركز القيادة', workspace: 'محاكاة الذكاء', chat: 'المساعد الذكي', settings: 'الإعدادات', profile: 'الملف الشخصي', admin: 'الإدارة',
    addTask: 'إضافة عنصر تركيز', save: 'حفظ', export: 'تصدير تقرير', theme: 'المظهر', accent: 'لون التمييز', language: 'اللغة', notifications: 'الإشعارات'
  }
};

const accents = ['#5B8CFF', '#8B5CF6', '#14B8A6', '#F97316', '#EC4899'];

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function useApi<T>(url: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetchData = async () => {
    setLoading(true); setError('');
    try { setData(await api<T>(url)); } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [url]);
  return { data, loading, error, refetch: fetchData, setData };
}

function Shell({ children, lang, setLang, theme, setTheme, accent, setAccent }: { children: React.ReactNode; lang: Lang; setLang: (l: Lang) => void; theme: Theme; setTheme: (t: Theme) => void; accent: string; setAccent: (a: string) => void }) {
  const t = tr[lang];
  const [open, setOpen] = useState(false);
  const nav = [
    ['/', t.navHome, Home], ['/dashboard', t.navDashboard, LayoutDashboard], ['/workspace', t.workspace, Brain], ['/chat', t.chat, Bot], ['/pricing', t.pricing, Sparkles], ['/faq', t.faq, HelpCircle], ['/contact', t.contact, Mail]
  ] as const;
  return <div className="min-h-screen overflow-hidden bg-slate-950 text-slate-100 transition-colors light:bg-slate-50 light:text-slate-950">
    <AnimatedBg accent={accent} />
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl light:bg-white/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-6">
        <Link to="/" className="group flex items-center gap-3 font-semibold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/10 shadow-glow"><Command className="h-5 w-5" style={{ color: accent }} /></span>
          <span className="text-lg">{t.product}</span>
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {nav.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `rounded-full px-4 py-2 text-sm transition ${isActive ? 'bg-white/12 text-white light:bg-slate-900 light:text-white' : 'text-slate-300 hover:bg-white/8 hover:text-white light:text-slate-600 light:hover:bg-slate-100'}`}><span className="inline-flex items-center gap-2"><Icon className="h-4 w-4" />{label}</span></NavLink>)}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <button aria-label="toggle language" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="icon-btn"><Languages className="h-4 w-4" /></button>
          <select aria-label="theme" value={theme} onChange={e => setTheme(e.target.value as Theme)} className="field w-28 py-2 text-sm"><option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option></select>
          <div className="flex rounded-full border border-white/10 bg-white/5 p-1">{accents.map(a => <button key={a} aria-label="accent" onClick={() => setAccent(a)} className="m-0.5 h-5 w-5 rounded-full ring-offset-2 ring-offset-slate-950" style={{ backgroundColor: a, outline: accent === a ? '2px solid white' : 'none' }} />)}</div>
          <Link to="/login" className="btn-ghost">{t.login}</Link><Link to="/dashboard" className="btn-primary" style={{ '--accent': accent } as React.CSSProperties}>{t.getStarted}</Link>
        </div>
        <button className="icon-btn lg:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="grid gap-2 border-t border-white/10 px-4 py-4 lg:hidden">{nav.map(([to, label, Icon]) => <Link onClick={() => setOpen(false)} key={to} to={to} className="flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-3"><Icon className="h-4 w-4" />{label}</Link>)}<Link to="/login" className="btn-primary text-center" style={{ '--accent': accent } as React.CSSProperties}>{t.login}</Link></div>}
    </nav>
    <main className="relative z-10">{children}</main>
  </div>;
}

function AnimatedBg({ accent }: { accent: string }) {
  return <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
    <div className="absolute left-1/2 top-[-20%] h-[520px] w-[720px] -translate-x-1/2 rounded-full blur-3xl animate-pulse-slow" style={{ background: `radial-gradient(circle, ${accent}55, transparent 65%)` }} />
    <div className="absolute bottom-0 right-0 h-[380px] w-[420px] rounded-full bg-purple-600/20 blur-3xl" />
    <div className="absolute inset-0 bg-grid opacity-30" />
  </div>;
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) { return <div className={`glass-card ${className}`}>{children}</div>; }
function Loading() { return <div className="grid min-h-52 place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-blue-400" /></div>; }
function ErrorState({ message, retry }: { message: string; retry?: () => void }) { return <Card className="border-red-400/30 bg-red-500/10"><p className="text-red-200">{message}</p>{retry && <button className="btn-ghost mt-3" onClick={retry}>Retry</button>}</Card>; }

function Landing({ lang, accent }: { lang: Lang; accent: string }) {
  const t = tr[lang];
  const metrics = useApi<Metric[]>('/api/metrics', []);
  const testimonials = useApi<Testimonial[]>('/api/content?resource=testimonials', []);
  const roadmap = useApi<Roadmap[]>('/api/content?resource=roadmap', []);
  const chartData = useMemo(() => ({ labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], datasets: [{ label: 'Focus velocity', data: metrics.data[0]?.series || [12, 18, 21, 28, 35, 42], borderColor: accent, backgroundColor: `${accent}22`, fill: true, tension: .45 }] }), [metrics.data, accent]);
  return <>
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-6 lg:py-24">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col justify-center">
        <div className="badge mb-6"><Sparkles className="h-4 w-4" /> AI-native productivity operating system</div>
        <h1 className="max-w-4xl text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">{t.heroTitle}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 light:text-slate-600">{t.heroBody}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link to="/dashboard" className="btn-primary px-6 py-3" style={{ '--accent': accent } as React.CSSProperties}>Launch dashboard <ArrowRight className="h-4 w-4" /></Link><Link to="/workspace" className="btn-ghost px-6 py-3"><Play className="h-4 w-4" /> Watch AI simulation</Link></div>
        <div className="mt-10 grid grid-cols-3 gap-3">{metrics.loading ? [1,2,3].map(i => <div key={i} className="h-24 animate-pulse rounded-3xl bg-white/5" />) : metrics.data.slice(0,3).map(m => <Card key={m.id}><p className="text-2xl font-semibold">{m.value}</p><p className="mt-1 text-sm text-slate-400">{m.label}</p><p className="mt-2 text-xs text-emerald-300">{m.change}</p></Card>)}</div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .1 }} className="relative">
        <Card className="p-4 shadow-2xl"><div className="mb-4 flex items-center justify-between"><div><p className="text-sm text-slate-400">Live Twin Forecast</p><h3 className="text-xl font-semibold">Focus trajectory</h3></div><Badge color="emerald">Realtime</Badge></div><div className="h-72"><Line data={chartData} options={chartOptions} /></div></Card>
        <Card className="absolute -bottom-8 left-4 right-4 p-4 md:left-auto md:w-80"><div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-500/20"><Bot /></span><div><p className="font-medium">AI recommendation</p><p className="text-sm text-slate-400">Move admin work after 3 PM and recover 4.2 focus hours this week.</p></div></div></Card>
      </motion.div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6"><SectionTitle eyebrow="Platform" title="Everything your future self needs to win the week" /><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{[['Twin simulations', Brain], ['Goal & study tracking', Target], ['Calendar intelligence', CalendarDays], ['Executive analytics', BarChart3]].map(([label, Icon]) => <Card key={String(label)} className="group p-6 transition hover:-translate-y-1 hover:border-blue-400/40"><Icon className="mb-8 h-8 w-8" style={{ color: accent }} /><h3 className="text-xl font-semibold">{String(label)}</h3><p className="mt-3 text-sm leading-6 text-slate-400">Enterprise-grade workflows, beautiful automation, and context-aware nudges designed for high-performance teams.</p></Card>)}</div></section>
    <section className="mx-auto grid max-w-7xl gap-4 px-4 py-16 lg:grid-cols-3 lg:px-6">{testimonials.loading ? <Loading /> : testimonials.data.map(item => <Card key={item.id} className="p-6"><div className="mb-4 flex gap-1 text-yellow-300">{Array.from({ length: item.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div><p className="text-slate-300 light:text-slate-700">“{item.quote}”</p><p className="mt-5 font-semibold">{item.name}</p><p className="text-sm text-slate-400">{item.role}</p></Card>)}</section>
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6"><SectionTitle eyebrow="Roadmap" title="Built like a serious SaaS company" /><div className="grid gap-4 md:grid-cols-3">{roadmap.data.map(r => <Card key={r.id} className="p-6"><Badge color={r.status === 'Live' ? 'emerald' : r.status === 'Beta' ? 'blue' : 'purple'}>{r.status}</Badge><h3 className="mt-5 text-xl font-semibold">{r.title}</h3><p className="mt-3 text-sm text-slate-400">{r.description}</p></Card>)}</div></section>
    <CTA accent={accent} />
  </>;
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) { return <div className="mb-8"><p className="mb-2 text-sm font-semibold uppercase tracking-[.24em] text-blue-300">{eyebrow}</p><h2 className="max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">{title}</h2></div>; }
function Badge({ children, color = 'blue' }: { children: React.ReactNode; color?: string }) { const map: Record<string,string> = { emerald: 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30', blue: 'bg-blue-500/15 text-blue-200 ring-blue-400/30', purple: 'bg-purple-500/15 text-purple-200 ring-purple-400/30' }; return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs ring-1 ${map[color] || map.blue}`}>{children}</span>; }
const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(148,163,184,.08)' }, ticks: { color: '#94a3b8' } }, y: { grid: { color: 'rgba(148,163,184,.08)' }, ticks: { color: '#94a3b8' } } } };

function Dashboard({ lang, accent }: { lang: Lang; accent: string }) {
  const metrics = useApi<Metric[]>('/api/metrics', []);
  const tasks = useApi<Task[]>('/api/tasks', []);
  const events = useApi<EventItem[]>('/api/calendar', []);
  const notifications = useApi<NotificationItem[]>('/api/notifications', []);
  const reports = useApi<Report[]>('/api/reports', []);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const addTask = async () => { if (!title.trim()) return setError('Please enter a focus item.'); setError(''); await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title, type: 'task', priority: 'High', due_date: new Date(Date.now()+86400000).toISOString(), progress: 10, notes: 'Created from dashboard quick add.' }) }); setTitle(''); tasks.refetch(); };
  const toggleTask = async (task: Task) => { await api('/api/tasks', { method: 'PUT', body: JSON.stringify({ id: task.id, completed: !task.completed, progress: task.completed ? 60 : 100 }) }); tasks.refetch(); };
  const createReport = async () => { await api('/api/reports', { method: 'POST', body: JSON.stringify({ title: 'Weekly productivity board export', format: 'PDF', status: 'Ready' }) }); reports.refetch(); };
  const line = { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets: metrics.data.slice(0,2).map((m,i) => ({ label: m.label, data: m.series, borderColor: i ? '#a855f7' : accent, backgroundColor: `${i ? '#a855f7' : accent}22`, fill: true, tension:.42 })) };
  const donut = { labels: ['Deep work','Meetings','Learning','Recovery'], datasets: [{ data: [42, 22, 20, 16], backgroundColor: [accent, '#8b5cf6', '#14b8a6', '#f97316'], borderWidth: 0 }] };
  if (metrics.error || tasks.error) return <Page><ErrorState message={metrics.error || tasks.error} retry={() => { metrics.refetch(); tasks.refetch(); }} /></Page>;
  return <Page><div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="badge mb-3"><Activity className="h-4 w-4" /> {tr[lang].dashboard}</p><h1 className="text-4xl font-semibold tracking-tight">Dashboard-first command center</h1><p className="mt-2 text-slate-400">Real-time focus intelligence, habit loops, calendar risk, and executive reporting.</p></div><button onClick={createReport} className="btn-primary" style={{ '--accent': accent } as React.CSSProperties}><Download className="h-4 w-4" />{tr[lang].export}</button></div>
    {metrics.loading ? <Loading /> : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{metrics.data.map(m => <Card key={m.id} className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-slate-400">{m.label}</p><Sparkles className="h-4 w-4" style={{ color: accent }} /></div><p className="mt-4 text-3xl font-semibold">{m.value}</p><p className="mt-2 text-sm text-emerald-300">{m.change}</p></Card>)}</div>}
    <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_.8fr]"><Card className="h-96 p-5"><h3 className="mb-4 text-xl font-semibold">Animated velocity chart</h3><Line data={line} options={chartOptions} /></Card><Card className="h-96 p-5"><h3 className="mb-4 text-xl font-semibold">Time allocation</h3><Doughnut data={donut} options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ color:'#94a3b8' } } } }} /></Card></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-semibold">Habits, goals & study tracker</h3><div className="flex gap-2"><input value={title} onChange={e => setTitle(e.target.value)} className="field" placeholder="Add a focus item" /><button onClick={addTask} className="icon-btn"><Plus /></button></div></div>{error && <p className="mb-3 text-sm text-red-300">{error}</p>}<div className="space-y-3">{tasks.loading ? <Loading /> : tasks.data.slice(0,8).map(task => <div key={task.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-4 md:flex-row md:items-center"><button onClick={() => toggleTask(task)} className={`h-5 w-5 rounded-full border ${task.completed ? 'bg-emerald-400 border-emerald-300' : 'border-slate-500'}`} /><div className="flex-1"><p className="font-medium">{task.title}</p><p className="text-sm text-slate-400">{task.type} • {task.priority} • {new Date(task.due_date).toLocaleDateString()}</p></div><div className="h-2 w-full rounded-full bg-white/10 md:w-36"><div className="h-full rounded-full" style={{ width: `${task.progress}%`, backgroundColor: accent }} /></div><button onClick={async () => { await api('/api/tasks', { method:'DELETE', body: JSON.stringify({ id: task.id }) }); tasks.refetch(); }} className="text-slate-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></div>)}</div></Card><Card className="p-5"><h3 className="mb-4 text-xl font-semibold">{tr[lang].notifications}</h3><div className="space-y-3">{notifications.data.slice(0,5).map(n => <button key={n.id} onClick={async () => { await api('/api/notifications', { method:'PUT', body: JSON.stringify({ id: n.id, read: true }) }); notifications.refetch(); }} className="w-full rounded-2xl border border-white/10 bg-white/[.04] p-3 text-left"><p className="font-medium">{!n.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-blue-400" />}{n.title}</p><p className="mt-1 text-sm text-slate-400">{n.body}</p></button>)}</div></Card></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2"><CalendarPanel events={events.data} refetch={events.refetch} /><ReportsPanel reports={reports.data} /></div>
  </Page>;
}

function CalendarPanel({ events, refetch }: { events: EventItem[]; refetch: () => void }) {
  const [title, setTitle] = useState('');
  const add = async () => { if (!title) return; await api('/api/calendar', { method:'POST', body: JSON.stringify({ title, starts_at: new Date(Date.now()+7200000).toISOString(), category: 'Focus', duration_minutes: 45 }) }); setTitle(''); refetch(); };
  return <Card className="p-5"><div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-semibold">Calendar intelligence</h3><CalendarDays /></div><div className="mb-4 flex gap-2"><input className="field flex-1" value={title} onChange={e => setTitle(e.target.value)} placeholder="Add calendar block" /><button className="btn-ghost" onClick={add}>Add</button></div><div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-400">{['M','T','W','T','F','S','S'].map((d,i)=><div key={`${d}${i}`}>{d}</div>)}{Array.from({length:21}).map((_,i)=><div key={i} className="min-h-16 rounded-2xl border border-white/10 bg-white/[.03] p-1 text-left"><span>{i+1}</span>{events[i%Math.max(events.length,1)] && i%3===0 && <p className="mt-1 truncate rounded bg-blue-500/20 px-1 py-0.5 text-[10px] text-blue-200">{events[i%events.length]?.title}</p>}</div>)}</div></Card>;
}
function ReportsPanel({ reports }: { reports: Report[] }) { return <Card className="p-5"><h3 className="mb-4 text-xl font-semibold">Export & report widgets</h3><div className="overflow-hidden rounded-2xl border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5 text-slate-400"><tr><th className="p-3">Report</th><th>Format</th><th>Status</th></tr></thead><tbody>{reports.slice(0,5).map(r => <tr key={r.id} className="border-t border-white/10"><td className="p-3">{r.title}</td><td>{r.format}</td><td><Badge color={r.status === 'Ready' ? 'emerald' : 'blue'}>{r.status}</Badge></td></tr>)}</tbody></table></div></Card>; }
function Page({ children }: { children: React.ReactNode }) { return <section className="mx-auto max-w-7xl px-4 py-10 lg:px-6">{children}</section>; }

function Workspace({ accent }: { accent: string }) {
  const sims = useApi<Simulation[]>('/api/simulations', []); const [scenario, setScenario] = useState('Compress meetings into two collaboration windows'); const [error, setError] = useState('');
  const run = async () => { if (!scenario.trim()) return setError('Describe a scenario first.'); setError(''); await api('/api/simulations', { method:'POST', body: JSON.stringify({ scenario, hours_saved: Math.floor(Math.random()*5)+3, confidence: Math.floor(Math.random()*10)+86 }) }); sims.refetch(); };
  return <Page><SectionTitle eyebrow="AI Simulation Workspace" title="Preview decisions before they consume your week" /><div className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]"><Card className="p-6"><label className="text-sm text-slate-400">Scenario</label><textarea value={scenario} onChange={e=>setScenario(e.target.value)} className="field mt-2 min-h-36 w-full" />{error && <p className="mt-2 text-sm text-red-300">{error}</p>}<button onClick={run} className="btn-primary mt-4" style={{ '--accent': accent } as React.CSSProperties}><Zap className="h-4 w-4" /> Run twin simulation</button><div className="mt-6 rounded-3xl border border-white/10 bg-white/[.03] p-4"><p className="mb-3 font-medium">Simulation modules</p>{['Meeting compression','Study streak optimizer','Goal tradeoff engine','Burnout risk model'].map(x=><p key={x} className="mb-2 flex items-center gap-2 text-sm text-slate-400"><Check className="h-4 w-4 text-emerald-300" />{x}</p>)}</div></Card><div className="space-y-4">{sims.loading ? <Loading /> : sims.data.map(s => <Card key={s.id} className="p-5"><div className="flex items-center justify-between"><Badge>{s.confidence}% confidence</Badge><button onClick={async()=>{await api('/api/simulations',{method:'DELETE', body: JSON.stringify({id:s.id})}); sims.refetch();}} className="text-slate-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></div><h3 className="mt-4 text-xl font-semibold">{s.scenario}</h3><p className="mt-3 text-slate-400">{s.recommendation}</p><p className="mt-4 text-emerald-300">+{s.hours_saved} hours saved/week</p></Card>)}</div></div></Page>;
}

function Chat({ accent }: { accent: string }) {
  const messages = useApi<ChatMessage[]>('/api/chat', []); const [text, setText] = useState(''); const [error, setError] = useState('');
  const send = async () => { if (!text.trim()) return setError('Ask TimeTwin a question.'); setError(''); await api('/api/chat', { method:'POST', body: JSON.stringify({ message: text }) }); setText(''); messages.refetch(); };
  return <Page><SectionTitle eyebrow="AI Chat Assistant" title="Ask your productivity twin what to do next" /><Card className="mx-auto max-w-4xl p-4"><div className="max-h-[560px] min-h-[420px] space-y-3 overflow-y-auto p-2">{messages.loading ? <Loading /> : messages.data.map(m => <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[80%] rounded-3xl px-4 py-3 ${m.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white/8 text-slate-100 light:bg-slate-100 light:text-slate-900'}`}><p className="text-sm">{m.message}</p></div></div>)}</div>{error && <p className="px-2 text-sm text-red-300">{error}</p>}<div className="mt-3 flex gap-2"><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') send();}} className="field flex-1" placeholder="Plan my week, optimize my habits, or export a report..." /><button onClick={send} className="btn-primary" style={{ '--accent': accent } as React.CSSProperties}>Send</button></div></Card></Page>;
}

function Pricing({ accent }: { accent: string }) { const plans = useApi<Plan[]>('/api/content?resource=plans', []); return <Page><SectionTitle eyebrow="Pricing" title="Simple plans for ambitious people and teams" />{plans.loading ? <Loading /> : <div className="grid gap-4 lg:grid-cols-3">{plans.data.map(p => <Card key={p.id} className={`p-6 ${p.highlighted ? 'border-blue-400/50 bg-blue-500/10' : ''}`}><h3 className="text-2xl font-semibold">{p.name}</h3><p className="mt-2 text-slate-400">{p.description}</p><p className="mt-6 text-4xl font-semibold">{p.price}</p><div className="mt-6 space-y-3">{p.features.map(f => <p key={f} className="flex gap-2 text-sm"><Check className="h-4 w-4 text-emerald-300" />{f}</p>)}</div><Link to="/login" className="btn-primary mt-8 w-full justify-center" style={{ '--accent': accent } as React.CSSProperties}>Choose {p.name}</Link></Card>)}</div>}</Page>; }
function FAQ() { const faqs = useApi<Faq[]>('/api/content?resource=faqs', []); return <Page><SectionTitle eyebrow="FAQ" title="Answers for operators, students, and teams" />{faqs.loading ? <Loading /> : <div className="grid gap-4 md:grid-cols-2">{faqs.data.map(f => <Card key={f.id} className="p-6"><h3 className="text-lg font-semibold">{f.question}</h3><p className="mt-3 text-slate-400">{f.answer}</p></Card>)}</div>}</Page>; }
function Contact({ accent }: { accent: string }) { const [form, setForm] = useState({ name:'', email:'', company:'', message:'' }); const [sent,setSent]=useState(false); const [error,setError]=useState(''); const submit=async(e:React.FormEvent)=>{e.preventDefault(); if(!form.name||!form.email||!form.message) return setError('Name, email, and message are required.'); setError(''); await api('/api/contact',{method:'POST', body:JSON.stringify(form)}); setSent(true); setForm({name:'', email:'', company:'', message:''});}; return <Page><div className="grid gap-6 lg:grid-cols-2"><div><SectionTitle eyebrow="Contact" title="Talk to TimeTwin AI sales and success" /><p className="text-slate-400">Request onboarding, enterprise security details, Arabic localization, or custom productivity analytics.</p></div><Card className="p-6"><form onSubmit={submit} className="space-y-4"><input className="field w-full" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input className="field w-full" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input className="field w-full" placeholder="Company" value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/><textarea className="field min-h-32 w-full" placeholder="Message" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>{error&&<p className="text-sm text-red-300">{error}</p>}{sent&&<p className="text-sm text-emerald-300">Message sent. Our AI success team will reply soon.</p>}<button className="btn-primary" style={{ '--accent': accent } as React.CSSProperties}>Send message</button></form></Card></div></Page>; }

function Login({ accent }: { accent: string }) { const nav=useNavigate(); const [email,setEmail]=useState('demo@timetwin.ai'); const [password,setPassword]=useState('password123'); const [err,setErr]=useState(''); const submit=(e:React.FormEvent)=>{e.preventDefault(); if(!email.includes('@')||password.length<6) return setErr('Use a valid email and at least 6 characters.'); localStorage.setItem('tt-session', email); nav('/dashboard'); }; return <Page><Card className="mx-auto max-w-md p-6"><div className="mb-6 text-center"><Lock className="mx-auto mb-3 h-10 w-10" style={{color:accent}}/><h1 className="text-3xl font-semibold">Welcome back</h1><p className="mt-2 text-sm text-slate-400">Demo auth screen for TimeTwin AI workspace access.</p></div><form onSubmit={submit} className="space-y-4"><input className="field w-full" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input className="field w-full" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />{err&&<p className="text-sm text-red-300">{err}</p>}<button className="btn-primary w-full justify-center" style={{ '--accent': accent } as React.CSSProperties}>Sign in</button></form><div className="my-5 text-center text-sm text-slate-500">or</div><button onClick={()=>nav('/dashboard')} className="btn-ghost w-full justify-center"><Globe2 className="h-4 w-4" /> Continue with Google</button></Card></Page>; }
function SettingsPage({ lang,setLang,theme,setTheme,accent,setAccent }:{lang:Lang;setLang:(l:Lang)=>void;theme:Theme;setTheme:(t:Theme)=>void;accent:string;setAccent:(a:string)=>void}) { return <Page><SectionTitle eyebrow="Settings" title="Personalize your operating system" /><Card className="max-w-3xl p-6"><div className="space-y-5"><label className="block"><span>{tr[lang].language}</span><select className="field mt-2 w-full" value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="en">English</option><option value="ar">العربية</option></select></label><label className="block"><span>{tr[lang].theme}</span><select className="field mt-2 w-full" value={theme} onChange={e=>setTheme(e.target.value as Theme)}><option value="system">System</option><option value="dark">Dark</option><option value="light">Light</option></select></label><div><span>{tr[lang].accent}</span><div className="mt-2 flex gap-2">{accents.map(a=><button key={a} onClick={()=>setAccent(a)} className="h-10 w-10 rounded-2xl" style={{backgroundColor:a, outline: accent===a?'2px solid white':'none'}} />)}</div></div></div></Card></Page>; }
function Profile() { const users=useApi<SaaSUser[]>('/api/content?resource=users',[]); const me=users.data[0]; return <Page><SectionTitle eyebrow="Profile" title="Your TimeTwin identity" />{users.loading?<Loading/>:<Card className="max-w-3xl p-6"><div className="flex items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-3xl bg-blue-500/20"><User className="h-10 w-10" /></div><div><h2 className="text-2xl font-semibold">{me?.name}</h2><p className="text-slate-400">{me?.email} • {me?.role}</p></div></div><div className="mt-6 grid gap-4 md:grid-cols-3"><Card>Plan: {me?.plan}</Card><Card>Status: {me?.status}</Card><Card>Score: {me?.productivity_score}</Card></div></Card>}</Page>; }
function Admin() { const users=useApi<SaaSUser[]>('/api/content?resource=users',[]); const contacts=useApi<any[]>('/api/contact',[]); return <Page><SectionTitle eyebrow="Admin" title="SaaS operations panel" /><div className="grid gap-4 lg:grid-cols-2"><Card className="p-5"><h3 className="mb-4 text-xl font-semibold">Users</h3><div className="space-y-2">{users.data.map(u=><div key={u.id} className="flex justify-between rounded-2xl bg-white/5 p-3"><span>{u.name}</span><Badge>{u.plan}</Badge></div>)}</div></Card><Card className="p-5"><h3 className="mb-4 text-xl font-semibold">Contact queue</h3><div className="space-y-2">{contacts.data.map(c=><div key={c.id} className="rounded-2xl bg-white/5 p-3"><p className="font-medium">{c.name} — {c.company}</p><p className="text-sm text-slate-400">{c.message}</p></div>)}</div></Card></div></Page>; }
function CTA({ accent }: { accent: string }) { return <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6"><Card className="overflow-hidden p-8 text-center md:p-12"><h2 className="mx-auto max-w-3xl text-3xl font-semibold md:text-5xl">Build a week your future self would choose.</h2><p className="mx-auto mt-4 max-w-2xl text-slate-400">Bring AI planning, analytics, chat, reports, and behavior design into one premium productivity platform.</p><Link to="/dashboard" className="btn-primary mt-8" style={{ '--accent': accent } as React.CSSProperties}>Open TimeTwin <ChevronRight className="h-4 w-4" /></Link></Card></section>; }
function NotFound() { return <Page><Card className="py-20 text-center"><h1 className="text-6xl font-semibold">404</h1><p className="mt-4 text-slate-400">This timeline does not exist yet.</p><Link to="/" className="btn-primary mt-8">Return home</Link></Card></Page>; }

function App() {
  const [lang,setLang]=useState<Lang>(() => (localStorage.getItem('tt-lang') as Lang) || 'en'); const [theme,setTheme]=useState<Theme>(() => (localStorage.getItem('tt-theme') as Theme) || 'dark'); const [accent,setAccent]=useState(() => localStorage.getItem('tt-accent') || accents[0]);
  useEffect(()=>{ localStorage.setItem('tt-lang',lang); document.documentElement.dir=lang==='ar'?'rtl':'ltr'; document.documentElement.lang=lang; },[lang]);
  useEffect(()=>{ localStorage.setItem('tt-theme',theme); const root=document.documentElement; const apply=()=>{ const dark=theme==='dark'||(theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches); root.classList.toggle('light', !dark); }; apply(); },[theme]);
  useEffect(()=>{ localStorage.setItem('tt-accent',accent); },[accent]);
  return <BrowserRouter><Shell lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} accent={accent} setAccent={setAccent}><Routes><Route path="/" element={<Landing lang={lang} accent={accent}/>}/><Route path="/dashboard" element={<Dashboard lang={lang} accent={accent}/>}/><Route path="/workspace" element={<Workspace accent={accent}/>}/><Route path="/chat" element={<Chat accent={accent}/>}/><Route path="/pricing" element={<Pricing accent={accent}/>}/><Route path="/faq" element={<FAQ/>}/><Route path="/contact" element={<Contact accent={accent}/>}/><Route path="/login" element={<Login accent={accent}/>}/><Route path="/settings" element={<SettingsPage lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} accent={accent} setAccent={setAccent}/>}/><Route path="/profile" element={<Profile/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<NotFound/>}/></Routes><FloatingDock /></Shell></BrowserRouter>;
}
function FloatingDock(){ const items=[['/dashboard',LayoutDashboard],['/chat',Bot],['/settings',Settings],['/profile',User],['/admin',Shield]] as const; return <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-white/10 bg-slate-950/75 p-2 shadow-2xl backdrop-blur-2xl light:bg-white/80">{items.map(([to,Icon])=><Link key={to} to={to} className="grid h-10 w-10 place-items-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white light:text-slate-600"><Icon className="h-4 w-4"/></Link>)}</div> }
export default App;
