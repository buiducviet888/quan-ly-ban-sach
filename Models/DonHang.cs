using System;
using System.Collections.Generic;

namespace bansach.Models;

public partial class DonHang
{
    public int MaDonHang { get; set; }

    public int? MaNguoiDung { get; set; }

    public int? MaNhanVien { get; set; }

    public string LoaiDonHang { get; set; } = null!;

    public decimal TongTien { get; set; }

    public string? PhuongThucThanhToan { get; set; }

    public string TrangThaiDonHang { get; set; } = null!;

    public string? DiaChiGiaoHang { get; set; }

    public DateTime? NgayDatHang { get; set; }

    public virtual ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; } = new List<ChiTietDonHang>();

    public virtual NguoiDung? MaNguoiDungNavigation { get; set; }

    public virtual NguoiDung? MaNhanVienNavigation { get; set; }
}
