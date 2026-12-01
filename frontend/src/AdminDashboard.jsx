import { useState, useEffect } from 'react';
import { thanhVienApi } from './api/thanhVienApi';
import { sachApi } from './api/sachApi';
import { khuyenMaiDonHangApi } from './api/khuyenMaiDonHangApi';
import KhuyenMaiPanel from './KhuyenMaiPanel';
import AdminSachPanel from './admin/AdminSachPanel';
import AdminTheLoaiTacGiaPanel from './admin/AdminTheLoaiTacGiaPanel';
import AdminNguoiDungPanel from './admin/AdminNguoiDungPanel';
import AdminThongKePanel from './admin/AdminThongKePanel';

function AdminDashboard({ user, onLogout }) {
    const [activeTab, setActiveTab] = useState('sach');
    const [sachList, setSachList] = useState([]);
    const [userList, setUserList] = useState([]);
    const [theLoaiList, setTheLoaiList] = useState([]);
    const [tacGiaList, setTacGiaList] = useState([]);
    const [orderList, setOrderList] = useState([]);
    const [kmList, setKmList] = useState([]);
    const [loading, setLoading] = useState(true);

    const [mocDong, setMocDong] = useState('');
    const [mocBac, setMocBac] = useState('');
    const [mocVang, setMocVang] = useState('');
    const [phanTramDong, setPhanTramDong] = useState('0');
    const [phanTramBac, setPhanTramBac] = useState('5');
    const [phanTramVang, setPhanTramVang] = useState('10');
    const [mocMoRong, setMocMoRong] = useState([]);

    useEffect(() => {
        fetchSach();
        fetchUsers();
        fetchTheLoaiAndTacGia();
        fetchOrders();
        fetchCauHinhThanhVien();
        fetchKhuyenMaiList();
    }, []);

    const fetchSach = async () => {
        setLoading(true);
        try {
            const { ok, data } = await sachApi.getChiTiet();
            if (ok) setSachList(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const { ok, data } = await thanhVienApi.getUsers();
            if (ok) setUserList(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchKhuyenMaiList = async () => {
        try {
            const { ok, data } = await khuyenMaiDonHangApi.getKhuyenMai();
            setKmList(ok && Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCauHinhThanhVien = async () => {
        try {
            const { ok, data } = await thanhVienApi.getCauHinh();
            if (!ok || !data) return;
            const d = data.mocDong ?? data.MocDong;
            const b = data.mocBac ?? data.MocBac;
            const v = data.mocVang ?? data.MocVang;
            setMocDong(d !== undefined && d !== null ? String(d) : '');
            setMocBac(b !== undefined && b !== null ? String(b) : '');
            setMocVang(v !== undefined && v !== null ? String(v) : '');

            const pctD = data.phanTramGiamDong ?? data.PhanTramGiamDong;
            const pctB = data.phanTramGiamBac ?? data.PhanTramGiamBac;
            const pctV = data.phanTramGiamVang ?? data.PhanTramGiamVang;
            setPhanTramDong(pctD !== undefined && pctD !== null ? String(pctD) : '0');
            setPhanTramBac(pctB !== undefined && pctB !== null ? String(pctB) : '5');
            setPhanTramVang(pctV !== undefined && pctV !== null ? String(pctV) : '10');

            const extra = data.mocMoRong ?? data.MocMoRong ?? [];
            setMocMoRong(Array.isArray(extra) ? extra : []);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTheLoaiAndTacGia = async () => {
        try {
            const [resTL, resTG] = await Promise.all([sachApi.getTheLoai(), sachApi.getTacGia()]);
            if (resTL.ok) setTheLoaiList(Array.isArray(resTL.data) ? resTL.data : []);
            if (resTG.ok) setTacGiaList(Array.isArray(resTG.data) ? resTG.data : []);
        } catch (err) {
            console.log(err);
        }
    };

    const fetchOrders = async () => {
        try {
            const { ok, data } = await khuyenMaiDonHangApi.getAllDonHang();
            if (ok) setOrderList(Array.isArray(data) ? data : []);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '40px' }}>
            <header style={{ backgroundColor: '#1e3c72', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '20px', color: '#ffffff' }}>
                    Trang Quản Trị Hệ Thống (Admin)
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span>Xin chào, <b>{user.hoTen}</b> (<span style={{ color: '#ffc107' }}>Quản Lý</span>)</span>
                    <button onClick={onLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Đăng xuất
                    </button>
                </div>
            </header>

            <div style={{ backgroundColor: 'white', borderBottom: '1px solid #ddd', padding: '0 30px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={() => setActiveTab('sach')} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', borderBottom: activeTab === 'sach' ? '3px solid #1e3c72' : '3px solid transparent', color: activeTab === 'sach' ? '#1e3c72' : '#666' }}>📖 Quản Lý Sách</button>
                <button onClick={() => setActiveTab('theloaitacgia')} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', borderBottom: activeTab === 'theloaitacgia' ? '3px solid #1e3c72' : '3px solid transparent', color: activeTab === 'theloaitacgia' ? '#1e3c72' : '#666' }}>🏷️ Thể Loại & Tác Giả</button>
                <button onClick={() => { setActiveTab('khuyenmai'); fetchKhuyenMaiList(); }} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', borderBottom: activeTab === 'khuyenmai' ? '3px solid #1e3c72' : '3px solid transparent', color: activeTab === 'khuyenmai' ? '#1e3c72' : '#666' }}>🎁 Khuyến Mãi</button>
                <button onClick={() => setActiveTab('nhanvien')} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', borderBottom: activeTab === 'nhanvien' ? '3px solid #1e3c72' : '3px solid transparent', color: activeTab === 'nhanvien' ? '#1e3c72' : '#666' }}>👥 Người Dùng</button>
                <button onClick={() => setActiveTab('thongke')} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', borderBottom: activeTab === 'thongke' ? '3px solid #1e3c72' : '3px solid transparent', color: activeTab === 'thongke' ? '#1e3c72' : '#666' }}>📊 Thống Kê</button>
            </div>

            <main style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px' }}>
                {activeTab === 'sach' && (
                    <AdminSachPanel
                        user={user}
                        sachList={sachList}
                        kmList={kmList}
                        loading={loading}
                        theLoaiList={theLoaiList}
                        tacGiaList={tacGiaList}
                        onRefreshSach={fetchSach}
                        onRefreshAllReviews={fetchSach}
                    />
                )}

                {activeTab === 'theloaitacgia' && (
                    <AdminTheLoaiTacGiaPanel
                        theLoaiList={theLoaiList}
                        tacGiaList={tacGiaList}
                        onRefresh={fetchTheLoaiAndTacGia}
                    />
                )}

                {activeTab === 'khuyenmai' && (
                    <KhuyenMaiPanel
                        kmList={kmList}
                        sachList={sachList}
                        theLoaiList={theLoaiList}
                        mocMoRong={mocMoRong}
                        onRefreshKm={fetchKhuyenMaiList}
                        onRefreshSach={fetchSach}
                    />
                )}

                {activeTab === 'nhanvien' && (
                    <AdminNguoiDungPanel
                        userList={userList}
                        orderList={orderList}
                        mocDong={mocDong}
                        setMocDong={setMocDong}
                        mocBac={mocBac}
                        setMocBac={setMocBac}
                        mocVang={mocVang}
                        setMocVang={setMocVang}
                        phanTramDong={phanTramDong}
                        setPhanTramDong={setPhanTramDong}
                        phanTramBac={phanTramBac}
                        setPhanTramBac={setPhanTramBac}
                        phanTramVang={phanTramVang}
                        setPhanTramVang={setPhanTramVang}
                        mocMoRong={mocMoRong}
                        onRefreshUsers={fetchUsers}
                        onRefreshCauHinh={fetchCauHinhThanhVien}
                    />
                )}

                {activeTab === 'thongke' && (
                    <AdminThongKePanel
                        sachList={sachList}
                        orderList={orderList}
                        userList={userList}
                    />
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;