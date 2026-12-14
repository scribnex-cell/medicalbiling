"use strict";
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL = "info@muhammadanss.com"; // keep in step with site.email in content.mjs
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  /* ---------- Toast ---------- */
  const toastEl = $(".toast");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  /* ---------- Theme ---------- */
  const themeBtn = $(".theme-toggle");
  const isLight = () => root.dataset.theme === "light";
  function syncThemeLabel() { themeBtn?.setAttribute("aria-label", isLight() ? "Switch to dark mode" : "Switch to light mode"); }
  themeBtn?.addEventListener("click", () => {
    const apply = () => {
      root.dataset.theme = isLight() ? "dark" : "light";
      try { localStorage.setItem("ma-theme", root.dataset.theme); } catch {}
      syncThemeLabel();
    };
    if (reduced || !document.startViewTransition) { apply(); return; }
    // The new theme grows in a circle from the toggle button.
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-vt");
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.22, 1, .36, 1)", pseudoElement: "::view-transition-new(root)" },
    )).catch(() => {});
    vt.finished.finally(() => root.classList.remove("theme-vt"));
  });
  syncThemeLabel();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $(".menu-toggle");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    menuBtn?.setAttribute("aria-expanded", String(open));
    menuBtn?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn?.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("#main-nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); } });
  matchMedia("(min-width: 1021px)").addEventListener("change", () => setMenu(false));

  /* ---------- Header + progress ---------- */
  const header = $(".site-header");
  const bar = $(".progress span");
  let ticking = false;
  function onScroll() {
    const y = scrollY;
    header?.classList.toggle("is-scrolled", y > 12);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Scrollspy ---------- */
  const spyLinks = $$("[data-spy]");
  if (spyLinks.length && document.body.classList.contains("home")) {
    const map = new Map(spyLinks.map(a => [a.dataset.spy, a]));
    const spy = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        spyLinks.forEach(a => a.classList.remove("is-active"));
        map.get(en.target.id)?.classList.add("is-active");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach(s => spy.observe(s));
  }

  /* ---------- Count-up ---------- */
  function countUp(el) {
    const target = Number(el.dataset.count);
    if (reduced || !target) { el.textContent = target; return; }
    const dur = 1400, t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  }

  /* ---------- Reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.classList.add("is-in");
        // Once revealed, drop the finished animation so the element holds no leftover translate.
        en.target.addEventListener("animationend", function done(ev) {
          if (ev.target !== this || !ev.animationName.startsWith("rv")) return;
          this.classList.add("rv-done");
          this.removeEventListener("animationend", done);
        });
        $$("[data-count]", en.target).forEach(countUp);
        if (en.target.matches("[data-count]")) countUp(en.target);
        io.unobserve(en.target);
      }
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add("is-in"));

  /* ---------- Spotlight on cards ---------- */
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", e => {
      const card = e.target.closest?.(".service-card, .promise, .cred, .contact-card, .program-card, .plan-tile, .pillar");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- Profile card tilt ---------- */
  const profile = $(".profile-card");
  if (profile && finePointer && !reduced) {
    const wide = matchMedia("(min-width: 1021px)");
    profile.addEventListener("pointermove", e => {
      if (!wide.matches) return;
      const r = profile.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      profile.classList.add("is-tilting");
      profile.style.setProperty("--rx", `${(px * 6).toFixed(2)}deg`);
      profile.style.setProperty("--ry", `${(-py * 6).toFixed(2)}deg`);
    }, { passive: true });
    profile.addEventListener("pointerleave", () => {
      profile.classList.remove("is-tilting");
      profile.style.setProperty("--rx", "0deg");
      profile.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- Button ripple ---------- */
  if (!reduced) {
    document.addEventListener("pointerdown", e => {
      const btn = e.target.closest?.(".btn");
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect();
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.setAttribute("aria-hidden", "true");
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      dot.style.setProperty("--rs", (Math.max(r.width, r.height) * 2.4 / 12).toFixed(1));
      btn.append(dot);
      dot.addEventListener("animationend", () => dot.remove());
      setTimeout(() => dot.remove(), 1200);
    }, { passive: true });
  }

  /* ---------- Tabs ---------- */
  $$("[data-tabs]").forEach(group => {
    const list = $('[role="tablist"]', group);
    const tabs = $$('[role="tab"]', list);
    const ink = $(".tab-ink", list);
    function placeInk() {
      const t = tabs.find(x => x.getAttribute("aria-selected") === "true");
      if (!t || !ink) return;
      ink.style.left = `${t.offsetLeft}px`;
      ink.style.width = `${t.offsetWidth}px`;
    }
    function select(tab, focus) {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      placeInk();
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", e => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
        if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
    addEventListener("resize", placeInk);
    document.fonts?.ready.then(placeInk);
    placeInk();
  });

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$("details.faq");
  faqs.forEach(d => d.addEventListener("toggle", () => { if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; }); }));

  /* ---------- Copy ---------- */
  $$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Copied to clipboard"); }
    catch { toast(b.dataset.copy); }
  }));

  /* ---------- Service filters ---------- */
  const filterBtns = $$("[data-filter]");
  filterBtns.forEach(btn => btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    filterBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    $$("#services .service-card").forEach(card => {
      const show = f === "all" || card.dataset.cat === f;
      card.classList.toggle("is-hidden", !show);
      card.classList.remove("is-shown");
      if (show) { void card.offsetWidth; card.classList.add("is-shown"); card.classList.add("is-in"); }
    });
  }));

  /* ---------- Plan state (shared across pages) ---------- */
  const SERVICE_KEY = "ma-plan-services";
  // Saved plans can hold ids from older versions of the site: the three care programs
  // became one service, and anything no longer offered is dropped.
  const RENAMED = { "chronic-care-management": "care-management", "remote-patient-monitoring": "care-management", "behavioral-health-integration": "care-management" };
  const known = new Set((document.body.dataset.services || "").split(",").filter(Boolean));
  const saved = store.get(SERVICE_KEY, []);
  const plan = new Set((Array.isArray(saved) ? saved : []).map(id => RENAMED[id] || id).filter(id => !known.size || known.has(id)));
  store.set(SERVICE_KEY, [...plan]);
  const planner = $("#planner");
  const serviceNames = new Map();
  $$('input[name="service"]', planner || document).forEach(i => serviceNames.set(i.value, i.closest(".choice").querySelector("b").textContent));
  $$(".service-card").forEach(c => { if (!serviceNames.has(c.dataset.id)) serviceNames.set(c.dataset.id, $("h3", c).textContent); });

  const tray = $(".plan-tray");
  let plannerVisible = false;
  function syncPlan() {
    store.set(SERVICE_KEY, [...plan]);
    $$("[data-add]").forEach(btn => {
      const on = plan.has(btn.dataset.add);
      btn.setAttribute("aria-pressed", String(on));
      const lbl = $(".add-lbl", btn);
      if (lbl) lbl.textContent = on ? (btn.dataset.go ? "Added · view my plan" : "Added to plan") : "Add to my plan";
      btn.closest(".service-card")?.classList.toggle("is-selected", on);
    });
    $$('input[name="service"]', planner || document).forEach(i => { i.checked = plan.has(i.value); });
    if (tray) {
      $(".tray-count b", tray).textContent = plan.size;
      $(".tray-count", tray).lastChild.textContent = plan.size === 1 ? " service in your plan" : " services in your plan";
      tray.hidden = plan.size === 0 || plannerVisible || inEndZone;
    }
    renderSummary();
  }
  $$("[data-add]").forEach(btn => btn.addEventListener("click", () => {
    const id = btn.dataset.add;
    if (btn.dataset.go && plan.has(id)) { location.href = btn.dataset.go; return; }
    if (plan.has(id)) { plan.delete(id); toast("Removed from your plan"); }
    else { plan.add(id); toast("Added to your plan"); }
    syncPlan();
  }));
  const planSection = $("#plan");
  if (planSection && tray) {
    new IntersectionObserver(([en]) => { plannerVisible = en.isIntersecting; tray.hidden = plan.size === 0 || plannerVisible || inEndZone; syncFloaters(); }, { threshold: .05 }).observe(planSection);
  }

  /* ---------- Floating contact visibility ---------- */
  const floaters = $(".floaters");
  const phone = matchMedia("(max-width: 720px)");
  // On phones, also hide them while the form is on screen: they sat on top of its Continue button.
  function syncFloaters() { floaters?.classList.toggle("is-hidden", inEndZone || (plannerVisible && phone.matches)); }
  const endZones = [$("#contact"), $(".site-footer")].filter(Boolean);
  let inEndZone = false;
  if (floaters && endZones.length) {
    const seen = new Set();
    const zoneIO = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
      inEndZone = seen.size > 0;
      syncFloaters();
      if (tray) tray.hidden = plan.size === 0 || plannerVisible || inEndZone;
    }, { threshold: .1 });
    endZones.forEach(z => zoneIO.observe(z));
  }

  /* ---------- Summary ---------- */
  const labelsFor = name => $$(`input[name="${name}"]:checked`, planner || document).map(i => i.closest(".choice").querySelector("b").textContent);
  function setSum(key, text) {
    const dd = $(`[data-sum="${key}"]`);
    if (!dd) return;
    const value = text || "Not selected yet";
    if (dd.textContent !== value) {
      dd.textContent = value;
      dd.classList.toggle("is-empty", !text);
      dd.classList.remove("flash"); void dd.offsetWidth; if (text) dd.classList.add("flash");
    }
  }
  function renderSummary() {
    if (!planner) return;
    const practices = labelsFor("practice");
    setSum("practice", practices.length > 2 ? `${practices.slice(0, 2).join(", ")} +${practices.length - 2}` : practices.join(", "));
    ["collections", "providers", "situation", "payment"].forEach(n => setSum(n, labelsFor(n)[0]));
    const chips = $(".sum-chips");
    const ids = [...plan];
    $(".sum-count").textContent = ids.length;
    chips.innerHTML = "";
    ids.forEach(id => {
      const li = document.createElement("li");
      li.textContent = serviceNames.get(id) || id;
      const x = document.createElement("button");
      x.type = "button";
      x.setAttribute("aria-label", `Remove ${li.textContent}`);
      x.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-x"/></svg>';
      x.addEventListener("click", () => { plan.delete(id); syncPlan(); });
      li.append(x);
      chips.append(li);
    });
  }

  /* ---------- Wizard ---------- */
  if (planner) {
    const panels = $$(".wz-panel", planner);
    const total = panels.length;
    const dots = $$("[data-step-dot]", planner);
    const prevBtn = $("[data-prev]", planner);
    const nextBtn = $("[data-next]", planner);
    const submitBtn = $("[data-submit]", planner);
    const errEl = $(".wz-error", planner);
    const countEl = $(".wz-count b", planner);
    const done = $(".wz-done", planner);
    let current = 1, maxVisited = 1, token = null, sending = false;
    const required = { 1: "practice", 5: "service" };

    const panel = n => panels[n - 1];
    const answered = n => {
      if (n === 7) return ["name", "email", "organization"].every(f => planner.elements[f].value.trim());
      return $$("input:checked", panel(n)).length > 0;
    };
    function updateNext() {
      const optional = !required[current] && current < total;
      nextBtn.innerHTML = (optional && !answered(current) ? "Skip for now " : "Continue ") + '<svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
    }
    function show(n, { focus = true } = {}) {
      const dir = n < current ? -1 : 1;
      current = n;
      maxVisited = Math.max(maxVisited, n);
      panels.forEach((p, i) => { p.hidden = i !== n - 1; p.classList.toggle("back", dir < 0); });
      dots.forEach((d, i) => {
        const s = i + 1;
        d.classList.toggle("is-current", s === n);
        d.classList.toggle("is-done", s !== n && s <= maxVisited && answered(s));
        $("button", d).disabled = s > maxVisited;
        $("button", d).setAttribute("aria-label", `Step ${s}: ${$("em", d).textContent}${s === n ? " (current)" : ""}`);
      });
      planner.style.setProperty("--progress", `${(n / total) * 100}%`);
      $(".wz-bar span", planner).style.width = `${(n / total) * 100}%`;
      countEl.textContent = n;
      prevBtn.disabled = n === 1;
      nextBtn.hidden = n === total;
      submitBtn.hidden = n !== total;
      errEl.textContent = "";
      updateNext();
      if (focus) {
        const top = planner.getBoundingClientRect().top;
        const headerH = $(".site-header")?.offsetHeight || 70;
        if (top < headerH || top > innerHeight * .4) planner.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        const first = $("input, textarea", panel(n));
        setTimeout(() => (n === total ? first : $("legend", panel(n)))?.focus?.({ preventScroll: true }), 60);
      }
    }
    $$("legend", planner).forEach(l => l.tabIndex = -1);

    function validate(n) {
      if (required[n] && !answered(n)) {
        errEl.textContent = n === 1 ? "Please choose at least one practice type to continue." : "Please choose at least one service to continue.";
        errEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        return false;
      }
      if (n === total) {
        const f = planner.elements;
        const bad = [];
        ["name", "organization"].forEach(k => { if (!f[k].value.trim()) bad.push(f[k]); });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
        ["name", "email", "organization"].forEach(k => f[k].setAttribute("aria-invalid", String(bad.includes(f[k]))));
        if (bad.length) { errEl.textContent = "Please add your name, a valid work email and your practice name."; bad[0].focus(); return false; }
      }
      return true;
    }

    nextBtn.addEventListener("click", () => { if (validate(current)) show(current + 1); });
    prevBtn.addEventListener("click", () => show(Math.max(1, current - 1)));
    dots.forEach((d, i) => $("button", d).addEventListener("click", () => show(i + 1)));

    planner.addEventListener("change", e => {
      const t = e.target;
      if (t.name === "service") { t.checked ? plan.add(t.value) : plan.delete(t.value); syncPlan(); }
      else renderSummary();
      errEl.textContent = "";
      updateNext();
    });
    planner.addEventListener("input", e => { if (e.target.matches("input, textarea")) e.target.removeAttribute("aria-invalid"); });
    planner.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio])") && current < total) { e.preventDefault(); nextBtn.click(); }
    });

    // Shortcuts from other sections
    $$("[data-goto-step]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const n = Number(a.dataset.gotoStep);
      maxVisited = Math.max(maxVisited, n);
      show(n);
    }));
    $$("[data-prefill]").forEach(a => a.addEventListener("click", () => {
      const m = planner.elements.message;
      if (!m.value) m.value = "I’d like to request the complimentary workflow review.";
    }));

    function summaryText(d) {
      const pick = n => labelsFor(n).join(", ") || "Not specified";
      return [
        `Name: ${d.name}`, `Practice: ${d.organization}`, `Email: ${d.email}`, d.phone ? `Phone: ${d.phone}` : "",
        "", `Practice type: ${pick("practice")}`, `Monthly collections: ${pick("collections")}`, `Providers: ${pick("providers")}`,
        `Current situation: ${pick("situation")}`, `Services: ${[...plan].map(id => serviceNames.get(id)).join(", ")}`,
        `Payment model: ${pick("payment")}`, "", d.message ? `Notes: ${d.message}` : "",
      ].filter((l, i, a) => l || (a[i - 1] && a[i - 1] !== "")).join("\n");
    }
    function finish(ref, viaEmail) {
      planner.classList.add("is-complete");
      errEl.textContent = "";
      done.hidden = false;
      $(".done-text", done).textContent = viaEmail
        ? `Your email app should open with your plan details ready to send. If it doesn’t, email ${EMAIL} and I’ll take it from there.`
        : `I’ll review your practice details and reply personally to ${planner.elements.email.value.trim()} with next steps.`;
      $(".done-ref", done).innerHTML = ref ? `Reference <b>${ref}</b>` : "";
      done.focus();
      planner.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }

    planner.addEventListener("submit", async e => {
      e.preventDefault();
      if (sending) return;
      for (const n of [1, 5]) if (!answered(n)) { show(n); validate(n); return; }
      if (!validate(total)) return;
      const f = planner.elements;
      const data = {
        name: f.name.value.trim(), email: f.email.value.trim(), organization: f.organization.value.trim(),
        phone: f.phone.value.trim(), message: f.message.value.trim(), website: f.website?.value || "",
        practices: $$('input[name="practice"]:checked', planner).map(i => i.value),
        services: [...plan],
        collections: labelsFor("collections")[0] || "", providers: labelsFor("providers")[0] || "",
        situation: labelsFor("situation")[0] || "", payment: $('input[name="payment"]:checked', planner)?.value || "",
      };
      token ||= [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
      sending = true;
      const label = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      const mailto = () => {
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Service plan request: ${data.organization}`)}&body=${encodeURIComponent(summaryText(data))}`;
        finish(null, true);
      };
      try {
        const res = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, token }) });
        const body = await res.json().catch(() => ({}));
        if (res.ok && body.reference) { finish(body.reference, false); }
        else if ([404, 405, 501, 503].includes(res.status) || !res.headers.get("content-type")?.includes("json")) { mailto(); }
        else { errEl.textContent = body.error || "Something went wrong. Please try again or email me directly."; }
      } catch {
        mailto();
      } finally {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = label;
      }
    });

    $("[data-restart]", planner)?.addEventListener("click", () => {
      planner.reset();
      plan.clear();
      token = null;
      maxVisited = 1;
      planner.classList.remove("is-complete");
      done.hidden = true;
      syncPlan();
      show(1);
    });

    show(1, { focus: false });
  }

  syncPlan();
})();
