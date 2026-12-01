using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NguoiDungController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public NguoiDungController(BanSachDbContext context)
        {
            _context = context;
        }

        private static string HashPassword(string plainPassword)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(plainPassword));
            return Convert.ToHexString(bytes).ToLowerInvariant();
        }

        private static string NormalizeOrHash(string password)
        {
            var trimmed = password.Trim();
            return trimmed.Length == 64 && Regex.IsMatch(trimmed, @"^[0-9a-fA-F]{64}$")
                ? trimmed.ToLowerInvariant()
                : HashPassword(trimmed);
        }

        private static bool VerifyPassword(string plainPassword, string? storedHash)
        {
            if (string.IsNullOrEmpty(storedHash)) return false;
            var candidateHash = NormalizeOrHash(plainPassword);
            return string.Equals(storedHash, candidateHash, StringComparison.OrdinalIgnoreCase)
                || storedHash == plainPassword;
        }

        // 1. POST: api/NguoiDung/dang-ky
        [HttpPost("dang-ky")]
        public async Task<IActionResult> DangKy([FromBody] NguoiDung model)
        {
            var emailClean = model.Email?.Trim();
            if (string.IsNullOrWhiteSpace(emailClean))
            {
                return BadRequest(new { message = "Email không được để trống!" });
            }

            if (string.IsNullOrWhiteSpace(model.MatKhauHash) || model.MatKhauHash.Trim().Length < 6)
            {
                return BadRequest(new { message = "Mật khẩu phải có ít nhất 6 ký tự!" });
            }

            var existingUser = await _context.NguoiDungs.FirstOrDefaultAsync(u => u.Email == emailClean);
            if (existingUser != null)
            {
                return BadRequest(new { message = "Email này đã được sử dụng!" });
            }

            model.Email = emailClean;
            model.MatKhauHash = NormalizeOrHash(model.MatKhauHash);

            if (string.IsNullOrEmpty(model.VaiTro))
            {
                model.VaiTro = "KhachHang";
            }

            if (string.IsNullOrWhiteSpace(model.HangThanhVien))
            {
                model.HangThanhVien = "Dong";
            }

            model.NgayTao = DateTime.Now;
            model.TrangThai = true;

            _context.NguoiDungs.Add(model);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đăng ký thành công!", user = model });
        }

        // 2. POST: api/NguoiDung/dang-nhap
        [HttpPost("dang-nhap")]
        public async Task<IActionResult> DangNhap([FromBody] DangNhapDto model)
        {
            var emailClean = model.Email?.Trim();
            var user = await _context.NguoiDungs
                .FirstOrDefaultAsync(u => u.Email == emailClean);

            if (user == null || !VerifyPassword(model.MatKhau, user.MatKhauHash))
            {
                return Unauthorized(new { message = "Email hoặc mật khẩu không chính xác!" });
            }

            if (user.TrangThai == false)
            {
                return BadRequest(new { message = "Tài khoản của bạn đã bị khóa bởi quản trị viên!" });
            }

            if (!string.IsNullOrEmpty(user.MatKhauHash) && user.MatKhauHash == model.MatKhau)
            {
                user.MatKhauHash = NormalizeOrHash(model.MatKhau);
                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message = "Đăng nhập thành công!",
                maNguoiDung = user.MaNguoiDung,
                hoTen = user.HoTen,
                email = user.Email,
                soDienThoai = user.SoDienThoai,
                vaiTro = user.VaiTro,
                hangThanhVien = user.HangThanhVien,
                diaChi = user.DiaChi
            });
        }

        // 3. GET: api/NguoiDung
        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.NguoiDungs
                .Select(u => new
                {
                    maNguoiDung = u.MaNguoiDung,
                    hoTen = u.HoTen,
                    email = u.Email,
                    soDienThoai = u.SoDienThoai,
                    vaiTro = u.VaiTro,
                    hangThanhVien = u.HangThanhVien,
                    trangThai = u.TrangThai,
                    ngayTao = u.NgayTao,
                    diaChi = u.DiaChi
                })
                .ToListAsync();

            return Ok(users);
        }

        // 4. PUT: api/NguoiDung/khoa-tai-khoan/5
        [HttpPut("khoa-tai-khoan/{id}")]
        public async Task<IActionResult> KhoaTaiKhoan(int id)
        {
            var nguoiDung = await _context.NguoiDungs.FindAsync(id);
            if (nguoiDung == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng!" });
            }

            nguoiDung.TrangThai = nguoiDung.TrangThai == false ? true : false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật trạng thái thành công!", trangThaiMoi = nguoiDung.TrangThai });
        }

        // 5. PUT: api/NguoiDung/doi-mat-khau/5
        [HttpPut("doi-mat-khau/{id}")]
        public async Task<IActionResult> DoiMatKhau(int id, [FromBody] DoiMatKhauDto model)
        {
            if (string.IsNullOrWhiteSpace(model.MatKhauCu))
            {
                return BadRequest(new { message = "Vui lòng nhập mật khẩu cũ!" });
            }

            if (string.IsNullOrWhiteSpace(model.MatKhauMoi) || model.MatKhauMoi.Trim().Length < 6)
            {
                return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 6 ký tự!" });
            }

            if (model.MatKhauMoi != model.NhapLaiMatKhauMoi)
            {
                return BadRequest(new { message = "Nhập lại mật khẩu mới không khớp!" });
            }

            var nguoiDung = await _context.NguoiDungs.FindAsync(id);
            if (nguoiDung == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng!" });
            }

            if (!VerifyPassword(model.MatKhauCu, nguoiDung.MatKhauHash))
            {
                return BadRequest(new { message = "Mật khẩu cũ không chính xác!" });
            }

            if (VerifyPassword(model.MatKhauMoi, nguoiDung.MatKhauHash))
            {
                return BadRequest(new { message = "Mật khẩu mới phải khác mật khẩu cũ!" });
            }

            nguoiDung.MatKhauHash = NormalizeOrHash(model.MatKhauMoi);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đổi mật khẩu thành công!" });
        }

        // 5b. PUT: api/NguoiDung/dat-mat-khau-tam/5 (Admin cấp mật khẩu tạm)
        [HttpPut("dat-mat-khau-tam/{id}")]
        public async Task<IActionResult> DatMatKhauTam(int id, [FromBody] DatMatKhauTamDto model)
        {
            var raw = model.MatKhauTam?.Trim();
            if (string.IsNullOrWhiteSpace(raw) || raw.Length < 3)
            {
                return BadRequest(new { message = "Mật khẩu tạm phải có ít nhất 3 ký tự!" });
            }

            var nguoiDung = await _context.NguoiDungs.FindAsync(id);
            if (nguoiDung == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng!" });
            }

            nguoiDung.MatKhauHash = NormalizeOrHash(raw);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cấp mật khẩu tạm thành công!" });
        }

        // 6. PUT: api/NguoiDung/cap-nhat/5
        [HttpPut("cap-nhat/{id}")]
        public async Task<IActionResult> CapNhatNguoiDung(int id, [FromBody] CapNhatNguoiDungDto model)
        {
            var nguoiDung = await _context.NguoiDungs.FindAsync(id);
            if (nguoiDung == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng!" });
            }

            var emailMoi = model.Email?.Trim();
            if (string.IsNullOrWhiteSpace(model.HoTen) || string.IsNullOrWhiteSpace(emailMoi))
            {
                return BadRequest(new { message = "Họ tên và email không được để trống!" });
            }

            var trungEmail = await _context.NguoiDungs
                .AnyAsync(u => u.Email == emailMoi && u.MaNguoiDung != id);
            if (trungEmail)
            {
                return BadRequest(new { message = "Email này đã được tài khoản khác sử dụng!" });
            }

            nguoiDung.HoTen = model.HoTen.Trim();
            nguoiDung.Email = emailMoi;
            nguoiDung.SoDienThoai = string.IsNullOrWhiteSpace(model.SoDienThoai) ? null : model.SoDienThoai.Trim();
            nguoiDung.DiaChi = string.IsNullOrWhiteSpace(model.DiaChi) ? null : model.DiaChi.Trim();

            if (!string.IsNullOrWhiteSpace(model.VaiTro))
            {
                nguoiDung.VaiTro = model.VaiTro.Trim();
            }

            if (!string.IsNullOrWhiteSpace(model.MatKhauMoi))
            {
                var mkMoi = model.MatKhauMoi.Trim();
                if (mkMoi.Length < 3)
                {
                    return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 3 ký tự!" });
                }
                nguoiDung.MatKhauHash = NormalizeOrHash(mkMoi);
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật thông tin tài khoản thành công!" });
        }
    }

    public class DangNhapDto
    {
        public string Email { get; set; } = null!;
        public string MatKhau { get; set; } = null!;
    }

    public class DoiMatKhauDto
    {
        public string MatKhauCu { get; set; } = null!;
        public string MatKhauMoi { get; set; } = null!;
        public string NhapLaiMatKhauMoi { get; set; } = null!;
    }

    public class DatMatKhauTamDto
    {
        public string MatKhauTam { get; set; } = null!;
    }

    public class CapNhatNguoiDungDto
    {
        public string HoTen { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string? SoDienThoai { get; set; }
        public string? DiaChi { get; set; }
        public string? VaiTro { get; set; }
        public string? MatKhauMoi { get; set; }
    }
}