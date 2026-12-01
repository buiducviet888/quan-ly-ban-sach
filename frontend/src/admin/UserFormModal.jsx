import { useState } from 'react';

function UserFormModal({
    showCreateUserModal,
    createUserMode,
    onCloseCreate,
    onCreateSubmit,
    newHoTen,
    setNewHoTen,
    newEmail,
    setNewEmail,
    newMatKhau,
    setNewMatKhau,
    newSoDienThoai,
    setNewSoDienThoai,
    newDiaChi,
    setNewDiaChi,
    newVaiTro,
    setNewVaiTro,
    editingUser,
    onCloseEdit,
    onUpdateSubmit,
    savingUserEdit,
    editHoTen,
    setEditHoTen,
    editEmail,
    setEditEmail,
    editSoDienThoai,
    setEditSoDienThoai,
    editDiaChi,
    setEditDiaChi,
    editVaiTro,
    setEditVaiTro,
    editMatKhauMoi,
    setEditMatKhauMoi
}) {
    const [showEditPassword, setShowEditPassword] = useState(false);
    const [showCreatePassword, setShowCreatePassword] = useState(false);

    const handleCloseEditModal = () => {
        setShowEditPassword(false);
        onCloseEdit();
    };

    const handleCloseCreateModal = () => {
        setShowCreatePassword(false);
        onCloseCreate();
    };

    return (
        <>
            {editingUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: 'white', padding: '26px', borderRadius: '10px', width: '460px', maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 16px 0', color: '#1e3c72' }}>
                            ✏️ Sửa Thông Tin Tài Khoản #{editingUser.maNguoiDung || editingUser.MaNguoiDung}
                        </h3>
                        <form onSubmit={onUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Họ tên:</label>
                                <input type="text" value={editHoTen} onChange={e => setEditHoTen(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Email:</label>
                                <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Vai trò:</label>
                                <select value={editVaiTro} onChange={e => setEditVaiTro(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}>
                                    <option value="NhanVien">NhanVien (Nhân viên)</option>
                                    <option value="QuanLy">QuanLy (Quản lý)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Số điện thoại:</label>
                                <input type="text" value={editSoDienThoai} onChange={e => setEditSoDienThoai(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Địa chỉ:</label>
                                <input type="text" value={editDiaChi} onChange={e => setEditDiaChi(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Mật khẩu mới (để trống nếu giữ nguyên):</label>
                                <input
                                    type={showEditPassword ? 'text' : 'password'}
                                    value={editMatKhauMoi}
                                    onChange={e => setEditMatKhauMoi(e.target.value)}
                                    placeholder="Nhập mật khẩu cấp lại (vd: 123456)..."
                                    style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
                                />
                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '12px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                                    <input
                                        type="checkbox"
                                        checked={showEditPassword}
                                        onChange={e => setShowEditPassword(e.target.checked)}
                                    />
                                    Hiện mật khẩu
                                </label>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button type="submit" disabled={savingUserEdit} style={{ flex: 1, backgroundColor: savingUserEdit ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                    {savingUserEdit ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                                </button>
                                <button type="button" onClick={handleCloseEditModal} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showCreateUserModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: 'white', padding: '28px', borderRadius: '10px', width: '480px', maxWidth: '92vw', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 18px 0', color: '#1e3c72' }}>
                            {createUserMode === 'customers' ? '➕ Tạo Tài Khoản Khách Hàng Mới' : '➕ Tạo Tài Khoản Admin / Nhân Viên'}
                        </h3>
                        <form onSubmit={onCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Vai trò:</label>
                                {createUserMode === 'customers' ? (
                                    <input
                                        type="text"
                                        value="KhachHang (Khách hàng)"
                                        disabled
                                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9', fontWeight: 'bold' }}
                                    />
                                ) : (
                                    <select
                                        value={newVaiTro}
                                        onChange={e => setNewVaiTro(e.target.value)}
                                        style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', fontWeight: '600' }}
                                    >
                                        <option value="NhanVien">NhanVien (Nhân viên)</option>
                                        <option value="QuanLy">QuanLy (Quản lý)</option>
                                    </select>
                                )}
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Họ tên:</label>
                                <input type="text" value={newHoTen} onChange={e => setNewHoTen(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Email:</label>
                                <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Mật khẩu:</label>
                                <input
                                    type={showCreatePassword ? 'text' : 'password'}
                                    value={newMatKhau}
                                    onChange={e => setNewMatKhau(e.target.value)}
                                    required
                                    style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                                />
                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '12px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                                    <input
                                        type="checkbox"
                                        checked={showCreatePassword}
                                        onChange={e => setShowCreatePassword(e.target.checked)}
                                    />
                                    Hiện mật khẩu
                                </label>
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Số điện thoại:</label>
                                <input type="text" value={newSoDienThoai} onChange={e => setNewSoDienThoai(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div>
                                <label style={{ fontSize: '13px', fontWeight: '600' }}>Địa chỉ:</label>
                                <input type="text" value={newDiaChi} onChange={e => setNewDiaChi(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                <button type="submit" style={{ flex: 1, backgroundColor: '#28a745', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Tài Khoản</button>
                                <button type="button" onClick={handleCloseCreateModal} style={{ flex: 1, backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default UserFormModal;