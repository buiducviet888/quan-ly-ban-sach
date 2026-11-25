import { useState, useEffect } from 'react';

function LichSuDonHang({ user, onBack }) {
    const [donHangs, setDonHangs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://127.0.0.1:5019/api/DonHang/nguoi-dung/${user.maNguoiDung || 1}`)
            .then(res => res.json())
            .then(data => {
                setDonHangs(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [user]);

    return (
        <div style={{ maxWidth: '900px', margin: '40px auto', backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <button onClick={onBack} style={{ backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px', fontWeight: 'bold' }}>
                ← Quay lại trang chủ
            </button>

            <h2 style={{ color: '#1e3c72', marginBottom: '20px' }}>📦 Lịch Sử Đơn Hàng Của Tôi</h2>

            {loading ? (
                <p>Đang tải lịch sử đơn hàng...</p>
            ) : donHangs.length === 0 ? (
                <p>Bạn chưa có đơn hàng nào.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                            <th style={{ padding: '12px' }}>Mã Đơn</th>
                            <th style={{ padding: '12px' }}>Ngày Đặt</th>
                            <th style={{ padding: '12px' }}>Tổng Tiền</th>
                            <th style={{ padding: '12px' }}>Thanh Toán</th>
                            <th style={{ padding: '12px' }}>Trạng Thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {donHangs.map(dh => (
                            <tr key={dh.maDonHang} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '12px' }}><b>#{dh.maDonHang}</b></td>
                                <td style={{ padding: '12px' }}>{new Date(dh.ngayDatHang).toLocaleString()}</td>
                                <td style={{ padding: '12px', color: '#e63946', fontWeight: 'bold' }}>{dh.tongTien?.toLocaleString()} VNĐ</td>
                                <td style={{ padding: '12px' }}>{dh.phuongThucThanhToan}</td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{ padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#e2e8f0', color: '#333' }}>
                                        {dh.trangThaiDonHang}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default LichSuDonHang;