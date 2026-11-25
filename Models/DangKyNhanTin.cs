using System;
using System.Collections.Generic;

namespace bansach.Models;

public partial class DangKyNhanTin
{
    public int MaDangKy { get; set; }

    public string Email { get; set; } = null!;

    public DateTime? NgayDangKy { get; set; }
}
