using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CauHinhThanhVienController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public CauHinhThanhVienController(BanSachDbContext context)
        {
            _context = context;
        }

        public class CapNhatMocCoBanDto
        {
            public decimal MocDong { get; set; }
            public decimal MocBac { get; set; }
            public decimal MocVang { get; set; }
            public decimal? PhanTramGiamDong { get; set; }
            public decimal? PhanTramGiamBac { get; set; }
            public decimal? PhanTramGiamVang { get; set; }
        }

        private async Task<List<MocThanhVienMoRong>> LayTatCaMocAsync()
        {
            return await _context.HangThanhViens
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
        }

        private async Task UpsertMocAsync(
            string maHang,
            string tenHang,
            decimal soTienMoc,
            int thuTuMacDinh,
            decimal? phanTramGiamMoi = null)
        {
            var existing = await _context.HangThanhViens
                .FirstOrDefaultAsync(h => h.MaHang.ToLower() == maHang.ToLower());

            if (existing != null)
            {
                existing.TenHang = tenHang;
                existing.SoTienMoc = soTienMoc;
                if (phanTramGiamMoi.HasValue)
                {
                    existing.PhanTramGiamHoaDon = phanTramGiamMoi.Value;
                }
            }
            else
            {
                _context.HangThanhViens.Add(new HangThanhVien
                {
                    MaHang = maHang,
                    TenHang = tenHang,
                    SoTienMoc = soTienMoc,
                    ThuTu = thuTuMacDinh,
                    PhanTramGiamHoaDon = phanTramGiamMoi ?? 0m
                });
            }
        }

        // GET: api/CauHinhThanhVien
        [HttpGet]
        public async Task<IActionResult> GetCauHinh()
        {
            var allTiers = await LayTatCaMocAsync();

            var dong = allTiers.FirstOrDefault(t => string.Equals(t.MaHang, "Dong", StringComparison.OrdinalIgnoreCase));
            var bac = allTiers.FirstOrDefault(t => string.Equals(t.MaHang, "Bac", StringComparison.OrdinalIgnoreCase));
            var vang = allTiers.FirstOrDefault(t => string.Equals(t.MaHang, "Vang", StringComparison.OrdinalIgnoreCase));

            return Ok(new
            {
                id = 1,
                mocDong = dong?.SoTienMoc ?? 0m,
                mocBac = bac?.SoTienMoc ?? 0m,
                mocVang = vang?.SoTienMoc ?? 0m,
                phanTramGiamDong = dong?.PhanTramGiamHoaDon ?? 0m,
                phanTramGiamBac = bac?.PhanTramGiamHoaDon ?? 0m,
                phanTramGiamVang = vang?.PhanTramGiamHoaDon ?? 0m,
                ngayCapNhat = DateTime.Now,
                mocMoRong = allTiers
            });
        }

        // PUT: api/CauHinhThanhVien
        [HttpPut]
        public async Task<IActionResult> CapNhatCauHinh([FromBody] CapNhatMocCoBanDto model)
        {
            if (model.MocDong < 0 || model.MocBac < 0 || model.MocVang < 0)
            {
                return BadRequest(new { message = "Mốc chi tiêu không được âm!" });
            }

            if (model.MocBac < model.MocDong || model.MocVang < model.MocBac)
            {
                return BadRequest(new { message = "Mốc chi tiêu phải tăng dần: Đồng <= Bạc <= Vàng!" });
            }

            if ((model.PhanTramGiamDong ?? 0m) < 0 || (model.PhanTramGiamDong ?? 0m) > 100 ||
                (model.PhanTramGiamBac ?? 0m) < 0 || (model.PhanTramGiamBac ?? 0m) > 100 ||
                (model.PhanTramGiamVang ?? 0m) < 0 || (model.PhanTramGiamVang ?? 0m) > 100)
            {
                return BadRequest(new { message = "Phần trăm giảm hóa đơn phải nằm trong khoảng 0 - 100%!" });
            }

            var allTiers = await LayTatCaMocAsync();
            var extraOnly = allTiers.Where(t =>
                !string.Equals(t.MaHang, "Dong", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(t.MaHang, "Bac", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(t.MaHang, "Vang", StringComparison.OrdinalIgnoreCase));

            if (extraOnly.Any(t => t.SoTienMoc > 0 && t.SoTienMoc < model.MocVang))
            {
                return BadRequest(new { message = "Các mốc mở rộng phải lớn hơn hoặc bằng Mốc Vàng!" });
            }

            await UpsertMocAsync("Dong", "Đồng", model.MocDong, 1, model.PhanTramGiamDong);
            await UpsertMocAsync("Bac", "Bạc", model.MocBac, 2, model.PhanTramGiamBac);
            await UpsertMocAsync("Vang", "Vàng", model.MocVang, 3, model.PhanTramGiamVang);

            await _context.SaveChangesAsync();

            var updatedTiers = await LayTatCaMocAsync();
            await CapNhatLaiHangTatCaNguoiDungAsync(updatedTiers);

            return Ok(new { message = "Cập nhật mốc hạng thành viên thành công!" });
        }

        // POST: api/CauHinhThanhVien/them-moc
        [HttpPost("them-moc")]
        public async Task<IActionResult> ThemMocMoi([FromBody] ThemMocDto model)
        {
            var tenHang = (model.TenHang ?? "").Trim();
            if (string.IsNullOrWhiteSpace(tenHang))
            {
                return BadRequest(new { message = "Tên mốc không được để trống!" });
            }

            if (model.SoTienMoc <= 0)
            {
                return BadRequest(new { message = "Số tiền mốc phải lớn hơn 0!" });
            }

            var phanTramGiam = model.PhanTramGiamHoaDon ?? 0m;
            if (phanTramGiam < 0 || phanTramGiam > 100)
            {
                return BadRequest(new { message = "Phần trăm giảm hóa đơn phải nằm trong khoảng 0 - 100%!" });
            }

            var allTiers = await LayTatCaMocAsync();
            var mocVang = allTiers.FirstOrDefault(t => string.Equals(t.MaHang, "Vang", StringComparison.OrdinalIgnoreCase))?.SoTienMoc ?? 0m;
            if (mocVang > 0 && model.SoTienMoc <= mocVang)
            {
                return BadRequest(new { message = $"Mốc mới phải lớn hơn Mốc Vàng ({mocVang:N0} VNĐ)!" });
            }

            var maHang = string.IsNullOrWhiteSpace(model.MaHang)
                ? TaoMaHangTuTen(tenHang)
                : model.MaHang.Trim();

            var existing = await _context.HangThanhViens.FirstOrDefaultAsync(t =>
                t.MaHang.ToLower() == maHang.ToLower() ||
                t.TenHang.ToLower() == tenHang.ToLower());

            if (existing != null)
            {
                existing.TenHang = tenHang;
                existing.SoTienMoc = model.SoTienMoc;
                existing.PhanTramGiamHoaDon = phanTramGiam;
            }
            else
            {
                var maxThuTu = await _context.HangThanhViens.AnyAsync()
                    ? await _context.HangThanhViens.MaxAsync(t => t.ThuTu)
                    : 0;

                _context.HangThanhViens.Add(new HangThanhVien
                {
                    MaHang = maHang,
                    TenHang = tenHang,
                    SoTienMoc = model.SoTienMoc,
                    ThuTu = maxThuTu + 1,
                    PhanTramGiamHoaDon = phanTramGiam
                });
            }

            await _context.SaveChangesAsync();

            var nextTiers = await LayTatCaMocAsync();
            await CapNhatLaiHangTatCaNguoiDungAsync(nextTiers);

            return Ok(new
            {
                message = $"Đã lưu mốc '{tenHang}' thành công!",
                mocMoRong = nextTiers
            });
        }

        // DELETE: api/CauHinhThanhVien/xoa-moc/{maHang}
        [HttpDelete("xoa-moc/{maHang}")]
        public async Task<IActionResult> XoaMoc(string maHang)
        {
            var item = await _context.HangThanhViens
                .FirstOrDefaultAsync(t => t.MaHang.ToLower() == maHang.ToLower());

            if (item == null)
            {
                return NotFound(new { message = "Không tìm thấy mốc cần xóa!" });
            }

            _context.HangThanhViens.Remove(item);
            await _context.SaveChangesAsync();

            var next = await LayTatCaMocAsync();
            await CapNhatLaiHangTatCaNguoiDungAsync(next);

            return Ok(new { message = "Đã xóa mốc thành công!", mocMoRong = next });
        }

        private static string TaoMaHangTuTen(string tenHang)
        {
            var normalized = tenHang.Normalize(System.Text.NormalizationForm.FormD);
            var sb = new System.Text.StringBuilder();
            foreach (var ch in normalized)
            {
                var cat = System.Globalization.CharUnicodeInfo.GetUnicodeCategory(ch);
                if (cat != System.Globalization.UnicodeCategory.NonSpacingMark && char.IsLetterOrDigit(ch))
                {
                    sb.Append(ch);
                }
            }
            var result = sb.ToString();
            return string.IsNullOrWhiteSpace(result) ? $"Moc_{DateTime.Now.Ticks}" : result;
        }

        public static string TinhHangTheoDanhSachMoc(
            decimal tongChiTieu,
            IEnumerable<MocThanhVienMoRong>? tiers)
        {
            if (tiers == null) return "ChuaCoHang";

            foreach (var tier in tiers.OrderByDescending(t => t.SoTienMoc))
            {
                if (tier.SoTienMoc > 0 && tongChiTieu >= tier.SoTienMoc)
                {
                    return tier.MaHang;
                }
            }

            return "Dong";
        }

        private async Task CapNhatLaiHangTatCaNguoiDungAsync(List<MocThanhVienMoRong> tiers)
        {
            var users = await _context.NguoiDungs.ToListAsync();
            var chiTieuTheoUser = await _context.DonHangs
                .Where(d => d.MaNguoiDung != null && d.TrangThaiDonHang == "HoanThanh")
                .GroupBy(d => d.MaNguoiDung!.Value)
                .Select(g => new { MaNguoiDung = g.Key, Tong = g.Sum(x => x.TongTien) })
                .ToDictionaryAsync(x => x.MaNguoiDung, x => x.Tong);

            foreach (var u in users)
            {
                chiTieuTheoUser.TryGetValue(u.MaNguoiDung, out var tong);
                u.HangThanhVien = TinhHangTheoDanhSachMoc(tong, tiers);
            }

            await _context.SaveChangesAsync();
        }
    }

    public class MocThanhVienMoRong
    {
        public string MaHang { get; set; } = null!;
        public string TenHang { get; set; } = null!;
        public decimal SoTienMoc { get; set; }
        public decimal PhanTramGiamHoaDon { get; set; }
    }

    public class ThemMocDto
    {
        public string? MaHang { get; set; }
        public string TenHang { get; set; } = null!;
        public decimal SoTienMoc { get; set; }
        public decimal? PhanTramGiamHoaDon { get; set; }
    }
}