import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, CalendarDays, LogOut, Languages, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  return <header className="topbar"><div className="nav-inner">
    <NavLink to="/" className="brand"><span className="brand-icon"><GraduationCap size={22}/></span><span>{t('brand')}<small>STUDY SMARTER</small></span></NavLink>
    <nav className="nav-links">
      <NavLink to="/" end><LayoutDashboard size={17}/>{t('dashboard')}</NavLink>
      <NavLink to="/subjects"><BookOpen size={17}/>{t('subjects')}</NavLink>
      <NavLink to="/timetable"><CalendarDays size={17}/>{t('timetable')}</NavLink>
    </nav>
    <div className="nav-actions">
      <button className="language-btn" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}><Languages size={17}/>{t('language')}</button>
      <span className="user-chip">{user?.name?.split(' ')[0]}</span>
      <button className="icon-btn" title={t('logout')} onClick={() => { logout(); navigate('/login'); }}><LogOut size={18}/></button>
    </div>
  </div></header>;
}
