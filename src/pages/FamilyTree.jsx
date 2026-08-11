import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
    Background, 
    Controls, 
    applyEdgeChanges, 
    applyNodeChanges, 
    Handle, 
    Position, 
    MarkerType,
    useReactFlow,
    ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../api/axios';
import dagre from 'dagre';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import { User, UserRound, Menu, Camera, Loader2, HeartCrack, UploadCloud, X } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// --- 1. KOMPONEN NODE (Karakter) - Tema Glassmorphism Mewah ---
const PersonNode = ({ data }) => {
    const isMale = data.jenis_kelamin === 'L';
    const isDead = !data.status_hidup;
    const isCentral = data.isTarget;

    return (
        <div className={`
            flex flex-col items-center w-[180px] p-4 rounded-[28px] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl
            backdrop-blur-xl border border-white/50
            ${isCentral 
                ? 'bg-emerald-500/20 shadow-[0_8px_30px_rgba(16,185,129,0.3)] border-emerald-400/50' 
                : 'bg-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)]'
            }
            ${isDead ? 'opacity-70 grayscale' : ''}
        `}>
            {/* Target ada di atas karena arah grafiknya TB (Top-to-Bottom) */}
            <Handle type="target" position={Position.Top} className="!opacity-0" />
            
            {/* Foto Avatar */}
            <div className={`
                w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-inner border-2 relative
                ${isMale 
                    ? 'bg-indigo-500/10 border-indigo-400/50 text-indigo-600' 
                    : 'bg-rose-500/10 border-rose-400/50 text-rose-600'
                }
            `}>
                {data.foto_url ? (
                    <img src={data.foto_url} alt="Profile" className="w-full h-full object-cover rounded-full" />
                ) : (
                    isMale ? <User size={32} strokeWidth={2.5} /> : <UserRound size={32} strokeWidth={2.5} />
                )}

                {isDead && (
                    <div className="absolute -top-2 -right-2 bg-slate-800 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-lg">Wafat</div>
                )}
                {data.isCerai && (
                    <div className="absolute -bottom-2 -left-2 bg-rose-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1"><HeartCrack size={8}/> Cerai</div>
                )}
            </div>

            {/* Identitas */}
            <div className="text-center w-full">
                <h3 className="text-sm font-black text-slate-800 leading-tight truncate w-full tracking-tight">
                    {data.label}
                </h3>
                <div className="w-8 h-[3px] bg-slate-800/10 mx-auto my-1.5 rounded-full"></div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
                    {data.label_relasi || 'Anggota'}
                </p>
            </div>

            {/* Source ada di bawah karena arah grafiknya TB */}
            <Handle type="source" position={Position.Bottom} className="!opacity-0" />
        </div>
    );
};

