/* Chi tiết tin tức */
(async function () {
  const Q = window.QN, N = window.QNNews, esc = Q.esc;

  // Chờ tin tức từ Backend tải xong
  await N.ready;

  const page = document.getElementById("page");
  const id = new URLSearchParams(location.search).get("id");
  const n = N.byId(id);

  if (!n) {
    page.innerHTML = '<div class="card empty" style="margin-top:32px"><strong>Không tìm thấy bài viết</strong><a href="news.html">Quay lại danh sách tin tức</a></div>';
    return;
  }

  const list = N.all();
  const idx = list.findIndex((x) => x.id === n.id);
  const older = list[idx + 1], newer = list[idx - 1];
  const related = list.filter((x) => x.id !== n.id && x.cat === n.cat).concat(list.filter((x) => x.id !== n.id && x.cat !== n.cat)).slice(0, 3);
  const link = (x) => "news-detail.html?id=" + encodeURIComponent(x.id);

  const CTA = {
    "Sự kiện": '<a class="btn btn-primary" href="event-list.html">Xem danh sách sự kiện</a>',
    "Điểm rèn luyện": '<a class="btn btn-primary" href="my-events.html">Sự kiện của tôi</a>',
  };

  document.title = n.title + " - Cổng thông tin sinh viên Đại học Quy Nhơn";

  page.innerHTML =
    '<nav class="crumbs" aria-label="Đường dẫn"><a class="back" href="news.html">&lsaquo; Quay lại</a>' +
    '<span class="sep">/</span><a href="../auth/home.html">Trang chủ</a><span class="sep">/</span><a href="news.html">Tin tức</a>' +
    '<span class="sep">/</span><span aria-current="page">Chi tiết</span></nav>' +
    '<div class="news-layout"><article class="card nd-card">' +
    '<div class="nd-meta"><a class="tag tag-type" href="news.html?cat=' + encodeURIComponent(n.cat) + '">' + esc(n.cat) + "</a><span>" + N.fmt(n.date) + " - " + esc(n.unit) + "</span><span>" + N.readMin(n) + " phút đọc</span></div>" +
    '<h1 class="nd-title">' + esc(n.title) + "</h1>" +
    '<p class="nd-lead">' + esc(n.sum) + "</p>" +
    N.thumb(n, "hero") +
    '<div class="nd-body">' + n.body + "</div>" +
    '<div class="nd-actions"><a class="btn" href="news.html">&lsaquo; Danh sách tin tức</a>' + (CTA[n.cat] || "") +
    '<button class="btn" type="button" id="copyLink">Sao chép liên kết</button></div></article>' +
    '<aside class="card pad nd-related"><h2 class="aside-title">Tin liên quan</h2>' +
    related.map((x) => '<a class="nrel" href="' + link(x) + '"><b>' + esc(x.title) + "</b><span>" + N.fmt(x.date) + " - " + esc(x.cat) + "</span></a>").join("") +
    "</aside></div>" +
    '<div class="nd-nav">' +
    (older ? '<a href="' + link(older) + '"><small>&lsaquo; Bài cũ hơn</small><b>' + esc(older.title) + "</b></a>" : "<span></span>") +
    (newer ? '<a class="next" href="' + link(newer) + '"><small>Bài mới hơn &rsaquo;</small><b>' + esc(newer.title) + "</b></a>" : "<span></span>") +
    "</div>";

  document.getElementById("copyLink").addEventListener("click", () => {
    const done = () => window.QNUI.toast("Đã sao chép liên kết bài viết.");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, () => window.QNUI.toast("Không sao chép được, hãy copy từ thanh địa chỉ."));
    else window.QNUI.toast("Hãy copy liên kết từ thanh địa chỉ.");
  });
})();
