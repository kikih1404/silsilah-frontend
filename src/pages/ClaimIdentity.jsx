import React, { useState } from 'react';
import api from '../api/axios';
import { UserCheck, ShieldAlert, Fingerprint } from 'lucide-react';

const ClaimIdentity = () => {
    const [nik, setNik] = useState('');
    const [status, setStatus] = useState(null);

    const handleClaim = async () => {
        try {
            const res = await api.post('claim-nik/', { nik });
            setStatus({ type: 'success', msg: res.data.message });
        } catch (err) {
            setStatus({ type: 'error', msg: err.response?.data?.error || "Gagal klaim." });
        }
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <div className="bg-white rounded-[32px] p-10 shadow-xl shadow-slate-100 border border-slate-50">
                <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                    <Fingerprint size={32} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-2">Klaim Profil NIK</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    Hubungkan akun Anda dengan data kependudukan untuk melihat pohon keluarga besar Anda secara otomatis.
                </p>

                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Nomor Induk Kependudukan (NIK)</label>
                        <input 
                            type="text" placeholder="Masukkan 16 digit NIK Anda..."
                            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono text-lg"
                            value={nik}
                            onChange={(e) => setNik(e.target.value)}
                        />
                    </div>

                    {status && (
                        <div className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            <ShieldAlert size={20} />
                            <p className="text-sm font-bold">{status.msg}</p>
                        </div>
                    )}

                    <button 
                        onClick={handleClaim}
                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-3"
                    >
                        <UserCheck size={20} />
                        Verifikasi Identitas Saya
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ClaimIdentity;