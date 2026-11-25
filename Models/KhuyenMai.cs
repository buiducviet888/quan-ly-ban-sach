using System;
using System.Collections.Generic;

namespace bansach.Models;

public partial class KhuyenMai
{
    public int MaKhuyenMai { get; set; }

    public string TieuDe { get; set; } = null!;

    public string? NoiDung { get; set; }

    public decimal? PhanTramGiam { get; set; }

    public string? LoaiKhuyenMai { get; set; }

    public int? SoLuongMua { get; set; }
    public int? MaSachTang { get; set; }
    public bool? DangHoatDong { get; set; }
    public int? SoLuongTang { get; set; }

    public string? DanhSachMaSach { get; set; }

    public string? HangApDung { get; set; }

    public DateTime? NgayBatDau { get; set; }

    public DateTime? NgayKetThuc { get; set; }
}