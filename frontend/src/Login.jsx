import { useState } from 'react';

async function hashPasswordSha256(plainPassword) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

function validateStrongPassword(password) {
    if (!password || password.length < 6) {
        return 'Mật khẩu phải có ít nhất 6 ký tự!';
    }
    if (!/[A-Z]/.test(password)) {
        return 'Mật khẩu phải có ít nhất 1 chữ cái viết hoa!';
    }
    if (!/[a-z]/.test(password)) {
        return 'Mật khẩu phải có ít nhất 1 chữ cái viết thường!';
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        return 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt!';
    }
    return '';
}

function Login({ onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [email, setEmail] = useState('');
    const [matKhau, setMatKhau] = useState('');

    const [hoTen, setHoTen] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regMatKhau, setRegMatKhau] = useState('');
    const [soDienThoai, setSoDienThoai] = useState('');
    const [diaChi, setDiaChi] = useState('');

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const switchMode = (nextRegister) => {
        setIsRegister(nextRegister);
        setShowPassword(false);
        setError('');
        setSuccessMsg('');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        try {
            const hashedPassword = await hashPasswordSha256(matKhau);
            const response = await fetch('http://127.0.0.1:5019/api/NguoiDung/dang-nhap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    matKhau: hashedPassword
                })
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

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        const pwError = validateStrongPassword(regMatKhau);
        if (pwError) {
            setError(pwError);
            return;
        }

        const hashedRegPassword = await hashPasswordSha256(regMatKhau);
        const payload = {
            hoTen: hoTen.trim(),
            email: regEmail.trim(),
            matKhauHash: hashedRegPassword,
            soDienThoai: soDienThoai.trim(),
            diaChi: diaChi.trim(),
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
                setIsRegister(false);
                setShowPassword(false);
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
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Nhập mật khẩu..."
                                value={matKhau}
                                onChange={(e) => setMatKhau(e.target.value)}
                                required
                                style={inputStyle}
                            />
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '13px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                                <input
                                    type="checkbox"
                                    checked={showPassword}
                                    onChange={(e) => setShowPassword(e.target.checked)}
                                />
                                Hiện mật khẩu
                            </label>
                        </div>

                        <button type="submit" style={btnStyle}>
                            Đăng Nhập
                        </button>
                    </form>
                ) : (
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
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Ít nhất 6 ký tự: 1 chữ hoa, 1 thường, 1 ký tự đặc biệt"
                                value={regMatKhau}
                                onChange={(e) => setRegMatKhau(e.target.value)}
                                required
                                style={inputStyle}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', gap: '8px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '11px', color: '#64748b' }}>
                                    ≥ 6 ký tự, gồm 1 hoa, 1 thường, 1 đặc biệt.
                                </span>
                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#334155', cursor: 'pointer', userSelect: 'none' }}>
                                    <input
                                        type="checkbox"
                                        checked={showPassword}
                                        onChange={(e) => setShowPassword(e.target.checked)}
                                    />
                                    Hiện mật khẩu
                                </label>
                            </div>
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

                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#555' }}>
                    {!isRegister ? (
                        <span>
                            Chưa có tài khoản?{' '}
                            <button
                                onClick={() => switchMode(true)}
                                style={linkBtnStyle}
                            >
                                Đăng ký ngay
                            </button>
                        </span>
                    ) : (
                        <span>
                            Đã có tài khoản?{' '}
                            <button
                                onClick={() => switchMode(false)}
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