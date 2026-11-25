using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DanhGiaController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public DanhGiaController(BanSachDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/DanhGia/sach/{maSach} (Lấy danh sách đánh giá và tính điểm trung bình sao)
        [HttpGet("sach/{maSach}")]
        public async Task<IActionResult> GetDanhGiaTheoSach(int maSach)
        {
            var danhGias = await _context.DanhGiaSaches
                .Where(d => d.MaSach == maSach)
                .OrderByDescending(d => d.NgayTao)
                .Select(d => new {
                    d.MaDanhGia,
                    d.SoSao,
                    d.NoiDungBinhLuan,
                    d.NgayTao,
                    HoTenNguoiDung = d.MaNguoiDungNavigation != null ? d.MaNguoiDungNavigation.HoTen : "Khách hàng"
                })
                .ToListAsync();

            double avgRating = danhGias.Any() ? danhGias.Average(d => d.SoSao) : 0;

            return Ok(new
            {
                averageRating = Math.Round(avgRating, 1), // Làm tròn 1 chữ số thập phân (VD: 4.5)
                totalReviews = danhGias.Count,
                reviews = danhGias
            });
        }

        // 2. POST: api/DanhGia (Khách hàng gửi đánh giá mới)
        [HttpPost]
        public async Task<IActionResult> TaoDanhGia([FromBody] DanhGiaDto model)
        {
            if (model.SoSao < 1 || model.SoSao > 5)
            {
                return BadRequest(new { message = "Số sao đánh giá phải từ 1 đến 5!" });
            }

            var danhGia = new DanhGiaSach
            {
                MaNguoiDung = model.MaNguoiDung,
                MaSach = model.MaSach,
                SoSao = model.SoSao,
                NoiDungBinhLuan = model.NoiDungBinhLuan,
                NgayTao = DateTime.Now
            };

            _context.DanhGiaSaches.Add(danhGia);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Gửi đánh giá thành công!" });
        }
    }

    public class DanhGiaDto
    {
        public int MaNguoiDung { get; set; }
        public int MaSach { get; set; }
        public int SoSao { get; set; }
        public string? NoiDungBinhLuan { get; set; }
    }
}