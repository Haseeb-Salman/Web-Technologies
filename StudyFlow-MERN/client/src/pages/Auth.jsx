import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, GraduationCap, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { authenticate } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, form);
      authenticate(data); navigate(location.state?.from || '/', { replace:true });
    } catch (err) { setError(err.response?.data?.message || t('error')); }
    finally { setBusy(false); }
  };
  return <div className="auth-page">
    <button className="auth-language" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>{t('language')}</button>
    <section className="auth-art">
      <div className="art-orb orb-one"/><div className="art-orb orb-two"/>
      <div className="art-content"><div className="auth-mark"><GraduationCap size={30}/></div>
        <span className="eyebrow">YOUR PERSONAL STUDY COMPANION</span>
        <h1>Make room for<br/><em>great things.</em></h1>
        <p>Plan with purpose. Focus with clarity. See your progress grow, one session at a time.</p>
        <div className="art-note"><Sparkles size={18}/> {t('quickTip')}</div>
      </div>
      <div className="art-bottom">STUDYFLOW <span>·</span> PLAN YOUR PACE</div>
    </section>
    <section className="auth-panel"><div className="auth-form-wrap">
      <div className="mobile-brand"><BookOpen/> StudyFlow</div>
      <span className="eyebrow purple">{isRegister ? t('register') : t('login')}</span>
      <h2>{isRegister ? t('createAccount') : t('loginWelcome')}</h2>
      <p className="muted">{isRegister ? t('registerSub') : t('loginSub')}</p>
      <form onSubmit={submit} className="stack-form">
        {isRegister && <label>{t('name')}<input name="name" value={form.name} onChange={update} required minLength="2" placeholder="Alex Morgan"/></label>}
        <label>{t('email')}<input name="email" type="email" value={form.email} onChange={update} required placeholder="you@example.com"/></label>
        <label>{t('password')}<input name="password" type="password" value={form.password} onChange={update} required minLength="6" placeholder="••••••••"/></label>
        {error && <div className="error-msg">{error}</div>}
        <button className="primary-btn full-btn" disabled={busy}>{busy ? t('loading') : isRegister ? t('register') : t('signIn')}</button>
      </form>
      <div className="auth-switch">{isRegister ? t('haveAccount') : t('noAccount')} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? t('signIn') : t('register')}</Link></div>
    </div></section>
  </div>;
}
