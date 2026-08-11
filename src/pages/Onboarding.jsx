import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
    Fingerprint, 
    TreeDeciduous, 
    ArrowRight, 
    CheckCircle2, 
    ShieldCheck, 
    AlertCircle,
    Loader2,
    UserCheck,
    Search
} from 'lucide-react';
import AddFamily from './AddFamily';
import toast, { Toaster } from 'react-hot-toast';

/**
 * PAGE: ONBOARDING (Smart Identity Gateway)
 * Versi Final Kinship: Fokus pada Otomatisasi NIK & Auto-Merge.
 * Perubahan: Menghapus fitur kode undangan manual.
 */
const Onboarding = () => {
    const [step, setStep] = useState(1);
    const [nik, setNik] = useState('');
    const [loading, setLoading] = useState(false);
    const [isExistingMember, setIsExistingMember] = useState(false);

    // Proteksi Keamanan: Jika sudah verified, arahkan ke dashboard
    useEffect(() => {
        const isVerified = localStorage.getItem('is_verified') === 'true';
        if (isVerified === true) {
            // window.location.href = '/'; 
        }
    }, []);

    // --- LANGKAH 1: IDENTIFIKASI & SMART ROUTING ---
    const handleCheckIdentity = async () => {
        if (nik.length < 16) {
            toast.error("NIK harus 16 digit lengkap.");
            return;
        }

        setLoading(true);
        try {
            // 1. Tautkan NIK ke akun (Claim-NIK)
            const claimRes = await api.post('claim-nik/', { nik });
            localStorage.setItem('has_nik', 'true');

            // 2. Baca data dari response Claim-NIK untuk menghindari error 403 (Permission)
            const res = { data: claimRes.data.data };
            
            if (res.data.no_kk_aktif && res.data.no_kk_aktif !== "Belum Masuk KK") {
                // LOGIKA AUTO-MERGE: User sudah ada di database relasi
                setIsExistingMember(true);
                toast.success(`Identitas sah: ${res.data.nama}. Silsilah Anda telah tersambung!`, { icon: '✨' });
                setTimeout(() => setStep(3), 1500); 
            } else {
                // User baru atau belum memiliki kelompok keluarga
                toast.success(`Selamat datang ${res.data.nama}! Mari lengkapi data keluarga Anda.`);
                setTimeout(() => setStep(2), 1500);
            }

        } catch (err) {
            if (err.response?.status === 404) {
                // NIK baru (Akar silsilah baru)
                toast("Identitas baru terdeteksi. Silakan mulai pendaftaran keluarga.", { icon: '🌱' });
                setTimeout(() => setStep(2), 1500);
            } else {
                toast.error(err.response?.data?.error || "Gagal melakukan verifikasi identitas.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Callback saat AddFamily berhasil (Tanpa perlu menangkap kode undangan lagi)
    const handleAddFamilySuccess = () => {
        setStep(3);
    };

    return (
        <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center py-12 px-6 overflow-x-hidden relative">
            <Toaster position="top-center" />
            
            {/* Dekoratif Heritage Background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>

            {/* HEADER & MODERN STEPPER */}
            <div className="relative z-10 w-full max-w-xl text-center mb-16">
                <div className="flex items-center justify-center gap-3 mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-100">
                        <TreeDeciduous size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tighter italic text-left">
                        Kinship <span className="text-indigo-600 font-medium tracking-tight">Onboarding</span>
                    </h1>
                </div>

                {/* VISUAL STEPPER */}
                <div className="flex items-center justify-between relative px-10">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex flex-col items-center relative z-10">
                            <div className={`
                                w-12 h-12 rounded-[18px] flex items-center justify-center font-black transition-all duration-700
                                ${step >= s ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'bg-white text-slate-200 border border-slate-100'}
                            `}>
                                {step > s ? <CheckCircle2 size={24} /> : s}
                            </div>
                            <p className={`text-[9px] font-black uppercase tracking-[3px] mt-4 ${step >= s ? 'text-indigo-600' : 'text-slate-300'}`}>
                                {s === 1 ? 'Identitas' : s === 2 ? 'Keluarga' : 'Selesai'}
                            </p>
                        </div>
                    ))}
                    <div className="absolute top-6 left-0 w-full h-[2px] bg-slate-100 -z-0">
                        <div className="h-full bg-indigo-600 transition-all duration-1000 ease-out" style={{ width: `${(step - 1) * 50}%` }}></div>
                    </div>
                </div>
            </div>

            {/* --- STEP 1: VERIFIKASI NIK --- */}
            {step === 1 && (
                <div className="w-full max-w-md bg-white p-10 rounded-[48px] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.06)] border border-white relative z-10 animate-in fade-in zoom-in-95 duration-500">
                    <div className="bg-indigo-50 w-20 h-20 rounded-[32px] flex items-center justify-center text-indigo-600 mx-auto mb-8 shadow-inner">
                        <Fingerprint size={44} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight text-center">Kenali Diri Anda</h2>
                    <p className="text-slate-500 text-sm leading-relaxed mb-10 text-center px-4 font-medium">
                        Masukkan 16 digit NIK pribadi untuk menyambungkan akun dengan jaringan silsilah keluarga besar Anda.
                    </p>

                    <div className="space-y-6">
                        <input 
                            type="text" maxLength="16" placeholder="0000 0000 0000 0000"
                            className="w-full px-6 py-5 rounded-3xl bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 transition-all text-center font-mono text-xl tracking-[0.2em] font-bold text-slate-700"
                            value={nik}
                            onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                        />

                        <button 
                            onClick={handleCheckIdentity}
                            disabled={loading || nik.length < 16}
                            className="w-full bg-slate-900 text-white py-5 rounded-[32px] font-black shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50 group active:scale-95"
                        >
                            {loading ? <Loader2 className="animate-spin" size={24} /> : (
                                <>
                                    <span>Lanjutkan Verifikasi</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* --- STEP 2: INPUT KELUARGA (CROWDSOURCING) --- */}
            {step === 2 && (
                <div className="w-full max-w-6xl animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="text-center mb-12">
                        <span className="bg-indigo-50 text-indigo-600 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[4px] mb-4 inline-block shadow-sm">Tahap Konstruksi Ranting</span>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Bangun Jaringan Keluarga</h2>
                        <p className="text-slate-500 mt-2 font-medium px-10">Lengkapi data keluarga inti Anda. Sistem akan otomatis menggabungkan silsilah jika data sudah tersedia.</p>
                    </div>
                    
                    <AddFamily 
                        onSuccess={handleAddFamilySuccess} 
                        initialNik={nik} 
                        isOnboarding={true} 
                    />
                </div>
            )}

            {/* --- STEP 3: FINAL CELEBRATION --- */}
            {step === 3 && (
                <div className="w-full max-w-md bg-white p-12 rounded-[56px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] border border-white text-center animate-in fade-in zoom-in-90 duration-500">
                    <div className="relative mb-12">
                        <div className="w-32 h-32 bg-emerald-50 rounded-[40px] flex items-center justify-center text-emerald-500 mx-auto rotate-12 transition-transform hover:rotate-0 duration-500 shadow-inner">
                            <UserCheck size={64} />
                        </div>
                        <div className="absolute -top-4 -right-4 w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center text-white font-black shadow-lg animate-bounce">✨</div>
                    </div>
                    
                    <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight leading-tight">Proses Sinkronisasi <br/>Berhasil!</h2>
                    <p className="text-slate-500 text-sm leading-relaxed mb-12 px-6 font-medium">
                        {isExistingMember 
                            ? "Identitas Anda telah kami temukan dan hubungkan ke dalam dahan keluarga besar yang sudah terdaftar." 
                            : "Selamat! Anda adalah orang pertama yang mendaftarkan silsilah keluarga ini ke dalam sistem Kinship."}
                    </p>
                    
                    <button 
                        onClick={() => window.location.href = '/'}
                        className="w-full bg-indigo-600 text-white py-6 rounded-[32px] font-black shadow-xl shadow-indigo-100 hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-95 group"
                    >
                        <TreeDeciduous size={24} className="group-hover:scale-125 transition-transform duration-500" />
                        <span className="uppercase tracking-widest text-xs">Jelajahi Pohon Silsilah</span>
                    </button>
                </div>
            )}

            {/* FOOTER PROTOKOL */}
            <div className="mt-auto pt-16 opacity-30 flex flex-col items-center gap-4">
                <div className="h-px w-20 bg-slate-300"></div>
                <p className="text-[10px] font-black uppercase tracking-[6px] text-slate-400">Kinship Otoritas Pusat</p>
            </div>
        </div>
    );
};

export default Onboarding;