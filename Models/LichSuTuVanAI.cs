using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("LichSuTuVanAI")]
    public class LichSuTuVanAI
    {
        [Key]
        public int MaTuVan { get; set; }

        public int? MaNguoiDung { get; set; }

        [Required]
        [MaxLength(1000)]
        public string CauHoi { get; set; } = string.Empty;

        [Required]
        public string CauTraLoi { get; set; } = string.Empty;

        public DateTime NgayTao { get; set; } = DateTime.Now;

        [ForeignKey(nameof(MaNguoiDung))]
        public virtual NguoiDung? MaNguoiDungNavigation { get; set; }
    }
}