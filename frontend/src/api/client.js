const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5019/api';

export async function apiRequest(endpoint, options = {}) {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(data?.message || data?.cauTraLoi || `Lỗi HTTP ${res.status}`);
    }
    return data;
}