import { useState, useEffect } from 'react';
import { thanhVienApi } from './api/thanhVienApi';
import { sachApi } from './api/sachApi';
import { khuyenMaiDonHangApi } from './api/khuyenMaiDonHangApi';
import CustomerRankPanel from './CustomerRankPanel';
import KhuyenMaiPanel from './KhuyenMaiPanel';
import DonHangPopupModal from './DonHangPopupModal';

function AdminDashboard({ user, onLogout }) {
    const [activeTab, setActiveTab] = useState('sach');
    const [bookListFilter, setBookListFilter] = useState('ALL'); // 'ALL' | 'SALE' | 'PROMO'
    const [thongKeSubTab, setThongKeSubTab] = useState('doanhthu'); // 'doanhthu' hoặc 'sach'
    const [sachFilterMode, setSachFilterMode] = useState('banchay'); // 'banchay' | 'thapcao' | 'doanhthucaonhat'
    const [sachTimeFilter, setSachTimeFilter] = useState('all'); // 'all' | 'week' | 'month' | 'year'
    const [userSubTab, setUserSubTab] = useState('staff'); // 'staff' hoặc 'customers'
    const [selectedRankFilter, setSelectedRankFilter] = useState('ALL'); // 'ALL' | 'Vang' | 'Bac' | 'Dong' | mã mốc mở rộng

    const [sachList, setSachList] = useState([]);
    const [userList, setUserList] = useState([]);
    const [theLoaiList, setTheLoaiList] = useState([]);
    const [tacGiaList, setTacGiaList] = useState([]);
    const [orderList, setOrderList] = useState([]);
    const [danhGiaList, setDanhGiaList] = useState([]);
    const [kmList, setKmList] = useState([]);
    const [loading, setLoading] = useState(true);

    // State tạo tài khoản mới theo từng tab (staff -> QuanLy/NhanVien, customers -> KhachHang)
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const [createUserMode, setCreateUserMode] = useState('staff'); // 'staff' | 'customers'
    const [newHoTen, setNewHoTen] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newMatKhau, setNewMatKhau] = useState('');
    const [newSoDienThoai, setNewSoDienThoai] = useState('');
    const [newDiaChi, setNewDiaChi] = useState('');
    const [newVaiTro, setNewVaiTro] = useState('NhanVien');

    // State sửa thông tin tài khoản Admin / Nhân Viên
    const [editingUser, setEditingUser] = useState(null);
    const [editHoTen, setEditHoTen] = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editSoDienThoai, setEditSoDienThoai] = useState('');
    const [editDiaChi, setEditDiaChi] = useState('');
    const [editVaiTro, setEditVaiTro] = useState('NhanVien');
    const [editMatKhauMoi, setEditMatKhauMoi] = useState('');
    const [savingUserEdit, setSavingUserEdit] = useState(false);

    // State cấu hình mốc thành viên (lấy động từ API /api/CauHinhThanhVien)
    const [mocDong, setMocDong] = useState('');
    const [mocBac, setMocBac] = useState('');
    const [mocVang, setMocVang] = useState('');
    const [mocMoRong, setMocMoRong] = useState([]);

    // State modal thêm/sửa sách
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editMaSach, setEditMaSach] = useState(null);

    const [tieuDe, setTieuDe] = useState('');
    const [giaBan, setGiaBan] = useState('');
    const [giaKhuyenMai, setGiaKhuyenMai] = useState('');
    const [soLuongTon, setSoLuongTon] = useState('');
    const [anhBia, setAnhBia] = useState('');

    // State mảng ID thể loại & tác giả được tích chọn khi thêm/sửa sách
    const [selectedMaTheLoais, setSelectedMaTheLoais] = useState([]);
    const [selectedMaTacGias, setSelectedMaTacGias] = useState([]);
    const [moTa, setMoTa] = useState('');

    const [tenTheLoaiMoi, setTenTheLoaiMoi] = useState('');
    const [tenTacGiaMoi, setTenTacGiaMoi] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');

    const [timeFilter, setTimeFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedWeekStart, setSelectedWeekStart] = useState('');

    const [selectedStatusTitle, setSelectedStatusTitle] = useState(null);
    const [chartMode, setChartMode] = useState('days');
    const [chartChannelFilter, setChartChannelFilter] = useState('ALL'); // 'ALL' | 'POS' | 'ONLINE'

    const [selectedBookDetail, setSelectedBookDetail] = useState(null);
    const [bookReviews, setBookReviews] = useState([]);

    useEffect(() => {
        fetchSach();
        fetchUsers();
        fetchTheLoaiAndTacGia();
        fetchOrders();
        fetchTatCaDanhGia();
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

    const fetchTatCaDanhGia = async () => {
        try {
            const { ok, data: sachs } = await sachApi.getChiTiet();
            if (!ok || !Array.isArray(sachs)) return;

            let allReviews = [];
            for (const s of sachs) {
                const sId = s.maSach || s.MaSach;
                const { ok: okDG, data: dataDG } = await sachApi.getDanhGia(sId);
                if (okDG && dataDG.reviews && dataDG.reviews.length > 0) {
                    const formattedReviews = dataDG.reviews.map(r => ({
                        ...r,
                        tieuDeSach: s.tieuDe || s.TieuDe
                    }));
                    allReviews = [...allReviews, ...formattedReviews];
                }
            }
            setDanhGiaList(allReviews);
        } catch (err) {
            console.error("Lỗi tải danh sách đánh giá:", err);
        }
    };

    const handleOpenCreateUserModal = (mode) => {
        setCreateUserMode(mode);
        setNewHoTen('');
        setNewEmail('');
        setNewMatKhau('');
        setNewSoDienThoai('');
        setNewDiaChi('');
        setNewVaiTro(mode === 'customers' ? 'KhachHang' : 'NhanVien');
        setShowCreateUserModal(true);
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const roleToCreate = createUserMode === 'customers'
            ? 'KhachHang'
            : (newVaiTro === 'QuanLy' ? 'QuanLy' : 'NhanVien');

        const payload = {
            hoTen: newHoTen.trim(),
            email: newEmail.trim(),
            matKhau: newMatKhau,
            matKhauHash: newMatKhau,
            soDienThoai: newSoDienThoai.trim() || null,
            diaChi: newDiaChi.trim() || null,
            vaiTro: roleToCreate,
            trangThai: true
        };

        try {
            const { ok, data } = await thanhVienApi.createUser(payload);
            if (ok) {
                alert(`✅ Tạo tài khoản ${roleToCreate} thành công!`);
                setShowCreateUserModal(false);
                fetchUsers();
            } else {
                alert(`⚠️ Tạo tài khoản thất bại: ${data.message || 'Kiểm tra lại thông tin.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleOpenEditUserModal = (u) => {
        setEditingUser(u);
        setEditHoTen(u.hoTen || u.HoTen || '');
        setEditEmail(u.email || u.Email || '');
        setEditSoDienThoai(u.soDienThoai || u.SoDienThoai || '');
        setEditDiaChi(u.diaChi || u.DiaChi || '');
        setEditVaiTro(u.vaiTro || u.VaiTro || 'NhanVien');
        setEditMatKhauMoi('');
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!editingUser || savingUserEdit) return;
        const uid = editingUser.maNguoiDung || editingUser.MaNguoiDung;

        setSavingUserEdit(true);
        try {
            const { ok, data } = await thanhVienApi.updateUser(uid, {
                hoTen: editHoTen.trim(),
                email: editEmail.trim(),
                soDienThoai: editSoDienThoai.trim() || null,
                diaChi: editDiaChi.trim() || null,
                vaiTro: editVaiTro,
                matKhauMoi: editMatKhauMoi.trim() || null
            });

            if (ok) {
                alert(`✅ ${data?.message || 'Cập nhật thông tin tài khoản thành công!'}`);
                setEditingUser(null);
                await fetchUsers();
            } else {
                alert(`⚠️ ${data?.message || 'Cập nhật thông tin thất bại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        } finally {
            setSavingUserEdit(false);
        }
    };

    const handleToggleLockUser = async (maNguoiDung) => {
        try {
            const { ok } = await thanhVienApi.toggleLockUser(maNguoiDung);
            if (ok) {
                alert('Cập nhật trạng thái thành công!');
                fetchUsers();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenBookDetail = async (sach) => {
        setSelectedBookDetail(sach);
        const sId = sach.maSach || sach.MaSach;
        try {
            const { ok, data } = await sachApi.getDanhGia(sId);
            setBookReviews(ok ? (data.reviews || []) : []);
        } catch (err) {
            console.error("Lỗi tải đánh giá của sách:", err);
            setBookReviews([]);
        }
    };

    const handleOpenAddModal = () => {
        setIsEditing(false);
        setEditMaSach(null);
        setTieuDe('');
        setGiaBan('');
        setGiaKhuyenMai('');
        setSoLuongTon('');
        setAnhBia('');
        setSelectedMaTheLoais([]);
        setSelectedMaTacGias([]);
        setMoTa('');
        setShowModal(true);
    };

    const handleOpenEditModal = async (sach) => {
        const id = sach.maSach || sach.MaSach;
        setIsEditing(true);
        setEditMaSach(id);
        setTieuDe(sach.tieuDe || sach.TieuDe || '');
        setGiaBan(sach.giaBan || sach.GiaBan || '');
        setGiaKhuyenMai(sach.giaKhuyenMai || sach.GiaKhuyenMai || '');
        setSoLuongTon(sach.soLuongTon || sach.SoLuongTon || '');
        setAnhBia(sach.anhBia || sach.AnhBia || '');
        setMoTa(sach.moTa || sach.MoTa || '');

        try {
            const { ok, data } = await sachApi.getById(id);
            if (ok) {
                setSelectedMaTheLoais(data.maTheLoais || []);
                setSelectedMaTacGias(data.maTacGias || []);
            } else {
                setSelectedMaTheLoais(sach.maTheLoais || []);
                setSelectedMaTacGias(sach.maTacGias || []);
            }
        } catch {
            setSelectedMaTheLoais(sach.maTheLoais || []);
            setSelectedMaTacGias(sach.maTacGias || []);
        }

        setShowModal(true);
    };

    const handleCheckboxTheLoaiChange = (maTL) => {
        if (selectedMaTheLoais.includes(maTL)) {
            setSelectedMaTheLoais(selectedMaTheLoais.filter(id => id !== maTL));
        } else {
            setSelectedMaTheLoais([...selectedMaTheLoais, maTL]);
        }
    };

    const handleCheckboxTacGiaChange = (maTG) => {
        if (selectedMaTacGias.includes(maTG)) {
            setSelectedMaTacGias(selectedMaTacGias.filter(id => id !== maTG));
        } else {
            setSelectedMaTacGias([...selectedMaTacGias, maTG]);
        }
    };

    const handleSaveBook = async (e) => {
        e.preventDefault();
        const payload = {
            tieuDe,
            giaBan: parseFloat(giaBan),
            giaKhuyenMai: giaKhuyenMai !== '' ? parseFloat(giaKhuyenMai) : null,
            soLuongTon: parseInt(soLuongTon, 10),
            anhBia,
            maTheLoais: selectedMaTheLoais.map(id => parseInt(id, 10)),
            maTacGias: selectedMaTacGias.map(id => parseInt(id, 10)),
            moTa
        };

        try {
            const role = user?.vaiTro || 'QuanLy';
            const res = isEditing
                ? await sachApi.update(editMaSach, role, { ...payload, maSach: editMaSach })
                : await sachApi.create(role, payload);

            if (res.ok) {
                alert(isEditing ? 'Cập nhật sách thành công!' : 'Thêm sách và phát thông báo mới thành công!');
                setShowModal(false);
                fetchSach();
            } else {
                alert(`Lưu sách thất bại: ${res.data.message || 'Vui lòng kiểm tra lại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleDeleteBook = async (maSach) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa cuốn sách này không?")) return;
        try {
            const role = user?.vaiTro || 'QuanLy';
            const { ok } = await sachApi.remove(maSach, role);
            if (ok) {
                alert('Xóa sách thành công!');
                fetchSach();
            } else {
                alert('Xóa sách thất bại!');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddTheLoai = async (e) => {
        e.preventDefault();
        try {
            const { ok } = await sachApi.createTheLoai(tenTheLoaiMoi);
            if (ok) {
                alert('Thêm thể loại thành công!');
                setTenTheLoaiMoi('');
                fetchTheLoaiAndTacGia();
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
                fetchTheLoaiAndTacGia();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const isBookOnSale = (sach) => {
        const price = Number(sach.giaBan ?? sach.GiaBan ?? 0);
        const promoPrice = Number(sach.giaKhuyenMai ?? sach.GiaKhuyenMai ?? 0);
        return promoPrice > 0 && promoPrice < price;
    };

    const promoBookIdSet = new Set(
        (Array.isArray(kmList) ? kmList : [])
            .filter(p => (p.dangHoatDong ?? p.DangHoatDong ?? true) !== false)
            .flatMap(p => {
                const raw = p.danhSachMaSach || p.DanhSachMaSach || '';
                return raw
                    .split(',')
                    .map(x => parseInt(x.trim(), 10))
                    .filter(n => !isNaN(n));
            })
    );

    const saleBooksCount = sachList.filter(isBookOnSale).length;
    const promoBooksCount = sachList.filter(s => promoBookIdSet.has(Number(s.maSach ?? s.MaSach))).length;

    const displayedSachList = sachList.filter(s => {
        const id = Number(s.maSach ?? s.MaSach);
        if (bookListFilter === 'SALE') return isBookOnSale(s);
        if (bookListFilter === 'PROMO') return promoBookIdSet.has(id);
        return true;
    });

    const filteredStaffAndAdmin = userList.filter(u => {
        const vaiTro = u.vaiTro || u.VaiTro;
        if (vaiTro === 'KhachHang') return false;
        const hoTen = u.hoTen || u.HoTen || '';
        const email = u.email || u.Email || '';
        const matchesSearch = hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'All' || vaiTro === roleFilter;
        return matchesSearch && matchesRole;
    });

    const filteredOrders = orderList.filter(o => {
        const orderDateStr = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (!orderDateStr) return true;
        const orderDate = new Date(orderDateStr);
        const now = new Date();

        if (timeFilter === 'today') {
            const todayStr = now.toISOString().split('T')[0];
            return orderDateStr.startsWith(todayStr) || orderDate.toISOString().split('T')[0] === todayStr;
        } else if (timeFilter === 'thisWeek') {
            const firstDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            firstDayOfWeek.setHours(0, 0, 0, 0);
            return orderDate >= firstDayOfWeek;
        } else if (timeFilter === 'thisMonth') {
            return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        } else if (timeFilter === 'thisYear') {
            return orderDate.getFullYear() === now.getFullYear();
        } else if (timeFilter === 'custom') {
            if (!startDate && !endDate) return true;
            const start = startDate ? new Date(startDate) : new Date('2000-01-01');
            start.setHours(0, 0, 0, 0);
            const end = endDate ? new Date(endDate) : new Date();
            end.setHours(23, 59, 59, 999);
            return orderDate >= start && orderDate <= end;
        }
        return true;
    });

    const completedOrdersInPeriod = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh');

    const onlineCompleted = completedOrdersInPeriod.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
    const posCompleted = completedOrdersInPeriod.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');

    const doanhThuOnline = onlineCompleted.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const doanhThuPOS = posCompleted.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const totalDoanhThu = doanhThuOnline + doanhThuPOS;

    const totalDonHang = filteredOrders.length;
    const totalChoXuLy = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy').length;
    const totalDangGiao = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DangGiao').length;

    const countBooks = (orders) => {
        return orders.reduce((sum, o) => {
            const chiTiet = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
            return sum + chiTiet.reduce((s, item) => s + (item.soLuong || item.SoLuong || item.soluong || 0), 0);
        }, 0);
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = orderList.filter(o => {
        const orderDateStr = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (!orderDateStr) return false;
        try {
            return orderDateStr.startsWith(todayStr) || new Date(orderDateStr).toISOString().split('T')[0] === todayStr;
        } catch {
            return false;
        }
    });

    const todayCompleted = todayOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh');
    const todayOnlineComp = todayCompleted.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
    const todayPosComp = todayCompleted.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');

    const todayDoanhThuOnline = todayOnlineComp.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const todayDoanhThuPOS = todayPosComp.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const todayDoanhThu = todayDoanhThuOnline + todayDoanhThuPOS;
    const todaySoSach = countBooks(todayCompleted);

    const getPopupOrders = () => {
        if (selectedStatusTitle === 'TODAY_ALL') return todayOrders;
        if (selectedStatusTitle === 'TODAY_COMPLETED') return todayCompleted;
        if (selectedStatusTitle === 'ONLINE_ALL') return filteredOrders.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
        if (selectedStatusTitle === 'POS_ALL') return filteredOrders.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');
        if (selectedStatusTitle === 'HoanThanh') return completedOrdersInPeriod;
        if (selectedStatusTitle === 'ChoXuLy') return filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy');
        if (selectedStatusTitle === 'DangGiao') return filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DangGiao');
        if (selectedStatusTitle === 'ALL_ORDERS') return filteredOrders;
        return [];
    };

    const getStartOfCurrentWeek = () => {
        const now = new Date();
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        d.setDate(d.getDate() + diff);
        return d;
    };

    const completedOrdersForBookStats = orderList.filter(o => {
        if ((o.trangThaiDonHang || o.TrangThaiDonHang) !== 'HoanThanh') return false;
        const rawDate = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (sachTimeFilter === 'all' || !rawDate) return true;
        const orderDate = new Date(rawDate);
        if (isNaN(orderDate.getTime())) return true;

        const now = new Date();
        if (sachTimeFilter === 'week') {
            return orderDate >= getStartOfCurrentWeek();
        }
        if (sachTimeFilter === 'month') {
            return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        }
        if (sachTimeFilter === 'year') {
            return orderDate.getFullYear() === now.getFullYear();
        }
        return true;
    });

    const bookMetricsMap = {};
    completedOrdersForBookStats.forEach(o => {
        const chiTiet = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
        chiTiet.forEach(item => {
            const maSach = item.maSach || item.MaSach || item.masach;
            if (!maSach) return;
            const soLuong = Number(item.soLuong ?? item.SoLuong ?? item.soluong ?? 0);
            const giaMua = Number(item.giaMua ?? item.GiaMua ?? 0);
            const sachNav = item.maSachNavigation || item.MaSachNavigation;
            const tieuDeSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || `Sách #${maSach}`;

            if (!bookMetricsMap[maSach]) {
                bookMetricsMap[maSach] = {
                    maSach,
                    tieuDe: tieuDeSach,
                    tongSoLuongBan: 0,
                    doanhThu: 0
                };
            }
            bookMetricsMap[maSach].tongSoLuongBan += soLuong;
            bookMetricsMap[maSach].doanhThu += soLuong * giaMua;
        });
    });

    const allBooksWithMetrics = sachList.map(s => {
        const maSach = s.maSach || s.MaSach;
        const metric = bookMetricsMap[maSach];
        const giaBanVal = Number(s.giaBan ?? s.GiaBan ?? 0);
        const giaKmVal = Number(s.giaKhuyenMai ?? s.GiaKhuyenMai ?? 0);
        const donGiaHienTai = giaKmVal > 0 && giaKmVal < giaBanVal ? giaKmVal : giaBanVal;
        const tongBan = metric
            ? metric.tongSoLuongBan
            : (sachTimeFilter === 'all' ? Number(s.tongSoLuongBan ?? s.TongSoLuongBan ?? 0) : 0);
        const doanhThu = metric
            ? metric.doanhThu
            : (sachTimeFilter === 'all' ? tongBan * donGiaHienTai : 0);

        return {
            maSach,
            tieuDe: s.tieuDe || s.TieuDe || metric?.tieuDe || `Sách #${maSach}`,
            tenTheLoai: s.tenTheLoai || s.TenTheLoai || 'Chưa phân loại',
            soLuongTon: Number(s.soLuongTon ?? s.SoLuongTon ?? 0),
            tongSoLuongBan: tongBan,
            doanhThu
        };
    });

    const filteredBooksByMode = (() => {
        if (sachFilterMode === 'thapcao') {
            return [...allBooksWithMetrics].sort((a, b) => a.tongSoLuongBan - b.tongSoLuongBan);
        }
        if (sachFilterMode === 'doanhthucaonhat') {
            return [...allBooksWithMetrics].sort((a, b) => b.doanhThu - a.doanhThu);
        }
        return [...allBooksWithMetrics].sort((a, b) => b.tongSoLuongBan - a.tongSoLuongBan);
    })();

    const formatShortMoney = (val) => {
        const num = Number(val) || 0;
        if (num <= 0) return '';
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}tr`;
        return `${(num / 1000).toFixed(0)}k`;
    };

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '40px' }}>
            <header style={{ backgroundColor: '#1e3c72', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2
                    style={{
                        margin: 0,
                        fontSize: '20px',
                        color: '#ffffff'
                    }}
                >
                    Trang Quản Trị Hệ Thống (Admin)
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span>Xin chào, <b>{user.hoTen}</b> (<span style={{ color: '#ffc107' }}>Quản Lý</span>)</span>
                    <button onClick={onLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Đăng xuất</button>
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
                    <div>
                        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', flexWrap: 'wrap', gap: '15px' }}>
                            <div>
                                <h3 style={{ margin: '0 0 5px 0' }}>Quản Trị Kho Sách</h3>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Thêm, sửa, xóa sách và cập nhật giá khuyến mãi từng cuốn.</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                {[
                                    { key: 'ALL', label: `Tất cả (${sachList.length})` },
                                    { key: 'SALE', label: `⚡ Đang giảm giá (${saleBooksCount})` },
                                    { key: 'PROMO', label: `🎁 Thuộc CTKM (${promoBooksCount})` }
                                ].map(btn => {
                                    const active = bookListFilter === btn.key;
                                    return (
                                        <button
                                            key={btn.key}
                                            type="button"
                                            onClick={() => setBookListFilter(btn.key)}
                                            style={{
                                                padding: '8px 13px',
                                                borderRadius: '6px',
                                                border: active ? '1px solid #1e3c72' : '1px solid #cbd5e1',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: active ? '#1e3c72' : '#f8fafc',
                                                color: active ? 'white' : '#334155'
                                            }}
                                        >
                                            {btn.label}
                                        </button>
                                    );
                                })}
                                <button onClick={handleOpenAddModal} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>➕ Thêm Sách Mới</button>
                            </div>
                        </div>

                        {loading && <p>Đang tải danh sách sách...</p>}

                        {!loading && displayedSachList.length === 0 ? (
                            <div style={{ backgroundColor: 'white', padding: '28px', borderRadius: '8px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                                Không có cuốn sách nào thuộc bộ lọc này.
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                                {displayedSachList.map(sach => {
                                    const id = sach.maSach || sach.MaSach;
                                    const title = sach.tieuDe || sach.TieuDe;
                                    const price = sach.giaBan || sach.GiaBan;
                                    const promoPrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                                    const stock = sach.soLuongTon !== undefined ? sach.soLuongTon : sach.SoLuongTon;
                                    const cover = sach.anhBia || sach.AnhBia;
                                    const categoryName = sach.tenTheLoai || sach.TenTheLoai;
                                    const authorName = sach.tenTacGia || sach.TenTacGia;

                                    return (
                                        <div key={id} style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', border: '1px solid #eaeaea' }}>
                                            <div style={{ position: 'relative', height: '200px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                                {promoPrice && promoPrice < price && (
                                                    <span style={{
                                                        position: 'absolute', top: '12px', right: '12px', backgroundColor: '#e63946', color: 'white',
                                                        padding: '5px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', zIndex: 2, display: 'flex', alignItems: 'center', gap: '4px'
                                                    }}>
                                                        ⚡ Giảm Giá
                                                    </span>
                                                )}
                                                {cover ? (
                                                    <img src={cover.startsWith('http') ? cover : `/${cover}`} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
                                                ) : (
                                                    <span style={{ color: '#888', fontSize: '14px', fontStyle: 'italic' }}>Chưa có ảnh bìa</span>
                                                )}
                                            </div>
                                            <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div>
                                                    <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#333', lineHeight: '1.4' }}>{title}</h4>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Thể loại: <b>{categoryName || 'Chưa phân loại'}</b></p>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tác giả: <b>{authorName || 'Chưa rõ'}</b></p>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>👀 Lượt xem: <b>{sach.soLuotXem || sach.SoLuotXem || 0}</b></p>
                                                    {promoPrice && promoPrice < price ? (
                                                        <div style={{ margin: '8px 0', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                                            <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '13px' }}>{price?.toLocaleString()} đ</span>
                                                            <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '16px' }}>{promoPrice?.toLocaleString()} VNĐ</span>
                                                        </div>
                                                    ) : (
                                                        <p style={{ margin: '8px 0', fontSize: '16px', color: '#e63946', fontWeight: 'bold' }}>{price?.toLocaleString()} VNĐ</p>
                                                    )}
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tồn kho: {stock}</p>
                                                </div>
                                                <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <button onClick={() => handleOpenBookDetail(sach)} style={{ backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>👁️ Xem Chi Tiết & Đánh Giá</button>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button onClick={() => handleOpenEditModal(sach)} style={{ flex: 1, backgroundColor: '#ffc107', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', color: '#333' }}>Sửa</button>
                                                        <button onClick={() => handleDeleteBook(id)} style={{ flex: 1, backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Xóa</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'theloaitacgia' && (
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
                    <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', gap: '10px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => setUserSubTab('staff')}
                                style={{
                                    padding: '9px 18px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    backgroundColor: userSubTab === 'staff' ? '#1e3c72' : '#f1f5f9',
                                    color: userSubTab === 'staff' ? 'white' : '#334155'
                                }}
                            >
                                🛡️ Admin & Nhân Viên
                            </button>
                            <button
                                type="button"
                                onClick={() => setUserSubTab('customers')}
                                style={{
                                    padding: '9px 18px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    backgroundColor: userSubTab === 'customers' ? '#1e3c72' : '#f1f5f9',
                                    color: userSubTab === 'customers' ? 'white' : '#334155'
                                }}
                            >
                                👑 Khách Hàng & Mốc Thành Viên
                            </button>
                        </div>

                        {userSubTab === 'staff' && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                                    <h3 style={{ margin: 0, color: '#333' }}>👥 Quản Lý Tài Khoản (Admin & Nhân Viên)</h3>
                                    <button
                                        type="button"
                                        onClick={() => handleOpenCreateUserModal('staff')}
                                        style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                                    >
                                        ➕ Tạo Tài Khoản Mới
                                    </button>
                                </div>
                                <div style={{ display: 'flex', gap: '15px', margin: '20px 0' }}>
                                    <input type="text" placeholder="🔍 Tìm kiếm theo tên hoặc email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }} />
                                    <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}>
                                        <option value="All">Tất cả vai trò</option>
                                        <option value="QuanLy">Quản lý</option>
                                        <option value="NhanVien">Nhân viên</option>
                                    </select>
                                </div>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                            <th style={{ padding: '10px' }}>ID</th>
                                            <th style={{ padding: '10px' }}>Họ Tên</th>
                                            <th style={{ padding: '10px' }}>Email</th>
                                            <th style={{ padding: '10px' }}>Vai Trò</th>
                                            <th style={{ padding: '10px' }}>Trạng Thái</th>
                                            <th style={{ padding: '10px', textAlign: 'center' }}>Hành Động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredStaffAndAdmin.map(u => {
                                            const uid = u.maNguoiDung || u.MaNguoiDung;
                                            const vaiTro = u.vaiTro || u.VaiTro;
                                            const trangThai = u.trangThai ?? u.TrangThai ?? true;
                                            return (
                                                <tr key={uid} style={{ borderBottom: '1px solid #eee' }}>
                                                    <td style={{ padding: '10px' }}>{uid}</td>
                                                    <td style={{ padding: '10px', fontWeight: '600' }}>{u.hoTen || u.HoTen}</td>
                                                    <td style={{ padding: '10px', color: '#666' }}>{u.email || u.Email}</td>
                                                    <td style={{ padding: '10px' }}><b>{vaiTro}</b></td>
                                                    <td style={{ padding: '10px' }}>
                                                        <span style={{ color: trangThai === false ? 'red' : 'green', fontWeight: 'bold' }}>
                                                            {trangThai === false ? 'Đã khóa' : 'Hoạt động'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleOpenEditUserModal(u)}
                                                                style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                                                            >
                                                                ✏️ Sửa
                                                            </button>
                                                            {vaiTro !== 'QuanLy' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleToggleLockUser(uid)}
                                                                    style={{ backgroundColor: trangThai === false ? '#28a745' : '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                                                                >
                                                                    {trangThai === false ? '🔓 Mở Khóa' : '🔒 Khóa'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </>
                        )}

                        {userSubTab === 'customers' && (
                            <CustomerRankPanel
                                userList={userList}
                                orderList={orderList}
                                mocDong={mocDong}
                                setMocDong={setMocDong}
                                mocBac={mocBac}
                                setMocBac={setMocBac}
                                mocVang={mocVang}
                                setMocVang={setMocVang}
                                mocMoRong={mocMoRong}
                                searchTerm={searchTerm}
                                setSearchTerm={setSearchTerm}
                                selectedRankFilter={selectedRankFilter}
                                setSelectedRankFilter={setSelectedRankFilter}
                                onOpenCreateCustomerModal={() => handleOpenCreateUserModal('customers')}
                                onRefreshUsers={fetchUsers}
                                onRefreshCauHinh={fetchCauHinhThanhVien}
                            />
                        )}
                    </div>
                )}

                {activeTab === 'thongke' && (
                    <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #eee', paddingBottom: '15px' }}>
                            <h3 style={{ color: '#1e3c72', margin: 0 }}>📊 Thống Kê & Báo Cáo Quản Trị</h3>

                            <div style={{ display: 'flex', gap: '8px', backgroundColor: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
                                <button
                                    onClick={() => setThongKeSubTab('doanhthu')}
                                    style={{ padding: '8px 18px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: thongKeSubTab === 'doanhthu' ? '#1e3c72' : 'transparent', color: thongKeSubTab === 'doanhthu' ? 'white' : '#555' }}
                                >
                                    💰 Thống Kê Doanh Thu
                                </button>
                                <button
                                    onClick={() => setThongKeSubTab('sach')}
                                    style={{ padding: '8px 18px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: thongKeSubTab === 'sach' ? '#1e3c72' : 'transparent', color: thongKeSubTab === 'sach' ? 'white' : '#555' }}
                                >
                                    📚 Thống Kê Sách & Kho
                                </button>
                            </div>
                        </div>

                        {thongKeSubTab === 'doanhthu' && (
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px', backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                                    <h4 style={{ margin: 0, color: '#333' }}>📅 Bộ Lọc Thời Gian Doanh Thu</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                        <select
                                            value={timeFilter}
                                            onChange={e => setTimeFilter(e.target.value)}
                                            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontWeight: '600', backgroundColor: 'white' }}
                                        >
                                            <option value="all">📅 Toàn thời gian</option>
                                            <option value="today">📌 Hôm nay</option>
                                            <option value="thisWeek">📆 Tuần này</option>
                                            <option value="thisMonth">🗓️ Tháng này</option>
                                            <option value="thisYear">📈 Năm nay</option>
                                            <option value="custom">⚙️ Tùy chỉnh khoảng ngày...</option>
                                        </select>

                                        {timeFilter === 'custom' && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#fff', padding: '4px 8px', borderRadius: '6px', border: '1px solid #ccc' }}>
                                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '12px' }} />
                                                <span>đến</span>
                                                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '12px' }} />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '25px' }}>
                                    <h4 style={{ color: '#333', marginBottom: '12px' }}>📌 Hoạt Động Trong Ngày Hôm Nay (Click vào ô để xem danh sách đơn)</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                                        <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#ecfdf5', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #10b981', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#047857', fontSize: '12px', fontWeight: 'bold' }}>💰 THỰC THU HÔM NAY (CHUNG)</p>
                                            <h2 style={{ margin: 0, color: '#047857', fontSize: '20px' }}>{todayDoanhThu.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #059669', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '12px', fontWeight: 'bold' }}>🏪 POS (Tại quầy)</p>
                                            <h2 style={{ margin: 0, color: '#065f46', fontSize: '20px' }}>{todayDoanhThuPOS.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#eff6ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #3b82f6', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold' }}>🌐 ONLINE (Hoàn thành)</p>
                                            <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '20px' }}>{todayDoanhThuOnline.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('TODAY_ALL')} style={{ backgroundColor: '#fffbeb', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #f59e0b', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#b45309', fontSize: '12px', fontWeight: 'bold' }}>📦 TỔNG ĐƠN HÔM NAY</p>
                                            <h2 style={{ margin: 0, color: '#b45309', fontSize: '20px' }}>{todayOrders.length} đơn ({todaySoSach} cuốn)</h2>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '35px' }}>
                                    <h4 style={{ color: '#333', marginBottom: '12px' }}>📈 Tổng Quan Doanh Thu & Vận Hành Theo Kỳ Đã Chọn (Click vào ô để xem danh sách đơn)</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                                        <div onClick={() => setSelectedStatusTitle('HoanThanh')} style={{ backgroundColor: '#eef2ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #1e3c72', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#1e3c72', fontSize: '12px', fontWeight: 'bold' }}>💎 TỔNG THỰC THU (CHUNG)</p>
                                            <h2 style={{ margin: 0, color: '#1e3c72', fontSize: '20px' }}>{totalDoanhThu.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('POS_ALL')} style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #10b981', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#047857', fontSize: '12px', fontWeight: 'bold' }}>🏪 Doanh Thu POS (Tại quầy)</p>
                                            <h2 style={{ margin: 0, color: '#047857', fontSize: '20px' }}>{doanhThuPOS.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('ONLINE_ALL')} style={{ backgroundColor: '#eff6ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #3b82f6', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold' }}>🌐 Doanh Thu Online</p>
                                            <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '20px' }}>{doanhThuOnline.toLocaleString()} VNĐ</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('ChoXuLy')} style={{ backgroundColor: '#fffbeb', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #d97706', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#b45309', fontSize: '12px', fontWeight: 'bold' }}>⏳ Online Chờ Xử Lý</p>
                                            <h2 style={{ margin: 0, color: '#b45309', fontSize: '20px' }}>{totalChoXuLy} đơn</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('DangGiao')} style={{ backgroundColor: '#fdf2f8', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #ec4899', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#be185d', fontSize: '12px', fontWeight: 'bold' }}>🚚 Online Đang Giao</p>
                                            <h2 style={{ margin: 0, color: '#be185d', fontSize: '20px' }}>{totalDangGiao} đơn</h2>
                                        </div>
                                        <div onClick={() => setSelectedStatusTitle('ALL_ORDERS')} style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #64748b', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                            <p style={{ margin: '0 0 4px 0', color: '#475569', fontSize: '12px', fontWeight: 'bold' }}>📋 Tổng Đơn (Trong Kỳ)</p>
                                            <h2 style={{ margin: 0, color: '#475569', fontSize: '20px' }}>{totalDonHang} đơn</h2>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '35px', backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '8px', border: '1px solid #e9ecef' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                                        <h4 style={{ color: '#1e3c72', margin: 0 }}>
                                            📊 Biểu Đồ Doanh Thu Chi Tiết ({chartMode === 'days' ? 'Theo Ngày Trong Tuần' : chartMode === 'weeks' ? 'Theo Tuần Trong Tháng' : 'Theo Tháng Trong Năm'})
                                        </h4>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                            {chartMode === 'days' && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Chọn tuần:</label>
                                                    <select
                                                        value={selectedWeekStart}
                                                        onChange={e => setSelectedWeekStart(e.target.value)}
                                                        style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '12px', fontWeight: '600', backgroundColor: 'white' }}
                                                    >
                                                        {(() => {
                                                            const options = [];
                                                            const baseDate = new Date();
                                                            const dayOfWeek = baseDate.getDay();
                                                            const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                                                            const currentMonday = new Date(baseDate);
                                                            currentMonday.setDate(baseDate.getDate() + distanceToMonday);

                                                            for (let i = -8; i <= 4; i++) {
                                                                const m = new Date(currentMonday);
                                                                m.setDate(currentMonday.getDate() + (i * 7));
                                                                const s = new Date(m);
                                                                s.setDate(m.getDate() + 6);
                                                                const valueStr = m.toISOString().split('T')[0];
                                                                const labelStr = `Tuần: ${m.getDate()}/${m.getMonth() + 1} - ${s.getDate()}/${s.getMonth() + 1}/${s.getFullYear()}`;
                                                                options.push(
                                                                    <option key={valueStr} value={valueStr}>
                                                                        {labelStr} {i === 0 ? '(Hiện tại)' : ''}
                                                                    </option>
                                                                );
                                                            }
                                                            return options;
                                                        })()}
                                                    </select>
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                                                {[
                                                    { key: 'ALL', label: 'Tất cả' },
                                                    { key: 'POS', label: 'POS' },
                                                    { key: 'ONLINE', label: 'Online' }
                                                ].map(ch => (
                                                    <button
                                                        key={ch.key}
                                                        type="button"
                                                        onClick={() => setChartChannelFilter(ch.key)}
                                                        style={{
                                                            padding: '5px 10px',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: 'bold',
                                                            backgroundColor: chartChannelFilter === ch.key ? '#0f766e' : 'transparent',
                                                            color: chartChannelFilter === ch.key ? 'white' : '#555'
                                                        }}
                                                    >
                                                        {ch.label}
                                                    </button>
                                                ))}
                                            </div>

                                            <div style={{ display: 'flex', gap: '5px', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                                                <button onClick={() => setChartMode('days')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'days' ? '#1e3c72' : 'transparent', color: chartMode === 'days' ? 'white' : '#555' }}>Ngày</button>
                                                <button onClick={() => setChartMode('weeks')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'weeks' ? '#1e3c72' : 'transparent', color: chartMode === 'weeks' ? 'white' : '#555' }}>Tuần</button>
                                                <button onClick={() => setChartMode('months')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'months' ? '#1e3c72' : 'transparent', color: chartMode === 'months' ? 'white' : '#555' }}>Tháng</button>
                                            </div>
                                        </div>
                                    </div>

                                    {(() => {
                                        let groupedData = [];
                                        const now = new Date();
                                        if (chartMode === 'days') {
                                            let monday;
                                            if (selectedWeekStart) {
                                                monday = new Date(selectedWeekStart);
                                            } else {
                                                const currentDayOfWeek = now.getDay();
                                                const distanceToMonday = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
                                                monday = new Date(now);
                                                monday.setDate(now.getDate() + distanceToMonday);
                                            }
                                            monday.setHours(0, 0, 0, 0);
                                            const daysOfWeek = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
                                            groupedData = daysOfWeek.map((dayName, index) => {
                                                const d = new Date(monday);
                                                d.setDate(monday.getDate() + index);
                                                const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                                                const formattedDate = `${d.getDate()}/${d.getMonth() + 1}`;
                                                const ordersOnThisDay = completedOrdersInPeriod.filter(o => (o.ngayDatHang || o.NgayDatHang || '').startsWith(dateStr));
                                                const posRev = ordersOnThisDay.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                const onlineRev = ordersOnThisDay.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                return { label: dayName, subLabel: formattedDate, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `${dayName} (${formattedDate})\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                            });
                                        } else if (chartMode === 'weeks') {
                                            const labels = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
                                            groupedData = labels.map((tuan, index) => {
                                                const startDay = index * 7 + 1;
                                                const endDay = (index + 1) * 7;
                                                const ordersInGroup = completedOrdersInPeriod.filter(o => {
                                                    const d = new Date(o.ngayDatHang || o.NgayDatHang);
                                                    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && d.getDate() >= startDay && d.getDate() <= endDay;
                                                });
                                                const posRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                const onlineRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                return { label: tuan, subLabel: `Tháng ${now.getMonth() + 1}`, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `${tuan}\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                            });
                                        } else if (chartMode === 'months') {
                                            const labels = ['T.1', 'T.2', 'T.3', 'T.4', 'T.5', 'T.6', 'T.7', 'T.8', 'T.9', 'T.10', 'T.11', 'T.12'];
                                            groupedData = labels.map((thang, index) => {
                                                const ordersInGroup = completedOrdersInPeriod.filter(o => new Date(o.ngayDatHang || o.NgayDatHang).getMonth() === index && new Date(o.ngayDatHang || o.NgayDatHang).getFullYear() === now.getFullYear());
                                                const posRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                const onlineRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                                return { label: thang, subLabel: `${now.getFullYear()}`, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `Tháng ${index + 1}\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                            });
                                        }

                                        const getChannelValue = (d) => {
                                            if (chartChannelFilter === 'POS') return d.pos;
                                            if (chartChannelFilter === 'ONLINE') return d.online;
                                            return d.total;
                                        };

                                        const maxVal = Math.max(
                                            ...groupedData.map(d => {
                                                if (chartChannelFilter === 'POS') return d.pos;
                                                if (chartChannelFilter === 'ONLINE') return d.online;
                                                return d.total;
                                            }),
                                            50000
                                        );

                                        return (
                                            <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '22px 16px 12px', border: '1px solid #e2e8f0' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '220px', paddingBottom: '10px', borderBottom: '1.5px solid #e2e8f0', overflowX: 'auto', gap: '12px' }}>
                                                    {groupedData.map((item, idx) => {
                                                        const val = getChannelValue(item);
                                                        const prevNonZeroVal = [...groupedData]
                                                            .slice(0, idx)
                                                            .reverse()
                                                            .map(d => getChannelValue(d))
                                                            .find(v => v > 0) || 0;
                                                        const showTrend = val > 0 && prevNonZeroVal > 0 && val !== prevNonZeroVal;
                                                        const isUp = val > prevNonZeroVal;
                                                        const pct = prevNonZeroVal > 0 ? Math.round(((val - prevNonZeroVal) / prevNonZeroVal) * 100) : 0;
                                                        const deltaText = prevNonZeroVal > 0 && val > 0
                                                            ? `\n- So với mốc trước: ${val - prevNonZeroVal >= 0 ? '+' : ''}${(val - prevNonZeroVal).toLocaleString()} đ`
                                                            : '';

                                                        const hPos = Math.min((item.pos / maxVal) * 120, 120);
                                                        const hOnline = Math.min((item.online / maxVal) * 120, 120);

                                                        return (
                                                            <div key={item.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', flex: 1, minWidth: '64px' }}>
                                                                {val > 0 && (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '5px', whiteSpace: 'nowrap' }}>
                                                                        <span style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b' }}>
                                                                            {formatShortMoney(val)}
                                                                        </span>
                                                                        {showTrend && (
                                                                            <span style={{
                                                                                fontSize: '10px',
                                                                                fontWeight: '700',
                                                                                color: isUp ? '#16a34a' : '#dc2626'
                                                                            }}>
                                                                                {isUp ? `▲+${pct}%` : `▼${pct}%`}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                <div style={{ display: 'flex', gap: '5px', alignItems: 'flex-end', height: '130px' }}>
                                                                    {(chartChannelFilter === 'ALL' || chartChannelFilter === 'POS') && (
                                                                        <div
                                                                            style={{
                                                                                width: chartChannelFilter === 'POS' ? '24px' : (chartMode === 'months' ? '12px' : '16px'),
                                                                                height: `${hPos}px`,
                                                                                backgroundColor: '#10b981',
                                                                                borderRadius: '6px 6px 0 0',
                                                                                transition: 'height 0.2s ease'
                                                                            }}
                                                                            title={`[POS] ${item.tooltip}${deltaText}`}
                                                                        />
                                                                    )}
                                                                    {(chartChannelFilter === 'ALL' || chartChannelFilter === 'ONLINE') && (
                                                                        <div
                                                                            style={{
                                                                                width: chartChannelFilter === 'ONLINE' ? '24px' : (chartMode === 'months' ? '12px' : '16px'),
                                                                                height: `${hOnline}px`,
                                                                                backgroundColor: '#3b82f6',
                                                                                borderRadius: '6px 6px 0 0',
                                                                                transition: 'height 0.2s ease'
                                                                            }}
                                                                            title={`[Online] ${item.tooltip}${deltaText}`}
                                                                        />
                                                                    )}
                                                                </div>

                                                                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                                                                    <div style={{ fontSize: '12px', fontWeight: '700', color: '#1e3c72' }}>{item.label}</div>
                                                                    <div style={{ fontSize: '10px', color: '#64748b' }}>{item.subLabel}</div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', padding: '12px 0 4px', fontSize: '12px', color: '#475569', flexWrap: 'wrap' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <span style={{ width: '12px', height: '12px', backgroundColor: '#10b981', display: 'inline-block', borderRadius: '3px' }} /> POS (Tại quầy)
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <span style={{ width: '12px', height: '12px', backgroundColor: '#3b82f6', display: 'inline-block', borderRadius: '3px' }} /> Online
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: '600' }}>▲ Tăng so với mốc trước</span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#dc2626', fontWeight: '600' }}>▼ Giảm so với mốc trước</span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}

                        {thongKeSubTab === 'sach' && (
                            <div>
                                <h4 style={{ color: '#1e3c72', marginBottom: '20px' }}>📚 Báo Cáo Tổng Quan Sách & Kho Hàng</h4>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px', marginBottom: '30px' }}>
                                    <div style={{ backgroundColor: '#fff7ed', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #f97316', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                        <p style={{ margin: '0 0 4px 0', color: '#c2410c', fontSize: '12px', fontWeight: 'bold' }}>📖 TỔNG SỐ ĐẦU SÁCH</p>
                                        <h2 style={{ margin: 0, color: '#c2410c', fontSize: '20px' }}>{sachList.length} đầu sách</h2>
                                    </div>
                                    <div style={{ backgroundColor: '#fef2f2', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #ef4444', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                        <p style={{ margin: '0 0 4px 0', color: '#b91c1c', fontSize: '12px', fontWeight: 'bold' }}>📦 TỔNG SÁCH TỒN KHO</p>
                                        <h2 style={{ margin: 0, color: '#b91c1c', fontSize: '20px' }}>{sachList.reduce((sum, s) => sum + (s.soLuongTon || s.SoLuongTon || 0), 0).toLocaleString()} cuốn</h2>
                                    </div>
                                    <div style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #22c55e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                        <p style={{ margin: '0 0 4px 0', color: '#15803d', fontSize: '12px', fontWeight: 'bold' }}>🔥 TỔNG SÁCH ĐÃ BÁN</p>
                                        <h2 style={{ margin: 0, color: '#15803d', fontSize: '20px' }}>{orderList.reduce((sum, o) => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh' ? sum + (o.chiTietDonHangs || o.ChiTietDonHangs || []).reduce((s, i) => s + (i.soLuong || i.SoLuong || 0), 0) : sum, 0).toLocaleString()} cuốn</h2>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '35px', backgroundColor: '#f8fafc', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                                        <h4 style={{ margin: 0, color: '#1e3c72' }}>🎯 Lọc & Xếp Hạng Sách</h4>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                                            <select
                                                value={sachTimeFilter}
                                                onChange={e => setSachTimeFilter(e.target.value)}
                                                style={{
                                                    padding: '7px 11px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #cbd5e1',
                                                    cursor: 'pointer',
                                                    fontSize: '12px',
                                                    fontWeight: 'bold',
                                                    backgroundColor: 'white',
                                                    color: '#1e3c72'
                                                }}
                                            >
                                                <option value="all">📅 Tất cả</option>
                                                <option value="week">📆 Tuần này</option>
                                                <option value="month">🗓️ Tháng này</option>
                                                <option value="year">📈 Năm này</option>
                                            </select>

                                            {[
                                                { key: 'banchay', label: '🔥 Bán chạy (cao → thấp)' },
                                                { key: 'thapcao', label: '📉 Bán không chạy (thấp → cao)' },
                                                { key: 'doanhthucaonhat', label: '💰 Doanh thu cao nhất (cao → thấp)' }
                                            ].map(btn => {
                                                const active = sachFilterMode === btn.key;
                                                return (
                                                    <button
                                                        key={btn.key}
                                                        type="button"
                                                        onClick={() => setSachFilterMode(btn.key)}
                                                        style={{
                                                            padding: '7px 13px',
                                                            borderRadius: '6px',
                                                            border: active ? '1px solid #1e3c72' : '1px solid #cbd5e1',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: 'bold',
                                                            backgroundColor: active ? '#1e3c72' : 'white',
                                                            color: active ? 'white' : '#334155'
                                                        }}
                                                    >
                                                        {btn.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'white' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #dee2e6' }}>
                                                    <th style={{ padding: '10px' }}>Mã Sách</th>
                                                    <th style={{ padding: '10px' }}>Tên Sách</th>
                                                    <th style={{ padding: '10px' }}>Thể Loại</th>
                                                    <th style={{ padding: '10px', textAlign: 'center' }}>Đã Bán</th>
                                                    <th style={{ padding: '10px', textAlign: 'right' }}>Doanh Thu</th>
                                                    <th style={{ padding: '10px', textAlign: 'center' }}>Tồn Kho</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredBooksByMode.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6" style={{ textAlign: 'center', padding: '18px', color: '#666', fontStyle: 'italic' }}>
                                                            Không có sách nào phù hợp với bộ lọc này.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredBooksByMode.map(b => (
                                                        <tr key={b.maSach} style={{ borderBottom: '1px solid #eee' }}>
                                                            <td style={{ padding: '10px' }}><b>#{b.maSach}</b></td>
                                                            <td style={{ padding: '10px', fontWeight: '600' }}>{b.tieuDe}</td>
                                                            <td style={{ padding: '10px', color: '#666' }}>{b.tenTheLoai}</td>
                                                            <td style={{ padding: '10px', textAlign: 'center' }}>
                                                                <span style={{ backgroundColor: b.tongSoLuongBan > 0 ? '#fef3c7' : '#f1f5f9', color: b.tongSoLuongBan > 0 ? '#b45309' : '#475569', padding: '3px 10px', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px' }}>
                                                                    {b.tongSoLuongBan} cuốn
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#0f766e' }}>
                                                                {b.doanhThu.toLocaleString()} VNĐ
                                                            </td>
                                                            <td style={{ padding: '10px', textAlign: 'center' }}>{b.soLuongTon}</td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ color: '#333', marginBottom: '15px' }}>👀 Top Sách Được Xem Nhiều Nhất</h4>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                                    <th style={{ padding: '10px' }}>Mã Sách</th>
                                                    <th style={{ padding: '10px' }}>Tên Sách</th>
                                                    <th style={{ padding: '10px' }}>Thể Loại</th>
                                                    <th style={{ padding: '10px', textAlign: 'center' }}>Lượt Xem</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {sachList.length === 0 ? (
                                                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#666', fontStyle: 'italic' }}>Chưa có dữ liệu sách.</td></tr>
                                                ) : (
                                                    [...sachList]
                                                        .sort((a, b) => (b.soLuotXem || b.SoLuotXem || 0) - (a.soLuotXem || a.SoLuotXem || 0))
                                                        .slice(0, 5)
                                                        .map(s => (
                                                            <tr key={s.maSach || s.MaSach} style={{ borderBottom: '1px solid #eee' }}>
                                                                <td style={{ padding: '10px' }}><b>#{s.maSach || s.MaSach}</b></td>
                                                                <td style={{ padding: '10px', fontWeight: '600' }}>{s.tieuDe || s.TieuDe}</td>
                                                                <td style={{ padding: '10px', color: '#666' }}>{s.tenTheLoai || s.TenTheLoai || 'Chưa phân loại'}</td>
                                                                <td style={{ padding: '10px', textAlign: 'center' }}><span style={{ backgroundColor: '#eef2ff', color: '#1e3c72', padding: '3px 10px', borderRadius: '4px', fontWeight: 'bold' }}>{s.soLuotXem || s.SoLuotXem || 0} lượt</span></td>
                                                            </tr>
                                                        ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Modal Sửa Thông Tin Tài Khoản Admin / Nhân Viên */}
            {editingUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: 'white', padding: '26px', borderRadius: '10px', width: '460px', maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 16px 0', color: '#1e3c72' }}>
                            ✏️ Sửa Thông Tin Tài Khoản #{editingUser.maNguoiDung || editingUser.MaNguoiDung}
                        </h3>
                        <form onSubmit={handleUpdateUser} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Họ tên:</label>
                                <input type="text" value={editHoTen} onChange={e => setEditHoTen(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Email:</label>
                                <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Vai trò:</label>
                                <select value={editVaiTro} onChange={e => setEditVaiTro(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}>
                                    <option value="NhanVien">NhanVien (Nhân viên)</option>
                                    <option value="QuanLy">QuanLy (Quản lý)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Số điện thoại:</label>
                                <input type="text" value={editSoDienThoai} onChange={e => setEditSoDienThoai(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Địa chỉ:</label>
                                <input type="text" value={editDiaChi} onChange={e => setEditDiaChi(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Mật khẩu mới (để trống nếu giữ nguyên):</label>
                                <input type="password" value={editMatKhauMoi} onChange={e => setEditMatKhauMoi(e.target.value)} placeholder="••••••••" style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button type="submit" disabled={savingUserEdit} style={{ flex: 1, backgroundColor: savingUserEdit ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                    {savingUserEdit ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                                </button>
                                <button type="button" onClick={() => setEditingUser(null)} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tạo Tài Khoản Mới */}
            {showCreateUserModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: 'white', padding: '28px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 18px 0', color: '#1e3c72' }}>
                            {createUserMode === 'customers' ? '➕ Tạo Tài Khoản Khách Hàng Mới' : '➕ Tạo Tài Khoản Admin / Nhân Viên'}
                        </h3>
                        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Vai trò:</label>
                                {createUserMode === 'customers' ? (
                                    <input
                                        type="text"
                                        value="KhachHang (Khách hàng)"
                                        disabled
                                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9', fontWeight: 'bold' }}
                                    />
                                ) : (
                                    <select
                                        value={newVaiTro}
                                        onChange={e => setNewVaiTro(e.target.value)}
                                        style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}
                                    >
                                        <option value="NhanVien">NhanVien (Nhân viên)</option>
                                        <option value="QuanLy">QuanLy (Quản lý)</option>
                                    </select>
                                )}
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Họ tên:</label>
                                <input type="text" value={newHoTen} onChange={e => setNewHoTen(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Email:</label>
                                <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Mật khẩu:</label>
                                <input type="password" value={newMatKhau} onChange={e => setNewMatKhau(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Số điện thoại:</label>
                                <input type="text" value={newSoDienThoai} onChange={e => setNewSoDienThoai(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Địa chỉ:</label>
                                <input type="text" value={newDiaChi} onChange={e => setNewDiaChi(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                <button type="submit" style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Tài Khoản</button>
                                <button type="button" onClick={() => setShowCreateUserModal(false)} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Xem Chi Tiết Sách & Đánh Giá */}
            {selectedBookDetail && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', width: '700px', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                            <h3 style={{ margin: 0, color: '#1e3c72' }}>📖 Quản Lý Đánh Giá Sách</h3>
                            <button onClick={() => setSelectedBookDetail(null)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>✕ Đóng</button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', backgroundColor: '#f8f9fa', padding: '12px 15px', borderRadius: '8px' }}>
                            <img
                                src={selectedBookDetail.anhBia?.startsWith('http') ? selectedBookDetail.anhBia : `/${selectedBookDetail.anhBia}`}
                                alt=""
                                style={{ width: '50px', height: '70px', objectFit: 'cover', borderRadius: '4px' }}
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <div>
                                <h4 style={{ margin: '0 0 4px 0', color: '#333', fontSize: '15px' }}>{selectedBookDetail.tieuDe || selectedBookDetail.TieuDe}</h4>
                                <span style={{ fontSize: '12px', color: '#666' }}>ID Sách: #{selectedBookDetail.maSach || selectedBookDetail.MaSach} | Lượt xem: {selectedBookDetail.soLuotXem || 0}</span>
                            </div>
                        </div>

                        <h4 style={{ color: '#1e3c72', borderBottom: '1px solid #ddd', paddingBottom: '8px', marginBottom: '15px' }}>⭐ Đánh Giá Từ Khách Hàng ({bookReviews.length})</h4>

                        {bookReviews.length === 0 ? (
                            <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>Chưa có đánh giá nào cho cuốn sách này.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {bookReviews.map(rev => (
                                    <div key={rev.maDanhGia} style={{ padding: '12px', backgroundColor: '#fff', borderRadius: '6px', border: '1px solid #eee', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <b>{rev.hoTenNguoiDung}</b>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{ fontSize: '12px', color: '#888' }}>{new Date(rev.ngayTao).toLocaleDateString()}</span>
                                                <button
                                                    onClick={async () => {
                                                        if (!window.confirm("Xóa đánh giá này?")) return;
                                                        const { ok } = await sachApi.deleteDanhGia(rev.maDanhGia);
                                                        if (ok) {
                                                            alert('Đã xóa đánh giá!');
                                                            handleOpenBookDetail(selectedBookDetail);
                                                            fetchTatCaDanhGia();
                                                        }
                                                    }}
                                                    style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                                >
                                                    Xóa
                                                </button>
                                            </div>
                                        </div>
                                        <div style={{ color: '#f59e0b', fontSize: '13px', marginBottom: '4px' }}>{'⭐'.repeat(rev.soSao)}</div>
                                        <p style={{ margin: 0, fontSize: '13px', color: '#444' }}>{rev.noiDungBinhLuan}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal Popup Chi Tiết Đơn Hàng */}
            <DonHangPopupModal
                selectedStatusTitle={selectedStatusTitle}
                onClose={() => setSelectedStatusTitle(null)}
                orders={getPopupOrders()}
                userList={userList}
            />

            {/* Modal Thêm / Sửa Sách */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', width: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 20px 0', color: '#1e3c72' }}>{isEditing ? '✏️ Cập Nhật Sách & Giá Khuyến Mãi' : '➕ Thêm Sách Mới'}</h3>
                        <form onSubmit={handleSaveBook} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Tiêu đề sách:</label>
                                <input type="text" value={tieuDe} onChange={e => setTieuDe(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '5px' }}>Thể loại (Có thể chọn nhiều):</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', maxHeight: '120px', overflowY: 'auto', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fafafa' }}>
                                    {theLoaiList.map(tl => {
                                        const maTL = tl.maTheLoai || tl.MaTheLoai;
                                        const tenTL = tl.tenTheLoai || tl.TenTheLoai;
                                        const isChecked = selectedMaTheLoais.includes(maTL);
                                        return (
                                            <label key={maTL} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => handleCheckboxTheLoaiChange(maTL)}
                                                />
                                                {tenTL}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '5px' }}>Tác giả (Có thể chọn nhiều):</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', maxHeight: '120px', overflowY: 'auto', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fafafa' }}>
                                    {tacGiaList.map(tg => {
                                        const maTG = tg.maTacGia || tg.MaTacGia;
                                        const tenTG = tg.tenTacGia || tg.TenTacGia;
                                        const isChecked = selectedMaTacGias.includes(maTG);
                                        return (
                                            <label key={maTG} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => handleCheckboxTacGiaChange(maTG)}
                                                />
                                                {tenTG}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div>
                                    <label style={{ fontSize: '13px', fontWeight: '600' }}>Giá gốc (VNĐ):</label>
                                    <input type="number" value={giaBan} onChange={e => setGiaBan(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', fontWeight: '600', color: '#e63946' }}>⚡ Giá KM (VNĐ):</label>
                                    <input type="number" placeholder="Để trống nếu ko giảm" value={giaKhuyenMai} onChange={e => setGiaKhuyenMai(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #e63946', backgroundColor: '#fff5f5' }} />
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Số lượng tồn kho:</label>
                                <input type="number" value={soLuongTon} onChange={e => setSoLuongTon(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Link ảnh bìa:</label>
                                <input type="text" placeholder="https://..." value={anhBia} onChange={e => setAnhBia(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Mô tả sách:</label>
                                <textarea rows="3" value={moTa} onChange={e => setMoTa(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>{isEditing ? 'Cập Nhật' : 'Lưu Sách'}</button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;