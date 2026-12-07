// 공통: 헤더·푸터·사이드바·광고 삽입
(function () {
  const C = window.SITE_CONFIG || {};
  const R = document.body.dataset.root || "./";
  const page = document.body.dataset.page || "";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.esc = esc;

  const MENU = [
    ["home", "index.html", "실시간 검색어"],
    ["history", "history.html", "실검 이력"],
    ["count", "tools/count.html", "글자수 세기"],
    ["combine", "tools/combine.html", "세부키워드 조합기"],
    ["density", "tools/density.html", "키워드 밀도 분석"],
    ["title", "tools/title.html", "블로그 제목 생성기"],
    ["guide", "guide/index.html", "가이드"],
  ];

  const header = document.createElement("header");
  header.className = "top";
  header.innerHTML = `<div class="wrap"><a class="logo" href="${R}index.html"><b>●</b> ${esc(C.siteName || "실시간 검색어 순위")}</a>
    <nav class="menu">${MENU.map(([k, h, t]) => `<a href="${R}${h}" class="${k === page ? "on" : ""}">${t}</a>`).join("")}</nav></div>`;
  document.body.prepend(header);

  // 사이드바
  const side = document.querySelector(".side");
  if (side) {
    side.insertAdjacentHTML("afterbegin", `
      <div class="ad-slot" data-slot="side"></div>
      <div class="card"><h2>블로거 무료 도구</h2><div class="tool-list">
        <a href="${R}tools/count.html">글자수 세기<small>공백 포함/제외, 바이트 수</small></a>
        <a href="${R}tools/combine.html">세부키워드 조합기<small>지역·수식어 조합으로 롱테일 키워드</small></a>
        <a href="${R}tools/density.html">키워드 밀도 분석<small>반복 단어·키워드 비중 확인</small></a>
        <a href="${R}tools/title.html">블로그 제목 생성기<small>클릭을 부르는 제목 패턴</small></a>
      </div></div>
      <div class="coupang-box"></div>
      <div class="toss-box"></div>`);
  }

  const footer = document.createElement("footer");
  footer.innerHTML = `<div class="wrap">
    <a href="${R}guide/index.html">가이드</a><a href="${R}about.html">사이트 소개</a><a href="${R}privacy.html">개인정보처리방침</a><a href="${R}history.html">실검 이력</a>
    <p>검색 트렌드 데이터: Google Trends · 뉴스 저작권은 각 언론사에 있습니다.<br>© ${new Date().getFullYear()} ${esc(C.siteName || "")}</p></div>`;
  document.body.append(footer);

  // ---------- 광고 ----------
  function renderAds() {
    const client = C.adsenseClient;
    if (client) {
      if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      s.crossOrigin = "anonymous";
      document.head.append(s);
      }
      document.querySelectorAll(".ad-slot").forEach((el) => {
        const slotId = (C.adsenseSlots || {})[el.dataset.slot];
        if (!slotId) return; // 단위 ID 없으면 자동광고에 맡김
        el.innerHTML = `<div class="ad-label">광고</div><ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slotId}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
    }
    const cp = C.coupang || {};
    if (cp.enabled) {
      const html = `<div class="card"><h2>오늘의 추천</h2>
        ${cp.bannerHtml || ""}
        <div class="cp-links">${(cp.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="sponsored noopener">${esc(l.title)} →</a>`).join("")}</div>
        <p class="disclose">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p></div>`;
      document.querySelectorAll(".coupang-box").forEach((el) => (el.innerHTML = html));
    }
    // 쿠팡 HOT 키워드 박스 (본문 중간 광고 자리 아래)
    const hot = (cp.hotKeywords || []).filter((x) => x && x.k && x.url);
    if (cp.enabled && hot.length) {
      const box = `<div class="card cp-hot"><div class="cp-hot-h"><b>${esc(cp.hotTitle || "많이 찾는 쿠팡 키워드")}</b><span class="cp-logo"><i>c</i><i>o</i><i>u</i><i>p</i><i>a</i><i>n</i><i>g</i></span></div>
        <div class="cp-hot-g">${hot.slice(0, 10).map((x, i) => `<a href="${esc(x.url)}" target="_blank" rel="sponsored noopener"><span class="n">${i + 1}</span><span class="k">${esc(x.k)}</span><span class="a">›</span></a>`).join("")}</div>
        <p class="disclose">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p></div>`;
      document.querySelectorAll('main .ad-slot[data-slot="middle"]').forEach((el) => el.insertAdjacentHTML("afterend", box));
    }
    const ts = C.toss || {};
    const tsLinks = (ts.links || []).filter((l) => l && l.url);
    if (ts.enabled && tsLinks.length) {
      const slides = tsLinks.map((l, i) => `<a class="ts-slide${i === 0 ? " on" : ""}" href="${esc(l.url)}" target="_blank" rel="sponsored noopener">
          <span class="ts-ico">${esc(l.icon || "🛍️")}</span>
          <span class="ts-t">${esc(l.title || "토스쇼핑에서 보기")}</span>
          ${l.sub ? `<span class="ts-s">${esc(l.sub)}</span>` : ""}
          <span class="ts-go">토스쇼핑에서 보기 →</span></a>`).join("");
      const dots = tsLinks.length > 1 ? `<div class="ts-dots">${tsLinks.map((_, i) => `<button type="button" aria-label="${i + 1}번 상품" class="${i === 0 ? "on" : ""}"></button>`).join("")}</div>` : "";
      const html = `<div class="card ts-card"><h2>${esc(ts.title || "토스쇼핑 추천")}</h2>
        <div class="ts-stage">${slides}</div>${dots}
        <p class="disclose">이 포스팅은 토스쇼핑 쉐어링크 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p></div>`;
      document.querySelectorAll(".toss-box").forEach((el) => {
        el.innerHTML = html;
        const ss = el.querySelectorAll(".ts-slide"), ds = el.querySelectorAll(".ts-dots button");
        if (ss.length < 2) return;
        let cur = Math.floor(Math.random() * ss.length), timer;
        const show = (n) => { cur = (n + ss.length) % ss.length; ss.forEach((x, i) => x.classList.toggle("on", i === cur)); ds.forEach((x, i) => x.classList.toggle("on", i === cur)); };
        const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), ts.interval || 4500); };
        ds.forEach((d, i) => d.addEventListener("click", () => { show(i); play(); }));
        el.addEventListener("mouseenter", () => clearInterval(timer));
        el.addEventListener("mouseleave", play);
        show(cur); play();
      });
    }
  }
  renderAds();
})();
