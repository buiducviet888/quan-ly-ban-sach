using Microsoft.EntityFrameworkCore;
using bansach.Models;
using System.Text.Json.Serialization; // 👈 Nhớ thêm namespace này ở đầu file

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // ⚡ Bỏ qua lỗi vòng lặp tham chiếu khi gọi .Include() ở các Controller
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

// Đăng ký cấu hình CORS cho phép React (Vite) gọi API từ cả hai định dạng địa chỉ
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// Đăng ký kết nối cơ sở dữ liệu
builder.Services.AddDbContext<BanSachDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Dùng OpenAPI chính chủ của .NET 9
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Bật CORS middleware (phải đặt trước MapControllers và UseAuthorization)
app.UseCors("AllowReactApp");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();