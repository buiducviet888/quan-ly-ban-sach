using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GioHangController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public GioHangController(BanSachDbContext context)
        {
            _context = context;
        }

        // 1. Lấy giỏ hàng của người dùng
        // 1. Lấy giỏ hàng của người dùng
        [HttpGet("{maNguoiDung}")]
        public async Task<IActionResult> GetGioHang(int maNguoiDung)
        {
            var cartItems = await _context.GioHangs
                .Where(g => g.MaNguoiDung == maNguoiDung)
                .Select(g => new {
                    maGioHang = g.MaGioHang,
                    maSach = g.MaSach,
                    tieuDe = g.MaSachNavigation != null ? g.MaSachNavigation.TieuDe : "Không rõ",
                    giaBan = g.MaSachNavigation != null ? (g.MaSachNavigation.GiaKhuyenMai ?? g.MaSachNavigation.GiaBan) : 0,
                    anhBia = g.MaSachNavigation != null ? g.MaSachNavigation.AnhBia : "",
                    soLuong = g.SoLuong
                })
                .ToListAsync();

            return Ok(cartItems);
        }

        public class AddCartRequest
        {
            public int MaNguoiDung { get; set; }
            public int MaSach { get; set; }
            public int SoLuong { get; set; } = 1;
        }

        // 2. Thêm hoặc cập nhật số lượng sách vào giỏ hàng
        [HttpPost("them")]
        public async Task<IActionResult> ThemVaoGioHang([FromBody] AddCartRequest request)
        {
            var existingItem = await _context.GioHangs
                .FirstOrDefaultAsync(g => g.MaNguoiDung == request.MaNguoiDung && g.MaSach == request.MaSach);

            if (existingItem != null)
            {
                existingItem.SoLuong += request.SoLuong;
            }
            else
            {
                var newItem = new GioHang
                {
                    MaNguoiDung = request.MaNguoiDung,
                    MaSach = request.MaSach,
                    SoLuong = request.SoLuong,
                    NgayThem = DateTime.Now
                };
                _context.GioHangs.Add(newItem);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã cập nhật giỏ hàng thành công!" });
        }

        // 3. Cập nhật số lượng (+ / -) hoặc Xóa 1 sản phẩm
        [HttpPost("cap-nhat")]
        public async Task<IActionResult> CapNhatSoLuong([FromBody] AddCartRequest request)
        {
            var item = await _context.GioHangs
                .FirstOrDefaultAsync(g => g.MaNguoiDung == request.MaNguoiDung && g.MaSach == request.MaSach);

            if (item == null) return NotFound(new { message = "Không tìm thấy sản phẩm trong giỏ hàng." });

            item.SoLuong = request.SoLuong;
            if (item.SoLuong <= 0)
            {
                _context.GioHangs.Remove(item);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật thành công!" });
        }

        // 4. Xóa sạch giỏ hàng (Sau khi thanh toán thành công)
        [HttpDelete("xoa/{maNguoiDung}")]
        public async Task<IActionResult> XoaGioHang(int maNguoiDung)
        {
            var items = await _context.GioHangs.Where(g => g.MaNguoiDung == maNguoiDung).ToListAsync();
            _context.GioHangs.RemoveRange(items);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã xóa giỏ hàng." });
        }
    }
}