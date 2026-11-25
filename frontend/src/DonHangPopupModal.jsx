function DonHangPopupModal({
    selectedStatusTitle,
    onClose,
    orders = [],
    userList = []
}) {
    if (!selectedStatusTitle) return null;

    const userByIdMap = Object.fromEntries(
        userList.map(u => [u.maNguoiDung || u.MaNguoiDung, u.hoTen || u.HoTen])
    );

    const getTenKhachCuaDon = (o) =>
        o.tenKhachHang ||
        o.TenKhachHang ||
        o.maNguoiDungNavigation?.hoTen ||
        o.MaNguoiDungNavigation?.HoTen ||
        userByIdMap[o.maNguoiDung || o.MaNguoiDung] ||
        ((o.loaiDonHang || o.LoaiDonHang) === 'POS' ? 'Khách lẻ' : 'Không rõ');

    const getTenNhanVienCuaDon = (o) =>
        o.tenNhanVien ||
        o.TenNhanVien ||
        o.maNhanVienNavigation?.hoTen ||
        o.MaNhanVienNavigation?.HoTen ||
        userByIdMap[o.maNhanVien || o.MaNhanVien] ||
        ((o.loaiDonHang || o.LoaiDonHang) === 'ONLINE' ? 'Đơn Online' : '—');

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', width: '1050px', maxWidth: '95vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                    <h3 style={{ margin: 0, color: '#1e3c72' }}>📦 Chi Tiết Danh Sách Đơn Hàng ({selectedStatusTitle})</h3>
                    <button onClick={onClose} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>✕ Đóng</button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                            <th style={{ padding: '10px' }}>Mã Đơn</th>
                            <th style={{ padding: '10px' }}>Loại Đơn</th>
                            <th style={{ padding: '10px' }}>Khách Hàng</th>
                            <th style={{ padding: '10px' }}>Nhân Viên</th>
                            <th style={{ padding: '10px' }}>Chi Tiết Sách (Tên & Số Lượng)</th>
                            <th style={{ padding: '10px' }}>Ngày Đặt</th>
                            <th style={{ padding: '10px' }}>Thanh Toán</th>
                            <th style={{ padding: '10px' }}>Trạng Thái</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>Tổng Tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr><td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: '#666', fontStyle: 'italic' }}>Không có đơn hàng nào trong mục này.</td></tr>
                        ) : (
                            orders.map(o => {
                                const items = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
                                return (
                                    <tr key={o.maDonHang || o.MaDonHang} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '10px' }}><b>#{o.maDonHang || o.MaDonHang}</b></td>
                                        <td style={{ padding: '10px' }}>
                                            <span style={{ padding: '3px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', backgroundColor: (o.loaiDonHang || o.LoaiDonHang) === 'POS' ? '#d1fae5' : '#dbeafe', color: (o.loaiDonHang || o.LoaiDonHang) === 'POS' ? '#065f46' : '#1e40af' }}>
                                                {o.loaiDonHang || o.LoaiDonHang}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px', fontWeight: '600', fontSize: '13px' }}>{getTenKhachCuaDon(o)}</td>
                                        <td style={{ padding: '10px', color: '#475569', fontSize: '13px' }}>{getTenNhanVienCuaDon(o)}</td>
                                        <td style={{ padding: '10px', fontSize: '13px' }}>
                                            {items.length === 0 ? (
                                                <span style={{ color: '#888', fontStyle: 'italic' }}>Chưa có chi tiết sách</span>
                                            ) : (
                                                items.map((item, idx) => {
                                                    const sachNav = item.maSachNavigation || item.MaSachNavigation;
                                                    const tenSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || item.tenSach || item.TenSach || `Sách #${item.maSach || item.MaSach}`;
                                                    const soLuong = item.soLuong || item.SoLuong || item.soluong || 0;
                                                    return (
                                                        <div key={idx} style={{ marginBottom: '4px', lineHeight: '1.4' }}>
                                                            - {tenSach} (<b style={{ color: '#1e3c72' }}>SL: {soLuong}</b>)
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </td>
                                        <td style={{ padding: '10px', fontSize: '13px' }}>{new Date(o.ngayDatHang || o.NgayDatHang).toLocaleString()}</td>
                                        <td style={{ padding: '10px', fontSize: '13px' }}>{o.phuongThucThanhToan || o.PhuongThucThanhToan}</td>
                                        <td style={{ padding: '10px' }}>
                                            <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', backgroundColor: '#e2e8f0' }}>
                                                {o.trangThaiDonHang || o.TrangThaiDonHang}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px', textAlign: 'right', color: '#e63946', fontWeight: 'bold' }}>
                                            {(o.tongTien || o.TongTien)?.toLocaleString()} VNĐ
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DonHangPopupModal;