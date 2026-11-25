import { useState, useEffect } from 'react';
import Login from './Login';
import AdminDashboard from './AdminDashboard';
import StaffDashboard from './StaffDashboard';
import CustomerDashboard from './CustomerDashboard';
import SachDetail from './SachDetail';

function App() {
    const [user, setUser] = useState(null);
    const [selectedSachId, setSelectedSachId] = useState(null);
    const [cart, setCart] = useState([]);

    // Đọc thông tin user từ localStorage khi khởi động
    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            // Tự động tải giỏ hàng từ CSDL tương ứng với user đang đăng nhập
            const userId = parsedUser.maNguoiDung || parsedUser.MaNguoiDung || 1;
            fetch(`http://127.0.0.1:5019/api/GioHang/${userId}`)
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setCart(data);
                })
                .catch(err => console.error("Lỗi tải giỏ hàng:", err));
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        setSelectedSachId(null);
        setCart([]);
    };

    if (!user) {
        return <Login onLoginSuccess={(userData) => {
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            // Tải giỏ hàng ngay khi đăng nhập thành công
            const userId = userData.maNguoiDung || userData.MaNguoiDung || 1;
            fetch(`http://127.0.0.1:5019/api/GioHang/${userId}`)
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setCart(data);
                })
                .catch(err => console.error("Lỗi tải giỏ hàng:", err));
        }} />;
    }

    if (user.vaiTro === 'QuanLy') {
        return <AdminDashboard user={user} onLogout={handleLogout} />;
    }

    if (user.vaiTro === 'NhanVien') {
        return <StaffDashboard user={user} onLogout={handleLogout} />;
    }

    if (selectedSachId) {
        return (
            <SachDetail
                maSach={selectedSachId}
                onBack={() => setSelectedSachId(null)}
                user={user}
                onLogout={handleLogout}
                cart={cart}
                setCart={setCart}
            />
        );
    }

    return (
        <CustomerDashboard
            user={user}
            onLogout={handleLogout}
            onSelectSach={(id) => setSelectedSachId(id)}
            cart={cart}
            setCart={setCart}
        />
    );
}

export default App;