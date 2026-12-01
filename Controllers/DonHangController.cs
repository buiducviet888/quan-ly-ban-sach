using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DonHangController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public DonHangController(BanSachDbContext context)
        {
            _context = context;
        }

        private async Task CapNhatHangNguoiDungAsync(int? maNguoiDung)
        {
            if (!maNguoiDung.HasValue) return;

            var user = await _context.NguoiDungs.FindAsync(maNguoiDung.Value);
            if (user == null) return;

            var tiers = await _context.HangThanhViens
                .OrderBy(h => h.SoTienMoc)
                .ThenBy(h => h.ThuTu)
                .Select(h => new MocThanhVienMoRong
                {
                    MaHang = h.MaHang,
                    TenHang = h.TenHang,
                    SoTienMoc = h.SoTienMoc,
                    PhanTramGiamHoaDon = h.PhanTramGiamHoaDon
                })
                .ToListAsync();

            var tongChiTieu = await _context.DonHangs
                .Where(d => d.MaNguoiDung == maNguoiDung.Value && d.TrangThaiDonHang == "HoanThanh")
                .SumAsync(d => (decimal?)d.TongTien) ?? 0m;

            user.HangThanhVien = CauHinhThanhVienController.TinhHangTheoDanhSachMoc(tongChiTieu, tiers);
            await _context.SaveChangesAsync();
        }

        private async Task<(decimal TienHang, decimal PhanTramGiam, decimal TienGiam, decimal TongThanhToan)>
            TinhTongTienSauGiamHangAsync(int? maNguoiDung, List<ChiTietDonHangDto> chiTietDonHangs)
        {
            decimal tienHang = 0m;
            foreach (var item in chiTietDonHangs)
            {
                if (item.GiaMua > 0)
                {
                    tienHang += item.GiaMua * item.SoLuong;
                }
                else if (item.GiaMua < 0)
                {
                    var sach = await _context.Saches.FindAsync(item.MaSach);
                    var giaSach = (sach?.GiaKhuyenMai.HasValue == true && sach.GiaKhuyenMai.Value > 0 && sach.GiaKhuyenMai.Value < sach.GiaBan)
                        ? sach.GiaKhuyenMai.Value
                        : (sach?.GiaBan ?? 0m);
                    tienHang += giaSach * item.SoLuong;
                }
            }

            decimal phanTramGiam = 0m;
            if (maNguoiDung.HasValue)
            {
                var user = await _context.NguoiDungs.FindAsync(maNguoiDung.Value);
                if (user != null)
                {
                    var tiers = await _context.HangThanhViens
                        .OrderBy(h => h.SoTienMoc)
                        .ThenBy(h => h.ThuTu)
                        .Select(h => new MocThanhVienMoRong
                        {
                            MaHang = h.MaHang,
                            TenHang = h.TenHang,
                            SoTienMoc = h.SoTienMoc,
                            PhanTramGiamHoaDon = h.PhanTramGiamHoaDon
                        })
                        .ToListAsync();

                    var tongChiTieu = await _context.DonHangs
                        .Where(d => d.MaNguoiDung == maNguoiDung.Value && d.TrangThaiDonHang == "HoanThanh")
                        .SumAsync(d => (decimal?)d.TongTien) ?? 0m;

                    var hangHienTai = CauHinhThanhVienController.TinhHangTheoDanhSachMoc(tongChiTieu, tiers);
                    var matchedTier = tiers.FirstOrDefault(t =>
                        string.Equals(t.MaHang, hangHienTai, StringComparison.OrdinalIgnoreCase))
                        ?? tiers.FirstOrDefault(t =>
                            !string.IsNullOrWhiteSpace(user.HangThanhVien) &&
                            string.Equals(t.MaHang, user.HangThanhVien, StringComparison.OrdinalIgnoreCase));

                    phanTramGiam = Math.Clamp(matchedTier?.PhanTramGiamHoaDon ?? 0m, 0m, 100m);
                }
            }

            var tienGiam = Math.Round(tienHang * phanTramGiam / 100m, 0, MidpointRounding.AwayFromZero);
            var tongThanhToan = Math.Max(0m, tienHang - tienGiam);
            return (tienHang, phanTramGiam, tienGiam, tongThanhToan);
        }

        [HttpPost("tao-don-hang")]
        public async Task<IActionResult> TaoDonHang([FromBody] TaoDonHangDto model)
        {
            if (model.ChiTietDonHangs == null || !model.ChiTietDonHangs.Any())
            {
                return BadRequest(new { message = "Giỏ hàng trống, không thể tạo đơn hàng!" });
            }

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var calc = await TinhTongTienSauGiamHangAsync(model.MaNguoiDung, model.ChiTietDonHangs);

                var donHang = new DonHang
                {
                    MaNguoiDung = model.MaNguoiDung,
                    LoaiDonHang = "ONLINE",
                    TongTien = calc.TongThanhToan,
                    PhuongThucThanhToan = model.PhuongThucThanhToan ?? "COD",
                    TrangThaiDonHang = "ChoXuLy",
                    DiaChiGiaoHang = model.DiaChiGiaoHang ?? "Tại nhà",
                    NgayDatHang = DateTime.Now
                };

                _context.DonHangs.Add(donHang);
                await _context.SaveChangesAsync();

                foreach (var item in model.ChiTietDonHangs)
                {
                    var sach = await _context.Saches.FindAsync(item.MaSach);

                    var chiTiet = new ChiTietDonHang
                    {
                        MaDonHang = donHang.MaDonHang,
                        MaSach = item.MaSach,
                        SoLuong = item.SoLuong,
                        GiaNhap = sach?.GiaNhap ?? 0m,
                        GiaMua = Math.Max(0m, item.GiaMua)
                    };
                    _context.ChiTietDonHangs.Add(chiTiet);

                    if (sach != null)
                    {
                        sach.SoLuongTon -= item.SoLuong;
                        if (sach.SoLuongTon < 0) sach.SoLuongTon = 0;
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Đặt hàng thành công!",
                    maDonHang = donHang.MaDonHang,
                    tienHang = calc.TienHang,
                    phanTramGiamHang = calc.PhanTramGiam,
                    tienGiamHang = calc.TienGiam,
                    tongTien = donHang.TongTien
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Lỗi khi tạo đơn hàng", error = ex.Message });
            }
        }

        [HttpGet("nguoi-dung/{maNguoiDung}")]
        public async Task<IActionResult> GetDonHangCuaNguoiDung(int maNguoiDung)
        {
            var list = await _context.DonHangs
                .Where(d => d.MaNguoiDung == maNguoiDung)
                .Include(d => d.ChiTietDonHangs)
                    .ThenInclude(ct => ct.MaSachNavigation)
                .OrderByDescending(d => d.NgayDatHang)
                .Select(d => new
                {
                    maDonHang = d.MaDonHang,
                    maNguoiDung = d.MaNguoiDung,
                    maNhanVien = d.MaNhanVien,
                    loaiDonHang = d.LoaiDonHang,
                    tongTien = d.TongTien,
                    phuongThucThanhToan = d.PhuongThucThanhToan,
                    trangThaiDonHang = d.TrangThaiDonHang,
                    diaChiGiaoHang = d.DiaChiGiaoHang,
                    ngayDatHang = d.NgayDatHang,
                    chiTietDonHangs = d.ChiTietDonHangs.Select(ct => new
                    {
                        maChiTiet = ct.MaChiTiet,
                        maSach = ct.MaSach,
                        tenSach = ct.MaSachNavigation != null ? ct.MaSachNavigation.TieuDe : null,
                        soLuong = ct.SoLuong,
                        giaNhap = ct.GiaNhap,
                        giaMua = ct.GiaMua
                    }).ToList()
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost("tao-don-hang-pos")]
        public async Task<IActionResult> TaoDonHangPos([FromBody] TaoPosDto model)
        {
            if (model.ChiTietDonHangs == null || !model.ChiTietDonHangs.Any())
            {
                return BadRequest(new { message = "Hóa đơn POS trống!" });
            }

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var calc = await TinhTongTienSauGiamHangAsync(model.MaNguoiDung, model.ChiTietDonHangs);

                var donHang = new DonHang
                {
                    MaNguoiDung = model.MaNguoiDung,
                    MaNhanVien = model.MaNhanVien,
                    LoaiDonHang = "POS",
                    TongTien = calc.TongThanhToan,
                    PhuongThucThanhToan = model.PhuongThucThanhToan ?? "TIEN_MAT",
                    TrangThaiDonHang = "HoanThanh",
                    DiaChiGiaoHang = "Mua tại cửa hàng",
                    NgayDatHang = DateTime.Now
                };

                _context.DonHangs.Add(donHang);
                await _context.SaveChangesAsync();

                foreach (var item in model.ChiTietDonHangs)
                {
                    var sach = await _context.Saches.FindAsync(item.MaSach);

                    var chiTiet = new ChiTietDonHang
                    {
                        MaDonHang = donHang.MaDonHang,
                        MaSach = item.MaSach,
                        SoLuong = item.SoLuong,
                        GiaNhap = sach?.GiaNhap ?? 0m,
                        GiaMua = Math.Max(0m, item.GiaMua)
                    };
                    _context.ChiTietDonHangs.Add(chiTiet);

                    if (sach != null)
                    {
                        sach.SoLuongTon -= item.SoLuong;
                        if (sach.SoLuongTon < 0) sach.SoLuongTon = 0;
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                await CapNhatHangNguoiDungAsync(donHang.MaNguoiDung);

                return Ok(new
                {
                    message = "Thanh toán POS thành công!",
                    maDonHang = donHang.MaDonHang,
                    tienHang = calc.TienHang,
                    phanTramGiamHang = calc.PhanTramGiam,
                    tienGiamHang = calc.TienGiam,
                    tongTien = donHang.TongTien
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Lỗi khi tạo hóa đơn POS", error = ex.Message });
            }
        }

        [HttpGet("tat-ca")]
        public async Task<IActionResult> GetAllDonHang()
        {
            var list = await _context.DonHangs
                .Include(d => d.ChiTietDonHangs)
                    .ThenInclude(ct => ct.MaSachNavigation)
                .Include(d => d.MaNguoiDungNavigation)
                .Include(d => d.MaNhanVienNavigation)
                .OrderByDescending(d => d.NgayDatHang)
                .Select(d => new
                {
                    maDonHang = d.MaDonHang,
                    maNguoiDung = d.MaNguoiDung,
                    maNhanVien = d.MaNhanVien,
                    tenKhachHang = d.MaNguoiDungNavigation != null
                        ? d.MaNguoiDungNavigation.HoTen
                        : (d.LoaiDonHang == "POS" ? "Khách lẻ" : "Không rõ"),
                    tenNhanVien = d.MaNhanVienNavigation != null
                        ? d.MaNhanVienNavigation.HoTen
                        : (d.LoaiDonHang == "ONLINE" ? "Đơn Online" : "—"),
                    loaiDonHang = d.LoaiDonHang,
                    tongTien = d.TongTien,
                    phuongThucThanhToan = d.PhuongThucThanhToan,
                    trangThaiDonHang = d.TrangThaiDonHang,
                    diaChiGiaoHang = d.DiaChiGiaoHang,
                    ngayDatHang = d.NgayDatHang,
                    chiTietDonHangs = d.ChiTietDonHangs.Select(ct => new
                    {
                        maChiTiet = ct.MaChiTiet,
                        maSach = ct.MaSach,
                        tenSach = ct.MaSachNavigation != null ? ct.MaSachNavigation.TieuDe : null,
                        soLuong = ct.SoLuong,
                        giaNhap = ct.GiaNhap,
                        giaMua = ct.GiaMua
                    }).ToList()
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpPut("cap-nhat-trang-thai/{id}")]
        public async Task<IActionResult> CapNhatTrangThai(int id, [FromBody] TrangThaiDto model)
        {
            var donHang = await _context.DonHangs.FindAsync(id);
            if (donHang == null) return NotFound(new { message = "Không tìm thấy đơn hàng!" });

            donHang.TrangThaiDonHang = model.TrangThai?.Trim();
            await _context.SaveChangesAsync();

            await CapNhatHangNguoiDungAsync(donHang.MaNguoiDung);

            return Ok(new { message = "Cập nhật trạng thái thành công!" });
        }

        public class TrangThaiDto
        {
            public string TrangThai { get; set; } = null!;
        }
    }

    public class TaoDonHangDto
    {
        public int MaNguoiDung { get; set; }
        public decimal TongTien { get; set; }
        public string PhuongThucThanhToan { get; set; } = null!;
        public string DiaChiGiaoHang { get; set; } = null!;
        public List<ChiTietDonHangDto> ChiTietDonHangs { get; set; } = new();
    }

    public class TaoPosDto
    {
        public int? MaNguoiDung { get; set; }
        public int MaNhanVien { get; set; }
        public decimal TongTien { get; set; }
        public string PhuongThucThanhToan { get; set; } = null!;
        public List<ChiTietDonHangDto> ChiTietDonHangs { get; set; } = new();
    }

    public class ChiTietDonHangDto
    {
        public int MaSach { get; set; }
        public int SoLuong { get; set; }
        public decimal GiaMua { get; set; }
    }
}