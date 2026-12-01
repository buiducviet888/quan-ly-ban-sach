import { useState, useEffect } from 'react';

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
        return 'Mật khẩu mới phải có ít nhất 6 ký tự!';
    }
    if (!/[A-Z]/.test(password)) {
        return 'Mật khẩu mới phải có ít nhất 1 chữ cái viết hoa!';
    }
    if (!/[a-z]/.test(password)) {
        return 'Mật khẩu mới phải có ít nhất 1 chữ cái viết thường!';
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        return 'Mật khẩu mới phải có ít nhất 1 ký tự đặc biệt!';
    }
    return '';
}

function CustomerProfileModal({
    isOpen,
    onClose,
    currentUserId,
    user,
    profileInfo,
    setProfileInfo,
    diaChiGiaoHang,
    setDiaChiGiaoHang,
    userRankText,
    userRankDiscountPct,
    spentCompletedAmount,
    memberConfig,
    onSavedProfile
}) {
    const [profileForm, setProfileForm] = useState({
        hoTen: '',
        soDienThoai: '',
        diaChi: ''
    });
    const [savingProfile, setSavingProfile] = useState(false);

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showChangePw, setShowChangePw] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setProfileForm({
            hoTen: profileInfo.hoTen || user?.hoTen || user?.HoTen || '',
            soDienThoai: profileInfo.soDienThoai || '',
            diaChi: profileInfo.diaChi || diaChiGiaoHang || ''
        });
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowChangePw(false);
    }, [isOpen, profileInfo, user, diaChiGiaoHang]);

    if (!isOpen) return null;

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (savingProfile) return;

        const cleanName = profileForm.hoTen.trim();
        const cleanPhone = profileForm.soDienThoai.trim();
        const cleanAddress = profileForm.diaChi.trim();
        const userEmail = (profileInfo.email || user?.email || user?.Email || '').trim();

        if (!cleanName) {
            alert('Vui lòng nhập họ tên!');
            return;
        }
        if (!userEmail) {
            alert('Không tìm thấy email tài khoản để cập nhật hồ sơ!');
            return;
        }

        setSavingProfile(true);
        try {
            const res = await fetch(`http://127.0.0.1:5019/api/NguoiDung/cap-nhat/${currentUserId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hoTen: cleanName,
                    email: userEmail,
                    soDienThoai: cleanPhone,
                    diaChi: cleanAddress
                })
            });

            if (res.ok) {
                setProfileInfo(prev => ({
                    ...prev,
                    hoTen: cleanName,
                    email: userEmail,
                    soDienThoai: cleanPhone,
                    diaChi: cleanAddress
                }));
                if (cleanAddress) setDiaChiGiaoHang(cleanAddress);
                onClose();
                alert('✅ Đã cập nhật hồ sơ thành công!');
                onSavedProfile?.();
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`⚠️ Cập nhật hồ sơ thất bại: ${errData.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error('Lỗi cập nhật hồ sơ:', err);
            alert('Lỗi kết nối máy chủ khi lưu hồ sơ.');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (changingPassword) return;
        if (!oldPassword) {
            alert('Vui lòng nhập mật khẩu cũ!');
            return;
        }
        const strengthErr = validateStrongPassword(newPassword);
        if (strengthErr) {
            alert(strengthErr);
            return;
        }
        if (newPassword !== confirmPassword) {
            alert('Nhập lại mật khẩu mới không khớp!');
            return;
        }
        if (newPassword === oldPassword) {
            alert('Mật khẩu mới phải khác mật khẩu cũ!');
            return;
        }

        setChangingPassword(true);
        try {
            const [oldHash, newHash] = await Promise.all([
                hashPasswordSha256(oldPassword),
                hashPasswordSha256(newPassword)
            ]);

            const res = await fetch(`http://127.0.0.1:5019/api/NguoiDung/doi-mat-khau/${currentUserId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    matKhauCu: oldHash,
                    matKhauMoi: newHash,
                    nhapLaiMatKhauMoi: newHash
                })
            });

            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setShowChangePw(false);
                alert('✅ Đổi mật khẩu thành công!');
            } else {
                alert(`⚠️ Đổi mật khẩu thất bại: ${data.message || 'Vui lòng thử lại.'}`);
            }
        } catch (err) {
            console.error('Lỗi đổi mật khẩu:', err);
            alert('Lỗi kết nối máy chủ khi đổi mật khẩu.');
        } finally {
            setChangingPassword(false);
        }
    };

    const rawExtraTiers = Array.isArray(memberConfig?.mocMoRong)
        ? memberConfig.mocMoRong
        : (Array.isArray(memberConfig?.MocMoRong) ? memberConfig.MocMoRong : []);

    const tiers = rawExtraTiers.length > 0
        ? rawExtraTiers
            .map(m => {
                const key = String(m.maHang || m.MaHang || '').trim();
                const ten = String(m.tenHang || m.TenHang || key).trim();
                const lower = key.toLowerCase();
                const icon = lower === 'dong' ? '🥉' : lower === 'bac' ? '🥈' : lower === 'vang' ? '🥇' : '👑';
                return {
                    key,
                    name: `${icon} Hạng ${ten}`,
                    threshold: Number(m.soTienMoc ?? m.SoTienMoc ?? 0)
                };
            })
            .filter(t => t.threshold > 0)
            .sort((a, x) => a.threshold - x.threshold)
        : [
            { key: 'Dong', name: '🥉 Hạng Đồng', threshold: Number(memberConfig?.mocDong ?? memberConfig?.MocDong ?? 0) },
            { key: 'Bac', name: '🥈 Hạng Bạc', threshold: Number(memberConfig?.mocBac ?? memberConfig?.MocBac ?? 0) },
            { key: 'Vang', name: '🥇 Hạng Vàng', threshold: Number(memberConfig?.mocVang ?? memberConfig?.MocVang ?? 0) }
        ]
            .filter(t => t.threshold > 0)
            .sort((a, x) => a.threshold - x.threshold);

    const nextTier = tiers.find(t => spentCompletedAmount < t.threshold);
    const prevThreshold = nextTier
        ? tiers.filter(t => t.threshold < nextTier.threshold).slice(-1)[0]?.threshold ?? 0
        : (tiers.slice(-1)[0]?.threshold ?? 0);

    const progressPct = nextTier
        ? Math.max(0, Math.min(100, Math.round((spentCompletedAmount / Math.max(1, nextTier.threshold)) * 100)))
        : 100;

    const remaining = nextTier ? Math.max(0, nextTier.threshold - spentCompletedAmount) : 0;

    return (
        <div
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1200 }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{ backgroundColor: 'white', padding: '24px', borderRadius: '10px', width: '460px', maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', color: '#1e3c72' }}>👤 Hồ Sơ Khách Hàng</h3>
                    <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                </div>

                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 14px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Hạng thành viên</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#1e3c72', marginTop: '2px' }}>
                            {userRankText}{userRankDiscountPct > 0 ? ` (Giảm ${userRankDiscountPct}% HĐ)` : ''}
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Số tiền đã tiêu (đơn hoàn thành)</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#15803d', marginTop: '2px' }}>
                            {spentCompletedAmount.toLocaleString()} VNĐ
                        </div>
                    </div>
                </div>

                <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '12px 14px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#0369a1', fontWeight: 'bold', marginBottom: '6px' }}>
                        <span>{nextTier ? `Tiến trình tới ${nextTier.name}` : 'Đã đạt mốc hạng cao nhất'}</span>
                        <span>{progressPct}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: '#e0f2fe', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ width: `${progressPct}%`, height: '100%', backgroundColor: '#0284c7', transition: 'width 0.25s ease' }} />
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155', marginTop: '6px' }}>
                        {nextTier
                            ? <>Còn thiếu <b>{remaining.toLocaleString()} VNĐ</b> (mốc {nextTier.threshold.toLocaleString()} VNĐ)</>
                            : <>Chi tiêu hiện tại: <b>{spentCompletedAmount.toLocaleString()} VNĐ</b></>}
                    </div>
                </div>

                <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>Họ và tên</label>
                        <input
                            type="text"
                            value={profileForm.hoTen}
                            onChange={(e) => setProfileForm(prev => ({ ...prev, hoTen: e.target.value }))}
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>Số điện thoại</label>
                        <input
                            type="text"
                            value={profileForm.soDienThoai}
                            onChange={(e) => setProfileForm(prev => ({ ...prev, soDienThoai: e.target.value }))}
                            placeholder="Nhập số điện thoại..."
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>Địa chỉ giao hàng</label>
                        <input
                            type="text"
                            value={profileForm.diaChi}
                            onChange={(e) => setProfileForm(prev => ({ ...prev, diaChi: e.target.value }))}
                            placeholder="Nhập địa chỉ nhận hàng..."
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                        <button type="button" onClick={onClose} style={{ backgroundColor: '#e2e8f0', color: '#1e293b', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                            Hủy
                        </button>
                        <button type="submit" disabled={savingProfile} style={{ backgroundColor: savingProfile ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                            {savingProfile ? 'Đang lưu...' : 'Lưu hồ sơ'}
                        </button>
                    </div>
                </form>

                <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '18px', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e3c72' }}>🔐 Đổi mật khẩu</div>
                    <input type={showChangePw ? 'text' : 'password'} value={oldPassword} onChange={e => setOldPassword(e.target.value)} placeholder="Nhập mật khẩu cũ..." style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    <input type={showChangePw ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Mật khẩu mới (≥ 6 ký tự, 1 hoa, 1 thường, 1 đặc biệt)..." style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    <input type={showChangePw ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Nhập lại mật khẩu mới..." style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#334155', cursor: 'pointer', userSelect: 'none' }}>
                            <input type="checkbox" checked={showChangePw} onChange={e => setShowChangePw(e.target.checked)} />
                            Hiện mật khẩu
                        </label>
                        <button type="button" onClick={handleChangePassword} disabled={changingPassword} style={{ backgroundColor: changingPassword ? '#94a3b8' : '#0f766e', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
                            {changingPassword ? 'Đang đổi...' : 'Đổi mật khẩu'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CustomerProfileModal;