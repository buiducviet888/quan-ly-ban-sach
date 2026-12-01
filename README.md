# Hệ thống Quản lý & Bán sách Trực tuyến (Web & POS)

Ứng dụng quản lý, bán sách trực tuyến và bán hàng tại quầy (POS) tích hợp trợ lý AI tư vấn gợi ý sách, xây dựng bằng **ASP.NET Core Web API**, **ReactJS** và **Microsoft SQL Server**.

## Tính năng chính

* **Xác thực & Tài khoản (Chung cho các vai trò)**
  * Đăng nhập hệ thống và quản lý thông tin tài khoản theo quyền truy cập
* **Khách hàng (`frontend/src/customer/`)**
  * Tìm kiếm và lọc sách theo tên, thể loại, tác giả; xem chi tiết sách, đánh giá và bình luận
  * Trò chuyện với **AI Agent** để nhận gợi ý sách phù hợp
  * Quản lý giỏ hàng (`CustomerCartModal.jsx`), áp dụng khuyến mãi, chọn thanh toán, đặt hàng trực tuyến và theo dõi trạng thái đơn hàng (`DonHangPopupModal.jsx`)
  * Quản lý hồ sơ cá nhân (`CustomerProfileModal.jsx`), xem hạng thành viên (`CustomerRankPanel.jsx`), nhận thông báo/khuyến mãi và xem lịch sử mua hàng
* **Quản trị viên (`frontend/src/admin/`)**
  * Quản lý danh mục sách (`AdminSachPanel.jsx`, `SachFormModal.jsx`, `SachReviewModal.jsx`), thể loại và tác giả (`AdminTheLoaiTacGiaPanel.jsx`), tồn kho và giá bán
  * Quản lý người dùng/khách hàng (`AdminNguoiDungPanel.jsx`, `UserFormModal.jsx`) và mốc thành viên
  * Quản lý đơn hàng (Online & POS), chương trình khuyến mãi và phát thông báo cho người dùng
  * Thống kê doanh thu và hoạt động hệ thống (`AdminThongKePanel.jsx`)
* **Nhân viên & POS (`DonHangController.cs`, ...)**
  * Tạo đơn tại quầy POS, tính tiền/thanh toán, trừ tồn kho và xử lý/cập nhật trạng thái đơn hàng[cite: 3, 4, 5]

## Công nghệ sử dụng

* **Backend:** C#, ASP.NET Core Web API, Entity Framework Core
* **Frontend:** ReactJS (Vite), JavaScript/JSX (`frontend/src/`)
* **Cơ sở dữ liệu:** Microsoft SQL Server / SQL Server Management Studio (SSMS)
* **AI Tích hợp:** Groq API (đọc cấu hình qua biến môi trường / cấu hình local)

## Cấu trúc thư mục chính

```text
bansach/
├── Controllers/
│   ├── SachController.cs
│   ├── DonHangController.cs
│   ├── ThongBaoController.cs
│   └── ...
├── Models/
│   ├── Sach.cs
│   ├── ChiTietDonHang.cs
│   └── ...
├── frontend/
│   └── src/
│       ├── admin/
│       ├── customer/
│       ├── api/
│       ├── App.jsx
│       └── CustomerDashboard.jsx
└── appsettings.json
