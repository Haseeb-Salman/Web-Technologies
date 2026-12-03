import { createContext, useContext, useEffect, useState } from 'react';
const LanguageContext = createContext(null);
const translations = {
  en: {
    brand:'StudyFlow', tagline:'Make every study hour count', dashboard:'Dashboard', subjects:'Subjects', timetable:'Timetable', logout:'Log out',
    welcome:'Welcome back', overview:'Here is your learning overview.', hours:'Study hours', sessions:'Sessions planned', completed:'Completed', subjectsCount:'Your subjects',
    today:'Today’s focus', upcoming:'Upcoming sessions', noSessions:'No sessions planned yet. Add one to get started.',
    addSubject:'Add subject', subjectName:'Subject name', weeklyGoal:'Weekly goal (hours)', save:'Save', cancel:'Cancel', edit:'Edit', delete:'Delete',
    addSession:'Add study session', title:'Session title', subject:'Subject', date:'Date', start:'Start time', end:'End time', notes:'Notes (optional)',
    markDone:'Mark complete', markPending:'Mark pending', noSubjects:'Add a subject before planning a session.', allSessions:'Your study plan', filter:'Filter by subject',
    login:'Log in', register:'Create account', name:'Full name', email:'Email address', password:'Password', noAccount:'New to StudyFlow?', haveAccount:'Already have an account?', signIn:'Sign in',
    createAccount:'Create your free account', loginWelcome:'Welcome back to your study space', loginSub:'Sign in and keep your learning on track.',
    registerSub:'Build a calmer, more consistent study routine.', language:'اردو', emptySubjects:'No subjects yet. Add your first subject.',
    totalPlan:'Planned learning', progress:'Completion progress', quickTip:'Small steps, steady progress.', deleteConfirm:'Delete this item?',
    loading:'Loading…', error:'Something went wrong', todaySessions:'sessions today', week:'This week', mins:'min', hoursShort:'hrs'
  },
  ur: {
    brand:'اسٹڈی فلو', tagline:'مطالعے کے ہر گھنٹے کو قیمتی بنائیں', dashboard:'ڈیش بورڈ', subjects:'مضامین', timetable:'ٹائم ٹیبل', logout:'لاگ آؤٹ',
    welcome:'خوش آمدید', overview:'آپ کی پڑھائی کی تفصیل یہاں ہے۔', hours:'مطالعے کے گھنٹے', sessions:'منصوبہ شدہ سیشنز', completed:'مکمل شدہ', subjectsCount:'آپ کے مضامین',
    today:'آج کی توجہ', upcoming:'آنے والے سیشنز', noSessions:'ابھی کوئی سیشن موجود نہیں۔ شروع کرنے کے لیے نیا سیشن شامل کریں۔',
    addSubject:'مضمون شامل کریں', subjectName:'مضمون کا نام', weeklyGoal:'ہفتہ وار ہدف (گھنٹے)', save:'محفوظ کریں', cancel:'منسوخ', edit:'ترمیم', delete:'حذف',
    addSession:'مطالعے کا سیشن شامل کریں', title:'سیشن کا عنوان', subject:'مضمون', date:'تاریخ', start:'شروع ہونے کا وقت', end:'ختم ہونے کا وقت', notes:'نوٹس (اختیاری)',
    markDone:'مکمل کریں', markPending:'نامکمل کریں', noSubjects:'سیشن بنانے سے پہلے مضمون شامل کریں۔', allSessions:'آپ کا مطالعے کا منصوبہ', filter:'مضمون کے مطابق فلٹر',
    login:'لاگ اِن', register:'اکاؤنٹ بنائیں', name:'پورا نام', email:'ای میل ایڈریس', password:'پاس ورڈ', noAccount:'نئے صارف ہیں؟', haveAccount:'پہلے سے اکاؤنٹ ہے؟', signIn:'سائن اِن',
    createAccount:'اپنا مفت اکاؤنٹ بنائیں', loginWelcome:'اپنی پڑھائی کی جگہ پر واپس آئیں', loginSub:'سائن اِن کریں اور اپنی پڑھائی جاری رکھیں۔',
    registerSub:'پڑھائی کا بہتر اور مستقل معمول بنائیں۔', language:'English', emptySubjects:'ابھی کوئی مضمون نہیں۔ اپنا پہلا مضمون شامل کریں۔',
    totalPlan:'منصوبہ شدہ مطالعہ', progress:'مکمل ہونے کی شرح', quickTip:'چھوٹے قدم، مسلسل کامیابی۔', deleteConfirm:'کیا آپ اسے حذف کرنا چاہتے ہیں؟',
    loading:'لوڈ ہو رہا ہے…', error:'کچھ غلط ہو گیا', todaySessions:'آج کے سیشنز', week:'اس ہفتے', mins:'منٹ', hoursShort:'گھنٹے'
  }
};
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('studyflow_lang') || 'en');
  useEffect(() => {
    localStorage.setItem('studyflow_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);
  const t = key => translations[lang][key] || key;
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
