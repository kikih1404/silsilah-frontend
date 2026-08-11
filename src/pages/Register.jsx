import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import { 
    TreeDeciduous, 
    ArrowRight, 
    Lock, 
    User, 
    Mail, 
    ShieldCheck, 
    Loader2 
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * PAGE: REGISTER (Kinship Account Creation)
 * Deskripsi: Gerbang pendaftaran untuk bergabung ke dalam jaringan silsilah.
 * Sesuai Blueprint: Setiap pendaftaran akan otomatis menyiapkan UserProfile.
 */
const Register = () => {
    const [formData, setFormData] = useState({ 
        username: '', 
        email: '', 
        password: '', 
        confirmPassword: '' 
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        
        // 1. Validasi Keamanan & Input Dasar
        if (formData.username.length < 4) {
            return toast.error("Username minimal 4 karakter.");
        }

        if (formData.password.length < 8) {
            return toast.error("Password minimal 8 karakter demi keamanan silsilah.");
        }

        if (formData.password !== formData.confirmPassword) {
            return toast.error("Konfirmasi password tidak cocok.", {
                style: { borderRadius: '16px', background: '#9f1239', color: '#fff' }
            });
        }

        setLoading(true);
        try {
            // 2. Kirim data ke Backend Kinship
            await api.post('register/', {
                username: formData.username,
                email: formData.email,
                password: formData.password
            });

            // 3. Feedback Sukses (Heritage Style)
            toast.success("Akun Kinship Berhasil Dibuat!", {
                icon: '📜',
                style: {
                    borderRadius: '16px',
                    background: '#1e293b',
                    color: '#fff',
                    fontWeight: 'bold'
                },
            });

            // 4. Jeda untuk memberikan pengalaman visual sukses, lalu ke Login
            setTimeout(() => navigate('/login'), 2000);

        } catch (err) {
            const errorData = err.response?.data;
            let errorMsg = "Gagal mendaftar. Silakan coba kembali.";
            
            if (errorData?.username) errorMsg = "Nama pengguna sudah digunakan.";
            if (errorData?.email) errorMsg = "Alamat email sudah terdaftar.";

            toast.error(errorMsg, {
                style: { borderRadius: '16px', background: '#9f1239', color: '#fff' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] px-6 overflow-y-auto py-12 relative">
            <Toaster position="top-center" />

            {/* Dekorasi Latar Belakang (Soft Indigo Glow) */}
            <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-900/5 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-700">
                
                {/* BRANDING SECTION - KINSHIP IDENTITY */}
                <div className="text-center mb-10">
                    <div className="inline-flex bg-indigo-600 p-4 rounded-[28px] shadow-2xl shadow-indigo-100 mb-6 group hover:rotate-6 transition-transform duration-500">
                        <TreeDeciduous className="text-white" size={40} />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">Join Kinship<span className="text-indigo-600">.</span></h1>
                    <p className="text-slate-400 font-bold mt-2 text-[10px] uppercase tracking-[0.4em]">Mulai Membangun Akar Silsilah</p>
                </div>

                {/* REGISTER CARD - LUXURY GLASS STYLE */}
                <div className="bg-white/80 backdrop-blur-xl p-2 rounded-[56px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] border border-white">
                    <form onSubmit={handleRegister} className="p-8 sm:p-10 space-y-4">
                        
                        <div className="space-y-3">
                            {/* Input Username */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <User size={18} />
                                </div>
                                <input 
                                    type="text" placeholder="Pilih Username" required
                                    className="w-full pl-14 pr-7 py-4.5 rounded-[28px] bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                />
                            </div>

                            {/* Input Email */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input 
                                    type="email" placeholder="Alamat Email Sah" required
                                    className="w-full pl-14 pr-7 py-4.5 rounded-[28px] bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                />
                            </div>

                            {/* Input Password */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input 
                                    type="password" placeholder="Buat Kata Sandi" required
                                    className="w-full pl-14 pr-7 py-4.5 rounded-[28px] bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                />
                            </div>

                            {/* Input Confirm Password */}
                            <div className="relative group">
                                <div className="absolute left-6 top-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                    <ShieldCheck size={18} />
                                </div>
                                <input 
                                    type="password" placeholder="Ulangi Kata Sandi" required
                                    className="w-full pl-14 pr-7 py-4.5 rounded-[28px] bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300"
                                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                                />
                            </div>
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-5 rounded-[32px] font-black shadow-2xl shadow-indigo-100 transition-all duration-300 flex items-center justify-center gap-3 group active:scale-[0.96] disabled:opacity-50 mt-4"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <span>Buat Akun Sekarang</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* LINK BACK TO LOGIN */}
                <div className="text-center mt-12 space-y-6">
                    <p className="text-sm text-slate-500 font-bold">
                        Sudah menjadi bagian dari Kinship? <Link to="/login" className="text-indigo-600 font-black hover:underline decoration-2 underline-offset-8">Masuk ke Portal</Link>
                    </p>
                    
                    <div className="flex items-center justify-center gap-4 opacity-30">
                        <div className="h-px w-8 bg-slate-400"></div>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-[4px]">Kinship Protocol</span>
                        <div className="h-px w-8 bg-slate-400"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;