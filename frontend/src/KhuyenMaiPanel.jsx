import { useState } from 'react';
import { khuyenMaiDonHangApi } from './api/khuyenMaiDonHangApi';

function KhuyenMaiPanel({
    kmList,
    sachList,
    theLoaiList,
    mocMoRong,
    onRefreshKm,
    onRefreshSach
}) {
    const [kmFilterTab, setKmFilterTab] = useState('active'); // 'active' | 'stopped'
    const [showKhuyenMaiModal, setShowKhuyenMaiModal] = useState(false);
    const [editingKmId, setEditingKmId] = useState(null);
    const [kmLoai, setKmLoai] = useState('GiamPhanTram'); // 'GiamPhanTram' | 'MuaXTangY'
    const [kmTieuDe, setKmTieuDe] = useState('');
    const [kmNoiDung, setKmNoiDung] = useState('');
    const [kmPhanTram, setKmPhanTram] = useState('');
    const [kmSoLuongMua, setKmSoLuongMua] = useState('');
    const [kmSoLuongTang, setKmSoLuongTang] = useState('');
    const [kmMaSachTang, setKmMaSachTang] = useState('');
    const [kmHangApDung, setKmHangApDung] = useState('TatCa');
    const [kmSelectedTheLoais, setKmSelectedTheLoais] = useState([]);
    const [kmSelectedSaches, setKmSelectedSaches] = useState([]);
    const [kmDanhSachMaSachRaw, setKmDanhSachMaSachRaw] = useState('');
    const [kmNgayBatDau, setKmNgayBatDau] = useState('');
    const [kmNgayKetThuc, setKmNgayKetThuc] = useState('');

    const extraOnly = mocMoRong.filter(m => {
        const key = String(m.maHang || m.MaHang || '').toLowerCase();
        return !['dong', 'bac', 'vang'].includes(key);
    });

    const toDateInputValue = (dateVal) => {
        if (!dateVal) return '';
        const d = new Date(dateVal);
        if (isNaN(d.getTime())) return '';
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const handleOpenKhuyenMaiModal = () => {
        setEditingKmId(null);
        setKmLoai('GiamPhanTram');
        setKmTieuDe('');
        setKmNoiDung('');
        setKmPhanTram('');
        setKmSoLuongMua('');
        setKmSoLuongTang('');
        setKmMaSachTang('');
        setKmHangApDung('TatCa');
        setKmSelectedTheLoais([]);
        setKmSelectedSaches([]);
        setKmDanhSachMaSachRaw('');
        setKmNgayBatDau('');
        setKmNgayKetThuc('');
        setShowKhuyenMaiModal(true);
    };

    const handleOpenEditKhuyenMaiModal = (p) => {
        const pid = p.maKhuyenMai || p.MaKhuyenMai;
        const dsMaStr = p.danhSachMaSach || p.DanhSachMaSach || '';
        const parsedBookIds = dsMaStr
            ? dsMaStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
            : [];
        const maSachTangVal = p.maSachTang ?? p.MaSachTang;

        setEditingKmId(pid);
        setKmLoai(p.loaiKhuyenMai || p.LoaiKhuyenMai || 'GiamPhanTram');
        setKmTieuDe(p.tieuDe || p.TieuDe || '');
        setKmNoiDung(p.noiDung || p.NoiDung || '');
        const phanTramVal = p.phanTramGiam ?? p.PhanTramGiam;
        setKmPhanTram(phanTramVal !== undefined && phanTramVal !== null ? String(phanTramVal) : '');
        const muaVal = p.soLuongMua ?? p.SoLuongMua;
        setKmSoLuongMua(muaVal !== undefined && muaVal !== null ? String(muaVal) : '');
        const tangVal = p.soLuongTang ?? p.SoLuongTang;
        setKmSoLuongTang(tangVal !== undefined && tangVal !== null ? String(tangVal) : '');
        setKmMaSachTang(maSachTangVal !== undefined && maSachTangVal !== null ? String(maSachTangVal) : '');
        setKmHangApDung(p.hangApDung || p.HangApDung || 'TatCa');
        setKmSelectedTheLoais([]);
        setKmSelectedSaches(parsedBookIds);
        setKmDanhSachMaSachRaw(dsMaStr);
        setKmNgayBatDau(toDateInputValue(p.ngayBatDau || p.NgayBatDau));
        setKmNgayKetThuc(toDateInputValue(p.ngayKetThuc || p.NgayKetThuc));
        setShowKhuyenMaiModal(true);
    };

    const handleSaveKhuyenMai = async (e) => {
        e.preventDefault();

        if (kmNgayBatDau && kmNgayKetThuc && new Date(kmNgayKetThuc) < new Date(kmNgayBatDau)) {
            alert('Ngày kết thúc không được nhỏ hơn ngày bắt đầu!');
            return;
        }

        if (kmLoai === 'MuaXTangY') {
            const mua = parseInt(kmSoLuongMua, 10);
            const tang = parseInt(kmSoLuongTang, 10);
            if (!mua || mua < 1 || !tang || tang < 1) {
                alert('Vui lòng nhập số lượng mua và số lượng tặng lớn hơn hoặc bằng 1!');
                return;
            }
        }

        const payload = {
            tieuDe: kmTieuDe,
            noiDung: kmNoiDung,
            loaiKhuyenMai: kmLoai,
            phanTramGiam: kmLoai === 'GiamPhanTram' && kmPhanTram !== '' ? parseFloat(kmPhanTram) : null,
            soLuongMua: kmLoai === 'MuaXTangY' ? parseInt(kmSoLuongMua, 10) : null,
            soLuongTang: kmLoai === 'MuaXTangY' ? parseInt(kmSoLuongTang, 10) : null,
            maSachTang: kmLoai === 'MuaXTangY' && kmMaSachTang ? parseInt(kmMaSachTang, 10) : null,
            maTheLoais: kmSelectedTheLoais.map(id => parseInt(id, 10)),
            maSaches: kmSelectedSaches.map(id => parseInt(id, 10)),
            danhSachMaSach: kmSelectedSaches.length === 0 && kmSelectedTheLoais.length === 0 ? kmDanhSachMaSachRaw : null,
            hangApDung: kmHangApDung,
            ngayBatDau: kmNgayBatDau ? new Date(kmNgayBatDau).toISOString() : new Date().toISOString(),
            ngayKetThuc: kmNgayKetThuc ? new Date(kmNgayKetThuc).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString()
        };

        try {
            const isUpdatingKm = Boolean(editingKmId);
            const { ok, data } = await khuyenMaiDonHangApi.saveKhuyenMai(editingKmId, payload);
            if (ok) {
                alert(`🎉 ${data.message || (isUpdatingKm ? 'Cập nhật chương trình thành công!' : 'Tạo chương trình và gửi thông báo thành công!')}`);
                setShowKhuyenMaiModal(false);
                setEditingKmId(null);
                await onRefreshSach();
                await onRefreshKm();
            } else {
                alert(`⚠️ Lỗi: ${data.message || 'Không thể lưu chương trình.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleDungKhuyenMai = async (id) => {
        try {
            const { ok } = await khuyenMaiDonHangApi.stopKhuyenMai(id);
            if (ok) {
                alert('Đã dừng chương trình khuyến mãi (vẫn lưu để áp dụng lại sau).');
                await onRefreshKm();
                await onRefreshSach();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleApDungLaiKhuyenMai = async (id) => {
        try {
            const { ok } = await khuyenMaiDonHangApi.reapplyKhuyenMai(id, 7);
            if (ok) {
                alert('Đã áp dụng lại chương trình khuyến mãi!');
                await onRefreshKm();
                await onRefreshSach();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const now = new Date();
    const isProgramActive = (p) => {
        const enabled = (p.dangHoatDong ?? p.DangHoatDong ?? true) !== false;
        const start = p.ngayBatDau || p.NgayBatDau ? new Date(p.ngayBatDau || p.NgayBatDau) : null;
        const end = p.ngayKetThuc || p.NgayKetThuc ? new Date(p.ngayKetThuc || p.NgayKetThuc) : null;
        const inTime = (!start || start <= now) && (!end || end >= now);
        return enabled && inTime;
    };

    const activeList = kmList.filter(isProgramActive);
    const stoppedList = kmList.filter(p => !isProgramActive(p));
    const shownList = kmFilterTab === 'active' ? activeList : stoppedList;

    return (
        <>
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h3 style={{ margin: 0, color: '#1e3c72' }}>🎁 Quản Lý Chương Trình Khuyến Mãi & Thông Báo</h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
                            Tạo hoặc sửa chương trình giảm % / Mua X - Tặng Y, theo dõi chương trình đang áp dụng và áp dụng lại các chương trình đã dừng/hết hạn.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleOpenKhuyenMaiModal}
                        style={{ backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                        🔥 Tạo Khuyến Mãi & Thông Báo
                    </button>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
                    <button
                        type="button"
                        onClick={() => setKmFilterTab('active')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '6px',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            backgroundColor: kmFilterTab === 'active' ? '#16a34a' : '#f1f5f9',
                            color: kmFilterTab === 'active' ? 'white' : '#334155'
                        }}
                    >
                        🟢 Đang áp dụng ({activeList.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setKmFilterTab('stopped')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '6px',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            backgroundColor: kmFilterTab === 'stopped' ? '#dc2626' : '#f1f5f9',
                            color: kmFilterTab === 'stopped' ? 'white' : '#334155'
                        }}
                    >
                        ⏹️ Đã dừng / Hết hạn ({stoppedList.length})
                    </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                            <th style={{ padding: '10px' }}>Tên Chương Trình</th>
                            <th style={{ padding: '10px' }}>Ưu Đãi</th>
                            <th style={{ padding: '10px' }}>Hạng Áp Dụng</th>
                            <th style={{ padding: '10px' }}>Thời Gian</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Thao Tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shownList.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                                    Không có chương trình nào trong mục này.
                                </td>
                            </tr>
                        ) : (
                            shownList.map(p => {
                                const pid = p.maKhuyenMai || p.MaKhuyenMai;
                                const loai = p.loaiKhuyenMai || p.LoaiKhuyenMai;
                                const uuDai = loai === 'MuaXTangY'
                                    ? `Mua ${p.soLuongMua ?? p.SoLuongMua} Tặng ${p.soLuongTang ?? p.SoLuongTang}`
                                    : `Giảm ${p.phanTramGiam ?? p.PhanTramGiam ?? 0}%`;
                                const tuNgay = p.ngayBatDau || p.NgayBatDau;
                                const denNgay = p.ngayKetThuc || p.NgayKetThuc;

                                return (
                                    <tr key={pid} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '10px', fontWeight: '600' }}>{p.tieuDe || p.TieuDe}</td>
                                        <td style={{ padding: '10px', color: '#e63946', fontWeight: 'bold' }}>{uuDai}</td>
                                        <td style={{ padding: '10px' }}>{p.hangApDung || p.HangApDung || 'TatCa'}</td>
                                        <td style={{ padding: '10px', fontSize: '13px' }}>
                                            {tuNgay ? new Date(tuNgay).toLocaleDateString('vi-VN') : '-'} → {denNgay ? new Date(denNgay).toLocaleDateString('vi-VN') : '-'}
                                        </td>
                                        <td style={{ padding: '10px', textAlign: 'center' }}>
                                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEditKhuyenMaiModal(p)}
                                                    style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '6px 12px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    ✏️ Sửa
                                                </button>
                                                {kmFilterTab === 'active' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDungKhuyenMai(pid)}
                                                        style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                                    >
                                                        ⏹️ Dừng
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleApDungLaiKhuyenMai(pid)}
                                                        style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                                    >
                                                        🔁 Áp dụng lại
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {showKhuyenMaiModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: 'white', padding: '28px', borderRadius: '10px', width: '560px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 18px 0', color: '#1e3c72' }}>
                            {editingKmId ? `✏️ Sửa Chương Trình Khuyến Mãi #${editingKmId}` : '🔥 Tạo Chương Trình Khuyến Mãi & Phát Thông Báo'}
                        </h3>
                        <form onSubmit={handleSaveKhuyenMai} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Loại chương trình:</label>
                                <select
                                    value={kmLoai}
                                    onChange={e => setKmLoai(e.target.value)}
                                    style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}
                                >
                                    <option value="GiamPhanTram">1. Đợt giảm giá sách theo %</option>
                                    <option value="MuaXTangY">2. Chương trình Mua X - Tặng Y</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Tiêu đề chương trình:</label>
                                <input type="text" value={kmTieuDe} onChange={e => setKmTieuDe(e.target.value)} required placeholder="VD: Sale Tháng 11 / Mua 3 Tặng 1..." style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Nội dung chi tiết (Sẽ gửi thông báo cho khách):</label>
                                <textarea rows="2" value={kmNoiDung} onChange={e => setKmNoiDung(e.target.value)} placeholder="Nhập nội dung ưu đãi..." style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }} />
                            </div>

                            {kmLoai === 'GiamPhanTram' ? (
                                <div>
                                    <label style={{ fontSize: '13px', fontWeight: '600' }}>Phần trăm giảm (%):</label>
                                    <input type="number" min="1" max="100" value={kmPhanTram} onChange={e => setKmPhanTram(e.target.value)} required placeholder="VD: 20" style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                </div>
                            ) : (
                                <>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div>
                                            <label style={{ fontSize: '13px', fontWeight: '600' }}>Số lượng mua (X):</label>
                                            <input type="number" min="1" value={kmSoLuongMua} onChange={e => setKmSoLuongMua(e.target.value)} required placeholder="VD: 2, 3, 4..." style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '13px', fontWeight: '600' }}>Số lượng tặng (Y):</label>
                                            <input type="number" min="1" value={kmSoLuongTang} onChange={e => setKmSoLuongTang(e.target.value)} required placeholder="VD: 1" style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '13px', fontWeight: '600', color: '#15803d' }}>
                                            🎁 Chọn sách được tặng (khi mua đủ X cuốn điều kiện):
                                        </label>
                                        <select
                                            value={kmMaSachTang}
                                            onChange={e => setKmMaSachTang(e.target.value)}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #86efac', backgroundColor: '#f0fdf4', fontWeight: '600' }}
                                        >
                                            <option value="">-- Tự động lấy sách áp dụng đầu tiên --</option>
                                            {sachList.map(s => {
                                                const sId = s.maSach || s.MaSach;
                                                const sTitle = s.tieuDe || s.TieuDe;
                                                return (
                                                    <option key={sId} value={sId}>
                                                        #{sId} - {sTitle}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                </>
                            )}

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Áp dụng cho hạng thành viên:</label>
                                <select
                                    value={kmHangApDung}
                                    onChange={e => setKmHangApDung(e.target.value)}
                                    style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}
                                >
                                    <option value="TatCa">Tất cả khách hàng</option>
                                    <option value="Dong">🥉 Hạng Đồng</option>
                                    <option value="Bac">🥈 Hạng Bạc</option>
                                    <option value="Vang">🥇 Hạng Vàng</option>
                                    {extraOnly.map(m => {
                                        const maH = m.maHang || m.MaHang;
                                        const tenH = m.tenHang || m.TenHang;
                                        return <option key={maH} value={maH}>👑 {tenH}</option>;
                                    })}
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Áp dụng theo thể loại (tùy chọn):</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', maxHeight: '95px', overflowY: 'auto', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fafafa' }}>
                                    {theLoaiList.map(tl => {
                                        const maTL = tl.maTheLoai || tl.MaTheLoai;
                                        const tenTL = tl.tenTheLoai || tl.TenTheLoai;
                                        const checked = kmSelectedTheLoais.includes(maTL);
                                        return (
                                            <label key={maTL} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => {
                                                        setKmSelectedTheLoais(
                                                            checked ? kmSelectedTheLoais.filter(id => id !== maTL) : [...kmSelectedTheLoais, maTL]
                                                        );
                                                    }}
                                                />
                                                {tenTL}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Áp dụng cho sách cụ thể (tùy chọn):</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '110px', overflowY: 'auto', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fafafa' }}>
                                    {sachList.map(s => {
                                        const sId = s.maSach || s.MaSach;
                                        const sTitle = s.tieuDe || s.TieuDe;
                                        const checked = kmSelectedSaches.includes(sId);
                                        return (
                                            <label key={sId} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => {
                                                        setKmSelectedSaches(
                                                            checked ? kmSelectedSaches.filter(id => id !== sId) : [...kmSelectedSaches, sId]
                                                        );
                                                    }}
                                                />
                                                <b>#{sId}</b> - {sTitle}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div>
                                    <label style={{ fontSize: '13px', fontWeight: '600' }}>Từ ngày:</label>
                                    <input type="date" value={kmNgayBatDau} onChange={e => setKmNgayBatDau(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', fontWeight: '600' }}>Đến ngày:</label>
                                    <input type="date" value={kmNgayKetThuc} onChange={e => setKmNgayKetThuc(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                <button type="submit" style={{ flex: 1, backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                    {editingKmId ? '💾 Lưu Cập Nhật' : '🚀 Phát Sóng Thông Báo'}
                                </button>
                                <button type="button" onClick={() => { setShowKhuyenMaiModal(false); setEditingKmId(null); }} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default KhuyenMaiPanel;