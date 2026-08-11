import React, { useEffect, useState, useRef } from 'react';
import api from '../api/axios';
import { 
    UserPlus, Search, Edit3, Trash2, Fingerprint, 
    User, Loader2, Camera, X, Check, Home, Users
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const ResidentManagement = () => {
    const [residents, setResidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPhotoModal, setShowPhotoModal] = useState(false);
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    // State for Add Form
    const [newResident, setNewResident] = useState({
        nik: '', nama: '', jenis_kelamin: 'L', no_kk: '', 
        alamat: '', status_hidup: true, hubungan: 'KEPALA KELUARGA',
        status_perkawinan: 'BELUM KAWIN'
    });
    const [addPhotoFile, setAddPhotoFile] = useState(null);
    const addPhotoRef = useRef(null);
    const [submitting, setSubmitting] = useState(false);

    // State for Edit Form (Super Edit)
    const [editResident, setEditResident] = useState(null);
    const [editPhotoFile, setEditPhotoFile] = useState(null);
    const editPhotoRef = useRef(null);

    const fetchResidents = async () => {
        setLoading(true);
        try {
            const res = await api.get('individu/');
            setResidents(res.data);
        } catch (err) {
            toast.error("Gagal sinkronisasi database kependudukan.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchResidents(); }, []);

    // --- LOGIC: TAMBAH DATA ---
    const handleAddResident = async (e) => {
        e.preventDefault();
        if (newResident.nik.length !== 16 || newResident.no_kk.length !== 16) {
            return toast.error("NIK dan No KK wajib 16 digit.");
        }

        setSubmitting(true);
        try {
            await api.post('tambah-keluarga-massal/', {
                no_kk: newResident.no_kk,
                alamat: newResident.alamat || "Alamat diinput oleh admin",
                anggota: [{
                    nik: newResident.nik,
                    nama: newResident.nama,
                    jenis_kelamin: newResident.jenis_kelamin,
                    hubungan: newResident.hubungan,
                    status_hidup: newResident.status_hidup,
                    status_perkawinan: newResident.status_perkawinan
                }]
            });

            if (addPhotoFile) {
                const formData = new FormData();
                formData.append('foto', addPhotoFile);
                await api.patch(`individu/${newResident.nik}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            
            toast.success("Master Data Berhasil Dimutakhirkan!");
            setShowAddModal(false);
            setNewResident({ nik: '', nama: '', jenis_kelamin: 'L', no_kk: '', alamat: '', status_hidup: true, hubungan: 'KEPALA KELUARGA', status_perkawinan: 'BELUM KAWIN' });
            setAddPhotoFile(null);
            if(addPhotoRef.current) addPhotoRef.current.value = "";
            fetchResidents();
        } catch (err) {
            toast.error("Gagal menyimpan data. Pastikan NIK belum terdaftar atau format valid.");
        } finally {
            setSubmitting(false);
        }
    };

    // --- LOGIC: EDIT DATA (SUPER EDIT) ---
    const openEditModal = (resident) => {
        setEditResident({
            old_nik: resident.nik,
            nik: resident.nik,
            nama: resident.nama,
            jenis_kelamin: resident.jenis_kelamin,
            status_hidup: resident.status_hidup,
            no_kk: resident.no_kk_aktif || '',
            hubungan_keluarga: resident.hubungan_keluarga || 'KEPALA KELUARGA',
            status_perkawinan: resident.status_perkawinan || 'BELUM KAWIN'
        });
        setEditPhotoFile(null);
        setShowEditModal(true);
    };

    const handleEditResident = async (e) => {
        e.preventDefault();
        if (editResident.nik.length !== 16) {
            return toast.error("NIK wajib 16 digit.");
        }
        if (editResident.no_kk && editResident.no_kk.length !== 16) {
            return toast.error("No KK wajib 16 digit jika diisi.");
        }

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('old_nik', editResident.old_nik);
            formData.append('nik', editResident.nik);
            formData.append('nama', editResident.nama);
            formData.append('jenis_kelamin', editResident.jenis_kelamin);
            formData.append('status_hidup', editResident.status_hidup);
            
            if (editResident.no_kk) formData.append('no_kk', editResident.no_kk);
            formData.append('hubungan_keluarga', editResident.hubungan_keluarga);
            formData.append('status_perkawinan', editResident.status_perkawinan);

            if (editPhotoFile) {
                formData.append('foto', editPhotoFile);
            }

            // Menggunakan Endpoint Baru "Super Edit"
            await api.patch(`admin-update-resident/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Data berhasil diperbarui sepenuhnya!");
            setShowEditModal(false);
            fetchResidents();
        } catch (err) {
            toast.error(err.response?.data?.error || "Gagal memperbarui data. Pastikan NIK baru tidak duplikat.");
        } finally {
            setSubmitting(false);
        }
    };

    // --- LOGIC: HAPUS DATA ---
    const handleDelete = async (nik, nama) => {
        if (!nik) return toast.error("NIK tidak ditemukan. Sistem mengunci penghapusan.");
        if (window.confirm(`Hapus data ${nama} dari database? Tindakan ini akan memutus rantai silsilah terkait.`)) {
            try {
                await api.delete(`individu/${nik}/`);
                toast.success("Data berhasil dihapus.");
                fetchResidents();
            } catch (err) {
                toast.error("Gagal menghapus data.");
            }
        }
    };

    const handleViewPhoto = (foto_url) => {
        if (!foto_url) {
            toast.error("Penduduk ini belum memiliki pas foto terdaftar.");
            return;
        }
        setSelectedPhoto(foto_url);
        setShowPhotoModal(true);
    };

    const filteredData = residents.filter(r => 
        r.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (r.no_kk_aktif && r.no_kk_aktif.includes(searchTerm)) ||
        (r.nik_display && r.nik_display.includes(searchTerm))
    );

    return (
        <div className="p-4 sm:p-10 max-w-7xl mx-auto animate-in fade-in duration-700 pb-20">
            <Toaster position="top-center" />
            
            {/* HEADER SECTION */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-indigo-600 p-3 rounded-[20px] text-white shadow-xl shadow-indigo-200">
                            <Fingerprint size={28} />
                        </div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">Master Data Penduduk</h1>
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[5px] ml-1">Otoritas Database Kinship</p>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        <input 
                            type="text" 
                            placeholder="Cari Nama atau No KK..."
                            className="w-full pl-14 pr-6 py-4 rounded-[22px] bg-white border border-slate-100 shadow-sm focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-sm font-bold"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="bg-slate-900 text-white px-8 py-4 rounded-[22px] font-black text-xs hover:bg-indigo-600 transition-all active:scale-95 flex items-center gap-2 shadow-2xl"
                    >
                        <UserPlus size={18} /> TAMBAH NIK
                    </button>
                </div>
            </header>

            {/* TABLE VIEW */}
            <div className="bg-white rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400">
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Individu</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Identitas NIK</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Rumah (No KK)</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Status</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan="5" className="py-32 text-center"><Loader2 className="animate-spin mx-auto text-indigo-600" size={40} /></td></tr>
                            ) : filteredData.map((res) => (
                                <tr key={res.nik || res.nik_display} className="hover:bg-indigo-50/30 transition-all duration-300 group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            {res.foto ? (
                                                <img src={res.foto} alt="Profile" className="w-12 h-12 rounded-[18px] object-cover shadow-inner group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-[18px] bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 shadow-inner">
                                                    <User size={22} />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{res.nama}</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase">{res.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                                                    {res.hubungan_keluarga === 'ISTRI' && (
                                                        <span className={`px-2 py-0.5 text-[8px] font-black rounded-full uppercase tracking-widest ${res.status_perkawinan && res.status_perkawinan.includes('CERAI') ? 'bg-rose-50 text-rose-500' : 'bg-pink-50 text-pink-500'}`}>
                                                            Istri Ke-{res.urutan_istri || '?'} {res.status_perkawinan && res.status_perkawinan.includes('CERAI') ? '(Cerai)' : ''}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-xs font-mono font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                                            {res.nik_display}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Home size={14} className="text-slate-300" />
                                            <span className="text-xs font-bold font-mono tracking-wider">{res.no_kk_aktif || '---'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${res.status_hidup ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                            {res.status_hidup ? 'Hidup' : 'Almarhum'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex justify-end gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleViewPhoto(res.foto)} className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all" title="Lihat Foto"><Camera size={18} /></button>
                                            <button onClick={() => openEditModal(res)} className="p-3 text-slate-400 hover:text-amber-600 hover:bg-white rounded-xl transition-all" title="Ubah Data"><Edit3 size={18} /></button>
                                            <button onClick={() => handleDelete(res.nik, res.nama)} className="p-3 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all" title="Hapus Permanen"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL LIHAT FOTO */}
            {showPhotoModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in" onClick={() => setShowPhotoModal(false)}></div>
                    <div className="relative z-10 w-full max-w-md bg-white p-2 rounded-[40px] shadow-2xl animate-in zoom-in-95 duration-300">
                        <button onClick={() => setShowPhotoModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-rose-500 bg-white rounded-full p-2 shadow-lg"><X size={24}/></button>
                        <img src={selectedPhoto} alt="Foto KTP/Profil" className="w-full h-auto max-h-[70vh] object-cover rounded-[32px]" />
                    </div>
                </div>
            )}

            {/* MODAL EDIT DATA (SUPER EDIT) */}
            {showEditModal && editResident && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in" onClick={() => setShowEditModal(false)}></div>
                    <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 p-10 h-[80vh] overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-center mb-8">
                            <span className="text-[10px] font-black text-amber-500 uppercase tracking-[4px]">Pusat Koreksi Data Individu</span>
                            <button onClick={() => setShowEditModal(false)} className="text-slate-300 hover:text-slate-900"><X size={24}/></button>
                        </div>
                        <form onSubmit={handleEditResident} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">NIK 16 Digit</label>
                                    <input type="text" required className="w-full px-6 py-4 rounded-2xl bg-amber-50/50 font-bold text-sm outline-none focus:ring-2 focus:ring-amber-200" value={editResident.nik} onChange={(e) => setEditResident({...editResident, nik: e.target.value.replace(/\D/g,'')})} maxLength={16} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">No KK Induk</label>
                                    <input type="text" className="w-full px-6 py-4 rounded-2xl bg-amber-50/50 font-bold text-sm outline-none focus:ring-2 focus:ring-amber-200" value={editResident.no_kk} onChange={(e) => setEditResident({...editResident, no_kk: e.target.value.replace(/\D/g,'')})} maxLength={16} placeholder="Kosongkan jika belum masuk KK" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Nama Lengkap</label>
                                <input type="text" required className="w-full px-6 py-4 rounded-2xl bg-slate-50 font-bold text-sm outline-none focus:ring-2 focus:ring-amber-200" value={editResident.nama} onChange={(e) => setEditResident({...editResident, nama: e.target.value.toUpperCase()})} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Hubungan Keluarga</label>
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 font-bold text-sm" value={editResident.hubungan_keluarga} onChange={(e) => setEditResident({...editResident, hubungan_keluarga: e.target.value})}>
                                        <option value="KEPALA KELUARGA">KEPALA KELUARGA</option>
                                        <option value="ISTRI">ISTRI</option>
                                        <option value="ANAK">ANAK</option>
                                        <option value="CUCU">CUCU</option>
                                        <option value="ORANG TUA">ORANG TUA</option>
                                        <option value="MERTUA">MERTUA</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Status Perkawinan</label>
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 font-bold text-sm" value={editResident.status_perkawinan} onChange={(e) => setEditResident({...editResident, status_perkawinan: e.target.value})}>
                                        <option value="BELUM KAWIN">BELUM KAWIN</option>
                                        <option value="KAWIN">KAWIN</option>
                                        <option value="CERAI HIDUP">CERAI HIDUP</option>
                                        <option value="CERAI MATI">CERAI MATI</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Jenis Kelamin</label>
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 font-bold text-sm" value={editResident.jenis_kelamin} onChange={(e) => setEditResident({...editResident, jenis_kelamin: e.target.value})}>
                                        <option value="L">Laki-laki</option>
                                        <option value="P">Perempuan</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Status Hidup</label>
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 font-bold text-sm" value={editResident.status_hidup} onChange={(e) => setEditResident({...editResident, status_hidup: e.target.value === 'true' || e.target.value === true})}>
                                        <option value="true">Hidup</option>
                                        <option value="false">Almarhum</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Perbarui Foto (Opsional)</label>
                                <input type="file" accept="image/*" ref={editPhotoRef} onChange={(e) => setEditPhotoFile(e.target.files[0])} className="w-full px-4 py-3 rounded-2xl bg-slate-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
                            </div>

                            <button disabled={submitting} className="w-full bg-amber-500 hover:bg-amber-600 text-white py-5 rounded-[24px] mt-4 font-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl">
                                {submitting ? <Loader2 className="animate-spin" size={20}/> : <><Check size={20}/> SIMPAN MUTASI DATA</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL FORM TAMBAH DATA */}
            {showAddModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in" onClick={() => setShowAddModal(false)}></div>
                    <div className="bg-white w-full max-w-4xl rounded-[56px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 flex flex-col lg:flex-row">
                        
                        <div className="bg-slate-900 lg:w-72 p-10 text-white flex flex-col justify-between">
                            <div>
                                <Users className="text-indigo-400 mb-6" size={48} />
                                <h2 className="text-2xl font-black italic mb-4 leading-tight">Bantu Warga</h2>
                                <p className="text-slate-400 text-xs leading-relaxed font-medium italic">Gunakan No KK yang sama berulang kali untuk menyatukan kepala keluarga, istri, dan anak di database.</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mt-6 lg:mt-0">
                                <p className="text-[9px] text-indigo-300 font-bold uppercase tracking-widest text-center">Nexus Database Admin</p>
                            </div>
                        </div>

                        <div className="flex-1 p-8 sm:p-12 h-[80vh] overflow-y-auto custom-scrollbar">
                            <div className="flex justify-between items-center mb-8">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[4px]">Data Identitas Warga</span>
                                <button onClick={() => setShowAddModal(false)} className="text-slate-300 hover:text-slate-900 transition-colors"><X size={24}/></button>
                            </div>

                            <form onSubmit={handleAddResident} className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <input type="text" required placeholder="NIK 16 Digit" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-100" value={newResident.nik} onChange={(e) => setNewResident({...newResident, nik: e.target.value.replace(/\D/g,'')})} maxLength={16} />
                                    <input type="text" required placeholder="No KK Induk 16 Digit" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-100" value={newResident.no_kk} onChange={(e) => setNewResident({...newResident, no_kk: e.target.value.replace(/\D/g,'')})} maxLength={16} />
                                </div>
                                
                                <div>
                                    <input type="text" required placeholder="Nama Lengkap Sesuai KTP" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-100" value={newResident.nama} onChange={(e) => setNewResident({...newResident, nama: e.target.value.toUpperCase()})} />
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <select className="w-full px-6 py-4 rounded-2xl bg-indigo-50 text-indigo-700 border-none font-black text-sm cursor-pointer outline-none focus:ring-2 focus:ring-indigo-200" value={newResident.hubungan} onChange={(e) => setNewResident({...newResident, hubungan: e.target.value})}>
                                        <option value="KEPALA KELUARGA">Hubungan: KEPALA KELUARGA</option>
                                        <option value="ISTRI">Hubungan: ISTRI</option>
                                        <option value="ANAK">Hubungan: ANAK</option>
                                        <option value="CUCU">Hubungan: CUCU</option>
                                        <option value="ORANG TUA">Hubungan: ORANG TUA</option>
                                        <option value="MERTUA">Hubungan: MERTUA</option>
                                    </select>
                                    
                                    <select className="w-full px-6 py-4 rounded-2xl bg-indigo-50 text-indigo-700 border-none font-black text-sm cursor-pointer outline-none focus:ring-2 focus:ring-indigo-200" value={newResident.status_perkawinan} onChange={(e) => setNewResident({...newResident, status_perkawinan: e.target.value})}>
                                        <option value="BELUM KAWIN">Status: BELUM KAWIN</option>
                                        <option value="KAWIN">Status: KAWIN</option>
                                        <option value="CERAI HIDUP">Status: CERAI HIDUP</option>
                                        <option value="CERAI MATI">Status: CERAI MATI</option>
                                    </select>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm cursor-pointer" value={newResident.jenis_kelamin} onChange={(e) => setNewResident({...newResident, jenis_kelamin: e.target.value})}>
                                        <option value="L">Laki-laki</option>
                                        <option value="P">Perempuan</option>
                                    </select>
                                    <select className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm cursor-pointer" value={newResident.status_hidup} onChange={(e) => setNewResident({...newResident, status_hidup: e.target.value === 'true'})}>
                                        <option value="true">Status: Hidup</option>
                                        <option value="false">Status: Almarhum</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-400 ml-2 mb-1 block">Pas Foto / Foto KTP (Opsional)</label>
                                    <input type="file" accept="image/*" ref={addPhotoRef} onChange={(e) => setAddPhotoFile(e.target.files[0])} className="w-full px-4 py-3 rounded-2xl bg-slate-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer" />
                                </div>

                                <textarea placeholder="Alamat Terdaftar KK" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm h-20 resize-none outline-none focus:ring-2 focus:ring-indigo-100" value={newResident.alamat} onChange={(e) => setNewResident({...newResident, alamat: e.target.value})}></textarea>

                                <button disabled={submitting} className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black shadow-xl transition-all active:scale-95 disabled:opacity-50 hover:bg-indigo-600 flex items-center justify-center gap-3">
                                    {submitting ? <Loader2 className="animate-spin" size={20}/> : <><Check size={20}/> SIMPAN WARGA KE KK</>}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResidentManagement;