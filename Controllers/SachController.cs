using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SachController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public SachController(BanSachDbContext context)
        {
            _context = context;
        }

        public class SachCreateUpdateDto
        {
            public int MaSach { get; set; }
            public string TieuDe { get; set; } = null!;
            public decimal GiaNhap { get; set; }
            public decimal GiaBan { get; set; }
            public decimal? GiaKhuyenMai { get; set; }
            public int SoLuongTon { get; set; }
            public string? MoTa { get; set; }
            public string? AnhBia { get; set; }
            public int? NamXuatBan { get; set; }
            public bool? DangHienThi { get; set; }
            public List<int> MaTheLoais { get; set; } = new List<int>();
            public List<int> MaTacGias { get; set; } = new List<int>();
        }

        [HttpGet]
        public async Task<IActionResult> GetSaches()
        {
            var danhSach = await _context.Saches
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .Select(s => new {
                    maSach = s.MaSach,
                    tieuDe = s.TieuDe,
                    giaNhap = s.GiaNhap,
                    giaBan = s.GiaBan,
                    giaKhuyenMai = s.GiaKhuyenMai,
                    soLuongTon = s.SoLuongTon,
                    moTa = s.MoTa,
                    anhBia = s.AnhBia,
                    namXuatBan = s.NamXuatBan,
                    dangHienThi = s.DangHienThi,
                    soLuotXem = s.SoLuotXem ?? 0,
                    tenTheLoai = s.TheLoais.Any() ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai)) : "Chưa phân loại",
                    tenTacGia = s.TacGias.Any() ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia)) : "Chưa rõ tác giả",
                    maTheLoais = s.TheLoais.Select(tl => tl.MaTheLoai).ToList(),
                    maTacGias = s.TacGias.Select(tg => tg.MaTacGia).ToList(),
                    tongSoLuongBan = _context.ChiTietDonHangs
                        .Where(ct => ct.MaSach == s.MaSach && ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                        .Sum(ct => (int?)ct.SoLuong) ?? 0
                })
                .ToListAsync();

            return Ok(danhSach);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetSach(int id, [FromQuery] int? maNguoiDung = null)
        {
            var sach = await _context.Saches
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .FirstOrDefaultAsync(s => s.MaSach == id);

            if (sach == null)
            {
                return NotFound(new { message = "Không tìm thấy cuốn sách này!" });
            }

            sach.SoLuotXem = (sach.SoLuotXem ?? 0) + 1;

            if (maNguoiDung.HasValue && maNguoiDung.Value > 0)
            {
                var nguoiDungTonTai = await _context.NguoiDungs.AnyAsync(u => u.MaNguoiDung == maNguoiDung.Value);
                if (nguoiDungTonTai)
                {
                    var daXemGanDay = await _context.LichSuXemSaches
                        .AnyAsync(x => x.MaNguoiDung == maNguoiDung.Value
                                    && x.MaSach == sach.MaSach
                                    && x.NgayXem >= DateTime.Now.AddMinutes(-1));

                    if (!daXemGanDay)
                    {
                        _context.LichSuXemSaches.Add(new LichSuXemSach
                        {
                            MaNguoiDung = maNguoiDung.Value,
                            MaSach = sach.MaSach,
                            NgayXem = DateTime.Now
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();

            int tongBan = await _context.ChiTietDonHangs
                .Where(ct => ct.MaSach == sach.MaSach && ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                .SumAsync(ct => (int?)ct.SoLuong) ?? 0;

            return new
            {
                maSach = sach.MaSach,
                tieuDe = sach.TieuDe,
                giaNhap = sach.GiaNhap,
                giaBan = sach.GiaBan,
                giaKhuyenMai = sach.GiaKhuyenMai,
                soLuongTon = sach.SoLuongTon,
                moTa = sach.MoTa,
                anhBia = sach.AnhBia,
                namXuatBan = sach.NamXuatBan,
                dangHienThi = sach.DangHienThi,
                soLuotXem = sach.SoLuotXem,
                tenTheLoai = sach.TheLoais.Any() ? string.Join(", ", sach.TheLoais.Select(tl => tl.TenTheLoai)) : "Chưa phân loại",
                tenTacGia = sach.TacGias.Any() ? string.Join(", ", sach.TacGias.Select(tg => tg.TenTacGia)) : "Chưa rõ tác giả",
                maTheLoais = sach.TheLoais.Select(tl => tl.MaTheLoai).ToList(),
                maTacGias = sach.TacGias.Select(tg => tg.MaTacGia).ToList(),
                tongSoLuongBan = tongBan
            };
        }

        [HttpPost]
        public async Task<ActionResult<Sach>> PostSach([FromBody] SachCreateUpdateDto dto, [FromQuery] string vaiTro)
        {
            if (vaiTro != "QuanLy" && vaiTro != "NhanVien")
            {
                return Unauthorized(new { message = "Bạn không có quyền thực hiện thao tác này!" });
            }

            if (dto.GiaNhap < 0 || dto.GiaBan < 0)
            {
                return BadRequest(new { message = "Giá nhập và giá bán không được âm!" });
            }

            var sach = new Sach
            {
                TieuDe = dto.TieuDe,
                GiaNhap = dto.GiaNhap,
                GiaBan = dto.GiaBan,
                GiaKhuyenMai = dto.GiaKhuyenMai,
                SoLuongTon = dto.SoLuongTon,
                MoTa = dto.MoTa,
                AnhBia = dto.AnhBia,
                NamXuatBan = dto.NamXuatBan,
                DangHienThi = dto.DangHienThi ?? true,
                SoLuotXem = 0
            };

            if (dto.MaTheLoais != null && dto.MaTheLoais.Count > 0)
            {
                var theLoais = await _context.TheLoais.Where(tl => dto.MaTheLoais.Contains(tl.MaTheLoai)).ToListAsync();
                foreach (var tl in theLoais) sach.TheLoais.Add(tl);
            }

            if (dto.MaTacGias != null && dto.MaTacGias.Count > 0)
            {
                var tacGias = await _context.TacGia.Where(tg => dto.MaTacGias.Contains(tg.MaTacGia)).ToListAsync();
                foreach (var tg in tacGias) sach.TacGias.Add(tg);
            }

            _context.Saches.Add(sach);
            await _context.SaveChangesAsync();

            var thongBaoSachMoi = new ThongBao
            {
                TieuDe = "📚 Sách Mới Vừa Lên Kệ!",
                NoiDung = $"Cửa hàng vừa bổ sung tựa sách mới: \"{sach.TieuDe}\". Hãy khám phá ngay nhé!",
                NgayTao = DateTime.Now,
                LoaiThongBao = "SachMoi",
                HangApDung = "TatCa"
            };

            _context.ThongBaos.Add(thongBaoSachMoi);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSach), new { id = sach.MaSach }, sach);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutSach(int id, [FromBody] SachCreateUpdateDto dto, [FromQuery] string vaiTro)
        {
            if (vaiTro != "QuanLy" && vaiTro != "NhanVien")
            {
                return Unauthorized(new { message = "Bạn không có quyền thực hiện thao tác này!" });
            }

            if (id != dto.MaSach)
            {
                return BadRequest(new { message = "Mã sách không khớp!" });
            }

            if (dto.GiaNhap < 0 || dto.GiaBan < 0)
            {
                return BadRequest(new { message = "Giá nhập và giá bán không được âm!" });
            }

            var sach = await _context.Saches
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .FirstOrDefaultAsync(s => s.MaSach == id);

            if (sach == null)
            {
                return NotFound(new { message = "Không tìm thấy sách cần cập nhật!" });
            }

            sach.TieuDe = dto.TieuDe;
            sach.GiaNhap = dto.GiaNhap;
            sach.GiaBan = dto.GiaBan;
            sach.GiaKhuyenMai = dto.GiaKhuyenMai;
            sach.SoLuongTon = dto.SoLuongTon;
            sach.MoTa = dto.MoTa;
            sach.AnhBia = dto.AnhBia;
            sach.NamXuatBan = dto.NamXuatBan;
            if (dto.DangHienThi.HasValue)
            {
                sach.DangHienThi = dto.DangHienThi.Value;
            }

            sach.TheLoais.Clear();
            if (dto.MaTheLoais != null && dto.MaTheLoais.Count > 0)
            {
                var theLoais = await _context.TheLoais.Where(tl => dto.MaTheLoais.Contains(tl.MaTheLoai)).ToListAsync();
                foreach (var tl in theLoais) sach.TheLoais.Add(tl);
            }

            sach.TacGias.Clear();
            if (dto.MaTacGias != null && dto.MaTacGias.Count > 0)
            {
                var tacGias = await _context.TacGia.Where(tg => dto.MaTacGias.Contains(tg.MaTacGia)).ToListAsync();
                foreach (var tg in tacGias) sach.TacGias.Add(tg);
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Saches.Any(e => e.MaSach == id))
                {
                    return NotFound(new { message = "Không tìm thấy sách cần cập nhật!" });
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        [HttpPut("an-hien/{id}")]
        public async Task<IActionResult> ToggleHienThiSach(int id, [FromQuery] string? vaiTro = null)
        {
            if (!string.IsNullOrWhiteSpace(vaiTro) && vaiTro != "QuanLy" && vaiTro != "NhanVien")
            {
                return Unauthorized(new { message = "Bạn không có quyền thực hiện thao tác này!" });
            }

            var sach = await _context.Saches.FindAsync(id);
            if (sach == null)
            {
                return NotFound(new { message = "Không tìm thấy sách!" });
            }

            sach.DangHienThi = !sach.DangHienThi;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = sach.DangHienThi ? "Đã hiện sách trở lại!" : "Đã ẩn sách khỏi khách hàng!",
                maSach = sach.MaSach,
                dangHienThi = sach.DangHienThi
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSach(int id, [FromQuery] string vaiTro)
        {
            if (vaiTro != "QuanLy")
            {
                return Unauthorized(new { message = "Chỉ có Quản lý mới có quyền xóa sách!" });
            }

            var sach = await _context.Saches
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .FirstOrDefaultAsync(s => s.MaSach == id);

            if (sach == null)
            {
                return NotFound(new { message = "Không tìm thấy sách cần xóa!" });
            }

            _context.Saches.Remove(sach);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("chi-tiet")]
        public async Task<IActionResult> GetSachChiTiet()
        {
            var danhSachSach = await _context.Saches
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .Select(s => new
                {
                    maSach = s.MaSach,
                    tieuDe = s.TieuDe,
                    giaNhap = s.GiaNhap,
                    giaBan = s.GiaBan,
                    giaKhuyenMai = s.GiaKhuyenMai,
                    soLuongTon = s.SoLuongTon,
                    moTa = s.MoTa,
                    anhBia = s.AnhBia,
                    namXuatBan = s.NamXuatBan,
                    dangHienThi = s.DangHienThi,
                    soLuotXem = s.SoLuotXem ?? 0,
                    tenTheLoai = s.TheLoais.Any() ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai)) : "Chưa phân loại",
                    tenTacGia = s.TacGias.Any() ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia)) : "Chưa rõ tác giả",
                    maTheLoais = s.TheLoais.Select(tl => tl.MaTheLoai).ToList(),
                    maTacGias = s.TacGias.Select(tg => tg.MaTacGia).ToList(),
                    tongSoLuongBan = _context.ChiTietDonHangs
                        .Where(ct => ct.MaSach == s.MaSach && ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                        .Sum(ct => (int?)ct.SoLuong) ?? 0,
                    averageRating = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Any()
                        ? Math.Round(_context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Average(d => (double)d.SoSao), 1)
                        : 0,
                    totalReviews = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Count()
                })
                .ToListAsync();

            return Ok(danhSachSach);
        }

        [HttpGet("sach-hot")]
        public async Task<IActionResult> GetSachHot()
        {
            var sachHot = await _context.ChiTietDonHangs
                .Where(ct => ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                .GroupBy(ct => ct.MaSach)
                .Select(g => new {
                    MaSach = g.Key,
                    TongSoLuongBan = g.Sum(x => x.SoLuong)
                })
                .OrderByDescending(x => x.TongSoLuongBan)
                .Take(3)
                .Join(_context.Saches
                    .Include(s => s.TheLoais)
                    .Include(s => s.TacGias),
                    dh => dh.MaSach,
                    s => s.MaSach,
                    (dh, s) => new {
                        maSach = s.MaSach,
                        tieuDe = s.TieuDe,
                        giaBan = s.GiaBan,
                        giaKhuyenMai = s.GiaKhuyenMai,
                        soLuongTon = s.SoLuongTon,
                        moTa = s.MoTa,
                        anhBia = s.AnhBia,
                        namXuatBan = s.NamXuatBan,
                        dangHienThi = s.DangHienThi,
                        soLuotXem = s.SoLuotXem ?? 0,
                        tenTheLoai = s.TheLoais.Any() ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai)) : "Chưa phân loại",
                        tenTacGia = s.TacGias.Any() ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia)) : "Chưa rõ tác giả",
                        tongSoLuongBan = dh.TongSoLuongBan,
                        averageRating = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Any()
                            ? Math.Round(_context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Average(d => (double)d.SoSao), 1)
                            : 0,
                        totalReviews = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Count()
                    })
                .ToListAsync();

            if (sachHot.Count == 0)
            {
                var fallbackSach = await _context.Saches
                    .Include(s => s.TheLoais)
                    .Include(s => s.TacGias)
                    .Take(3)
                    .Select(s => new {
                        maSach = s.MaSach,
                        tieuDe = s.TieuDe,
                        giaBan = s.GiaBan,
                        giaKhuyenMai = s.GiaKhuyenMai,
                        soLuongTon = s.SoLuongTon,
                        moTa = s.MoTa,
                        anhBia = s.AnhBia,
                        namXuatBan = s.NamXuatBan,
                        dangHienThi = s.DangHienThi,
                        soLuotXem = s.SoLuotXem ?? 0,
                        tenTheLoai = s.TheLoais.Any() ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai)) : "Chưa phân loại",
                        tenTacGia = s.TacGias.Any() ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia)) : "Chưa rõ tác giả",
                        tongSoLuongBan = 0,
                        averageRating = 0.0,
                        totalReviews = 0
                    })
                    .ToListAsync();
                return Ok(fallbackSach);
            }

            return Ok(sachHot);
        }

        [HttpGet("tim-kiem")]
        public async Task<IActionResult> TimKiemSach(string tuKhoa)
        {
            var ketQua = await _context.Saches
                .Where(s => s.TieuDe.Contains(tuKhoa))
                .Include(s => s.TheLoais)
                .Include(s => s.TacGias)
                .Select(s => new
                {
                    maSach = s.MaSach,
                    tieuDe = s.TieuDe,
                    giaBan = s.GiaBan,
                    giaKhuyenMai = s.GiaKhuyenMai,
                    soLuongTon = s.SoLuongTon,
                    anhBia = s.AnhBia,
                    dangHienThi = s.DangHienThi,
                    soLuotXem = s.SoLuotXem ?? 0,
                    tenTheLoai = s.TheLoais.Any() ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai)) : "",
                    tenTacGia = s.TacGias.Any() ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia)) : "",
                    tongSoLuongBan = _context.ChiTietDonHangs
                        .Where(ct => ct.MaSach == s.MaSach && ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                        .Sum(ct => (int?)ct.SoLuong) ?? 0,
                    averageRating = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Any()
                        ? Math.Round(_context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Average(d => (double)d.SoSao), 1)
                        : 0,
                    totalReviews = _context.DanhGiaSaches.Where(d => d.MaSach == s.MaSach).Count()
                })
                .ToListAsync();

            return Ok(ketQua);
        }
    }
}