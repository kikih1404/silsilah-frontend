import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    TreeDeciduous, PlusCircle, ShieldCheck, LogOut, X, 
    LayoutDashboard, Database, Users, Fingerprint, 
    Settings, History, ChevronRight, AlertCircle,
    UserCog
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * COMPONENT: SIDEBAR (Kinship Navigation)
 * Deskripsi: Navigasi utama yang menyesuaikan menu berdasarkan peran pengguna.
 * Perubahan: Nama aplikasi menjadi Kinship dan menu Onboarding dipusatkan di Settings/Flow Utama.
 */
const Sidebar = () => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const isStaff = localStorage.getItem('is_staff') === 'true';
    const isSuperuser = localStorage.getItem('is_superuser') === 'true';

    // --- SINKRONISASI DENGAN TOMBOL MENU MOBILE ---
    useEffect(() => {
        const handleToggle = () => setIsOpen((prev) => !prev);
        window.addEventListener('toggle-sidebar', handleToggle);
        return () => window.removeEventListener('toggle-sidebar', handleToggle);
    }, []);

    // --- LOGIKA MENU DINAMIS BERDASARKAN ROLE ---
    const getMenuSections = () => {
        const sections = [];

        // 1. SEKSI UMUM (Beranda Silsilah)
        sections.push({
            title: "Navigasi Utama",
            items: [{ path: '/', name: 'E-Silsilah', icon: <LayoutDashboard size={20}/> }]
        });

        // 2. SEKSI USER (Masyarakat)
        if (!isStaff && !isSuperuser) {
            sections.push({ 
                title: "Fitur Silsilah", 
                items: [
                    { path: '/add', name: 'Input Keluarga', icon: <PlusCircle size={20}/> }
                ] 
            });
        }

        // 3. SEKSI ADMIN (Staff Verifikator)
        if (isStaff || isSuperuser) {
            sections.push({
                title: "Panel Kontrol Admin",
                items: [
                    { path: '/admin/reports', name: 'Laporan Anomali', icon: <History size={20}/> },
                    { path: '/admin/residents', name: 'Database Penduduk', icon: <Fingerprint size={20}/> }
                ]
            });
        }

        // 4. SEKSI SUPERADMIN (Otoritas Tertinggi)
        if (isSuperuser) {
            sections.push({
                title: "Otoritas Sistem",
                items: [
                    { path: '/manage-admins', name: 'Kelola Staff', icon: <UserCog size={20}/> },
                    { path: '/audit-log', name: 'Audit Log Database', icon: <Database size={20}/> }
                ]
            });
        }

        return sections;
    };

    const menuSections = getMenuSections();

    const handleLogout = () => {
        toast((t) => (
            <div className="flex flex-col gap-4 p-1 text-center sm:text-left">
                <div className="flex items-center gap-3">
                    <div className="bg-rose-100 p-2 rounded-xl text-rose-600">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-black text-slate-800">Akhiri Sesi?</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Anda harus masuk kembali nanti.</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => { localStorage.clear(); window.location.href = '/login'; }} 
                        className="flex-1 bg-rose-600 text-white py-2 rounded-xl text-xs font-black shadow-lg shadow-rose-200 active:scale-95 transition-all"
                    >Ya, Keluar</button>
                    <button 
                        onClick={() => toast.dismiss(t.id)} 
                        className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-xl text-xs font-black active:scale-95 transition-all"
                    >Batal</button>
                </div>
            </div>
        ), { position: 'bottom-left' });
    };

    return (
        <>
            <Toaster />
            {/* OVERLAY MOBILE */}
            {isOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] lg:hidden animate-in fade-in duration-300" onClick={() => setIsOpen(false)}/>}

            {/* SIDEBAR MAIN */}
            <div className={`fixed top-0 left-0 h-screen flex flex-col z-[100] transition-all duration-500 ease-in-out ${isOpen ? 'w-72 translate-x-0' : 'w-72 -translate-x-full'} lg:translate-x-0 lg:w-64 bg-[#0f172a]/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl`}>
                
                {/* BRANDING: KINSHIP */}
                <div className="p-8 mb-4 relative overflow-hidden flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl border border-white/20">
                            <TreeDeciduous className="text-white" size={24} />
                        </div>
                        <h1 className="text-white text-2xl font-black tracking-tighter italic">
                            Kinship<span className="text-indigo-500">.</span>
                        </h1>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* ROLE BADGE */}
                <div className="px-6 mb-8">
                    <div className={`border rounded-2xl p-4 backdrop-blur-sm shadow-inner transition-colors duration-500 ${isSuperuser ? 'bg-amber-500/10 border-amber-500/20' : isStaff ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Status Akses</p>
                        <div className="flex items-center gap-3">
                            <div className="relative flex">
                                <div className={`w-2.5 h-2.5 rounded-full ${isSuperuser ? 'bg-amber-400' : isStaff ? 'bg-indigo-400' : 'bg-emerald-400'}`}></div>
                                <div className={`absolute inset-0 w-2.5 h-2.5 rounded-full animate-ping opacity-50 ${isSuperuser ? 'bg-amber-400' : isStaff ? 'bg-indigo-400' : 'bg-emerald-400'}`}></div>
                            </div>
                            <span className="text-[11px] font-black text-white tracking-wide uppercase">
                                {isSuperuser ? 'Super Admin' : isStaff ? 'Admin Staff' : 'User Member'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* NAVIGATION */}
                <nav className="flex-1 px-4 space-y-8 overflow-y-auto custom-scrollbar pb-10">
                    {menuSections.map((section, idx) => (
                        <div key={idx} className="space-y-2">
                            <p className="px-4 text-[9px] font-black text-slate-500 uppercase tracking-[3px]">{section.title}</p>
                            {section.items.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link 
                                        key={item.path} 
                                        to={item.path} 
                                        onClick={() => setIsOpen(false)}
                                        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl font-bold transition-all duration-300 group ${isActive ? 'bg-white/10 text-white shadow-xl border border-white/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}
                                    >
                                        <span className={`${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'}`}>{item.icon}</span>
                                        <span className="text-[13px] tracking-wide flex-1">{item.name}</span>
                                        {isActive && <ChevronRight size={14} className="text-indigo-400" />}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* FOOTER */}
                <div className="p-4 mt-auto border-t border-white/5 space-y-1">
                    <Link 
                        to="/settings" 
                        onClick={() => setIsOpen(false)} 
                        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl font-bold transition-all ${location.pathname === '/settings' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Settings size={20} /> <span className="text-[13px]">Pengaturan Akun</span>
                    </Link>
                    <button onClick={handleLogout} className="flex items-center gap-3 px-5 py-4 w-full text-left text-rose-500 font-black hover:bg-rose-500/10 rounded-2xl transition-all group">
                        <LogOut size={20}/> <span className="text-[11px] uppercase tracking-[2px]">Log Out System</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;