(() => {
  const D = window.PORTFOLIO, C = window.PORTFOLIO_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  const pad = n => String(n).padStart(2, "0");

  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
  };

  /* ---------- WhatsApp link (single source of truth) ---------- */
  const waHref = "https://wa.me/" + D.whatsapp.number + "?text=" + encodeURIComponent(D.whatsapp.message);
  $$("[data-wa]").forEach(a => a.href = waHref);

  /* ---------- nav ---------- */
  const nav = $("#nav"), burger = $("#burger");
  burger.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
  });
  $$("#menu a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

  /* ---------- lightbox ---------- */
  const lb = $("#lb"), lbBody = $("#lbBody"), lbCap = $("#lbCap");
  let group = [], gi = 0, lastFocus = null;
  function show(item) {
    lbBody.innerHTML = "";
    lbCap.innerHTML = "";
    if (item.kind === "yt") {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + item.id + "?autoplay=1&rel=0&modestbranding=1";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = item.title || "Video";
      lbBody.append(f);
      lbCap.innerHTML = (item.title ? item.title + " · " : "") + '<a href="https://youtu.be/' + item.id + '" target="_blank" rel="noopener">Open on YouTube</a>';
    } else if (item.kind === "video") {
      const v = document.createElement("video");
      v.src = item.src; v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
      lbBody.append(v);
    } else {
      const im = document.createElement("img"); im.src = item.src; im.alt = item.cap || "";
      lbBody.append(im); lbCap.textContent = item.cap || "";
    }
  }
  function openLB(items, i) {
    group = items; gi = i; lastFocus = document.activeElement;
    show(group[gi]);
    const multi = group.length > 1;
    $("#lbPv").hidden = $("#lbNx").hidden = !multi;
    lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus();
  }
  function closeLB() { lb.hidden = true; lbBody.innerHTML = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  const step = d => { gi = (gi + d + group.length) % group.length; show(group[gi]); };
  $("#lbX").onclick = closeLB; $("#lbPv").onclick = () => step(-1); $("#lbNx").onclick = () => step(1);
  lb.addEventListener("click", e => { if (e.target === lb || e.target === lbBody) closeLB(); });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft" && group.length > 1) step(-1);
    if (e.key === "ArrowRight" && group.length > 1) step(1);
  });

  /* ---------- YouTube data (titles, views) ---------- */
  const cacheKey = "eshwar-yt-v1";
  const readCache = () => { try { return JSON.parse(localStorage.getItem(cacheKey) || "{}"); } catch (e) { return {}; } };
  const writeCache = c => { try { localStorage.setItem(cacheKey, JSON.stringify(c)); } catch (e) {} };
  const fresh = e => e && Date.now() - e.t < C.cacheHours * 36e5;
  const nf = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

  function guessMovie(title, channel) {
    const bad = /lyric|official|video|song|promo|trailer|teaser|making|audio|full|feat|ft\./i;
    const parts = title.split(/\s*[|｜]\s*/);
    if (parts.length > 1) { const c = parts.slice(1).find(p => p && !bad.test(p)); if (c) return c.trim(); }
    const paren = title.match(/\(([^)]{2,40})\)/);
    if (paren && !bad.test(paren[1])) return paren[1].trim();
    return channel || "";
  }

  async function loadYT(ids) {
    const cache = readCache(), out = {}, need = [];
    ids.forEach(id => fresh(cache[id]) ? out[id] = cache[id] : need.push(id));
    if (need.length && C.YT_API_KEY) {
      try {
        const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=" + need.join(",") + "&key=" + C.YT_API_KEY);
        const j = await r.json();
        (j.items || []).forEach(it => { out[it.id] = { t: Date.now(), title: it.snippet.title, channel: it.snippet.channelTitle, views: +it.statistics.viewCount }; });
      } catch (e) {}
    }
    const rest = need.filter(id => !out[id]);
    await Promise.all(rest.map(async id => {
      try {
        const r = await fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id));
        const j = await r.json();
        if (j.title) out[id] = { t: Date.now(), title: j.title, channel: j.author_name, views: null };
      } catch (e) {}
    }));
    writeCache({ ...cache, ...out });
    return out;
  }

  /* ---------- rows ---------- */
  function addArrows(block) {
    const row = $(".row", block), box = $(".arrows", block);
    [["prev", -1], ["next", 1]].forEach(([k, d]) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", k === "prev" ? "Scroll left" : "Scroll right"); b.innerHTML = ICON[k];
      b.onclick = () => row.scrollBy({ left: d * row.clientWidth * .8, behavior: reduce ? "auto" : "smooth" });
      box.append(b);
    });
  }

  // Lyrical / promo cards
  const rowL = $("#rowLyrical"), cards = {};
  const lyItems = D.lyrical;
  $("#lyCount").textContent = lyItems.length;
  lyItems.forEach((v, i) => {
    const a = document.createElement("a");
    a.className = "card card--wide"; a.href = "https://youtu.be/" + v.id; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML =
      '<div class="thumb"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg"></div>' +
      '<span class="badge-yt">YouTube</span><span class="play">' + ICON.play + '</span>' +
      '<div class="meta"><span class="movie" data-k="movie">Video ' + pad(i + 1) + '</span><h4 data-k="title">Watch on YouTube</h4><span class="views" data-k="views" hidden>' + ICON.eye + '<b></b></span></div>';
    const img = $("img", a);
    img.onerror = () => { if (!img.dataset.f) { img.dataset.f = 1; img.src = "https://i.ytimg.com/vi/" + v.id + "/mqdefault.jpg"; } else img.remove(); };
    img.onload = () => { if (img.naturalWidth <= 120) img.onerror(); };
    a.addEventListener("click", e => {
      if (!C.openInModal) return;
      e.preventDefault();
      openLB(lyItems.map(x => ({ kind: "yt", id: x.id, title: cards[x.id] && cards[x.id].titleText })), i);
    });
    cards[v.id] = { el: a };
    rowL.append(a);
  });
  function fill(id, data, manual) {
    const el = cards[id].el, d = Object.assign({}, data, manual);
    const title = manual.title || (data && data.title) || "";
    const movie = manual.movie || (title ? guessMovie(title, data && data.channel) : "");
    if (title) { $('[data-k="title"]', el).textContent = title; cards[id].titleText = title; }
    if (movie) $('[data-k="movie"]', el).textContent = movie;
    if (d.views != null && !isNaN(d.views)) { const v = $('[data-k="views"]', el); $("b", v).textContent = nf.format(d.views) + " views"; v.hidden = false; }
  }
  lyItems.forEach(v => { if (v.title || v.movie || v.views != null) fill(v.id, null, v); });
  loadYT(lyItems.map(v => v.id)).then(res => lyItems.forEach(v => fill(v.id, res[v.id], v)));

  // 3D cards (unnamed)
  const row3 = $("#row3d");
  D.threeD.forEach((p, i) => {
    const a = document.createElement(p.type === "yt" ? "a" : "div");
    a.tabIndex = 0;
    if (p.type === "yt") {
      a.className = "card card--wide plain"; a.href = "https://youtu.be/" + p.id; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<div class="thumb"><img loading="lazy" alt="3D project" src="https://i.ytimg.com/vi/' + p.id + '/maxresdefault.jpg"></div><span class="badge-3d">3D</span><span class="play">' + ICON.play + '</span>';
      const img = $("img", a);
      img.onerror = () => { if (!img.dataset.f) { img.dataset.f = 1; img.src = "https://i.ytimg.com/vi/" + p.id + "/mqdefault.jpg"; } else img.remove(); };
      a.addEventListener("click", e => { if (!C.openInModal) return; e.preventDefault(); openLB([{ kind: "yt", id: p.id }], 0); });
    } else {
      a.className = "card card--tall plain"; a.setAttribute("role", "button"); a.setAttribute("aria-label", "Play 3D video");
      a.innerHTML = '<div class="thumb"><video muted loop playsinline preload="metadata" poster="' + p.poster + '" src="' + p.src + '"></video></div><span class="badge-3d">3D</span><span class="play">' + ICON.play + '</span>';
      const vid = $("video", a);
      a.addEventListener("mouseenter", () => vid.play().catch(() => {}));
      a.addEventListener("mouseleave", () => { vid.pause(); vid.currentTime = 0; });
      const go = () => openLB([{ kind: "video", src: p.src }], 0);
      a.addEventListener("click", go);
      a.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    row3.append(a);
  });

  // Movie cards
  const rowM = $("#rowMovie");
  const movieItems = D.movies.map(m => ({ kind: "img", src: m.img, cap: m.name + " · " + m.sub }));
  D.movies.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "card card--movie"; b.style.setProperty("--ar", m.ar); b.style.border = 0; b.style.padding = 0; b.style.textAlign = "left";
    b.innerHTML = '<div class="thumb"><img loading="lazy" alt="' + m.name + '" src="' + m.thumb + '"></div><div class="meta"><span class="movie' + (m.alt ? " alt" : "") + '">' + m.name + '</span><span class="sub">' + m.sub + '</span></div>';
    b.onclick = () => openLB(movieItems, i);
    rowM.append(b);
  });

  $$(".rowblock").forEach(addArrows);

  // filters
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => x.setAttribute("aria-pressed", x === t));
    const f = t.dataset.f;
    $$(".rowblock").forEach(b => b.hidden = !(f === "all" || b.dataset.cat === f));
  }));

  /* ---------- workflow ---------- */
  const stagesEl = $("#stages");
  const wfAll = [];
  D.stages.forEach(s => s.frames.forEach(([n, cap]) => wfAll.push({ kind: "img", src: "assets/img/" + n + ".webp", cap: s.tool + " · " + cap })));
  let k = 0;
  D.stages.forEach(s => {
    const el = document.createElement("div");
    el.className = "stage rv";
    const frames = s.frames.map(([n, cap]) => {
      const idx = k++;
      return '<button type="button" class="frame" data-i="' + idx + '"><img loading="lazy" src="assets/img/' + n + '-sm.webp" alt="' + s.tool + ': ' + cap + '"><figcaption>' + cap + '</figcaption></button>';
    }).join("");
    el.innerHTML = '<div class="stage-info"><span class="tool">' + s.tool + '</span><h3>' + s.title + '</h3><p>' + s.text + '</p></div><div class="strip">' + frames + '</div>';
    stagesEl.append(el);
  });
  stagesEl.addEventListener("click", e => { const f = e.target.closest(".frame"); if (f) openLB(wfAll, +f.dataset.i); });

  /* ---------- reveal ---------- */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .08, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add("in"));

  /* ---------- scroll: parallax, nav state, timecode, scroll-spy ---------- */
  const px = $$("[data-speed]").map(el => ({ el, s: parseFloat(el.dataset.speed), host: el.parentElement }));
  const tc = $("#tc"), links = $$("#menu a"), secs = links.map(a => $(a.getAttribute("href")));
  const heroBg = $("#heroBg");
  let ticking = false, mx = 0, my = 0;

  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle("solid", y > 40);
    px.forEach(p => {
      const r = p.host.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
      const off = (r.top + r.height / 2 - vh / 2) * p.s;
      p.el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    });
    const max = document.documentElement.scrollHeight - vh;
    const prog = max > 0 ? y / max : 0, total = Math.round(prog * 180 * 24);
    const f = total % 24, s = Math.floor(total / 24) % 60, m = Math.floor(total / 1440);
    tc.textContent = "TC 00:" + pad(m) + ":" + pad(s) + ":" + pad(f);
    let cur = -1; secs.forEach((s2, i) => { if (s2 && s2.getBoundingClientRect().top < vh * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === cur));
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (!reduce) {
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    $("#home").addEventListener("mousemove", e => {
      mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2;
      heroBg.style.translate = (mx * -14).toFixed(1) + "px " + (my * -10).toFixed(1) + "px";
    });
  } else {
    addEventListener("scroll", () => { nav.classList.toggle("solid", scrollY > 40); }, { passive: true });
  }
  frame();
})();
