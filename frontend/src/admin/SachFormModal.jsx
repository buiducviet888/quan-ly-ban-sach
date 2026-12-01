function SachFormModal({
    showModal,
    isEditing,
    onClose,
    onSubmit,
    tieuDe,
    setTieuDe,
    giaNhap,
    setGiaNhap,
    giaBan,
    setGiaBan,
    giaKhuyenMai,
    setGiaKhuyenMai,
    soLuongTon,
    setSoLuongTon,
    anhBia,
    setAnhBia,
    moTa,
    setMoTa,
    theLoaiList,
    tacGiaList,
    selectedMaTheLoais,
    selectedMaTacGias,
    onToggleTheLoai,
    onToggleTacGia
}) {
    if (!showModal) return null;

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WEBP...).');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert('Ảnh nên nhỏ hơn 2MB để lưu mượt và tránh đầy dữ liệu.');
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setAnhBia(reader.result);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const previewSrc = anhBia
        ? (anhBia.startsWith('http') || anhBia.startsWith('data:image') || anhBia.startsWith('/')
            ? anhBia
            : `/${anhBia}`)
        : '';

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', width: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
                <h3 style={{ margin: '0 0 20px 0', color: '#1e3c72' }}>
                    {isEditing ? '✏️ Cập Nhật Sách & Giá Khuyến Mãi' : '➕ Thêm Sách Mới'}
                </h3>
                <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                        <label style={{ fontSize: '13px', fontWeight: '600' }}>Tiêu đề sách:</label>
                        <input
                            type="text"
                            value={tieuDe}
                            onChange={e => setTieuDe(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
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
                                            onChange={() => onToggleTheLoai(maTL)}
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
                                            onChange={() => onToggleTacGia(maTG)}
                                        />
                                        {tenTG}
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                        <div>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Giá nhập (VNĐ):</label>
                            <input
                                type="number"
                                min="0"
                                value={giaNhap}
                                onChange={e => setGiaNhap(e.target.value)}
                                required
                                style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '13px', fontWeight: '600' }}>Giá gốc (VNĐ):</label>
                            <input
                                type="number"
                                min="0"
                                value={giaBan}
                                onChange={e => setGiaBan(e.target.value)}
                                required
                                style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: '#e63946' }}>⚡ Giá KM (VNĐ):</label>
                            <input
                                type="number"
                                min="0"
                                placeholder="Để trống nếu ko giảm"
                                value={giaKhuyenMai}
                                onChange={e => setGiaKhuyenMai(e.target.value)}
                                style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #e63946', backgroundColor: '#fff5f5' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: '13px', fontWeight: '600' }}>Số lượng tồn kho:</label>
                        <input
                            type="number"
                            min="0"
                            value={soLuongTon}
                            onChange={e => setSoLuongTon(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600' }}>Ảnh bìa (chọn từ máy hoặc nhập link):</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <label
                                    style={{
                                        backgroundColor: '#1e3c72',
                                        color: 'white',
                                        padding: '4px 10px',
                                        borderRadius: '4px',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        cursor: 'pointer'
                                    }}
                                >
                                    📁 Chọn ảnh từ máy
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />
                                </label>
                                {anhBia && (
                                    <button
                                        type="button"
                                        onClick={() => setAnhBia('')}
                                        style={{
                                            backgroundColor: '#e2e8f0',
                                            color: '#334155',
                                            border: 'none',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Xóa ảnh
                                    </button>
                                )}
                            </div>
                        </div>

                        <input
                            type="text"
                            placeholder="https://... hoặc chọn file ảnh từ máy"
                            value={anhBia.startsWith('data:image') ? '[Đã chọn file ảnh từ máy]' : anhBia}
                            readOnly={anhBia.startsWith('data:image')}
                            onChange={e => setAnhBia(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px',
                                boxSizing: 'border-box',
                                marginTop: '6px',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                                backgroundColor: anhBia.startsWith('data:image') ? '#f1f5f9' : 'white'
                            }}
                        />

                        {previewSrc && (
                            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', border: '1px dashed #cbd5e1', borderRadius: '6px', backgroundColor: '#f8fafc' }}>
                                <img
                                    src={previewSrc}
                                    alt="Xem trước ảnh bìa"
                                    style={{ width: '54px', height: '74px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                                <span style={{ fontSize: '12px', color: '#475569' }}>Xem trước ảnh bìa</span>
                            </div>
                        )}
                    </div>

                    <div>
                        <label style={{ fontSize: '13px', fontWeight: '600' }}>Mô tả sách:</label>
                        <textarea
                            rows="3"
                            value={moTa}
                            onChange={e => setMoTa(e.target.value)}
                            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button type="submit" style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                            {isEditing ? 'Cập Nhật' : 'Lưu Sách'}
                        </button>
                        <button type="button" onClick={onClose} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                            Hủy
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SachFormModal;