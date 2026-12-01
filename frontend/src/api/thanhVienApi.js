import { API_BASE, requestJson } from './http';

export const thanhVienApi = {
    getCauHinh: () => requestJson(`${API_BASE}/CauHinhThanhVien`),
    saveCauHinh: (payload) => requestJson(`${API_BASE}/CauHinhThanhVien`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    }),
    themMoc: (payload) => requestJson(`${API_BASE}/CauHinhThanhVien/them-moc`, {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    xoaMoc: (maHang) => requestJson(`${API_BASE}/CauHinhThanhVien/xoa-moc/${encodeURIComponent(maHang)}`, {
        method: 'DELETE'
    }),
    getUsers: () => requestJson(`${API_BASE}/NguoiDung`),
    createUser: (payload) => requestJson(`${API_BASE}/NguoiDung`, {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    updateUser: (maNguoiDung, payload) => requestJson(`${API_BASE}/NguoiDung/cap-nhat/${maNguoiDung}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    }),
    toggleLockUser: (maNguoiDung) => requestJson(`${API_BASE}/NguoiDung/khoa-tai-khoan/${maNguoiDung}`, {
        method: 'PUT'
    }),
    changePassword: (maNguoiDung, matKhauTam) => requestJson(`${API_BASE}/NguoiDung/dat-mat-khau-tam/${maNguoiDung}`, {
        method: 'PUT',
        body: JSON.stringify({ matKhauTam })
    })
};