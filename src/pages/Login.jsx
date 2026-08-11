import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import { 
    TreeDeciduous, 
    ArrowRight, 
    Lock, 
    User, 
    ShieldCheck, 
    Loader2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * PAGE: LOGIN (Kinship Authentication Gateway)
 * Deskripsi: Pintu masuk utama sistem Kinship. 
 * Logika: Melakukan pengalihan otomatis berdasarkan level otoritas dan status identitas.
 */
const Login = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Membersihkan sisa sesi lama saat masuk ke halaman login
    useEffect(() => {
        localStorage.clear();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Kirim permintaan autentikasi ke API Django
            const res = await api.post('token/', formData);
            const { 
                access, 
                refresh, 
                is_staff, 
                is_superuser, 
                has_nik, 
                is_verified,
                username 
            } = res.data;

            // 2. Simpan kredensial dan status ke LocalStorage
            localStorage.setItem('access', access);
            localStorage.setItem('refresh', refresh);
            localStorage.setItem('is_staff', is_staff);
            localStorage.setItem('is_superuser', is_superuser);
            localStorage.setItem('has_nik', has_nik);
            localStorage.setItem('is_verified', is_verified);
            localStorage.setItem('username', username);

            // 3. Notifikasi Berhasil (Heritage Style)
            toast.success(`Selamat Datang di Kinship, ${username}!`, {
                icon: '🔑',
                style: {
                    borderRadius: '16px',
                    background: '#1e293b',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '14px'
                },
            });

            // 4. SMART REDIRECTION (Logika Otoritas Blueprint)
            setTimeout(() => {
                if (is_superuser) {
                    // Superadmin: Langsung ke Audit Log / Pusat Otoritas
                    navigate('/audit-log');
                } 
                else if (is_staff) {
                    // Admin Petugas: Langsung ke Antrean Verifikasi
                    navigate('/admin/reports');
                } 
                else {
                    // User Biasa: Cek apakah butuh identifikasi (Onboarding)
                    if (has_nik === false || has_nik === "false") {
                        navigate('/onboarding');
                    } else {
                        // Jika sudah punya NIK, tampilkan pohon keluarga
                        navigate('/');
                    }
                }
            }, 1000);

        } catch (err) {
            // Penanganan kesalahan login
            const errorMsg = err.response?.data?.detail || "ID atau Password salah. Silakan coba lagi.";
            toast.error(errorMsg, {
                style: {
                    borderRadius: '16px',
                    background: '#9f1239',
                    color: '#fff',
                    fontSize: '12px'
                },
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-[#FDFBF7] px-6 overflow-hidden relative">
            <Toaster position="top-center" reverseOrder={false} />

            {/* Efek Latar Belakang Heritage (Glow) */}
            <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-900/5 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-700">
                
                {/* BRANDING KINSHIP */}
                <div className="text-center mb-10">
                    <div className="inline-flex bg-indigo-600 p-4 rounded-[28px] shadow-2xl shadow-indigo-100 mb-6 group hover:scale-110 transition-all duration-500">
                        <TreeDeciduous className="text-white" size={42} />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">Kinship<span className="text-indigo-600">.</span></h1>
                    <p className="text-slate-400 font-bold mt-2 text-[10px] uppercase tracking-[0.4em]">Portal Akses Silsilah Terpadu</p>
                </div>

                {/* LOGIN CARD - GLASSMORPHISM LUXURY */}
                <div className="bg-white/80 backdrop-blur-xl p-2 rounded-[56px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] border border-white">
                    <form onSubmit={handleLogin} className="p-8 sm:p-10 space-y-5">
                        <div className="space-y-4">
                            {/* Field Username */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <User size={20} />
                                </div>
                                <input 
                                    type="text" placeholder="Username" required
                                    className="w-full pl-14 pr-7 py-5 rounded-3xl bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                />
                            </div>

                            {/* Field Password */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock size={20} />
                                </div>
                                <input 
                                    type="password" placeholder="Password" required
                                    className="w-full pl-14 pr-7 py-5 rounded-3xl bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                />
                            </div>
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-5 rounded-[32px] font-black shadow-2xl shadow-indigo-100 transition-all duration-300 flex items-center justify-center gap-3 group active:scale-[0.96] disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" size={24} /> : (
                                <>
                                    <span>Masuk ke Dashboard</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* FOOTER SECTION */}
                <div className="text-center mt-12 space-y-6">
                    <p className="text-sm text-slate-400 font-bold">
                        Belum terdaftar di sistem? <Link to="/register" className="text-indigo-600 font-black hover:underline underline-offset-8 decoration-2">Daftar Akun Baru</Link>
                    </p>
                    
                    <div className="flex items-center justify-center gap-6 opacity-40">
                        <div className="h-px flex-1 bg-slate-300"></div>
                        <div className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-[4px]">
                            <ShieldCheck size={12} />
                            Kinship Security Protocol
                        </div>
                        <div className="h-px flex-1 bg-slate-300"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;