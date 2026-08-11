import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';

// Import Komponen Navigasi & Satpam Keamanan
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Halaman-halaman
import FamilyTree from './pages/FamilyTree';
import Login from './pages/Login';
import Register from './pages/Register';
import AddFamily from './pages/AddFamily';
import Onboarding from './pages/Onboarding';
import AdminReports from './pages/AdminReports';
import AuditLog from './pages/AuditLog';
import Settings from './pages/Settings';
import ManageAdmins from './pages/ManageAdmins';
import ResidentManagement from './pages/ResidentManagement';

const AppLayout = ({ children }) => {
  const location = useLocation();
  const noSidebarPages = ['/login', '/register', '/onboarding'];
  const hideSidebar = noSidebarPages.includes(location.pathname);

  const toggleMobileSidebar = () => {
    window.dispatchEvent(new Event('toggle-sidebar'));
  };

  return (
    <div className="flex min-h-screen bg-[#fcfdfe] overflow-x-hidden">
      {!hideSidebar && <Sidebar />}
      
      <main className={`flex-1 w-full min-w-0 transition-all duration-500 ${!hideSidebar ? 'lg:ml-64' : ''}`}>
        {!hideSidebar && (
          <div className="lg:hidden fixed top-4 left-4 z-[80]">
            <button 
              onClick={toggleMobileSidebar}
              className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-100 text-slate-600 active:scale-90 transition-all"
            >
              <Menu size={24} />
            </button>
          </div>
        )}
        <div className="h-full w-full">{children}</div>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<ProtectedRoute><FamilyTree /></ProtectedRoute>} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/add" element={<ProtectedRoute><AddFamily /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

          <Route path="/admin/reports" element={<ProtectedRoute adminOnly><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/residents" element={<ProtectedRoute adminOnly><ResidentManagement /></ProtectedRoute>} />

          <Route path="/audit-log" element={<ProtectedRoute superadminOnly><AuditLog /></ProtectedRoute>} />
          <Route path="/manage-admins" element={<ProtectedRoute superadminOnly><ManageAdmins /></ProtectedRoute>} />

          <Route path="*" element={
            <div className="flex flex-col items-center justify-center h-screen text-center p-6 bg-slate-900 text-white">
              <h1 className="text-8xl font-black opacity-10 mb-4 tracking-tighter">404</h1>
              <p className="text-xl font-bold text-slate-400 mb-8 italic">Halaman tidak ditemukan.</p>
              <a href="/" className="px-8 py-4 bg-indigo-600 rounded-2xl font-black shadow-xl active:scale-95 transition-all text-white">Kembali ke Beranda</a>
            </div>
          } />
        </Routes>
      </AppLayout>
    </Router>
  );
}

export default App;