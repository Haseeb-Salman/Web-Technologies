import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Timetable from './pages/Timetable';

function Layout(){return <><Navbar/><Outlet/></>}
function AppRoutes(){
 const {user}=useAuth();
 return <Routes>
  <Route path="/login" element={user?<Navigate to="/" replace/>:<Auth mode="login"/>}/>
  <Route path="/register" element={user?<Navigate to="/" replace/>:<Auth mode="register"/>}/>
  <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}>
   <Route path="/" element={<Dashboard/>}/>
   <Route path="/subjects" element={<Subjects/>}/>
   <Route path="/timetable" element={<Timetable/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>
}
export default function App(){return <BrowserRouter><LanguageProvider><AuthProvider><AppRoutes/></AuthProvider></LanguageProvider></BrowserRouter>}
