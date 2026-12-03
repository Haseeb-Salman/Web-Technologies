import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Clock3, CheckCircle2, CalendarDays, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const today = () => new Date().toLocaleDateString('en-CA');
const duration = s => Math.max(0, (Number(s.endTime.slice(0,2))*60+Number(s.endTime.slice(3,5)))-(Number(s.startTime.slice(0,2))*60+Number(s.startTime.slice(3,5))));
const dateLabel = d => new Date(`${d}T12:00:00`).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
export default function Dashboard() {
  const { user } = useAuth(); const { t } = useLanguage();
  const [sessions,setSessions] = useState([]); const [subjects,setSubjects] = useState([]); const [error,setError] = useState('');
  const load = async () => { try { const [a,b] = await Promise.all([api.get('/sessions'),api.get('/subjects')]); setSessions(a.data); setSubjects(b.data); } catch { setError(t('error')); } };
  useEffect(() => { load(); }, []);
  const todays = sessions.filter(s => s.date === today()).sort((a,b)=>a.startTime.localeCompare(b.startTime));
  const completed = sessions.filter(s=>s.completed).length;
  const minutes = sessions.filter(s=>s.completed).reduce((n,s)=>n+duration(s),0);
  const upcoming = sessions.filter(s=>!s.completed && s.date>=today()).slice(0,5);
  const progress = sessions.length ? Math.round(completed/sessions.length*100) : 0;
  const toggle = async id => { await api.patch(`/sessions/${id}/complete`); load(); };
  return <main className="page-shell">
    <div className="welcome-row"><div><div className="eyebrow purple">{dateLabel(today())}</div><h1>{t('welcome')}, {user?.name?.split(' ')[0]} <span className="wave">✦</span></h1><p className="muted">{t('overview')}</p></div><Link className="primary-btn" to="/timetable">+ {t('addSession')}</Link></div>
    {error && <div className="error-msg">{error}</div>}
    <section className="stats-grid">
      <div className="stat-card"><div className="stat-icon lavender"><Clock3/></div><span>{t('hours')}</span><strong>{(minutes/60).toFixed(1)}<small> {t('hoursShort')}</small></strong><div className="stat-foot">{t('completed')}</div></div>
      <div className="stat-card"><div className="stat-icon peach"><CalendarDays/></div><span>{t('sessions')}</span><strong>{sessions.length}</strong><div className="stat-foot">{t('totalPlan')}</div></div>
      <div className="stat-card"><div className="stat-icon mint"><CheckCircle2/></div><span>{t('completed')}</span><strong>{completed}</strong><div className="stat-foot">{progress}% {t('progress')}</div></div>
      <div className="stat-card"><div className="stat-icon blue"><BookOpen/></div><span>{t('subjectsCount')}</span><strong>{subjects.length}</strong><div className="stat-foot">{t('week')}</div></div>
    </section>
    <div className="dashboard-grid">
      <section className="surface-card focus-card"><div className="section-heading"><div><span className="eyebrow purple">{t('today')}</span><h2>{t('todaySessions')}</h2></div><Link to="/timetable" className="text-link">{t('timetable')} <ArrowUpRight size={16}/></Link></div>
        {todays.length ? <div className="session-list">{todays.map(s=><div className="session-row" key={s._id}><div className="time-block">{s.startTime}<small>{s.endTime}</small></div><div className="session-color" style={{background:s.subject?.color}}/><div className="session-info"><strong>{s.title}</strong><span>{s.subject?.name}</span></div><button className={`check-btn ${s.completed?'checked':''}`} onClick={()=>toggle(s._id)} title={s.completed?t('markPending'):t('markDone')}><CheckCircle2 size={19}/></button></div>)}</div> : <div className="empty-state"><CalendarDays size={28}/><p>{t('noSessions')}</p><Link to="/timetable" className="text-link">{t('addSession')} →</Link></div>}
      </section>
      <section className="surface-card progress-card"><div className="section-heading"><div><span className="eyebrow purple">{t('progress')}</span><h2>{t('quickTip')}</h2></div><Sparkles className="soft-spark"/></div>
        <div className="progress-ring" style={{'--progress':`${progress*3.6}deg`}}><div><strong>{progress}%</strong><span>{t('completed')}</span></div></div>
        <p className="muted centered">{completed} / {sessions.length} {t('sessions')}</p>
        <div className="progress-track"><span style={{width:`${progress}%`}}/></div>
      </section>
    </div>
    <section className="surface-card upcoming-card"><div className="section-heading"><div><span className="eyebrow purple">{t('upcoming')}</span><h2>{t('allSessions')}</h2></div><Link to="/timetable" className="text-link">{t('timetable')} <ArrowUpRight size={16}/></Link></div>
      {upcoming.length ? <div className="upcoming-grid">{upcoming.map(s=><div className="upcoming-item" key={s._id}><div className="upcoming-date">{dateLabel(s.date)}</div><div className="upcoming-dot" style={{background:s.subject?.color}}/><div><strong>{s.title}</strong><span>{s.subject?.name} · {s.startTime}–{s.endTime}</span></div></div>)}</div> : <p className="muted">{t('noSessions')}</p>}
    </section>
  </main>;
}
