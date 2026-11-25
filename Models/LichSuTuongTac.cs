using System;
using System.Collections.Generic;

namespace bansach.Models;

public partial class LichSuTuongTac
{
    public int MaTuongTac { get; set; }

    public int? MaNguoiDung { get; set; }

    public int? MaSach { get; set; }

    public string LoaiTuongTac { get; set; } = null!;

    public int? SoSao { get; set; }

    public string? BinhLuan { get; set; }

    public DateTime? ThoiGian { get; set; }

    public virtual NguoiDung? MaNguoiDungNavigation { get; set; }

    public virtual Sach? MaSachNavigation { get; set; }
}
