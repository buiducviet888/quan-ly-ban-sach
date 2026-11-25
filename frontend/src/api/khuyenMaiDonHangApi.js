import { API_BASE, requestJson } from './http';

export const khuyenMaiDonHangApi = {
    getKhuyenMai: () => requestJson(`${API_BASE}/KhuyenMai`),
    saveKhuyenMai: (editingId, payload) => requestJson(
        editingId ? `${API_BASE}/KhuyenMai/cap-nhat/${editingId}` : `${API_BASE}/KhuyenMai/tao-chuong-trinh`,
        {
            method: editingId ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        }
    ),
    stopKhuyenMai: (id) => requestJson(`${API_BASE}/KhuyenMai/dung/${id}`, { method: 'PUT' }),
    reapplyKhuyenMai: (id, soNgay = 7) => requestJson(`${API_BASE}/KhuyenMai/ap-dung-lai/${id}?soNgay=${soNgay}`, {
        method: 'POST'
    }),
    getAllDonHang: () => requestJson(`${API_BASE}/DonHang/tat-ca`)
};