import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Save, Users, Trash2, Info, Loader2, UserPlus, Fingerprint, UserCircle, Home, ListOrdered } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * COMPONENT: ADD FAMILY (Unlimited Sibling Version)
 * Deskripsi: Form input satu KK dan banyak anggota dengan urutan anak dinamis.
 * Keunggulan: Menghilangkan kerumitan dropdown urutan anak yang kaku.
 */
const AddFamily = ({ onSuccess, initialNik = '', isOnboarding = false }) => {
    const [form, setForm] = useState({ 
        no_kk: '', 
        alamat: '', 
        anggota: [] 
    });
    const [loading, setLoading] = useState(false);

    // Inisialisasi: Baris pertama otomatis terisi NIK pendaftar
    useEffect(() => {
        if (initialNik && form.anggota.length === 0) {
            setForm(prev => ({
                ...prev,
                anggota: [{ 
                    nik: initialNik, 
                    nama: '', 
                    jenis_kelamin: 'L', 
                    hubungan: 'KEPALA KELUARGA',
                    urutan_anak: 1,
                    urutan_istri: '',
                    status_perkawinan: 'BELUM KAWIN',
                    status_anak: 'KANDUNG',
                    foto: null,
                    foto_url: null
                }]
            }));
        }
    }, [initialNik]);

    const addMember = () => {
        // FIX 4: Hitung hanya anggota yang memiliki hubungan 'ANAK' untuk urutan otomatis
        const jumlahAnak = form.anggota.filter(a => a.hubungan === 'ANAK').length;
        
        setForm({
            ...form,
            anggota: [...form.anggota, { 
                nik: '', 
                nama: '', 
                jenis_kelamin: 'L', 
                hubungan: 'ANAK',
                urutan_anak: jumlahAnak + 1, // Memberi saran urutan anak yang akurat
                urutan_istri: '',
                status_perkawinan: 'BELUM KAWIN',
                status_anak: 'KANDUNG',
                ibu_kandung_nik: '',
                foto: null,
                foto_url: null
            }]
        });
    };

    const removeMember = (index) => {
        if (form.anggota.length === 1) return toast.error("Minimal harus ada 1 anggota keluarga.");
        const updated = form.anggota.filter((_, i) => i !== index);
        setForm({ ...form, anggota: updated });
    };

    const updateMember = (index, field, val) => {
        const updated = [...form.anggota];
        updated[index][field] = val;
        setForm({ ...form, anggota: updated });
    };

    const handlePhotoChange = (index, e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validasi Ukuran Maksimal 2MB
        if (file.size > 2 * 1024 * 1024) {
            return toast.error("Ukuran foto maksimal 2MB!");
        }

        const updated = [...form.anggota];
        updated[index].foto = file;
        updated[index].foto_url = URL.createObjectURL(file);
        setForm({ ...form, anggota: updated });
    };

    const handleSubmit = async () => {
        if (form.no_kk.length < 16) return toast.error("Nomor KK harus 16 digit.");
        if (form.anggota.some(a => a.nik.length < 16)) return toast.error("Semua NIK anggota wajib 16 digit.");
        if (form.anggota.some(a => !a.nama)) return toast.error("Nama anggota tidak boleh kosong.");

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('no_kk', form.no_kk);
            formData.append('alamat', form.alamat);
            
            // Bersihkan properti 'foto' dan 'foto_url' dari array sebelum di-stringify
            const cleanAnggotaList = form.anggota.map(a => {
                const { foto, foto_url, ...rest } = a;
                return rest;
            });
            formData.append('anggota_json', JSON.stringify(cleanAnggotaList));

            // Append file fisik secara terpisah
            form.anggota.forEach((a, idx) => {
                if (a.foto) {
                    formData.append(`foto_${idx}`, a.foto);
                }
            });

            const res = await api.post('tambah-keluarga-massal/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            const codeFromBackend = res.data.kode_undangan;
            toast.success("Jaringan keluarga berhasil disinkronkan!");

            if (isOnboarding && onSuccess) {
                onSuccess(codeFromBackend);
            } else {
                setForm({ no_kk: '', alamat: '', anggota: [] });
            }
        } catch (err) {
            toast.error(err.response?.data?.error || "Gagal sinkronisasi. Cek kembali data.");
        } finally {
            setLoading(false);
        }
    };

    const possibleMothers = form.anggota.filter(m => (m.hubungan === 'ISTRI' || m.hubungan === 'KEPALA KELUARGA') && m.jenis_kelamin === 'P' && m.nama.trim() !== '');

    return (
        <div className={`${isOnboarding ? 'w-full' : 'p-4 sm:p-10 max-w-7xl mx-auto pb-20'}`}>
            <Toaster position="top-center" />
            
            {!isOnboarding && (
                <header className="mb-12 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="bg-indigo-600 p-3 rounded-[20px] text-white shadow-xl">
                            <Users size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">E-Crowdsourcing</h1>
                            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[3px]">Input Kartu Keluarga Baru</p>
                        </div>
                    </div>
                </header>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                
                {/* FORM KARTU KELUARGA */}
                <div className="lg:col-span-4 lg:sticky lg:top-8 h-fit space-y-6">
                    <div className="bg-white p-8 rounded-[48px] shadow-xl border border-slate-50 relative overflow-hidden">
                        <div className="flex items-center gap-3 mb-10 text-indigo-600">
                            <Home size={24} />
                            <h3 className="font-black text-slate-800 uppercase text-xs tracking-[3px]">Data Rumah</h3>
                        </div>
                        
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase ml-1">Nomor Kartu Keluarga (16 Digit)</label>
                                <input 
                                    type="text" placeholder="3271..." maxLength="16"
                                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none text-base focus:ring-4 focus:ring-indigo-100 font-mono font-bold transition-all text-slate-700"
                                    value={form.no_kk}
                                    onChange={(e) => setForm({...form, no_kk: e.target.value.replace(/\D/g,'')})}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase ml-1">Alamat Lengkap Domisili</label>
                                <textarea 
                                    placeholder="Jl. Melati No. 5, RT/RW..."
                                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none text-sm font-medium focus:ring-4 focus:ring-indigo-100 h-32 transition-all resize-none"
                                    value={form.alamat}
                                    onChange={(e) => setForm({...form, alamat: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* DAFTAR ANGGOTA */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex justify-between items-center px-4">
                        <h3 className="font-black text-slate-400 uppercase text-[10px] tracking-[4px]">Daftar Anggota Keluarga</h3>
                        <div className="bg-indigo-50 text-indigo-600 px-5 py-1.5 rounded-full text-[10px] font-black uppercase shadow-inner">
                            {form.anggota.length} Jiwa Terdaftar
                        </div>
                    </div>

                    {form.anggota.map((member, i) => (
                        <div key={i} className="bg-white p-8 rounded-[48px] shadow-sm border border-slate-100 relative group animate-in slide-in-from-right-4 duration-500 hover:border-indigo-200 transition-all flex flex-col md:flex-row gap-8">
                            <button onClick={() => removeMember(i)} className="absolute top-6 right-6 p-2.5 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all active:scale-75 z-10"><Trash2 size={20} /></button>

                            {/* UPLOAD FOTO SECTION */}
                            <div className="flex flex-col items-center justify-start shrink-0">
                                <input 
                                    type="file" 
                                    id={`foto-upload-${i}`} 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={(e) => handlePhotoChange(i, e)}
                                />
                                <label 
                                    htmlFor={`foto-upload-${i}`}
                                    className={`w-32 h-32 rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group/avatar
                                        ${member.foto_url ? 'border-indigo-400 shadow-xl shadow-indigo-500/20' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 bg-slate-50'}`}
                                >
                                    {member.foto_url ? (
                                        <>
                                            <img src={member.foto_url} alt="Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Ganti</span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus size={24} className="text-slate-400 group-hover/avatar:text-indigo-500 mb-2 transition-colors" />
                                            <span className="text-[9px] font-black text-slate-400 group-hover/avatar:text-indigo-500 uppercase tracking-widest text-center px-2">Upload Foto<br/>(Max 2MB)</span>
                                        </>
                                    )}
                                </label>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full pt-2">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Fingerprint size={12} className="text-indigo-400"/> NIK 16 Digit</label>
                                    <input type="text" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none text-base font-mono font-bold focus:ring-4 focus:ring-indigo-100 transition-all" value={member.nik} maxLength="16" placeholder="0000000000000000" onChange={(e) => updateMember(i, 'nik', e.target.value.replace(/\D/g,''))} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><UserCircle size={12} className="text-indigo-400"/> Nama Sesuai KTP</label>
                                    <input type="text" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" value={member.nama} placeholder="Nama Lengkap" onChange={(e) => updateMember(i, 'nama', e.target.value.toUpperCase())} />
                                </div>
                                
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block text-left">Jenis Kelamin</label>
                                    <select 
                                        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none text-sm font-bold text-slate-700 appearance-none cursor-pointer focus:ring-4 focus:ring-indigo-100 transition-all"
                                        value={member.jenis_kelamin}
                                        onChange={(e) => updateMember(i, 'jenis_kelamin', e.target.value)}
                                    >
                                        <option value="L">Laki-laki</option>
                                        <option value="P">Perempuan</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:col-span-2">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block text-left">Hubungan Keluarga</label>
                                        <select 
                                            className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none text-sm font-bold text-indigo-600 appearance-none cursor-pointer focus:ring-4 focus:ring-indigo-100 transition-all"
                                            value={member.hubungan}
                                            onChange={(e) => updateMember(i, 'hubungan', e.target.value)}
                                        >
                                            <option value="KEPALA KELUARGA">Kepala Keluarga</option>
                                            <option value="ISTRI">Istri</option>
                                            <option value="ANAK">Anak</option>
                                            <option value="ORANG TUA">Orang Tua</option>
                                            <option value="MENANTU">Menantu</option>
                                            <option value="CUCU">Cucu</option>
                                        </select>
                                    </div>

                                    {/* LOGIKA PENTING: Input Istri Muncul Jika Hubungan = ISTRI */}
                                    {member.hubungan === 'ISTRI' && (
                                        <>
                                            <div className="space-y-2 animate-in zoom-in-95 duration-300">
                                                <label className="flex items-center gap-2 text-[10px] font-black text-rose-600 uppercase tracking-widest ml-1 block text-left">
                                                    Istri Ke- (Urutan)
                                                </label>
                                                <input 
                                                    type="number" min="1"
                                                    className="w-full px-5 py-4 rounded-2xl bg-rose-50 border-none font-black text-sm text-rose-700 focus:ring-4 focus:ring-rose-200 transition-all"
                                                    value={member.urutan_istri || ''}
                                                    placeholder="Misal: 1"
                                                    onChange={(e) => updateMember(i, 'urutan_istri', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2 animate-in zoom-in-95 duration-300">
                                                <label className="flex items-center gap-2 text-[10px] font-black text-rose-600 uppercase tracking-widest ml-1 block text-left">
                                                    Status Perkawinan
                                                </label>
                                                <select 
                                                    className="w-full px-5 py-4 rounded-2xl bg-rose-50 border-none text-sm font-bold text-rose-700 appearance-none cursor-pointer focus:ring-4 focus:ring-rose-200 transition-all"
                                                    value={member.status_perkawinan || 'KAWIN'}
                                                    onChange={(e) => updateMember(i, 'status_perkawinan', e.target.value)}
                                                >
                                                    <option value="KAWIN">KAWIN (Aktif)</option>
                                                    <option value="CERAI HIDUP">CERAI HIDUP</option>
                                                    <option value="CERAI MATI">CERAI MATI</option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {/* LOGIKA PENTING: Input Nomor Urutan Muncul Jika Hubungan = ANAK */}
                                    {member.hubungan === 'ANAK' && (
                                        <>
                                            <div className="space-y-2 animate-in zoom-in-95 duration-300">
                                                <label className="flex items-center gap-2 text-[10px] font-black text-amber-600 uppercase tracking-widest ml-1 block text-left">
                                                    <ListOrdered size={12}/> Anak Ke- (Urutan Lahir)
                                                </label>
                                                <input 
                                                    type="number" min="1"
                                                    className="w-full px-5 py-4 rounded-2xl bg-amber-50 border-none font-black text-sm text-amber-700 focus:ring-4 focus:ring-amber-200 transition-all"
                                                    value={member.urutan_anak || ''}
                                                    placeholder="Misal: 1"
                                                    onChange={(e) => updateMember(i, 'urutan_anak', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2 animate-in zoom-in-95 duration-300">
                                                <label className="flex items-center gap-2 text-[10px] font-black text-pink-600 uppercase tracking-widest ml-1 block text-left">
                                                    Ibu Kandung (Bila Ada 2 Istri)
                                                </label>
                                                <select 
                                                    className="w-full px-5 py-4 rounded-2xl bg-pink-50 border-none text-sm font-bold text-pink-700 appearance-none cursor-pointer focus:ring-4 focus:ring-pink-200 transition-all"
                                                    value={member.ibu_kandung_nik || ''}
                                                    onChange={(e) => updateMember(i, 'ibu_kandung_nik', e.target.value)}
                                                >
                                                    <option value="">-- Pilih Ibu Kandung --</option>
                                                    {possibleMothers.map((m, idx) => (
                                                        <option key={idx} value={m.nik}>{m.nama || "Istri Tanpa Nama"}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2 animate-in zoom-in-95 duration-300">
                                                <label className="flex items-center gap-2 text-[10px] font-black text-amber-600 uppercase tracking-widest ml-1 block text-left">
                                                    Status Anak
                                                </label>
                                                <select 
                                                    className="w-full px-5 py-4 rounded-2xl bg-amber-50 border-none text-sm font-bold text-amber-700 appearance-none cursor-pointer focus:ring-4 focus:ring-amber-200 transition-all"
                                                    value={member.status_anak || 'KANDUNG'}
                                                    onChange={(e) => updateMember(i, 'status_anak', e.target.value)}
                                                >
                                                    <option value="KANDUNG">KANDUNG</option>
                                                    <option value="TIRI">TIRI</option>
                                                    <option value="ANGKAT">ANGKAT</option>
                                                </select>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="flex flex-col sm:flex-row gap-4 pt-8">
                        <button onClick={addMember} className="flex-1 py-5 border-2 border-dashed border-slate-200 rounded-[32px] text-slate-400 font-black text-xs uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-3 active:scale-[0.98]">
                            <UserPlus size={20} /> Tambah Anggota
                        </button>
                        <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-slate-900 text-white py-5 rounded-[32px] font-black text-xs uppercase tracking-[3px] shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50">
                            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} {isOnboarding ? "Sinkronisasi" : "Simpan Data"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddFamily;