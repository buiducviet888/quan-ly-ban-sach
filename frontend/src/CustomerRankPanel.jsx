import { useState, useEffect } from 'react';
import { thanhVienApi } from './api/thanhVienApi';

async function hashPasswordSha256(plainPassword) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

function CustomerRankPanel({
    userList,
    orderList,
    mocDong,
    setMocDong,
    mocBac,
    setMocBac,
    mocVang,
    setMocVang,
    phanTramDong: propPhanTramDong,
    setPhanTramDong: propSetPhanTramDong,
    phanTramBac: propPhanTramBac,
    setPhanTramBac: propSetPhanTramBac,
    phanTramVang: propPhanTramVang,
    setPhanTramVang: propSetPhanTramVang,
    mocMoRong,
    searchTerm,
    setSearchTerm,
    selectedRankFilter,
    setSelectedRankFilter,
    onOpenCreateCustomerModal,
    onRefreshUsers,
    onRefreshCauHinh
}) {
    const [localPctDong, setLocalPctDong] = useState(propPhanTramDong ?? 0);
    const [localPctBac, setLocalPctBac] = useState(propPhanTramBac ?? 5);
    const [localPctVang, setLocalPctVang] = useState(propPhanTramVang ?? 10);

    const phanTramDong = propPhanTramDong !== undefined ? propPhanTramDong : localPctDong;
    const setPhanTramDong = propSetPhanTramDong || setLocalPctDong;
    const phanTramBac = propPhanTramBac !== undefined ? propPhanTramBac : localPctBac;
    const setPhanTramBac = propSetPhanTramBac || setLocalPctBac;
    const phanTramVang = propPhanTramVang !== undefined ? propPhanTramVang : localPctVang;
    const setPhanTramVang = propSetPhanTramVang || setLocalPctVang;

    useEffect(() => {
        if (propPhanTramDong !== undefined) setLocalPctDong(propPhanTramDong);
    }, [propPhanTramDong]);

    useEffect(() => {
        if (propPhanTramBac !== undefined) setLocalPctBac(propPhanTramBac);
    }, [propPhanTramBac]);

    useEffect(() => {
        if (propPhanTramVang !== undefined) setLocalPctVang(propPhanTramVang);
    }, [propPhanTramVang]);

    const [tenMocMoi, setTenMocMoi] = useState('');
    const [soTienMocMoi, setSoTienMocMoi] = useState('');
    const [phanTramGiamMoi, setPhanTramGiamMoi] = useState('');
    const [savingNewTier, setSavingNewTier] = useState(false);

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [newCustomerPassword, setNewCustomerPassword] = useState('');
    const [showTempPw, setShowTempPw] = useState(false);
    const [changingCustomerPassword, setChangingCustomerPassword] = useState(false);
    const [orderFromDate, setOrderFromDate] = useState('');
    const [orderToDate, setOrderToDate] = useState('');

    const extraOnly = mocMoRong.filter(m => {
        const key = String(m.maHang || m.MaHang || '').toLowerCase();
        return !['dong', 'bac', 'vang'].includes(key);
    });

    const getHangKhachHang = (tongChiTieu) => {
        const tien = Number(tongChiTieu) || 0;
        const sortedExtra = [...extraOnly].sort(
            (a, b) => Number(b.soTienMoc ?? b.SoTienMoc ?? 0) - Number(a.soTienMoc ?? a.SoTienMoc ?? 0)
        );
        const matched = sortedExtra.find(m => {
            const threshold = Number(m.soTienMoc ?? m.SoTienMoc ?? 0);
            return threshold > 0 && tien >= threshold;
        });
        if (matched) return matched.maHang || matched.MaHang;

        const b = Number(mocBac);
        const v = Number(mocVang);
        if (!isNaN(v) && v > 0 && tien >= v) return 'Vang';
        if (!isNaN(b) && b > 0 && tien >= b) return 'Bac';
        return 'Dong';
    };

    const getHangDisplay = (hangKey) => {
        if (hangKey === 'Vang') return '🥇 Vàng';
        if (hangKey === 'Bac') return '🥈 Bạc';
        if (hangKey === 'Dong') return '🥉 Đồng';
        const found = extraOnly.find(m => (m.maHang || m.MaHang) === hangKey);
        return found ? `👑 ${found.tenHang || found.TenHang}` : '🥉 Đồng';
    };

    const handleSaveCauHinhThanhVien = async (e) => {
        e.preventDefault();
        const d = Number(mocDong);
        const b = Number(mocBac);
        const v = Number(mocVang);
        const pctD = Number(phanTramDong || 0);
        const pctB = Number(phanTramBac || 0);
        const pctV = Number(phanTramVang || 0);

        if (isNaN(d) || isNaN(b) || isNaN(v) || d < 0 || b < d || v < b) {
            alert('Vui lòng nhập các mốc chi tiêu hợp lệ và tăng dần (Đồng <= Bạc <= Vàng)!');
            return;
        }

        if ([pctD, pctB, pctV].some(p => isNaN(p) || p < 0 || p > 100)) {
            alert('Phần trăm giảm hóa đơn phải nằm trong khoảng 0 - 100%!');
            return;
        }

        try {
            const { ok, data } = await thanhVienApi.saveCauHinh({
                mocDong: d,
                mocBac: b,
                mocVang: v,
                phanTramGiamDong: pctD,
                phanTramGiamBac: pctB,
                phanTramGiamVang: pctV
            });
            if (ok) {
                alert(`✅ ${data.message || 'Cập nhật mốc thành viên thành công!'}`);
                await onRefreshCauHinh();
                await onRefreshUsers();
            } else {
                alert(`⚠️ ${data.message || 'Lưu mốc thất bại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleThemMocMoi = async () => {
        const ten = tenMocMoi.trim();
        const moc = Number(soTienMocMoi);
        const pct = phanTramGiamMoi === '' ? 0 : Number(phanTramGiamMoi);

        if (!ten || isNaN(moc) || moc <= 0) {
            alert('Vui lòng nhập tên mốc và mức tiền lớn hơn 0!');
            return;
        }

        if (isNaN(pct) || pct < 0 || pct > 100) {
            alert('Phần trăm giảm hóa đơn phải nằm trong khoảng 0 - 100%!');
            return;
        }

        setSavingNewTier(true);
        try {
            const { ok, data } = await thanhVienApi.themMoc({
                tenHang: ten,
                soTienMoc: moc,
                phanTramGiamHoaDon: pct
            });
            if (ok) {
                alert(`✅ ${data.message || 'Đã thêm mốc mới!'}`);
                setTenMocMoi('');
                setSoTienMocMoi('');
                setPhanTramGiamMoi('');
                await onRefreshCauHinh();
                await onRefreshUsers();
            } else {
                alert(`⚠️ ${data.message || 'Không thêm được mốc mới.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối máy chủ.');
        } finally {
            setSavingNewTier(false);
        }
    };

    const handleXoaMoc = async (maHang) => {
        if (!window.confirm('Xóa mốc thành viên này?')) return;
        try {
            const { ok, data } = await thanhVienApi.xoaMoc(maHang);
            if (ok) {
                alert(`✅ ${data.message || 'Đã xóa mốc!'}`);
                if (selectedRankFilter === maHang) setSelectedRankFilter('ALL');
                await onRefreshCauHinh();
                await onRefreshUsers();
            } else {
                alert(`⚠️ ${data.message || 'Không xóa được mốc.'}`);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleToggleLockUser = async (maNguoiDung) => {
        try {
            const { ok } = await thanhVienApi.toggleLockUser(maNguoiDung);
            if (ok) {
                alert('Cập nhật trạng thái thành công!');
                await onRefreshUsers();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleChangeCustomerPassword = async (e) => {
        e.preventDefault();
        if (!selectedCustomer || changingCustomerPassword) return;
        const pass = newCustomerPassword.trim();
        if (pass.length < 3) {
            alert('Mật khẩu mới phải có ít nhất 3 ký tự!');
            return;
        }
        setChangingCustomerPassword(true);
        try {
            const hashedTemp = await hashPasswordSha256(pass);
            const { ok, data } = await thanhVienApi.changePassword(selectedCustomer.maNguoiDung, hashedTemp);
            if (ok) {
                alert(`✅ Đã đổi mật khẩu cho khách hàng "${selectedCustomer.hoTen}"!`);
                setNewCustomerPassword('');
                setShowTempPw(false);
            } else {
                alert(`⚠️ ${data.message || 'Đổi mật khẩu thất bại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối máy chủ.');
        } finally {
            setChangingCustomerPassword(false);
        }
    };

    const chiTieuTheoKhachMap = {};
    orderList.forEach(o => {
        const maND = o.maNguoiDung || o.MaNguoiDung || o.manguoidung;
        const trangThai = o.trangThaiDonHang || o.TrangThaiDonHang;
        if (!maND || trangThai !== 'HoanThanh') return;
        const tien = Number(o.tongTien ?? o.TongTien ?? o.tongtien ?? 0);
        chiTieuTheoKhachMap[maND] = (chiTieuTheoKhachMap[maND] || 0) + tien;
    });

    const danhSachKhachHang = userList
        .filter(u => (u.vaiTro || u.VaiTro) === 'KhachHang')
        .map(u => {
            const maND = u.maNguoiDung || u.MaNguoiDung;
            const hoTen = u.hoTen || u.HoTen || '';
            const email = u.email || u.Email || '';
            const soDienThoai = u.soDienThoai || u.SoDienThoai || 'Chưa cập nhật';
            const diaChi = u.diaChi || u.DiaChi || 'Chưa cập nhật';
            const trangThai = u.trangThai ?? u.TrangThai ?? true;
            const tongTienDaMua = chiTieuTheoKhachMap[maND] || 0;
            const hang = getHangKhachHang(tongTienDaMua);
            return { maNguoiDung: maND, hoTen, email, soDienThoai, diaChi, trangThai, tongTienDaMua, hang };
        });

    const filteredCustomers = danhSachKhachHang.filter(kh => {
        const matchesSearch = !searchTerm.trim() ||
            kh.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
            kh.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRank = selectedRankFilter === 'ALL' || kh.hang === selectedRankFilter;
        return matchesSearch && matchesRank;
    });

    const countVang = danhSachKhachHang.filter(x => x.hang === 'Vang').length;
    const countBac = danhSachKhachHang.filter(x => x.hang === 'Bac').length;
    const countDong = danhSachKhachHang.filter(x => x.hang === 'Dong').length;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ margin: 0, color: '#333' }}>👑 Quản Lý Khách Hàng & Mốc Thành Viên</h3>
                <button
                    type="button"
                    onClick={onOpenCreateCustomerModal}
                    style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                >
                    ➕ Tạo Tài Khoản Mới
                </button>
            </div>

            <form
                onSubmit={handleSaveCauHinhThanhVien}
                style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}
            >
                <div style={{ fontWeight: 'bold', color: '#1e3c72', marginBottom: '12px', fontSize: '15px' }}>
                    ⚙️ Thiết Lập Mốc Chi Tiêu & % Giảm Hóa Đơn Thành Viên
                </div>

                {/* Lưới tất cả các mốc (Đồng, Bạc, Vàng + các mốc mở rộng mới thêm) đều là card bự bằng nhau */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', alignItems: 'stretch' }}>
                    <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#9a3412', display: 'block' }}>🥉 Mốc Đồng (VNĐ)</label>
                        <input
                            type="number"
                            min="0"
                            value={mocDong}
                            onChange={e => setMocDong(e.target.value)}
                            placeholder="Nhập mốc Đồng..."
                            style={{ width: '100%', padding: '8px 10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: 'white', fontSize: '14px' }}
                        />
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginTop: '10px' }}>% Giảm hóa đơn:</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={phanTramDong}
                            onChange={e => setPhanTramDong(e.target.value)}
                            placeholder="0"
                            style={{ width: '100%', padding: '8px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: '#f8fafc', fontSize: '14px' }}
                        />
                    </div>

                    <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', display: 'block' }}>🥈 Mốc Bạc (VNĐ)</label>
                        <input
                            type="number"
                            min="0"
                            value={mocBac}
                            onChange={e => setMocBac(e.target.value)}
                            placeholder="Nhập mốc Bạc..."
                            style={{ width: '100%', padding: '8px 10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: 'white', fontSize: '14px' }}
                        />
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginTop: '10px' }}>% Giảm hóa đơn:</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={phanTramBac}
                            onChange={e => setPhanTramBac(e.target.value)}
                            placeholder="5"
                            style={{ width: '100%', padding: '8px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: '#f8fafc', fontSize: '14px' }}
                        />
                    </div>

                    <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#854d0e', display: 'block' }}>🥇 Mốc Vàng (VNĐ)</label>
                        <input
                            type="number"
                            min="0"
                            value={mocVang}
                            onChange={e => setMocVang(e.target.value)}
                            placeholder="Nhập mốc Vàng..."
                            style={{ width: '100%', padding: '8px 10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: 'white', fontSize: '14px' }}
                        />
                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginTop: '10px' }}>% Giảm hóa đơn:</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={phanTramVang}
                            onChange={e => setPhanTramVang(e.target.value)}
                            placeholder="10"
                            style={{ width: '100%', padding: '8px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: '#f8fafc', fontSize: '14px' }}
                        />
                    </div>

                    {/* Mỗi mốc mới thêm (VD: Bạch kim) hiển thị thành 1 card bự y hệt Đồng / Bạc / Vàng */}
                    {extraOnly.map(m => {
                        const maH = m.maHang || m.MaHang;
                        const tenH = m.tenHang || m.TenHang;
                        const tienM = Number(m.soTienMoc ?? m.SoTienMoc ?? 0);
                        const pctM = Number(m.phanTramGiamHoaDon ?? m.PhanTramGiamHoaDon ?? 0);
                        return (
                            <div
                                key={maH}
                                style={{
                                    backgroundColor: 'white',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid #bae6fd',
                                    boxShadow: '0 1px 3px rgba(3, 105, 161, 0.08)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#0369a1' }}>
                                        👑 Mốc {tenH} (VNĐ)
                                    </label>
                                    <button
                                        type="button"
                                        title="Xóa mốc này"
                                        onClick={() => handleXoaMoc(maH)}
                                        style={{ background: '#fee2e2', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px', padding: '2px 7px', fontSize: '12px' }}
                                    >
                                        ✕
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    readOnly
                                    value={tienM.toLocaleString()}
                                    style={{ width: '100%', padding: '8px 10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: 'white', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}
                                />
                                <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginTop: '10px' }}>% Giảm hóa đơn:</label>
                                <input
                                    type="text"
                                    readOnly
                                    value={`${pctM}%`}
                                    style={{ width: '100%', padding: '8px 10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', backgroundColor: '#f8fafc', fontSize: '14px', fontWeight: '600', color: '#0369a1' }}
                                />
                            </div>
                        );
                    })}
                </div>

                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        type="submit"
                        style={{ padding: '10px 20px', backgroundColor: '#1e3c72', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                    >
                        💾 Lưu Mốc & % Giảm
                    </button>
                </div>

                {/* Khối Thêm Mốc Thành Viên Mới */}
                <div
                    style={{
                        backgroundColor: '#f0fdfa',
                        border: '1px solid #99f6e4',
                        borderRadius: '8px',
                        padding: '14px',
                        marginTop: '14px'
                    }}
                >
                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f766e', marginBottom: '10px' }}>
                        ➕ Thêm Mốc Thành Viên Mới
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '12px',
                            alignItems: 'end'
                        }}
                    >
                        <div>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>
                                Tên mốc
                            </label>
                            <input
                                type="text"
                                value={tenMocMoi}
                                onChange={e => setTenMocMoi(e.target.value)}
                                placeholder="VD: Kim Cương"
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '14px',
                                    backgroundColor: 'white',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>
                                Mức tiền chi tiêu (VNĐ)
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={soTienMocMoi}
                                onChange={e => setSoTienMocMoi(e.target.value)}
                                placeholder="VD: 2000000"
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '14px',
                                    backgroundColor: 'white',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>
                                % Giảm hóa đơn
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={phanTramGiamMoi}
                                onChange={e => setPhanTramGiamMoi(e.target.value)}
                                placeholder="VD: 15"
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '14px',
                                    backgroundColor: 'white',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div>
                            <button
                                type="button"
                                disabled={savingNewTier}
                                onClick={handleThemMocMoi}
                                style={{
                                    width: '100%',
                                    padding: '10px 16px',
                                    backgroundColor: '#0f766e',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                {savingNewTier ? 'Đang thêm...' : '+ Thêm Mốc'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                {[
                    { key: 'ALL', title: 'Tất cả', count: danhSachKhachHang.length, bg: '#f1f5f9', border: '#475569', color: '#0f172a' },
                    ...extraOnly.map(m => {
                        const maH = m.maHang || m.MaHang;
                        const tenH = m.tenHang || m.TenHang;
                        return {
                            key: maH,
                            title: `👑 ${tenH}`,
                            count: danhSachKhachHang.filter(x => x.hang === maH).length,
                            bg: '#eff6ff',
                            border: '#2563eb',
                            color: '#1e40af'
                        };
                    }),
                    { key: 'Vang', title: '🥇 Vàng', count: countVang, bg: '#fefce8', border: '#eab308', color: '#854d0e' },
                    { key: 'Bac', title: '🥈 Bạc', count: countBac, bg: '#f8fafc', border: '#94a3b8', color: '#334155' },
                    { key: 'Dong', title: '🥉 Đồng', count: countDong, bg: '#fff7ed', border: '#f97316', color: '#9a3412' }
                ].map(box => {
                    const isSelected = selectedRankFilter === box.key;
                    return (
                        <div
                            key={box.key}
                            onClick={() => setSelectedRankFilter(box.key)}
                            style={{
                                padding: '14px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                backgroundColor: box.bg,
                                border: isSelected ? `2px solid ${box.border}` : '1px solid #e2e8f0',
                                boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.08)' : 'none'
                            }}
                        >
                            <div style={{ fontWeight: 'bold', color: box.color, fontSize: '14px' }}>{box.title}</div>
                            <div style={{ fontSize: '20px', fontWeight: 'bold', color: box.color, marginTop: '4px' }}>{box.count}</div>
                        </div>
                    );
                })}
            </div>

            <input
                type="text"
                placeholder="🔍 Tìm kiếm khách hàng theo tên hoặc email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                        <th style={{ padding: '10px' }}>ID</th>
                        <th style={{ padding: '10px' }}>Họ Tên</th>
                        <th style={{ padding: '10px' }}>Email</th>
                        <th style={{ padding: '10px' }}>Hạng Thành Viên</th>
                        <th style={{ padding: '10px', textAlign: 'right' }}>Tổng Tiền Đã Mua</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Hành Động</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredCustomers.length === 0 ? (
                        <tr>
                            <td colSpan="6" style={{ padding: '18px', textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                                Không có khách hàng nào thuộc mục này.
                            </td>
                        </tr>
                    ) : (
                        filteredCustomers.map(kh => (
                            <tr key={kh.maNguoiDung} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '10px' }}>{kh.maNguoiDung}</td>
                                <td style={{ padding: '10px' }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedCustomer(kh);
                                            setNewCustomerPassword('');
                                            setShowTempPw(false);
                                            setOrderFromDate('');
                                            setOrderToDate('');
                                        }}
                                        style={{ background: 'none', border: 'none', padding: 0, color: '#1e3c72', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline', fontSize: '14px' }}
                                    >
                                        {kh.hoTen}
                                    </button>
                                </td>
                                <td style={{ padding: '10px', color: '#666' }}>{kh.email}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold' }}>{getHangDisplay(kh.hang)}</td>
                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#0f766e' }}>
                                    {kh.tongTienDaMua.toLocaleString()} VNĐ
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleLockUser(kh.maNguoiDung)}
                                        style={{ backgroundColor: kh.trangThai === false ? '#28a745' : '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                                    >
                                        {kh.trangThai === false ? '🔓 Mở Khóa' : '🔒 Khóa'}
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {selectedCustomer && (() => {
                const customerOrders = orderList.filter(o => {
                    const maKH = o.maNguoiDung ?? o.MaNguoiDung ?? o.manguoidung;
                    if (String(maKH) !== String(selectedCustomer.maNguoiDung)) return false;

                    const rawDate = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
                    if (!rawDate) return true;
                    const d = new Date(rawDate);
                    if (isNaN(d.getTime())) return true;

                    if (orderFromDate) {
                        const from = new Date(`${orderFromDate}T00:00:00`);
                        if (d < from) return false;
                    }
                    if (orderToDate) {
                        const to = new Date(`${orderToDate}T23:59:59.999`);
                        if (d > to) return false;
                    }
                    return true;
                });

                const tongTienDonLoc = customerOrders.reduce(
                    (sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? o.tongtien ?? 0),
                    0
                );

                const getTenNhanVienDon = (o) =>
                    o.tenNhanVien ||
                    o.TenNhanVien ||
                    o.maNhanVienNavigation?.hoTen ||
                    o.MaNhanVienNavigation?.HoTen ||
                    ((o.loaiDonHang || o.LoaiDonHang) === 'ONLINE' ? 'Đơn Online' : '—');

                return (
                    <div onClick={() => setSelectedCustomer(null)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}>
                        <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '920px', maxWidth: '95vw', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '14px' }}>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>👤 Thông Tin Khách Hàng #{selectedCustomer.maNguoiDung}</h3>
                                <button type="button" onClick={() => setSelectedCustomer(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '18px' }}>
                                <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.8' }}>
                                    <div><b>Họ tên:</b> {selectedCustomer.hoTen}</div>
                                    <div><b>Email:</b> {selectedCustomer.email}</div>
                                    <div><b>Số điện thoại:</b> {selectedCustomer.soDienThoai}</div>
                                    <div><b>Địa chỉ:</b> {selectedCustomer.diaChi}</div>
                                    <div><b>Hạng thành viên:</b> {getHangDisplay(selectedCustomer.hang)}</div>
                                    <div><b>Tổng tiền đã mua (Hoàn thành):</b> <b style={{ color: '#0f766e' }}>{selectedCustomer.tongTienDaMua.toLocaleString()} VNĐ</b></div>
                                    <div><b>Trạng thái:</b> <span style={{ color: selectedCustomer.trangThai === false ? '#dc2626' : '#16a34a', fontWeight: 'bold' }}>{selectedCustomer.trangThai === false ? 'Đã khóa' : 'Hoạt động'}</span></div>
                                </div>

                                <form onSubmit={handleChangeCustomerPassword} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', alignSelf: 'start' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#1e3c72', marginBottom: '6px' }}>🔑 Đổi mật khẩu cho khách hàng</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input
                                            type={showTempPw ? 'text' : 'password'}
                                            value={newCustomerPassword}
                                            onChange={e => setNewCustomerPassword(e.target.value)}
                                            placeholder="Nhập mật khẩu tạm (vd: 123)..."
                                            style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: 'white' }}
                                        />
                                        <button type="submit" disabled={changingCustomerPassword} style={{ backgroundColor: changingCustomerPassword ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
                                            {changingCustomerPassword ? 'Đang lưu...' : 'Đổi mật khẩu'}
                                        </button>
                                    </div>
                                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '12px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                                        <input
                                            type="checkbox"
                                            checked={showTempPw}
                                            onChange={e => setShowTempPw(e.target.checked)}
                                        />
                                        Hiện mật khẩu
                                    </label>
                                </form>
                            </div>

                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                    <div>
                                        <h4 style={{ margin: 0, color: '#1e3c72' }}>📦 Tất Cả Đơn Hàng Của Khách ({customerOrders.length} đơn)</h4>
                                        <span style={{ fontSize: '12px', color: '#0f766e', fontWeight: '600' }}>
                                            Tổng giá trị các đơn đang hiển thị: {tongTienDonLoc.toLocaleString()} VNĐ
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Từ ngày:</label>
                                        <input type="date" value={orderFromDate} onChange={e => setOrderFromDate(e.target.value)} style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
                                        <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Đến ngày:</label>
                                        <input type="date" value={orderToDate} onChange={e => setOrderToDate(e.target.value)} style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
                                        {(orderFromDate || orderToDate) && (
                                            <button
                                                type="button"
                                                onClick={() => { setOrderFromDate(''); setOrderToDate(''); }}
                                                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9', color: '#334155', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                            >
                                                Tất cả
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                                <th style={{ padding: '8px' }}>Mã Đơn</th>
                                                <th style={{ padding: '8px' }}>Loại Đơn</th>
                                                <th style={{ padding: '8px' }}>Khách Hàng</th>
                                                <th style={{ padding: '8px' }}>Nhân Viên</th>
                                                <th style={{ padding: '8px' }}>Chi Tiết Sách</th>
                                                <th style={{ padding: '8px' }}>Ngày Đặt</th>
                                                <th style={{ padding: '8px' }}>Thanh Toán</th>
                                                <th style={{ padding: '8px' }}>Trạng Thái</th>
                                                <th style={{ padding: '8px', textAlign: 'right' }}>Tổng Tiền</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {customerOrders.length === 0 ? (
                                                <tr>
                                                    <td colSpan="9" style={{ textAlign: 'center', padding: '16px', color: '#666', fontStyle: 'italic' }}>
                                                        Không có đơn hàng nào trong khoảng thời gian đã chọn.
                                                    </td>
                                                </tr>
                                            ) : (
                                                customerOrders.map(o => {
                                                    const items = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
                                                    const loaiDon = o.loaiDonHang || o.LoaiDonHang;
                                                    return (
                                                        <tr key={o.maDonHang || o.MaDonHang} style={{ borderBottom: '1px solid #eee' }}>
                                                            <td style={{ padding: '8px' }}><b>#{o.maDonHang || o.MaDonHang}</b></td>
                                                            <td style={{ padding: '8px' }}>
                                                                <span style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', backgroundColor: loaiDon === 'POS' ? '#d1fae5' : '#dbeafe', color: loaiDon === 'POS' ? '#065f46' : '#1e40af' }}>
                                                                    {loaiDon}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: '8px', fontWeight: '600', fontSize: '12px' }}>{selectedCustomer.hoTen}</td>
                                                            <td style={{ padding: '8px', color: '#475569', fontSize: '12px' }}>{getTenNhanVienDon(o)}</td>
                                                            <td style={{ padding: '8px', fontSize: '12px' }}>
                                                                {items.length === 0 ? (
                                                                    <span style={{ color: '#888', fontStyle: 'italic' }}>Chưa có chi tiết sách</span>
                                                                ) : (
                                                                    items.map((item, idx) => {
                                                                        const sachNav = item.maSachNavigation || item.MaSachNavigation;
                                                                        const tenSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || item.tenSach || item.TenSach || `Sách #${item.maSach || item.MaSach}`;
                                                                        const soLuong = item.soLuong || item.SoLuong || item.soluong || 0;
                                                                        return (
                                                                            <div key={idx} style={{ marginBottom: '2px' }}>
                                                                                - {tenSach} (<b>SL: {soLuong}</b>)
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}
                                                            </td>
                                                            <td style={{ padding: '8px', fontSize: '12px' }}>{new Date(o.ngayDatHang || o.NgayDatHang).toLocaleString()}</td>
                                                            <td style={{ padding: '8px', fontSize: '12px' }}>{o.phuongThucThanhToan || o.PhuongThucThanhToan}</td>
                                                            <td style={{ padding: '8px' }}>
                                                                <span style={{ padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', backgroundColor: '#e2e8f0' }}>
                                                                    {o.trangThaiDonHang || o.TrangThaiDonHang}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: '8px', textAlign: 'right', color: '#e63946', fontWeight: 'bold', fontSize: '12px' }}>
                                                                {Number(o.tongTien ?? o.TongTien ?? 0).toLocaleString()} VNĐ
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

export default CustomerRankPanel;