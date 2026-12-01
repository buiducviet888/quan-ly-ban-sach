import { useState, useEffect } from 'react';
import OrderHistory from './OrderHistory';
import CustomerProfileModal from './customer/CustomerProfileModal';
import CustomerCartModal from './customer/CustomerCartModal';
import CustomerAiChatWidget from './customer/CustomerAiChatWidget';

const resolveImageSrc = (raw) => {
    if (!raw) return '';
    if (raw.startsWith('data:image') || raw.startsWith('http') || raw.startsWith('/')) {
        return raw;
    }
    return `/${raw}`;
};

const getRankBadgeStyle = (rankKey) => {
    const lower = String(rankKey || '').toLowerCase();
    if (lower === 'vang') {
        return {
            backgroundColor: '#fef3c7',
            color: '#92400e',
            border: '1px solid #fcd34d',
            padding: '3px 10px',
            borderRadius: '999px',
            fontWeight: '700'
        };
    }
    if (lower === 'bac') {
        return {
            backgroundColor: '#f1f5f9',
            color: '#334155',
            border: '1px solid #cbd5e1',
            padding: '3px 10px',
            borderRadius: '999px',
            fontWeight: '700'
        };
    }
    if (lower === 'dong' || lower === 'chuacohang') {
        return {
            backgroundColor: '#ffedd5',
            color: '#9a3412',
            border: '1px solid #fdba74',
            padding: '3px 10px',
            borderRadius: '999px',
            fontWeight: '700'
        };
    }
    return {
        backgroundColor: '#ccfbf1',
        color: '#0f766e',
        border: '1px solid #5eead4',
        padding: '3px 10px',
        borderRadius: '999px',
        fontWeight: '700'
    };
};

