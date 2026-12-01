using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace bansach.Models;

public partial class BanSachDbContext : DbContext
{
    public BanSachDbContext()
    {
    }

    public BanSachDbContext(DbContextOptions<BanSachDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<ChiTietDonHang> ChiTietDonHangs { get; set; } = null!;

    public virtual DbSet<DangKyNhanTin> DangKyNhanTins { get; set; } = null!;

    public virtual DbSet<DonHang> DonHangs { get; set; } = null!;

    public virtual DbSet<LichSuXemSach> LichSuXemSaches { get; set; } = null!;

    public virtual DbSet<LichSuTuVanAI> LichSuTuVanAIs { get; set; } = null!;

    public virtual DbSet<KhuyenMai> KhuyenMais { get; set; } = null!;

    public virtual DbSet<LichSuTuongTac> LichSuTuongTacs { get; set; } = null!;

    public virtual DbSet<HangThanhVien> HangThanhViens { get; set; } = null!;

    public virtual DbSet<ThongBao> ThongBaos { get; set; } = null!;

    public virtual DbSet<NguoiDung> NguoiDungs { get; set; } = null!;

    public virtual DbSet<Sach> Saches { get; set; } = null!;

    public virtual DbSet<TacGium> TacGia { get; set; } = null!;

    public virtual DbSet<TheLoai> TheLoais { get; set; } = null!;

    public virtual DbSet<DanhGiaSach> DanhGiaSaches { get; set; } = null!;

    public virtual DbSet<GioHang> GioHangs { get; set; } = null!;

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#pragma warning disable CS1030
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseSqlServer("Server=LAPTOP-IIK5FBUA;Database=BanSachDB;User Id=sa;Password=26041994;TrustServerCertificate=True;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ChiTietDonHang>(entity =>
        {
            entity.HasKey(e => e.MaChiTiet).HasName("PK__ChiTietD__CDF0A114732DFC1A");

            entity.ToTable("ChiTietDonHang");

            entity.Property(e => e.GiaNhap).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.GiaMua).HasColumnType("decimal(18, 2)");

            entity.HasOne(d => d.MaDonHangNavigation).WithMany(p => p.ChiTietDonHangs)
                .HasForeignKey(d => d.MaDonHang)
                .HasConstraintName("FK__ChiTietDo__MaDon__628FA481");

            entity.HasOne(d => d.MaSachNavigation).WithMany(p => p.ChiTietDonHangs)
                .HasForeignKey(d => d.MaSach)
                .HasConstraintName("FK__ChiTietDo__MaSac__6383C8BA");
        });

        modelBuilder.Entity<DangKyNhanTin>(entity =>
        {
            entity.HasKey(e => e.MaDangKy).HasName("PK__DangKyNh__BA90F02D6599EE5D");

            entity.ToTable("DangKyNhanTin");

            entity.HasIndex(e => e.Email, "UQ__DangKyNh__A9D10534E3C65F50").IsUnique();

            entity.Property(e => e.Email)
                .HasMaxLength(150)
                .IsUnicode(false);
            entity.Property(e => e.NgayDangKy)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
        });

