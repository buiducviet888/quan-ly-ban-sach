import { apiRequest } from './client';

export function tuVanSachAI(maNguoiDung, cauHoi) {
    return apiRequest('/AI/tu-van-sach', {
        method: 'POST',
        body: JSON.stringify({ maNguoiDung, cauHoi }),
    });
}