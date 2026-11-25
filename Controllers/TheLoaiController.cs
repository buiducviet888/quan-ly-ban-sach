using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TheLoaiController : ControllerBase
    {
        private readonly BanSachDbContext _context;

        public TheLoaiController(BanSachDbContext context)
        {
            _context = context;
        }

        // GET: api/TheLoai - Lấy danh sách thể loại sách
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TheLoai>>> GetTheLoais()
        {
            return await _context.TheLoais.ToListAsync();
        }

        // GET: api/TheLoai/5 - Lấy thể loại theo ID
        [HttpGet("{id}")]
        public async Task<ActionResult<TheLoai>> GetTheLoai(int id)
        {
            var theLoai = await _context.TheLoais.FindAsync(id);

            if (theLoai == null)
            {
                return NotFound(new { message = "Không tìm thấy thể loại này!" });
            }

            return theLoai;
        }

        // POST: api/TheLoai - Thêm mới thể loại
        [HttpPost]
        public async Task<ActionResult<TheLoai>> PostTheLoai(TheLoai theLoai)
        {
            _context.TheLoais.Add(theLoai);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTheLoai), new { id = theLoai.MaTheLoai }, theLoai);
        }

        // PUT: api/TheLoai/5 - Cập nhật thể loại
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTheLoai(int id, TheLoai theLoai)
        {
            if (id != theLoai.MaTheLoai)
            {
                return BadRequest(new { message = "Mã thể loại không khớp!" });
            }

            _context.Entry(theLoai).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.TheLoais.Any(e => e.MaTheLoai == id))
                {
                    return NotFound(new { message = "Không tìm thấy thể loại cần cập nhật!" });
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/TheLoai/5 - Xóa thể loại
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTheLoai(int id)
        {
            var theLoai = await _context.TheLoais.FindAsync(id);
            if (theLoai == null)
            {
                return NotFound(new { message = "Không tìm thấy thể loại cần xóa!" });
            }

            _context.TheLoais.Remove(theLoai);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}