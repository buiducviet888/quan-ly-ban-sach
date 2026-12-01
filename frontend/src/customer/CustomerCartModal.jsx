import { useState } from 'react';

function CustomerCartModal({
    isOpen,
    onClose,
    cart,
    setCart,
    sachList,
    activePromos,
    currentUserId,
    diaChiGiaoHang,
    setDiaChiGiaoHang,
    userRankDiscountPct,
    onRefreshCart,
    onAfterCheckout
}) {
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [isEditingAddress, setIsEditingAddress] = useState(false);

    if (!isOpen) return null;

    const getPromoBookIds = (promo) => {
        const dsMaStr = promo?.danhSachMaSach || promo?.DanhSachMaSach || '';
        return dsMaStr
            .split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n));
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

    const rankDiscountAmount = Math.round((totalAmount * userRankDiscountPct) / 100);
    const finalPayableAmount = Math.max(0, totalAmount - rankDiscountAmount);

    const giftItems = (() => {
        if (!Array.isArray(cart) || cart.length === 0 || !Array.isArray(activePromos)) return [];
        const cartBookIds = cart.map(item => Number(item.maSach ?? item.MaSach));

        const eligibleMuaXTangY = activePromos.filter(p => {
            const loai = p.loaiKhuyenMai || p.LoaiKhuyenMai;
            const mua = Number(p.soLuongMua ?? p.SoLuongMua ?? 0);
            const tang = Number(p.soLuongTang ?? p.SoLuongTang ?? 0);
            return loai === 'MuaXTangY' && mua > 0 && tang > 0;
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

    const handleUpdateCartQty = async (maSach, delta) => {
        const item = cart.find(i => (i.maSach || i.MaSach) === maSach);
        if (!item) return;
        const newQty = (item.soLuong || item.SoLuong || 1) + delta;

        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/cap-nhat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ maNguoiDung: currentUserId, maSach, soLuong: newQty })
            });
            if (res.ok) await onRefreshCart();
        } catch (err) {
            console.error(err);
        }
    };

    const handleRemoveItem = async (maSach) => {
        try {
            const res = await fetch('http://127.0.0.1:5019/api/GioHang/cap-nhat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ maNguoiDung: currentUserId, maSach, soLuong: 0 })
            });
            if (res.ok) await onRefreshCart();
        } catch (err) {
            console.error(err);
        }
    };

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

        try {
            const res = await fetch('http://127.0.0.1:5019/api/DonHang/tao-don-hang', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    maNguoiDung: currentUserId,
                    tongTien: finalPayableAmount,
                    phuongThucThanhToan: paymentMethod,
                    diaChiGiaoHang: diaChiGiaoHang.trim() ? diaChiGiaoHang : 'TP. Hồ Chí Minh',
                    chiTietDonHangs
                })
            });

            if (res.ok) {
                const data = await res.json();
                const methodLabel = paymentMethod === 'CHUYEN_KHOAN' ? 'Chuyển khoản ngân hàng' : 'COD';
                alert(`🎉 Đặt hàng thành công! Mã đơn hàng: #${data.maDonHang || data.MaDonHang || 'OK'} (${methodLabel})`);

                await fetch(`http://127.0.0.1:5019/api/GioHang/xoa/${currentUserId}`, { method: 'DELETE' });
                setCart([]);
                setPaymentMethod('COD');
                onClose();
                onAfterCheckout?.();
            } else {
                const errData = await res.json();
                alert(`⚠️ Đặt hàng thất bại: ${errData.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    return (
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
                                    <button type="button" onClick={() => setIsEditingAddress(true)} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                        ✏️ Sửa địa chỉ
                                    </button>
                                ) : (
                                    <button type="button" onClick={() => setIsEditingAddress(false)} style={{ background: 'none', border: 'none', color: '#28a745', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                                        ✔ Xong
                                    </button>
                                )}
                            </div>
                            {!isEditingAddress ? (
                                <div style={{ fontSize: '14px', color: '#333', padding: '4px 0', fontWeight: '500' }}>
                                    {diaChiGiaoHang || 'Chưa có địa chỉ trong hệ thống'}
                                </div>
                            ) : (
                                <input
                                    type="text"
                                    value={diaChiGiaoHang}
                                    onChange={e => setDiaChiGiaoHang(e.target.value)}
                                    placeholder="Nhập địa chỉ nhận hàng mới..."
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none', boxSizing: 'border-box', marginTop: '4px', backgroundColor: 'white' }}
                                />
                            )}
                        </div>

                        <div style={{ backgroundColor: '#f8f9fa', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#333', marginBottom: '6px' }}>💳 Phương thức thanh toán:</div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', cursor: 'pointer', fontSize: '13px', color: '#334155' }}>
                                <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={e => setPaymentMethod(e.target.value)} />
                                <span>Thanh toán khi nhận hàng (COD)</span>
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#334155' }}>
                                <input type="radio" name="paymentMethod" value="CHUYEN_KHOAN" checked={paymentMethod === 'CHUYEN_KHOAN'} onChange={e => setPaymentMethod(e.target.value)} />
                                <span>Chuyển khoản ngân hàng</span>
                            </label>
                            {paymentMethod === 'CHUYEN_KHOAN' && (
                                <div style={{ marginTop: '8px', padding: '8px 10px', backgroundColor: 'white', borderRadius: '6px', border: '1px dashed #cbd5e1', fontSize: '12px', color: '#334155' }}>
                                    <div>Ngân hàng: <b>MB Bank</b> - STK: <b>0123456789</b></div>
                                    <div>Số tiền: <b style={{ color: '#e63946' }}>{finalPayableAmount.toLocaleString()} VNĐ</b></div>
                                </div>
                            )}
                        </div>

                        <div style={{ borderTop: '2px solid #eee', paddingTop: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                                <span>Tiền sách:</span>
                                <b>{totalAmount.toLocaleString()} VNĐ</b>
                            </div>
                            {userRankDiscountPct > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: '600' }}>
                                    <span>Giảm hạng thành viên (-{userRankDiscountPct}%):</span>
                                    <span>-{rankDiscountAmount.toLocaleString()} VNĐ</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', marginTop: '2px' }}>
                                <b>Tổng thanh toán:</b>
                                <b style={{ color: '#e63946' }}>{finalPayableAmount.toLocaleString()} VNĐ</b>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button onClick={handleCheckout} style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Xác Nhận Đặt Hàng</button>
                    <button onClick={onClose} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng</button>
                </div>
            </div>
        </div>
    );
}

export default CustomerCartModal;