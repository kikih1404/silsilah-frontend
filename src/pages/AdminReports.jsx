import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { 
    History, 
    UserX, 
    HeartCrack, 
    CheckCircle, 
    Clock, 
    AlertTriangle, 
    Loader2,
    ShieldCheck,
    ArrowRight,
    UserSearch,
    XCircle,
    Download,
    Undo2,
    CheckSquare
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

/**
 * PAGE: ADMIN REPORTS (Status Mutation Control)
 * Deskripsi: Tahap 5 Blueprint. Tempat Admin memproses laporan krusial (Wafat/Cerai).
 * Logika: Melakukan sinkronisasi otomatis ke Master Database Penduduk.
 */
const AdminReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [ceraiModalData, setCeraiModalData] = useState(null); // { report, anakList }
    const [anakIkutIstri, setAnakIkutIstri] = useState([]);
    const [filterStatus, setFilterStatus] = useState('PENDING'); // PENDING atau APPROVED

    // --- LOGIKA: TARIK DAFTAR LAPORAN ---
    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await api.get(`admin/reports/?status=${filterStatus}`);
            setReports(res.data);
        } catch (err) {
            toast.error("Gagal mengambil laporan.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [filterStatus]);

    const handleValidate = async (report) => {
        if (report.type === 'CERAI') {
            setProcessingId(report.id);
            try {
                // Tarik daftar anak
                const res = await api.get(`admin/get-anak-cerai/${report.id_relasi}/`);
                if (res.data && res.data.length > 0) {
                    setCeraiModalData({ report, anakList: res.data });
                    setProcessingId(null);
                    return; // Stop here, modal will handle the rest
                } else {
                    // Kalau ga ada anak, langsung proses cerai biasa
                    await prosesValidasiCerai(report, []);
                }
            } catch (e) {
                toast.error("Gagal menarik data anak");
                setProcessingId(null);
            }
        } else if (report.type === 'WAFAT') {
            await prosesValidasiWafat(report);
        }
    };

    const prosesValidasiWafat = async (report) => {
        setProcessingId(report.id);
        const loadToast = toast.loading(`Memproses mutasi data ${report.target_nama}...`);
        try {
            await api.patch(`admin/update-status-hidup/${report.target_nik}/`, { status_hidup: false, report_id: report.id });
            toast.success(`Berhasil! Silsilah ${report.target_nama} telah dimutakhirkan.`, { id: loadToast });
            setReports(prev => prev.filter(r => r.id !== report.id));
        } catch (err) {
            toast.error("Gagal sinkronisasi ke database kependudukan.", { id: loadToast });
        } finally {
            setProcessingId(null);
        }
    };

    const prosesValidasiCerai = async (report, anakIkutIstriArr) => {
        setProcessingId(report.id);
        const loadToast = toast.loading(`Memecah KK ${report.target_nama}...`);
        try {
            await api.patch(`admin/update-status-cerai/${report.id_relasi}/`, { 
                status_perkawinan: 'CERAI HIDUP', 
                report_id: report.id,
                anak_ikut_istri: anakIkutIstriArr 
            });
            toast.success(`Berhasil memecah KK dan memproses cerai.`, { id: loadToast });
            setReports(prev => prev.filter(r => r.id !== report.id));
            setCeraiModalData(null);
            setAnakIkutIstri([]);
        } catch (err) {
            toast.error("Gagal sinkronisasi perceraian.", { id: loadToast });
        } finally {
            setProcessingId(null);
        }
    };

    // --- LOGIKA: TOLAK LAPORAN ---
    const handleIgnore = async (id) => {
        if (window.confirm("Tolak laporan ini? Data silsilah tidak akan berubah.")) {
            try {
                await api.post(`admin/reject-report/${id}/`);
                setReports(prev => prev.filter(r => r.id !== id));
                toast.success("Laporan ditolak.");
            } catch(e) {
                toast.error("Gagal menolak laporan.");
            }
        }
    };

    // --- LOGIKA: UNDO LAPORAN ---
    const handleUndo = async (id) => {
        if (window.confirm("Peringatan Keras! Anda akan membatalkan validasi ini (Undo) dan mengembalikan struktur Silsilah ke kondisi aslinya. Lanjutkan?")) {
            setProcessingId(id);
            const loadToast = toast.loading("Membatalkan validasi (Rollback)...");
            try {
                await api.post(`admin/undo/${id}/`);
                toast.success("Berhasil! Silsilah telah dikembalikan (Undo).", { id: loadToast });
                setReports(prev => prev.filter(r => r.id !== id));
            } catch (err) {
                toast.error(err.response?.data?.error || "Gagal melakukan Undo. Data mungkin korup.", { id: loadToast });
            } finally {
                setProcessingId(null);
            }
        }
    };

    return (
        <div className="p-4 sm:p-10 max-w-6xl mx-auto animate-in fade-in duration-700 pb-20">
            <Toaster position="top-center" />

            {/* HEADER - KINSHIP LUXURY STYLE */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
                <div>
                    <div className="flex items-center gap-4 mb-3">
                        <div className="bg-slate-900 p-3 rounded-[20px] text-rose-500 shadow-2xl">
                            <History size={28} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Laporan Anomali</h1>
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[5px] ml-1">Pusat Validasi Mutasi Silsilah</p>
                </div>

                <div className="flex gap-2 bg-slate-100 p-1 rounded-[24px]">
                    <button 
                        onClick={() => setFilterStatus('PENDING')}
                        className={`px-8 py-3 rounded-[20px] font-black text-[10px] tracking-widest uppercase transition-all duration-300 ${filterStatus === 'PENDING' ? 'bg-amber-100 text-amber-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <span className="flex items-center gap-2"><AlertTriangle size={14}/> PENDING</span>
                    </button>
                    <button 
                        onClick={() => setFilterStatus('APPROVED')}
                        className={`px-8 py-3 rounded-[20px] font-black text-[10px] tracking-widest uppercase transition-all duration-300 ${filterStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <span className="flex items-center gap-2"><CheckSquare size={14}/> TERVALIDASI</span>
                    </button>
                </div>
            </header>

            {/* LIST LAPORAN */}
            <div className="grid grid-cols-1 gap-8">
                {loading ? (
                    <div className="py-24 text-center">
                        <Loader2 className="animate-spin mx-auto text-indigo-600 mb-4" size={48} />
                        <p className="font-black text-slate-300 uppercase tracking-widest text-[10px]">Sinkronisasi Otoritas...</p>
                    </div>
                ) : reports.map((report) => (
                    <div key={report.id} className="bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 group hover:border-indigo-400 transition-all duration-300 text-left">
                        
                        <div className="flex items-center gap-4 w-full">
                            {/* Icon Status */}
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner
                                ${report.type === 'WAFAT' ? 'bg-slate-100 text-slate-600' : 'bg-rose-50 text-rose-600'}
                            `}>
                                {report.type === 'WAFAT' ? <UserX size={20} /> : <HeartCrack size={20} />}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-lg font-black text-slate-900 uppercase italic">{report.target_nama}</h3>
                                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                                        <Clock size={12}/> {report.date}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-slate-500 mb-3">
                                    <p className="text-[10px] font-black font-mono tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{report.target_nik}</p>
                                    <p className="text-[10px] font-bold uppercase">Pelapor: <span className="text-indigo-600 font-black">@{report.reporter}</span></p>
                                </div>
                                {report.foto_bukti && (
                                    <div className="mt-1">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Foto Bukti:</p>
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                            <img 
                                                src={report.foto_bukti} 
                                                alt="Bukti Laporan" 
                                                className="h-32 w-auto max-w-full rounded-xl shadow-sm border border-slate-200 object-cover cursor-pointer hover:scale-[1.02] hover:shadow-md transition-all" 
                                                onClick={() => window.open(report.foto_bukti, '_blank')} 
                                                title="Klik untuk melihat ukuran penuh"
                                            />
                                            <a 
                                                href={report.foto_bukti} 
                                                download 
                                                target="_blank" 
                                                className="px-4 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-[10px] hover:bg-indigo-100 hover:text-indigo-700 transition-all uppercase tracking-widest flex items-center gap-2 border border-indigo-100 shadow-sm whitespace-nowrap"
                                            >
                                                <Download size={14} />
                                                Unduh Foto
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Button Actions */}
                        <div className="flex gap-2 w-full md:w-auto shrink-0">
                            {filterStatus === 'PENDING' ? (
                                <>
                                    <button 
                                        onClick={() => handleIgnore(report.id)}
                                        className="px-5 py-2.5 bg-slate-100 text-slate-400 rounded-xl font-black text-[10px] hover:bg-slate-200 hover:text-slate-600 transition-all active:scale-95 uppercase tracking-widest flex-1 md:flex-none text-center"
                                    >
                                        Abaikan
                                    </button>
                                    <button 
                                        onClick={() => handleValidate(report)}
                                        disabled={processingId === report.id}
                                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-black text-[10px] hover:bg-black shadow-md shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 flex-1 md:flex-none"
                                    >
                                        {processingId === report.id ? <Loader2 className="animate-spin" size={14} /> : <ShieldCheck size={14} />}
                                        VALIDASI
                                    </button>
                                </>
                            ) : (
                                <button 
                                    onClick={() => handleUndo(report.id)}
                                    disabled={processingId === report.id}
                                    className="px-6 py-2.5 bg-rose-600 text-white rounded-xl font-black text-[10px] hover:bg-black shadow-md shadow-rose-200 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 flex-1 md:flex-none"
                                >
                                    {processingId === report.id ? <Loader2 className="animate-spin" size={14} /> : <Undo2 size={14} />}
                                    BATALKAN (UNDO)
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* EMPTY STATE */}
                {!loading && reports.length === 0 && (
                    <div className="py-40 text-center bg-white rounded-[64px] border-2 border-dashed border-slate-100 shadow-inner animate-in zoom-in-95">
                        <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-8 shadow-inner shadow-emerald-100">
                            <ShieldCheck size={56} />
                        </div>
                        <h3 className="text-3xl font-black text-slate-800 mb-2 italic uppercase">Database Terpelihara</h3>
                        <p className="text-slate-400 font-medium max-w-sm mx-auto px-10 leading-relaxed uppercase text-[10px] tracking-[4px]">Data silsilah 100% akurat</p>
                    </div>
                )}
            </div>

            {/* PROTOKOL PANEL */}
            <div className="mt-20 p-10 bg-slate-900 rounded-[64px] text-white flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-indigo-500/10 to-transparent pointer-events-none"></div>
                <div className="bg-white/10 p-6 rounded-[36px] backdrop-blur-md relative z-10 shadow-inner">
                    <ShieldCheck size={48} className="text-indigo-400" />
                </div>
                <div className="relative z-10 text-center md:text-left">
                    <h4 className="text-xl font-black italic tracking-tight mb-2 uppercase">Protokol Mutasi Identitas</h4>
                    <p className="text-slate-400 text-sm leading-relaxed max-w-2xl font-medium">
                        Tindakan <b>"Validasi Mutasi"</b> akan secara permanen mengubah struktur data kependudukan dan tampilan pohon silsilah keluarga besar. Pastikan laporan telah didukung dokumen sah. Seluruh log perubahan akan disimpan di pusat audit sistem.
                    </p>
                </div>
                <ArrowRight size={40} className="text-white/10 hidden xl:block ml-auto" />
            </div>

            {/* MODAL CERAI HAK ASUH ANAK */}
            {ceraiModalData && (
                <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <HeartCrack size={32} className="text-rose-500" />
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tight">Pecah Kartu Keluarga</h3>
                        </div>
                        <p className="text-slate-500 text-sm mb-6">Pilih anak-anak yang akan <b className="text-indigo-600">ikut ke Kartu Keluarga (KK) baru sang Istri</b>. Anak yang tidak dipilih otomatis tetap berada di KK Suami (Kepala Keluarga awal).</p>
                        
                        <div className="space-y-3 mb-8 max-h-[40vh] overflow-y-auto pr-2">
                            {ceraiModalData.anakList.map(anak => (
                                <label key={anak.id} className="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-100 cursor-pointer hover:border-indigo-200 hover:bg-indigo-50/50 transition-all">
                                    <div>
                                        <p className="font-bold text-slate-800 uppercase">{anak.nama}</p>
                                        <p className="text-[10px] font-black font-mono text-slate-400">{anak.nik}</p>
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-600"
                                        checked={anakIkutIstri.includes(anak.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) setAnakIkutIstri([...anakIkutIstri, anak.id]);
                                            else setAnakIkutIstri(anakIkutIstri.filter(id => id !== anak.id));
                                        }}
                                    />
                                </label>
                            ))}
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={() => { setCeraiModalData(null); setAnakIkutIstri([]); }}
                                className="px-6 py-3 bg-slate-100 text-slate-500 rounded-xl font-black text-[12px] uppercase tracking-widest hover:bg-slate-200 transition-all flex-1"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={() => prosesValidasiCerai(ceraiModalData.report, anakIkutIstri)}
                                className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black text-[12px] uppercase tracking-widest hover:bg-rose-700 shadow-lg shadow-rose-200 transition-all flex-1"
                            >
                                Proses Cerai
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminReports;