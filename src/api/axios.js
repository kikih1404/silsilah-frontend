import axios from 'axios';

/**
 * Konfigurasi Utama Axios - Family Nexus Project
 * Menghubungkan Frontend React ke Backend Django REST Framework.
 */
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * 1. REQUEST INTERCEPTOR
 * Otomatis menyisipkan Token JWT (Bearer) ke setiap permintaan API.
 * Ini memastikan User/Admin diizinkan mengakses data silsilah.
 */
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * 2. RESPONSE INTERCEPTOR (Sistem Autentikasi Otomatis)
 * Menangani respon dari server, terutama jika terjadi error.
 */
api.interceptors.response.use(
    (response) => response, // Jika sukses, kembalikan respon apa adanya
    (error) => {
        const originalRequest = error.config;

        // Jika server merespon 401 (Unauthorized), artinya Token Kadaluarsa
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            
            // Sesuai Blueprint Keamanan: Paksa Logout jika sesi tidak valid
            console.warn("Sesi berakhir atau token tidak valid. Mengarahkan ke Login...");
            
            localStorage.clear(); // Hapus semua data (access, refresh, role, has_nik)
            
            // Jangan arahkan ke login jika user memang sedang di halaman login/register
            if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
                window.location.href = '/login';
            }
        }
        
        return Promise.reject(error);
    }
);

export default api;