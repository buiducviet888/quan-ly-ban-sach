using System;
using System.Collections.Generic;

namespace bansach.Models;

public partial class Sach
{
    public int MaSach { get; set; }

    public string TieuDe { get; set; } = null!;

    public decimal GiaNhap { get; set; }

    public decimal GiaBan { get; set; }

    public int SoLuongTon { get; set; }

    public string? MoTa { get; set; }
    public bool DangHienThi { get; set; } = true;
    public string? AnhBia { get; set; }

    public int? NamXuatBan { get; set; }

    public DateTime? NgayTao { get; set; }
    public decimal? GiaKhuyenMai { get; set; }
    public int? SoLuotXem { get; set; }

    public virtual ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; } = new List<ChiTietDonHang>();

    public virtual ICollection<LichSuTuongTac> LichSuTuongTacs { get; set; } = new List<LichSuTuongTac>();

    // ⚡ BỔ SUNG 2 THUỘC TÍNH NÀY ĐỂ HỖ TRỢ QUAN HỆ NHIỀU - NHIỀU
    public virtual ICollection<TheLoai> TheLoais { get; set; } = new List<TheLoai>();
    public virtual ICollection<TacGium> TacGias { get; set; } = new List<TacGium>();
}