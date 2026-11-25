using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("ThongBao")]
    public class ThongBao
    {
        [Key]
        public int MaThongBao { get; set; }

        [Required]
        [MaxLength(255)]
        public string TieuDe { get; set; } = null!;

        [Required]
        public string NoiDung { get; set; } = null!;

        public DateTime? NgayTao { get; set; } = DateTime.Now;

        [MaxLength(50)]
        public string? LoaiThongBao { get; set; }

        [MaxLength(20)]
        public string? HangApDung { get; set; }
    }
}