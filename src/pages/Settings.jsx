import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
    User, 
    Mail, 
    Fingerprint, 
    ShieldCheck, 
    Key, 
    LogOut,
    BadgeCheck,
    Loader2,
    ShieldAlert,
    ExternalLink,
    Lock
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * PAGE: SETTINGS (Kinship Identity Hub)
 * Penyempurnaan: Mengambil data NIK dan status Verifikasi Riil dari database.
 */
const Settings = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Ambil data dasar dari LocalStorage
    const username = localStorage.getItem('username') || 'Pengguna Kinship';
    const isStaff = localStorage.getItem('is_staff') === 'true';
    const isSuperuser = localStorage.getItem('is_superuser') === 'true';

    // --- LOGIKA: AMBIL DATA IDENTITAS RIIL DARI DATABASE ---
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // Mengambil data individu/me yang sudah kita buat di backend
                const res = await api.get('individu/me/');
                setProfile(res.data);
                
                // Update LocalStorage agar sinkron jika ada perubahan status verifikasi
                localStorage.setItem('is_verified', !!res.data.nik_display);
                localStorage.setItem('has_nik', !!res.data.nik_display);
            } catch (err) {
                console.error("Gagal sinkronisasi data identitas.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        toast((t) => (
            <div className="p-1 text-center sm:text-left">
                <p className="text-sm font-black text-slate-800 mb-4 tracking-tight">Akhiri sesi aman Kinship Anda?</p>
                <div className="flex gap-2">
                    <button 
                        onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
                        className="bg-rose-600 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-rose-200 active:scale-95 transition-all"
                    >Ya, Keluar</button>
                    <button onClick={() => toast.dismiss(t.id)} className="bg-slate-100 text-slate-600 px-5 py-2.5 rounded-xl text-xs font-black active:scale-95 transition-all">Batalkan</button>
                </div>
            </div>
        ));
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-[#FDFBF7]">
            <Loader2 className="animate-spin text-indigo-600" size={40} />
        </div>
    );

    return (
        <div className="p-4 sm:p-10 max-w-5xl mx-auto animate-in fade-in duration-700 pb-20">
            <Toaster position="top-center" />

            {/* HEADER PROFIL */}
            <div className="bg-white rounded-[48px] p-8 sm:p-12 shadow-xl shadow-slate-200/50 border border-white mb-10 flex flex-col sm:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                
                <div className="relative">
                    <div className="w-28 h-28 rounded-[40px] bg-gradient-to-br from-slate-800 to-indigo-950 flex items-center justify-center text-white shadow-2xl shrink-0 rotate-3 transition-transform hover:rotate-0 duration-500">
                        <User size={56} />
                    </div>
                    {profile?.nik_display && (
                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2.5 rounded-2xl shadow-lg border-4 border-white animate-pulse">
                            <ShieldCheck size={20} />
                        </div>
                    )}
                </div>
                
                <div className="text-center sm:text-left flex-1">
                    <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">{profile?.username || username}</h1>
                        {(isStaff || isSuperuser) && <BadgeCheck className="text-indigo-600" size={26} />}
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[5px] mb-6">
                        Otoritas: {isSuperuser ? 'Pusat Kontrol Sistem' : isStaff ? 'Verifikator Data' : 'Anggota Keluarga'}
                    </p>
                    
                    <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                        <div className="px-5 py-2 bg-slate-50 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-100 shadow-sm">Kinship v1.0.5</div>
                        <div className="px-5 py-2 bg-indigo-50 rounded-2xl text-[10px] font-black text-indigo-600 uppercase tracking-widest border border-indigo-100 shadow-sm">Enkripsi Aktif</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* KARTU 1: IDENTITAS DIGITAL (PENYESUAIAN DATA RIIL) */}
                {isSuperuser ? (
                    <div className="bg-amber-500 rounded-[40px] p-10 shadow-xl shadow-amber-500/20 border border-amber-400 relative overflow-hidden group">
                        <div className="absolute -right-10 -top-10 text-amber-400/50 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700">
                            <ShieldCheck size={200} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-4 bg-white/20 rounded-2xl text-white backdrop-blur-sm">
                                    <ShieldCheck size={28} />
                                </div>
                                <h3 className="font-black text-white uppercase text-xs tracking-[3px]">Otoritas Sistem Tertinggi</h3>
                            </div>
                            <div className="space-y-4 text-white">
                                <h2 className="text-3xl font-black italic tracking-tighter">System Administrator</h2>
                                <p className="text-amber-100 font-medium text-sm leading-relaxed max-w-sm">
                                    Sebagai pemegang otoritas tertinggi, Anda tidak memerlukan tautan NIK (Nomor Induk Kependudukan) untuk mengelola aplikasi.
                                </p>
                                <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-white/10 rounded-full border border-white/20 backdrop-blur-sm">
                                    <Lock size={14} className="text-amber-100" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-100">Bypass Identitas Aktif</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[40px] p-10 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-500 relative group overflow-hidden">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                                <Fingerprint size={28} />
                            </div>
                            <h3 className="font-black text-slate-800 uppercase text-xs tracking-[3px]">Identitas Sah</h3>
                        </div>

                        <div className="space-y-8">
                            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 relative overflow-hidden group-hover:bg-white group-hover:border-indigo-100 transition-all duration-500">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">NIK Terdaftar (Masking)</p>
                                <p className="text-xl font-bold text-slate-700 font-mono tracking-[0.2em]">
                                    {profile?.nik_display || "BELUM TAUTKAN IDENTITAS"}
                                </p>
                                <Lock className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200" size={32} />
                            </div>

                            {profile?.nik_display ? (
                                <div className="flex items-start gap-5 p-6 rounded-3xl bg-emerald-50 border border-emerald-100 shadow-inner">
                                    <div className="bg-emerald-500 text-white p-2.5 rounded-xl shadow-lg"><ShieldCheck size={20} /></div>
                                    <div>
                                        <p className="text-sm font-black text-emerald-900 uppercase tracking-tight">Tervalidasi Sistem</p>
                                        <p className="text-[11px] text-emerald-700 mt-1 leading-relaxed font-medium">Identitas digital Anda telah diotorisasi dan tertaut secara otomatis dengan data silsilah.</p>
                                    </div>
                                </div>
                            ) : (
                                <button onClick={() => window.location.href = '/onboarding'} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-xs hover:bg-indigo-600 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl"><ExternalLink size={18} /> LENGKAPI NIK ANDA</button>
                            )}
                        </div>
                    </div>
                )}

                {/* KARTU 2: KEAMANAN AKSES */}
                <div className="bg-white rounded-[40px] p-10 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-500 group text-left">
                    <div className="flex items-center gap-4 mb-10 text-slate-800">
                        <div className="p-4 bg-rose-50 rounded-2xl text-rose-600 shadow-inner group-hover:bg-rose-600 group-hover:text-white transition-all duration-500">
                            <Key size={28} />
                        </div>
                        <h3 className="font-black uppercase text-xs tracking-[3px]">Keamanan Sesi</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-6 rounded-[32px] bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 transition-all">
                            <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-white rounded-xl shadow-sm text-slate-400 shrink-0"><Mail size={18} /></div>
                                <div className="truncate">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Email Terdaftar</p>
                                    <p className="text-xs font-bold text-slate-700 truncate">{profile?.email || '*********@mail.com'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 p-5 rounded-3xl bg-rose-50 text-rose-600 font-black text-xs hover:bg-rose-600 hover:text-white transition-all duration-300 active:scale-95 group/btn">
                                <LogOut size={22} className="group-hover/btn:-translate-x-1 transition-transform" />
                                <span className="uppercase tracking-[3px]">LOG OUT SYSTEM</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-20 text-center opacity-30">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[5px]">Kinship Secure Identity Protocol</p>
            </div>
        </div>
    );
};

export default Settings;