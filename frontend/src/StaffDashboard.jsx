import { useState, useEffect } from 'react';

function StaffDashboard({ user, onLogout }) {
    const [activeTab, setActiveTab] = useState('pos'); // 'pos' hoặc 'donhang'
    const [orderSubTab, setOrderSubTab] = useState('online_all'); // 'pos', 'online_all', 'ChoXuLy', 'DangGiao', 'HoanThanh', 'DaHuy'

    // Bộ lọc Ngày / Tháng / Năm cho danh sách đơn hàng chi tiết (mặc định trống = toàn bộ ngày)
    const [filterDay, setFilterDay] = useState('');
    const [filterMonth, setFilterMonth] = useState('');
    const [filterYear, setFilterYear] = useState('');

    // State cho POS
    const [sachList, setSachList] = useState([]);
    const [posCart, setPosCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('TIEN_MAT');
    const [loading, setLoading] = useState(false);
    const [lastOrderId, setLastOrderId] = useState(null);

    // Khách hàng thành viên tại quầy POS, mốc hạng & khuyến mãi
    const [customerList, setCustomerList] = useState([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [customerCodeInput, setCustomerCodeInput] = useState('');
    const [memberConfig, setMemberConfig] = useState(null);
    const [activePromos, setActivePromos] = useState([]);
    const [allPromos, setAllPromos] = useState([]);

    // Thông báo chương trình từ Admin cho nhân viên nắm toàn bộ (Vàng, Bạc, Đồng, Tất cả)
    const [staffNotiList, setStaffNotiList] = useState([]);
    const [showStaffNotiModal, setShowStaffNotiModal] = useState(false);
    const [staffNotiRankFilter, setStaffNotiRankFilter] = useState('ALL'); // 'ALL' | 'TatCa' | 'Vang' | 'Bac' | 'Dong'
    const [staffNotiStatusFilter, setStaffNotiStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'EXPIRED_OR_STOPPED'
    const [selectedStaffNotiDetail, setSelectedStaffNotiDetail] = useState(null);

    // Modal xem danh sách đơn khi click vào 4 thẻ tổng kết trong ngày
    const [selectedTodaySummaryType, setSelectedTodaySummaryType] = useState(null); // 'ALL_TODAY' | 'POS_TODAY' | 'ONLINE_TODAY' | 'COMPLETED_TODAY'

    // State tính tiền thừa cho POS
    const [tienKhachDua, setTienKhachDua] = useState('');

    // State cho Quản lý Đơn hàng
    const [allOrders, setAllOrders] = useState([]);

    useEffect(() => {
        fetchSach();
        fetchOrders();
        fetchCustomers();
        fetchMemberConfig();
        fetchActivePromos();
        fetchAllPromos();
        fetchStaffNotifications();
    }, []);

    const fetchSach = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/Sach/chi-tiet');
            const data = await res.json();
            setSachList(data);
        } catch (err) {
            console.error("Lỗi tải danh sách sách:", err);
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/DonHang/tat-ca');
            const data = await res.json();
            setAllOrders(data);
        } catch (err) {
            console.error("Lỗi tải danh sách đơn hàng:", err);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/NguoiDung');
            if (res.ok) {
                const data = await res.json();
                const khach = (Array.isArray(data) ? data : []).filter(
                    u => (u.vaiTro || u.VaiTro) === 'KhachHang'
                );
                setCustomerList(khach);
            }
        } catch (err) {
            console.error("Lỗi tải danh sách khách hàng:", err);
        }
    };

    const fetchMemberConfig = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/CauHinhThanhVien');
            if (res.ok) {
                const data = await res.json();
                setMemberConfig(data);
            }
        } catch (err) {
            console.error("Lỗi tải cấu hình mốc thành viên:", err);
        }
    };

    const fetchActivePromos = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/KhuyenMai/dang-hoat-dong');
            if (res.ok) {
                const data = await res.json();
                setActivePromos(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Lỗi tải chương trình khuyến mãi đang hoạt động:", err);
        }
    };

    const fetchAllPromos = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/KhuyenMai');
            if (res.ok) {
                const data = await res.json();
                setAllPromos(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Lỗi tải danh sách khuyến mãi:", err);
        }
    };

    const fetchStaffNotifications = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/ThongBao');
            if (res.ok) {
                const data = await res.json();
                setStaffNotiList(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Lỗi tải thông báo chương trình cho nhân viên:", err);
        }
    };

    const getOrderCustomerName = (order) => {
        const userNav = order.maNguoiDungNavigation || order.MaNguoiDungNavigation;
        const navName = userNav ? (userNav.hoTen || userNav.HoTen) : null;
        if (navName) return navName;

        const custId = order.maNguoiDung ?? order.MaNguoiDung ?? order.manguoidung;
        if (custId) {
            const found = customerList.find(
                c => Number(c.maNguoiDung ?? c.MaNguoiDung) === Number(custId)
            );
            if (found) return found.hoTen || found.HoTen || `Khách hàng #${custId}`;
            return `Khách hàng #${custId}`;
        }

        return order.tenNguoiDung || order.TenNguoiDung || 'Khách vãng lai';
    };

    const matchesDateFilter = (order) => {
        if (!filterDay && !filterMonth && !filterYear) return true;
        const rawDate = order.ngayDatHang || order.NgayDatHang || '';
        const d = new Date(rawDate);
        if (isNaN(d.getTime())) return false;

        if (filterDay && d.getDate() !== Number(filterDay)) return false;
        if (filterMonth && (d.getMonth() + 1) !== Number(filterMonth)) return false;
        if (filterYear && d.getFullYear() !== Number(filterYear)) return false;
        return true;
    };

    const yearOptions = Array.from(
        new Set(
            allOrders
                .map(o => new Date(o.ngayDatHang || o.NgayDatHang))
                .filter(d => !isNaN(d.getTime()))
                .map(d => d.getFullYear())
                .concat([new Date().getFullYear()])
        )
    ).sort((a, b) => b - a);

    const isPromoCurrentlyActive = (promo) => {
        if (!promo) return true;
        const now = new Date();
        const enabled = (promo.dangHoatDong ?? promo.DangHoatDong ?? true) !== false;
        const startRaw = promo.ngayBatDau || promo.NgayBatDau;
        const endRaw = promo.ngayKetThuc || promo.NgayKetThuc;
        const start = startRaw ? new Date(startRaw) : null;
        const end = endRaw ? new Date(endRaw) : null;
        const inTime = (!start || start <= now) && (!end || end >= now);
        return enabled && inTime;
    };

    const formatAudienceLabel = (hang) => {
        switch (hang) {
            case 'Vang': return '🥇 Hạng Vàng';
            case 'Bac': return '🥈 Hạng Bạc';
            case 'Dong': return '🥉 Hạng Đồng';
            case 'TatCa':
            default:
                return '🌐 Tất cả khách hàng';
        }
    };

    const getPromoBookIds = (promo) => {
        const dsMaStr = promo?.danhSachMaSach || promo?.DanhSachMaSach || '';
        return dsMaStr
            .split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n));
    };

    const getStaffNotiDetail = (tb) => {
        const loai = tb.loaiThongBao || tb.LoaiThongBao || '';
        const title = (tb.tieuDe || tb.TieuDe || '').replace(/^(🔥|🎁|📚)\s*/u, '').trim();
        const content = tb.noiDung || tb.NoiDung || '';
        const ngayTao = tb.ngayTao || tb.NgayTao;
        const hang = tb.hangApDung || tb.HangApDung || 'TatCa';

        const matchedPromo = allPromos.find(p => {
            const pTitle = (p.tieuDe || p.TieuDe || '').trim();
            return pTitle && title.toLowerCase().includes(pTitle.toLowerCase());
        });

        let tenSachApDung = [];
        if (matchedPromo) {
            const ids = getPromoBookIds(matchedPromo);

            if (ids.length > 0) {
                tenSachApDung = sachList
                    .filter(s => ids.includes(s.maSach || s.MaSach))
                    .map(s => s.tieuDe || s.TieuDe);
            }
        } else if (loai === 'SachMoi') {
            const matchQuote = content.match(/"([^"]+)"/);
            if (matchQuote && matchQuote[1]) {
                tenSachApDung = [matchQuote[1]];
            }
        }

        const loaiKm = matchedPromo?.loaiKhuyenMai || matchedPromo?.LoaiKhuyenMai;
        const phanTram = matchedPromo?.phanTramGiam ?? matchedPromo?.PhanTramGiam;
        const soMua = matchedPromo?.soLuongMua ?? matchedPromo?.SoLuongMua;
        const soTang = matchedPromo?.soLuongTang ?? matchedPromo?.SoLuongTang;
        const maSachTang = Number(matchedPromo?.maSachTang ?? matchedPromo?.MaSachTang ?? 0);
        const tenSachTang = maSachTang
            ? (sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)?.tieuDe
                || sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)?.TieuDe
                || `Sách #${maSachTang}`)
            : null;
        const tuNgay = matchedPromo?.ngayBatDau || matchedPromo?.NgayBatDau;
        const denNgay = matchedPromo?.ngayKetThuc || matchedPromo?.NgayKetThuc;

        let hinhThucUuDai = 'Thông báo cửa hàng';
        if (loai === 'SachMoi') {
            hinhThucUuDai = 'Sách mới lên kệ';
        } else if (loaiKm === 'MuaXTangY') {
            hinhThucUuDai = `Mua ${soMua} - Tặng ${soTang}`;
        } else if (phanTram) {
            hinhThucUuDai = `Giảm ${phanTram}%`;
        }

        const isActive = matchedPromo ? isPromoCurrentlyActive(matchedPromo) : true;

        return {
            tieuDeGoc: tb.tieuDe || tb.TieuDe || 'Thông báo',
            tenChuongTrinh: matchedPromo ? (matchedPromo.tieuDe || matchedPromo.TieuDe) : title,
            hinhThucUuDai,
            isMuaXTangY: loaiKm === 'MuaXTangY',
            tenSachTang,
            noiDung: content,
            tenSachApDung,
            hang,
            hangApDungText: formatAudienceLabel(hang),
            thoiGianText: tuNgay && denNgay
                ? `${new Date(tuNgay).toLocaleDateString('vi-VN')} - ${new Date(denNgay).toLocaleDateString('vi-VN')}`
                : (ngayTao ? `Đăng ngày ${new Date(ngayTao).toLocaleString('vi-VN')}` : 'Đang áp dụng'),
            isActive,
            statusLabel: isActive ? '🟢 Đang áp dụng' : '⏹️ Đã dừng / Hết hạn'
        };
    };

    const getCustomerCompletedSpent = (customerId) => {
        if (!customerId) return 0;
        return allOrders
            .filter(o =>
                Number(o.maNguoiDung ?? o.MaNguoiDung) === Number(customerId) &&
                (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh'
            )
            .reduce((sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? 0), 0);
    };

    const resolveCustomerRank = (customer) => {
        if (!customer) return 'ChuaCoHang';
        const cid = customer.maNguoiDung ?? customer.MaNguoiDung;
        const spent = getCustomerCompletedSpent(cid);
        const b = Number(memberConfig?.mocBac ?? memberConfig?.MocBac ?? 0);
        const v = Number(memberConfig?.mocVang ?? memberConfig?.MocVang ?? 0);

        if (v > 0 && spent >= v) return 'Vang';
        if (b > 0 && spent >= b) return 'Bac';
        return 'Dong';
    };

    const formatRankLabel = (rank) => {
        switch (rank) {
            case 'Vang': return '🥇 Hạng Vàng';
            case 'Bac': return '🥈 Hạng Bạc';
            case 'Dong': return '🥉 Hạng Đồng';
            default: return 'Chưa có hạng';
        }
    };

    const handleCustomerCodeChange = (rawVal) => {
        setCustomerCodeInput(rawVal);
        const cleaned = rawVal.replace(/^#/, '').trim().toLowerCase();
        if (!cleaned) {
            setSelectedCustomerId('');
            return;
        }

        const matched = customerList.find(c => {
            const cid = String(c.maNguoiDung ?? c.MaNguoiDung ?? '').toLowerCase();
            const email = String(c.email ?? c.Email ?? '').toLowerCase();
            const phone = String(c.soDienThoai ?? c.SoDienThoai ?? '').toLowerCase();
            return cid === cleaned || email === cleaned || (phone && phone === cleaned);
        });

        if (matched) {
            setSelectedCustomerId(String(matched.maNguoiDung ?? matched.MaNguoiDung));
        } else {
            setSelectedCustomerId('');
        }
    };

    const handleSelectGuestCustomer = () => {
        setSelectedCustomerId('');
        setCustomerCodeInput('');
    };

    const selectedCustomer = customerList.find(
        c => String(c.maNguoiDung || c.MaNguoiDung) === String(selectedCustomerId)
    );
    const customerRank = resolveCustomerRank(selectedCustomer);

    const getRankLevel = (rank) => {
        switch (rank) {
            case 'Dong': return 1;
            case 'Bac': return 2;
            case 'Vang': return 3;
            default: return 0;
        }
    };

    const isRankEligible = (hangApDung) => {
        const target = hangApDung || 'TatCa';
        if (target === 'TatCa' || target === 'ChuaCoHang') return true;
        return getRankLevel(customerRank) >= getRankLevel(target);
    };

    const getActivePrice = (sach) => {
        const giaBan = Number(sach.giaBan ?? sach.GiaBan ?? 0);
        const giaKm = Number(sach.giaKhuyenMai ?? sach.GiaKhuyenMai ?? 0);
        return giaKm > 0 && giaKm < giaBan ? giaKm : giaBan;
    };

    const handleAddToPosCart = (sach) => {
        const stock = sach.soLuongTon || sach.SoLuongTon || 0;
        const id = sach.maSach || sach.MaSach;
        const title = sach.tieuDe || sach.TieuDe;

        if (stock <= 0) {
            alert('Sách này đã hết hàng trong kho!');
            return;
        }

        const activePrice = getActivePrice(sach);
        const existing = posCart.find(item => (item.maSach || item.MaSach) === id);

        if (existing) {
            const currentQty = existing.soLuong || existing.SoLuong || 1;
            if (currentQty >= stock) {
                alert('Số lượng trong giỏ vượt quá tồn kho thực tế!');
                return;
            }
            setPosCart(posCart.map(item => ((item.maSach || item.MaSach) === id ? { ...item, soLuong: currentQty + 1 } : item)));
        } else {
            setPosCart([...posCart, { ...sach, maSach: id, tieuDe: title, giaBan: activePrice, soLuong: 1, soLuongTon: stock }]);
        }
    };

    const handleUpdateQuantity = (maSach, delta) => {
        setPosCart(posCart.map(item => {
            const itemId = item.maSach || item.MaSach;
            if (itemId === maSach) {
                const currentQty = item.soLuong || item.SoLuong || 1;
                const newQty = currentQty + delta;
                if (newQty <= 0) return null;
                if (newQty > item.soLuongTon) {
                    alert('Vượt quá số lượng tồn kho!');
                    return item;
                }
                return { ...item, soLuong: newQty };
            }
            return item;
        }).filter(Boolean));
    };

    // Tiền sách khách thực mua tại quầy (quà tặng 0 VNĐ)
    const totalPosAmount = posCart.reduce((sum, item) => {
        const price = Number(item.giaBan ?? item.GiaBan ?? 0);
        const qty = Number(item.soLuong ?? item.SoLuong ?? 0);
        return sum + (price * qty);
    }, 0);

    // Tự động tính quà tặng khi mua đủ X cuốn sách điều kiện (tặng Y cuốn sách do Admin chọn)
    const posGiftItems = (() => {
        if (!Array.isArray(posCart) || posCart.length === 0 || !Array.isArray(activePromos)) return [];

        const cartBookIds = posCart.map(item => Number(item.maSach ?? item.MaSach));

        const eligibleMuaXTangY = activePromos.filter(p => {
            const loai = p.loaiKhuyenMai || p.LoaiKhuyenMai;
            const mua = Number(p.soLuongMua ?? p.SoLuongMua ?? 0);
            const tang = Number(p.soLuongTang ?? p.SoLuongTang ?? 0);
            const hang = p.hangApDung || p.HangApDung || 'TatCa';
            return loai === 'MuaXTangY' && mua > 0 && tang > 0 && isRankEligible(hang);
        });

        const validPromo = eligibleMuaXTangY.find(p => {
            const ds = getPromoBookIds(p);
            return ds.some(id => cartBookIds.includes(id));
        }) || eligibleMuaXTangY[0];

        if (!validPromo) return [];

        const x = Number(validPromo.soLuongMua ?? validPromo.SoLuongMua ?? 0);
        const y = Number(validPromo.soLuongTang ?? validPromo.SoLuongTang ?? 0);
        const maSachTang = Number(validPromo.maSachTang ?? validPromo.MaSachTang ?? 0);
        const allowedIds = getPromoBookIds(validPromo);

        const eligibleQty = posCart.reduce((sum, item) => {
            const bookId = Number(item.maSach ?? item.MaSach);
            if (allowedIds.length > 0 && !allowedIds.includes(bookId)) return sum;
            return sum + Number(item.soLuong ?? item.SoLuong ?? 0);
        }, 0);

        const sets = Math.floor(eligibleQty / x);
        const giftQty = sets * y;
        if (giftQty <= 0) return [];

        const giftBook = sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)
            || posCart.find(item => {
                const bookId = Number(item.maSach ?? item.MaSach);
                return allowedIds.length === 0 || allowedIds.includes(bookId);
            });

        if (!giftBook) return [];

        const giftBookId = Number(giftBook.maSach ?? giftBook.MaSach);
        const giftTitle = giftBook.tieuDe || giftBook.TieuDe || `Sách #${giftBookId}`;

        return [{
            maSach: giftBookId,
            tieuDe: giftTitle,
            soLuongTang: giftQty,
            tenChuongTrinh: validPromo.tieuDe || validPromo.TieuDe || `Mua ${x} Tặng ${y}`
        }];
    })();

    const numericTienKhachDua = Math.max(0, parseFloat(tienKhachDua) || 0);
    const tienThoiLai = numericTienKhachDua - totalPosAmount;

    const handleCheckoutPos = async () => {
        if (posCart.length === 0) {
            alert('Hóa đơn đang trống, không thể thanh toán!');
            return;
        }

        if (paymentMethod === 'TIEN_MAT' && numericTienKhachDua < totalPosAmount) {
            alert('⚠️ Tiền khách đưa chưa đủ để thanh toán hóa đơn!');
            return;
        }

        const staffId = user?.maNguoiDung || user?.MaNguoiDung || 2;

        const chiTietDonHangs = [
            ...posCart.map(item => ({
                maSach: item.maSach || item.MaSach,
                soLuong: item.soLuong || item.SoLuong,
                giaMua: item.giaBan || item.GiaBan
            })),
            ...posGiftItems.map(g => ({
                maSach: g.maSach,
                soLuong: g.soLuongTang,
                giaMua: 0
            }))
        ];

        const payload = {
            maNguoiDung: selectedCustomerId ? parseInt(selectedCustomerId, 10) : null,
            maNhanVien: staffId,
            tongTien: totalPosAmount,
            phuongThucThanhToan: paymentMethod,
            chiTietDonHangs
        };

        setLoading(true);
        try {
            const res = await fetch('http://127.0.0.1:5019/api/DonHang/tao-don-hang-pos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                const createdId = data.maDonHang || data.MaDonHang || 'OK';
                setLastOrderId(createdId);
                alert(`🎉 Thanh toán POS thành công! Mã đơn hàng: #${createdId}`);

                if (window.confirm("🖨️ Bạn có muốn in hóa đơn cho khách không?")) {
                    window.print();
                }

                setPosCart([]);
                setSelectedCustomerId('');
                setCustomerCodeInput('');
                setTienKhachDua('');
                fetchSach();
                fetchOrders();
                fetchCustomers();
                fetchMemberConfig();
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`⚠️ ${errData.message || 'Thanh toán thất bại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối máy chủ.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (maDonHang, newStatus) => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/DonHang/cap-nhat-trang-thai/${maDonHang}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trangThai: newStatus })
            });

            if (res.ok) {
                alert('Cập nhật trạng thái đơn hàng thành công!');
                fetchOrders();
                fetchCustomers();
            } else {
                alert('Cập nhật thất bại.');
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối máy chủ.');
        }
    };

    const filteredSach = sachList.filter(s => {
        const title = s.tieuDe || s.TieuDe || '';
        return title.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const pendingOrderCount = allOrders.filter(
        o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy'
    ).length;

    const dateFilteredOnlineOrders = allOrders.filter(
        o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE' && matchesDateFilter(o)
    );
    const onlineChoXuLyCount = dateFilteredOnlineOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy').length;
    const onlineDangGiaoCount = dateFilteredOnlineOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DangGiao').length;
    const onlineHoanThanhCount = dateFilteredOnlineOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh').length;
    const onlineDaHuyCount = dateFilteredOnlineOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DaHuy').length;

    const enrichedStaffNoti = staffNotiList.map(tb => ({
        raw: tb,
        detail: getStaffNotiDetail(tb)
    }));

    const activeStaffNotiCount = enrichedStaffNoti.filter(x => x.detail.isActive).length;
    const stoppedStaffNotiCount = enrichedStaffNoti.filter(x => !x.detail.isActive).length;

    const filteredStaffNoti = enrichedStaffNoti.filter(({ detail }) => {
        const matchesRank = staffNotiRankFilter === 'ALL' || detail.hang === staffNotiRankFilter;
        const matchesStatus =
            staffNotiStatusFilter === 'ALL' ||
            (staffNotiStatusFilter === 'ACTIVE' && detail.isActive) ||
            (staffNotiStatusFilter === 'EXPIRED_OR_STOPPED' && !detail.isActive);
        return matchesRank && matchesStatus;
    });

    const isOrderToday = (o) => {
        const dateStr = o.ngayDatHang || o.NgayDatHang || '';
        if (!dateStr) return false;
        const now = new Date();
        const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const todayIso = now.toISOString().split('T')[0];
        if (dateStr.startsWith(todayLocal) || dateStr.startsWith(todayIso)) return true;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return false;
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    };

    const todayAllOrders = allOrders.filter(isOrderToday);
    const todayCompletedOrders = todayAllOrders.filter(
        o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh'
    );
    const todayPosCompletedOrders = todayCompletedOrders.filter(
        o => (o.loaiDonHang || o.LoaiDonHang) === 'POS'
    );
    const todayOnlineCompletedOrders = todayCompletedOrders.filter(
        o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE'
    );

    const todayPosRev = todayPosCompletedOrders.reduce((sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? 0), 0);
    const todayOnlineRev = todayOnlineCompletedOrders.reduce((sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? 0), 0);
    const todayTotalRev = todayPosRev + todayOnlineRev;
    const todayTotalOrdersCount = todayCompletedOrders.length;

    const todaySummaryModalConfig = (() => {
        switch (selectedTodaySummaryType) {
            case 'ALL_TODAY':
                return { title: '💰 Danh Sách Đơn Hoàn Thành Hôm Nay (Tổng Thực Thu)', orders: todayCompletedOrders };
            case 'POS_TODAY':
                return { title: '🏪 Danh Sách Đơn POS Hoàn Thành Hôm Nay', orders: todayPosCompletedOrders };
            case 'ONLINE_TODAY':
                return { title: '🌐 Danh Sách Đơn Online Hoàn Thành Hôm Nay', orders: todayOnlineCompletedOrders };
            case 'COMPLETED_TODAY':
                return { title: '📦 Đơn Hoàn Thành Hôm Nay', orders: todayCompletedOrders };
            default:
                return null;
        }
    })();

    const staffName = user?.hoTen || user?.HoTen || 'Nhân viên';

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .pos-print-area, .pos-print-area * {
                        visibility: visible;
                    }
                    .pos-print-area {
                        position: fixed !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 24px 36px !important;
                        box-sizing: border-box !important;
                        box-shadow: none !important;
                        border: none !important;
                        background: #ffffff !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-only {
                        display: flex !important;
                    }
                }
                .print-only {
                    display: none;
                }
            `}</style>

            {/* Header */}
            <header className="no-print" style={{ backgroundColor: '#28a745', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '20px' }}>🛠️ Cổng Quản Lý Nhân Viên</h2>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button onClick={() => { setActiveTab('pos'); fetchActivePromos(); fetchAllPromos(); fetchCustomers(); fetchMemberConfig(); fetchStaffNotifications(); }} style={{ backgroundColor: activeTab === 'pos' ? '#1e7e34' : 'transparent', color: 'white', border: '1px solid white', padding: '6px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                            🛒 Bán Hàng POS
                        </button>
                        <button onClick={() => { setActiveTab('donhang'); setOrderSubTab('ChoXuLy'); }} style={{ backgroundColor: activeTab === 'donhang' ? '#1e7e34' : 'transparent', color: 'white', border: '1px solid white', padding: '6px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                            📦 Quản Lý Đơn Hàng ({pendingOrderCount} chờ xử lý)
                        </button>
                        <button
                            type="button"
                            onClick={() => { fetchStaffNotifications(); fetchAllPromos(); setShowStaffNotiModal(true); }}
                            style={{ backgroundColor: '#15803d', color: 'white', border: '1px solid white', padding: '6px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            🔔 Thông Báo ({activeStaffNotiCount})
                        </button>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span>Xin chào, <b>{staffName}</b> (<span style={{ color: '#ffeb3b' }}>Nhân Viên</span>)</span>
                    <button onClick={onLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Đăng xuất</button>
                </div>
            </header>

            {/* Modal Danh Sách Đơn Khi Click Vào 4 Thẻ Tổng Kết Trong Ngày */}
            {todaySummaryModalConfig && (
                <div
                    className="no-print"
                    onClick={() => setSelectedTodaySummaryType(null)}
                    style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1250 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '780px', maxWidth: '95vw', maxHeight: '86vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '17px', color: '#1e3c72' }}>{todaySummaryModalConfig.title}</h3>
                            <button
                                type="button"
                                onClick={() => setSelectedTodaySummaryType(null)}
                                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ✕
                            </button>
                        </div>

                        {todaySummaryModalConfig.orders.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#64748b', padding: '24px 0', fontStyle: 'italic' }}>
                                Không có đơn hàng nào trong mục này hôm nay.
                            </p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                        <th style={{ padding: '10px' }}>Mã Đơn</th>
                                        <th style={{ padding: '10px' }}>Khách Hàng</th>
                                        <th style={{ padding: '10px' }}>Loại Đơn</th>
                                        <th style={{ padding: '10px' }}>Chi Tiết Sách</th>
                                        <th style={{ padding: '10px', textAlign: 'right' }}>Tổng Tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {todaySummaryModalConfig.orders.map(dh => {
                                        const orderId = dh.maDonHang || dh.MaDonHang;
                                        const orderType = dh.loaiDonHang || dh.LoaiDonHang;
                                        const total = Number(dh.tongTien ?? dh.TongTien ?? 0);
                                        const items = dh.chiTietDonHangs || dh.ChiTietDonHangs || dh.chitietdonhangs || [];

                                        return (
                                            <tr key={orderId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '10px' }}><b>#{orderId}</b></td>
                                                <td style={{ padding: '10px', fontWeight: '600' }}>{getOrderCustomerName(dh)}</td>
                                                <td style={{ padding: '10px' }}>{orderType}</td>
                                                <td style={{ padding: '10px' }}>
                                                    {items.map((item, i) => {
                                                        const sachNav = item.maSachNavigation || item.MaSachNavigation;
                                                        const tenSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || `Sách #${item.maSach || item.MaSach}`;
                                                        const sl = item.soLuong || item.SoLuong || item.soluong || 0;
                                                        return (
                                                            <div key={i}>• {tenSach} (SL: {sl})</div>
                                                        );
                                                    })}
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'right', color: '#e63946', fontWeight: 'bold' }}>
                                                    {total.toLocaleString()} VNĐ
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}

                        <div style={{ marginTop: '18px', textAlign: 'right' }}>
                            <button
                                type="button"
                                onClick={() => setSelectedTodaySummaryType(null)}
                                style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Tổng Hợp Chương Trình / Thông Báo Admin Phát (Vàng, Bạc, Đồng, Tất cả) */}
            {showStaffNotiModal && (
                <div
                    className="no-print"
                    onClick={() => setShowStaffNotiModal(false)}
                    style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '660px', maxWidth: '94vw', maxHeight: '86vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '14px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>📢 Chương Trình & Thông Báo Từ Admin</h3>
                                <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                                    Nhấp vào từng thông báo để xem chi tiết ưu đãi, sách tặng và thời gian hiệu lực.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowStaffNotiModal(false)}
                                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Lọc trạng thái áp dụng / dừng hoặc hết hạn */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            {[
                                { key: 'ALL', label: `Tất cả (${enrichedStaffNoti.length})` },
                                { key: 'ACTIVE', label: `🟢 Đang áp dụng (${activeStaffNotiCount})` },
                                { key: 'EXPIRED_OR_STOPPED', label: `⏹️ Đã dừng / Hết hạn (${stoppedStaffNotiCount})` }
                            ].map(st => {
                                const active = staffNotiStatusFilter === st.key;
                                return (
                                    <button
                                        key={st.key}
                                        type="button"
                                        onClick={() => setStaffNotiStatusFilter(st.key)}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            backgroundColor: active ? '#15803d' : '#f1f5f9',
                                            color: active ? 'white' : '#334155'
                                        }}
                                    >
                                        {st.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Lọc theo hạng thành viên */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                            {[
                                { key: 'ALL', label: 'Mọi hạng' },
                                { key: 'TatCa', label: '🌐 Tất cả khách' },
                                { key: 'Vang', label: '🥇 Hạng Vàng' },
                                { key: 'Bac', label: '🥈 Hạng Bạc' },
                                { key: 'Dong', label: '🥉 Hạng Đồng' }
                            ].map(tab => {
                                const active = staffNotiRankFilter === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setStaffNotiRankFilter(tab.key)}
                                        style={{
                                            padding: '5px 12px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            backgroundColor: active ? '#1e3c72' : '#f1f5f9',
                                            color: active ? 'white' : '#334155'
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {filteredStaffNoti.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#64748b', padding: '24px 0', fontStyle: 'italic' }}>
                                Không có thông báo nào thuộc bộ lọc này.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {filteredStaffNoti.map(({ raw, detail }, idx) => {
                                    const tbId = raw.maThongBao || raw.MaThongBao || idx;
                                    const title = raw.tieuDe || raw.TieuDe || 'Thông báo';
                                    const content = raw.noiDung || raw.NoiDung || '';
                                    const ngayTao = raw.ngayTao || raw.NgayTao;

                                    return (
                                        <div
                                            key={tbId}
                                            onClick={() => setSelectedStaffNotiDetail(detail)}
                                            style={{
                                                padding: '12px 14px',
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                                backgroundColor: detail.isActive ? '#f8fafc' : '#fef2f2',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                                <b style={{ color: '#1e3c72', fontSize: '14px' }}>{title}</b>
                                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                    <span style={{
                                                        fontSize: '11px',
                                                        fontWeight: 'bold',
                                                        padding: '3px 8px',
                                                        borderRadius: '999px',
                                                        backgroundColor: detail.isActive ? '#dcfce7' : '#fee2e2',
                                                        color: detail.isActive ? '#166534' : '#991b1b'
                                                    }}>
                                                        {detail.statusLabel}
                                                    </span>
                                                    <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '3px 8px', borderRadius: '999px', backgroundColor: '#e0f2fe', color: '#0369a1' }}>
                                                        {detail.hangApDungText}
                                                    </span>
                                                </div>
                                            </div>
                                            <p style={{ margin: '4px 0 6px 0', fontSize: '13px', color: '#334155', lineHeight: '1.45' }}>{content}</p>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#64748b' }}>
                                                <span>{ngayTao ? `🕒 ${new Date(ngayTao).toLocaleString('vi-VN')}` : ''}</span>
                                                <span style={{ color: '#2563eb', fontWeight: '600' }}>Bấm để xem chi tiết →</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div style={{ marginTop: '16px', textAlign: 'right' }}>
                            <button
                                type="button"
                                onClick={() => setShowStaffNotiModal(false)}
                                style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Chi Tiết Thông Báo Cho Nhân Viên */}
            {selectedStaffNotiDetail && (
                <div
                    className="no-print"
                    onClick={() => setSelectedStaffNotiDetail(null)}
                    style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1300 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '17px', color: '#1e3c72' }}>{selectedStaffNotiDetail.tieuDeGoc}</h3>
                            <button
                                type="button"
                                onClick={() => setSelectedStaffNotiDetail(null)}
                                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: '#334155' }}>
                            <div><b>📌 Trạng thái:</b> {selectedStaffNotiDetail.statusLabel}</div>
                            <div><b>🏷️ Tên chương trình / tiêu đề:</b> {selectedStaffNotiDetail.tenChuongTrinh}</div>
                            <div><b>🎁 Hình thức ưu đãi:</b> <span style={{ color: '#e63946', fontWeight: 'bold' }}>{selectedStaffNotiDetail.hinhThucUuDai}</span></div>
                            <div><b>🕒 Thời gian áp dụng:</b> {selectedStaffNotiDetail.thoiGianText}</div>
                            <div><b>👑 Đối tượng áp dụng:</b> {selectedStaffNotiDetail.hangApDungText}</div>

                            <div>
                                <b>📚 Sách áp dụng:</b>
                                {selectedStaffNotiDetail.tenSachApDung.length > 0 ? (
                                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                                        {selectedStaffNotiDetail.tenSachApDung.map((bookName, idx) => (
                                            <li key={idx} style={{ marginBottom: '4px', fontWeight: '500' }}>{bookName}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <span style={{ color: '#64748b', marginLeft: '6px' }}>Áp dụng chung toàn bộ danh mục</span>
                                )}
                            </div>

                            {selectedStaffNotiDetail.isMuaXTangY && (
                                <div>
                                    <b>🎁 Sách tặng:</b>{' '}
                                    <span style={{ color: '#15803d', fontWeight: '600' }}>
                                        {selectedStaffNotiDetail.tenSachTang || 'Tự động theo sách áp dụng'}
                                    </span>
                                </div>
                            )}

                            <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '4px' }}>
                                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>Nội dung chi tiết:</div>
                                <div style={{ lineHeight: '1.5' }}>{selectedStaffNotiDetail.noiDung}</div>
                            </div>
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'right' }}>
                            <button
                                type="button"
                                onClick={() => setSelectedStaffNotiDetail(null)}
                                style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Nội dung theo Tab */}
            {activeTab === 'pos' ? (
                /* TAB 1: BÁN HÀNG POS */
                <div style={{ display: 'flex', flex: 1, maxWidth: '1400px', width: '100%', margin: '20px auto', padding: '0 20px', gap: '20px' }}>
                    {/* Cột Trái: Chọn sách */}
                    <div className="no-print" style={{ flex: 2, backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <h3 style={{ margin: 0, color: '#28a745' }}>📚 Chọn Sách Bán Hàng</h3>
                            <input
                                type="text"
                                placeholder="🔍 Tìm kiếm tên sách..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ padding: '8px 12px', width: '250px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px', overflowY: 'auto', maxHeight: '65vh', paddingRight: '5px' }}>
                            {filteredSach.map(sach => {
                                const id = sach.maSach || sach.MaSach;
                                const title = sach.tieuDe || sach.TieuDe;
                                const price = sach.giaBan || sach.GiaBan || 0;
                                const salePrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                                const stock = sach.soLuongTon || sach.SoLuongTon || 0;
                                const activePrice = getActivePrice(sach);
                                const isSale = salePrice && salePrice < price;

                                return (
                                    <div key={id} onClick={() => handleAddToPosCart(sach)} style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
                                        {isSale && (
                                            <span style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#e63946', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>KM</span>
                                        )}
                                        <div>
                                            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', height: '36px', overflow: 'hidden' }}>{title}</h4>
                                            <p style={{ margin: '2px 0', fontSize: '12px', color: '#666' }}>Tồn kho: <b>{stock}</b></p>
                                        </div>
                                        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                {isSale ? (
                                                    <div>
                                                        <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '11px', display: 'block' }}>{price?.toLocaleString()} đ</span>
                                                        <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '13px' }}>{activePrice?.toLocaleString()} đ</span>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '13px' }}>{activePrice?.toLocaleString()} đ</span>
                                                )}
                                            </div>
                                            <span style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>+ Thêm</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Cột Phải: Hóa đơn thanh toán & Tính tiền thừa */}
                    <div className="pos-print-area" style={{ flex: 1, backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                            <h3 style={{ margin: '0 0 12px 0', color: '#28a745', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>🛒 Hóa Đơn Tại Quầy</h3>

                            <div className="print-only" style={{ justifyContent: 'space-between', fontSize: '13px', color: '#334155', marginBottom: '6px' }}>
                                <span>Nhân viên tính tiền: <b>{staffName}</b></span>
                                {lastOrderId && <span>Mã đơn: <b>#{lastOrderId}</b></span>}
                            </div>

                            <div style={{ marginBottom: '12px' }}>
                                <label className="no-print" style={{ fontSize: '12px', fontWeight: 'bold', color: '#555', display: 'block', marginBottom: '4px' }}>
                                    Khách hàng (nhập mã/email/SĐT hoặc chọn):
                                </label>
                                <div className="no-print" style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                                    <input
                                        type="text"
                                        placeholder="Nhập mã KH (VD: 3), email hoặc SĐT..."
                                        value={customerCodeInput}
                                        onChange={e => handleCustomerCodeChange(e.target.value)}
                                        style={{ flex: 1, padding: '6px 8px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '13px', boxSizing: 'border-box' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSelectGuestCustomer}
                                        style={{
                                            padding: '6px 10px',
                                            borderRadius: '6px',
                                            border: '1px solid #cbd5e1',
                                            backgroundColor: !selectedCustomerId ? '#e2e8f0' : '#f8fafc',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            color: '#334155'
                                        }}
                                    >
                                        Khách vãng lai
                                    </button>
                                </div>

                                <select
                                    className="no-print"
                                    value={selectedCustomerId}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setSelectedCustomerId(val);
                                        setCustomerCodeInput(val);
                                    }}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '13px', backgroundColor: 'white' }}
                                >
                                    <option value="">Khách vãng lai</option>
                                    {customerList.map(c => {
                                        const cid = c.maNguoiDung || c.MaNguoiDung;
                                        const cName = c.hoTen || c.HoTen;
                                        const cRank = resolveCustomerRank(c);
                                        return (
                                            <option key={cid} value={cid}>
                                                #{cid} - {cName} ({formatRankLabel(cRank)})
                                            </option>
                                        );
                                    })}
                                </select>

                                {!selectedCustomerId ? (
                                    <div style={{ marginTop: '5px', fontSize: '12px', color: '#64748b' }}>
                                        Khách hàng: <b>Khách vãng lai</b>
                                    </div>
                                ) : selectedCustomer && (
                                    <div style={{ marginTop: '5px', fontSize: '12px', color: '#15803d', fontWeight: '600' }}>
                                        Khách hàng: #{selectedCustomer.maNguoiDung ?? selectedCustomer.MaNguoiDung} - {selectedCustomer.hoTen || selectedCustomer.HoTen} ({formatRankLabel(customerRank)})
                                    </div>
                                )}
                            </div>

                            {posCart.length === 0 ? (
                                <p style={{ color: '#888', textAlign: 'center', marginTop: '30px' }}>Chưa có sản phẩm nào trong hóa đơn.</p>
                            ) : (
                                <div style={{ maxHeight: '30vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {posCart.map(item => {
                                        const id = item.maSach || item.MaSach;
                                        const title = item.tieuDe || item.TieuDe;
                                        const price = item.giaBan || item.GiaBan || 0;
                                        const qty = item.soLuong || item.SoLuong || 1;

                                        return (
                                            <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <h4 style={{ margin: 0, fontSize: '13px' }}>{title}</h4>
                                                    <span style={{ fontSize: '12px', color: '#e63946', fontWeight: 'bold' }}>{price.toLocaleString()} đ</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <button className="no-print" onClick={() => handleUpdateQuantity(id, -1)} style={{ padding: '2px 8px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>-</button>
                                                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>x{qty}</span>
                                                    <button className="no-print" onClick={() => handleUpdateQuantity(id, 1)} style={{ padding: '2px 8px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+</button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {posGiftItems.length > 0 && (
                                <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 10px', marginTop: '10px' }}>
                                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#15803d', marginBottom: '4px' }}>
                                        🎁 Quà Tặng Kèm Theo ({posGiftItems[0].tenChuongTrinh}):
                                    </div>
                                    {posGiftItems.map(g => (
                                        <div key={`pos-gift-${g.maSach}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#166534', padding: '2px 0' }}>
                                            <span>• <b>{g.tieuDe}</b> (x{g.soLuongTang} cuốn)</span>
                                            <b>0 đ</b>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="no-print" style={{ margin: '10px 0' }}>
                                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555', display: 'block', marginBottom: '3px' }}>Phương thức thanh toán:</label>
                                <select
                                    value={paymentMethod}
                                    onChange={e => {
                                        const nextMethod = e.target.value;
                                        setPaymentMethod(nextMethod);
                                        if (nextMethod !== 'TIEN_MAT') {
                                            setTienKhachDua('');
                                        }
                                    }}
                                    style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '13px' }}
                                >
                                    <option value="TIEN_MAT">💵 Tiền mặt</option>
                                    <option value="CHUYEN_KHOAN">🏦 Chuyển khoản QR</option>
                                    <option value="THE">💳 Quẹt thẻ</option>
                                </select>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', marginBottom: '6px', borderTop: '2px solid #eee', paddingTop: '8px' }}>
                                <b>Tổng cộng:</b>
                                <b style={{ color: '#e63946' }}>{totalPosAmount.toLocaleString()} VNĐ</b>
                            </div>

                            {paymentMethod === 'TIEN_MAT' && (
                                <>
                                    <div className="print-only" style={{ justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px', color: '#334155' }}>
                                        <span>Tiền khách đưa:</span>
                                        <b>{numericTienKhachDua.toLocaleString()} VNĐ</b>
                                    </div>
                                    <div className="no-print" style={{ marginBottom: '8px' }}>
                                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555', display: 'block', marginBottom: '3px' }}>Tiền khách đưa:</label>
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Nhập số tiền khách đưa..."
                                            value={tienKhachDua}
                                            onChange={e => {
                                                const raw = e.target.value;
                                                if (raw === '' || Number(raw) >= 0) {
                                                    setTienKhachDua(raw);
                                                }
                                            }}
                                            style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '13px', boxSizing: 'border-box' }}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '12px', backgroundColor: '#e8f5e9', padding: '6px 10px', borderRadius: '6px' }}>
                                        <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>Tiền thối lại:</span>
                                        <span style={{ color: tienThoiLai >= 0 ? '#2e7d32' : '#e63946', fontWeight: 'bold' }}>
                                            {tienThoiLai >= 0 ? `${tienThoiLai.toLocaleString()} VNĐ` : 'Chưa đủ tiền'}
                                        </span>
                                    </div>
                                </>
                            )}

                            <button className="no-print" onClick={handleCheckoutPos} disabled={loading || posCart.length === 0} style={{ width: '100%', backgroundColor: loading ? '#94a3b8' : '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                                {loading ? 'Đang xử lý...' : '🖨️ Thanh Toán & In Hóa Đơn'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                /* TAB 2: QUẢN LÝ ĐƠN HÀNG (KÈM THỐNG KÊ DOANH THU TRONG NGÀY) */
                <div className="no-print" style={{ maxWidth: '1300px', width: '100%', margin: '20px auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* Thẻ tổng kết doanh thu trong ngày cho nhân viên (click vào 4 thẻ để xem danh sách đơn) */}
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                        <h4 style={{ color: '#1e3c72', margin: '0 0 12px 0' }}>📌 Tổng Kết Doanh Thu Trong Ngày Hôm Nay ({new Date().toLocaleDateString('vi-VN')})</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
                            <div
                                onClick={() => setSelectedTodaySummaryType('ALL_TODAY')}
                                style={{ backgroundColor: '#ecfdf5', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #10b981', cursor: 'pointer' }}
                            >
                                <p style={{ margin: '0 0 4px 0', color: '#047857', fontSize: '12px', fontWeight: 'bold' }}>💰 TỔNG THỰC THU (CẢ HAI)</p>
                                <h2 style={{ margin: 0, color: '#047857', fontSize: '18px' }}>{todayTotalRev.toLocaleString()} VNĐ</h2>
                            </div>
                            <div
                                onClick={() => setSelectedTodaySummaryType('POS_TODAY')}
                                style={{ backgroundColor: '#f0fdf4', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #059669', cursor: 'pointer' }}
                            >
                                <p style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '12px', fontWeight: 'bold' }}>🏪 Doanh Thu POS (Tại quầy)</p>
                                <h2 style={{ margin: 0, color: '#065f46', fontSize: '18px' }}>{todayPosRev.toLocaleString()} VNĐ</h2>
                            </div>
                            <div
                                onClick={() => setSelectedTodaySummaryType('ONLINE_TODAY')}
                                style={{ backgroundColor: '#eff6ff', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #3b82f6', cursor: 'pointer' }}
                            >
                                <p style={{ margin: '0 0 4px 0', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold' }}>🌐 Doanh Thu Online (Hoàn thành)</p>
                                <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '18px' }}>{todayOnlineRev.toLocaleString()} VNĐ</h2>
                            </div>
                            <div
                                onClick={() => setSelectedTodaySummaryType('COMPLETED_TODAY')}
                                style={{ backgroundColor: '#fffbeb', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #f59e0b', cursor: 'pointer' }}
                            >
                                <p style={{ margin: '0 0 4px 0', color: '#b45309', fontSize: '12px', fontWeight: 'bold' }}>📦 ĐƠN HOÀN THÀNH HÔM NAY</p>
                                <h2 style={{ margin: 0, color: '#b45309', fontSize: '18px' }}>{todayTotalOrdersCount} đơn</h2>
                            </div>
                        </div>
                    </div>

                    {/* Thanh phân loại đơn hàng + Lọc Ngày / Tháng / Năm */}
                    <div style={{ backgroundColor: 'white', padding: '15px 25px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                        <h3 style={{ color: '#28a745', margin: 0, fontSize: '16px' }}>📋 Danh Sách Đơn Hàng Chi Tiết</h3>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            {/* Lọc Ngày / Tháng / Năm */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                <select
                                    value={filterDay}
                                    onChange={e => setFilterDay(e.target.value)}
                                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: 'white' }}
                                >
                                    <option value="">Ngày</option>
                                    {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                                        <option key={day} value={day}>Ngày {day}</option>
                                    ))}
                                </select>

                                <select
                                    value={filterMonth}
                                    onChange={e => setFilterMonth(e.target.value)}
                                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: 'white' }}
                                >
                                    <option value="">Tháng</option>
                                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                                        <option key={month} value={month}>Tháng {month}</option>
                                    ))}
                                </select>

                                <select
                                    value={filterYear}
                                    onChange={e => setFilterYear(e.target.value)}
                                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: 'white' }}
                                >
                                    <option value="">Năm</option>
                                    {yearOptions.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    onClick={() => {
                                        const now = new Date();
                                        setFilterDay(String(now.getDate()));
                                        setFilterMonth(String(now.getMonth() + 1));
                                        setFilterYear(String(now.getFullYear()));
                                    }}
                                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#1e3c72', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Hôm nay
                                </button>

                                {(filterDay || filterMonth || filterYear) && (
                                    <button
                                        type="button"
                                        onClick={() => { setFilterDay(''); setFilterMonth(''); setFilterYear(''); }}
                                        style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#e2e8f0', color: '#334155', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                        Xóa lọc
                                    </button>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '10px', backgroundColor: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
                                <button
                                    onClick={() => setOrderSubTab('online_all')}
                                    style={{ padding: '6px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: orderSubTab !== 'pos' ? '#28a745' : 'transparent', color: orderSubTab !== 'pos' ? 'white' : '#555' }}
                                >
                                    🌐 Đơn Hàng Online
                                </button>
                                <button
                                    onClick={() => setOrderSubTab('pos')}
                                    style={{ padding: '6px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: orderSubTab === 'pos' ? '#28a745' : 'transparent', color: orderSubTab === 'pos' ? 'white' : '#555' }}
                                >
                                    🏪 Đơn Tại Quầy POS
                                </button>
                            </div>
                        </div>
                    </div>

                    {orderSubTab !== 'pos' && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', backgroundColor: '#fff', padding: '10px 20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <button
                                onClick={() => setOrderSubTab('online_all')}
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: orderSubTab === 'online_all' ? '#1e3c72' : '#f1f5f9', color: orderSubTab === 'online_all' ? 'white' : '#475569' }}
                            >
                                Tất cả Online ({dateFilteredOnlineOrders.length})
                            </button>
                            <button
                                onClick={() => setOrderSubTab('ChoXuLy')}
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: orderSubTab === 'ChoXuLy' ? '#d97706' : '#fffbeb', color: orderSubTab === 'ChoXuLy' ? 'white' : '#b45309' }}
                            >
                                ⏳ Chờ Xử Lý ({onlineChoXuLyCount})
                            </button>
                            <button
                                onClick={() => setOrderSubTab('DangGiao')}
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: orderSubTab === 'DangGiao' ? '#ec4899' : '#fdf2f8', color: orderSubTab === 'DangGiao' ? 'white' : '#be185d' }}
                            >
                                🚚 Đang Giao ({onlineDangGiaoCount})
                            </button>
                            <button
                                onClick={() => setOrderSubTab('HoanThanh')}
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: orderSubTab === 'HoanThanh' ? '#10b981' : '#ecfdf5', color: orderSubTab === 'HoanThanh' ? 'white' : '#047857' }}
                            >
                                ✅ Hoàn Thành ({onlineHoanThanhCount})
                            </button>
                            <button
                                onClick={() => setOrderSubTab('DaHuy')}
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: orderSubTab === 'DaHuy' ? '#ef4444' : '#fef2f2', color: orderSubTab === 'DaHuy' ? 'white' : '#b91c1c' }}
                            >
                                ❌ Đã Hủy ({onlineDaHuyCount})
                            </button>
                        </div>
                    )}

                    <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                    <th style={{ padding: '12px' }}>Mã Đơn</th>
                                    <th style={{ padding: '12px' }}>Khách Hàng</th>
                                    <th style={{ padding: '12px' }}>Loại Đơn</th>
                                    <th style={{ padding: '12px' }}>Chi Tiết Sách (Tên & Số Lượng)</th>
                                    <th style={{ padding: '12px' }}>Ngày Đặt</th>
                                    <th style={{ padding: '12px' }}>Tổng Tiền</th>
                                    <th style={{ padding: '12px' }}>Thanh Toán</th>
                                    <th style={{ padding: '12px' }}>Trạng Thái</th>
                                    {orderSubTab !== 'pos' && <th style={{ padding: '12px' }}>Hành Động</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {(() => {
                                    const displayedOrders = allOrders.filter(dh => {
                                        if (!matchesDateFilter(dh)) return false;
                                        const type = dh.loaiDonHang || dh.LoaiDonHang;
                                        const status = dh.trangThaiDonHang || dh.TrangThaiDonHang;

                                        if (orderSubTab === 'pos') return type === 'POS';
                                        if (orderSubTab === 'online_all') return type === 'ONLINE';
                                        return type === 'ONLINE' && status === orderSubTab;
                                    });

                                    if (displayedOrders.length === 0) {
                                        return (
                                            <tr>
                                                <td colSpan={orderSubTab === 'pos' ? "8" : "9"} style={{ textAlign: 'center', padding: '30px', color: '#666', fontStyle: 'italic' }}>
                                                    Không có đơn hàng nào trong mục này.
                                                </td>
                                            </tr>
                                        );
                                    }

                                    return displayedOrders.map(dh => {
                                        const orderId = dh.maDonHang || dh.MaDonHang;
                                        const orderType = dh.loaiDonHang || dh.LoaiDonHang;
                                        const orderDate = dh.ngayDatHang || dh.NgayDatHang;
                                        const total = dh.tongTien || dh.TongTien || 0;
                                        const payment = dh.phuongThucThanhToan || dh.PhuongThucThanhToan;
                                        const status = dh.trangThaiDonHang || dh.TrangThaiDonHang;
                                        const items = dh.chiTietDonHangs || dh.ChiTietDonHangs || dh.chitietdonhangs || [];

                                        return (
                                            <tr key={orderId} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '12px' }}><b>#{orderId}</b></td>
                                                <td style={{ padding: '12px', fontWeight: '600' }}>{getOrderCustomerName(dh)}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', backgroundColor: orderType === 'ONLINE' ? '#e0f2fe' : '#fef3c7', color: orderType === 'ONLINE' ? '#0284c7' : '#d97706' }}>
                                                        {orderType}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px', fontSize: '13px' }}>
                                                    {items.length === 0 ? (
                                                        <span style={{ color: '#888', fontStyle: 'italic' }}>Không có chi tiết</span>
                                                    ) : (
                                                        items.map((item, idx) => {
                                                            const sachNav = item.maSachNavigation || item.MaSachNavigation;
                                                            const tenSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || `Sách #${item.maSach || item.MaSach}`;
                                                            const soLuong = item.soLuong || item.SoLuong || item.soluong || 0;
                                                            return (
                                                                <div key={idx} style={{ marginBottom: '3px', lineHeight: '1.4' }}>
                                                                    • {tenSach} (<b style={{ color: '#28a745' }}>SL: {soLuong}</b>)
                                                                </div>
                                                            );
                                                        })
                                                    )}
                                                </td>
                                                <td style={{ padding: '12px' }}>{new Date(orderDate).toLocaleString()}</td>
                                                <td style={{ padding: '12px', color: '#e63946', fontWeight: 'bold' }}>{total.toLocaleString()} VNĐ</td>
                                                <td style={{ padding: '12px' }}>{payment}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span style={{ padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#e2e8f0', color: '#333' }}>
                                                        {status}
                                                    </span>
                                                </td>

                                                {orderSubTab !== 'pos' && (
                                                    <td style={{ padding: '12px' }}>
                                                        <select
                                                            value={status}
                                                            onChange={(e) => handleUpdateStatus(orderId, e.target.value)}
                                                            style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '12px' }}
                                                        >
                                                            <option value="ChoXuLy">Chờ Xử Lý</option>
                                                            <option value="DangGiao">Đang Giao</option>
                                                            <option value="HoanThanh">Hoàn Thành</option>
                                                            <option value="DaHuy">Đã Hủy</option>
                                                        </select>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    });
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default StaffDashboard;