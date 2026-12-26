import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HaideeDataProvider } from './context/HaideeDataContext';
import { ToastProvider } from './context/ToastContext';

import HaideeAdminPage from './pages/haidee/HaideeAdminPage';
import HaideeBookingPage from './pages/haidee/HaideeBookingPage';
import HaideeHomePage from './pages/haidee/HaideeHomePage';
import HaideeLoginPage from './pages/haidee/HaideeLoginPage';
import HaideeProfilePage from './pages/haidee/HaideeProfilePage';

export default function App() {
  return (
    <ToastProvider>
      <HaideeDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HaideeHomePage />} />
            <Route path="/agendar" element={<HaideeBookingPage />} />
            <Route path="/login" element={<HaideeLoginPage />} />
            <Route path="/perfil" element={<HaideeProfilePage />} />
            <Route path="/admin" element={<HaideeAdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </HaideeDataProvider>
    </ToastProvider>
  );
}