        modelBuilder.Entity<DonHang>(entity =>
        {
            entity.HasKey(e => e.MaDonHang).HasName("PK__DonHang__129584AD766B4F2D");

            entity.ToTable("DonHang");

            entity.Property(e => e.DiaChiGiaoHang).HasMaxLength(255);
            entity.Property(e => e.LoaiDonHang)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.NgayDatHang)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
            entity.Property(e => e.PhuongThucThanhToan)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.TongTien).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.TrangThaiDonHang)
                .HasMaxLength(50)
                .IsUnicode(false);

            entity.HasOne(d => d.MaNguoiDungNavigation).WithMany(p => p.DonHangMaNguoiDungNavigations)
                .HasForeignKey(d => d.MaNguoiDung)
                .HasConstraintName("FK__DonHang__MaNguoi__5DCAEF64");

            entity.HasOne(d => d.MaNhanVienNavigation).WithMany(p => p.DonHangMaNhanVienNavigations)
                .HasForeignKey(d => d.MaNhanVien)
                .HasConstraintName("FK__DonHang__MaNhanV__5EBF139D");
        });

        modelBuilder.Entity<LichSuXemSach>(entity =>
        {
            entity.HasKey(e => e.MaXem);

            entity.ToTable("LichSuXemSach");

            entity.Property(e => e.NgayXem)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.MaNguoiDungNavigation).WithMany()
                .HasForeignKey(d => d.MaNguoiDung)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_LichSuXemSach_NguoiDung");

            entity.HasOne(d => d.MaSachNavigation).WithMany()
                .HasForeignKey(d => d.MaSach)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_LichSuXemSach_Sach");
        });

        modelBuilder.Entity<LichSuTuVanAI>(entity =>
        {
            entity.HasKey(e => e.MaTuVan);

            entity.ToTable("LichSuTuVanAI");

            entity.Property(e => e.CauHoi).HasMaxLength(1000);

            entity.Property(e => e.NgayTao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.MaNguoiDungNavigation).WithMany()
                .HasForeignKey(d => d.MaNguoiDung)
                .HasConstraintName("FK_LichSuTuVanAI_NguoiDung");
        });

        modelBuilder.Entity<HangThanhVien>(entity =>
        {
            entity.ToTable("HangThanhVien");
            entity.HasKey(e => e.MaHang);
            entity.Property(e => e.MaHang).HasMaxLength(50);
            entity.Property(e => e.TenHang).HasMaxLength(100);
            entity.Property(e => e.SoTienMoc).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.PhanTramGiamHoaDon)
                .HasColumnType("decimal(5, 2)")
                .HasDefaultValue(0m);
        });

        modelBuilder.Entity<KhuyenMai>(entity =>
        {
            entity.HasKey(e => e.MaKhuyenMai).HasName("PK__KhuyenMa__6F56B3BDE4B69759");

            entity.ToTable("KhuyenMai");

            entity.Property(e => e.LoaiKhuyenMai).HasMaxLength(50);
            entity.Property(e => e.HangApDung).HasMaxLength(20);
            entity.Property(e => e.DangHoatDong);
            entity.Property(e => e.NgayBatDau).HasColumnType("datetime");
            entity.Property(e => e.NgayKetThuc).HasColumnType("datetime");
            entity.Property(e => e.NoiDung).HasColumnType("ntext");
            entity.Property(e => e.PhanTramGiam).HasColumnType("decimal(5, 2)");
            entity.Property(e => e.TieuDe).HasMaxLength(255);
        });

        modelBuilder.Entity<LichSuTuongTac>(entity =>
        {
            entity.HasKey(e => e.MaTuongTac).HasName("PK__LichSuTu__E947A5AC42B8D33E");

            entity.ToTable("LichSuTuongTac");

            entity.Property(e => e.BinhLuan).HasMaxLength(1000);
            entity.Property(e => e.LoaiTuongTac)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.ThoiGian)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.MaNguoiDungNavigation).WithMany(p => p.LichSuTuongTacs)
                .HasForeignKey(d => d.MaNguoiDung)
                .HasConstraintName("FK__LichSuTuo__MaNgu__5812160E");

            entity.HasOne(d => d.MaSachNavigation).WithMany(p => p.LichSuTuongTacs)
                .HasForeignKey(d => d.MaSach)
                .HasConstraintName("FK__LichSuTuo__MaSac__59063A47");
        });

        modelBuilder.Entity<ThongBao>(entity =>
        {
            entity.ToTable("ThongBao");

            entity.Property(e => e.HangApDung).HasMaxLength(20);
        });

        modelBuilder.Entity<NguoiDung>(entity =>
        {
            entity.HasKey(e => e.MaNguoiDung).HasName("PK__NguoiDun__C539D7625BC469A5");

            entity.ToTable("NguoiDung");

            entity.HasIndex(e => e.Email, "UQ__NguoiDun__A9D10534903130EC").IsUnique();

            entity.Property(e => e.DiaChi).HasMaxLength(255);
            entity.Property(e => e.Email)
                .HasMaxLength(150)
                .IsUnicode(false);
            entity.Property(e => e.HangThanhVien).HasMaxLength(20);
            entity.Property(e => e.HoTen).HasMaxLength(150);
            entity.Property(e => e.MatKhauHash)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.NgayTao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
            entity.Property(e => e.SoDienThoai)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.VaiTro)
                .HasMaxLength(20)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Sach>(entity =>
        {
            entity.HasKey(e => e.MaSach).HasName("PK__Sach__B235742DA1CA1CA4");

            entity.ToTable("Sach");

            entity.Property(e => e.AnhBia)
                .HasMaxLength(500)
                .IsUnicode(false);
            entity.Property(e => e.GiaNhap).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.GiaBan).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.GiaKhuyenMai).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.MoTa).HasColumnType("ntext");
            entity.Property(e => e.NgayTao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
            entity.Property(e => e.TieuDe).HasMaxLength(255);
            entity.Property(e => e.DangHienThi).HasDefaultValue(true);
        });

        modelBuilder.Entity<TacGium>(entity =>
        {
            entity.HasKey(e => e.MaTacGia).HasName("PK__TacGia__F24E67569EC67B66");

            entity.Property(e => e.TenTacGia).HasMaxLength(150);
            entity.Property(e => e.TieuSu).HasColumnType("ntext");
        });

        modelBuilder.Entity<TheLoai>(entity =>
        {
            entity.HasKey(e => e.MaTheLoai).HasName("PK__TheLoai__D73FF34A18C29DC6");

            entity.ToTable("TheLoai");

            entity.Property(e => e.MoTa).HasMaxLength(500);
            entity.Property(e => e.TenTheLoai).HasMaxLength(100);
        });

        modelBuilder.Entity<GioHang>(entity =>
        {
            entity.HasKey(e => e.MaGioHang).HasName("PK__GioHang__12345678");

            entity.ToTable("GioHang");

            entity.Property(e => e.NgayThem)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.MaNguoiDungNavigation).WithMany()
                .HasForeignKey(d => d.MaNguoiDung)
                .HasConstraintName("FK__GioHang__MaNguoiDung");

            entity.HasOne(d => d.MaSachNavigation).WithMany()
                .HasForeignKey(d => d.MaSach)
                .HasConstraintName("FK__GioHang__MaSach");
        });

        modelBuilder.Entity<Sach>()
            .HasMany(s => s.TheLoais)
            .WithMany(t => t.Saches)
            .UsingEntity<Dictionary<string, object>>(
                "Sach_TheLoai",
                j => j.HasOne<TheLoai>().WithMany().HasForeignKey("MaTheLoai"),
                j => j.HasOne<Sach>().WithMany().HasForeignKey("MaSach")
            );

        modelBuilder.Entity<Sach>()
            .HasMany(s => s.TacGias)
            .WithMany(t => t.Saches)
            .UsingEntity<Dictionary<string, object>>(
                "Sach_TacGia",
                j => j.HasOne<TacGium>().WithMany().HasForeignKey("MaTacGia"),
                j => j.HasOne<Sach>().WithMany().HasForeignKey("MaSach")
            );

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}