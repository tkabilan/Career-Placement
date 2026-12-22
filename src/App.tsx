import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AppLayout } from './components/AppLayout';
import { ToastBar } from './components/ToastBar';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AttendancePage } from './pages/AttendancePage';
import { ExaminationsPage } from './pages/ExaminationsPage';
import { SportsPage } from './pages/SportsPage';
import { SkillsPage } from './pages/SkillsPage';
import { TransportPage } from './pages/TransportPage';
import { HostelPage } from './pages/HostelPage';
import { PlacementPage } from './pages/PlacementPage';
import { ReportsPage } from './pages/ReportsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { StaffPage } from './pages/StaffPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';

function PortalRouter() {
  const { user, isPreviewMode } = usePortal();

  if (!user && !isPreviewMode) {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/students/:id" element={<StudentProfilePage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/academics" element={<AcademicsPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/examinations" element={<ExaminationsPage />} />
        <Route path="/sports" element={<SportsPage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/transport" element={<TransportPage />} />
        <Route path="/hostel" element={<HostelPage />} />
        <Route path="/placement" element={<PlacementPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <BrowserRouter>
        <PortalRouter />
        <ToastBar />
      </BrowserRouter>
    </PortalProvider>
  );
}
