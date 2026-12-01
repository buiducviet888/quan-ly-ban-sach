import { useState } from 'react';
import { sachApi } from '../api/sachApi';

function AdminTheLoaiTacGiaPanel({ theLoaiList, tacGiaList, onRefresh }) {
    const [tenTheLoaiMoi, setTenTheLoaiMoi] = useState('');
    const [tenTacGiaMoi, setTenTacGiaMoi] = useState('');

    const handleAddTheLoai = async (e) => {
        e.preventDefault();
        try {
            const { ok } = await sachApi.createTheLoai(tenTheLoaiMoi);
            if (ok) {
                alert('Thêm thể loại thành công!');
                setTenTheLoaiMoi('');
                onRefresh();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddTacGia = async (e) => {
        e.preventDefault();
        try {
            const { ok } = await sachApi.createTacGia(tenTacGiaMoi);
            if (ok) {
                alert('Thêm tác giả thành công!');
                setTenTacGiaMoi('');
                onRefresh();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
            <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ marginTop: 0, color: '#1e3c72', marginBottom: '15px' }}>🏷️ Quản Lý Thể Loại</h3>
                <form onSubmit={handleAddTheLoai} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <input type="text" placeholder="Tên thể loại mới..." value={tenTheLoaiMoi} onChange={e => setTenTheLoaiMoi(e.target.value)} required style={{ flex: 1, padding: '9px', borderRadius: '6px', border: '1px solid #ccc' }} />
                    <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '9px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Thêm</button>
                </form>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                    {theLoaiList.map(tl => (
                        <div key={tl.maTheLoai || tl.MaTheLoai} style={{ padding: '10px 14px', backgroundColor: '#f8f9fa', borderRadius: '6px', border: '1px solid #eee', fontWeight: '600' }}>
                            {tl.tenTheLoai || tl.TenTheLoai}
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ marginTop: 0, color: '#1e3c72', marginBottom: '15px' }}>✍️ Quản Lý Tác Giả</h3>
                <form onSubmit={handleAddTacGia} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <input type="text" placeholder="Tên tác giả mới..." value={tenTacGiaMoi} onChange={e => setTenTacGiaMoi(e.target.value)} required style={{ flex: 1, padding: '9px', borderRadius: '6px', border: '1px solid #ccc' }} />
                    <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '9px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Thêm</button>
                </form>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                    {tacGiaList.map(tg => (
                        <div key={tg.maTacGia || tg.MaTacGia} style={{ padding: '10px 14px', backgroundColor: '#f8f9fa', borderRadius: '6px', border: '1px solid #eee', fontWeight: '600' }}>
                            {tg.tenTacGia || tg.TenTacGia}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default AdminTheLoaiTacGiaPanel;