using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using bansach.Models;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace bansach.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AIController : ControllerBase
    {
        private readonly BanSachDbContext _context;
        private readonly IConfiguration _configuration;
        private static readonly HttpClient SharedHttpClient = new HttpClient
        {
            Timeout = TimeSpan.FromSeconds(25)
        };

        public AIController(BanSachDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public class AIChatRequest
        {
            public int MaNguoiDung { get; set; }
            public string CauHoi { get; set; } = string.Empty;
        }

        private sealed class BookCandidate
        {
            public int MaSach { get; set; }
            public string TieuDe { get; set; } = string.Empty;
            public string TheLoai { get; set; } = "Khác";
            public string TacGia { get; set; } = "Chưa rõ";
            public decimal GiaBan { get; set; }
            public decimal? GiaKhuyenMai { get; set; }
            public decimal GiaHieuLuc { get; set; }
            public int SoLuongTon { get; set; }
            public int TongDaBanToanShop { get; set; }
            public int TongLuotXemToanShop { get; set; }
            public double DiemSaoTrungBinh { get; set; }
            public int TongLuotDanhGia { get; set; }
            public bool KhachDaMua { get; set; }
            public string MoTa { get; set; } = string.Empty;
            public double DiemPhuHop { get; set; }
        }

        [HttpPost("tu-van-sach")]
        public async Task<IActionResult> TuVanSach([FromBody] AIChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request?.CauHoi))
            {
                return BadRequest(new { cauTraLoi = "Vui lòng nhập nội dung câu hỏi cho trợ lý AI." });
            }

            var apiKey = _configuration["Groq:ApiKey"];
            if (string.IsNullOrWhiteSpace(apiKey))
            {
                return StatusCode(500, new { cauTraLoi = "Chưa cấu hình Groq:ApiKey trong appsettings.json." });
            }

            var modelName = _configuration["Groq:Model"];
            if (string.IsNullOrWhiteSpace(modelName))
            {
                modelName = "llama-3.3-70b-versatile";
            }

            try
            {
                string cauHoi = request.CauHoi.Trim();
                decimal? maxBudget = ExtractMaxBudgetVnd(cauHoi);
                var queryTokens = TokenizeVietnamese(cauHoi);

                var daMuaIds = new HashSet<int>();
                var daXemIds = new HashSet<int>();
                var daDanhGiaCaoIds = new HashSet<int>();
                var preferredGenres = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                var lichSuMuaTitles = new List<string>();
                var lichSuXemTitles = new List<string>();
                var lichSuDanhGiaText = new List<string>();

                if (request.MaNguoiDung > 0)
                {
                    var muaRows = await _context.ChiTietDonHangs
                        .Include(ct => ct.MaDonHangNavigation)
                        .Include(ct => ct.MaSachNavigation)
                            .ThenInclude(s => s!.TheLoais)
                        .Where(ct =>
                            ct.MaDonHangNavigation != null &&
                            ct.MaDonHangNavigation.MaNguoiDung == request.MaNguoiDung &&
                            ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh" &&
                            ct.MaSachNavigation != null)
                        .Select(ct => new
                        {
                            MaSachId = (int?)ct.MaSach,
                            TieuDe = ct.MaSachNavigation!.TieuDe,
                            TheLoais = ct.MaSachNavigation.TheLoais.Select(tl => tl.TenTheLoai).ToList()
                        })
                        .ToListAsync();

                    foreach (var row in muaRows)
                    {
                        if (row.MaSachId.HasValue)
                        {
                            daMuaIds.Add(row.MaSachId.Value);
                        }
                        if (!string.IsNullOrWhiteSpace(row.TieuDe) && !lichSuMuaTitles.Contains(row.TieuDe))
                        {
                            lichSuMuaTitles.Add(row.TieuDe);
                        }
                        foreach (var tl in row.TheLoais) preferredGenres.Add(tl);
                    }

                    var xemRows = await _context.LichSuXemSaches
                        .Include(ls => ls.MaSachNavigation)
                            .ThenInclude(s => s!.TheLoais)
                        .Where(ls => ls.MaNguoiDung == request.MaNguoiDung && ls.MaSachNavigation != null)
                        .OrderByDescending(ls => ls.NgayXem)
                        .Take(20)
                        .Select(ls => new
                        {
                            MaSachId = (int?)ls.MaSach,
                            TieuDe = ls.MaSachNavigation!.TieuDe,
                            TheLoais = ls.MaSachNavigation.TheLoais.Select(tl => tl.TenTheLoai).ToList()
                        })
                        .ToListAsync();

                    foreach (var row in xemRows)
                    {
                        if (row.MaSachId.HasValue)
                        {
                            daXemIds.Add(row.MaSachId.Value);
                        }
                        if (!string.IsNullOrWhiteSpace(row.TieuDe) && !lichSuXemTitles.Contains(row.TieuDe))
                        {
                            lichSuXemTitles.Add(row.TieuDe);
                        }
                        foreach (var tl in row.TheLoais) preferredGenres.Add(tl);
                    }

                    var danhGiaRows = await _context.DanhGiaSaches
                        .Include(dg => dg.MaSachNavigation)
                        .Where(dg => dg.MaNguoiDung == request.MaNguoiDung && dg.MaSachNavigation != null)
                        .OrderByDescending(dg => dg.MaDanhGia)
                        .Take(15)
                        .Select(dg => new
                        {
                            MaSachId = (int?)dg.MaSach,
                            TieuDe = dg.MaSachNavigation!.TieuDe,
                            dg.SoSao,
                            dg.NoiDungBinhLuan
                        })
                        .ToListAsync();

                    foreach (var dg in danhGiaRows)
                    {
                        if (dg.MaSachId.HasValue && dg.SoSao >= 4)
                        {
                            daDanhGiaCaoIds.Add(dg.MaSachId.Value);
                        }
                        var shortComment = string.IsNullOrWhiteSpace(dg.NoiDungBinhLuan)
                            ? ""
                            : $" - \"{Truncate(dg.NoiDungBinhLuan, 60)}\"";
                        lichSuDanhGiaText.Add($"{dg.TieuDe} ({dg.SoSao}/5 sao{shortComment})");
                    }
                }

                var globalSoldDict = await _context.ChiTietDonHangs
                    .Where(ct => ct.MaSach != null && ct.MaDonHangNavigation != null && ct.MaDonHangNavigation.TrangThaiDonHang == "HoanThanh")
                    .GroupBy(ct => ct.MaSach!.Value)
                    .Select(g => new { MaSach = g.Key, TongBan = g.Sum(x => x.SoLuong) })
                    .ToDictionaryAsync(x => x.MaSach, x => x.TongBan);

                var globalViewDict = await _context.LichSuXemSaches
                    .GroupBy(ls => ls.MaSach)
                    .Select(g => new { MaSach = g.Key, TongXem = g.Count() })
                    .ToDictionaryAsync(x => x.MaSach, x => x.TongXem);

                var globalRatingDict = await _context.DanhGiaSaches
                    .GroupBy(dg => dg.MaSach)
                    .Select(g => new
                    {
                        MaSach = g.Key,
                        AvgSao = g.Average(x => (double)x.SoSao),
                        SoLuot = g.Count()
                    })
                    .ToDictionaryAsync(x => x.MaSach, x => new { x.AvgSao, x.SoLuot });

                var rawBooks = await _context.Saches
                    .Where(s => s.DangHienThi)
                    .Include(s => s.TheLoais)
                    .Include(s => s.TacGias)
                    .ToListAsync();

                var candidates = new List<BookCandidate>();

                foreach (var s in rawBooks)
                {
                    decimal giaHieuLuc = (s.GiaKhuyenMai.HasValue && s.GiaKhuyenMai.Value > 0 && s.GiaKhuyenMai.Value < s.GiaBan)
                        ? s.GiaKhuyenMai.Value
                        : s.GiaBan;

                    if (maxBudget.HasValue && giaHieuLuc > maxBudget.Value)
                    {
                        continue;
                    }

                    string theLoaiStr = s.TheLoais.Any()
                        ? string.Join(", ", s.TheLoais.Select(tl => tl.TenTheLoai))
                        : "Khác";
                    string tacGiaStr = s.TacGias.Any()
                        ? string.Join(", ", s.TacGias.Select(tg => tg.TenTacGia))
                        : "Chưa rõ";
                    string moTaStr = string.IsNullOrWhiteSpace(s.MoTa)
                        ? "Sách hay chọn lọc"
                        : Truncate(s.MoTa, 180);

                    int tongBan = globalSoldDict.TryGetValue(s.MaSach, out var soldVal) ? soldVal : 0;
                    int tongXem = globalViewDict.TryGetValue(s.MaSach, out var viewVal) ? viewVal : 0;
                    double avgSao = globalRatingDict.TryGetValue(s.MaSach, out var rateVal) ? Math.Round(rateVal.AvgSao, 1) : 0.0;
                    int luotDanhGia = globalRatingDict.TryGetValue(s.MaSach, out var rateVal2) ? rateVal2.SoLuot : 0;

                    string docText = $"{s.TieuDe} {theLoaiStr} {tacGiaStr} {moTaStr}";
                    var docTokens = TokenizeVietnamese(docText);

                    double similarity = ComputeCosineSimilarity(queryTokens, docTokens);
                    double score = similarity * 12.0;

                    if (s.TheLoais.Any(tl => preferredGenres.Contains(tl.TenTheLoai)))
                    {
                        score += 2.0;
                    }
                    if (daXemIds.Contains(s.MaSach) && !daMuaIds.Contains(s.MaSach))
                    {
                        score += 1.5;
                    }
                    if (daDanhGiaCaoIds.Contains(s.MaSach))
                    {
                        score += 1.0;
                    }
                    if (avgSao >= 4.0 && luotDanhGia > 0)
                    {
                        score += 1.5;
                    }
                    if (tongBan > 0)
                    {
                        score += Math.Min(tongBan * 0.2, 2.0);
                    }
                    if (tongXem > 0)
                    {
                        score += Math.Min(tongXem * 0.05, 1.0);
                    }
                    if (giaHieuLuc < s.GiaBan)
                    {
                        score += 0.5;
                    }
                    if (s.SoLuongTon <= 0)
                    {
                        score -= 5.0;
                    }

                    candidates.Add(new BookCandidate
                    {
                        MaSach = s.MaSach,
                        TieuDe = s.TieuDe,
                        TheLoai = theLoaiStr,
                        TacGia = tacGiaStr,
                        GiaBan = s.GiaBan,
                        GiaKhuyenMai = s.GiaKhuyenMai,
                        GiaHieuLuc = giaHieuLuc,
                        SoLuongTon = s.SoLuongTon,
                        TongDaBanToanShop = tongBan,
                        TongLuotXemToanShop = tongXem,
                        DiemSaoTrungBinh = avgSao,
                        TongLuotDanhGia = luotDanhGia,
                        KhachDaMua = daMuaIds.Contains(s.MaSach),
                        MoTa = moTaStr,
                        DiemPhuHop = Math.Round(score, 3)
                    });
                }

                var topBooks = candidates
                    .OrderByDescending(c => c.DiemPhuHop)
                    .ThenByDescending(c => c.DiemSaoTrungBinh)
                    .ThenByDescending(c => c.TongDaBanToanShop)
                    .Take(6)
                    .ToList();

                string khoUngVienJson = JsonSerializer.Serialize(topBooks);
                string daMuaStr = lichSuMuaTitles.Count > 0 ? string.Join(", ", lichSuMuaTitles.Take(10)) : "Chưa có";
                string daXemStr = lichSuXemTitles.Count > 0 ? string.Join(", ", lichSuXemTitles.Take(10)) : "Chưa có";
                string daDanhGiaStr = lichSuDanhGiaText.Count > 0 ? string.Join(" | ", lichSuDanhGiaText.Take(10)) : "Chưa có";
                string budgetStr = maxBudget.HasValue ? $"{maxBudget.Value:N0} VNĐ" : "Không giới hạn cụ thể";

                string systemPrompt =
                    "Bạn là AI Agent tư vấn sách của nhà sách. " +
                    "Chép NGUYÊN VĂN 100% chính tả và dấu thanh của tên sách (TieuDe) và giá từ danh sách [Sách ứng viên], tuyệt đối không tự đổi dấu hay bịa sách/giá ngoài danh sách. " +
                    "Trong mỗi sách ứng viên có cả số liệu toàn cửa hàng (TongDaBanToanShop, TongLuotXemToanShop, DiemSaoTrungBinh, TongLuotDanhGia, MoTa) lẫn trạng thái riêng của khách (KhachDaMua). " +
                    "Luôn chọn ra 2-3 cuốn phù hợp nhất từ [Sách ứng viên] để gợi ý; nếu cuốn đó có KhachDaMua = true thì ghi rõ khách đã mua nhưng vẫn hợp sở thích, không tự từ chối khi danh sách vẫn có sách liên quan. " +
                    "QUY TẮC ĐỊNH DẠNG BẮT BUỘC: Tuyệt đối KHÔNG dùng bảng Markdown (không dùng ký tự '|'), KHÔNG dùng dấu '**', KHÔNG dùng ký tự '>' hoặc '#'. " +
                    "Với mỗi cuốn sách gợi ý, trình bày gọn theo từng dòng riêng biệt đúng mẫu sau (cách nhau 1 dòng trống giữa các cuốn):\n" +
                    "Tên sách: <TieuDe>\n" +
                    "Giá áp dụng: <giá hiệu lực, ghi rõ nếu đang giảm giá>\n" +
                    "Trạng thái: <Đã mua hoặc Chưa mua>\n" +
                    "Lý do gợi ý: <1-2 câu ngắn gọn>";

                string userPrompt =
                    $"Hành vi riêng của khách đang hỏi:\n" +
                    $"- Đã xem: {daXemStr}\n" +
                    $"- Đã mua hoàn thành: {daMuaStr}\n" +
                    $"- Đã đánh giá: {daDanhGiaStr}\n" +
                    $"- Ngân sách ước lượng: {budgetStr}\n\n" +
                    $"Sách ứng viên (kèm thống kê toàn shop và mô tả): {khoUngVienJson}\n\n" +
                    $"Câu hỏi: {cauHoi}";

                var groqBody = new
                {
                    model = modelName,
                    temperature = 0.1,
                    messages = new[]
                    {
                        new { role = "system", content = systemPrompt },
                        new { role = "user", content = userPrompt }
                    }
                };

                string url = "https://api.groq.com/openai/v1/chat/completions";

                using var reqMsg = new HttpRequestMessage(HttpMethod.Post, url);
                reqMsg.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
                reqMsg.Content = new StringContent(JsonSerializer.Serialize(groqBody), Encoding.UTF8, "application/json");

                var response = await SharedHttpClient.SendAsync(reqMsg);
                string errorContent = response.IsSuccessStatusCode ? "" : await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    int statusCode = (int)response.StatusCode;
                    if (statusCode == 503 || statusCode == 429)
                    {
                        return StatusCode(statusCode, new
                        {
                            cauTraLoi = "Groq hiện đang quá tải hoặc chạm giới hạn tạm thời, bạn chờ vài giây rồi thử gửi lại nhé."
                        });
                    }

                    return StatusCode(statusCode, new
                    {
                        cauTraLoi = $"Lỗi từ Groq ({modelName}): {errorContent}"
                    });
                }

                var responseString = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(responseString);
                var root = doc.RootElement;

                string aiReply = "Không nhận được phản hồi từ AI.";
                if (root.TryGetProperty("choices", out var choices) && choices.GetArrayLength() > 0)
                {
                    var firstChoice = choices[0];
                    if (firstChoice.TryGetProperty("message", out var msgObj) &&
                        msgObj.TryGetProperty("content", out var contentProp))
                    {
                        aiReply = contentProp.GetString() ?? aiReply;
                    }
                }

                aiReply = NormalizeBookTitlesInReply(aiReply, topBooks);

                int? validUserId = request.MaNguoiDung > 0 &&
                    await _context.NguoiDungs.AnyAsync(u => u.MaNguoiDung == request.MaNguoiDung)
                        ? request.MaNguoiDung
                        : null;

                _context.LichSuTuVanAIs.Add(new LichSuTuVanAI
                {
                    MaNguoiDung = validUserId,
                    CauHoi = cauHoi,
                    CauTraLoi = aiReply,
                    NgayTao = DateTime.Now
                });
                await _context.SaveChangesAsync();

                return Ok(new { cauTraLoi = aiReply });
            }
            catch (TaskCanceledException)
            {
                return StatusCode(504, new { cauTraLoi = "Yêu cầu tới Groq quá thời gian chờ, bạn thử gửi lại nhé." });
            }
            catch (HttpRequestException ex)
            {
                return StatusCode(502, new { cauTraLoi = $"Lỗi kết nối tới Groq API: {ex.Message}" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { cauTraLoi = $"Lỗi hệ thống C#: {ex.Message}" });
            }
        }

        private static string NormalizeBookTitlesInReply(string reply, List<BookCandidate> books)
        {
            if (string.IsNullOrWhiteSpace(reply) || books.Count == 0) return reply;

            var knownFixes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                { "Đọc Nhân Tâm", "Đắc Nhân Tâm" },
                { "Đầu Nhân Tâm", "Đắc Nhân Tâm" },
                { "Đỏ rẻ mon", "Đô rê mon" },
                { "Đô rê môn", "Đô rê mon" },
                { "Thám tội lén danh Cô-nan", "Thám tử lừng danh Conan" },
                { "Thám tử lừng danh Cô-nan", "Thám tử lừng danh Conan" }
            };

            foreach (var kv in knownFixes)
            {
                reply = Regex.Replace(reply, Regex.Escape(kv.Key), kv.Value, RegexOptions.IgnoreCase);
            }

            var lines = reply.Split('\n');
            for (int i = 0; i < lines.Length; i++)
            {
                string line = lines[i].Trim();
                if (line.StartsWith("Tên sách:", StringComparison.OrdinalIgnoreCase) || line.StartsWith("📚") || line.StartsWith("- ") || line.StartsWith("• "))
                {
                    foreach (var b in books)
                    {
                        if (line.Contains(b.TieuDe, StringComparison.OrdinalIgnoreCase)) break;

                        var titleWords = b.TieuDe.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                        int matchCount = titleWords.Count(w => w.Length >= 2 && line.Contains(w, StringComparison.OrdinalIgnoreCase));
                        if (titleWords.Length >= 3 && matchCount >= titleWords.Length - 1)
                        {
                            if (line.StartsWith("Tên sách:", StringComparison.OrdinalIgnoreCase))
                                lines[i] = $"Tên sách: {b.TieuDe}";
                            else if (line.StartsWith("📚"))
                                lines[i] = $"Tên sách: {b.TieuDe}";
                            break;
                        }
                    }
                }
            }

            return string.Join('\n', lines);
        }

        private static string Truncate(string input, int maxLength)
        {
            if (string.IsNullOrWhiteSpace(input) || input.Length <= maxLength) return input;
            return input.Substring(0, maxLength) + "...";
        }

        private static decimal? ExtractMaxBudgetVnd(string text)
        {
            var matchK = Regex.Match(text.ToLowerInvariant(), @"(\d+(?:[.,]\d+)?)\s*(k|nghìn|nghin)");
            if (matchK.Success && decimal.TryParse(matchK.Groups[1].Value.Replace(',', '.'), out var valK))
            {
                return valK * 1000m;
            }

            var matchTr = Regex.Match(text.ToLowerInvariant(), @"(\d+(?:[.,]\d+)?)\s*(tr|triệu|trieu)");
            if (matchTr.Success && decimal.TryParse(matchTr.Groups[1].Value.Replace(',', '.'), out var valTr))
            {
                return valTr * 1_000_000m;
            }

            return null;
        }

        private static Dictionary<string, int> TokenizeVietnamese(string input)
        {
            var freq = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            if (string.IsNullOrWhiteSpace(input)) return freq;

            var stopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "tôi", "mình", "bạn", "cho", "hỏi", "gợi", "ý", "tư", "vấn", "sách", "cuốn",
                "nào", "gì", "của", "và", "hay", "hoặc", "với", "về", "để", "thì", "là", "có",
                "những", "một", "các", "đã", "đang", "sẽ", "muốn", "cần", "nên", "đọc", "mua", "xem",
                "sở", "thích", "lịch", "sử", "thêm", "phù", "hợp"
            };

            var words = Regex.Split(input.ToLowerInvariant(), @"[^\p{L}\p{N}]+");
            foreach (var w in words)
            {
                if (w.Length < 2 || stopWords.Contains(w)) continue;
                freq[w] = freq.TryGetValue(w, out var count) ? count + 1 : 1;
            }
            return freq;
        }

        private static double ComputeCosineSimilarity(Dictionary<string, int> a, Dictionary<string, int> b)
        {
            if (a.Count == 0 || b.Count == 0) return 0.0;

            double dot = 0.0;
            foreach (var kv in a)
            {
                if (b.TryGetValue(kv.Key, out var bVal))
                {
                    dot += kv.Value * bVal;
                }
            }

            double normA = Math.Sqrt(a.Values.Sum(v => (double)v * v));
            double normB = Math.Sqrt(b.Values.Sum(v => (double)v * v));
            if (normA == 0 || normB == 0) return 0.0;

            return dot / (normA * normB);
        }
    }
}