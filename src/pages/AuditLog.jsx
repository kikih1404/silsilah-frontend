import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Database, Search, Clock, UserCheck, ShieldAlert, Activity, FileText } from 'lucide-react';

const AuditLog = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get('audit-logs/');
                setLogs(res.data);
            } catch (err) {
                console.error("Gagal mengambil log:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(log => 
        log.aksi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.detail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 sm:p-10 max-w-6xl mx-auto animate-in fade-in duration-700 pb-20">
            {/* HEADER - SUPERADMIN HACKER STYLE */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
                <div>
                    <div className="flex items-center gap-4 mb-3">
                        <div className="bg-slate-900 p-3 rounded-[20px] text-emerald-400 shadow-2xl shadow-emerald-900/50">
                            <Database size={28} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Sistem Audit Log</h1>
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[5px] ml-1 flex items-center gap-2">
                        <ShieldAlert size={12} className="text-rose-500" /> Pusat Pemantauan Otoritas Tinggi
                    </p>
                </div>
            </header>

            {/* SEARCH & METRICS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <div className="lg:col-span-2 relative">
                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                        <Search size={20} className="text-slate-400" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Cari aktivitas, admin, atau detail..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[24px] shadow-sm text-sm font-bold text-slate-700 placeholder-slate-300 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all"
                    />
                </div>
                
                <div className="bg-slate-900 text-white p-5 rounded-[24px] flex items-center justify-between shadow-xl">
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-1">Total Log Tercatat</p>
                        <h3 className="text-3xl font-black text-emerald-400">{logs.length}</h3>
                    </div>
                    <Activity size={32} className="text-slate-700" />
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white border border-slate-100 rounded-[32px] p-2 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-tl-[24px]">Waktu</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin / User</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Aksi Mutasi</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-tr-[24px]">Detail Sistem</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center">
                                        <div className="animate-pulse flex flex-col items-center">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full mb-4"></div>
                                            <div className="h-4 bg-slate-100 rounded w-48"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => (
                                    <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                                        <td className="p-6">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-slate-800">{new Date(log.waktu).toLocaleDateString('id-ID')}</span>
                                                <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Clock size={10}/> {new Date(log.waktu).toLocaleTimeString('id-ID')}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-lg uppercase tracking-wider">
                                                <UserCheck size={12}/> @{log.user}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <p className="text-sm font-black text-slate-700">{log.aksi}</p>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-start gap-2 text-slate-500">
                                                <FileText size={16} className="mt-0.5 shrink-0 text-slate-300" />
                                                <p className="text-xs font-medium font-mono leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100 break-all">{log.detail}</p>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-24 text-center">
                                        <Database size={48} className="mx-auto text-slate-200 mb-4" />
                                        <p className="text-sm font-bold text-slate-400">Tidak ada log aktivitas ditemukan.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditLog;