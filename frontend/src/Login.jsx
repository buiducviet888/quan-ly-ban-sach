import { useState } from 'react';

function Login({ onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false); // false: Đăng nhập, true: Đăng ký

    // State cho Đăng Nhập
    const [email, setEmail] = useState('');
    const [matKhau, setMatKhau] = useState('');

    // State cho Đăng Ký
    const [hoTen, setHoTen] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regMatKhau, setRegMatKhau] = useState('');
    const [soDienThoai, setSoDienThoai] = useState('');
    const [diaChi, setDiaChi] = useState('');

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Xử lý Đăng Nhập
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        try {
            const response = await fetch('http://127.0.0.1:5019/api/NguoiDung/dang-nhap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, matKhau })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data));
                onLoginSuccess(data);
            } else {
                setError(data.message || 'Đăng nhập thất bại!');
            }
        } catch (err) {
            console.error("Lỗi kết nối:", err);
            setError('Không thể kết nối đến máy chủ Backend.');
        }
    };

    // Xử lý Đăng Ký
    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        const payload = {
            hoTen: hoTen,
            email: regEmail,
            matKhauHash: regMatKhau, // Khớp với trường MatKhauHash trong C# Model NguoiDung
            soDienThoai: soDienThoai,
            diaChi: diaChi,
            vaiTro: 'KhachHang'
        };

        try {
            const response = await fetch('http://127.0.0.1:5019/api/NguoiDung/dang-ky', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMsg('🎉 Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.');
                setIsRegister(false); // Chuyển về màn hình đăng nhập
                // Reset form đăng ký
                setHoTen('');
                setRegEmail('');
                setRegMatKhau('');
                setSoDienThoai('');
                setDiaChi('');
            } else {
                setError(data.message || 'Đăng ký thất bại!');
            }
        } catch (err) {
            console.error("Lỗi kết nối:", err);
            setError('Không thể kết nối đến máy chủ Backend.');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            width: '100vw',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
            fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
            boxSizing: 'border-box',
            margin: 0,
            padding: '20px'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '440px',
                padding: '40px',
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                boxSizing: 'border-box'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                    <div style={{ fontSize: '40px', marginBottom: '8px' }}>📚</div>
                    <h2 style={{ margin: '0 0 6px 0', color: '#1e3c72', fontSize: '24px' }}>
                        {isRegister ? 'Tạo Tài Khoản Mới' : 'Đăng Nhập Hệ Thống'}
                    </h2>
                    <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Cửa Hàng Sách Trực Tuyến & POS</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px 15px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px', border: '1px solid #f5c6cb' }}>
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div style={{ backgroundColor: '#d4edda', color: '#155724', padding: '10px 15px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px', border: '1px solid #c3e6cb' }}>
                        {successMsg}
                    </div>
                )}

                {/* FORM ĐĂNG NHẬP */}
                {!isRegister ? (
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>Email tài khoản</label>
                            <input
                                type="email"
                                placeholder="Nhập email của bạn..."
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>Mật khẩu</label>
                            <input
                                type="password"
                                placeholder="Nhập mật khẩu..."
                                value={matKhau}
                                onChange={(e) => setMatKhau(e.target.value)}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <button type="submit" style={btnStyle}>
                            Đăng Nhập
                        </button>
                    </form>
                ) : (
                    /* FORM ĐĂNG KÝ */
                    <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                            <label style={labelStyle}>Họ và tên</label>
                            <input
                                type="text"
                                placeholder="Nhập họ tên đầy đủ..."
                                value={hoTen}
                                onChange={(e) => setHoTen(e.target.value)}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Email đăng ký</label>
                            <input
                                type="email"
                                placeholder="Nhập email..."
                                value={regEmail}
                                onChange={(e) => setRegEmail(e.target.value)}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Mật khẩu</label>
                            <input
                                type="password"
                                placeholder="Tạo mật khẩu bảo mật..."
                                value={regMatKhau}
                                onChange={(e) => setRegMatKhau(e.target.value)}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Số điện thoại</label>
                            <input
                                type="text"
                                placeholder="Nhập số điện thoại liên hệ..."
                                value={soDienThoai}
                                onChange={(e) => setSoDienThoai(e.target.value)}
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Địa chỉ giao hàng</label>
                            <input
                                type="text"
                                placeholder="Nhập địa chỉ nhận sách..."
                                value={diaChi}
                                onChange={(e) => setDiaChi(e.target.value)}
                                style={inputStyle}
                            />
                        </div>

                        <button type="submit" style={btnStyle}>
                            Đăng Ký Tài Khoản
                        </button>
                    </form>
                )}

                {/* Nút chuyển đổi qua lại giữa Đăng nhập và Đăng ký */}
                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#555' }}>
                    {!isRegister ? (
                        <span>
                            Chưa có tài khoản?{' '}
                            <button
                                onClick={() => { setIsRegister(true); setError(''); setSuccessMsg(''); }}
                                style={linkBtnStyle}
                            >
                                Đăng ký ngay
                            </button>
                        </span>
                    ) : (
                        <span>
                            Đã có tài khoản?{' '}
                            <button
                                onClick={() => { setIsRegister(false); setError(''); setSuccessMsg(''); }}
                                style={linkBtnStyle}
                            >
                                Đăng nhập tại đây
                            </button>
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

// Các style chung tái sử dụng cho gọn code
const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    boxSizing: 'border-box',
    border: '1px solid #ccc',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s'
};

const labelStyle = {
    display: 'block',
    marginBottom: '4px',
    fontWeight: '600',
    color: '#333',
    fontSize: '13px'
};

const btnStyle = {
    width: '100%',
    backgroundColor: '#2a5298',
    color: 'white',
    padding: '12px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '15px',
    marginTop: '8px',
    boxShadow: '0 4px 10px rgba(42, 82, 152, 0.3)'
};

const linkBtnStyle = {
    background: 'none',
    border: 'none',
    color: '#2a5298',
    fontWeight: 'bold',
    cursor: 'pointer',
    padding: 0,
    fontSize: '14px',
    textDecoration: 'underline'
};

export default Login;