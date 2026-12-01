(() => {
  const D = window.PORTFOLIO_DATA || {}, C = window.PORTFOLIO_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.toggle("js", !reduce);
  const pad = n => String(n).padStart(2, "0");

  const SVG = {
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8V4z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7zm0 11a4 4 0 1 1 4-4 4 4 0 0 1-4 4z"/><circle cx="12" cy="12" r="2"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* WhatsApp - single source of truth */
  const waHref = "https://wa.me/" + D.whatsapp.number + "?text=" + encodeURIComponent(D.whatsapp.message);
  $$("[data-wa]").forEach(a => { a.href = waHref; a.target = "_blank"; a.rel = "noopener"; });

  /* Nav */
  const nav = $("#nav"), burger = $("#burger");
  burger.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
  });
  $$("#menu a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));

  /* Lightbox */
  const lb = $("#lb"), lbBody = $("#lbBody"), lbCap = $("#lbCap");
  let group = [], gi = 0, lastFocus = null;
  function show(item) {
    lbBody.innerHTML = "";
    lbCap.innerHTML = "";
    if (item.kind === "yt") {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube.com/embed/" + item.id + "?autoplay=1&rel=0&modestbranding=1";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = item.title || "Video";
      lbBody.append(f);
      lbCap.innerHTML = (item.title || "") + ' <a href="https://youtu.be/' + item.id + '" target="_blank" rel="noopener">Open on YouTube</a>';
    } else if (item.kind === "video") {
      const v = document.createElement("video");
      v.src = item.src; v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
      if (item.poster) v.poster = item.poster;
      lbBody.append(v);
    } else {
      const img = document.createElement("img"); img.src = item.src; img.alt = item.alt || "";
      lbBody.append(img); lbCap.textContent = item.cap || "";
    }
  }
  function openLb(items, i) {
    group = items; gi = i; lastFocus = document.activeElement;
    show(group[gi]);
    $("#lbPv").hidden = group.length < 2;
    $("#lbNx").hidden = group.length < 2;
    lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus();
  }
  function closeLb() { lb.hidden = true; lbBody.innerHTML = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  function step(d) { gi = (gi + d + group.length) % group.length; show(group[gi]); }
  $("#lbX").onclick = closeLb; $("#lbPv").onclick = () => step(-1); $("#lbNx").onclick = () => step(1);
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft" && group.length > 1) step(-1);
    if (e.key === "ArrowRight" && group.length > 1) step(1);
  });

  /* YouTube data (titles, views) */
  const cacheKey = "eshwar-yt-v1";
  const readCache = () => { try { return JSON.parse(localStorage.getItem(cacheKey)) || {}; } catch (e) { return {}; } };
  const writeCache = c => { try { localStorage.setItem(cacheKey, JSON.stringify(c)); } catch (e) {} };
  const fresh = a => a && (Date.now() - a.t) < 7 * 864e5;
  const nf = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

  function guessMovie(title, channel) {
    const bad = /^(lyric|official|video|song|promo|trailer|teaser|making|audio|full|hd|4k|1080p|8k)$/i;
    const parts = title.split(/\s*(?:\||\/|-|\u2014|\u2013)\s*/);
    for (const p of parts) {
      const c = p.replace(/\[[^\]]*\]|\([^)]*\)/g, "").trim();
      if (c && c.length < 40 && !bad.test(c)) return c;
    }
    const paren = title.match(/\(([^)]+)\)/);
    if (paren && !bad.test(paren[1].trim())) return paren[1].trim();
    return channel || "";
  }

  async function loadYT(ids) {
    const cache = readCache(), out = {}, need = [];
    ids.forEach(id => fresh(cache[id]) ? (out[id] = cache[id]) : need.push(id));
    if (need.length && C.YT_API_KEY) {
      try {
        const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=" + need.join(",") + "&key=" + C.YT_API_KEY);
        const j = await r.json();
        (j.items || []).forEach(it => { out[it.id] = { t: Date.now(), title: it.snippet.title, channel: it.snippet.channelTitle, views: +it.statistics.viewCount }; });
      } catch (e) {}
    }
    const rest = need.filter(id => !out[id]);
    if (rest.length) {
      await Promise.all(rest.map(async id => {
        try {
          const r = await fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id));
          const j = await r.json();
          if (j.title) out[id] = { t: Date.now(), title: j.title, channel: j.author_name, views: null };
        } catch (e) {}
      }));
    }
    writeCache({ ...cache, ...out });
    return out;
  }

  function addArrows(block) {
    const row = $(".row", block), box = $(".arrows", block);
    [["prev", -1], ["next", 1]].forEach(([k, d]) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", k === "prev" ? "Scroll left" : "Scroll right"); b.innerHTML = SVG[k];
      b.onclick = () => row.scrollBy({ left: d * row.clientWidth * .8, behavior: reduce ? "auto" : "smooth" });
      box.append(b);
    });
  }

  /* Lyrical / promo cards */
  const lyRow = $("#rowLyrical"), cards = {};
  const lyItems = D.lyrical;
  $("#lyCount").textContent = lyItems.length;
  lyItems.forEach((v, i) => {
    const a = document.createElement("a");
    a.className = "card card--wide"; a.href = "https://youtu.be/" + v.id; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML =
      '<div class="thumb"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg"></div>' +
      '<span class="badge--yt"><span class="play">' + SVG.play + '</span></span>' +
      '<div class="meta"><span class="movie" data-m="movie"></span><span class="title" data-m="title">Watch on YouTube</span><span class="views" data-m="views" hidden>' + SVG.eye + '<b></b></span></div>';
    const img = $("img", a);
    img.onerror = () => { if (!img.dataset.f) { img.dataset.f = 1; img.src = "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"; } else img.remove(); };
    img.onload = () => { if (img.naturalWidth <= 120) img.onerror(); };
    a.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openLb(lyItems.map(x => ({ kind: "yt", id: x.id, title: cards[x.id]?.titleText || "" })), i);
    });
    cards[v.id] = a;
    lyRow.append(a);
  });

  function fill(id, meta, manual) {
    const el = cards[id], d = Object.assign({}, meta, manual);
    const title = manual.title || (meta ? meta.title : "") || "";
    const movie = manual.movie || (title ? guessMovie(title, meta && meta.channel) : "");
    if (title) { $('[data-m="title"]', el).textContent = title; el.title = title; el.titleText = title; }
    if (movie) { $('[data-m="movie"]', el).textContent = movie; }
    if (d.views != null && !Number.isNaN(d.views)) { const v = $('[data-m="views"]', el); $("b", v).textContent = nf.format(d.views); v.hidden = false; }
  }
  lyItems.forEach(v => { if (v.title || v.movie || v.views != null) fill(v.id, null, v); });
  loadYT(lyItems.map(v => v.id)).then(res => lyItems.forEach(v => fill(v.id, res[v.id], v)));

  /* 3D cards (unmuted) */
  const tdRow = $("#row3d");
  D.threeD.forEach((p, i) => {
    const a = document.createElement(p.type === "yt" ? "a" : "div");
    a.tabIndex = 0;
    if (p.type === "yt") {
      a.className = "card card--wide"; a.href = "https://youtu.be/" + p.id; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<div class="thumb"><img loading="lazy" alt="3D project" src="https://i.ytimg.com/vi/' + p.id + '/maxresdefault.jpg"></div><span class="badge--yt"><span class="play">' + SVG.play + '</span></span>';
      const img = $("img", a);
      img.onerror = () => { if (!img.dataset.f) { img.dataset.f = 1; img.src = "https://i.ytimg.com/vi/" + p.id + "/hqdefault.jpg"; } else img.remove(); };
      a.addEventListener("click", e => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); openLb([{ kind: "yt", id: p.id }], 0); } });
    } else {
      a.className = "card card--tall"; a.setAttribute("role", "button"); a.setAttribute("aria-label", "Play 3D video");
      a.innerHTML = '<div class="thumb"><video muted loop playsinline preload="metadata" poster="' + p.poster + '" src="' + p.src + '"></video><span class="badge"><span class="play">' + SVG.play + '</span></span></div>';
      const vid = $("video", a);
      a.addEventListener("mouseenter", () => { vid.play().catch(() => {}); });
      a.addEventListener("mouseleave", () => { vid.pause(); vid.currentTime = 0; });
      const go = () => openLb([{ kind: "video", src: p.src, poster: p.poster }], 0);
      a.addEventListener("click", go);
      a.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    tdRow.append(a);
  });

  /* Movie cards */
  const mvRow = $("#rowMovie");
  const movieItems = D.movie.map(m => ({ kind: "img", src: m.img, alt: m.name + " - " + m.sub, cap: m.name + " - " + m.sub }));
  D.movie.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "card card--movie"; b.style.setProperty("--ar", m.ar); b.style.border = 0; b.style.padding = 0; b.style.textAlign = "left";
    b.innerHTML = '<div class="thumb"><img loading="lazy" alt="' + m.alt + '" src="' + m.thumb + '"></div><div class="meta"><span class="movie">' + m.name + (m.alt ? " *" : "") + '</span><span class="title">' + m.sub + '</span><span class="views">' + SVG.eye + '<span>View</span></span></div>';
    b.onclick = () => openLb(movieItems, i);
    mvRow.append(b);
  });

  $$(".rowblock").forEach(addArrows);

  /* Filters */
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => x.setAttribute("aria-pressed", x === t));
    const f = t.dataset.f;
    $$(".rowblock").forEach(b => b.hidden = !(f === "all" || b.dataset.cat === f));
  }));

  /* Workflow */
  const stageEl = $("#stages"), wfAll = [];
  D.stages.forEach((s, si) => {
    const row = document.createElement("div"); row.className = "stage rv";
    const frames = s.frames.map(([n, cap]) => {
      wfAll.push({ kind: "img", src: n + ".webp", alt: s.tool + ": " + cap, cap: s.tool + " - " + cap });
      const idx = wfAll.length - 1;
      return '<button type="button" class="frame" data-i="' + idx + '"><img loading="lazy" src="' + n + '-sm.webp" alt="' + s.tool + ': ' + cap + '"><figcaption>' + cap + '</figcaption></button>';
    }).join("");
    row.innerHTML = '<div class="stage-info"><span class="tool">' + s.tool + '</span><h3>' + s.title + '</h3><p>' + s.text + '</p></div><div class="strip">' + frames + '</div>';
    stageEl.append(row);
  });
  stageEl.addEventListener("click", e => { const f = e.target.closest(".frame"); if (f) openLb(wfAll, +f.dataset.i); });

  /* Reveal */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08, rootMargin: "0px 0px -40px 0px" });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add("in"));

  /* Scroll: parallax, nav state, timecode, scroll-spy */
  const px = $$("[data-speed]").map(el => ({ el, s: parseFloat(el.dataset.speed), host: el.parentElement }));
  const tc = $("#tc"), links = $$("#menu a"), secs = links.map(a => $(a.getAttribute("href")));
  const herobg = $("#heroBg");
  let ticking = false, mx = 0, my = 0;

  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle("solid", y > 60);
    px.forEach(p => {
      const r = p.host.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
      const off = (r.top + r.height / 2 - vh / 2) * p.s;
      p.el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    });
    const max = document.documentElement.scrollHeight - vh;
    const prog = max > 0 ? y / max : 0, total = Math.round(prog * 180 * 24);
    const f = total % 24, s = Math.floor(total / 24) % 60, m = Math.floor(total / 1440);
    tc.textContent = "TC " + pad(m) + ":" + pad(s) + ":" + pad(f) + ":00";
    let cur = -1; secs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top < vh * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === cur));
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (!reduce) {
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    document.addEventListener("mousemove", e => {
      mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2;
      herobg.style.translate = (-mx * 16).toFixed(1) + "px " + (-my * 12).toFixed(1) + "px";
    });
  } else {
    addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 60), { passive: true });
  }
  frame();
})();
```[cite: 6, 8, 9, 10, 11, 12]
