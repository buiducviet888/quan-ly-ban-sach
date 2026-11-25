using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class KhuyenMaiController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public KhuyenMaiController(BanSachDbContext context)
        {
            _context = context;
        }

        public class TaoKhuyenMaiRequest
        {
            public string TieuDe { get; set; } = null!;
            public string? NoiDung { get; set; }
            public string? LoaiKhuyenMai { get; set; } // "GiamPhanTram" hoặc "MuaXTangY"
            public decimal? PhanTramGiam { get; set; }
            public int? SoLuongMua { get; set; }
            public int? SoLuongTang { get; set; }
            public int? MaSachTang { get; set; }
            public List<int>? MaTheLoais { get; set; }
            public List<int>? MaSaches { get; set; }
            public string? DanhSachMaSach { get; set; }
            public string? HangApDung { get; set; } // "TatCa" hoặc mã hạng (Dong, Bac, Vang, mốc mở rộng...)
            public DateTime? NgayBatDau { get; set; }
            public DateTime? NgayKetThuc { get; set; }
        }

        private async Task<string> ChuanHoaHangApDungAsync(string? rawHang)
        {
            var value = string.IsNullOrWhiteSpace(rawHang) ? "TatCa" : rawHang.Trim();
            if (string.Equals(value, "TatCa", StringComparison.OrdinalIgnoreCase))
            {
                return "TatCa";
            }

            var matchedTier = await _context.HangThanhViens
                .FirstOrDefaultAsync(h =>
                    h.MaHang.ToLower() == value.ToLower() ||
                    h.TenHang.ToLower() == value.ToLower());

            return matchedTier?.MaHang ?? value;
        }

        private async Task ApplyOrClearDiscountPrices(KhuyenMai km, bool clear)
        {
            var loai = km.LoaiKhuyenMai ?? "GiamPhanTram";
            if (loai != "GiamPhanTram" || string.IsNullOrWhiteSpace(km.DanhSachMaSach))
            {
                return;
            }

            var ids = km.DanhSachMaSach
                .Split(',', StringSplitOptions.RemoveEmptyEntries)
                .Select(s => int.TryParse(s.Trim(), out var v) ? v : -1)
                .Where(v => v > 0)
                .Distinct()
                .ToList();

            if (ids.Count == 0) return;

            var saches = await _context.Saches
                .Where(s => ids.Contains(s.MaSach))
                .ToListAsync();

            if (clear)
            {
                foreach (var sach in saches)
                {
                    sach.GiaKhuyenMai = null;
                }
                return;
            }

            if (!km.PhanTramGiam.HasValue) return;

            var now = DateTime.Now;
            var isActive = (km.DangHoatDong ?? true)
                && (!km.NgayBatDau.HasValue || km.NgayBatDau.Value <= now)
                && (!km.NgayKetThuc.HasValue || km.NgayKetThuc.Value >= now);

            foreach (var sach in saches)
            {
                if (isActive)
                {
                    var giam = sach.GiaBan * (km.PhanTramGiam.Value / 100m);
                    sach.GiaKhuyenMai = Math.Round(sach.GiaBan - giam, 0);
                }
                else
                {
                    sach.GiaKhuyenMai = null;
                }
            }
        }

        // POST: api/KhuyenMai/tao-chuong-trinh
        [HttpPost("tao-chuong-trinh")]
        public async Task<IActionResult> TaoChuongTrinhKhuyenMai([FromBody] TaoKhuyenMaiRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.TieuDe))
            {
                return BadRequest(new { message = "Tiêu đề chương trình không được để trống!" });
            }

            var loai = string.IsNullOrWhiteSpace(req.LoaiKhuyenMai) ? "GiamPhanTram" : req.LoaiKhuyenMai;
            var hangApDung = await ChuanHoaHangApDungAsync(req.HangApDung);
            var ngayBatDau = req.NgayBatDau ?? DateTime.Now;
            var ngayKetThuc = req.NgayKetThuc ?? DateTime.Now.AddDays(7);

            if (ngayKetThuc < ngayBatDau)
            {
                return BadRequest(new { message = "Ngày kết thúc không được nhỏ hơn ngày bắt đầu!" });
            }

            var bookIdSet = new HashSet<int>();
            if (req.MaSaches != null && req.MaSaches.Count > 0)
            {
                foreach (var id in req.MaSaches) bookIdSet.Add(id);
            }
            if (req.MaTheLoais != null && req.MaTheLoais.Count > 0)
            {
                var sachTheoTheLoai = await _context.Saches
                    .Where(s => s.TheLoais.Any(tl => req.MaTheLoais.Contains(tl.MaTheLoai)))
                    .Select(s => s.MaSach)
                    .ToListAsync();
                foreach (var id in sachTheoTheLoai) bookIdSet.Add(id);
            }

            string? danhSachMaSachStr = bookIdSet.Count > 0
                ? string.Join(",", bookIdSet)
                : req.DanhSachMaSach;

            var khuyenMai = new KhuyenMai
            {
                TieuDe = req.TieuDe,
                NoiDung = req.NoiDung,
                LoaiKhuyenMai = loai,
                PhanTramGiam = loai == "GiamPhanTram" ? req.PhanTramGiam : null,
                SoLuongMua = loai == "MuaXTangY" ? req.SoLuongMua : null,
                SoLuongTang = loai == "MuaXTangY" ? req.SoLuongTang : null,
                MaSachTang = loai == "MuaXTangY" ? req.MaSachTang : null,
                DanhSachMaSach = danhSachMaSachStr,
                HangApDung = hangApDung,
                DangHoatDong = true,
                NgayBatDau = ngayBatDau,
                NgayKetThuc = ngayKetThuc
            };

            _context.KhuyenMais.Add(khuyenMai);
            await _context.SaveChangesAsync();

            if (loai == "GiamPhanTram")
            {
                await ApplyOrClearDiscountPrices(khuyenMai, clear: false);
                await _context.SaveChangesAsync();
            }

            var noiDungThongBao = !string.IsNullOrWhiteSpace(req.NoiDung)
                ? req.NoiDung
                : (loai == "MuaXTangY"
                    ? $"Chương trình ưu đãi Mua {req.SoLuongMua} Tặng {req.SoLuongTang} đang áp dụng!"
                    : $"Chương trình ưu đãi giảm giá đến {req.PhanTramGiam}%. Đừng bỏ lỡ!");

            var thongBao = new ThongBao
            {
                TieuDe = (loai == "MuaXTangY" ? "🎁 " : "🔥 ") + req.TieuDe,
                NoiDung = noiDungThongBao,
                NgayTao = DateTime.Now,
                LoaiThongBao = "KhuyenMai",
                HangApDung = hangApDung
            };

            _context.ThongBaos.Add(thongBao);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Tạo chương trình khuyến mãi và gửi thông báo thành công!" });
        }

        // PUT: api/KhuyenMai/cap-nhat/{id}
        [HttpPut("cap-nhat/{id}")]
        public async Task<IActionResult> CapNhatKhuyenMai(int id, [FromBody] TaoKhuyenMaiRequest req)
        {
            var km = await _context.KhuyenMais.FindAsync(id);
            if (km == null) return NotFound(new { message = "Không tìm thấy chương trình khuyến mãi!" });

            if (string.IsNullOrWhiteSpace(req.TieuDe))
            {
                return BadRequest(new { message = "Tiêu đề chương trình không được để trống!" });
            }

            var loai = string.IsNullOrWhiteSpace(req.LoaiKhuyenMai)
                ? (km.LoaiKhuyenMai ?? "GiamPhanTram")
                : req.LoaiKhuyenMai;

            var ngayBatDau = req.NgayBatDau ?? km.NgayBatDau ?? DateTime.Now;
            var ngayKetThuc = req.NgayKetThuc ?? km.NgayKetThuc ?? ngayBatDau.AddDays(7);

            if (ngayKetThuc < ngayBatDau)
            {
                return BadRequest(new { message = "Ngày kết thúc không được nhỏ hơn ngày bắt đầu!" });
            }

            await ApplyOrClearDiscountPrices(km, clear: true);

            var bookIdSet = new HashSet<int>();
            if (req.MaSaches != null && req.MaSaches.Count > 0)
            {
                foreach (var bookId in req.MaSaches) bookIdSet.Add(bookId);
            }
            if (req.MaTheLoais != null && req.MaTheLoais.Count > 0)
            {
                var sachTheoTheLoai = await _context.Saches
                    .Where(s => s.TheLoais.Any(tl => req.MaTheLoais.Contains(tl.MaTheLoai)))
                    .Select(s => s.MaSach)
                    .ToListAsync();
                foreach (var bookId in sachTheoTheLoai) bookIdSet.Add(bookId);
            }

            km.TieuDe = req.TieuDe;
            km.NoiDung = req.NoiDung;
            km.LoaiKhuyenMai = loai;
            km.PhanTramGiam = loai == "GiamPhanTram" ? req.PhanTramGiam : null;
            km.SoLuongMua = loai == "MuaXTangY" ? req.SoLuongMua : null;
            km.SoLuongTang = loai == "MuaXTangY" ? req.SoLuongTang : null;
            km.MaSachTang = loai == "MuaXTangY" ? req.MaSachTang : null;
            km.HangApDung = await ChuanHoaHangApDungAsync(req.HangApDung);
            km.NgayBatDau = ngayBatDau;
            km.NgayKetThuc = ngayKetThuc;

            if (bookIdSet.Count > 0)
            {
                km.DanhSachMaSach = string.Join(",", bookIdSet);
            }
            else if (req.DanhSachMaSach != null)
            {
                km.DanhSachMaSach = req.DanhSachMaSach;
            }

            await ApplyOrClearDiscountPrices(km, clear: false);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật chương trình khuyến mãi thành công!" });
        }

        // GET: api/KhuyenMai
        [HttpGet]
        public async Task<IActionResult> GetAllKhuyenMai()
        {
            var list = await _context.KhuyenMais
                .OrderByDescending(k => k.MaKhuyenMai)
                .ToListAsync();

            return Ok(list);
        }

        // GET: api/KhuyenMai/dang-hoat-dong
        [HttpGet("dang-hoat-dong")]
        public async Task<IActionResult> GetDangHoatDong()
        {
            var now = DateTime.Now;
            var list = await _context.KhuyenMais
                .Where(k => (k.DangHoatDong == null || k.DangHoatDong == true)
                         && (k.NgayBatDau == null || k.NgayBatDau <= now)
                         && (k.NgayKetThuc == null || k.NgayKetThuc >= now))
                .OrderByDescending(k => k.MaKhuyenMai)
                .ToListAsync();

            return Ok(list);
        }

        // PUT: api/KhuyenMai/dung/{id}
        [HttpPut("dung/{id}")]
        public async Task<IActionResult> DungKhuyenMai(int id)
        {
            var km = await _context.KhuyenMais.FindAsync(id);
            if (km == null) return NotFound(new { message = "Không tìm thấy chương trình!" });

            km.DangHoatDong = false;
            await ApplyOrClearDiscountPrices(km, clear: true);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã dừng chương trình khuyến mãi (vẫn lưu để áp dụng lại sau)." });
        }

        // POST: api/KhuyenMai/ap-dung-lai/{id}
        [HttpPost("ap-dung-lai/{id}")]
        public async Task<IActionResult> ApDungLaiKhuyenMai(int id, [FromQuery] int soNgay = 7)
        {
            var km = await _context.KhuyenMais.FindAsync(id);
            if (km == null) return NotFound(new { message = "Không tìm thấy chương trình!" });

            var now = DateTime.Now;
            km.DangHoatDong = true;
            km.NgayBatDau = now;
            if (!km.NgayKetThuc.HasValue || km.NgayKetThuc.Value < now)
            {
                km.NgayKetThuc = now.AddDays(soNgay > 0 ? soNgay : 7);
            }

            await ApplyOrClearDiscountPrices(km, clear: false);

            _context.ThongBaos.Add(new ThongBao
            {
                TieuDe = ((km.LoaiKhuyenMai == "MuaXTangY") ? "🎁 " : "🔥 ") + km.TieuDe,
                NoiDung = !string.IsNullOrWhiteSpace(km.NoiDung)
                    ? km.NoiDung
                    : ((km.LoaiKhuyenMai == "MuaXTangY")
                        ? $"Chương trình ưu đãi Mua {km.SoLuongMua} Tặng {km.SoLuongTang} đã được áp dụng trở lại!"
                        : $"Chương trình ưu đãi giảm giá {km.PhanTramGiam}% đã được áp dụng trở lại!"),
                NgayTao = now,
                LoaiThongBao = "KhuyenMai",
                HangApDung = km.HangApDung ?? "TatCa"
            });

            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã áp dụng lại chương trình khuyến mãi!" });
        }
    }
}