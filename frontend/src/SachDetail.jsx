import { useState, useEffect, useRef } from 'react';

const resolveImageSrc = (raw) => {
    if (!raw) return '';
    if (raw.startsWith('data:image') || raw.startsWith('http') || raw.startsWith('/')) {
        return raw;
    }
    return `/${raw}`;
};

function SachDetail({ maSach, onBack, user, onLogout, cart, setCart }) {
    const [sach, setSach] = useState(null);
    const [soLuongMua, setSoLuongMua] = useState(1);

    // State quản lý đánh giá và bình luận
    const [danhGias, setDanhGias] = useState([]);
    const [avgRating, setAvgRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);

    const [soSaoMoi, setSoSaoMoi] = useState(5);
    const [noiDungMoi, setNoiDungMoi] = useState('');

    const currentUserId = user?.maNguoiDung || user?.MaNguoiDung || 1;
    const fetchedBookKeyRef = useRef('');

    useEffect(() => {
        if (!maSach) return;

        const fetchKey = `${currentUserId}_${maSach}`;
        if (fetchedBookKeyRef.current !== fetchKey) {
            fetchedBookKeyRef.current = fetchKey;
            const query = currentUserId ? `?maNguoiDung=${currentUserId}` : '';

            fetch(`http://127.0.0.1:5019/api/Sach/${maSach}${query}`)
                .then(res => res.json())
                .then(data => setSach(data))
                .catch(err => console.error(err));
        }

        // Lấy danh sách đánh giá từ api/DanhGia/sach/{maSach}
        fetchDanhGia();
    }, [maSach, currentUserId]);

    const fetchDanhGia = () => {
        fetch(`http://127.0.0.1:5019/api/DanhGia/sach/${maSach}`)
            .then(res => res.json())
            .then(data => {
                setDanhGias(data.reviews || []);
                setAvgRating(data.averageRating || 0);
                setTotalReviews(data.totalReviews || 0);
            })
            .catch(err => console.log('Lỗi tải đánh giá', err));
    };

    // Hàm thêm vào giỏ hàng kết nối trực tiếp API Backend CSDL
    const handleAddToCartWithQty = async () => {
        if (!sach) return;

        const bookId = sach.maSach || sach.MaSach;
        const bookTitle = sach.tieuDe || sach.TieuDe;

        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/them', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    maNguoiDung: currentUserId,
                    maSach: bookId,
                    soLuong: soLuongMua
                })
            });

            if (res.ok) {
                // Đồng bộ lại dữ liệu giỏ hàng mới nhất từ CSDL lên State chung
                const cartRes = await fetch(`http://127.0.0.1:5019/api/GioHang/${currentUserId}`);
                if (cartRes.ok) {
                    const cartData = await cartRes.json();
                    setCart(cartData);
                }

                alert(`Đã thêm ${soLuongMua} cuốn "${bookTitle}" vào giỏ hàng!`);
            } else {
                alert('Không thể thêm sách vào giỏ hàng.');
            }
        } catch (err) {
            console.error("Lỗi kết nối:", err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    // Gửi đánh giá mới lên CSDL thông qua api/DanhGia
    const handleGuiDanhGia = async (e) => {
        e.preventDefault();
        if (!noiDungMoi.trim()) {
            alert('Vui lòng nhập nội dung đánh giá!');
            return;
        }

        const payload = {
            MaNguoiDung: currentUserId,
            MaSach: maSach,
            SoSao: parseInt(soSaoMoi),
            NoiDungBinhLuan: noiDungMoi
        };

        try {
            const res = await fetch('http://127.0.0.1:5019/api/DanhGia', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert('⭐ Cảm ơn bạn đã đánh giá sách!');
                setNoiDungMoi('');
                fetchDanhGia(); // Load lại danh sách đánh giá ngay lập tức
            } else {
                const errData = await res.json();
                alert(`⚠️ Gửi đánh giá thất bại: ${errData.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    if (!sach) return <div style={{ padding: '30px' }}>Đang tải thông tin sách...</div>;

    const isSale = sach.giaKhuyenMai && sach.giaKhuyenMai < sach.giaBan;
    const category = sach.tenTheLoai || sach.TenTheLoai || '';
    const author = sach.tenTacGia || sach.TenTacGia || '';
    const publishYear = sach.namXuatBan ?? sach.NamXuatBan;
    const viewCount = sach.soLuotXem ?? sach.SoLuotXem ?? 0;
    const soldCount = sach.tongSoLuongBan ?? sach.TongSoLuongBan ?? 0;
    const coverSrc = resolveImageSrc(sach.anhBia || sach.AnhBia);

    return (
        <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', padding: '20px' }}>
            <button onClick={onBack} style={{ backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px', fontWeight: 'bold' }}>
                ← Quay lại trang chủ
            </button>

            {/* Khung thông tin chi tiết sách */}
            <div style={{ maxWidth: '900px', margin: '0 auto', backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', display: 'flex', gap: '30px', marginBottom: '30px' }}>
                <div style={{ width: '250px', height: '350px', backgroundColor: '#e9ecef', display: 'flex', justifyContent: 'center', alignItems: 'center', borderRadius: '8px', overflow: 'hidden' }}>
                    {coverSrc ? <img src={coverSrc} alt={sach.tieuDe} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>Chưa có ảnh bìa</span>}
                </div>

                <div style={{ flex: 1 }}>
                    <h2 style={{ margin: '0 0 10px 0', color: '#1e3c72' }}>{sach.tieuDe}</h2>

                    {/* Hiển thị giá khuyến mãi gạch ngang hoặc giá thường chuẩn xác */}
                    {isSale ? (
                        <div style={{ margin: '10px 0', display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                            <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '15px' }}>
                                {sach.giaBan?.toLocaleString()} đ
                            </span>
                            <span style={{ color: '#e63946', fontSize: '22px', fontWeight: 'bold' }}>
                                {sach.giaKhuyenMai?.toLocaleString()} VNĐ
                            </span>
                        </div>
                    ) : (
                        <p style={{ color: '#e63946', fontSize: '20px', fontWeight: 'bold', margin: '10px 0' }}>
                            {sach.giaBan?.toLocaleString()} VNĐ
                        </p>
                    )}

                    {/* Hiển thị điểm trung bình sao tổng quan */}
                    <div style={{ fontSize: '14px', color: '#ffc107', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{'⭐'.repeat(Math.round(avgRating))}</span>
                        <b style={{ color: '#333' }}>{avgRating} / 5</b>
                        <span style={{ color: '#666', fontSize: '13px' }}>({totalReviews} đánh giá)</span>
                    </div>

                    <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6' }}>{sach.moTa || 'Chưa có mô tả cho cuốn sách này.'}</p>

                    {category && (
                        <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>
                            🏷️ Thể loại: <b>{category}</b>
                        </p>
                    )}
                    {author && (
                        <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>
                            ✍️ Tác giả: <b>{author}</b>
                        </p>
                    )}
                    {publishYear && (
                        <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>
                            📅 Năm xuất bản: <b>{publishYear}</b>
                        </p>
                    )}
                    <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>
                        👀 Lượt xem: <b>{viewCount}</b>
                    </p>
                    <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>
                        🛍️ Đã bán: <b>{soldCount} cuốn</b>
                    </p>
                    <p style={{ color: '#555', fontSize: '13px', margin: '6px 0' }}>Tồn kho: <b>{sach.soLuongTon} cuốn</b></p>

                    {/* Phần chọn số lượng */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', margin: '20px 0' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Số lượng:</span>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ccc', borderRadius: '6px', overflow: 'hidden' }}>
                            <button onClick={() => setSoLuongMua(prev => Math.max(1, prev - 1))} style={{ padding: '8px 15px', backgroundColor: '#e2e8f0', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
                            <span style={{ padding: '0 20px', fontWeight: 'bold' }}>{soLuongMua}</span>
                            <button onClick={() => setSoLuongMua(prev => prev + 1)} style={{ padding: '8px 15px', backgroundColor: '#e2e8f0', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                        </div>
                    </div>

                    <button onClick={handleAddToCartWithQty} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer' }}>
                        🛒 Thêm Vào Giỏ Hàng
                    </button>
                </div>
            </div>

            {/* Khu vực Đánh giá & Bình luận */}
            <div style={{ maxWidth: '900px', margin: '0 auto', backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                <h3 style={{ color: '#1e3c72', borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>⭐ Đánh Giá & Bình Luận Sách</h3>

                {/* Form viết đánh giá mới */}
                <form onSubmit={handleGuiDanhGia} style={{ marginBottom: '30px', backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 15px 0', fontSize: '15px', color: '#333' }}>Viết đánh giá của bạn</h4>

                    <div style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label style={{ fontWeight: 'bold', fontSize: '13px' }}>Chọn số sao:</label>
                        <select value={soSaoMoi} onChange={e => setSoSaoMoi(e.target.value)} style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid #ccc' }}>
                            <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                            <option value="4">⭐⭐⭐⭐ (4/5)</option>
                            <option value="3">⭐⭐⭐ (3/5)</option>
                            <option value="2">⭐⭐ (2/5)</option>
                            <option value="1">⭐ (1/5)</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <textarea
                            rows="3"
                            placeholder="Nhập cảm nhận hoặc nhận xét của bạn về cuốn sách này..."
                            value={noiDungMoi}
                            onChange={e => setNoiDungMoi(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}
                        ></textarea>
                    </div>

                    <button type="submit" style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                        Gửi Đánh Giá
                    </button>
                </form>

                {/* Danh sách hiển thị bình luận */}
                <div>
                    {danhGias.length === 0 ? (
                        <p style={{ color: '#666', fontStyle: 'italic' }}>Chưa có đánh giá nào cho cuốn sách này. Hãy là người đầu tiên đánh giá!</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {danhGias.map((dg) => (
                                <div key={dg.maDanhGia} style={{ borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                        <b>{dg.hoTenNguoiDung}</b>
                                        <span style={{ fontSize: '12px', color: '#888' }}>{dg.ngayTao ? new Date(dg.ngayTao).toLocaleDateString() : ''}</span>
                                    </div>
                                    <div style={{ color: '#ffc107', fontSize: '14px', marginBottom: '5px' }}>
                                        {'⭐'.repeat(dg.soSao)}
                                    </div>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#444' }}>{dg.noiDungBinhLuan}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SachDetail;