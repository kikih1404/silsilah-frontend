import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { UserCog, Plus, ShieldCheck, Trash2, Mail, Lock, User, Loader2, Fingerprint } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [form, setForm] = useState({ username: '', email: '', password: '', nik: '' });

    const fetchAdmins = async () => {
        setLoading(true);
        try {
            const res = await api.get('manage-staff/');
            setAdmins(res.data);
        } catch (err) {
            toast.error("Gagal mengambil data admin.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const loadToast = toast.loading("Membuat akun Staff Admin...");
        try {
            await api.post('manage-staff/', form);
            toast.success("Akun Admin berhasil dibuat!", { id: loadToast });
            setForm({ username: '', email: '', password: '', nik: '' });
            fetchAdmins();
        } catch (err) {
            toast.error(err.response?.data?.username?.[0] || "Gagal membuat admin.", { id: loadToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRevoke = async (id, username) => {
        if (window.confirm(`Yakin ingin mencabut hak akses admin dari @${username} (Akun akan dihapus)?`)) {
            try {
                await api.delete(`manage-staff/${id}/`);
                toast.success(`Akses @${username} berhasil dicabut.`);
                setAdmins(prev => prev.filter(a => a.id !== id));
            } catch (err) {
                toast.error("Gagal mencabut akses admin.");
            }
        }
    };

    return (
        <div className="p-4 sm:p-10 max-w-6xl mx-auto animate-in fade-in duration-700 pb-20">
            <Toaster position="top-center" />
            {/* HEADER */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
                <div>
                    <div className="flex items-center gap-4 mb-3">
                        <div className="bg-slate-900 p-3 rounded-[20px] text-blue-400 shadow-2xl shadow-blue-900/50">
                            <UserCog size={28} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Manajemen Otoritas</h1>
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[5px] ml-1 flex items-center gap-2">
                        <ShieldCheck size={12} className="text-emerald-500" /> Kontrol Akses Sistem Pusat
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* FORM BUAT ADMIN */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm sticky top-10">
                        <h3 className="text-xl font-black text-slate-800 mb-2 uppercase italic tracking-tight">Angkat Staff Baru</h3>
                        <p className="text-xs text-slate-400 font-medium mb-8">Buat akun khusus (is_staff) yang memiliki wewenang memvalidasi mutasi data kependudukan.</p>
                        
                        <form onSubmit={handleCreate} className="space-y-5">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Username</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input required type="text" name="username" value={form.username} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all" placeholder="Misal: admin_pencatatan" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Email Pribadi</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input required type="email" name="email" value={form.email} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all" placeholder="admin@kinship.id" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Kata Sandi</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input required type="password" name="password" value={form.password} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all" placeholder="Min. 8 karakter rahasia" />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">NIK Petugas (Opsional)</label>
                                <div className="relative">
                                    <Fingerprint size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input type="text" name="nik" value={form.nik} onChange={handleChange} maxLength={16} className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all" placeholder="16 Digit NIK Pegawai" />
                                </div>
                                <p className="text-[9px] text-slate-400 font-medium mt-2 leading-relaxed">Jika diisi, akun ini akan otomatis ditautkan ke database Individu sebagai bentuk pertanggungjawaban.</p>
                            </div>

                            <button disabled={isSubmitting} type="submit" className="w-full mt-4 bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-blue-900/20 disabled:opacity-50">
                                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                                DAFTARKAN STAFF
                            </button>
                        </form>
                    </div>
                </div>

                {/* DAFTAR STAFF AKTIF */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daftar Verifikator Aktif ({admins.length})</h3>
                        </div>
                        
                        <div className="p-2">
                            {loading ? (
                                <div className="py-32 text-center">
                                    <Loader2 className="animate-spin mx-auto text-blue-600 mb-4" size={40} />
                                </div>
                            ) : admins.length > 0 ? (
                                <div className="space-y-2">
                                    {admins.map((admin) => (
                                        <div key={admin.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-[24px] transition-colors group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-[16px] flex items-center justify-center font-black text-lg">
                                                    {admin.username.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-black text-slate-800">@{admin.username}</h4>
                                                    <p className="text-[10px] font-bold text-slate-400 font-mono mt-0.5">{admin.email}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleRevoke(admin.id, admin.username)}
                                                className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-300 hover:text-white hover:bg-rose-500 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                title="Cabut Akses (Hapus Akun)"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-24 text-center">
                                    <ShieldCheck size={48} className="mx-auto text-slate-200 mb-4" />
                                    <p className="text-sm font-bold text-slate-400">Belum ada staff admin.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageAdmins;