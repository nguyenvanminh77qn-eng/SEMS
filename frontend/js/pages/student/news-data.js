/* Dữ liệu tin tức của cổng sinh viên (chưa có backend).
   - Bài mẫu nằm ngay trong file này.
   - Bài do quản trị viên đăng (trang admin/news.html, lưu ở localStorage "sems-news-v2") cũng được gộp vào,
     nên bài mới đăng bên admin sẽ hiện ở đây. Khi có API, chỉ cần thay hàm all(). */
window.QNNews = (function () {
  const Q = window.QN;

  const CATS = ["Học vụ", "Sự kiện", "Điểm rèn luyện", "Học bổng", "Tin nhà trường"];
  const CAT_CLASS = { "Học vụ": "c-hoc-vu", "Sự kiện": "c-su-kien", "Điểm rèn luyện": "c-drl", "Học bổng": "c-hoc-bong", "Tin nhà trường": "c-nha-truong" };

  const SAMPLE = [
    { id: "n1", cat: "Học vụ", date: "2026-10-21", unit: "Phòng Đào tạo", title: "Lịch thi kết thúc học phần học kỳ I năm học 2026–2027",
      sum: "Phòng Đào tạo thông báo kế hoạch thi kết thúc học phần, thời gian đăng ký thi lại và các lưu ý khi vào phòng thi.",
      body: "<p>Phòng Đào tạo thông báo kế hoạch thi kết thúc học phần học kỳ I năm học 2026–2027 dành cho sinh viên các khóa.</p><h2>Thời gian</h2><ul><li>Tuần ôn tập: từ 05/12/2026 đến 11/12/2026.</li><li>Tuần thi: từ 14/12/2026 đến 25/12/2026.</li><li>Công bố lịch thi chi tiết trên cổng thông tin trước ngày thi 10 ngày.</li></ul><h2>Lưu ý khi dự thi</h2><ul><li>Mang theo thẻ sinh viên hoặc giấy tờ tùy thân có ảnh.</li><li>Có mặt trước giờ thi 15 phút, không mang tài liệu khi không được phép.</li><li>Sinh viên vắng thi không lý do sẽ nhận điểm 0 cho lần thi đó.</li></ul>" },
    { id: "n2", cat: "Học bổng", date: "2026-10-19", unit: "Phòng Công tác sinh viên", title: "Mở đăng ký xét học bổng khuyến khích học tập học kỳ I",
      sum: "Sinh viên đạt kết quả học tập và rèn luyện loại giỏi trở lên nộp hồ sơ xét học bổng trước ngày 05/11/2026.",
      body: "<p>Nhà trường mở đăng ký xét học bổng khuyến khích học tập học kỳ I năm học 2026–2027.</p><h2>Điều kiện</h2><ul><li>Điểm trung bình học kỳ từ 3.2 trở lên (thang điểm 4).</li><li>Điểm rèn luyện từ 80 trở lên, không bị kỷ luật.</li><li>Đăng ký đủ số tín chỉ tối thiểu theo quy định.</li></ul><h2>Hồ sơ</h2><p>Sinh viên nộp đơn đề nghị xét học bổng tại văn phòng khoa trước ngày <b>05/11/2026</b>.</p>" },
    { id: "n3", cat: "Điểm rèn luyện", date: "2026-10-17", unit: "Phòng Công tác sinh viên", title: "Hướng dẫn tích lũy điểm rèn luyện qua các sự kiện của trường",
      sum: "Cách đăng ký sự kiện, điểm danh bằng mã QR và gửi ảnh minh chứng để được cộng điểm rèn luyện.",
      body: "<p>Sinh viên được cộng điểm rèn luyện khi tham gia các sự kiện có ghi chú <b>Có điểm rèn luyện</b>.</p><h2>Quy trình</h2><ul><li>Đăng ký sự kiện trên cổng thông tin trước hạn đăng ký.</li><li>Đến đúng giờ, quét mã QR do ban tổ chức hiển thị.</li><li>Gửi ảnh có mặt tại sự kiện để hoàn tất điểm danh.</li></ul><p>Đăng ký nhưng vắng mặt không lý do sẽ không được cộng điểm.</p>" },
    { id: "n4", cat: "Sự kiện", date: "2026-10-15", unit: "Đoàn Thanh niên", title: "Giao lưu các câu lạc bộ: cơ hội kết nối dành cho tân sinh viên",
      sum: "Hơn 20 câu lạc bộ học thuật, văn hóa, thể thao và tình nguyện sẽ giới thiệu hoạt động tại Khu A8.07 vào tối 22/10.",
      body: "<p>Chương trình <b>Giao lưu các câu lạc bộ</b> diễn ra lúc 18:00 ngày 22/10/2026 tại Khu A8.07.</p><p>Sinh viên có thể gặp gỡ các câu lạc bộ, trải nghiệm hoạt động thực tế và đăng ký tham gia ngay tại chương trình.</p><h2>Cách đăng ký</h2><ul><li>Vào mục Sự kiện, chọn <i>Giao lưu các câu lạc bộ</i>.</li><li>Nhấn Đăng ký tham gia và xác nhận thông tin.</li></ul>" },
    { id: "n5", cat: "Học vụ", date: "2026-10-12", unit: "Phòng Đào tạo", title: "Thông báo về việc đăng ký học phần bổ sung",
      sum: "Sinh viên được đăng ký bổ sung học phần trong tuần đầu của học kỳ theo hướng dẫn của Phòng Đào tạo.",
      body: "<p>Sinh viên có nhu cầu đăng ký bổ sung hoặc hủy học phần thực hiện trực tuyến trong tuần đầu của học kỳ.</p><ul><li>Không được đăng ký vượt quá số tín chỉ tối đa cho phép.</li><li>Học phần đã hủy sau thời hạn sẽ không được hoàn học phí.</li></ul>" },
    { id: "n6", cat: "Tin nhà trường", date: "2026-10-09", unit: "Ban Truyền thông", title: "Đại học Quy Nhơn khai trương không gian học tập mở cho sinh viên",
      sum: "Không gian học tập mở với hơn 200 chỗ ngồi, wifi tốc độ cao và khu thảo luận nhóm mở cửa từ 7:00 đến 21:00.",
      body: "<p>Nhà trường vừa đưa vào sử dụng không gian học tập mở dành cho sinh viên tại tầng 1 thư viện.</p><ul><li>Hơn 200 chỗ ngồi, có ổ cắm điện và wifi.</li><li>Khu thảo luận nhóm cần đặt chỗ trước tại quầy thư viện.</li><li>Mở cửa từ 7:00 đến 21:00 các ngày trong tuần.</li></ul>" },
    { id: "n7", cat: "Học bổng", date: "2026-10-05", unit: "Quỹ học bổng Quy Nhơn", title: "Học bổng doanh nghiệp dành cho sinh viên ngành Công nghệ thông tin",
      sum: "Quỹ học bổng trao 10 suất học bổng, mỗi suất 10 triệu đồng cho sinh viên năm hai và năm ba có thành tích nổi bật.",
      body: "<p>Chương trình trao <b>10 suất học bổng</b> trị giá 10 triệu đồng mỗi suất.</p><h2>Đối tượng</h2><p>Sinh viên năm hai, năm ba ngành Công nghệ thông tin có điểm trung bình tích lũy từ 3.0 trở lên và tham gia ít nhất một hoạt động học thuật.</p>" },
    { id: "n8", cat: "Sự kiện", date: "2026-09-30", unit: "Khoa Kinh tế", title: "Hội thảo kỹ năng nghề nghiệp dành cho sinh viên năm cuối",
      sum: "Chuyên gia doanh nghiệp chia sẻ kỹ năng viết CV, phỏng vấn và định hướng nghề nghiệp sau tốt nghiệp.",
      body: "<p>Hội thảo diễn ra ngày 28/10/2026 tại Phòng A8.07, số lượng có hạn.</p><p>Sinh viên đăng ký trên cổng thông tin để giữ chỗ và nhận điểm rèn luyện khi điểm danh đầy đủ.</p>" },
    { id: "n9", cat: "Điểm rèn luyện", date: "2026-09-24", unit: "Phòng Công tác sinh viên", title: "Thời hạn phản hồi điểm rèn luyện học kỳ II năm học 2025–2026",
      sum: "Sinh viên có thắc mắc về điểm rèn luyện gửi phản hồi trực tuyến trước ngày 30/09/2026.",
      body: "<p>Sinh viên xem điểm rèn luyện trên cổng thông tin và gửi phản hồi nếu có sai sót trong thời hạn quy định.</p>" },
  ];

  // Ảnh bìa cho các bài mẫu (images/news/<id>.svg); thiếu ảnh thì tự về nền gradient theo chuyên mục
  SAMPLE.forEach((n) => { if (!n.image) n.image = "../../images/news/" + n.id + ".svg"; });

  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (ts) => { const d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const strip = (s) => String(s || "").replace(/\s+/g, " ").trim();

  // Bài do quản trị viên đăng (nếu có)
 
  // Tin tức do Admin đăng: lấy từ Backend
  let backendNews = [];
  let apiLoaded = false;

  const ready = (async () => {
    try {
      const api = window.SEMSAuth && window.SEMSAuth.api;

      if (!api || typeof api.publicRequest !== "function") {
        console.warn("Chưa có publicRequest để tải tin tức.");
        return;
      }

      const result = await api.publicRequest("GET", "/public/news");

      if (!result.ok || !Array.isArray(result.data)) {
        console.warn("Không tải được tin tức từ Backend:", result);
        return;
      }

      apiLoaded = true;
      backendNews = result.data.map((item) => {
        const content = String(item.body || "");
        const plainText = strip(content.replace(/<[^>]*>/g, " "));

        return {
          id: "api-" + item.id,
          cat: "Tin nhà trường",
          date: item.createdAt ? item.createdAt.slice(0, 10) : "",
          unit: item.author || "Ban quản trị",
          title: item.title || "Tin tức",
          sum: plainText.slice(0, 150) +
            (plainText.length > 150 ? "…" : ""),
          body: content
            .split(/\r?\n+/)
            .filter((p) => p.trim())
            .map((p) => "<p>" + Q.esc(p) + "</p>")
            .join("") || "<p>" + Q.esc(item.title || "") + "</p>",
          image: item.image || ""
        };
      });
    } catch (error) {
      console.error("Lỗi tải tin tức:", error);
    }
  })();

  // Khi API tải thành công thì hiển thị tin thật từ database; chỉ fallback SAMPLE nếu không kết nối được API
  const all = () =>
    (apiLoaded ? backendNews : SAMPLE).slice().sort((a, b) =>
      b.date.localeCompare(a.date)
    );

  const byId = (id) =>
    all().find((n) => n.id === String(id));

  const fmt = (iso) => Q.fmtDMY(Q.parseDate(iso));

  const readMin = (n) =>
    Math.max(
      1,
      Math.round(
        strip(String(n.body).replace(/<[^>]+>/g, " "))
          .split(" ").length / 180
      )
    );

  function thumb(n, cls) {
    const c = CAT_CLASS[n.cat] || "c-nha-truong";
    const img = n.image
      ? '<img src="' + Q.esc(n.image) + '" alt="" loading="lazy" onerror="this.remove()">'
      : "";

    return '<div class="nthumb ' + c + " " + (cls || "") +
      '" aria-hidden="true"><span>' + Q.esc(n.cat) +
      "</span>" + img + "</div>";
  }

  return { CATS, CAT_CLASS, all, byId, fmt, readMin, thumb, ready };
})();
