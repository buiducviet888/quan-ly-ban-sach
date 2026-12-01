import { useState } from 'react';
import { thanhVienApi } from '../api/thanhVienApi';
import CustomerRankPanel from '../CustomerRankPanel';
import UserFormModal from './UserFormModal';

async function hashPasswordSha256(plainPassword) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

function AdminNguoiDungPanel({
    userList,
    orderList,
    mocDong,
    setMocDong,
    mocBac,
    setMocBac,
    mocVang,
    setMocVang,
    phanTramDong,
    setPhanTramDong,
    phanTramBac,
    setPhanTramBac,
    phanTramVang,
    setPhanTramVang,
    mocMoRong,
    onRefreshUsers,
    onRefreshCauHinh
}) {
    const [userSubTab, setUserSubTab] = useState('staff'); // 'staff' hoặc 'customers'
    const [selectedRankFilter, setSelectedRankFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');

    // State tạo tài khoản mới
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const [createUserMode, setCreateUserMode] = useState('staff'); // 'staff' | 'customers'
    const [newHoTen, setNewHoTen] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newMatKhau, setNewMatKhau] = useState('');
    const [newSoDienThoai, setNewSoDienThoai] = useState('');
    const [newDiaChi, setNewDiaChi] = useState('');
    const [newVaiTro, setNewVaiTro] = useState('NhanVien');

    // State sửa thông tin tài khoản Admin / Nhân Viên
    const [editingUser, setEditingUser] = useState(null);
    const [editHoTen, setEditHoTen] = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editSoDienThoai, setEditSoDienThoai] = useState('');
    const [editDiaChi, setEditDiaChi] = useState('');
    const [editVaiTro, setEditVaiTro] = useState('NhanVien');
    const [editMatKhauMoi, setEditMatKhauMoi] = useState('');
    const [savingUserEdit, setSavingUserEdit] = useState(false);

    const handleOpenCreateUserModal = (mode) => {
        setCreateUserMode(mode);
        setNewHoTen('');
        setNewEmail('');
        setNewMatKhau('');
        setNewSoDienThoai('');
        setNewDiaChi('');
        setNewVaiTro(mode === 'customers' ? 'KhachHang' : 'NhanVien');
        setShowCreateUserModal(true);
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        if (newMatKhau.trim().length < 4) {
            alert('Mật khẩu phải có ít nhất 4 ký tự!');
            return;
        }

        const roleToCreate = createUserMode === 'customers'
            ? 'KhachHang'
            : (newVaiTro === 'QuanLy' ? 'QuanLy' : 'NhanVien');

        const hashedPassword = await hashPasswordSha256(newMatKhau.trim());
        const payload = {
            hoTen: newHoTen.trim(),
            email: newEmail.trim(),
            matKhau: hashedPassword,
            matKhauHash: hashedPassword,
            soDienThoai: newSoDienThoai.trim() || null,
            diaChi: newDiaChi.trim() || null,
            vaiTro: roleToCreate,
            trangThai: true
        };

        try {
            const { ok, data } = await thanhVienApi.createUser(payload);
            if (ok) {
                alert(`✅ Tạo tài khoản ${roleToCreate} thành công!`);
                setShowCreateUserModal(false);
                onRefreshUsers();
            } else {
                alert(`⚠️ Tạo tài khoản thất bại: ${data.message || 'Kiểm tra lại thông tin.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        }
    };

    const handleOpenEditUserModal = (u) => {
        setEditingUser(u);
        setEditHoTen(u.hoTen || u.HoTen || '');
        setEditEmail(u.email || u.Email || '');
        setEditSoDienThoai(u.soDienThoai || u.SoDienThoai || '');
        setEditDiaChi(u.diaChi || u.DiaChi || '');
        setEditVaiTro(u.vaiTro || u.VaiTro || 'NhanVien');
        setEditMatKhauMoi('');
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!editingUser || savingUserEdit) return;
        const uid = editingUser.maNguoiDung || editingUser.MaNguoiDung;

        const rawNewPw = editMatKhauMoi.trim();
        if (rawNewPw && rawNewPw.length < 4) {
            alert('Mật khẩu mới phải có ít nhất 4 ký tự!');
            return;
        }

        setSavingUserEdit(true);
        try {
            const hashedNewPw = rawNewPw ? await hashPasswordSha256(rawNewPw) : null;
            const { ok, data } = await thanhVienApi.updateUser(uid, {
                hoTen: editHoTen.trim(),
                email: editEmail.trim(),
                soDienThoai: editSoDienThoai.trim() || null,
                diaChi: editDiaChi.trim() || null,
                vaiTro: editVaiTro,
                matKhauMoi: hashedNewPw
            });

            if (ok) {
                alert(`✅ ${data?.message || 'Cập nhật thông tin tài khoản thành công!'}`);
                setEditingUser(null);
                await onRefreshUsers();
            } else {
                alert(`⚠️ ${data?.message || 'Cập nhật thông tin thất bại.'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối đến máy chủ.');
        } finally {
            setSavingUserEdit(false);
        }
    };

    const handleToggleLockUser = async (maNguoiDung) => {
        try {
            const { ok } = await thanhVienApi.toggleLockUser(maNguoiDung);
            if (ok) {
                alert('Cập nhật trạng thái thành công!');
                onRefreshUsers();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredStaffAndAdmin = userList.filter(u => {
        const vaiTro = u.vaiTro || u.VaiTro;
        if (vaiTro === 'KhachHang') return false;
        const hoTen = u.hoTen || u.HoTen || '';
        const email = u.email || u.Email || '';
        const matchesSearch = hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'All' || vaiTro === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', gap: '10px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    onClick={() => setUserSubTab('staff')}
                    style={{
                        padding: '9px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        backgroundColor: userSubTab === 'staff' ? '#1e3c72' : '#f1f5f9',
                        color: userSubTab === 'staff' ? 'white' : '#334155'
                    }}
                >
                    🛡️ Admin & Nhân Viên
                </button>
                <button
                    type="button"
                    onClick={() => setUserSubTab('customers')}
                    style={{
                        padding: '9px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        backgroundColor: userSubTab === 'customers' ? '#1e3c72' : '#f1f5f9',
                        color: userSubTab === 'customers' ? 'white' : '#334155'
                    }}
                >
                    👑 Khách Hàng & Mốc Thành Viên
                </button>
            </div>

            {userSubTab === 'staff' && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                        <h3 style={{ margin: 0, color: '#333' }}>👥 Quản Lý Tài Khoản (Admin & Nhân Viên)</h3>
                        <button
                            type="button"
                            onClick={() => handleOpenCreateUserModal('staff')}
                            style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                        >
                            ➕ Tạo Tài Khoản Mới
                        </button>
                    </div>
                    <div style={{ display: 'flex', gap: '15px', margin: '20px 0' }}>
                        <input
                            type="text"
                            placeholder="🔍 Tìm kiếm theo tên hoặc email..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                        />
                        <select
                            value={roleFilter}
                            onChange={e => setRoleFilter(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                        >
                            <option value="All">Tất cả vai trò</option>
                            <option value="QuanLy">Quản lý</option>
                            <option value="NhanVien">Nhân viên</option>
                        </select>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '10px' }}>ID</th>
                                <th style={{ padding: '10px' }}>Họ Tên</th>
                                <th style={{ padding: '10px' }}>Email</th>
                                <th style={{ padding: '10px' }}>Vai Trò</th>
                                <th style={{ padding: '10px' }}>Trạng Thái</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Hành Động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStaffAndAdmin.map(u => {
                                const uid = u.maNguoiDung || u.MaNguoiDung;
                                const vaiTro = u.vaiTro || u.VaiTro;
                                const trangThai = u.trangThai ?? u.TrangThai ?? true;
                                return (
                                    <tr key={uid} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '10px' }}>{uid}</td>
                                        <td style={{ padding: '10px', fontWeight: '600' }}>{u.hoTen || u.HoTen}</td>
                                        <td style={{ padding: '10px', color: '#666' }}>{u.email || u.Email}</td>
                                        <td style={{ padding: '10px' }}><b>{vaiTro}</b></td>
                                        <td style={{ padding: '10px' }}>
                                            <span style={{ color: trangThai === false ? 'red' : 'green', fontWeight: 'bold' }}>
                                                {trangThai === false ? 'Đã khóa' : 'Hoạt động'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px', textAlign: 'center' }}>
                                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEditUserModal(u)}
                                                    style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                                                >
                                                    ✏️ Sửa
                                                </button>
                                                {vaiTro !== 'QuanLy' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleLockUser(uid)}
                                                        style={{ backgroundColor: trangThai === false ? '#28a745' : '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                                                    >
                                                        {trangThai === false ? '🔓 Mở Khóa' : '🔒 Khóa'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </>
            )}

            {userSubTab === 'customers' && (
                <CustomerRankPanel
                    userList={userList}
                    orderList={orderList}
                    mocDong={mocDong}
                    setMocDong={setMocDong}
                    mocBac={mocBac}
                    setMocBac={setMocBac}
                    mocVang={mocVang}
                    setMocVang={setMocVang}
                    phanTramDong={phanTramDong}
                    setPhanTramDong={setPhanTramDong}
                    phanTramBac={phanTramBac}
                    setPhanTramBac={setPhanTramBac}
                    phanTramVang={phanTramVang}
                    setPhanTramVang={setPhanTramVang}
                    mocMoRong={mocMoRong}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    selectedRankFilter={selectedRankFilter}
                    setSelectedRankFilter={setSelectedRankFilter}
                    onOpenCreateCustomerModal={() => handleOpenCreateUserModal('customers')}
                    onRefreshUsers={onRefreshUsers}
                    onRefreshCauHinh={onRefreshCauHinh}
                />
            )}

            <UserFormModal
                showCreateUserModal={showCreateUserModal}
                createUserMode={createUserMode}
                onCloseCreate={() => setShowCreateUserModal(false)}
                onCreateSubmit={handleCreateUser}
                newHoTen={newHoTen}
                setNewHoTen={setNewHoTen}
                newEmail={newEmail}
                setNewEmail={setNewEmail}
                newMatKhau={newMatKhau}
                setNewMatKhau={setNewMatKhau}
                newSoDienThoai={newSoDienThoai}
                setNewSoDienThoai={setNewSoDienThoai}
                newDiaChi={newDiaChi}
                setNewDiaChi={setNewDiaChi}
                newVaiTro={newVaiTro}
                setNewVaiTro={setNewVaiTro}
                editingUser={editingUser}
                onCloseEdit={() => setEditingUser(null)}
                onUpdateSubmit={handleUpdateUser}
                savingUserEdit={savingUserEdit}
                editHoTen={editHoTen}
                setEditHoTen={setEditHoTen}
                editEmail={editEmail}
                setEditEmail={setEditEmail}
                editSoDienThoai={editSoDienThoai}
                setEditSoDienThoai={setEditSoDienThoai}
                editDiaChi={editDiaChi}
                setEditDiaChi={setEditDiaChi}
                editVaiTro={editVaiTro}
                setEditVaiTro={setEditVaiTro}
                editMatKhauMoi={editMatKhauMoi}
                setEditMatKhauMoi={setEditMatKhauMoi}
            />
        </div>
    );
}

export default AdminNguoiDungPanel;