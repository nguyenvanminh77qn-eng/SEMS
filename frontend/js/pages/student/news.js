/* Trang Tin tức: tìm kiếm, lọc theo chuyên mục, bài nổi bật, phân trang */
(function () {
  const Q = window.QN, N = window.QNNews, esc = Q.esc;
  const PER_PAGE = 6;

  const els = {
    info: document.getElementById("newsInfo"), search: document.getElementById("newsSearch"),
    cats: document.getElementById("newsCats"), featured: document.getElementById("newsFeatured"),
    grid: document.getElementById("newsGrid"), pag: document.getElementById("pagination"),
  };

  const params = new URLSearchParams(location.search);
  const state = { cat: N.CATS.indexOf(params.get("cat")) > -1 ? params.get("cat") : "", q: "", page: 1 };
 let articles = [];
  function filtered() {
    const q = state.q ? Q.norm(state.q) : "";
    return articles.filter((n) => {
      if (state.cat && n.cat !== state.cat) return false;
      if (!q) return true;
      return Q.norm(n.title + " " + n.sum + " " + n.unit).indexOf(q) > -1;
    });
  }

  function renderCats() {
    const count = (c) => articles.filter((n) => !c || n.cat === c).length;
    els.cats.innerHTML = [""].concat(N.CATS).map((c) =>
      '<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + (state.cat === c) + '">' + (c || "Tất cả") + " (" + count(c) + ")</button>"
    ).join("");
  }

  const link = (n) => "news-detail.html?id=" + encodeURIComponent(n.id);

  function card(n) {
    return '<article class="card ncard">' +
      '<a class="ncard-img" href="' + link(n) + '" tabindex="-1" aria-hidden="true">' + N.thumb(n) + "</a>" +
      '<div class="ncard-body">' +
      '<div class="nmeta"><span class="tag tag-type">' + esc(n.cat) + "</span><span>" + N.fmt(n.date) + "</span></div>" +
      '<h2 class="ncard-title"><a href="' + link(n) + '">' + esc(n.title) + "</a></h2>" +
      '<p class="ncard-sum">' + esc(n.sum) + "</p>" +
      '<div class="ncard-foot"><span>' + esc(n.unit) + '</span><a class="notice-link" href="' + link(n) + '">Đọc tiếp →</a></div>' +
      "</div></article>";
  }

  function render() {
    const list = filtered();
    const feat = state.page === 1 && !state.q && list.length ? list[0] : null;
    const rest = feat ? list.slice(1) : list;
    const totalPages = Math.max(1, Math.ceil(rest.length / PER_PAGE));
    state.page = Math.min(Math.max(state.page, 1), totalPages);
    const items = rest.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    els.featured.innerHTML = feat
      ? '<article class="card nfeat"><a class="nfeat-img" href="' + link(feat) + '" tabindex="-1" aria-hidden="true">' + N.thumb(feat, "big") + "</a>" +
        '<div class="nfeat-body"><div class="nmeta"><span class="tag tag-points">Nổi bật</span><span class="tag tag-type">' + esc(feat.cat) + "</span><span>" + N.fmt(feat.date) + "</span></div>" +
        '<h2 class="nfeat-title"><a href="' + link(feat) + '">' + esc(feat.title) + "</a></h2>" +
        "<p>" + esc(feat.sum) + "</p>" +
        '<div class="ncard-foot"><span>' + esc(feat.unit) + " · " + N.readMin(feat) + ' phút đọc</span><a class="btn btn-primary btn-sm" href="' + link(feat) + '">Đọc bài viết</a></div></div></article>'
      : "";

    els.grid.innerHTML = list.length
      ? items.map(card).join("")
      : '<div class="card empty" style="grid-column:1/-1"><strong>Không tìm thấy tin tức phù hợp</strong>Hãy thử từ khóa khác hoặc chọn chuyên mục “Tất cả”.</div>';

    let html = "";
    if (totalPages > 1) {
      html = '<button class="page-btn" data-page="' + (state.page - 1) + '" aria-label="Trang trước"' + (state.page === 1 ? " disabled" : "") + ">&lsaquo;</button>";
      for (let i = 1; i <= totalPages; i++) html += '<button class="page-btn" data-page="' + i + '"' + (i === state.page ? ' aria-current="page"' : "") + ">" + i + "</button>";
      html += '<button class="page-btn" data-page="' + (state.page + 1) + '" aria-label="Trang sau"' + (state.page === totalPages ? " disabled" : "") + ">&rsaquo;</button>";
    }
    els.pag.innerHTML = html;
    els.info.textContent = list.length + " bài viết" + (state.cat ? " trong “" + state.cat + "”" : "") + (state.q ? " cho từ khóa “" + state.q + "”" : "") + ".";
  }

  els.cats.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    state.cat = b.dataset.cat; state.page = 1;
    renderCats(); render();
  });

  let t = null;
  els.search.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = els.search.value.trim(); state.page = 1; render(); }, 200);
  });

  els.pag.addEventListener("click", (e) => {
    const b = e.target.closest("[data-page]");
    if (!b || b.disabled) return;
    state.page = Number(b.dataset.page);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

N.ready.then(() => {
  // Lấy danh sách SAU KHI API tải xong
  articles = N.all();

  renderCats();
  render();
});
})();