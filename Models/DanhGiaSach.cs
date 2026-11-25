using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace bansach.Models
{
    [Table("DanhGiaSach")]
    public partial class DanhGiaSach
    {
        [Key]
        public int MaDanhGia { get; set; }

        public int MaNguoiDung { get; set; }

        public int MaSach { get; set; }

        public int SoSao { get; set; }

        public string? NoiDungBinhLuan { get; set; }

        public DateTime? NgayTao { get; set; }

        [ForeignKey("MaNguoiDung")]
        public virtual NguoiDung? MaNguoiDungNavigation { get; set; }

        [ForeignKey("MaSach")]
        public virtual Sach? MaSachNavigation { get; set; }
    }
}