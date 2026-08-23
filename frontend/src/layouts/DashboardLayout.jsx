import { Outlet } from 'react-router-dom';
export default function DashboardLayout() {
  return (
    <div>
      <nav style={{padding:'1rem',borderBottom:'1px solid #333'}}>Codity Dashboard</nav>
      <main style={{padding:'1rem'}}><Outlet /></main>
    </div>
  );
}
