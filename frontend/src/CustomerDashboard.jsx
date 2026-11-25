import { useState, useEffect } from 'react';
import OrderHistory from './OrderHistory'; // Nhập component Lịch sử đơn hàng
import { tuVanSachAI } from './api/aiApi';

function CustomerDashboard({ user, onLogout, onSelectSach, cart, setCart }) {
    const [sachList, setSachList] = useState([]);
    const [hotBooks, setHotBooks] = useState([]);
    const [theLoaiList, setTheLoaiList] = useState([]);
    const [tacGiaList, setTacGiaList] = useState([]);
    const [activePromos, setActivePromos] = useState([]);
    const [promoList, setPromoList] = useState([]);
    const [memberConfig, setMemberConfig] = useState(null);
    const [userOrders, setUserOrders] = useState([]);

    // State hồ sơ khách hàng & modal chỉnh sửa hồ sơ
    const [profileInfo, setProfileInfo] = useState({
        hoTen: user?.hoTen || user?.HoTen || 'Khách hàng',
        email: user?.email || user?.Email || '',
        soDienThoai: user?.soDienThoai || user?.SoDienThoai || user?.dienThoai || '',
        diaChi: user?.diaChi || user?.DiaChi || user?.diachi || 'TP. Hồ Chí Minh'
    });
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [profileForm, setProfileForm] = useState({
        hoTen: '',
        soDienThoai: '',
        diaChi: ''
    });
    const [savingProfile, setSavingProfile] = useState(false);

    // State đổi mật khẩu trong modal hồ sơ
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [changingPassword, setChangingPassword] = useState(false);

    // State lọc sách theo chương trình khuyến mãi đang áp dụng & modal xem chi tiết chương trình
    const [selectedPromoId, setSelectedPromoId] = useState(null);
    const [inspectedPromo, setInspectedPromo] = useState(null);

    // State lưu điểm đánh giá trung bình & số lượt đánh giá theo mã sách
    const [bookRatings, setBookRatings] = useState({});
    const [bookReviewCounts, setBookReviewCounts] = useState({});

    const [showCartModal, setShowCartModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [currentView, setCurrentView] = useState('home'); // 'home' hoặc 'orders'

    // State thông báo từ Admin cho khách hàng, chi tiết thông báo, trạng thái đã xem & Bật/Tắt thông báo
    const [thongBaoList, setThongBaoList] = useState([]);
    const [selectedThongBao, setSelectedThongBao] = useState(null);
    const [readNotificationIds, setReadNotificationIds] = useState([]);
    const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
    const [nhanThongBao, setNhanThongBao] = useState(true);

    // State lưu địa chỉ nhận hàng và trạng thái mở khóa chỉnh sửa địa chỉ
    const [diaChiGiaoHang, setDiaChiGiaoHang] = useState(user?.diaChi || user?.DiaChi || user?.diachi || 'TP. Hồ Chí Minh');
    const [isEditingAddress, setIsEditingAddress] = useState(false);

    // State tìm kiếm và lọc
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTheLoai, setSelectedTheLoai] = useState('All');
    const [selectedTacGia, setSelectedTacGia] = useState('All');

    // State cho AI Chat Assistant
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'ai', text: `Xin chào ${user?.hoTen || user?.HoTen || 'Khách hàng'}! Tôi là AI Agent trợ lý tư vấn sách. Bạn đang tìm cuốn sách về chủ đề gì hoặc cần tôi gợi ý dựa trên lịch sử đọc sách không?` }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [sendingChat, setSendingChat] = useState(false);

    const currentUserId = user?.maNguoiDung || user?.MaNguoiDung || 1;
    const [rawUserRank, setRawUserRank] = useState(user?.hangThanhVien || user?.HangThanhVien || 'ChuaCoHang');

    const handleSendChat = async (e) => {
        e.preventDefault();
        const trimmed = inputMessage.trim();
        if (!trimmed || sendingChat) return;

        setMessages(prev => [...prev, { sender: 'user', text: trimmed }]);
        setInputMessage('');
        setSendingChat(true);

        try {
            const res = await tuVanSachAI(currentUserId, trimmed);
            const data = res && typeof res.json === 'function'
                ? await res.json().catch(() => ({}))
                : (res?.data ?? res ?? {});

            const isSuccess = typeof res?.ok === 'boolean' ? res.ok : true;
            const reply = data.cauTraLoi || (isSuccess
                ? 'Xin lỗi, hiện tại tôi chưa thể phản hồi.'
                : `Lỗi từ máy chủ AI: ${data.message || 'Vui lòng thử lại.'}`);

            setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
        } catch (err) {
            console.error("Lỗi gọi AI tư vấn sách:", err);
            setMessages(prev => [...prev, { sender: 'ai', text: 'Lỗi kết nối đến máy chủ tư vấn AI.' }]);
        } finally {
            setSendingChat(false);
        }
    };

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
                // bỏ qua lỗi storage
            }
            return next;
        });
    };

    const spentCompletedAmount = userOrders
        .filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh')
        .reduce((sum, o) => sum + Number(o.tongTien ?? o.TongTien ?? 0), 0);

    const userRank = (() => {
        const b = Number(memberConfig?.mocBac ?? memberConfig?.MocBac ?? 0);
        const v = Number(memberConfig?.mocVang ?? memberConfig?.MocVang ?? 0);

        if (v > 0 && spentCompletedAmount >= v) return 'Vang';
        if (b > 0 && spentCompletedAmount >= b) return 'Bac';
        return 'Dong';
    })();

    const rankLabelMap = {
        Dong: '🥉 Hạng Đồng',
        Bac: '🥈 Hạng Bạc',
        Vang: '🥇 Hạng Vàng',
        ChuaCoHang: '🥉 Hạng Đồng'
    };
    const userRankText = rankLabelMap[userRank] || rankLabelMap[rawUserRank] || '🥉 Hạng Đồng';

    const openProfileModal = () => {
        setProfileForm({
            hoTen: profileInfo.hoTen || user?.hoTen || user?.HoTen || '',
            soDienThoai: profileInfo.soDienThoai || '',
            diaChi: profileInfo.diaChi || diaChiGiaoHang || ''
        });
        setNewPassword('');
        setConfirmPassword('');
        setShowProfileModal(true);
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (savingProfile) return;

        const cleanName = profileForm.hoTen.trim();
        const cleanPhone = profileForm.soDienThoai.trim();
        const cleanAddress = profileForm.diaChi.trim();
        const userEmail = (profileInfo.email || user?.email || user?.Email || '').trim();

        if (!cleanName) {
            alert('Vui lòng nhập họ tên!');
            return;
        }
        if (!userEmail) {
            alert('Không tìm thấy email tài khoản để cập nhật hồ sơ!');
            return;
        }

        setSavingProfile(true);
        const payload = {
            hoTen: cleanName,
            email: userEmail,
            soDienThoai: cleanPhone,
            diaChi: cleanAddress
        };

        try {
            const res = await fetch(`http://127.0.0.1:5019/api/NguoiDung/cap-nhat/${currentUserId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setProfileInfo(prev => ({
                    ...prev,
                    hoTen: cleanName,
                    email: userEmail,
                    soDienThoai: cleanPhone,
                    diaChi: cleanAddress
                }));
                if (cleanAddress) {
                    setDiaChiGiaoHang(cleanAddress);
                }
                setShowProfileModal(false);
                alert('✅ Đã cập nhật hồ sơ thành công!');
                fetchUserInfoAndAddress();
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`⚠️ Cập nhật hồ sơ thất bại: ${errData.message || 'Vui lòng kiểm tra lại API cập nhật người dùng.'}`);
            }
        } catch (err) {
            console.error("Lỗi cập nhật hồ sơ:", err);
            alert('Lỗi kết nối máy chủ khi lưu hồ sơ.');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (changingPassword) return;
        const pw = newPassword.trim();
        const confirmPw = confirmPassword.trim();

        if (pw.length < 4) {
            alert('Mật khẩu mới phải có ít nhất 4 ký tự!');
            return;
        }
        if (pw !== confirmPw) {
            alert('Xác nhận mật khẩu mới không khớp!');
            return;
        }

        setChangingPassword(true);
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/NguoiDung/doi-mat-khau/${currentUserId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ matKhauMoi: pw })
            });

            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setNewPassword('');
                setConfirmPassword('');
                alert('✅ Đổi mật khẩu thành công!');
            } else {
                alert(`⚠️ Đổi mật khẩu thất bại: ${data.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error("Lỗi đổi mật khẩu:", err);
            alert('Lỗi kết nối máy chủ khi đổi mật khẩu.');
        } finally {
            setChangingPassword(false);
        }
    };

    const isRankEligible = (hangApDung) => {
        const target = hangApDung || 'TatCa';
        if (target === 'TatCa') return true;
        return target === userRank;
    };

    const isPromoCurrentlyActive = (promo) => {
        if (!promo) return false;
        const now = new Date();
        const enabled = (promo.dangHoatDong ?? promo.DangHoatDong ?? true) !== false;
        const startRaw = promo.ngayBatDau || promo.NgayBatDau;
        const endRaw = promo.ngayKetThuc || promo.NgayKetThuc;
        const start = startRaw ? new Date(startRaw) : null;
        const end = endRaw ? new Date(endRaw) : null;
        const inTime = (!start || start <= now) && (!end || end >= now);
        return enabled && inTime;
    };

    const isPromoValidForCustomer = (promo) => {
        if (!promo) return false;
        const hang = promo.hangApDung || promo.HangApDung || 'TatCa';
        return isPromoCurrentlyActive(promo) && isRankEligible(hang);
    };

    const getPromoBookIds = (promo) => {
        const dsMaStr = promo?.danhSachMaSach || promo?.DanhSachMaSach || '';
        return dsMaStr
            .split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n));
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
        const hang = promo ? (promo.hangApDung || promo.HangApDung || 'TatCa') : 'TatCa';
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
        if (isNewBook) {
            hinhThucUuDai = 'Sách mới lên kệ';
        } else if (loaiKm === 'MuaXTangY') {
            hinhThucUuDai = `Mua ${soMua} - Tặng ${soTang}`;
        } else if (phanTram) {
            hinhThucUuDai = `Giảm ${phanTram}%`;
        }

        const hangTextMap = {
            TatCa: '🌐 Tất cả khách hàng',
            Dong: '🥉 Hạng Đồng',
            Bac: '🥈 Hạng Bạc',
            Vang: '🥇 Hạng Vàng'
        };

        const isActive = promo ? isPromoCurrentlyActive(promo) : true;

        return {
            tieuDeGoc: title,
            tenChuongTrinh: title,
            hinhThucUuDai,
            isMuaXTangY: loaiKm === 'MuaXTangY',
            tenSachTang,
            noiDung: promo?.moTa || promo?.MoTa || fallbackContent || title,
            tenSachApDung,
            hang,
            hangApDungText: hangTextMap[hang] || hang,
            thoiGianText: tuNgay && denNgay
                ? `${new Date(tuNgay).toLocaleDateString('vi-VN')} - ${new Date(denNgay).toLocaleDateString('vi-VN')}`
                : (fallbackNgayTao ? `Đăng ngày ${new Date(fallbackNgayTao).toLocaleDateString('vi-VN')}` : 'Đang áp dụng'),
            isActive,
            trangThaiText: isActive ? 'Đang áp dụng' : 'Không còn áp dụng'
        };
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
    }, [currentUserId]);

    useEffect(() => {
        fetchThongBaos(userRank);
    }, [currentUserId, userRank]);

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

    const fetchUserOrders = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/DonHang/nguoi-dung/${currentUserId}`);
            if (res.ok) {
                const data = await res.json();
                setUserOrders(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Lỗi tải đơn hàng khách hàng:", err);
        }
    };

    const fetchThongBaos = async (rank = userRank) => {
        try {
            const query = rank ? `?hangThanhVien=${encodeURIComponent(rank)}` : '';
            const res = await fetch(`http://127.0.0.1:5019/api/ThongBao${query}`);
            if (res.ok) {
                const data = await res.json();
                setThongBaoList(data);
            }
        } catch (err) {
            console.error("Lỗi tải thông báo:", err);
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
            console.error("Lỗi tải chương trình khuyến mãi:", err);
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
            console.error("Lỗi tải danh sách khuyến mãi:", err);
        }
    };

    const getThongBaoChiTiet = (tb) => {
        const loai = tb.loaiThongBao || tb.LoaiThongBao || '';
        const title = (tb.tieuDe || tb.TieuDe || '').replace(/^(🔥|🎁|📚)\s*/u, '').trim();
        const content = tb.noiDung || tb.NoiDung || '';
        const ngayTao = tb.ngayTao || tb.NgayTao;

        const matchedPromo = promoList.find(p => {
            const pTitle = (p.tieuDe || p.TieuDe || '').trim();
            return pTitle && title.toLowerCase().includes(pTitle.toLowerCase());
        });

        return buildPromoDetail(matchedPromo, title, content, ngayTao, loai === 'SachMoi');
    };

    const visibleThongBaos = thongBaoList.filter(tb => {
        const detail = getThongBaoChiTiet(tb);
        return detail.hang === 'TatCa' || detail.hang === userRank;
    });

    const handleToggleNotificationSetting = async () => {
        const newState = !nhanThongBao;
        setNhanThongBao(newState);
        try {
            await fetch(`http://127.0.0.1:5019/api/NguoiDung/cap-nhat-thong-bao/${currentUserId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nhanThongBao: newState })
            });
        } catch (err) {
            console.error("Lỗi cập nhật trạng thái thông báo:", err);
        }
    };

    const handleDismissNotification = async (e, maThongBao) => {
        e.stopPropagation();
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/ThongBao/${maThongBao}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setThongBaoList(prev => prev.filter(tb => (tb.maThongBao || tb.MaThongBao) !== maThongBao));
            }
        } catch (err) {
            console.error("Lỗi xóa thông báo:", err);
        }
    };

    useEffect(() => {
        if (sachList.length > 0) {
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
                } catch (err) {
                    console.error("Lỗi tải điểm đánh giá:", err);
                }
            });
        }
    }, [sachList]);

    const renderRatingBadge = (sachId, sach) => {
        const avg = Number(bookRatings[sachId] ?? sach?.averageRating ?? sach?.AverageRating ?? 0);
        const fallbackCount = avg > 0 ? 1 : 0;
        const count = Number(bookReviewCounts[sachId] ?? sach?.totalReviews ?? sach?.TotalReviews ?? fallbackCount);

        if (count <= 0 || avg <= 0) {
            return (
                <div style={{ margin: '4px 0', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                    Chưa có đánh giá
                </div>
            );
        }

        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0', fontSize: '12px' }}>
                <span style={{ color: '#ffc107' }}>{'⭐'.repeat(Math.round(avg))}</span>
                <b style={{ color: '#333', fontSize: '12px' }}>{avg.toFixed(1)} / 5</b>
            </div>
        );
    };

    const fetchUserInfoAndAddress = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/NguoiDung`);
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

                    if (userAddress) {
                        setDiaChiGiaoHang(userAddress);
                    }
                    const rank = currentUser.hangThanhVien || currentUser.HangThanhVien;
                    if (rank) {
                        setRawUserRank(rank);
                    }
                }
            }
        } catch (err) {
            console.error("Không thể tải thông tin khách hàng từ CSDL:", err);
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
            console.error("Lỗi tải giỏ hàng từ CSDL:", err);
        }
    };

    const fetchSachAndHot = async () => {
        try {
            const resSach = await fetch('http://127.0.0.1:5019/api/Sach/chi-tiet');
            const sachData = await resSach.json();
            setSachList(sachData);

            const resHot = await fetch('http://127.0.0.1:5019/api/Sach/sach-hot');
            const hotData = await resHot.json();
            if (hotData && hotData.length > 0) {
                setHotBooks(hotData);
            } else {
                setHotBooks(sachData.slice(0, 3));
            }
        } catch (err) {
            console.error("Lỗi tải danh sách sách:", err);
        }
    };

    const fetchTheLoaiAndTacGia = () => {
        fetch('http://127.0.0.1:5019/api/TheLoai')
            .then(res => res.json())
            .then(data => setTheLoaiList(data))
            .catch(err => console.log(err));

        fetch('http://127.0.0.1:5019/api/TacGia')
            .then(res => res.json())
            .then(data => setTacGiaList(data))
            .catch(err => console.log(err));
    };

    const handleBookClick = (id) => {
        if (onSelectSach) {
            onSelectSach(id);
        }
    };

    const handleAddToCart = async (e, sach) => {
        e.stopPropagation();
        const bookId = sach.maSach || sach.MaSach;
        const bookTitle = sach.tieuDe || sach.TieuDe;

        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/them', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    maNguoiDung: currentUserId,
                    maSach: bookId,
                    soLuong: 1
                })
            });

            if (res.ok) {
                await fetchCartFromDB();
                alert(`Đã thêm 1 cuốn "${bookTitle}" vào giỏ hàng!`);
            } else {
                alert('Không thể thêm sách vào giỏ hàng.');
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối máy chủ.');
        }
    };

    const handleUpdateCartQty = async (maSach, delta) => {
        const item = cart.find(i => (i.maSach || i.MaSach) === maSach);
        if (!item) return;

        const currentQty = item.soLuong || item.SoLuong || 1;
        const newQty = currentQty + delta;

        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/cap-nhat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    maNguoiDung: currentUserId,
                    maSach: maSach,
                    soLuong: newQty
                })
            });

            if (res.ok) {
                await fetchCartFromDB();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleRemoveItem = async (maSach) => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/cap-nhat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    maNguoiDung: currentUserId,
                    maSach: maSach,
                    soLuong: 0
                })
            });

            if (res.ok) {
                await fetchCartFromDB();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const getEffectiveItemPrice = (item) => {
        const giaBan = Number(item.giaBan ?? item.GiaBan ?? 0);
        const giaKm = Number(item.giaKhuyenMai ?? item.GiaKhuyenMai ?? 0);
        if (giaKm > 0 && giaKm < giaBan) return giaKm;
        return giaBan;
    };

    const totalAmount = cart.reduce((sum, item) => {
        const price = getEffectiveItemPrice(item);
        const qty = Number(item.soLuong ?? item.SoLuong ?? 0);
        return sum + (price * qty);
    }, 0);

    const giftItems = (() => {
        if (!Array.isArray(cart) || cart.length === 0 || !Array.isArray(activePromos)) return [];

        const cartBookIds = cart.map(item => Number(item.maSach ?? item.MaSach));

        const eligibleMuaXTangY = activePromos.filter(p => {
            const loai = p.loaiKhuyenMai || p.LoaiKhuyenMai;
            const mua = Number(p.soLuongMua ?? p.SoLuongMua ?? 0);
            const tang = Number(p.soLuongTang ?? p.SoLuongTang ?? 0);
            return loai === 'MuaXTangY' && mua > 0 && tang > 0 && isPromoValidForCustomer(p);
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

        const eligibleQty = cart.reduce((sum, item) => {
            const bookId = Number(item.maSach ?? item.MaSach);
            if (allowedIds.length > 0 && !allowedIds.includes(bookId)) return sum;
            return sum + Number(item.soLuong ?? item.SoLuong ?? 0);
        }, 0);

        const sets = Math.floor(eligibleQty / x);
        const giftQty = sets * y;
        if (giftQty <= 0) return [];

        const giftBook = sachList.find(s => Number(s.maSach ?? s.MaSach) === maSachTang)
            || cart.find(item => {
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

    const handleCheckout = async () => {
        if (cart.length === 0) {
            alert('Giỏ hàng của bạn đang trống!');
            return;
        }

        const chiTietDonHangs = [
            ...cart.map(item => ({
                maSach: item.maSach || item.MaSach,
                soLuong: item.soLuong || item.SoLuong,
                giaMua: getEffectiveItemPrice(item)
            })),
            ...giftItems.map(g => ({
                maSach: g.maSach,
                soLuong: g.soLuongTang,
                giaMua: 0
            }))
        ];

        const payload = {
            maNguoiDung: currentUserId,
            tongTien: totalAmount,
            phuongThucThanhToan: paymentMethod,
            diaChiGiaoHang: diaChiGiaoHang.trim() ? diaChiGiaoHang : "TP. Hồ Chí Minh",
            chiTietDonHangs
        };

        try {
            const res = await fetch('http://127.0.0.1:5019/api/DonHang/tao-don-hang', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                const methodLabel = paymentMethod === 'CHUYEN_KHOAN' ? 'Chuyển khoản ngân hàng' : 'COD';
                alert(`🎉 Đặt hàng thành công! Mã đơn hàng: #${data.maDonHang || data.MaDonHang || 'OK'} (${methodLabel})`);

                await fetch(`http://127.0.0.1:5019/api/GioHang/xoa/${currentUserId}`, { method: 'DELETE' });

                setCart([]);
                setPaymentMethod('COD');
                setShowCartModal(false);
                fetchSachAndHot();
                fetchUserOrders();
                setCurrentView('orders');
            } else {
                const errData = await res.json();
                alert(`⚠️ Đặt hàng thất bại: ${errData.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const selectedPromo = promoList.find(
        p => String(p.maKhuyenMai ?? p.MaKhuyenMai ?? p.id) === String(selectedPromoId)
    );
    const selectedPromoBookIds = selectedPromo ? getPromoBookIds(selectedPromo) : [];

    const filteredSach = sachList.filter(s => {
        const id = Number(s.maSach || s.MaSach);
        const title = s.tieuDe || s.TieuDe || '';
        const category = s.tenTheLoai || s.TenTheLoai || '';
        const author = s.tenTacGia || s.TenTacGia || '';

        const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTheLoai = selectedTheLoai === 'All' || category === selectedTheLoai;
        const matchesTacGia = selectedTacGia === 'All' || author === selectedTacGia;
        const matchesPromo =
            !selectedPromo ||
            selectedPromoBookIds.length === 0 ||
            selectedPromoBookIds.includes(id);

        return matchesSearch && matchesTheLoai && matchesTacGia && matchesPromo;
    });

    const saleBooks = sachList.filter(s => {
        const giaBan = s.giaBan || s.GiaBan || 0;
        const giaKm = s.giaKhuyenMai || s.GiaKhuyenMai || 0;
        return giaKm && giaKm < giaBan;
    });

    const cartItemCount = Array.isArray(cart) ? cart.length : 0;

    const unreadCount = visibleThongBaos.filter(tb => {
        const tbId = tb.maThongBao || tb.MaThongBao;
        return !readNotificationIds.includes(tbId);
    }).length;

    const dangApDungPromos = promoList.filter(
        p => isPromoCurrentlyActive(p) && isRankEligible(p.hangApDung || p.HangApDung)
    );

    const renderDetailModalContent = (detail) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: '#334155' }}>
            <div>
                <b>📌 Trạng thái:</b>{' '}
                <span style={{ color: detail.isActive ? '#15803d' : '#dc2626', fontWeight: 'bold' }}>
                    {detail.trangThaiText}
                </span>
            </div>
            <div><b>🏷️ Tên chương trình / tiêu đề:</b> {detail.tenChuongTrinh}</div>
            <div><b>🎁 Hình thức ưu đãi:</b> <span style={{ color: '#e63946', fontWeight: 'bold' }}>{detail.hinhThucUuDai}</span></div>
            <div><b>🕒 Thời gian áp dụng:</b> {detail.thoiGianText}</div>
            <div><b>👑 Đối tượng áp dụng:</b> {detail.hangApDungText}</div>

            <div>
                <b>📚 Sách áp dụng:</b>
                {detail.tenSachApDung.length > 0 ? (
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                        {detail.tenSachApDung.map((bookName, idx) => (
                            <li key={idx} style={{ marginBottom: '4px', fontWeight: '500' }}>{bookName}</li>
                        ))}
                    </ul>
                ) : (
                    <span style={{ color: '#64748b', marginLeft: '6px' }}>Áp dụng chung toàn bộ danh mục</span>
                )}
            </div>

            {detail.isMuaXTangY && (
                <div>
                    <b>🎁 Sách tặng:</b>{' '}
                    <span style={{ color: '#15803d', fontWeight: '600' }}>
                        {detail.tenSachTang || 'Tự động theo sách áp dụng'}
                    </span>
                </div>
            )}

            <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '4px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '4px' }}>Nội dung chi tiết:</div>
                <div style={{ lineHeight: '1.5' }}>{detail.noiDung}</div>
            </div>
        </div>
    );

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '50px', position: 'relative' }}>
            {/* Header */}
            <header style={{ backgroundColor: '#1e3c72', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h2
                    style={{
                        margin: 0,
                        fontSize: '20px',
                        cursor: 'pointer',
                        color: '#ffffff'
                    }}
                    onClick={() => setCurrentView('home')}
                >
                    📚 Cửa Hàng Sách Trực Tuyến
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                    <span>
                        Xin chào, <b>{profileInfo.hoTen}</b>
                    </span>

                    <button
                        type="button"
                        onClick={openProfileModal}
                        style={{
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: '1px solid rgba(255,255,255,0.35)',
                            padding: '8px 13px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        👤 Hồ Sơ
                    </button>

                    {/* Nút Chuông Thông Báo */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => {
                                const nextOpen = !showNotificationsDropdown;
                                setShowNotificationsDropdown(nextOpen);
                                if (nextOpen) {
                                    fetchThongBaos(userRank);
                                    fetchPromoList();
                                    fetchSachAndHot();
                                }
                            }}
                            style={{ backgroundColor: '#4a5568', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            🔔 Thông Báo
                            {nhanThongBao && unreadCount > 0 && (
                                <span style={{ backgroundColor: '#e63946', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '11px' }}>
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Dropdown Hộp Thoại Thông Báo */}
                        {showNotificationsDropdown && (
                            <div style={{ position: 'absolute', right: 0, top: '40px', width: '320px', backgroundColor: 'white', color: '#333', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', zIndex: 1000, overflow: 'hidden', border: '1px solid #ddd' }}>
                                <div style={{ backgroundColor: '#1e3c72', color: 'white', padding: '10px 15px', fontWeight: 'bold', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>📢 Thông Báo Mới Từ Admin</span>
                                    <button onClick={() => setShowNotificationsDropdown(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                                </div>

                                <div style={{ padding: '10px 15px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: '#333', fontWeight: '500' }}>Nhận thông báo từ cửa hàng</span>
                                    <button
                                        onClick={handleToggleNotificationSetting}
                                        style={{
                                            backgroundColor: nhanThongBao ? '#28a745' : '#6c757d',
                                            color: 'white',
                                            border: 'none',
                                            padding: '4px 12px',
                                            borderRadius: '15px',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            fontWeight: 'bold'
                                        }}>
                                        {nhanThongBao ? 'Đang Bật ✓' : 'Đã Tắt ✕'}
                                    </button>
                                </div>

                                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                                    {!nhanThongBao ? (
                                        <p style={{ padding: '20px', textAlign: 'center', color: '#666', margin: 0, fontSize: '13px' }}>Bạn đã tắt tính năng nhận thông báo.</p>
                                    ) : visibleThongBaos.length === 0 ? (
                                        <p style={{ padding: '20px', textAlign: 'center', color: '#666', margin: 0, fontSize: '13px' }}>Không có thông báo nào mới.</p>
                                    ) : (
                                        visibleThongBaos.map(tb => {
                                            const tbId = tb.maThongBao || tb.MaThongBao;
                                            const title = tb.tieuDe || tb.TieuDe;
                                            const content = tb.noiDung || tb.NoiDung;
                                            const isRead = readNotificationIds.includes(tbId);
                                            return (
                                                <div
                                                    key={tbId}
                                                    onClick={() => {
                                                        markNotificationAsRead(tbId);
                                                        setSelectedThongBao(tb);
                                                        setShowNotificationsDropdown(false);
                                                    }}
                                                    style={{ padding: '12px 15px', borderBottom: '1px solid #eee', position: 'relative', cursor: 'pointer', backgroundColor: isRead ? '#f8fafc' : 'white' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <h5 style={{ margin: '0 0 5px 0', fontSize: '14px', color: isRead ? '#64748b' : '#1e3c72', fontWeight: isRead ? '500' : '700' }}>
                                                            {title} {isRead && <span style={{ fontSize: '11px', color: '#94a3b8' }}>(Đã xem)</span>}
                                                        </h5>
                                                        <button
                                                            onClick={(e) => handleDismissNotification(e, tbId)}
                                                            title="Không xem nữa"
                                                            style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                                            ✕
                                                        </button>
                                                    </div>
                                                    <p style={{ margin: 0, fontSize: '13px', color: '#555', lineHeight: '1.4' }}>{content}</p>
                                                    <span style={{ fontSize: '11px', color: '#2563eb', fontWeight: '600', display: 'inline-block', marginTop: '4px' }}>
                                                        Bấm để xem chi tiết →
                                                    </span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <button onClick={() => { setCurrentView('orders'); fetchUserOrders(); }} style={{ backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        📦 Lịch Sử Đơn Hàng
                    </button>

                    <button onClick={() => { setShowCartModal(true); fetchActivePromos(); fetchPromoList(); fetchSachAndHot(); fetchMemberConfig(); fetchUserOrders(); }} style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        🛒 Giỏ Hàng ({cartItemCount})
                    </button>

                    <button onClick={onLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Đăng xuất</button>
                </div>
            </header>

            {/* Modal Hồ Sơ Khách Hàng (Hạng thành viên, Số tiền đã tiêu, Chỉnh sửa hồ sơ & Đổi mật khẩu) */}
            {showProfileModal && (
                <div
                    onClick={() => setShowProfileModal(false)}
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '460px', maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>👤 Hồ Sơ Khách Hàng</h3>
                            <button
                                type="button"
                                onClick={() => setShowProfileModal(false)}
                                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 14px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <div>
                                <div style={{ fontSize: '12px', color: '#64748b' }}>Hạng thành viên</div>
                                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#1e3c72', marginTop: '2px' }}>{userRankText}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '12px', color: '#64748b' }}>Số tiền đã tiêu (đơn hoàn thành)</div>
                                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#15803d', marginTop: '2px' }}>
                                    {spentCompletedAmount.toLocaleString()} VNĐ
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                                    Họ và tên
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.hoTen}
                                    onChange={(e) => setProfileForm(prev => ({ ...prev, hoTen: e.target.value }))}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                                    Số điện thoại
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.soDienThoai}
                                    onChange={(e) => setProfileForm(prev => ({ ...prev, soDienThoai: e.target.value }))}
                                    placeholder="Nhập số điện thoại..."
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                                    Địa chỉ giao hàng
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.diaChi}
                                    onChange={(e) => setProfileForm(prev => ({ ...prev, diaChi: e.target.value }))}
                                    placeholder="Nhập địa chỉ nhận hàng..."
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowProfileModal(false)}
                                    style={{ backgroundColor: '#e2e8f0', color: '#1e293b', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingProfile}
                                    style={{ backgroundColor: savingProfile ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    {savingProfile ? 'Đang lưu...' : 'Lưu hồ sơ'}
                                </button>
                            </div>
                        </form>

                        {/* Đổi mật khẩu */}
                        <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '18px', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e3c72' }}>🔐 Đổi mật khẩu</div>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Mật khẩu mới (ít nhất 4 ký tự)..."
                                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                            />
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder="Nhập lại mật khẩu mới..."
                                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    type="button"
                                    onClick={handleChangePassword}
                                    disabled={changingPassword}
                                    style={{ backgroundColor: changingPassword ? '#94a3b8' : '#0f766e', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                                >
                                    {changingPassword ? 'Đang đổi...' : 'Đổi mật khẩu'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Chi Tiết Thông Báo */}
            {selectedThongBao && (() => {
                const detail = getThongBaoChiTiet(selectedThongBao);
                return (
                    <div
                        onClick={() => setSelectedThongBao(null)}
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                                <h3 style={{ margin: 0, fontSize: '17px', color: '#1e3c72' }}>{detail.tieuDeGoc}</h3>
                                <button
                                    onClick={() => setSelectedThongBao(null)}
                                    style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                                >
                                    ✕
                                </button>
                            </div>

                            {renderDetailModalContent(detail)}

                            <div style={{ marginTop: '20px', textAlign: 'right' }}>
                                <button
                                    onClick={() => setSelectedThongBao(null)}
                                    style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Modal Chi Tiết Chương Trình Khuyến Mãi khi bấm vào từng thẻ */}
            {inspectedPromo && (() => {
                const pId = inspectedPromo.maKhuyenMai ?? inspectedPromo.MaKhuyenMai ?? inspectedPromo.id;
                const detail = buildPromoDetail(inspectedPromo);
                const isFilteringThis = String(selectedPromoId) === String(pId);

                return (
                    <div
                        onClick={() => setInspectedPromo(null)}
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>
                                    🎁 {detail.tenChuongTrinh}
                                </h3>
                                <button
                                    onClick={() => setInspectedPromo(null)}
                                    style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                                >
                                    ✕
                                </button>
                            </div>

                            {renderDetailModalContent(detail)}

                            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                                {detail.isActive && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedPromoId(isFilteringThis ? null : pId);
                                            setInspectedPromo(null);
                                        }}
                                        style={{
                                            backgroundColor: isFilteringThis ? '#e2e8f0' : '#15803d',
                                            color: isFilteringThis ? '#1e293b' : 'white',
                                            border: 'none',
                                            padding: '8px 14px',
                                            borderRadius: '6px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {isFilteringThis ? '✕ Bỏ lọc sách này' : '📚 Lọc sách áp dụng'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setInspectedPromo(null)}
                                    style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Main Content / Order History View */}
            {currentView === 'orders' ? (
                <OrderHistory user={user} sachList={sachList} />
            ) : (
                <main style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px' }}>
                    {/* 1. Banner */}
                    <div style={{ backgroundColor: '#2a5298', color: 'white', padding: '30px', borderRadius: '12px', marginBottom: '25px', backgroundImage: 'linear-gradient(to right, #1e3c72, #2a5298)', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                        <h1 style={{ margin: '0 0 10px 0', fontSize: '28px' }}>🚀 Khám Phá Tri Thức Mỗi Ngày</h1>
                        <p style={{ margin: '0 0 12px 0', fontSize: '15px', opacity: 0.9 }}>Hơn 1,000+ tựa sách chọn lọc, ưu đãi hấp dẫn cùng trợ lý AI tư vấn thông minh riêng cho bạn.</p>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', backgroundColor: 'rgba(255,255,255,0.12)', padding: '10px 14px', borderRadius: '8px' }}>
                            <span>👑 Hạng hiện tại: <b>{userRankText}</b></span>
                            <span>💰 Số tiền đã tiêu: <b>{spentCompletedAmount.toLocaleString()} VNĐ</b></span>
                        </div>
                    </div>

                    {/* 1.1. Chương Trình Khuyến Mãi Đang Áp Dụng */}
                    {dangApDungPromos.length > 0 && (
                        <section style={{ backgroundColor: 'white', padding: '18px 20px', borderRadius: '10px', marginBottom: '35px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                <h3 style={{ margin: 0, color: '#1e3c72', fontSize: '18px' }}>
                                    🎁 Chương Trình Khuyến Mãi Đang Áp Dụng ({dangApDungPromos.length})
                                </h3>
                                {selectedPromo && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedPromoId(null)}
                                        style={{ backgroundColor: '#e2e8f0', color: '#1e293b', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                                    >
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
                                        <button
                                            key={`active-promo-${pId}`}
                                            type="button"
                                            onClick={() => setInspectedPromo(p)}
                                            style={{
                                                backgroundColor: isFilteringThis ? '#15803d' : '#f0fdf4',
                                                color: isFilteringThis ? 'white' : '#166534',
                                                border: '1px solid #86efac',
                                                padding: '8px 14px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                fontSize: '13px'
                                            }}
                                        >
                                            <div style={{ fontWeight: 'bold' }}>
                                                {p.tieuDe || p.TieuDe}{' '}
                                                <span style={{ backgroundColor: isFilteringThis ? 'rgba(255,255,255,0.25)' : '#22c55e', color: 'white', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', marginLeft: '6px' }}>
                                                    Đang áp dụng
                                                </span>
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

                    {/* 2. Sách Giảm Giá */}
                    {saleBooks.length > 0 && (
                        <section style={{ marginBottom: '40px' }}>
                            <h3 style={{ color: '#1e3c72', borderLeft: '4px solid #e63946', paddingLeft: '10px', marginBottom: '20px' }}>⚡ Sách Đang Giảm Giá Sốc</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                                {saleBooks.map(sach => {
                                    const id = sach.maSach || sach.MaSach;
                                    const title = sach.tieuDe || sach.TieuDe;
                                    const author = sach.tenTacGia || sach.TenTacGia;
                                    const price = sach.giaBan || sach.GiaBan;
                                    const salePrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                                    const cover = sach.anhBia || sach.AnhBia;
                                    const viewCount = sach.soLuotXem !== undefined ? sach.soLuotXem : (sach.SoLuotXem || 0);
                                    const soldCount = sach.tongSoLuongBan !== undefined ? sach.tongSoLuongBan : (sach.TongSoLuongBan || 0);
                                    const percent = Math.round(((price - salePrice) / price) * 100);

                                    return (
                                        <div key={`sale-${id}`} onClick={() => handleBookClick(id)} style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', border: '1px solid #ffccd5', cursor: 'pointer' }}>
                                            <div style={{ backgroundColor: '#ffe5ec', color: '#d90429', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>⚡ GIẢM GIÁ {percent}%</div>
                                            <div style={{ height: '180px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                                {cover ? <img src={cover.startsWith('http') ? cover : `/${cover}`} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>Chưa có ảnh bìa</span>}
                                            </div>
                                            <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div>
                                                    <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', height: '40px', overflow: 'hidden' }}>{title}</h4>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Thể loại: <b>{sach.tenTheLoai || sach.TenTheLoai || 'Chưa phân loại'}</b></p>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tác giả: <b>{author || 'Chưa rõ'}</b></p>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>👀 Lượt xem: <b>{viewCount}</b></p>
                                                    <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>🛍️ Đã bán: <b>{soldCount} cuốn</b></p>

                                                    {renderRatingBadge(id, sach)}

                                                    <div style={{ margin: '6px 0', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                                        <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '12px' }}>{price?.toLocaleString()} đ</span>
                                                        <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '16px' }}>{salePrice?.toLocaleString()} VNĐ</span>
                                                    </div>
                                                </div>
                                                <button onClick={(e) => handleAddToCart(e, sach)} style={{ width: '100%', backgroundColor: '#007bff', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }}>
                                                    🛒 Thêm vào giỏ hàng
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* 3. Sách Hot */}
                    <section style={{ marginBottom: '40px' }}>
                        <h3 style={{ color: '#1e3c72', borderLeft: '4px solid #ffb703', paddingLeft: '10px', marginBottom: '20px' }}>🔥 Sách Hot Bán Chạy</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                            {hotBooks.map(sach => {
                                const id = sach.maSach || sach.MaSach;
                                const title = sach.tieuDe || sach.TieuDe;
                                const author = sach.tenTacGia || sach.TenTacGia;
                                const price = sach.giaBan || sach.GiaBan;
                                const salePrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                                const cover = sach.anhBia || sach.AnhBia;
                                const sold = sach.tongSoLuongBan || sach.TongSoLuongBan || 0;
                                const viewCount = sach.soLuotXem !== undefined ? sach.soLuotXem : (sach.SoLuotXem || 0);

                                return (
                                    <div key={`hot-${id}`} onClick={() => handleBookClick(id)} style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', border: '1px solid #ffe8d6', cursor: 'pointer' }}>
                                        <div style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '4px 10px', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>🔥 TOP BÁN CHẠY ({sold} đã bán)</div>
                                        <div style={{ height: '180px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                            {cover ? <img src={cover.startsWith('http') ? cover : `/${cover}`} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>Chưa có ảnh bìa</span>}
                                        </div>
                                        <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                            <div>
                                                <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', height: '40px', overflow: 'hidden' }}>{title}</h4>
                                                <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Thể loại: <b>{sach.tenTheLoai || sach.TenTheLoai || 'Chưa phân loại'}</b></p>
                                                <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tác giả: <b>{author || 'Chưa rõ'}</b></p>
                                                <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>👀 Lượt xem: <b>{viewCount}</b></p>
                                                <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>🛍️ Đã bán: <b>{sold} cuốn</b></p>

                                                {renderRatingBadge(id, sach)}

                                                {salePrice && salePrice < price ? (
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
                            })}
                        </div>
                    </section>

                    {/* 4. Danh mục sách */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                        <h3 style={{ margin: 0, color: '#1e3c72', borderLeft: '4px solid #1e3c72', paddingLeft: '10px' }}>📖 Toàn Bộ Danh Mục Sách</h3>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <input
                                type="text"
                                placeholder="🔍 Tìm kiếm tên sách..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ padding: '8px 12px', width: '220px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}
                            />
                            <select
                                value={selectedTheLoai}
                                onChange={e => setSelectedTheLoai(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none', backgroundColor: 'white' }}
                            >
                                <option value="All">🏷️ Tất cả thể loại</option>
                                {theLoaiList.map(tl => {
                                    const tlId = tl.maTheLoai || tl.MaTheLoai;
                                    const tlName = tl.tenTheLoai || tl.TenTheLoai;
                                    return <option key={tlId} value={tlName}>{tlName}</option>;
                                })}
                            </select>
                            <select
                                value={selectedTacGia}
                                onChange={e => setSelectedTacGia(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none', backgroundColor: 'white' }}
                            >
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
                        {filteredSach.map(sach => {
                            const id = sach.maSach || sach.MaSach;
                            const title = sach.tieuDe || sach.TieuDe;
                            const category = sach.tenTheLoai || sach.TenTheLoai;
                            const author = sach.tenTacGia || sach.TenTacGia;
                            const price = sach.giaBan || sach.GiaBan;
                            const salePrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                            const stock = sach.soLuongTon || sach.SoLuongTon;
                            const cover = sach.anhBia || sach.AnhBia;
                            const viewCount = sach.soLuotXem !== undefined ? sach.soLuotXem : (sach.SoLuotXem || 0);
                            const soldCount = sach.tongSoLuongBan !== undefined ? sach.tongSoLuongBan : (sach.TongSoLuongBan || 0);

                            return (
                                <div key={id} onClick={() => handleBookClick(id)} style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', border: '1px solid #eaeaea', cursor: 'pointer' }}>
                                    <div style={{ height: '180px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                        {cover ? <img src={cover.startsWith('http') ? cover : `/${cover}`} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>Chưa có ảnh bìa</span>}
                                    </div>
                                    <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', height: '40px', overflow: 'hidden' }}>{title}</h4>
                                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Thể loại: <b>{category || 'Chưa phân loại'}</b></p>
                                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tác giả: <b>{author || 'Chưa rõ'}</b></p>
                                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>👀 Lượt xem: <b>{viewCount}</b></p>
                                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#444' }}>🛍️ Đã bán: <b>{soldCount} cuốn</b></p>

                                            {renderRatingBadge(id, sach)}

                                            <p style={{ margin: '3px 0', fontSize: '13px', color: '#666' }}>Tồn kho: <b>{stock}</b></p>
                                            {salePrice && salePrice < price ? (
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
                        })}
                    </div>
                </main>
            )}

            {/* Modal Giỏ Hàng */}
            {showCartModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: 'white', padding: '22px 26px', borderRadius: '10px', width: '550px', maxWidth: '94vw', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 14px 0', color: '#1e3c72' }}>🛒 Giỏ Hàng Của Bạn</h3>
                        {cart.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#666' }}>Giỏ hàng đang trống.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {cart.map(item => {
                                    const id = item.maSach || item.MaSach;
                                    const title = item.tieuDe || item.TieuDe;
                                    const price = getEffectiveItemPrice(item);
                                    const qty = item.soLuong || item.SoLuong || 1;

                                    return (
                                        <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
                                            <div style={{ flex: 1 }}>
                                                <h4 style={{ margin: 0, fontSize: '14px' }}>{title}</h4>
                                                <span style={{ fontSize: '13px', color: '#e63946', fontWeight: 'bold' }}>{price.toLocaleString()} VNĐ</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 12px' }}>
                                                <button onClick={() => handleUpdateCartQty(id, -1)} style={{ padding: '2px 8px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
                                                <span style={{ fontWeight: 'bold', fontSize: '13px' }}>{qty}</span>
                                                <button onClick={() => handleUpdateCartQty(id, 1)} style={{ padding: '2px 8px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                                            </div>
                                            <b style={{ width: '90px', textAlign: 'right', fontSize: '14px' }}>{(price * qty).toLocaleString()} đ</b>
                                            <button onClick={() => handleRemoveItem(id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginLeft: '10px', fontWeight: 'bold' }}>
                                                🗑️ Xóa
                                            </button>
                                        </div>
                                    );
                                })}

                                {giftItems.length > 0 && (
                                    <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 12px' }}>
                                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#15803d', marginBottom: '4px' }}>
                                            🎁 Quà Tặng Kèm Theo ({giftItems[0].tenChuongTrinh}):
                                        </div>
                                        {giftItems.map(g => (
                                            <div key={`gift-${g.maSach}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#166534', padding: '2px 0' }}>
                                                <span>• <b>{g.tieuDe}</b> (x{g.soLuongTang} cuốn)</span>
                                                <b>0 VNĐ</b>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div style={{ backgroundColor: '#f8f9fa', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                        <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#333' }}>📍 Địa chỉ nhận hàng:</label>
                                        {!isEditingAddress ? (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingAddress(true)}
                                                style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                                ✏️ Sửa địa chỉ
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingAddress(false)}
                                                style={{ background: 'none', border: 'none', color: '#28a745', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                                ✔ Xong
                                            </button>
                                        )}
                                    </div>

                                    {!isEditingAddress ? (
                                        <div style={{ fontSize: '14px', color: '#333', padding: '4px 0', fontWeight: '500' }}>
                                            {diaChiGiaoHang || 'Chưa có địa chỉ trong hệ thống'}
                                        </div>
                                    ) : (
                                        <div>
                                            <input
                                                type="text"
                                                value={diaChiGiaoHang}
                                                onChange={e => setDiaChiGiaoHang(e.target.value)}
                                                placeholder="Nhập địa chỉ nhận hàng mới..."
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none', boxSizing: 'border-box', marginTop: '4px', backgroundColor: 'white' }}
                                            />
                                            <span style={{ fontSize: '11px', color: '#666', marginTop: '3px', display: 'block' }}>* Nhập địa chỉ mới bạn muốn nhận hàng cho đơn này.</span>
                                        </div>
                                    )}
                                </div>

                                {/* Phương thức thanh toán */}
                                <div style={{ backgroundColor: '#f8f9fa', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#333', marginBottom: '6px' }}>
                                        💳 Phương thức thanh toán:
                                    </div>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', cursor: 'pointer', fontSize: '13px', color: '#334155' }}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="COD"
                                            checked={paymentMethod === 'COD'}
                                            onChange={e => setPaymentMethod(e.target.value)}
                                        />
                                        <span>Thanh toán khi nhận hàng (COD)</span>
                                    </label>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#334155' }}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="CHUYEN_KHOAN"
                                            checked={paymentMethod === 'CHUYEN_KHOAN'}
                                            onChange={e => setPaymentMethod(e.target.value)}
                                        />
                                        <span>Chuyển khoản ngân hàng</span>
                                    </label>

                                    {paymentMethod === 'CHUYEN_KHOAN' && (
                                        <div style={{ marginTop: '8px', padding: '8px 10px', backgroundColor: 'white', borderRadius: '6px', border: '1px dashed #cbd5e1', fontSize: '12px', color: '#334155' }}>
                                            <div>Ngân hàng: <b>MB Bank</b> - STK: <b>0123456789</b></div>
                                            <div>Số tiền: <b style={{ color: '#e63946' }}>{totalAmount.toLocaleString()} VNĐ</b></div>
                                            <div style={{ color: '#64748b', marginTop: '2px' }}>
                                                Bấm <b>Xác Nhận Đặt Hàng</b> để hoàn tất đơn.
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '16px', borderTop: '2px solid #eee', paddingTop: '8px' }}>
                                    <b>Tổng tiền:</b>
                                    <b style={{ color: '#e63946' }}>{totalAmount.toLocaleString()} VNĐ</b>
                                </div>
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                            <button onClick={handleCheckout} style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Xác Nhận Đặt Hàng</button>
                            <button onClick={() => setShowCartModal(false)} style={{ flex: '1', backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Nút nổi & Khung AI Chat Assistant */}
            <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1150 }}>
                {chatOpen ? (
                    <div style={{ width: '340px', maxWidth: '92vw', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.22)', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ backgroundColor: '#1e3c72', color: 'white', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                            <span>🤖 AI Agent Tư Vấn Sách</span>
                            <button
                                type="button"
                                onClick={() => setChatOpen(false)}
                                style={{ background: 'none', border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ maxHeight: '280px', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f8fafc' }}>
                            {messages.map((m, idx) => {
                                const displayText = m.sender === 'ai'
                                    ? (() => {
                                        let text = m.text
                                            .replaceAll('**', '')
                                            .replace(/^\|[-:\s|]+\|$/gm, '')
                                            .replace(/^>\s*/gm, '');

                                        if (text.includes('|')) {
                                            text = text
                                                .split('\n')
                                                .map(line => {
                                                    const trimmed = line.trim();
                                                    if (!trimmed.startsWith('|')) return trimmed;
                                                    const cols = trimmed
                                                        .split('|')
                                                        .map(c => c.trim())
                                                        .filter(Boolean);
                                                    if (cols.length === 0) return '';
                                                    if (/^tên\s*sách/i.test(cols[0])) return '';
                                                    if (cols.length >= 3) {
                                                        return `📚 ${cols[0]}\n💰 Giá: ${cols[1]}\n💡 Lý do: ${cols.slice(2).join(' - ')}`;
                                                    }
                                                    if (cols.length === 2) {
                                                        return `📚 ${cols[0]} — ${cols[1]}`;
                                                    }
                                                    return `• ${cols[0]}`;
                                                })
                                                .filter(Boolean)
                                                .join('\n\n');
                                        }

                                        return text.replace(/\n{3,}/g, '\n\n').trim();
                                    })()
                                    : m.text;

                                return (
                                    <div
                                        key={idx}
                                        style={{
                                            alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                                            backgroundColor: m.sender === 'user' ? '#1e3c72' : 'white',
                                            color: m.sender === 'user' ? 'white' : '#1e293b',
                                            border: m.sender === 'user' ? 'none' : '1px solid #e2e8f0',
                                            padding: '8px 12px',
                                            borderRadius: '10px',
                                            maxWidth: '85%',
                                            fontSize: '13px',
                                            lineHeight: '1.45',
                                            whiteSpace: 'pre-line'
                                        }}
                                    >
                                        {displayText}
                                    </div>
                                );
                            })}
                            {sendingChat && (
                                <div style={{ alignSelf: 'flex-start', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                                    AI đang tìm sách phù hợp...
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSendChat} style={{ display: 'flex', borderTop: '1px solid #e2e8f0', padding: '8px', gap: '6px', backgroundColor: 'white' }}>
                            <input
                                type="text"
                                placeholder="Hỏi gợi ý sách..."
                                value={inputMessage}
                                onChange={e => setInputMessage(e.target.value)}
                                disabled={sendingChat}
                                style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                            />
                            <button
                                type="submit"
                                disabled={sendingChat}
                                style={{ backgroundColor: sendingChat ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                            >
                                Gửi
                            </button>
                        </form>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setChatOpen(true)}
                        style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '12px 18px', borderRadius: '999px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 6px 18px rgba(30,60,114,0.35)' }}
                    >
                        🤖 Tư Vấn Sách
                    </button>
                )}
            </div>
        </div>
    );
}

export default CustomerDashboard;