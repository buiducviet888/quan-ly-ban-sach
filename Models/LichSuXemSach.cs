using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("LichSuXemSach")]
    public class LichSuXemSach
    {
        [Key]
        public int MaXem { get; set; }

        public int MaNguoiDung { get; set; }

        public int MaSach { get; set; }

        public DateTime NgayXem { get; set; } = DateTime.Now;

        [ForeignKey(nameof(MaNguoiDung))]
        public virtual NguoiDung? MaNguoiDungNavigation { get; set; }

        [ForeignKey(nameof(MaSach))]
        public virtual Sach? MaSachNavigation { get; set; }
    }
}