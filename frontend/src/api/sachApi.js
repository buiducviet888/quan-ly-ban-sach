import { API_BASE, requestJson } from './http';

export const sachApi = {
    getChiTiet: () => requestJson(`${API_BASE}/Sach/chi-tiet`),
    getById: (id) => requestJson(`${API_BASE}/Sach/${id}`),
    create: (role, payload) => requestJson(`${API_BASE}/Sach?vaiTro=${role}`, {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    update: (id, role, payload) => requestJson(`${API_BASE}/Sach/${id}?vaiTro=${role}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    }),
    remove: (id, role) => requestJson(`${API_BASE}/Sach/${id}?vaiTro=${role}`, {
        method: 'DELETE'
    }),
    getDanhGia: (sachId) => requestJson(`${API_BASE}/DanhGia/sach/${sachId}`),
    deleteDanhGia: (reviewId) => requestJson(`${API_BASE}/DanhGia/${reviewId}`, { method: 'DELETE' }),
    getTheLoai: () => requestJson(`${API_BASE}/TheLoai`),
    createTheLoai: (tenTheLoai) => requestJson(`${API_BASE}/TheLoai`, {
        method: 'POST',
        body: JSON.stringify({ tenTheLoai })
    }),
    getTacGia: () => requestJson(`${API_BASE}/TacGia`),
    createTacGia: (tenTacGia) => requestJson(`${API_BASE}/TacGia`, {
        method: 'POST',
        body: JSON.stringify({ tenTacGia })
    })
};