import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * COMPONENT: PROTECTED ROUTE (The Security Sentinel)
 * Deskripsi: Komponen tingkat tinggi untuk memproteksi halaman berdasarkan 
 * status autentikasi dan tingkatan hak akses (Role-Based Access Control).
 */
const ProtectedRoute = ({ children, adminOnly = false, superadminOnly = false }) => {
    const location = useLocation();

    // --- 1. AMBIL DATA IDENTITAS DARI STORAGE ---
    const token = localStorage.getItem('access');
    const isStaff = localStorage.getItem('is_staff') === 'true';
    const isSuperuser = localStorage.getItem('is_superuser') === 'true';

    // --- 2. CEK STATUS LOGIN (Authentication) ---
    // Jika tidak ada token, paksa user kembali ke halaman Login
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // --- 3. CEK OTORITAS SUPERADMIN (Authorization Level 1) ---
    // Jika halaman butuh akses Superadmin tapi user bukan Superadmin
    if (superadminOnly && !isSuperuser) {
        console.warn("Nexus Security: Akses ditolak. Membutuhkan Otoritas Superadmin.");
        return <Navigate to="/" replace />;
    }

    // --- 4. CEK OTORITAS ADMIN STAFF (Authorization Level 2) ---
    // Jika halaman butuh akses Admin/Staff tapi user adalah User Biasa
    // Catatan: Superuser selalu dianggap memiliki akses Admin
    if (adminOnly && !isStaff && !isSuperuser) {
        console.warn("Nexus Security: Akses ditolak. Membutuhkan Hak Akses Petugas.");
        return <Navigate to="/" replace />;
    }

    // --- 5. AKSES DIIZINKAN ---
    // Jika lolos semua filter keamanan di atas, tampilkan halaman tujuan
    return children;
};

export default ProtectedRoute;