function CustomerDashboard({ user, onLogout, onSelectSach, cart, setCart }) {
    const [sachList, setSachList] = useState([]);
    const [hotBooks, setHotBooks] = useState([]);
    const [theLoaiList, setTheLoaiList] = useState([]);
    const [tacGiaList, setTacGiaList] = useState([]);
    const [activePromos, setActivePromos] = useState([]);
    const [promoList, setPromoList] = useState([]);
    const [memberConfig, setMemberConfig] = useState(null);
    const [userOrders, setUserOrders] = useState([]);

    const [profileInfo, setProfileInfo] = useState({
        hoTen: user?.hoTen || user?.HoTen || 'Khách hàng',
        email: user?.email || user?.Email || '',
        soDienThoai: user?.soDienThoai || user?.SoDienThoai || user?.dienThoai || '',
        diaChi: user?.diaChi || user?.DiaChi || user?.diachi || 'TP. Hồ Chí Minh'
    });
    const [showProfileModal, setShowProfileModal] = useState(false);

    const [selectedPromoId, setSelectedPromoId] = useState(null);
    const [inspectedPromo, setInspectedPromo] = useState(null);
    const [bookRatings, setBookRatings] = useState({});
    const [bookReviewCounts, setBookReviewCounts] = useState({});

    const [showCartModal, setShowCartModal] = useState(false);
    const [currentView, setCurrentView] = useState('home');

    const [thongBaoList, setThongBaoList] = useState([]);
    const [selectedThongBao, setSelectedThongBao] = useState(null);
    const [readNotificationIds, setReadNotificationIds] = useState([]);
    const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
    const [nhanThongBao, setNhanThongBao] = useState(true);

    const [diaChiGiaoHang, setDiaChiGiaoHang] = useState(user?.diaChi || user?.DiaChi || user?.diachi || 'TP. Hồ Chí Minh');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTheLoai, setSelectedTheLoai] = useState('All');
    const [selectedTacGia, setSelectedTacGia] = useState('All');

    const currentUserId = user?.maNguoiDung || user?.MaNguoiDung || 1;
    const [rawUserRank, setRawUserRank] = useState(user?.hangThanhVien || user?.HangThanhVien || 'ChuaCoHang');

    useEffect(() => {
        try {
            const saved = localStorage.getItem(`read_notifications_user_${currentUserId}`);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) setReadNotificationIds(parsed);
            }
        } catch {
            setReadNotificationIds([]);
        }
    }, [currentUserId]);

    const markNotificationAsRead = (maThongBao) => {
        if (!maThongBao) return;
        setReadNotificationIds(prev => {
            if (prev.includes(maThongBao)) return prev;
            const next = [...prev, maThongBao];
            try {
                localStorage.setItem(`read_notifications_user_${currentUserId}`, JSON.stringify(next));
            } catch {
                // bỏ qua
            }
            return next;
        });
    };

    const spentCompletedAmount = userOrders
        .filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh')
        .reduce((sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? 0), 0);

    // Lấy toàn bộ danh sách mốc từ CSDL qua memberConfig.mocMoRong (kèm fallback mốc cơ bản)
    const allMemberTiers = (() => {
        const extraList = Array.isArray(memberConfig?.mocMoRong) ? memberConfig.mocMoRong : [];
        if (extraList.length > 0) {
            return extraList
                .map(m => {
                    const code = String(m.maHang || m.MaHang || '').trim();
                    const rawName = String(m.tenHang || m.TenHang || code).trim();
                    const lower = code.toLowerCase();
                    const icon = lower === 'dong' ? '🥉' : lower === 'bac' ? '🥈' : lower === 'vang' ? '🥇' : '👑';
                    return {
                        key: code,
                        name: `${icon} Hạng ${rawName}`,
                        threshold: Number(m.soTienMoc ?? m.SoTienMoc ?? 0),
                        discount: Math.max(0, Math.min(100, Number(m.phanTramGiamHoaDon ?? m.PhanTramGiamHoaDon ?? 0)))
                    };
                })
                .filter(t => t.key)
                .sort((a, b) => a.threshold - b.threshold);
        }

        return [
            {
                key: 'Dong',
                name: '🥉 Hạng Đồng',
                threshold: Number(memberConfig?.mocDong ?? memberConfig?.MocDong ?? 0),
                discount: Number(memberConfig?.phanTramGiamDong ?? memberConfig?.PhanTramGiamDong ?? 0)
            },
            {
                key: 'Bac',
                name: '🥈 Hạng Bạc',
                threshold: Number(memberConfig?.mocBac ?? memberConfig?.MocBac ?? 0),
                discount: Number(memberConfig?.phanTramGiamBac ?? memberConfig?.PhanTramGiamBac ?? 0)
            },
            {
                key: 'Vang',
                name: '🥇 Hạng Vàng',
                threshold: Number(memberConfig?.mocVang ?? memberConfig?.MocVang ?? 0),
                discount: Number(memberConfig?.phanTramGiamVang ?? memberConfig?.PhanTramGiamVang ?? 0)
            }
        ].sort((a, b) => a.threshold - b.threshold);
    })();

    const currentTierObj = [...allMemberTiers]
        .filter(t => t.threshold > 0 && spentCompletedAmount >= t.threshold)
        .sort((a, b) => b.threshold - a.threshold)[0]
        || allMemberTiers[0]
        || { key: 'Dong', name: '🥉 Hạng Đồng', threshold: 0, discount: 0 };

    const userRank = currentTierObj.key || rawUserRank;
    const userRankText = currentTierObj.name;
    const userRankDiscountPct = currentTierObj.discount;
    const rankBadgeStyle = getRankBadgeStyle(userRank);

    const isPromoCurrentlyActive = (promo) => {
        if (!promo) return false;
        const now = new Date();
        const enabled = (promo.dangHoatDong ?? promo.DangHoatDong ?? true) !== false;
        const startRaw = promo.ngayBatDau || promo.NgayBatDau;
        const endRaw = promo.ngayKetThuc || promo.NgayKetThuc;
        const start = startRaw ? new Date(startRaw) : null;
        const end = endRaw ? new Date(endRaw) : null;
        return enabled && (!start || start <= now) && (!end || end >= now);
    };

    const getPromoBookIds = (promo) => {
        const dsMaStr = promo?.danhSachMaSach || promo?.DanhSachMaSach || '';
        return dsMaStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
    };

    const getPromoBadgeText = (promo) => {
        const loai = promo?.loaiKhuyenMai || promo?.LoaiKhuyenMai;
        const phanTram = promo?.phanTramGiam ?? promo?.PhanTramGiam;
        const soMua = promo?.soLuongMua ?? promo?.SoLuongMua;
        const soTang = promo?.soLuongTang ?? promo?.SoLuongTang;
        if (loai === 'MuaXTangY') return `Mua ${soMua} - Tặng ${soTang}`;
        if (phanTram) return `Giảm ${phanTram}%`;
        return 'Ưu đãi';
    };

    const buildPromoDetail = (promo, fallbackTitle = '', fallbackContent = '', fallbackNgayTao = null, isNewBook = false) => {
        const title = promo ? (promo.tieuDe || promo.TieuDe || fallbackTitle) : fallbackTitle;
        const ids = promo ? getPromoBookIds(promo) : [];
        let tenSachApDung = ids.length > 0
            ? sachList.filter(s => ids.includes(Number(s.maSach ?? s.MaSach))).map(s => s.tieuDe || s.TieuDe)
            : [];
        if (tenSachApDung.length === 0 && isNewBook && fallbackContent) {
            const matchQuote = fallbackContent.match(/"([^"]+)"/);
            if (matchQuote && matchQuote[1]) tenSachApDung = [matchQuote[1]];
        }

        const loaiKm = promo?.loaiKhuyenMai || promo?.LoaiKhuyenMai;
        const phanTram = promo?.phanTramGiam ?? promo?.PhanTramGiam;
        const soMua = promo?.soLuongMua ?? promo?.SoLuongMua;
        const soTang = promo?.soLuongTang ?? promo?.SoLuongTang;
        const maSachTang = Number(promo?.maSachTang ?? promo?.MaSachTang ?? 0);
        const tenSachTang = maSachTang
            ? (sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)?.tieuDe
                || sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)?.TieuDe
                || `Sách #${maSachTang}`)
            : null;
        const tuNgay = promo?.ngayBatDau || promo?.NgayBatDau;
        const denNgay = promo?.ngayKetThuc || promo?.NgayKetThuc;

        let hinhThucUuDai = 'Thông báo cửa hàng';
        if (isNewBook) hinhThucUuDai = 'Sách mới lên kệ';
        else if (loaiKm === 'MuaXTangY') hinhThucUuDai = `Mua ${soMua} - Tặng ${soTang}`;
        else if (phanTram) hinhThucUuDai = `Giảm ${phanTram}%`;

        const isActive = promo ? isPromoCurrentlyActive(promo) : true;
        return {
            tieuDeGoc: title,
            tenChuongTrinh: title,
            hinhThucUuDai,
            isMuaXTangY: loaiKm === 'MuaXTangY',
            tenSachTang,
            noiDung: promo?.moTa || promo?.MoTa || fallbackContent || title,
            tenSachApDung,
            hangApDungText: '🌐 Tất cả khách hàng',
            thoiGianText: tuNgay && denNgay
                ? `${new Date(tuNgay).toLocaleDateString('vi-VN')} - ${new Date(denNgay).toLocaleDateString('vi-VN')}`
                : (fallbackNgayTao ? `Đăng ngày ${new Date(fallbackNgayTao).toLocaleDateString('vi-VN')}` : 'Đang áp dụng'),
            isActive,
            trangThaiText: isActive ? 'Đang áp dụng' : 'Không còn áp dụng'
        };
    };

    const fetchMemberConfig = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/CauHinhThanhVien');
            if (res.ok) setMemberConfig(await res.json());
        } catch (err) {
            console.error('Lỗi tải cấu hình mốc thành viên:', err);
        }
    };

    const fetchUserOrders = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/DonHang/nguoi-dung/${currentUserId}`);
            if (res.ok) {
                const data = await res.json();
                setUserOrders(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error('Lỗi tải đơn hàng khách hàng:', err);
        }
    };

    const fetchThongBaos = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/ThongBao');
            if (res.ok) setThongBaoList(await res.json());
        } catch (err) {
            console.error('Lỗi tải thông báo:', err);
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
            console.error('Lỗi tải chương trình khuyến mãi:', err);
        }
    };

    const fetchPromoList = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/KhuyenMai');
            if (res.ok) {
                const data = await res.json();
                setPromoList(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error('Lỗi tải danh sách khuyến mãi:', err);
        }
    };

    const fetchUserInfoAndAddress = async () => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/NguoiDung');
            if (res.ok) {
                const users = await res.json();
                const currentUser = users.find(u => (u.maNguoiDung || u.MaNguoiDung) === currentUserId);
                if (currentUser) {
                    const userName = currentUser.hoTen || currentUser.HoTen;
                    const userEmail = currentUser.email || currentUser.Email || '';
                    const userPhone = currentUser.soDienThoai || currentUser.SoDienThoai || currentUser.dienThoai || '';
                    const userAddress = currentUser.diaChi || currentUser.DiaChi || currentUser.diachi;
                    setProfileInfo(prev => ({
                        hoTen: userName || prev.hoTen,
                        email: userEmail || prev.email,
                        soDienThoai: userPhone,
                        diaChi: userAddress || prev.diaChi
                    }));
                    if (userAddress) setDiaChiGiaoHang(userAddress);
                    const rank = currentUser.hangThanhVien || currentUser.HangThanhVien;
                    if (rank) setRawUserRank(rank);
                }
            }
        } catch (err) {
            console.error('Không thể tải thông tin khách hàng:', err);
        }
    };

    const fetchCartFromDB = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/GioHang/${currentUserId}`);
            if (res.ok) {
                const data = await res.json();
                setCart(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error('Lỗi tải giỏ hàng:', err);
        }
    };

    const fetchSachAndHot = async () => {
        try {
            const [resSach, resHot] = await Promise.all([
                fetch('http://127.0.0.1:5019/api/Sach/chi-tiet'),
                fetch('http://127.0.0.1:5019/api/Sach/sach-hot')
            ]);
            const sachData = await resSach.json();
            const visibleSach = (Array.isArray(sachData) ? sachData : []).filter(
                s => (s.dangHienThi ?? s.DangHienThi ?? true) !== false
            );
            setSachList(visibleSach);

            const hotData = await resHot.json();
            const visibleHot = (Array.isArray(hotData) ? hotData : []).filter(
                s => (s.dangHienThi ?? s.DangHienThi ?? true) !== false
            );
            setHotBooks(visibleHot.length > 0 ? visibleHot : visibleSach.slice(0, 3));
        } catch (err) {
            console.error('Lỗi tải danh sách sách:', err);
        }
    };

    const fetchTheLoaiAndTacGia = () => {
        fetch('http://127.0.0.1:5019/api/TheLoai').then(r => r.json()).then(setTheLoaiList).catch(() => { });
        fetch('http://127.0.0.1:5019/api/TacGia').then(r => r.json()).then(setTacGiaList).catch(() => { });
    };

    useEffect(() => {
        fetchCartFromDB();
        fetchSachAndHot();
        fetchTheLoaiAndTacGia();
        fetchUserInfoAndAddress();
        fetchActivePromos();
        fetchPromoList();
        fetchMemberConfig();
        fetchUserOrders();
        fetchThongBaos();
    }, [currentUserId]);

    useEffect(() => {
        if (sachList.length === 0) return;
        sachList.forEach(async (sach) => {
            const sId = sach.maSach || sach.MaSach;
            try {
                const res = await fetch(`http://127.0.0.1:5019/api/DanhGia/sach/${sId}`);
                if (res.ok) {
                    const data = await res.json();
                    const avg = Number(data.averageRating || 0);
                    const reviewsArr = Array.isArray(data.reviews) ? data.reviews : (Array.isArray(data) ? data : []);
                    const count = Number(data.totalReviews ?? (reviewsArr.length > 0 ? reviewsArr.length : (avg > 0 ? 1 : 0)));
                    setBookRatings(prev => ({ ...prev, [sId]: avg }));
                    setBookReviewCounts(prev => ({ ...prev, [sId]: count }));
                }
            } catch {
                // bỏ qua
            }
        });
    }, [sachList]);

    const handleAddToCart = async (e, sach) => {
        e.stopPropagation();
        const bookId = sach.maSach || sach.MaSach;
        const bookTitle = sach.tieuDe || sach.TieuDe;
        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/them', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ maNguoiDung: currentUserId, maSach: bookId, soLuong: 1 })
            });
            if (res.ok) {
                await fetchCartFromDB();
                alert(`Đã thêm 1 cuốn "${bookTitle}" vào giỏ hàng!`);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleToggleNotificationSetting = async () => {
        const nextState = !nhanThongBao;
        setNhanThongBao(nextState);
        try {
            await fetch(`http://127.0.0.1:5019/api/NguoiDung/cap-nhat-thong-bao/${currentUserId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nhanThongBao: nextState })
            });
        } catch {
            // bỏ qua
        }
    };

    const handleDismissNotification = async (e, maThongBao) => {
        e.stopPropagation();
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/ThongBao/${maThongBao}`, { method: 'DELETE' });
            if (res.ok) {
                setThongBaoList(prev => prev.filter(tb => (tb.maThongBao || tb.MaThongBao) !== maThongBao));
            }
        } catch {
            // bỏ qua
        }
    };

    const renderRatingBadge = (sachId, sach) => {
        const avg = Number(bookRatings[sachId] ?? sach?.averageRating ?? sach?.AverageRating ?? 0);
        const count = Number(bookReviewCounts[sachId] ?? sach?.totalReviews ?? sach?.TotalReviews ?? (avg > 0 ? 1 : 0));
        if (count <= 0 || avg <= 0) {
            return <div style={{ margin: '4px 0', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>Chưa có đánh giá</div>;
        }
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0', fontSize: '12px' }}>
                <span style={{ color: '#ffc107' }}>{'⭐'.repeat(Math.round(avg))}</span>
                <b style={{ color: '#333' }}>{avg.toFixed(1)} / 5</b>
            </div>
        );
    };

    const selectedPromo = promoList.find(p => String(p.maKhuyenMai ?? p.MaKhuyenMai ?? p.id) === String(selectedPromoId));
    const selectedPromoBookIds = selectedPromo ? getPromoBookIds(selectedPromo) : [];

    const filteredSach = sachList.filter(s => {
        const id = Number(s.maSach || s.MaSach);
        const title = s.tieuDe || s.TieuDe || '';
        const category = s.tenTheLoai || s.TenTheLoai || '';
        const author = s.tenTacGia || s.TenTacGia || '';
        return title.toLowerCase().includes(searchTerm.toLowerCase())
            && (selectedTheLoai === 'All' || category === selectedTheLoai)
            && (selectedTacGia === 'All' || author === selectedTacGia)
            && (!selectedPromo || selectedPromoBookIds.length === 0 || selectedPromoBookIds.includes(id));
    });

    const saleBooks = sachList.filter(s => {
        const giaBan = s.giaBan || s.GiaBan || 0;
        const giaKm = s.giaKhuyenMai || s.GiaKhuyenMai || 0;
        return giaKm && giaKm < giaBan;
    });

    const dangApDungPromos = promoList.filter(isPromoCurrentlyActive);
    const unreadCount = thongBaoList.filter(tb => !readNotificationIds.includes(tb.maThongBao || tb.MaThongBao)).length;

    const renderBookCard = (sach, prefixKey = '') => {
        const id = sach.maSach || sach.MaSach;
        const title = sach.tieuDe || sach.TieuDe;
        const author = sach.tenTacGia || sach.TenTacGia;
        const category = sach.tenTheLoai || sach.TenTheLoai;
        const price = sach.giaBan || sach.GiaBan;
        const salePrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
        const stock = sach.soLuongTon ?? sach.SoLuongTon;
        const coverSrc = resolveImageSrc(sach.anhBia || sach.AnhBia);
        const viewCount = sach.soLuotXem ?? sach.SoLuotXem ?? 0;
        const soldCount = sach.tongSoLuongBan ?? sach.TongSoLuongBan ?? 0;
        const isSale = salePrice && salePrice < price;

        return (
            <div
                key={`${prefixKey}${id}`}
                onClick={() => onSelectSach?.(id)}
                onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
                }}
                style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid #eaeaea',
                    cursor: 'pointer',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease'
                }}
            >
                {isSale && prefixKey === 'sale-' && (
                    <div style={{ backgroundColor: '#ffe5ec', color: '#d90429', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>
                        ⚡ GIẢM GIÁ {Math.round(((price - salePrice) / price) * 100)}%
                    </div>
                )}
                {prefixKey === 'hot-' && (
                    <div style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>
                        🔥 TOP BÁN CHẠY ({soldCount} đã bán)
                    </div>
                )}
                <div style={{ height: '180px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                    {coverSrc ? <img src={coverSrc} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>Chưa có ảnh bìa</span>}
                </div>
                <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                        <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', height: '40px', overflow: 'hidden' }}>{title}</h4>
                        <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Thể loại: <b>{category || 'Chưa phân loại'}</b></p>
                        <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tác giả: <b>{author || 'Chưa rõ'}</b></p>
                        <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>👀 Lượt xem: <b>{viewCount}</b></p>
                        <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>🛍️ Đã bán: <b>{soldCount} cuốn</b></p>
                        {renderRatingBadge(id, sach)}
                        {prefixKey === '' && stock !== undefined && (
                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tồn kho: <b>{stock}</b></p>
                        )}
                        {isSale ? (
                            <div style={{ margin: '6px 0', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '12px' }}>{price?.toLocaleString()} đ</span>
                                <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '16px' }}>{salePrice?.toLocaleString()} VNĐ</span>
                            </div>
                        ) : (
                            <p style={{ margin: '6px 0', fontSize: '16px', color: '#e63946', fontWeight: 'bold' }}>{price?.toLocaleString()} VNĐ</p>
                        )}
                    </div>
                    <button onClick={(e) => handleAddToCart(e, sach)} style={{ width: '100%', backgroundColor: '#007bff', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>
                        🛒 Thêm vào giỏ hàng
                    </button>
                </div>
            </div>
        );
    };

    const renderDetailModalContent = (detail) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: '#334155' }}>
            <div><b>📌 Trạng thái:</b> <span style={{ color: detail.isActive ? '#15803d' : '#dc2626', fontWeight: 'bold' }}>{detail.trangThaiText}</span></div>
            <div><b>🏷️ Tên chương trình / tiêu đề:</b> {detail.tenChuongTrinh}</div>
            <div><b>🎁 Hình thức ưu đãi:</b> <span style={{ color: '#e63946', fontWeight: 'bold' }}>{detail.hinhThucUuDai}</span></div>
            <div><b>🕒 Thời gian áp dụng:</b> {detail.thoiGianText}</div>
            <div><b>👑 Đối tượng áp dụng:</b> {detail.hangApDungText}</div>
            <div>
                <b>📚 Sách áp dụng:</b>
                {detail.tenSachApDung.length > 0 ? (
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                        {detail.tenSachApDung.map((bookName, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{bookName}</li>)}
                    </ul>
                ) : <span style={{ color: '#64748b', marginLeft: '6px' }}>Áp dụng chung toàn bộ danh mục</span>}
            </div>
            {detail.isMuaXTangY && (
                <div><b>🎁 Sách tặng:</b> <span style={{ color: '#15803d', fontWeight: '600' }}>{detail.tenSachTang || 'Tự động theo sách áp dụng'}</span></div>
            )}
            <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>Nội dung chi tiết:</div>
                <div>{detail.noiDung}</div>
            </div>
        </div>
    );

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '50px', position: 'relative' }}>
            <header style={{ backgroundColor: '#1e3c72', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h2 style={{ margin: 0, fontSize: '20px', cursor: 'pointer', color: '#ffffff' }} onClick={() => setCurrentView('home')}>
                    📚 Cửa Hàng Sách Trực Tuyến
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                    <span>Xin chào, <b>{profileInfo.hoTen}</b></span>
                    <button
                        type="button"
                        onClick={() => {
                            fetchMemberConfig();
                            fetchUserOrders();
                            setShowProfileModal(true);
                        }}
                        style={{ backgroundColor: '#3b82f6', color: 'white', border: '1px solid rgba(255,255,255,0.35)', padding: '8px 13px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        👤 Hồ Sơ
                    </button>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => {
                                const nextOpen = !showNotificationsDropdown;
                                setShowNotificationsDropdown(nextOpen);
                                if (nextOpen) {
                                    fetchThongBaos();
                                    fetchPromoList();
                                    fetchSachAndHot();
                                }
                            }}
                            style={{ backgroundColor: '#4a5568', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                            🔔 Thông Báo
                            {nhanThongBao && unreadCount > 0 && (
                                <span style={{ backgroundColor: '#e63946', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '11px' }}>{unreadCount}</span>
                            )}
                        </button>

                        {showNotificationsDropdown && (
                            <div style={{ position: 'absolute', right: 0, top: '40px', width: '320px', backgroundColor: 'white', color: '#333', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', zIndex: 1000, overflow: 'hidden', border: '1px solid #ddd' }}>
                                <div style={{ backgroundColor: '#1e3c72', color: 'white', padding: '10px 15px', fontWeight: 'bold', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>📢 Thông Báo Mới Từ Admin</span>
                                    <button onClick={() => setShowNotificationsDropdown(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                                </div>
                                <div style={{ padding: '10px 15px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: '#333', fontWeight: '500' }}>Nhận thông báo từ cửa hàng</span>
                                    <button onClick={handleToggleNotificationSetting} style={{ backgroundColor: nhanThongBao ? '#28a745' : '#6c757d', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '15px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                        {nhanThongBao ? 'Đang Bật ✓' : 'Đã Tắt ✕'}
                                    </button>
                                </div>
                                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                                    {!nhanThongBao ? (
                                        <p style={{ padding: '20px', textAlign: 'center', color: '#666', margin: 0, fontSize: '13px' }}>Bạn đã tắt tính năng nhận thông báo.</p>
                                    ) : thongBaoList.length === 0 ? (
                                        <p style={{ padding: '20px', textAlign: 'center', color: '#666', margin: 0, fontSize: '13px' }}>Không có thông báo nào mới.</p>
                                    ) : thongBaoList.map(tb => {
                                        const tbId = tb.maThongBao || tb.MaThongBao;
                                        const title = tb.tieuDe || tb.TieuDe;
                                        const content = tb.noiDung || tb.NoiDung;
                                        const isRead = readNotificationIds.includes(tbId);
                                        return (
                                            <div key={tbId} onClick={() => { markNotificationAsRead(tbId); setSelectedThongBao(tb); setShowNotificationsDropdown(false); }} style={{ padding: '12px 15px', borderBottom: '1px solid #eee', cursor: 'pointer', backgroundColor: isRead ? '#f8fafc' : 'white' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <h5 style={{ margin: '0 0 5px 0', fontSize: '14px', color: isRead ? '#64748b' : '#1e3c72', fontWeight: isRead ? '500' : '700' }}>
                                                        {title} {isRead && <span style={{ fontSize: '11px', color: '#94a3b8' }}>(Đã xem)</span>}
                                                    </h5>
                                                    <button onClick={(e) => handleDismissNotification(e, tbId)} style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>✕</button>
                                                </div>
                                                <p style={{ margin: 0, fontSize: '13px', color: '#555' }}>{content}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <button onClick={() => { setCurrentView('orders'); fetchUserOrders(); }} style={{ backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        📦 Lịch Sử Đơn Hàng
                    </button>
                    <button
                        onClick={() => {
                            setShowCartModal(true);
                            fetchActivePromos();
                            fetchPromoList();
                            fetchSachAndHot();
                            fetchMemberConfig();
                            fetchUserOrders();
                        }}
                        style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        🛒 Giỏ Hàng ({Array.isArray(cart) ? cart.length : 0})
                    </button>
                    <button onClick={onLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Đăng xuất
                    </button>
                </div>
            </header>

            <CustomerProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
                currentUserId={currentUserId}
                user={user}
                profileInfo={profileInfo}
                setProfileInfo={setProfileInfo}
                diaChiGiaoHang={diaChiGiaoHang}
                setDiaChiGiaoHang={setDiaChiGiaoHang}
                userRankText={userRankText}
                userRankDiscountPct={userRankDiscountPct}
                spentCompletedAmount={spentCompletedAmount}
                memberConfig={{
                    ...(memberConfig || {}),
                    mocMoRong: allMemberTiers.map(t => ({
                        maHang: t.key,
                        tenHang: t.name.replace(/^(🥉|🥈|🥇|👑)\s*Hạng\s*/i, ''),
                        soTienMoc: t.threshold,
                        phanTramGiamHoaDon: t.discount
                    }))
                }}
                onSavedProfile={fetchUserInfoAndAddress}
            />

            <CustomerCartModal
                isOpen={showCartModal}
                onClose={() => setShowCartModal(false)}
                cart={cart}
                setCart={setCart}
                sachList={sachList}
                activePromos={activePromos}
                currentUserId={currentUserId}
                diaChiGiaoHang={diaChiGiaoHang}
                setDiaChiGiaoHang={setDiaChiGiaoHang}
                userRankDiscountPct={userRankDiscountPct}
                onRefreshCart={fetchCartFromDB}
                onAfterCheckout={() => {
                    fetchSachAndHot();
                    fetchUserOrders();
                    setCurrentView('orders');
                }}
            />

            {selectedThongBao && (() => {
                const loai = selectedThongBao.loaiThongBao || selectedThongBao.LoaiThongBao || '';
                const title = (selectedThongBao.tieuDe || selectedThongBao.TieuDe || '').replace(/^(🔥|🎁|📚)\s*/u, '').trim();
                const content = selectedThongBao.noiDung || selectedThongBao.NoiDung || '';
                const matchedPromo = promoList.find(p => (p.tieuDe || p.TieuDe || '').trim() && title.toLowerCase().includes((p.tieuDe || p.TieuDe || '').trim().toLowerCase()));
                const detail = buildPromoDetail(matchedPromo, title, content, selectedThongBao.ngayTao || selectedThongBao.NgayTao, loai === 'SachMoi');

                return (
                    <div onClick={() => setSelectedThongBao(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}>
                        <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                                <h3 style={{ margin: 0, fontSize: '17px', color: '#1e3c72' }}>{detail.tieuDeGoc}</h3>
                                <button onClick={() => setSelectedThongBao(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                            </div>
                            {renderDetailModalContent(detail)}
                            <div style={{ marginTop: '20px', textAlign: 'right' }}>
                                <button onClick={() => setSelectedThongBao(null)} style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng</button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {inspectedPromo && (() => {
                const pId = inspectedPromo.maKhuyenMai ?? inspectedPromo.MaKhuyenMai ?? inspectedPromo.id;
                const detail = buildPromoDetail(inspectedPromo);
                const isFilteringThis = String(selectedPromoId) === String(pId);
                return (
                    <div onClick={() => setInspectedPromo(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}>
                        <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>🎁 {detail.tenChuongTrinh}</h3>
                                <button onClick={() => setInspectedPromo(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                            </div>
                            {renderDetailModalContent(detail)}
                            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                {detail.isActive && (
                                    <button type="button" onClick={() => { setSelectedPromoId(isFilteringThis ? null : pId); setInspectedPromo(null); }} style={{ backgroundColor: isFilteringThis ? '#e2e8f0' : '#15803d', color: isFilteringThis ? '#1e293b' : 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                        {isFilteringThis ? '✕ Bỏ lọc sách này' : '📚 Lọc sách áp dụng'}
                                    </button>
                                )}
                                <button type="button" onClick={() => setInspectedPromo(null)} style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng</button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {currentView === 'orders' ? (
                <OrderHistory user={user} sachList={sachList} />
            ) : (
                <main style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px' }}>
                    <div style={{ backgroundColor: '#2a5298', color: 'white', padding: '30px', borderRadius: '12px', marginBottom: '25px', backgroundImage: 'linear-gradient(to right, #1e3c72, #2a5298)' }}>
                            <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#ffffff', fontWeight: '700' }}>
                                🚀 Khám Phá Tri Thức Mỗi Ngày
                            </h1>
                        <p style={{ margin: '0 0 12px 0', fontSize: '15px', opacity: 0.9 }}>Hơn 1,000+ tựa sách chọn lọc, ưu đãi hấp dẫn cùng trợ lý AI tư vấn thông minh riêng cho bạn.</p>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', fontSize: '13px', backgroundColor: 'rgba(255,255,255,0.12)', padding: '10px 14px', borderRadius: '8px' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                Hạng hiện tại:
                                <span style={rankBadgeStyle}>
                                    {userRankText}{userRankDiscountPct > 0 ? ` (Giảm ${userRankDiscountPct}% HĐ)` : ''}
                                </span>
                            </span>
                            <span>💰 Số tiền đã tiêu: <b>{spentCompletedAmount.toLocaleString()} VNĐ</b></span>
                        </div>
                    </div>

                    {dangApDungPromos.length > 0 && (
                        <section style={{ backgroundColor: 'white', padding: '18px 20px', borderRadius: '10px', marginBottom: '35px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                <h3 style={{ margin: 0, color: '#1e3c72', fontSize: '18px' }}>🎁 Chương Trình Khuyến Mãi Đang Áp Dụng ({dangApDungPromos.length})</h3>
                                {selectedPromo && (
                                    <button type="button" onClick={() => setSelectedPromoId(null)} style={{ backgroundColor: '#e2e8f0', color: '#1e293b', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                        ✕ Bỏ lọc: {selectedPromo.tieuDe || selectedPromo.TieuDe}
                                    </button>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {dangApDungPromos.map(p => {
                                    const pId = p.maKhuyenMai ?? p.MaKhuyenMai ?? p.id;
                                    const isFilteringThis = String(selectedPromoId) === String(pId);
                                    const endRaw = p.ngayKetThuc || p.NgayKetThuc;
                                    return (
                                        <button key={`active-promo-${pId}`} type="button" onClick={() => setInspectedPromo(p)} style={{ backgroundColor: isFilteringThis ? '#15803d' : '#f0fdf4', color: isFilteringThis ? 'white' : '#166534', border: '1px solid #86efac', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontSize: '13px' }}>
                                            <div style={{ fontWeight: 'bold' }}>
                                                {p.tieuDe || p.TieuDe}
                                                <span style={{ backgroundColor: isFilteringThis ? 'rgba(255,255,255,0.25)' : '#22c55e', color: 'white', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', marginLeft: '6px' }}>Đang áp dụng</span>
                                            </div>
                                            <div style={{ fontSize: '12px', marginTop: '3px', opacity: 0.9 }}>
                                                {getPromoBadgeText(p)}
                                                {endRaw ? ` • Hạn: ${new Date(endRaw).toLocaleDateString('vi-VN')}` : ''}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {saleBooks.length > 0 && (
                        <section style={{ marginBottom: '40px' }}>
                            <h3 style={{ color: '#1e3c72', borderLeft: '4px solid #e63946', paddingLeft: '10px', marginBottom: '20px' }}>⚡ Sách Đang Giảm Giá Sốc</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                                {saleBooks.map(sach => renderBookCard(sach, 'sale-'))}
                            </div>
                        </section>
                    )}

                    <section style={{ marginBottom: '40px' }}>
                        <h3 style={{ color: '#1e3c72', borderLeft: '4px solid #ffb703', paddingLeft: '10px', marginBottom: '20px' }}>🔥 Sách Hot Bán Chạy</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                            {hotBooks.map(sach => renderBookCard(sach, 'hot-'))}
                        </div>
                    </section>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                        <h3 style={{ margin: 0, color: '#1e3c72', borderLeft: '4px solid #1e3c72', paddingLeft: '10px' }}>📖 Toàn Bộ Danh Mục Sách</h3>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <input type="text" placeholder="🔍 Tìm kiếm tên sách..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ padding: '8px 12px', width: '220px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} />
                            <select value={selectedTheLoai} onChange={e => setSelectedTheLoai(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                                <option value="All">🏷️ Tất cả thể loại</option>
                                {theLoaiList.map(tl => {
                                    const tlId = tl.maTheLoai || tl.MaTheLoai;
                                    const tlName = tl.tenTheLoai || tl.TenTheLoai;
                                    return <option key={tlId} value={tlName}>{tlName}</option>;
                                })}
                            </select>
                            <select value={selectedTacGia} onChange={e => setSelectedTacGia(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                                <option value="All">✍️ Tất cả tác giả</option>
                                {tacGiaList.map(tg => {
                                    const tgId = tg.maTacGia || tg.MaTacGia;
                                    const tgName = tg.tenTacGia || tg.TenTacGia;
                                    return <option key={tgId} value={tgName}>{tgName}</option>;
                                })}
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                        {filteredSach.map(sach => renderBookCard(sach, ''))}
                    </div>
                </main>
            )}

            <CustomerAiChatWidget
                currentUserId={currentUserId}
                userDisplayName={profileInfo.hoTen}
            />
        </div>
    );
}

export default CustomerDashboard;