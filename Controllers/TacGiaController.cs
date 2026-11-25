using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TacGiaController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public TacGiaController(BanSachDbContext context)
        {
            _context = context;
        }

        // GET: api/TacGia
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TacGium>>> GetTacGias()
        {
            return await _context.TacGia.ToListAsync();
        }

        // GET: api/TacGia/5
        [HttpGet("{id}")]
        public async Task<ActionResult<TacGium>> GetTacGium(int id)
        {
            var tacGium = await _context.TacGia.FindAsync(id);

            if (tacGium == null)
            {
                return NotFound(new { message = "Không tìm thấy tác giả này!" });
            }

            return tacGium;
        }

        // POST: api/TacGia
        [HttpPost]
        public async Task<ActionResult<TacGium>> PostTacGium(TacGium tacGium)
        {
            _context.TacGia.Add(tacGium);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTacGium), new { id = tacGium.MaTacGia }, tacGium);
        }

        // PUT: api/TacGia/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTacGium(int id, TacGium tacGium)
        {
            if (id != tacGium.MaTacGia)
            {
                return BadRequest(new { message = "Mã tác giả không khớp!" });
            }

            _context.Entry(tacGium).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.TacGia.Any(e => e.MaTacGia == id))
                {
                    return NotFound(new { message = "Không tìm thấy tác giả cần cập nhật!" });
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/TacGia/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTacGium(int id)
        {
            var tacGium = await _context.TacGia.FindAsync(id);
            if (tacGium == null)
            {
                return NotFound(new { message = "Không tìm thấy tác giả cần xóa!" });
            }

            _context.TacGia.Remove(tacGium);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}