// --- 2. KOMPONEN NODE PERNIKAHAN (Invisible Union Node) ---
// Node kecil ini bertugas sebagai jembatan yang menghubungkan suami-istri ke anak-anaknya.
const UnionNode = ({ data }) => (
    <div className={`w-6 h-6 rounded-full border-[3px] shadow-lg flex items-center justify-center hover:scale-125 transition-transform ${data.isCerai ? 'bg-rose-50 border-rose-400' : 'bg-gradient-to-tr from-emerald-400 to-teal-400 border-white'}`}>
        {data.isCerai ? <HeartCrack size={12} className="text-rose-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
        <Handle type="target" position={Position.Top} className="!opacity-0" />
        <Handle type="source" position={Position.Bottom} className="!opacity-0" />
    </div>
);

const nodeTypes = { person: PersonNode, union: UnionNode };

// --- 3. MESIN TATA LETAK DAGRE (DIUBAH KE BOTTOM-UP) ---
const getLayoutedElements = (nodes, edges, families = {}) => {
    // Tambahkan opsi compound: true agar kita bisa mengelompokkan Suami-Istri
    const dagreGraph = new dagre.graphlib.Graph({ compound: true });
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    
    // rankdir TB = Top to Bottom (Leluhur di atas, keturunan di bawah)
    // ranksep = Jarak vertikal antar generasi
    // nodesep = Jarak horizontal antar individu
    dagreGraph.setGraph({ rankdir: 'TB', nodesep: 150, ranksep: 100 });

    nodes.forEach((node) => {
        const isUnion = node.type === 'union';
        dagreGraph.setNode(node.id, { width: isUnion ? 20 : 180, height: isUnion ? 20 : 160 });
    });
    
    // Trik Layout: Paksa Suami dan Istri untuk selalu berdampingan
    // Menggunakan fitur 'compound' (cluster) dari dagre
    Object.keys(families).forEach(kk => {
        const fam = families[kk];
        if (fam.kepala && fam.istri_list.length > 0) {
            const clusterId = `cluster-${kk}`;
            dagreGraph.setNode(clusterId, {}); // Buat node grup (invisible)
            
            if (nodes.some(n => n.id === fam.kepala)) {
                dagreGraph.setParent(fam.kepala, clusterId); // Masukkan suami ke grup
            }
            
            fam.istri_list.forEach(istri => {
                if (nodes.some(n => n.id === istri.nik)) {
                    dagreGraph.setParent(istri.nik, clusterId); // Masukkan semua istri ke grup yang sama
                }
            });
        }
    });

    edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));
    
    dagre.layout(dagreGraph);

    return {
        nodes: nodes.map((node) => {
            const pos = dagreGraph.node(node.id);
            const isUnion = node.type === 'union';
            const width = isUnion ? 20 : 180;
            const height = isUnion ? 20 : 160;
            return { ...node, position: { x: pos.x - width/2, y: pos.y - height/2 } };
        }),
        edges
    };
};

