using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DangKyNhanTinController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public DangKyNhanTinController(BanSachDbContext context)
        {
            _context = context;
        }

        public class DangKyDto
        {
            public string Email { get; set; } = null!;
        }

        [HttpPost]
        public async Task<IActionResult> DangKy([FromBody] DangKyDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto?.Email))
            {
                return BadRequest(new { message = "Vui lòng nhập địa chỉ email hợp lệ!" });
            }

            bool daTonTai = await _context.DangKyNhanTins.AnyAsync(x => x.Email.ToLower() == dto.Email.ToLower());
            if (daTonTai)
            {
                return BadRequest(new { message = "Email này đã được đăng ký nhận tin trước đó rồi!" });
            }

            var item = new DangKyNhanTin
            {
                Email = dto.Email,
                NgayDangKy = DateTime.Now
            };

            _context.DangKyNhanTins.Add(item);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đăng ký nhận bản tin thành công! Cảm ơn bạn." });
        }
    }
}