using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("HangThanhVien")]
    public class HangThanhVien
    {
        [Key]
        [StringLength(50)]
        public string MaHang { get; set; } = null!;

        [Required]
        [StringLength(100)]
        public string TenHang { get; set; } = null!;

        [Column(TypeName = "decimal(18,2)")]
        public decimal SoTienMoc { get; set; }

        public int ThuTu { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal PhanTramGiamHoaDon { get; set; }
    }
}