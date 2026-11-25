using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ThongBaoController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public ThongBaoController(BanSachDbContext context)
        {
            _context = context;
        }

        private static int RankLevel(string? hang) => (hang ?? "TatCa") switch
        {
            "Dong" => 1,
            "Bac" => 2,
            "Vang" => 3,
            _ => 0
        };

        // GET: api/ThongBao?hangThanhVien=Bac
        [HttpGet]
        public async Task<IActionResult> GetThongBaos([FromQuery] string? hangThanhVien = null)
        {
            var ds = await _context.ThongBaos
                .OrderByDescending(x => x.MaThongBao)
                .Take(20)
                .ToListAsync();

            if (!string.IsNullOrWhiteSpace(hangThanhVien))
            {
                int userLevel = RankLevel(hangThanhVien);
                ds = ds.Where(tb =>
                {
                    var hangTb = tb.HangApDung ?? "TatCa";
                    if (hangTb == "TatCa" || hangTb == "ChuaCoHang") return true;
                    return userLevel >= RankLevel(hangTb);
                }).ToList();
            }

            return Ok(ds.Take(10));
        }

        // POST: api/ThongBao
        [HttpPost]
        public async Task<IActionResult> PostThongBao([FromBody] ThongBao model)
        {
            model.NgayTao = DateTime.Now;
            model.HangApDung = string.IsNullOrWhiteSpace(model.HangApDung) ? "TatCa" : model.HangApDung;
            _context.ThongBaos.Add(model);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đăng thông báo thành công!" });
        }

        // DELETE: api/ThongBao/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteThongBao(int id)
        {
            var item = await _context.ThongBaos.FindAsync(id);
            if (item == null) return NotFound(new { message = "Không tìm thấy thông báo!" });

            _context.ThongBaos.Remove(item);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}