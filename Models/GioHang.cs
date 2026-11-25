using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("GioHang")]
    public class GioHang
    {
        [Key]
        public int MaGioHang { get; set; }
        public int MaNguoiDung { get; set; }
        public int MaSach { get; set; }
        public int SoLuong { get; set; }
        public DateTime? NgayThem { get; set; }

        // Khóa ngoại liên kết với bảng NguoiDung và Sach
        [ForeignKey("MaNguoiDung")]
        public virtual NguoiDung? MaNguoiDungNavigation { get; set; }

        [ForeignKey("MaSach")]
        public virtual Sach? MaSachNavigation { get; set; }
    }
}