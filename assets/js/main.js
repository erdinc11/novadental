/* ============================================================
   NOVA DENTAL — shared interactions
   custom cursor · page transitions · reveals · counters ·
   accordion · sliders · gallery lightbox · blog modal · randevu
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------------- Page wipe transition ---------------- */
  document.body.classList.add("entering");
  const wipe = document.createElement("div");
  wipe.className = "page-wipe";
  document.body.appendChild(wipe);
  setTimeout(() => document.body.classList.remove("entering"), 900);

  $$('a[href$=".html"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http") || a.target === "_blank") return;
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(() => (window.location.href = href), 480);
    });
  });

  /* ---------------- Image fallback (neutral placeholder) ---------------- */
  const fallbackSVG = (w, h) =>
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#F4F4F6"/><circle cx="${w / 2}" cy="${h / 2 - 14}" r="26" fill="none" stroke="#121212" stroke-width="3" opacity=".25"/><text x="50%" y="${h / 2 + 34}" font-family="Inter,Arial" font-size="15" fill="#121212" opacity=".4" text-anchor="middle" font-weight="600">Nova Dental</text></svg>`
    );
  $$("img").forEach((img) => {
    img.addEventListener("error", function onErr() {
      img.removeEventListener("error", onErr);
      img.src = fallbackSVG(900, 700);
      img.classList.add("img-fallback");
    });
  });

  /* ---------------- Custom cursor ---------------- */
  if (finePointer) {
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    const label = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    label.className = "cursor-label";
    document.body.append(dot, ring, label);

    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      label.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      label.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    const hoverSel = "a, button, .slot, .f-chip, input, select, textarea, .g-item, [data-cursor]";
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest(hoverSel);
      ring.classList.toggle("is-hover", !!t);
      const lab = e.target.closest("[data-cursor]");
      if (lab) {
        label.textContent = lab.getAttribute("data-cursor");
        label.classList.add("on");
        ring.classList.add("is-label");
      } else {
        label.classList.remove("on");
        ring.classList.remove("is-label");
      }
    });
    document.addEventListener("mouseleave", () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener("mouseenter", () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }

  /* ---------------- Header scroll state ---------------- */
  const head = $(".site-head");
  if (head) {
    const onScroll = () => head.classList.toggle("scrolled", scrollY > 30);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Mobile menu ---------------- */
  const burger = $(".burger");
  const mMenu = $(".mobile-menu");
  if (burger && mMenu) {
    burger.addEventListener("click", () => {
      const open = mMenu.classList.toggle("open");
      burger.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
      $$("a.m-link", mMenu).forEach((l, i) => (l.style.transitionDelay = open ? 0.15 + i * 0.06 + "s" : "0s"));
    });
    $$("a", mMenu).forEach((l) =>
      l.addEventListener("click", () => {
        mMenu.classList.remove("open");
        burger.classList.remove("open");
        document.body.style.overflow = "";
      })
    );
  }

  /* ---------------- Reveal on scroll ---------------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  $$("[data-reveal]").forEach((el) => io.observe(el));

  /* ---------------- Counters ---------------- */
  const cio = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target;
      const target = parseFloat(el.dataset.count);
      const dec = (el.dataset.count.split(".")[1] || "").length;
      const suf = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1600;
      (function tick(t) {
        const p = Math.min((t - t0) / dur, 1);
        const e = 1 - Math.pow(1 - p, 4);
        el.firstChild.textContent = (target * e).toFixed(dec).replace(".", ",");
        if (p < 1) requestAnimationFrame(tick);
        else el.firstChild.textContent = target.toFixed(dec).replace(".", ",");
      })(t0);
      if (suf && !el.querySelector("sup")) {
        const s = document.createElement("sup");
        s.textContent = suf;
        el.appendChild(s);
      }
    }),
    { threshold: 0.5 }
  );
  $$("[data-count]").forEach((el) => cio.observe(el));

  /* ---------------- FAQ accordion ---------------- */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item);
    const a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      $$(".faq-item.open").forEach((o) => {
        o.classList.remove("open");
        $(".faq-a", o).style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------------- Testimonial slider ---------------- */
  const tTrack = $(".testi-track");
  if (tTrack) {
    const slides = $$(".testi-slide", tTrack);
    const dotsBox = $(".testi-dots");
    let idx = 0, timer;
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Yorum " + (i + 1));
      if (i === 0) b.classList.add("active");
      b.addEventListener("click", () => go(i, true));
      dotsBox.appendChild(b);
    });
    const dots = $$("button", dotsBox);
    function go(i, manual) {
      idx = (i + slides.length) % slides.length;
      tTrack.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, j) => d.classList.toggle("active", j === idx));
      if (manual) restart();
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6000); }
    $(".testi-prev").addEventListener("click", () => go(idx - 1, true));
    $(".testi-next").addEventListener("click", () => go(idx + 1, true));
    restart();
  }

  /* ---------------- Filter chips (services + gallery) ---------------- */
  $$(".filter-bar").forEach((bar) => {
    const targetSel = bar.dataset.target;
    const items = $$(targetSel + " .filterable");
    $$(".f-chip", bar).forEach((chip) => {
      chip.addEventListener("click", () => {
        $$(".f-chip", bar).forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const f = chip.dataset.filter;
        items.forEach((it) => {
          const show = f === "all" || it.dataset.cat === f;
          it.classList.toggle("hidden-card", !show);
          if (show) {
            it.style.opacity = 0;
            it.style.transform = "translateY(18px)";
            requestAnimationFrame(() => requestAnimationFrame(() => {
              it.style.opacity = 1;
              it.style.transform = "none";
            }));
          }
        });
      });
    });
  });

  /* ---------------- Gallery lightbox ---------------- */
  const lb = $(".lightbox");
  if (lb) {
    const lbImg = $("img", lb);
    const lbCount = $(".lb-count", lb);
    let list = [], cur = 0;
    const collect = () => { list = $$(".g-item:not(.hidden-card) img"); };
    function openAt(i) {
      collect();
      cur = (i + list.length) % list.length;
      lbImg.src = list[cur].src;
      lbImg.alt = list[cur].alt;
      lbCount.textContent = (cur + 1) + " / " + list.length;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; }
    $$(".g-item").forEach((item) =>
      item.addEventListener("click", () => {
        collect();
        openAt(list.indexOf($("img", item)));
      })
    );
    $(".lb-prev", lb).addEventListener("click", (e) => { e.stopPropagation(); openAt(cur - 1); });
    $(".lb-next", lb).addEventListener("click", (e) => { e.stopPropagation(); openAt(cur + 1); });
    $(".lb-close", lb).addEventListener("click", close);
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") openAt(cur - 1);
      if (e.key === "ArrowRight") openAt(cur + 1);
    });
  }

  /* ---------------- Blog article modal ---------------- */
  const modal = $(".article-modal");
  if (modal && window.ND_ARTICLES) {
    const card = $(".article-card", modal);
    $$("[data-article]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const a = window.ND_ARTICLES[btn.dataset.article];
        if (!a) return;
        card.innerHTML =
          `<button class="a-close" aria-label="Kapat">
             <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
           </button>
           <span class="chip"><span class="dot"></span>${a.cat}</span>
           <h2>${a.title}</h2>
           <div class="a-meta">${a.author} · ${a.date} · ${a.read} okuma</div>
           ${a.body.map((p) => `<p>${p}</p>`).join("")}`;
        $(".a-close", card).addEventListener("click", closeModal);
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
      })
    );
    function closeModal() { modal.classList.remove("open"); document.body.style.overflow = ""; }
    $(".backdrop", modal).addEventListener("click", closeModal);
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }

  /* ---------------- Toast helper ---------------- */
  window.ndToast = function (msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 3400);
  };

  /* ---------------- Appointment form ---------------- */
  const form = $("#randevuForm");
  if (form) {
    const dateInput = $("#rDate");
    const slotsBox = $("#slots");
    const timeInput = $("#rTime");
    const today = new Date();
    const iso = (d) => d.toISOString().split("T")[0];
    dateInput.min = iso(today);
    const max = new Date(); max.setDate(max.getDate() + 45);
    dateInput.max = iso(max);

    function buildSlots() {
      slotsBox.innerHTML = "";
      timeInput.value = "";
      const val = dateInput.value;
      if (!val) { slotsBox.innerHTML = '<span class="muted" style="font-size:.88rem">Önce bir tarih seçin.</span>'; return; }
      const d = new Date(val + "T00:00:00");
      if (d.getDay() === 0) {
        slotsBox.innerHTML = '<span class="muted" style="font-size:.88rem">Pazar günleri kapalıyız — lütfen başka bir gün seçin.</span>';
        return;
      }
      let seed = 0;
      for (const ch of val) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
      const times = [];
      for (let h = 9; h < 18; h++) { times.push(`${String(h).padStart(2, "0")}:00`); times.push(`${String(h).padStart(2, "0")}:40`); }
      const isToday = val === iso(new Date());
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      times.forEach((t, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "slot";
        b.textContent = t;
        const busy = (seed + i * 7) % 5 === 0;
        const [hh, mm] = t.split(":").map(Number);
        const past = isToday && hh * 60 + mm <= nowMin + 30;
        if (busy || past) b.disabled = true;
        b.addEventListener("click", () => {
          $$(".slot", slotsBox).forEach((s) => s.classList.remove("selected"));
          b.classList.add("selected");
          timeInput.value = t;
          clearErr(slotsBox.closest(".f-field"));
        });
        slotsBox.appendChild(b);
      });
    }
    dateInput.addEventListener("change", buildSlots);
    buildSlots();

    function setErr(field, msg) {
      field.classList.add("error");
      const e = $(".f-err", field);
      if (e) e.textContent = msg;
    }
    function clearErr(field) { field.classList.remove("error"); }
    $$("input, select, textarea", form).forEach((el) =>
      el.addEventListener("input", () => clearErr(el.closest(".f-field")))
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      const name = $("#rName"), phone = $("#rPhone"), mail = $("#rMail"),
            svc = $("#rService"), doc = $("#rDoctor");

      if (name.value.trim().length < 3) { setErr(name.closest(".f-field"), "Lütfen adınızı ve soyadınızı girin."); ok = false; }
      if (!/^[0-9\s()+-]{10,15}$/.test(phone.value.trim())) { setErr(phone.closest(".f-field"), "Geçerli bir telefon numarası girin (örn. 0532 000 00 00)."); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) { setErr(mail.closest(".f-field"), "Geçerli bir e-posta adresi girin."); ok = false; }
      if (!svc.value) { setErr(svc.closest(".f-field"), "Lütfen bir hizmet seçin."); ok = false; }
      if (!doc.value) { setErr(doc.closest(".f-field"), "Lütfen bir hekim seçin."); ok = false; }
      if (!dateInput.value) { setErr(dateInput.closest(".f-field"), "Lütfen bir tarih seçin."); ok = false; }
      else if (new Date(dateInput.value + "T00:00:00").getDay() === 0) { setErr(dateInput.closest(".f-field"), "Pazar günleri kapalıyız."); ok = false; }
      if (!timeInput.value) { setErr(slotsBox.closest(".f-field"), "Lütfen uygun bir saat seçin."); ok = false; }

      if (!ok) { ndToast("Formda eksik veya hatalı alanlar var."); return; }

      const rec = {
        name: name.value.trim(), phone: phone.value.trim(), mail: mail.value.trim(),
        service: svc.options[svc.selectedIndex].text,
        doctor: doc.options[doc.selectedIndex].text,
        date: dateInput.value, time: timeInput.value,
        note: $("#rNote").value.trim(), created: new Date().toISOString(),
      };
      const all = JSON.parse(localStorage.getItem("nd_appointments") || "[]");
      all.push(rec);
      localStorage.setItem("nd_appointments", JSON.stringify(all));

      form.style.display = "none";
      const s = $("#formSuccess");
      $("#sName").textContent = rec.name;
      $("#sService").textContent = rec.service;
      $("#sDoctor").textContent = rec.doctor;
      $("#sDate").textContent = new Date(rec.date + "T00:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
      $("#sTime").textContent = rec.time;
      s.classList.add("show");
      ndToast("Randevu talebiniz alındı.");
      s.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $("#againBtn").addEventListener("click", () => {
      $("#formSuccess").classList.remove("show");
      form.reset();
      form.style.display = "";
      buildSlots();
    });
  }

  /* ---------------- Footer year ---------------- */
  $$(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));
})();