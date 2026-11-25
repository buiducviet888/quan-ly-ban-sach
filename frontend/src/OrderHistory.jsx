import React, { useEffect, useState } from 'react';

export default function OrderHistory({ user, sachList = [] }) {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('dangXuLy'); // dangXuLy, hoanThanh, daHuy
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const currentUserId = user?.maNguoiDung || user?.MaNguoiDung || 1;

    useEffect(() => {
        fetchOrders();
    }, [currentUserId]);

    const fetchOrders = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/DonHang/nguoi-dung/${currentUserId}`);
            if (res.ok) {
                const data = await res.json();
                setOrders(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Lỗi khi tải lịch sử đơn hàng:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (e, maDonHang, trangThaiMoi) => {
        e.stopPropagation();
        if (!window.confirm("Bạn có chắc chắn muốn thực hiện thao tác này?")) return;

        try {
            const res = await fetch(`http://127.0.0.1:5019/api/DonHang/cap-nhat-trang-thai/${maDonHang}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trangThai: trangThaiMoi })
            });

            if (res.ok) {
                alert("Cập nhật trạng thái thành công!");
                setSelectedOrder(null);
                fetchOrders();
            } else {
                const err = await res.json().catch(() => ({}));
                alert(err.message || "Cập nhật thất bại.");
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối máy chủ.");
        }
    };

    const getOrderItems = (order) => {
        const items =
            order?.chiTietDonHangs ||
            order?.ChiTietDonHangs ||
            order?.chiTiet ||
            order?.ChiTiet ||
            [];
        return Array.isArray(items) ? items : [];
    };

    const getBookName = (item) => {
        const directName =
            item?.tenSach ||
            item?.TenSach ||
            item?.tieuDe ||
            item?.TieuDe ||
            item?.sach?.tieuDe ||
            item?.sach?.TieuDe;
        if (directName) return directName;

        const bookId = Number(item?.maSach ?? item?.MaSach ?? 0);
        const found = sachList.find(s => Number(s.maSach ?? s.MaSach) === bookId);
        return found ? (found.tieuDe || found.TieuDe) : `Sách #${bookId}`;
    };

    const getStatusLabel = (status) => {
        if (status === 'ChoXuLy') return 'Chờ xác nhận';
        if (status === 'DangChuanBi') return 'Đang chuẩn bị hàng';
        if (status === 'DangGiao') return 'Đang giao hàng';
        if (status === 'HoanThanh') return 'Đã nhận hàng';
        return 'Đã hủy';
    };

    const filteredOrders = orders.filter(order => {
        const status = order.trangThaiDonHang || order.TrangThaiDonHang;
        if (activeTab === 'dangXuLy') {
            return status === 'ChoXuLy' || status === 'DangChuanBi' || status === 'DangGiao';
        } else if (activeTab === 'hoanThanh') {
            return status === 'HoanThanh';
        } else if (activeTab === 'daHuy') {
            return status === 'DaHuy';
        }
        return true;
    });

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải lịch sử đơn hàng...</div>;

    return (
        <div style={{ maxWidth: '900px', margin: '30px auto', padding: '0 20px', fontFamily: 'Segoe UI, sans-serif' }}>
            <h2 style={{ color: '#1e3c72', marginBottom: '20px' }}>📦 Lịch Sử Đơn Hàng Của Bạn</h2>

            {/* Các Tab phân loại trạng thái */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                <button
                    onClick={() => setActiveTab('dangXuLy')}
                    style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: activeTab === 'dangXuLy' ? '#1e3c72' : '#e2e8f0', color: activeTab === 'dangXuLy' ? '#fff' : '#333', cursor: 'pointer', fontWeight: 'bold' }}>
                    Đang Xử Lý / Đang Giao
                </button>
                <button
                    onClick={() => setActiveTab('hoanThanh')}
                    style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: activeTab === 'hoanThanh' ? '#28a745' : '#e2e8f0', color: activeTab === 'hoanThanh' ? '#fff' : '#333', cursor: 'pointer', fontWeight: 'bold' }}>
                    Đã Hoàn Thành
                </button>
                <button
                    onClick={() => setActiveTab('daHuy')}
                    style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: activeTab === 'daHuy' ? '#dc3545' : '#e2e8f0', color: activeTab === 'daHuy' ? '#fff' : '#333', cursor: 'pointer', fontWeight: 'bold' }}>
                    Đã Hủy
                </button>
            </div>

            {filteredOrders.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#666', marginTop: '40px' }}>Không có đơn hàng nào trong mục này.</p>
            ) : (
                filteredOrders.map(order => {
                    const id = order.maDonHang || order.MaDonHang;
                    const date = order.ngayDatHang || order.NgayDatHang;
                    const total = Number(order.tongTien || order.TongTien || 0);
                    const status = order.trangThaiDonHang || order.TrangThaiDonHang;
                    const payment = order.phuongThucThanhToan || order.PhuongThucThanhToan;
                    const address = order.diaChiGiaoHang || order.DiaChiGiaoHang;
                    const items = getOrderItems(order);

                    return (
                        <div
                            key={id}
                            onClick={() => setSelectedOrder(order)}
                            style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px', marginBottom: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }}>
                                <div>
                                    <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e3c72' }}>Mã đơn: #{id}</span>
                                    <span style={{ marginLeft: '15px', fontSize: '13px', color: '#666' }}>Ngày đặt: {new Date(date).toLocaleString()}</span>
                                </div>
                                <div>
                                    <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: status === 'ChoXuLy' ? '#fef3c7' : status === 'DangGiao' ? '#e0f2fe' : status === 'HoanThanh' ? '#d1e7dd' : '#f8d7da', color: status === 'ChoXuLy' ? '#d97706' : status === 'DangGiao' ? '#0284c7' : status === 'HoanThanh' ? '#0f5132' : '#842029' }}>
                                        {getStatusLabel(status)}
                                    </span>
                                </div>
                            </div>

                            <div style={{ fontSize: '14px', color: '#444', marginBottom: '12px' }}>
                                <p style={{ margin: '4px 0' }}>📍 Địa chỉ giao: <b>{address}</b></p>
                                <p style={{ margin: '4px 0' }}>💳 Thanh toán: <b>{payment}</b></p>
                                {items.length > 0 && (
                                    <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#1e3c72' }}>
                                        📚 Sách trong đơn: <b>{items.map(i => `${getBookName(i)} (x${i.soLuong ?? i.SoLuong ?? 1})`).join(', ')}</b>
                                    </p>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '12px' }}>
                                <div>
                                    <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#e63946' }}>Tổng tiền: {total.toLocaleString()} VNĐ</span>
                                    <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: '600', marginTop: '2px' }}>
                                        Bấm vào đơn để xem chi tiết →
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    {status === 'ChoXuLy' && (
                                        <button
                                            onClick={(e) => handleUpdateStatus(e, id, 'DaHuy')}
                                            style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
                                            Hủy đơn hàng
                                        </button>
                                    )}
                                    {status === 'DangGiao' && (
                                        <button
                                            onClick={(e) => handleUpdateStatus(e, id, 'HoanThanh')}
                                            style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
                                            Đã nhận được hàng
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}

            {/* Modal Chi Tiết Đơn Hàng */}
            {selectedOrder && (() => {
                const id = selectedOrder.maDonHang || selectedOrder.MaDonHang;
                const date = selectedOrder.ngayDatHang || selectedOrder.NgayDatHang;
                const total = Number(selectedOrder.tongTien || selectedOrder.TongTien || 0);
                const status = selectedOrder.trangThaiDonHang || selectedOrder.TrangThaiDonHang;
                const payment = selectedOrder.phuongThucThanhToan || selectedOrder.PhuongThucThanhToan;
                const address = selectedOrder.diaChiGiaoHang || selectedOrder.DiaChiGiaoHang;
                const items = getOrderItems(selectedOrder);

                return (
                    <div
                        onClick={() => setSelectedOrder(null)}
                        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '540px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '14px' }}>
                                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>🧾 Chi Tiết Đơn Hàng #{id}</h3>
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.7', marginBottom: '14px' }}>
                                <div><b>Ngày đặt:</b> {date ? new Date(date).toLocaleString() : '—'}</div>
                                <div><b>Trạng thái:</b> {getStatusLabel(status)}</div>
                                <div><b>Địa chỉ giao:</b> {address || '—'}</div>
                                <div><b>Phương thức thanh toán:</b> {payment || '—'}</div>
                            </div>

                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e3c72', marginBottom: '10px' }}>
                                    📚 Danh sách sách trong đơn ({items.length} mục)
                                </div>

                                {items.length === 0 ? (
                                    <div style={{ fontSize: '13px', color: '#64748b', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                                        Chưa có chi tiết sách trả về từ API đơn hàng cho đơn này.
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {items.map((item, idx) => {
                                            const qty = Number(item.soLuong ?? item.SoLuong ?? 1);
                                            const unitPrice = Number(item.giaMua ?? item.GiaMua ?? item.donGia ?? item.DonGia ?? 0);
                                            const isGift = unitPrice === 0;
                                            const lineTotal = isGift ? 0 : unitPrice * qty;

                                            return (
                                                <div
                                                    key={idx}
                                                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: isGift ? '#f0fdf4' : '#f8fafc', borderRadius: '8px', border: `1px solid ${isGift ? '#bbf7d0' : '#e2e8f0'}`, fontSize: '13px' }}
                                                >
                                                    <div>
                                                        <div style={{ fontWeight: 'bold', color: '#0f172a' }}>{getBookName(item)}</div>
                                                        <div style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>
                                                            Số lượng: <b>{qty}</b> • Đơn giá:{' '}
                                                            {isGift ? (
                                                                <span style={{ color: '#15803d', fontWeight: 'bold' }}>Quà tặng (0 VNĐ)</span>
                                                            ) : (
                                                                <span>{unitPrice.toLocaleString()} VNĐ</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div style={{ fontWeight: 'bold', color: isGift ? '#15803d' : '#e63946' }}>
                                                        {lineTotal.toLocaleString()} VNĐ
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '2px solid #e2e8f0', fontSize: '15px' }}>
                                <b>Tổng tiền đơn hàng:</b>
                                <b style={{ color: '#e63946', fontSize: '17px' }}>{total.toLocaleString()} VNĐ</b>
                            </div>

                            <div style={{ marginTop: '18px', textAlign: 'right' }}>
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}