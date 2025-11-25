import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import NotFound from './pages/NotFound';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import Profile from './pages/Profile';
import CourseBrochures from './pages/CourseBrochures';
import NewsAndUpdates from './pages/NewsAndUpdates';
import Notes from './pages/Notes';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route element={<AppLayout />}>
          <Route path='/logout' element={<Navigate to='/login' replace />} />
          <Route path="/my-profile" element={<Profile />} />
          <Route path="/course-brochures" element={<CourseBrochures />} />
          <Route path="/news-and-updates" element={<NewsAndUpdates />} />
          <Route path="/notes" element={<Notes />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
