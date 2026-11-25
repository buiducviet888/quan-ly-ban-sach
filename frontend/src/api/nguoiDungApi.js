import { apiRequest } from './client';

export function getAllNguoiDung() {
    return apiRequest('/NguoiDung');
}

export function taoNguoiDung(payload) {
    return apiRequest('/NguoiDung', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function khoaMoKhoaNguoiDung(maNguoiDung) {
    return apiRequest(`/NguoiDung/khoa-tai-khoan/${maNguoiDung}`, {
        method: 'PUT',
    });
}

export function capNhatNhanThongBao(maNguoiDung, nhanThongBao) {
    return apiRequest(`/NguoiDung/cap-nhat-thong-bao/${maNguoiDung}`, {
        method: 'POST',
        body: JSON.stringify({ nhanThongBao }),
    });
}

export function getCauHinhThanhVien() {
    return apiRequest('/CauHinhThanhVien');
}

export function capNhatCauHinhThanhVien(payload) {
    return apiRequest('/CauHinhThanhVien', {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export function getThongBao(hangThanhVien = '') {
    const query = hangThanhVien ? `?hangThanhVien=${encodeURIComponent(hangThanhVien)}` : '';
    return apiRequest(`/ThongBao${query}`);
}

export function xoaThongBao(maThongBao) {
    return apiRequest(`/ThongBao/${maThongBao}`, {
        method: 'DELETE',
    });
}