import { apiRequest } from './client';

export function getGioHang(userId) {
    return apiRequest(`/GioHang/${userId}`);
}

export function themVaoGioHang(payload) {
    return apiRequest('/GioHang/them', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function capNhatGioHang(payload) {
    return apiRequest('/GioHang/cap-nhat', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function xoaGioHang(userId) {
    return apiRequest(`/GioHang/xoa/${userId}`, {
        method: 'DELETE',
    });
}

export function taoDonHang(payload) {
    return apiRequest('/DonHang/tao-don-hang', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function getDonHangTheoNguoiDung(userId) {
    return apiRequest(`/DonHang/nguoi-dung/${userId}`);
}

export function getTatCaDonHang() {
    return apiRequest('/DonHang/tat-ca');
}