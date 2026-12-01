import { useState } from 'react';
import { sachApi } from '../api/sachApi';
import SachFormModal from './SachFormModal';
import SachReviewModal from './SachReviewModal';

const resolveImageSrc = (raw) => {
    if (!raw) return '';
    if (raw.startsWith('data:image') || raw.startsWith('http') || raw.startsWith('/')) {
        return raw;
    }
    return `/${raw}`;
};

function AdminSachPanel({
    user,
    sachList,
    kmList,
    loading,
    theLoaiList,
    tacGiaList,
    onRefreshSach,
    onRefreshAllReviews
}) {
    const [bookListFilter, setBookListFilter] = useState('ALL'); // 'ALL' | 'SALE' | 'PROMO' | 'HIDDEN'
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTheLoai, setSelectedTheLoai] = useState('All');
    const [selectedTacGia, setSelectedTacGia] = useState('All');

    // State modal thêm/sửa sách
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editMaSach, setEditMaSach] = useState(null);

    const [tieuDe, setTieuDe] = useState('');
    const [giaNhap, setGiaNhap] = useState('');
    const [giaBan, setGiaBan] = useState('');
    const [giaKhuyenMai, setGiaKhuyenMai] = useState('');
    const [soLuongTon, setSoLuongTon] = useState('');
    const [anhBia, setAnhBia] = useState('');
    const [selectedMaTheLoais, setSelectedMaTheLoais] = useState([]);
    const [selectedMaTacGias, setSelectedMaTacGias] = useState([]);
    const [moTa, setMoTa] = useState('');

    // State modal xem đánh giá sách
    const [selectedBookDetail, setSelectedBookDetail] = useState(null);
    const [bookReviews, setBookReviews] = useState([]);

    const isBookVisible = (sach) => (sach.dangHienThi ?? sach.DangHienThi ?? true) !== false;

    const handleOpenBookDetail = async (sach) => {
        setSelectedBookDetail(sach);
        const sId = sach.maSach || sach.MaSach;
        try {
            const { ok, data } = await sachApi.getDanhGia(sId);
            setBookReviews(ok ? (data.reviews || []) : []);
        } catch (err) {
            console.error('Lỗi tải đánh giá của sách:', err);
            setBookReviews([]);
        }
    };

    const handleOpenAddModal = () => {
        setIsEditing(false);
        setEditMaSach(null);
        setTieuDe('');
        setGiaNhap('');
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
        setGiaNhap(sach.giaNhap ?? sach.GiaNhap ?? '');
        setGiaBan(sach.giaBan ?? sach.GiaBan ?? '');
        setGiaKhuyenMai(sach.giaKhuyenMai ?? sach.GiaKhuyenMai ?? '');
        setSoLuongTon(sach.soLuongTon ?? sach.SoLuongTon ?? '');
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
            giaNhap: giaNhap !== '' ? parseFloat(giaNhap) : 0,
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
                onRefreshSach();
            } else {
                alert(`Lưu sách thất bại: ${res.data.message || 'Vui lòng kiểm tra lại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleToggleHideBook = async (sach) => {
        const id = sach.maSach || sach.MaSach;
        const role = user?.vaiTro || 'QuanLy';
        try {
            const res = await fetch(
                `http://127.0.0.1:5019/api/Sach/an-hien/${id}?vaiTro=${encodeURIComponent(role)}`,
                { method: 'PUT' }
            );
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                alert(data.message || 'Đã cập nhật trạng thái hiển thị sách!');
                onRefreshSach();
            } else {
                alert(`Cập nhật thất bại: ${data.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error('Lỗi ẩn/hiện sách:', err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleDeleteBook = async (maSach) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa cuốn sách này không?')) return;
        try {
            const role = user?.vaiTro || 'QuanLy';
            const { ok } = await sachApi.remove(maSach, role);
            if (ok) {
                alert('Xóa sách thành công!');
                onRefreshSach();
            } else {
                alert('Xóa sách thất bại!');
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

    const now = new Date();

    const promoBookIdSet = new Set(
        (Array.isArray(kmList) ? kmList : [])
            .filter(p => {
                const isActive = (p.dangHoatDong ?? p.DangHoatDong ?? true) !== false;
                if (!isActive) return false;

                const startRaw = p.ngayBatDau || p.NgayBatDau;
                const endRaw = p.ngayKetThuc || p.NgayKetThuc;
                const startDate = startRaw ? new Date(startRaw) : null;
                const endDate = endRaw ? new Date(endRaw) : null;

                const validStart = !startDate || isNaN(startDate.getTime()) || startDate <= now;
                const validEnd = !endDate || isNaN(endDate.getTime()) || endDate >= now;

                return validStart && validEnd;
            })
            .flatMap(p => {
                const raw = p.danhSachMaSach || p.DanhSachMaSach || '';
                return String(raw)
                    .split(',')
                    .map(x => Number(x.trim()))
                    .filter(n => !isNaN(n) && n > 0);
            })
    );

    const saleBooksCount = sachList.filter(isBookOnSale).length;
    const promoBooksCount = sachList.filter(s => promoBookIdSet.has(Number(s.maSach ?? s.MaSach))).length;
    const hiddenBooksCount = sachList.filter(s => !isBookVisible(s)).length;

    const displayedSachList = sachList.filter(s => {
        const id = Number(s.maSach ?? s.MaSach);
        const title = String(s.tieuDe ?? s.TieuDe ?? '');
        const category = String(s.tenTheLoai ?? s.TenTheLoai ?? '');
        const author = String(s.tenTacGia ?? s.TenTacGia ?? '');

        if (bookListFilter === 'SALE' && !isBookOnSale(s)) return false;
        if (bookListFilter === 'PROMO' && !promoBookIdSet.has(id)) return false;
        if (bookListFilter === 'HIDDEN' && isBookVisible(s)) return false;
        if (searchTerm.trim() && !title.toLowerCase().includes(searchTerm.trim().toLowerCase())) return false;
        if (selectedTheLoai !== 'All' && category !== selectedTheLoai) return false;
        if (selectedTacGia !== 'All' && author !== selectedTacGia) return false;
        return true;
    });

    const hasActiveFilter =
        bookListFilter !== 'ALL' ||
        searchTerm.trim() !== '' ||
        selectedTheLoai !== 'All' ||
        selectedTacGia !== 'All';

    return (
        <div>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '25px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h3 style={{ margin: '0 0 5px 0' }}>Quản Trị Kho Sách</h3>
                        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Thêm, ẩn/hiện, sửa, xóa sách, giá nhập và giá khuyến mãi từng cuốn.</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {[
                            { key: 'ALL', label: `Tất cả (${sachList.length})` },
                            { key: 'SALE', label: `⚡ Đang giảm giá (${saleBooksCount})` },
                            { key: 'PROMO', label: `🎁 Thuộc CTKM (${promoBooksCount})` },
                            { key: 'HIDDEN', label: `🙈 Đang ẩn (${hiddenBooksCount})` }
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
                        <button onClick={handleOpenAddModal} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                            ➕ Thêm Sách Mới
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                    <input
                        type="text"
                        placeholder="🔍 Tìm kiếm tên sách..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        style={{ flex: '1 1 220px', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                    />
                    <select
                        value={selectedTheLoai}
                        onChange={e => setSelectedTheLoai(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: 'white' }}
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
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: 'white' }}
                    >
                        <option value="All">✍️ Tất cả tác giả</option>
                        {tacGiaList.map(tg => {
                            const tgId = tg.maTacGia || tg.MaTacGia;
                            const tgName = tg.tenTacGia || tg.TenTacGia;
                            return <option key={tgId} value={tgName}>{tgName}</option>;
                        })}
                    </select>
                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={() => {
                                setBookListFilter('ALL');
                                setSearchTerm('');
                                setSelectedTheLoai('All');
                                setSelectedTacGia('All');
                            }}
                            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9', color: '#334155', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                            ✕ Xóa lọc
                        </button>
                    )}
                </div>
            </div>

            {loading && <p>Đang tải danh sách sách...</p>}

            {!loading && displayedSachList.length === 0 ? (
                <div style={{ backgroundColor: 'white', padding: '28px', borderRadius: '8px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                    Không có cuốn sách nào thuộc bộ lọc này.
                </div>
            ) : !loading && (
                <div style={{ backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                                <th style={{ padding: '12px' }}>ID</th>
                                <th style={{ padding: '12px' }}>Ảnh</th>
                                <th style={{ padding: '12px' }}>Tên Sách</th>
                                <th style={{ padding: '12px' }}>Thể Loại</th>
                                <th style={{ padding: '12px' }}>Tác Giả</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Lượt Xem</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Giá Nhập</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Giá Bán / KM</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Tồn Kho</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Thao Tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedSachList.map(sach => {
                                const id = sach.maSach || sach.MaSach;
                                const title = sach.tieuDe || sach.TieuDe;
                                const visible = isBookVisible(sach);
                                const importPrice = Number(sach.giaNhap ?? sach.GiaNhap ?? 0);
                                const price = sach.giaBan || sach.GiaBan;
                                const promoPrice = sach.giaKhuyenMai || sach.GiaKhuyenMai;
                                const onSale = promoPrice && promoPrice < price;
                                const stock = sach.soLuongTon !== undefined ? sach.soLuongTon : sach.SoLuongTon;
                                const cover = sach.anhBia || sach.AnhBia;
                                const imgSrc = resolveImageSrc(cover);
                                const categoryName = sach.tenTheLoai || sach.TenTheLoai;
                                const authorName = sach.tenTacGia || sach.TenTacGia;

                                return (
                                    <tr key={id} style={{ borderBottom: '1px solid #f1f5f9', opacity: visible ? 1 : 0.72, backgroundColor: visible ? 'white' : '#f8fafc' }}>
                                        <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#475569' }}>#{id}</td>
                                        <td style={{ padding: '10px 12px' }}>
                                            <div style={{ width: '44px', height: '58px', backgroundColor: '#e9ecef', borderRadius: '4px', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                {imgSrc ? (
                                                    <img
                                                        src={imgSrc}
                                                        alt={title}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                    />
                                                ) : (
                                                    <span style={{ color: '#888', fontSize: '10px' }}>No img</span>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ padding: '10px 12px', maxWidth: '240px' }}>
                                            <div style={{ fontWeight: '700', color: '#1e293b', lineHeight: '1.35' }}>{title}</div>
                                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                                                {!visible && (
                                                    <span style={{ backgroundColor: '#e2e8f0', color: '#334155', padding: '2px 7px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold' }}>
                                                        🙈 Đang ẩn
                                                    </span>
                                                )}
                                                {onSale && (
                                                    <span style={{ backgroundColor: '#e63946', color: 'white', padding: '2px 7px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold' }}>
                                                        ⚡ Giảm Giá
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ padding: '10px 12px', color: '#475569' }}>
                                            <b>{categoryName || 'Chưa phân loại'}</b>
                                        </td>
                                        <td style={{ padding: '10px 12px', color: '#475569' }}>
                                            <b>{authorName || 'Chưa rõ'}</b>
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#444' }}>
                                            <b>{sach.soLuotXem || sach.SoLuotXem || 0}</b>
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>
                                            <b>{importPrice.toLocaleString()} VNĐ</b>
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                            {onSale ? (
                                                <div>
                                                    <div style={{ textDecoration: 'line-through', color: '#999', fontSize: '11px' }}>{price?.toLocaleString()} đ</div>
                                                    <div style={{ color: '#e63946', fontWeight: 'bold', fontSize: '14px' }}>{promoPrice?.toLocaleString()} VNĐ</div>
                                                </div>
                                            ) : (
                                                <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: '14px' }}>{price?.toLocaleString()} VNĐ</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#475569', fontWeight: '600' }}>
                                            {stock}
                                        </td>
                                        <td style={{ padding: '10px 12px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                <button onClick={() => handleOpenBookDetail(sach)} style={{ backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '6px 9px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
                                                    👁️ Chi Tiết & Đánh Giá
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleHideBook(sach)}
                                                    style={{
                                                        backgroundColor: visible ? '#64748b' : '#0f766e',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '6px 10px',
                                                        borderRadius: '6px',
                                                        fontWeight: 'bold',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    {visible ? '🙈 Ẩn' : '👁️ Hiện'}
                                                </button>
                                                <button onClick={() => handleOpenEditModal(sach)} style={{ backgroundColor: '#ffc107', border: 'none', padding: '6px 10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', color: '#333', fontSize: '12px' }}>
                                                    Sửa
                                                </button>
                                                <button onClick={() => handleDeleteBook(id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <SachFormModal
                showModal={showModal}
                isEditing={isEditing}
                onClose={() => setShowModal(false)}
                onSubmit={handleSaveBook}
                tieuDe={tieuDe}
                setTieuDe={setTieuDe}
                giaNhap={giaNhap}
                setGiaNhap={setGiaNhap}
                giaBan={giaBan}
                setGiaBan={setGiaBan}
                giaKhuyenMai={giaKhuyenMai}
                setGiaKhuyenMai={setGiaKhuyenMai}
                soLuongTon={soLuongTon}
                setSoLuongTon={setSoLuongTon}
                anhBia={anhBia}
                setAnhBia={setAnhBia}
                moTa={moTa}
                setMoTa={setMoTa}
                theLoaiList={theLoaiList}
                tacGiaList={tacGiaList}
                selectedMaTheLoais={selectedMaTheLoais}
                selectedMaTacGias={selectedMaTacGias}
                onToggleTheLoai={handleCheckboxTheLoaiChange}
                onToggleTacGia={handleCheckboxTacGiaChange}
            />

            <SachReviewModal
                selectedBookDetail={selectedBookDetail}
                bookReviews={bookReviews}
                onClose={() => setSelectedBookDetail(null)}
                onReloadBookReviews={handleOpenBookDetail}
                onRefreshAllReviews={onRefreshAllReviews}
            />
        </div>
    );
}

export default AdminSachPanel;