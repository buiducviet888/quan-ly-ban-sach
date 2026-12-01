import { useState } from 'react';
import DonHangPopupModal from '../DonHangPopupModal';

function AdminThongKePanel({ sachList, orderList, userList }) {
    const [thongKeSubTab, setThongKeSubTab] = useState('doanhthu'); // 'doanhthu' hoặc 'sach'
    const [sachFilterMode, setSachFilterMode] = useState('banchay'); // 'banchay' | 'thapcao' | 'doanhthucaonhat'
    const [sachTimeFilter, setSachTimeFilter] = useState('all'); // 'all' | 'week' | 'month' | 'year'

    const [timeFilter, setTimeFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedWeekStart, setSelectedWeekStart] = useState('');

    const [selectedStatusTitle, setSelectedStatusTitle] = useState(null);
    const [chartMode, setChartMode] = useState('days');
    const [chartChannelFilter, setChartChannelFilter] = useState('ALL');

    const filteredOrders = orderList.filter(o => {
        const orderDateStr = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (!orderDateStr) return true;
        const orderDate = new Date(orderDateStr);
        const now = new Date();

        if (timeFilter === 'today') {
            const todayStr = now.toISOString().split('T')[0];
            return orderDateStr.startsWith(todayStr) || orderDate.toISOString().split('T')[0] === todayStr;
        } else if (timeFilter === 'thisWeek') {
            const firstDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            firstDayOfWeek.setHours(0, 0, 0, 0);
            return orderDate >= firstDayOfWeek;
        } else if (timeFilter === 'thisMonth') {
            return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        } else if (timeFilter === 'thisYear') {
            return orderDate.getFullYear() === now.getFullYear();
        } else if (timeFilter === 'custom') {
            if (!startDate && !endDate) return true;
            const start = startDate ? new Date(startDate) : new Date('2000-01-01');
            start.setHours(0, 0, 0, 0);
            const end = endDate ? new Date(endDate) : new Date();
            end.setHours(23, 59, 59, 999);
            return orderDate >= start && orderDate <= end;
        }
        return true;
    });

    const sachImportPriceMap = {};
    sachList.forEach(s => {
        const id = s.maSach || s.MaSach;
        if (id) {
            sachImportPriceMap[id] = Number(s.giaNhap ?? s.GiaNhap ?? 0);
        }
    });

    const calcOrderCost = (order) => {
        const chiTiet = order.chiTietDonHangs || order.ChiTietDonHangs || order.chitietdonhangs || [];
        return chiTiet.reduce((sum, item) => {
            const soLuong = Number(item.soLuong ?? item.SoLuong ?? item.soluong ?? 0);
            const maSach = item.maSach || item.MaSach || item.masach;
            const itemGiaNhap = item.giaNhap ?? item.GiaNhap;
            const donGiaNhap = itemGiaNhap !== undefined && itemGiaNhap !== null
                ? Number(itemGiaNhap)
                : (sachImportPriceMap[maSach] ?? 0);
            return sum + (soLuong * donGiaNhap);
        }, 0);
    };

    const completedOrdersInPeriod = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh');
    const onlineCompleted = completedOrdersInPeriod.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
    const posCompleted = completedOrdersInPeriod.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');

    const doanhThuOnline = onlineCompleted.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const doanhThuPOS = posCompleted.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const totalDoanhThu = doanhThuOnline + doanhThuPOS;
    const totalGiaVon = completedOrdersInPeriod.reduce((sum, o) => sum + calcOrderCost(o), 0);
    const totalLoiNhuan = totalDoanhThu - totalGiaVon;

    const totalDonHang = filteredOrders.length;
    const totalChoXuLy = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy').length;
    const totalDangGiao = filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DangGiao').length;

    const countBooks = (orders) => {
        return orders.reduce((sum, o) => {
            const chiTiet = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
            return sum + chiTiet.reduce((s, item) => s + (item.soLuong || item.SoLuong || item.soluong || 0), 0);
        }, 0);
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = orderList.filter(o => {
        const orderDateStr = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (!orderDateStr) return false;
        try {
            return orderDateStr.startsWith(todayStr) || new Date(orderDateStr).toISOString().split('T')[0] === todayStr;
        } catch {
            return false;
        }
    });

    const todayCompleted = todayOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh');
    const todayOnlineComp = todayCompleted.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
    const todayPosComp = todayCompleted.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');

    const todayDoanhThuOnline = todayOnlineComp.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const todayDoanhThuPOS = todayPosComp.reduce((sum, o) => sum + (o.tongTien || o.TongTien || 0), 0);
    const todayDoanhThu = todayDoanhThuOnline + todayDoanhThuPOS;
    const todayGiaVon = todayCompleted.reduce((sum, o) => sum + calcOrderCost(o), 0);
    const todayLoiNhuan = todayDoanhThu - todayGiaVon;
    const todaySoSach = countBooks(todayCompleted);

    const getPopupOrders = () => {
        if (selectedStatusTitle === 'TODAY_ALL') return todayOrders;
        if (selectedStatusTitle === 'TODAY_COMPLETED') return todayCompleted;
        if (selectedStatusTitle === 'ONLINE_ALL') return filteredOrders.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE');
        if (selectedStatusTitle === 'POS_ALL') return filteredOrders.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS');
        if (selectedStatusTitle === 'HoanThanh') return completedOrdersInPeriod;
        if (selectedStatusTitle === 'GIA_VON') return completedOrdersInPeriod;
        if (selectedStatusTitle === 'LOI_NHUAN') return completedOrdersInPeriod;
        if (selectedStatusTitle === 'ChoXuLy') return filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'ChoXuLy');
        if (selectedStatusTitle === 'DangGiao') return filteredOrders.filter(o => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'DangGiao');
        if (selectedStatusTitle === 'ALL_ORDERS') return filteredOrders;
        return [];
    };

    const getStartOfCurrentWeek = () => {
        const now = new Date();
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        d.setDate(d.getDate() + diff);
        return d;
    };

    const completedOrdersForBookStats = orderList.filter(o => {
        if ((o.trangThaiDonHang || o.TrangThaiDonHang) !== 'HoanThanh') return false;
        const rawDate = o.ngayDatHang || o.NgayDatHang || o.ngaydathang;
        if (sachTimeFilter === 'all' || !rawDate) return true;
        const orderDate = new Date(rawDate);
        if (isNaN(orderDate.getTime())) return true;

        const now = new Date();
        if (sachTimeFilter === 'week') return orderDate >= getStartOfCurrentWeek();
        if (sachTimeFilter === 'month') return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        if (sachTimeFilter === 'year') return orderDate.getFullYear() === now.getFullYear();
        return true;
    });

    const bookMetricsMap = {};
    completedOrdersForBookStats.forEach(o => {
        const chiTiet = o.chiTietDonHangs || o.ChiTietDonHangs || o.chitietdonhangs || [];
        chiTiet.forEach(item => {
            const maSach = item.maSach || item.MaSach || item.masach;
            if (!maSach) return;
            const soLuong = Number(item.soLuong ?? item.SoLuong ?? item.soluong ?? 0);
            const giaMua = Number(item.giaMua ?? item.GiaMua ?? 0);
            const itemGiaNhap = item.giaNhap ?? item.GiaNhap;
            const giaNhapDon = itemGiaNhap !== undefined && itemGiaNhap !== null
                ? Number(itemGiaNhap)
                : (sachImportPriceMap[maSach] ?? 0);
            const sachNav = item.maSachNavigation || item.MaSachNavigation;
            const tieuDeSach = (sachNav ? (sachNav.tieuDe || sachNav.TieuDe) : null) || item.tieuDe || item.TieuDe || `Sách #${maSach}`;

            if (!bookMetricsMap[maSach]) {
                bookMetricsMap[maSach] = {
                    maSach,
                    tieuDe: tieuDeSach,
                    tongSoLuongBan: 0,
                    doanhThu: 0,
                    giaVon: 0,
                    loiNhuan: 0
                };
            }
            const lineRevenue = soLuong * giaMua;
            const lineCost = soLuong * giaNhapDon;
            bookMetricsMap[maSach].tongSoLuongBan += soLuong;
            bookMetricsMap[maSach].doanhThu += lineRevenue;
            bookMetricsMap[maSach].giaVon += lineCost;
            bookMetricsMap[maSach].loiNhuan += (lineRevenue - lineCost);
        });
    });

    const allBooksWithMetrics = sachList.map(s => {
        const maSach = s.maSach || s.MaSach;
        const metric = bookMetricsMap[maSach];
        const giaNhapVal = Number(s.giaNhap ?? s.GiaNhap ?? 0);
        const giaBanVal = Number(s.giaBan ?? s.GiaBan ?? 0);
        const giaKmVal = Number(s.giaKhuyenMai ?? s.GiaKhuyenMai ?? 0);
        const donGiaHienTai = giaKmVal > 0 && giaKmVal < giaBanVal ? giaKmVal : giaBanVal;
        const tongBan = metric
            ? metric.tongSoLuongBan
            : (sachTimeFilter === 'all' ? Number(s.tongSoLuongBan ?? s.TongSoLuongBan ?? 0) : 0);
        const doanhThu = metric
            ? metric.doanhThu
            : (sachTimeFilter === 'all' ? tongBan * donGiaHienTai : 0);
        const giaVon = metric
            ? metric.giaVon
            : (sachTimeFilter === 'all' ? tongBan * giaNhapVal : 0);
        const loiNhuan = metric ? metric.loiNhuan : (doanhThu - giaVon);

        return {
            maSach,
            tieuDe: s.tieuDe || s.TieuDe || metric?.tieuDe || `Sách #${maSach}`,
            tenTheLoai: s.tenTheLoai || s.TenTheLoai || 'Chưa phân loại',
            giaNhap: giaNhapVal,
            soLuongTon: Number(s.soLuongTon ?? s.SoLuongTon ?? 0),
            tongSoLuongBan: tongBan,
            doanhThu,
            loiNhuan
        };
    });

    const filteredBooksByMode = (() => {
        if (sachFilterMode === 'thapcao') return [...allBooksWithMetrics].sort((a, b) => a.tongSoLuongBan - b.tongSoLuongBan);
        if (sachFilterMode === 'doanhthucaonhat') return [...allBooksWithMetrics].sort((a, b) => b.doanhThu - a.doanhThu);
        return [...allBooksWithMetrics].sort((a, b) => b.tongSoLuongBan - a.tongSoLuongBan);
    })();

    const formatShortMoney = (val) => {
        const num = Number(val) || 0;
        if (num <= 0) return '';
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}tr`;
        return `${(num / 1000).toFixed(0)}k`;
    };

    return (
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #eee', paddingBottom: '15px' }}>
                <h3 style={{ color: '#1e3c72', margin: 0 }}>📊 Thống Kê & Báo Cáo Quản Trị</h3>

                <div style={{ display: 'flex', gap: '8px', backgroundColor: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
                    <button
                        onClick={() => setThongKeSubTab('doanhthu')}
                        style={{ padding: '8px 18px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: thongKeSubTab === 'doanhthu' ? '#1e3c72' : 'transparent', color: thongKeSubTab === 'doanhthu' ? 'white' : '#555' }}
                    >
                        💰 Thống Kê Doanh Thu
                    </button>
                    <button
                        onClick={() => setThongKeSubTab('sach')}
                        style={{ padding: '8px 18px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: thongKeSubTab === 'sach' ? '#1e3c72' : 'transparent', color: thongKeSubTab === 'sach' ? 'white' : '#555' }}
                    >
                        📚 Thống Kê Sách & Kho
                    </button>
                </div>
            </div>

            {thongKeSubTab === 'doanhthu' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px', backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                        <h4 style={{ margin: 0, color: '#333' }}>📅 Bộ Lọc Thời Gian Doanh Thu</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <select
                                value={timeFilter}
                                onChange={e => setTimeFilter(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontWeight: '600', backgroundColor: 'white' }}
                            >
                                <option value="all">📅 Toàn thời gian</option>
                                <option value="today">📌 Hôm nay</option>
                                <option value="thisWeek">📆 Tuần này</option>
                                <option value="thisMonth">🗓️ Tháng này</option>
                                <option value="thisYear">📈 Năm nay</option>
                                <option value="custom">⚙️ Tùy chỉnh khoảng ngày...</option>
                            </select>

                            {timeFilter === 'custom' && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#fff', padding: '4px 8px', borderRadius: '6px', border: '1px solid #ccc' }}>
                                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '12px' }} />
                                    <span>đến</span>
                                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '12px' }} />
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ marginBottom: '25px' }}>
                        <h4 style={{ color: '#333', marginBottom: '12px' }}>📌 Hoạt Động Trong Ngày Hôm Nay (Click vào ô để xem danh sách đơn)</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                            <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#ecfdf5', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #10b981', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#047857', fontSize: '12px', fontWeight: 'bold' }}>💰 THỰC THU HÔM NAY (CHUNG)</p>
                                <h2 style={{ margin: 0, color: '#047857', fontSize: '20px' }}>{todayDoanhThu.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #059669', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '12px', fontWeight: 'bold' }}>🏪 POS (Tại quầy)</p>
                                <h2 style={{ margin: 0, color: '#065f46', fontSize: '20px' }}>{todayDoanhThuPOS.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#eff6ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #3b82f6', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold' }}>🌐 ONLINE (Hoàn thành)</p>
                                <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '20px' }}>{todayDoanhThuOnline.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('TODAY_COMPLETED')} style={{ backgroundColor: '#f0fdfa', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #0d9488', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#0f766e', fontSize: '12px', fontWeight: 'bold' }}>📊 LỢI NHUẬN HÔM NAY</p>
                                <h2 style={{ margin: 0, color: '#0f766e', fontSize: '20px' }}>{todayLoiNhuan.toLocaleString()} VNĐ</h2>
                                <span style={{ fontSize: '11px', color: '#475569' }}>Giá vốn: {todayGiaVon.toLocaleString()} VNĐ</span>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('TODAY_ALL')} style={{ backgroundColor: '#fffbeb', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #f59e0b', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#b45309', fontSize: '12px', fontWeight: 'bold' }}>📦 TỔNG ĐƠN HÔM NAY</p>
                                <h2 style={{ margin: 0, color: '#b45309', fontSize: '20px' }}>{todayOrders.length} đơn ({todaySoSach} cuốn)</h2>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '35px' }}>
                        <h4 style={{ color: '#333', marginBottom: '12px' }}>📈 Tổng Quan Doanh Thu & Vận Hành Theo Kỳ Đã Chọn (Click vào ô để xem danh sách đơn)</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                            <div onClick={() => setSelectedStatusTitle('HoanThanh')} style={{ backgroundColor: '#eef2ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #1e3c72', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#1e3c72', fontSize: '12px', fontWeight: 'bold' }}>💎 TỔNG THỰC THU (CHUNG)</p>
                                <h2 style={{ margin: 0, color: '#1e3c72', fontSize: '20px' }}>{totalDoanhThu.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('GIA_VON')} style={{ backgroundColor: '#f1f5f9', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #475569', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#334155', fontSize: '12px', fontWeight: 'bold' }}>🧾 TỔNG GIÁ VỐN (TRONG KỲ)</p>
                                <h2 style={{ margin: 0, color: '#334155', fontSize: '20px' }}>{totalGiaVon.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('LOI_NHUAN')} style={{ backgroundColor: '#f0fdfa', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #0d9488', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#0f766e', fontSize: '12px', fontWeight: 'bold' }}>💹 LỢI NHUẬN GỘP (TRONG KỲ)</p>
                                <h2 style={{ margin: 0, color: '#0f766e', fontSize: '20px' }}>{totalLoiNhuan.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('POS_ALL')} style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #10b981', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#047857', fontSize: '12px', fontWeight: 'bold' }}>🏪 Doanh Thu POS (Tại quầy)</p>
                                <h2 style={{ margin: 0, color: '#047857', fontSize: '20px' }}>{doanhThuPOS.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('ONLINE_ALL')} style={{ backgroundColor: '#eff6ff', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #3b82f6', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold' }}>🌐 Doanh Thu Online</p>
                                <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '20px' }}>{doanhThuOnline.toLocaleString()} VNĐ</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('ChoXuLy')} style={{ backgroundColor: '#fffbeb', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #d97706', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#b45309', fontSize: '12px', fontWeight: 'bold' }}>⏳ Online Chờ Xử Lý</p>
                                <h2 style={{ margin: 0, color: '#b45309', fontSize: '20px' }}>{totalChoXuLy} đơn</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('DangGiao')} style={{ backgroundColor: '#fdf2f8', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #ec4899', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#be185d', fontSize: '12px', fontWeight: 'bold' }}>🚚 Online Đang Giao</p>
                                <h2 style={{ margin: 0, color: '#be185d', fontSize: '20px' }}>{totalDangGiao} đơn</h2>
                            </div>
                            <div onClick={() => setSelectedStatusTitle('ALL_ORDERS')} style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #64748b', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <p style={{ margin: '0 0 4px 0', color: '#475569', fontSize: '12px', fontWeight: 'bold' }}>📋 Tổng Đơn (Trong Kỳ)</p>
                                <h2 style={{ margin: 0, color: '#475569', fontSize: '20px' }}>{totalDonHang} đơn</h2>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '35px', backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '8px', border: '1px solid #e9ecef' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                            <h4 style={{ color: '#1e3c72', margin: 0 }}>
                                📊 Biểu Đồ Doanh Thu Chi Tiết ({chartMode === 'days' ? 'Theo Ngày Trong Tuần' : chartMode === 'weeks' ? 'Theo Tuần Trong Tháng' : 'Theo Tháng Trong Năm'})
                            </h4>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                {chartMode === 'days' && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Chọn tuần:</label>
                                        <select
                                            value={selectedWeekStart}
                                            onChange={e => setSelectedWeekStart(e.target.value)}
                                            style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '12px', fontWeight: '600', backgroundColor: 'white' }}
                                        >
                                            {(() => {
                                                const options = [];
                                                const baseDate = new Date();
                                                const dayOfWeek = baseDate.getDay();
                                                const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                                                const currentMonday = new Date(baseDate);
                                                currentMonday.setDate(baseDate.getDate() + distanceToMonday);

                                                for (let i = -8; i <= 4; i++) {
                                                    const m = new Date(currentMonday);
                                                    m.setDate(currentMonday.getDate() + (i * 7));
                                                    const s = new Date(m);
                                                    s.setDate(m.getDate() + 6);
                                                    const valueStr = m.toISOString().split('T')[0];
                                                    const labelStr = `Tuần: ${m.getDate()}/${m.getMonth() + 1} - ${s.getDate()}/${s.getMonth() + 1}/${s.getFullYear()}`;
                                                    options.push(
                                                        <option key={valueStr} value={valueStr}>
                                                            {labelStr} {i === 0 ? '(Hiện tại)' : ''}
                                                        </option>
                                                    );
                                                }
                                                return options;
                                            })()}
                                        </select>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '4px', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                                    {[
                                        { key: 'ALL', label: 'Tất cả' },
                                        { key: 'POS', label: 'POS' },
                                        { key: 'ONLINE', label: 'Online' }
                                    ].map(ch => (
                                        <button
                                            key={ch.key}
                                            type="button"
                                            onClick={() => setChartChannelFilter(ch.key)}
                                            style={{
                                                padding: '5px 10px',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: chartChannelFilter === ch.key ? '#0f766e' : 'transparent',
                                                color: chartChannelFilter === ch.key ? 'white' : '#555'
                                            }}
                                        >
                                            {ch.label}
                                        </button>
                                    ))}
                                </div>

                                <div style={{ display: 'flex', gap: '5px', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                                    <button onClick={() => setChartMode('days')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'days' ? '#1e3c72' : 'transparent', color: chartMode === 'days' ? 'white' : '#555' }}>Ngày</button>
                                    <button onClick={() => setChartMode('weeks')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'weeks' ? '#1e3c72' : 'transparent', color: chartMode === 'weeks' ? 'white' : '#555' }}>Tuần</button>
                                    <button onClick={() => setChartMode('months')} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', backgroundColor: chartMode === 'months' ? '#1e3c72' : 'transparent', color: chartMode === 'months' ? 'white' : '#555' }}>Tháng</button>
                                </div>
                            </div>
                        </div>

                        {(() => {
                            let groupedData = [];
                            const now = new Date();
                            if (chartMode === 'days') {
                                let monday;
                                if (selectedWeekStart) {
                                    monday = new Date(selectedWeekStart);
                                } else {
                                    const currentDayOfWeek = now.getDay();
                                    const distanceToMonday = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
                                    monday = new Date(now);
                                    monday.setDate(now.getDate() + distanceToMonday);
                                }
                                monday.setHours(0, 0, 0, 0);
                                const daysOfWeek = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
                                groupedData = daysOfWeek.map((dayName, index) => {
                                    const d = new Date(monday);
                                    d.setDate(monday.getDate() + index);
                                    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                                    const formattedDate = `${d.getDate()}/${d.getMonth() + 1}`;
                                    const ordersOnThisDay = completedOrdersInPeriod.filter(o => (o.ngayDatHang || o.NgayDatHang || '').startsWith(dateStr));
                                    const posRev = ordersOnThisDay.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    const onlineRev = ordersOnThisDay.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    return { label: dayName, subLabel: formattedDate, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `${dayName} (${formattedDate})\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                });
                            } else if (chartMode === 'weeks') {
                                const labels = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
                                groupedData = labels.map((tuan, index) => {
                                    const startDay = index * 7 + 1;
                                    const endDay = (index + 1) * 7;
                                    const ordersInGroup = completedOrdersInPeriod.filter(o => {
                                        const d = new Date(o.ngayDatHang || o.NgayDatHang);
                                        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && d.getDate() >= startDay && d.getDate() <= endDay;
                                    });
                                    const posRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    const onlineRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    return { label: tuan, subLabel: `Tháng ${now.getMonth() + 1}`, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `${tuan}\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                });
                            } else if (chartMode === 'months') {
                                const labels = ['T.1', 'T.2', 'T.3', 'T.4', 'T.5', 'T.6', 'T.7', 'T.8', 'T.9', 'T.10', 'T.11', 'T.12'];
                                groupedData = labels.map((thang, index) => {
                                    const ordersInGroup = completedOrdersInPeriod.filter(o => new Date(o.ngayDatHang || o.NgayDatHang).getMonth() === index && new Date(o.ngayDatHang || o.NgayDatHang).getFullYear() === now.getFullYear());
                                    const posRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'POS').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    const onlineRev = ordersInGroup.filter(o => (o.loaiDonHang || o.LoaiDonHang) === 'ONLINE').reduce((s, o) => s + (o.tongTien || o.TongTien || 0), 0);
                                    return { label: thang, subLabel: `${now.getFullYear()}`, pos: posRev, online: onlineRev, total: posRev + onlineRev, tooltip: `Tháng ${index + 1}\n- POS: ${posRev.toLocaleString()} đ\n- Online: ${onlineRev.toLocaleString()} đ` };
                                });
                            }

                            const getChannelValue = (d) => {
                                if (chartChannelFilter === 'POS') return d.pos;
                                if (chartChannelFilter === 'ONLINE') return d.online;
                                return d.total;
                            };

                            const maxVal = Math.max(
                                ...groupedData.map(d => {
                                    if (chartChannelFilter === 'POS') return d.pos;
                                    if (chartChannelFilter === 'ONLINE') return d.online;
                                    return d.total;
                                }),
                                50000
                            );

                            return (
                                <div style={{ backgroundColor: 'white', borderRadius: '10px', padding: '22px 16px 12px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '220px', paddingBottom: '10px', borderBottom: '1.5px solid #e2e8f0', overflowX: 'auto', gap: '12px' }}>
                                        {groupedData.map((item, idx) => {
                                            const val = getChannelValue(item);
                                            const prevNonZeroVal = [...groupedData]
                                                .slice(0, idx)
                                                .reverse()
                                                .map(d => getChannelValue(d))
                                                .find(v => v > 0) || 0;
                                            const showTrend = val > 0 && prevNonZeroVal > 0 && val !== prevNonZeroVal;
                                            const isUp = val > prevNonZeroVal;
                                            const pct = prevNonZeroVal > 0 ? Math.round(((val - prevNonZeroVal) / prevNonZeroVal) * 100) : 0;
                                            const deltaText = prevNonZeroVal > 0 && val > 0
                                                ? `\n- So với mốc trước: ${val - prevNonZeroVal >= 0 ? '+' : ''}${(val - prevNonZeroVal).toLocaleString()} đ`
                                                : '';

                                            const hPos = Math.min((item.pos / maxVal) * 120, 120);
                                            const hOnline = Math.min((item.online / maxVal) * 120, 120);

                                            return (
                                                <div key={item.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', flex: 1, minWidth: '64px' }}>
                                                    {val > 0 && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '5px', whiteSpace: 'nowrap' }}>
                                                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#1e293b' }}>
                                                                {formatShortMoney(val)}
                                                            </span>
                                                            {showTrend && (
                                                                <span style={{
                                                                    fontSize: '10px',
                                                                    fontWeight: '700',
                                                                    color: isUp ? '#16a34a' : '#dc2626'
                                                                }}>
                                                                    {isUp ? `▲+${pct}%` : `▼${pct}%`}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}

                                                    <div style={{ display: 'flex', gap: '5px', alignItems: 'flex-end', height: '130px' }}>
                                                        {(chartChannelFilter === 'ALL' || chartChannelFilter === 'POS') && (
                                                            <div
                                                                style={{
                                                                    width: chartChannelFilter === 'POS' ? '24px' : (chartMode === 'months' ? '12px' : '16px'),
                                                                    height: `${hPos}px`,
                                                                    backgroundColor: '#10b981',
                                                                    borderRadius: '6px 6px 0 0',
                                                                    transition: 'height 0.2s ease'
                                                                }}
                                                                title={`[POS] ${item.tooltip}${deltaText}`}
                                                            />
                                                        )}
                                                        {(chartChannelFilter === 'ALL' || chartChannelFilter === 'ONLINE') && (
                                                            <div
                                                                style={{
                                                                    width: chartChannelFilter === 'ONLINE' ? '24px' : (chartMode === 'months' ? '12px' : '16px'),
                                                                    height: `${hOnline}px`,
                                                                    backgroundColor: '#3b82f6',
                                                                    borderRadius: '6px 6px 0 0',
                                                                    transition: 'height 0.2s ease'
                                                                }}
                                                                title={`[Online] ${item.tooltip}${deltaText}`}
                                                            />
                                                        )}
                                                    </div>

                                                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                                                        <div style={{ fontSize: '12px', fontWeight: '700', color: '#1e3c72' }}>{item.label}</div>
                                                        <div style={{ fontSize: '10px', color: '#64748b' }}>{item.subLabel}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', padding: '12px 0 4px', fontSize: '12px', color: '#475569', flexWrap: 'wrap' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ width: '12px', height: '12px', backgroundColor: '#10b981', display: 'inline-block', borderRadius: '3px' }} /> POS (Tại quầy)
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ width: '12px', height: '12px', backgroundColor: '#3b82f6', display: 'inline-block', borderRadius: '3px' }} /> Online
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: '600' }}>▲ Tăng so với mốc trước</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#dc2626', fontWeight: '600' }}>▼ Giảm so với mốc trước</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            )}

            {thongKeSubTab === 'sach' && (
                <div>
                    <h4 style={{ color: '#1e3c72', marginBottom: '20px' }}>📚 Báo Cáo Tổng Quan Sách & Kho Hàng</h4>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px', marginBottom: '30px' }}>
                        <div style={{ backgroundColor: '#fff7ed', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #f97316', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                            <p style={{ margin: '0 0 4px 0', color: '#c2410c', fontSize: '12px', fontWeight: 'bold' }}>📖 TỔNG SỐ ĐẦU SÁCH</p>
                            <h2 style={{ margin: 0, color: '#c2410c', fontSize: '20px' }}>{sachList.length} đầu sách</h2>
                        </div>
                        <div style={{ backgroundColor: '#fef2f2', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #ef4444', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                            <p style={{ margin: '0 0 4px 0', color: '#b91c1c', fontSize: '12px', fontWeight: 'bold' }}>📦 TỔNG SÁCH TỒN KHO</p>
                            <h2 style={{ margin: 0, color: '#b91c1c', fontSize: '20px' }}>{sachList.reduce((sum, s) => sum + (s.soLuongTon || s.SoLuongTon || 0), 0).toLocaleString()} cuốn</h2>
                        </div>
                        <div style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '10px', borderLeft: '5px solid #22c55e', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                            <p style={{ margin: '0 0 4px 0', color: '#15803d', fontSize: '12px', fontWeight: 'bold' }}>🔥 TỔNG SÁCH ĐÃ BÁN</p>
                            <h2 style={{ margin: 0, color: '#15803d', fontSize: '20px' }}>
                                {orderList.reduce((sum, o) => (o.trangThaiDonHang || o.TrangThaiDonHang) === 'HoanThanh' ? sum + (o.chiTietDonHangs || o.ChiTietDonHangs || []).reduce((s, i) => s + (i.soLuong || i.SoLuong || 0), 0) : sum, 0).toLocaleString()} cuốn
                            </h2>
                        </div>
                    </div>

                    <div style={{ marginBottom: '35px', backgroundColor: '#f8fafc', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                            <h4 style={{ margin: 0, color: '#1e3c72' }}>🎯 Lọc & Xếp Hạng Sách</h4>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                                <select
                                    value={sachTimeFilter}
                                    onChange={e => setSachTimeFilter(e.target.value)}
                                    style={{
                                        padding: '7px 11px',
                                        borderRadius: '6px',
                                        border: '1px solid #cbd5e1',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        backgroundColor: 'white',
                                        color: '#1e3c72'
                                    }}
                                >
                                    <option value="all">📅 Tất cả</option>
                                    <option value="week">📆 Tuần này</option>
                                    <option value="month">🗓️ Tháng này</option>
                                    <option value="year">📈 Năm này</option>
                                </select>

                                {[
                                    { key: 'banchay', label: '🔥 Bán chạy (cao → thấp)' },
                                    { key: 'thapcao', label: '📉 Bán không chạy (thấp → cao)' },
                                    { key: 'doanhthucaonhat', label: '💰 Doanh thu cao nhất (cao → thấp)' }
                                ].map(btn => {
                                    const active = sachFilterMode === btn.key;
                                    return (
                                        <button
                                            key={btn.key}
                                            type="button"
                                            onClick={() => setSachFilterMode(btn.key)}
                                            style={{
                                                padding: '7px 13px',
                                                borderRadius: '6px',
                                                border: active ? '1px solid #1e3c72' : '1px solid #cbd5e1',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: active ? '#1e3c72' : 'white',
                                                color: active ? 'white' : '#334155'
                                            }}
                                        >
                                            {btn.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'white' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #dee2e6' }}>
                                        <th style={{ padding: '10px' }}>Mã Sách</th>
                                        <th style={{ padding: '10px' }}>Tên Sách</th>
                                        <th style={{ padding: '10px' }}>Thể Loại</th>
                                        <th style={{ padding: '10px', textAlign: 'right' }}>Giá Nhập</th>
                                        <th style={{ padding: '10px', textAlign: 'center' }}>Đã Bán</th>
                                        <th style={{ padding: '10px', textAlign: 'right' }}>Doanh Thu</th>
                                        <th style={{ padding: '10px', textAlign: 'right' }}>Lợi Nhuận</th>
                                        <th style={{ padding: '10px', textAlign: 'center' }}>Tồn Kho</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredBooksByMode.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" style={{ textAlign: 'center', padding: '18px', color: '#666', fontStyle: 'italic' }}>
                                                Không có sách nào phù hợp với bộ lọc này.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBooksByMode.map(b => (
                                            <tr key={b.maSach} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '10px' }}><b>#{b.maSach}</b></td>
                                                <td style={{ padding: '10px', fontWeight: '600' }}>{b.tieuDe}</td>
                                                <td style={{ padding: '10px', color: '#666' }}>{b.tenTheLoai}</td>
                                                <td style={{ padding: '10px', textAlign: 'right', color: '#475569' }}>{b.giaNhap.toLocaleString()} VNĐ</td>
                                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                                    <span style={{ backgroundColor: b.tongSoLuongBan > 0 ? '#fef3c7' : '#f1f5f9', color: b.tongSoLuongBan > 0 ? '#b45309' : '#475569', padding: '3px 10px', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px' }}>
                                                        {b.tongSoLuongBan} cuốn
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#0f766e' }}>
                                                    {b.doanhThu.toLocaleString()} VNĐ
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: b.loiNhuan >= 0 ? '#15803d' : '#dc2626' }}>
                                                    {b.loiNhuan.toLocaleString()} VNĐ
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'center' }}>{b.soLuongTon}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#333', marginBottom: '15px' }}>👀 Top Sách Được Xem Nhiều Nhất</h4>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                        <th style={{ padding: '10px' }}>Mã Sách</th>
                                        <th style={{ padding: '10px' }}>Tên Sách</th>
                                        <th style={{ padding: '10px' }}>Thể Loại</th>
                                        <th style={{ padding: '10px', textAlign: 'center' }}>Lượt Xem</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sachList.length === 0 ? (
                                        <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#666', fontStyle: 'italic' }}>Chưa có dữ liệu sách.</td></tr>
                                    ) : (
                                        [...sachList]
                                            .sort((a, b) => (b.soLuotXem || b.SoLuotXem || 0) - (a.soLuotXem || a.SoLuotXem || 0))
                                            .slice(0, 5)
                                            .map(s => (
                                                <tr key={s.maSach || s.MaSach} style={{ borderBottom: '1px solid #eee' }}>
                                                    <td style={{ padding: '10px' }}><b>#{s.maSach || s.MaSach}</b></td>
                                                    <td style={{ padding: '10px', fontWeight: '600' }}>{s.tieuDe || s.TieuDe}</td>
                                                    <td style={{ padding: '10px', color: '#666' }}>{s.tenTheLoai || s.TenTheLoai || 'Chưa phân loại'}</td>
                                                    <td style={{ padding: '10px', textAlign: 'center' }}><span style={{ backgroundColor: '#eef2ff', color: '#1e3c72', padding: '3px 10px', borderRadius: '4px', fontWeight: 'bold' }}>{s.soLuotXem || s.SoLuotXem || 0} lượt</span></td>
                                                </tr>
                                            ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            <DonHangPopupModal
                selectedStatusTitle={selectedStatusTitle}
                onClose={() => setSelectedStatusTitle(null)}
                orders={getPopupOrders()}
                userList={userList}
                sachList={sachList}
            />
        </div>
    );
}

export default AdminThongKePanel;