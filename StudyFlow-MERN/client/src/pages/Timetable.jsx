import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, Trash2, Pencil, CheckCircle2, Clock3 } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
const blank=()=>({title:'',subject:'',date:new Date().toLocaleDateString('en-CA'),startTime:'09:00',endTime:'10:00',notes:''});
const pretty=d=>new Date(`${d}T12:00:00`).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
export default function Timetable(){
 const {t}=useLanguage();const [sessions,setSessions]=useState([]);const [subjects,setSubjects]=useState([]);const [form,setForm]=useState(blank());const [editing,setEditing]=useState(null);const [filter,setFilter]=useState('');const [error,setError]=useState('');
 const load=async()=>{try{const [a,b]=await Promise.all([api.get('/sessions'),api.get('/subjects')]);setSessions(a.data);setSubjects(b.data);if(!form.subject&&b.data[0])setForm(f=>({...f,subject:b.data[0]._id}))}catch{setError(t('error'))}};
 useEffect(()=>{load()},[]);
 const visible=useMemo(()=>sessions.filter(s=>!filter||s.subject?(!filter||s.subject?._id===filter:false):!filter).sort((a,b)=>a.date.localeCompare(b.date)||a.startTime.localeCompare(b.startTime)),[sessions,filter]);
 const submit=async e=>{e.preventDefault();setError('');try{if(editing)await api.put(`/sessions/${editing}`,form);else await api.post('/sessions',form);setEditing(null);setForm({...blank(),subject:subjects[0]?._id||''});load()}catch(err){setError(err.response?.data?.message||t('error'))}};
 const edit=s=>{setEditing(s._id);setForm({title:s.title,subject:s.subject?._id||'',date:s.date,startTime:s.startTime,endTime:s.endTime,notes:s.notes||''});window.scrollTo({top:0,behavior:'smooth'})};
 const toggle=async id=>{await api.patch(`/sessions/${id}/complete`);load()};
 const remove=async id=>{if(window.confirm(t('deleteConfirm'))){await api.delete(`/sessions/${id}`);load()}};
 const groups=visible.reduce((acc,s)=>{(acc[s.date] ||= []).push(s);return acc},{});
 return <main className="page-shell"><div className="page-heading"><div><span className="eyebrow purple">{t('week')}</span><h1>{t('timetable')}</h1><p className="muted">{t('tagline')}</p></div><span className="count-pill">{sessions.length} {t('sessions')}</span></div>
 <div className="timetable-layout"><section className="surface-card form-card"><div className="section-heading"><h2>{editing?t('edit'):t('addSession')}</h2><CalendarDays className="soft-spark"/></div>
 {subjects.length===0?<div className="empty-state"><BookOpenFallback/ ><p>{t('noSubjects')}</p></div>:<form className="stack-form" onSubmit={submit}>
 <label>{t('title')}<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required maxLength="100" placeholder="Deep work / Chapter revision"/></label>
 <label>{t('subject')}<select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} required><option value="">—</option>{subjects.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label>
 <label>{t('date')}<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/></label>
 <div className="two-fields"><label>{t('start')}<input type="time" value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})} required/></label><label>{t('end')}<input type="time" value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})} required/></label></div>
 <label>{t('notes')}<textarea rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
 {error&&<div className="error-msg">{error}</div>}<div className="form-actions"><button className="primary-btn">{t('save')}</button>{editing&&<button type="button" className="secondary-btn" onClick={()=>{setEditing(null);setForm({...blank(),subject:subjects[0]?._id||''})}}>{t('cancel')}</button>}</div>
 </form>}</section>
 <section className="surface-card schedule-card"><div className="section-heading"><div><span className="eyebrow purple">{t('allSessions')}</span><h2>{t('upcoming')}</h2></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">{t('filter')}</option>{subjects.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
 {Object.keys(groups).length?Object.entries(groups).map(([date,list])=><div className="day-group" key={date}><h3>{pretty(date)}</h3>{list.map(s=><article className={`study-event ${s.completed?'is-complete':''}`} key={s._id}><div className="event-time"><Clock3 size={15}/>{s.startTime}<small>{s.endTime}</small></div><div className="event-marker" style={{background:s.subject?.color}}/><div className="event-main"><strong>{s.title}</strong><span>{s.subject?.name}</span>{s.notes&&<p>{s.notes}</p>}</div><div className="event-actions"><button title={s.completed?t('markPending'):t('markDone')} onClick={()=>toggle(s._id)} className={s.completed?'done-action':''}><CheckCircle2 size={17}/></button><button title={t('edit')} onClick={()=>edit(s)}><Pencil size={16}/></button><button title={t('delete')} onClick={()=>remove(s._id)}><Trash2 size={16}/></button></div></article>)}</div>):<div className="empty-state"><CalendarDays size={30}/><p>{t('noSessions')}</p></div>}
 </section></div></main>
}
function BookOpenFallback(){return <CalendarDays size={28}/>}
