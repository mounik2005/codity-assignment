import { Routes, Route, Navigate } from 'react-router-dom';

// Pages (stubbed — will be built in Phase 7)
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import QueuesPage from './pages/QueuesPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import WorkersPage from './pages/WorkersPage.jsx';
import DLQPage from './pages/DLQPage.jsx';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected dashboard routes */}
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/app/overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="queues" element={<QueuesPage />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="workers" element={<WorkersPage />} />
        <Route path="dlq" element={<DLQPage />} />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/app/overview" replace />} />
      <Route path="*" element={<Navigate to="/app/overview" replace />} />
    </Routes>
  );
}

export default App;
