import { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Pencil, Target } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
const palette=['#7165e8','#e99b62','#43a98b','#4c91cb','#d56e9b','#b08a48'];
export default function Subjects(){
 const {t}=useLanguage(); const [items,setItems]=useState([]); const [form,setForm]=useState({name:'',weeklyGoal:5,color:palette[0]}); const [editing,setEditing]=useState(null); const [error,setError]=useState('');
 const load=()=>api.get('/subjects').then(r=>setItems(r.data)).catch(()=>setError(t('error')));
 useEffect(()=>{load()},[]);
 const submit=async e=>{e.preventDefault();setError('');try{if(editing)await api.put(`/subjects/${editing}`,form);else await api.post('/subjects',form);setForm({name:'',weeklyGoal:5,color:palette[0]});setEditing(null);load()}catch(err){setError(err.response?.data?.message||t('error'))}};
 const edit=s=>{setEditing(s._id);setForm({name:s.name,weeklyGoal:s.weeklyGoal,color:s.color})};
 const remove=async id=>{if(!window.confirm(t('deleteConfirm')))return;await api.delete(`/subjects/${id}`);load()};
 return <main className="page-shell"><div className="page-heading"><div><span className="eyebrow purple">{t('subjectsCount')}</span><h1>{t('subjects')}</h1><p className="muted">{t('tagline')}</p></div><span className="count-pill">{items.length} {t('subjects')}</span></div>
 <div className="management-grid"><section className="surface-card form-card"><div className="section-heading"><h2>{editing?t('edit'):t('addSubject')}</h2><BookOpen className="soft-spark"/></div>
 <form className="stack-form" onSubmit={submit}><label>{t('subjectName')}<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required maxLength="70" placeholder="e.g. Mathematics"/></label><label>{t('weeklyGoal')}<input type="number" min="1" max="60" value={form.weeklyGoal} onChange={e=>setForm({...form,weeklyGoal:Number(e.target.value)})}/></label><div><span className="field-label">Color</span><div className="color-picker">{palette.map(c=><button type="button" key={c} className={form.color===c?'color-dot active':'color-dot'} style={{background:c}} onClick={()=>setForm({...form,color:c})}/>)}</div></div>{error&&<div className="error-msg">{error}</div>}<div className="form-actions"><button className="primary-btn">{t('save')}</button>{editing&&<button type="button" className="secondary-btn" onClick={()=>{setEditing(null);setForm({name:'',weeklyGoal:5,color:palette[0]})}}>{t('cancel')}</button>}</div></form></section>
 <section className="subject-grid">{items.length?items.map(s=><article className="subject-card" key={s._id}><div className="subject-card-top"><span className="subject-icon" style={{background:`${s.color}18`,color:s.color}}><BookOpen/></span><div className="subject-actions"><button onClick={()=>edit(s)} title={t('edit')}><Pencil size={16}/></button><button onClick={()=>remove(s._id)} title={t('delete')}><Trash2 size={16}/></button></div></div><h3>{s.name}</h3><div className="goal-line"><Target size={15}/>{s.weeklyGoal} {t('hoursShort')} / {t('week')}</div><div className="subject-color-line" style={{background:s.color}}/></article>):<div className="empty-state"><BookOpen/><p>{t('emptySubjects')}</p></div>}</section></div></main>
}