const FamilyTreeContent = () => {
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [searchNik, setSearchNik] = useState('');
    const [loading, setLoading] = useState(false);
    const [reportModal, setReportModal] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const clickTimeoutRef = React.useRef(null);
    const { fitView } = useReactFlow();

    const fetchGraphData = async (nik = '') => {
        setLoading(true);
        try {
            const endpoint = nik ? `search-silsilah/?nik=${nik}` : `get-my-tree/`;
            const res = await api.get(endpoint);
            const { graph, target } = res.data;

            if (!graph || !graph.nodes) return;

            const rawNodes = [];
            const rawEdges = [];
            
            // 1. Ekstrak struktur keluarga per Kartu Keluarga (KK)
            const families = {};
            graph.links.forEach(l => {
                if (!families[l.kk]) {
                    families[l.kk] = { kepala: null, istri_list: [], anak_list: [] };
                }
                if (l.label === 'KEPALA KELUARGA') families[l.kk].kepala = l.target;
                else if (l.label === 'ISTRI') {
                    if (!families[l.kk].istri_list.some(w => w.nik === l.target)) {
                        families[l.kk].istri_list.push({
                            nik: l.target,
                            isCerai: l.status_perkawinan && l.status_perkawinan.includes('CERAI'),
                            urutan_istri: l.urutan_istri
                        });
                    }
                }
                else {
                    if (!families[l.kk].anak_list.some(a => a.nik === l.target)) {
                        families[l.kk].anak_list.push({ nik: l.target, ibu_kandung_nik: l.ibu_kandung_nik, status_anak: l.status_anak });
                    }
                }
            });

            // Urutkan istri: Cerai di kiri (awal), lalu aktif berdasarkan urutan_istri
            Object.values(families).forEach(fam => {
                fam.istri_list.sort((a, b) => {
                    if (a.isCerai && !b.isCerai) return -1;
                    if (!a.isCerai && b.isCerai) return 1;
                    return (a.urutan_istri || 99) - (b.urutan_istri || 99);
                });
            });

            // FITUR SILSILAH BERBASIS SUDUT PANDANG (PERSPECTIVE)
            // Cari tahu peran target (user yang sedang login) di dalam setiap KK
            const targetRolePerKk = {};
            let myMotherNik = null;
            
            Object.keys(families).forEach(kk => {
                const fam = families[kk];
                if (fam.kepala === target) {
                    targetRolePerKk[kk] = 'KEPALA KELUARGA';
                } else if (fam.istri_list.some(w => w.nik === target)) {
                    targetRolePerKk[kk] = 'ISTRI';
                } else {
                    const anakMatch = fam.anak_list.find(a => a.nik === target);
                    if (anakMatch) {
                        targetRolePerKk[kk] = 'ANAK';
                        myMotherNik = anakMatch.ibu_kandung_nik;
                    }
                }
            });

            // 2. Masukkan semua individu (Karakter) dengan Pelabelan Dinamis
            graph.nodes.forEach((n) => {
                let dynamicLabel = n.label_relasi || 'Kerabat';
                let isCerai = false;

                // Cek status cerai dari families
                Object.keys(families).forEach(kk => {
                    const fam = families[kk];
                    const foundWife = fam.istri_list.find(w => w.nik === n.id);
                    if (foundWife && foundWife.isCerai) {
                        isCerai = true;
                    }
                });

                rawNodes.push({
                    id: n.id, 
                    type: 'person',
                    data: { ...n, label: n.nama, label_relasi: dynamicLabel, isCerai, isTarget: n.id === target },
                });
            });

            // 3. Bangun Edge (Garis) secara terstruktur per KK
            Object.keys(families).forEach(kk => {
                const fam = families[kk];
                
                // Jika ada suami dan istri (Bisa Poligami)
                if (fam.kepala && fam.istri_list.length > 0) {
                    fam.istri_list.forEach((istri, idx) => {
                        const unionId = `union-${kk}-${istri.nik}`;
                        rawNodes.push({ id: unionId, type: 'union', data: { isCerai: istri.isCerai } });
                        
                        const strokeColor = istri.isCerai ? '#f43f5e' : '#94a3b8'; // Rose for Cerai
                        
                        // Garis Suami ke Union
                        rawEdges.push({
                            id: `e-h-${unionId}`, source: fam.kepala, target: unionId, type: 'smoothstep', 
                            style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: istri.isCerai ? '5,5' : '0' }
                        });
                        
                        // Garis Istri ke Union
                        rawEdges.push({
                            id: `e-w-${unionId}`, source: istri.nik, target: unionId, type: 'smoothstep', 
                            style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: istri.isCerai ? '5,5' : '0' }
                        });
                    });
                    
                    // Garis ke Anak
                    fam.anak_list.forEach(anak => {
                        let hasUnionEdge = false;
                        
                        fam.istri_list.forEach((istri, idx) => {
                            const isAnaknya = anak.ibu_kandung_nik === istri.nik || (!anak.ibu_kandung_nik && idx === 0);
                            if (isAnaknya) {
                                hasUnionEdge = true;
                                const unionId = `union-${kk}-${istri.nik}`;
                                let strokeColor = '#64748b';
                                let strokeDash = '0';
                                if (anak.status_anak === 'TIRI' || anak.status_anak === 'ANGKAT') {
                                    strokeDash = '5,5';
                                    strokeColor = '#a8a29e';
                                }
                                rawEdges.push({
                                    id: `e-${unionId}-${anak.nik}`, source: unionId, target: anak.nik, type: 'smoothstep',
                                    style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: strokeDash },
                                    markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor }
                                });
                            }
                        });
                        
                        // Jika anak bawaan dari pasangan sebelumnya yang tidak ada di KK (Kandung dari Kepala tapi ibu beda)
                        if (!hasUnionEdge && fam.kepala) {
                            let strokeColor = '#64748b';
                            let strokeDash = '0';
                            if (anak.status_anak === 'ANGKAT') {
                                strokeDash = '5,5';
                                strokeColor = '#a8a29e';
                            }
                            rawEdges.push({
                                id: `e-${fam.kepala}-${anak.nik}-direct`, source: fam.kepala, target: anak.nik, type: 'smoothstep',
                                style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: strokeDash },
                                markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor }
                            });
                        }
                    });
                } 
                // Jika hanya ada Kepala Keluarga (Single Parent)
                else if (fam.kepala) {
                    fam.anak_list.forEach(anak => {
                        let strokeColor = '#64748b';
                        let strokeDash = '0';
                        if (anak.status_anak === 'TIRI' || anak.status_anak === 'ANGKAT') {
                            strokeDash = '5,5';
                            strokeColor = '#a8a29e';
                        }
                        rawEdges.push({
                            id: `e-${fam.kepala}-${anak.nik}`, source: fam.kepala, target: anak.nik, type: 'smoothstep',
                            style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: strokeDash },
                            markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor }
                        });
                    });
                }
                // Jika hanya ada Istri (Single Parent, Janda)
                else if (fam.istri_list.length > 0) {
                    fam.istri_list.forEach(istri => {
                        fam.anak_list.forEach(anak => {
                            const isAnaknya = anak.ibu_kandung_nik === istri.nik || !anak.ibu_kandung_nik;
                            if (isAnaknya) {
                                let strokeColor = '#64748b';
                                let strokeDash = '0';
                                if (anak.status_anak === 'TIRI' || anak.status_anak === 'ANGKAT') {
                                    strokeDash = '5,5';
                                    strokeColor = '#a8a29e';
                                }
                                rawEdges.push({
                                    id: `e-${istri.nik}-${anak.nik}`, source: istri.nik, target: anak.nik, type: 'smoothstep',
                                    style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray: strokeDash },
                                    markerEnd: { type: MarkerType.ArrowClosed, color: strokeColor }
                                });
                            }
                        });
                    });
                }
            });

            // 4. Terakhir, jalankan mesin tata letak Dagre (dengan memasukkan data families untuk Clustering)
            const { nodes: lNodes, edges: lEdges } = getLayoutedElements(rawNodes, rawEdges, families);
            setNodes(lNodes);
            setEdges(lEdges);
            
            // Fokus otomatis ke akar saat pertama kali dimuat
            setTimeout(() => fitView({ duration: 1200, padding: 0.5 }), 300);
        } catch (err) { 
            console.error(err); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { fetchGraphData(); }, []);

    const onNodesChange = useCallback((chs) => setNodes((nds) => applyNodeChanges(chs, nds)), []);
    const onEdgesChange = useCallback((chs) => setEdges((eds) => applyEdgeChanges(chs, eds)), []);

    const handleSubmitReport = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        formData.append('target_nik', reportModal.id);
        formData.append('target_nama', reportModal.data.label);
        // id_relasi should technically be fetched or we can just send the NIK and let backend handle, 
        // but since we only have limited data in graph, we'll send NIK and the backend can find the relation.
        
        const loadToast = toast.loading('Mengirim laporan...');
        try {
            const token = localStorage.getItem('access');
            const res = await fetch('http://127.0.0.1:8000/api/lapor-perubahan/', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Terjadi kesalahan pada server');
            }

            toast.success('Laporan berhasil dikirim ke Admin!', { id: loadToast });
            setReportModal(null);
            setPreviewImage(null);
        } catch (err) {
            toast.error('Gagal mengirim laporan', { id: loadToast });
        }
    };

    return (
        // Tema background estetik Emerald/Slate
        <div className="h-screen w-full relative bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#ecfdf5] overflow-hidden">
            <Toaster position="bottom-center" />
            
            {/* Header Pencarian Melayang */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-40">
                <div className="bg-white/80 backdrop-blur-xl p-2 rounded-[24px] shadow-2xl border border-white flex items-center gap-3">
                    <button onClick={() => window.dispatchEvent(new Event('toggle-sidebar'))} className="lg:hidden p-2 text-slate-600 active:scale-95 transition-transform"><Menu size={20} /></button>
                    <input type="text" placeholder="Lacak Nama / NIK..." className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-slate-400 pl-3" value={searchNik} onChange={(e) => setSearchNik(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && fetchGraphData(searchNik)} />
                    <button onClick={() => fetchGraphData(searchNik)} className="bg-slate-900 hover:bg-emerald-600 text-white px-6 py-3 rounded-[16px] font-black text-[11px] uppercase tracking-wider shadow-lg transition-all active:scale-95">Lacak</button>
                </div>
            </div>

            {loading && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm">
                    <Loader2 className="animate-spin text-emerald-500 mb-4" size={48} />
                    <p className="font-bold text-slate-600 animate-pulse tracking-widest text-sm uppercase">Menumbuhkan Silsilah...</p>
                </div>
            )}

            <ReactFlow 
                nodes={nodes} edges={edges} 
                onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} 
                onNodeClick={(e, n) => {
                    if(n.type === 'person') {
                        if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
                        clickTimeoutRef.current = setTimeout(() => {
                            fetchGraphData(n.id);
                        }, 250);
                    }
                }} 
                onNodeDoubleClick={(e, n) => {
                    if(n.type === 'person') {
                        if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
                        setReportModal(n);
                        setPreviewImage(null);
                    }
                }}
                nodeTypes={nodeTypes} 
                panOnDrag={true} fitView
            >
                <Background variant="dots" gap={24} size={2} color="#94a3b8" className="opacity-40" />
                <Controls className="bg-white/80 backdrop-blur-md border-none shadow-xl rounded-2xl overflow-hidden" />
            </ReactFlow>

            {/* Tombol Simpan Melayang */}
            <div className="absolute bottom-10 right-10 z-40">
                <button onClick={() => {
                    const element = document.querySelector('.react-flow__viewport');
                    toPng(element, { backgroundColor: '#f8fafc', width: 2560, height: 1440 }).then((url) => download(url, 'Pohon-Keluarga.png'));
                }} className="flex items-center gap-3 bg-white/90 backdrop-blur-xl text-slate-900 px-6 py-4 rounded-[24px] shadow-2xl border border-white hover:-translate-y-1 transition-all group active:scale-95">
                    <Camera size={20} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-black uppercase tracking-wider">Cetak Silsilah</span>
                </button>
            </div>

            {/* Modal Laporan */}
            {reportModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-300">
                        <button onClick={() => {
                            setReportModal(null);
                            setPreviewImage(null);
                        }} className="absolute top-6 right-6 text-slate-400 hover:text-rose-500 transition-colors"><X size={24} /></button>
                        
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <HeartCrack size={32} />
                            </div>
                            <h3 className="text-xl font-black text-slate-800 uppercase italic">Lapor Perubahan</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Target: {reportModal.data.label}</p>
                        </div>

                        <form onSubmit={handleSubmitReport} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Jenis Laporan</label>
                                <select name="jenis_laporan" required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-none font-bold text-slate-700 focus:ring-4 focus:ring-rose-100">
                                    <option value="">-- Pilih Jenis --</option>
                                    <option value="WAFAT">Meninggal Dunia (Wafat)</option>
                                    {(reportModal.data.label_relasi !== 'Saya') && (
                                        <option value="CERAI">Perceraian (Cerai Hidup)</option>
                                    )}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">Upload Bukti (Surat Cerai/Kematian)</label>
                                <div className="relative">
                                    <input type="file" name="foto_bukti" required accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setPreviewImage(URL.createObjectURL(e.target.files[0]));
                                        }
                                    }} />
                                    <div className="w-full border-2 border-dashed border-slate-200 rounded-2xl py-6 flex flex-col items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 hover:border-indigo-300 transition-colors">
                                        {previewImage ? (
                                            <img src={previewImage} alt="Preview" className="h-24 rounded object-cover mb-2" />
                                        ) : (
                                            <UploadCloud size={24} className="mb-2" />
                                        )}
                                        <span className="text-[11px] font-bold uppercase tracking-widest">{previewImage ? 'Ganti File Foto' : 'Pilih File Foto'}</span>
                                    </div>
                                </div>
                            </div>

                            <button type="submit" className="w-full bg-slate-900 hover:bg-rose-600 text-white font-black text-[11px] uppercase tracking-[3px] py-5 rounded-3xl shadow-xl hover:-translate-y-1 transition-all active:scale-95">
                                Kirim Laporan
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const FamilyTree = () => (
    <ReactFlowProvider>
        <FamilyTreeContent />
    </ReactFlowProvider>
);

export default FamilyTree;