/* ==========================================================================
   Worthii · 值得么 2.1 — Interactive Gallery, 5-Lang Switcher, Opt-In Vinyl
   Audio Engine, Planned-Channel Popover, Calculator & Lightbox Controller
   ========================================================================== */

(function () {
  "use strict";

  var SUPPORTED = ["zh-Hans", "en", "ko", "ja", "zh-Hant"];
  var STORAGE_LANG = "worthii_site_lang_v21";
  var STORAGE_TRACK = "worthii_site_track_v21";
  var ROOT = document.documentElement.getAttribute("data-root") || ".";
  var PAGE = document.documentElement.getAttribute("data-page") || "home";

  var TRACKS = [
    { id: "dawn", src: "/assets/audio/atelier-dawn.mp3", cover: "/assets/vinyl/dawn.webp" },
    { id: "rain", src: "/assets/audio/atelier-rain.mp3", cover: "/assets/vinyl/rain.webp" },
    { id: "dusk", src: "/assets/audio/atelier-dusk.mp3", cover: "/assets/vinyl/dusk.webp" },
    { id: "harp", src: "/assets/audio/atelier-harp.mp3", cover: "/assets/vinyl/harp.webp" }
  ];

  var SCREEN_FILES = [
    "01-hours.webp",
    "02-themes.webp",
    "03-atelier.webp",
    "04-gifts.webp",
    "05-cooling.webp",
    "06-medals.webp"
  ];

  var VERDICT_COMPANIONS = [
    "/assets/companions/shiba-classic.webp",
    "/assets/companions/shiba-haori.webp",
    "/assets/companions/foxy-snow.webp",
    "/assets/companions/capybara-yuzu.webp"
  ];

  var currentLang = "en";
  var activePresetIdx = 1;
  var activeTrackId = "dawn";
  var isAudioOn = false;
  var audioVolume = 0.42;
  var bgAudio = null;
  var sfxDrop = null;
  var sfxStamp = null;
  var webAudioCtx = null;
  var fadeTimer = null;
  var lightboxIndex = 0;
  var lastLightboxTrigger = null;

  function asset(rel) {
    return ROOT + rel;
  }

  function normalizeLang(raw) {
    if (!raw) return null;
    var s = String(raw).trim().toLowerCase().replace(/_/g, "-");
    if (!s) return null;
    if (s === "hant" || s === "tw" || s === "hk" || s === "mo") return "zh-Hant";
    if (s === "hans" || s === "cn" || s === "sg") return "zh-Hans";
    if (s === "jp") return "ja";
    if (s === "kr") return "ko";
    if (s === "zh" || s.indexOf("zh-") === 0) {
      var parts = s.split("-");
      if (
        parts.indexOf("hant") !== -1 ||
        parts.indexOf("tw") !== -1 ||
        parts.indexOf("hk") !== -1 ||
        parts.indexOf("mo") !== -1
      ) {
        return "zh-Hant";
      }
      return "zh-Hans";
    }
    if (s === "ko" || s.indexOf("ko-") === 0) return "ko";
    if (s === "ja" || s.indexOf("ja-") === 0) return "ja";
    if (s === "en" || s.indexOf("en-") === 0) return "en";
    return null;
  }

  function detectSystemLang() {
    try {
      var candidates = [];
      if (Array.isArray(navigator.languages)) {
        for (var i = 0; i < navigator.languages.length; i++) candidates.push(navigator.languages[i]);
      }
      if (navigator.language) candidates.push(navigator.language);
      if (navigator.userLanguage) candidates.push(navigator.userLanguage);
      for (var j = 0; j < candidates.length; j++) {
        var hit = normalizeLang(candidates[j]);
        if (hit) return hit;
      }
    } catch (_) {}
    return "en";
  }

  function hasExplicitLangOverride() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (normalizeLang(params.get("lang"))) return true;
    } catch (_) {}
    try {
      if (normalizeLang(localStorage.getItem(STORAGE_LANG))) return true;
    } catch (_) {}
    return false;
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = normalizeLang(params.get("lang"));
      if (q) return q;
    } catch (_) {}

    try {
      var saved = normalizeLang(localStorage.getItem(STORAGE_LANG));
      if (saved) return saved;
    } catch (_) {}

    return detectSystemLang();
  }

  function getPack() {
    return (window.WORTHII_I18N && window.WORTHII_I18N[currentLang]) || window.WORTHII_I18N["en"];
  }

  /* ========================================================================
     Opt-In Vinyl Audio Engine (Strictly Default MUTED on Page Load)
     ======================================================================== */

  function ensureAudioObjects() {
    if (!bgAudio) {
      bgAudio = new Audio();
      bgAudio.loop = true;
      bgAudio.preload = "none";
      bgAudio.volume = 0;
    }
    if (!sfxDrop) {
      sfxDrop = new Audio(asset("/assets/audio/sfx-vinyl-drop.mp3"));
      sfxDrop.preload = "none";
      sfxDrop.volume = 0.28;
    }
    if (!sfxStamp) {
      sfxStamp = new Audio(asset("/assets/audio/sfx-ceramic-stamp.mp3"));
      sfxStamp.preload = "none";
      sfxStamp.volume = 0.22;
    }
  }

  function playCeramicChime(stepIdx) {
    if (!isAudioOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!webAudioCtx) webAudioCtx = new Ctx();
      if (webAudioCtx.state === "suspended") webAudioCtx.resume();
      var notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      var freq = notes[Math.abs(stepIdx || 0) % notes.length];
      var now = webAudioCtx.currentTime;
      var osc = webAudioCtx.createOscillator();
      var gain = webAudioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(gain);
      gain.connect(webAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch (_) {}
  }

  function playStampSfx(stepIdx) {
    if (!isAudioOn) return;
    try {
      ensureAudioObjects();
      sfxStamp.currentTime = 0;
      sfxStamp.play().catch(function () {});
    } catch (_) {}
    playCeramicChime(stepIdx);
  }

  function fadeVolumeTo(target, durationMs, onDone) {
    if (!bgAudio) return;
    if (fadeTimer) clearInterval(fadeTimer);
    var start = bgAudio.volume;
    var steps = 16;
    var step = 0;
    var interval = Math.max(12, Math.round(durationMs / steps));
    fadeTimer = setInterval(function () {
      step++;
      var ratio = step / steps;
      bgAudio.volume = Math.max(0, Math.min(1, start + (target - start) * ratio));
      if (step >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (onDone) onDone();
      }
    }, interval);
  }

  function getTrackObj(id) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === id) return TRACKS[i];
    }
    return TRACKS[0];
  }

  function startTrack(trackId, withNeedleDrop) {
    ensureAudioObjects();
    var tr = getTrackObj(trackId);
    activeTrackId = tr.id;
    try { localStorage.setItem(STORAGE_TRACK, activeTrackId); } catch (_) {}

    var desiredSrc = asset(tr.src);
    if (bgAudio.getAttribute("data-track") !== tr.id) {
      bgAudio.setAttribute("data-track", tr.id);
      bgAudio.src = desiredSrc;
      bgAudio.load();
    }

    if (withNeedleDrop) {
      try {
        sfxDrop.currentTime = 0;
        sfxDrop.play().catch(function () {});
      } catch (_) {}
    }

    bgAudio.volume = 0.01;
    isAudioOn = true;
    syncAudioUI();

    var p = bgAudio.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        fadeVolumeTo(audioVolume, 520);
      }).catch(function () {
        isAudioOn = false;
        syncAudioUI();
      });
    } else {
      fadeVolumeTo(audioVolume, 520);
    }
  }

  function stopAudio() {
    if (!bgAudio) {
      isAudioOn = false;
      syncAudioUI();
      return;
    }
    isAudioOn = false;
    syncAudioUI();
    fadeVolumeTo(0, 260, function () {
      if (!isAudioOn && bgAudio) {
        bgAudio.pause();
      }
    });
  }

  function toggleAudio() {
    if (isAudioOn) {
      stopAudio();
    } else {
      startTrack(activeTrackId, true);
    }
  }

  function syncAudioUI() {
    var pack = getPack();
    var tr = getTrackObj(activeTrackId);
    var trCopy = pack.audio.tracks[tr.id] || { title: tr.id, mood: "" };

    var toggleBtn = document.getElementById("audio-toggle-btn");
    var labelEl = document.getElementById("audio-label");
    var miniImg = document.getElementById("vinyl-mini-art");
    var heroAudioBtn = document.getElementById("hero-audio-btn");
    var heroAudioText = document.getElementById("hero-audio-text");

    if (toggleBtn) {
      toggleBtn.classList.toggle("playing", isAudioOn);
      toggleBtn.setAttribute("aria-pressed", isAudioOn ? "true" : "false");
    }
    if (labelEl) {
      labelEl.textContent = isAudioOn ? trCopy.title : pack.audio.mutedLabel;
    }
    if (miniImg) {
      miniImg.src = asset(tr.cover);
    }
    if (heroAudioBtn) {
      heroAudioBtn.setAttribute("aria-pressed", isAudioOn ? "true" : "false");
    }
    if (heroAudioText) {
      heroAudioText.textContent = isAudioOn ? pack.audio.heroBtnPlaying : pack.audio.heroBtnMuted;
    }

    document.querySelectorAll("[data-track-pick]").forEach(function (el) {
      var id = el.getAttribute("data-track-pick");
      var active = id === activeTrackId;
      el.classList.toggle("active", active);
      el.classList.toggle("playing", active && isAudioOn);
      el.setAttribute("aria-pressed", active && isAudioOn ? "true" : "false");
    });
  }

  function initAudioControls() {
    try {
      var savedTrack = localStorage.getItem(STORAGE_TRACK);
      if (savedTrack && TRACKS.some(function (t) { return t.id === savedTrack; })) {
        activeTrackId = savedTrack;
      }
    } catch (_) {}

    var toggleBtn = document.getElementById("audio-toggle-btn");
    var drawerBtn = document.getElementById("audio-drawer-btn");
    var drawer = document.getElementById("audio-drawer");
    var volInput = document.getElementById("audio-volume");
    var heroAudioBtn = document.getElementById("hero-audio-btn");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", toggleAudio);
    }
    if (heroAudioBtn) {
      heroAudioBtn.addEventListener("click", toggleAudio);
    }

    if (drawerBtn && drawer) {
      drawerBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var next = !drawer.classList.contains("open");
        drawer.classList.toggle("open", next);
        drawerBtn.setAttribute("aria-expanded", next ? "true" : "false");
      });

      document.addEventListener("click", function (ev) {
        if (!drawer.classList.contains("open")) return;
        if (!drawer.contains(ev.target) && ev.target !== drawerBtn) {
          drawer.classList.remove("open");
          drawerBtn.setAttribute("aria-expanded", "false");
        }
      });

      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && drawer.classList.contains("open")) {
          drawer.classList.remove("open");
          drawerBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    document.querySelectorAll("[data-track-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-track-pick");
        if (isAudioOn && id === activeTrackId) {
          stopAudio();
        } else {
          startTrack(id, true);
        }
      });
    });

    if (volInput) {
      volInput.value = String(Math.round(audioVolume * 100));
      volInput.addEventListener("input", function () {
        audioVolume = Math.max(0.05, Math.min(1, (parseFloat(volInput.value) || 42) / 100));
        if (bgAudio && isAudioOn) bgAudio.volume = audioVolume;
      });
    }
  }

  /* ========================================================================
     Accessible Planned-Channel Tooltip (Hover + Keyboard Focus + Mobile Tap)
     ======================================================================== */

  function clampTooltip(anchor) {
    var tip = anchor.querySelector(".planned-tooltip");
    if (!tip) return;
    tip.style.setProperty("--shift-x", "-50%");
    tip.style.setProperty("--arrow-left", "50%");
    var rect = tip.getBoundingClientRect();
    var pad = 14;
    var vw = window.innerWidth;
    var dx = 0;
    if (rect.left < pad) dx = pad - rect.left;
    else if (rect.right > vw - pad) dx = (vw - pad) - rect.right;
    if (dx !== 0) {
      tip.style.setProperty("--shift-x", "calc(-50% + " + Math.round(dx) + "px)");
      tip.style.setProperty("--arrow-left", "calc(50% - " + Math.round(dx) + "px)");
    }
  }

  function initPlannedTooltips() {
    var anchors = Array.from(document.querySelectorAll(".planned-anchor"));
    if (!anchors.length) return;

    function closeAll(except) {
      anchors.forEach(function (a) {
        if (a !== except) {
          a.classList.remove("is-open");
          var b = a.querySelector(".channel-btn.planned");
          if (b) b.setAttribute("aria-expanded", "false");
        }
      });
    }

    anchors.forEach(function (anchor) {
      var btn = anchor.querySelector(".channel-btn.planned");
      if (!btn) return;

      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var willOpen = !anchor.classList.contains("is-open");
        closeAll(anchor);
        anchor.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (willOpen) clampTooltip(anchor);
        playStampSfx(2);
      });

      anchor.addEventListener("mouseenter", function () {
        clampTooltip(anchor);
      });

      btn.addEventListener("focus", function () {
        clampTooltip(anchor);
      });
    });

    document.addEventListener("click", function (ev) {
      var hit = anchors.some(function (a) { return a.contains(ev.target); });
      if (!hit) closeAll(null);
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeAll(null);
    });

    window.addEventListener("resize", function () {
      anchors.forEach(function (a) {
        if (a.classList.contains("is-open")) clampTooltip(a);
      });
    });
  }

  /* ========================================================================
     Interactive Life-Cost Calculator
     ======================================================================== */

  function formatNumber(n) {
    try {
      return Math.round(n).toLocaleString();
    } catch (_) {
      return String(Math.round(n));
    }
  }

  function resetCalculatorForLocale() {
    var pack = getPack();
    var h = pack.home;
    var priceEl = document.getElementById("calc-price");
    var salaryEl = document.getElementById("calc-salary");
    var daysEl = document.getElementById("calc-days");
    var sym1 = document.getElementById("calc-sym-price");
    var sym2 = document.getElementById("calc-sym-salary");
    var presetWrap = document.getElementById("calc-presets");
    if (!priceEl || !salaryEl || !daysEl || !presetWrap) return;

    if (sym1) sym1.textContent = h.currencySymbol;
    if (sym2) sym2.textContent = h.currencySymbol;

    salaryEl.value = String(h.defaultSalary);
    daysEl.value = String(h.defaultDays);
    var preset = h.presets[activePresetIdx] || h.presets[1];
    priceEl.value = String(preset.price);

    presetWrap.innerHTML = "";
    h.presets.forEach(function (p, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "preset-btn" + (idx === activePresetIdx ? " active" : "");
      b.textContent = h.currencySymbol + formatNumber(p.price) + " · " + p.name;
      b.addEventListener("click", function () {
        activePresetIdx = idx;
        presetWrap.querySelectorAll(".preset-btn").forEach(function (x, j) {
          x.classList.toggle("active", j === idx);
        });
        priceEl.value = String(p.price);
        updateCalculator();
        playStampSfx(idx);
      });
      presetWrap.appendChild(b);
    });

    updateCalculator();
  }

  function updateCalculator() {
    var pack = getPack();
    var h = pack.home;
    var priceEl = document.getElementById("calc-price");
    var salaryEl = document.getElementById("calc-salary");
    var daysEl = document.getElementById("calc-days");
    var outMain = document.getElementById("calc-out-main");
    var outSub = document.getElementById("calc-out-sub");
    var outBar = document.getElementById("calc-out-bar");
    var outVerdict = document.getElementById("calc-out-verdict");
    var outAvatar = document.getElementById("calc-out-avatar");
    if (!priceEl || !salaryEl || !daysEl || !outMain) return;

    var price = Math.max(0, parseFloat(priceEl.value) || 0);
    var salary = Math.max(100, parseFloat(salaryEl.value) || h.defaultSalary);
    var daysPerMonth = Math.max(1, Math.min(31, parseFloat(daysEl.value) || h.defaultDays));
    var hourly = salary / (daysPerMonth * 8);
    var hours = price / hourly;
    var workdays = hours / 8;
    var pct = (price / salary) * 100;

    if (hours < 1) {
      outMain.textContent = Math.max(1, Math.round(hours * 60)) + " " + h.minUnit;
    } else {
      var wholeH = Math.floor(hours);
      var remM = Math.round((hours - wholeH) * 60);
      if (wholeH < 24 && remM > 0 && remM < 60) {
        outMain.textContent = wholeH + " " + h.hourUnit + " " + remM + " " + h.minUnit;
      } else {
        outMain.textContent = hours.toFixed(1) + " " + h.hourUnit;
      }
    }

    var hourlyStr = hourly >= 100 ? formatNumber(hourly) : hourly.toFixed(1);
    if (outSub) {
      outSub.textContent = h.detailTpl
        .replace("{days}", workdays.toFixed(1))
        .replace("{pct}", pct.toFixed(1))
        .replace("{sym}", h.currencySymbol)
        .replace("{hourly}", hourlyStr);
    }

    if (outBar) {
      var fill = Math.min(100, Math.max(5, pct * 1.45));
      outBar.style.width = fill.toFixed(1) + "%";
    }

    var tier = 0;
    if (hours < 2) tier = 0;
    else if (hours < 16) tier = 1;
    else if (hours < 40) tier = 2;
    else tier = 3;

    if (outVerdict) outVerdict.textContent = h.verdicts[tier];
    if (outAvatar) outAvatar.src = asset(VERDICT_COMPANIONS[tier]);
  }

  function initCalculatorEvents() {
    var priceEl = document.getElementById("calc-price");
    var salaryEl = document.getElementById("calc-salary");
    var daysEl = document.getElementById("calc-days");
    if (!priceEl || !salaryEl || !daysEl) return;

    priceEl.addEventListener("input", function () {
      document.querySelectorAll("#calc-presets .preset-btn").forEach(function (b) {
        b.classList.remove("active");
      });
      updateCalculator();
    });
    salaryEl.addEventListener("input", updateCalculator);
    daysEl.addEventListener("input", updateCalculator);
  }

  /* ========================================================================
     4-Tab Kyoto-Watercolor Gallery & Subtle Porcelain Tilt
     ======================================================================== */

  function initCraftTabs() {
    var tabs = Array.from(document.querySelectorAll(".craft-tab[data-tab]"));
    var panels = Array.from(document.querySelectorAll(".craft-panel[data-panel]"));
    if (!tabs.length) return;

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("data-tab");
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-panel") === target);
        });
        playStampSfx(idx);
      });
    });

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    document.querySelectorAll(".art-card").forEach(function (card) {
      card.addEventListener("mousemove", function (ev) {
        var r = card.getBoundingClientRect();
        var rx = ((ev.clientY - r.top) / r.height - 0.5) * -5;
        var ry = ((ev.clientX - r.left) / r.width - 0.5) * 6;
        card.style.transform = "perspective(720px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ========================================================================
     Localized Screenshot Gallery & Accessible Fullscreen Lightbox
     ======================================================================== */

  function renderLightbox() {
    var pack = getPack();
    var sc = pack.home.screens[lightboxIndex];
    var img = document.getElementById("lightbox-img");
    var title = document.getElementById("lightbox-title");
    var desc = document.getElementById("lightbox-desc");
    var counter = document.getElementById("lightbox-counter");
    if (!sc || !img) return;
    img.src = asset("/assets/screens/" + currentLang + "/" + SCREEN_FILES[lightboxIndex]);
    img.alt = sc.title;
    if (title) title.textContent = sc.title;
    if (desc) desc.textContent = sc.desc;
    if (counter) counter.textContent = "WORTHII 2.1 · " + (lightboxIndex + 1) + " / " + SCREEN_FILES.length;
  }

  function openLightbox(idx, trigger) {
    var lb = document.getElementById("lightbox");
    if (!lb) return;
    lightboxIndex = (idx + SCREEN_FILES.length) % SCREEN_FILES.length;
    lastLightboxTrigger = trigger || null;
    renderLightbox();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var closeBtn = document.getElementById("lightbox-close");
    if (closeBtn) closeBtn.focus();
    playStampSfx(idx);
  }

  function closeLightbox() {
    var lb = document.getElementById("lightbox");
    if (!lb || !lb.classList.contains("open")) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === "function") {
      lastLightboxTrigger.focus();
    }
  }

  function stepLightbox(delta) {
    lightboxIndex = (lightboxIndex + delta + SCREEN_FILES.length) % SCREEN_FILES.length;
    renderLightbox();
    playStampSfx(lightboxIndex);
  }

  function initLightbox() {
    var cards = Array.from(document.querySelectorAll(".screen-card[data-screen-idx]"));
    var lb = document.getElementById("lightbox");
    if (!cards.length || !lb) return;

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        var idx = parseInt(card.getAttribute("data-screen-idx"), 10) || 0;
        openLightbox(idx, card);
      });
    });

    var closeBtn = document.getElementById("lightbox-close");
    var prevBtn = document.getElementById("lightbox-prev");
    var nextBtn = document.getElementById("lightbox-next");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { stepLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { stepLightbox(1); });

    lb.addEventListener("click", function (ev) {
      if (ev.target === lb) closeLightbox();
    });

    var startX = null;
    lb.addEventListener("touchstart", function (ev) {
      if (ev.touches && ev.touches.length === 1) startX = ev.touches[0].clientX;
    }, { passive: true });
    lb.addEventListener("touchend", function (ev) {
      if (startX === null || !ev.changedTouches || !ev.changedTouches.length) return;
      var dx = ev.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 46) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener("keydown", function (ev) {
      if (!lb.classList.contains("open")) return;
      if (ev.key === "Escape") closeLightbox();
      else if (ev.key === "ArrowLeft") stepLightbox(-1);
      else if (ev.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ========================================================================
     Copy Helpers (Email, Douyin ID, Press Pitch & Highlights)
     ======================================================================== */

  function copyStringToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function showToast(el, msg) {
    if (!el) return;
    el.textContent = msg;
    if (el._toastTimer) clearTimeout(el._toastTimer);
    el._toastTimer = setTimeout(function () {
      el.textContent = "";
    }, 3200);
  }

  function initCopyEmail() {
    document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var email = btn.getAttribute("data-copy-email") || "moyuziya@163.com";
        var feedbackId = btn.getAttribute("data-feedback-target") || "copy-feedback";
        var feedback = document.getElementById(feedbackId);
        var pack = getPack();
        var msg = email;
        if (PAGE === "privacy" && pack.privacy) msg = pack.privacy.copiedMsg;
        else if (PAGE === "support" && pack.support) msg = pack.support.copiedMsg;
        else if (PAGE === "press" && pack.press) msg = pack.press.copiedEmail;
        copyStringToClipboard(email, function () {
          showToast(feedback, msg);
        });
        playStampSfx(3);
      });
    });

    document.querySelectorAll("[data-copy-douyin]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-copy-douyin") || "990588775";
        var pack = getPack();
        var msg = (pack.footer && pack.footer.douyinCopied) || id;
        var strip = btn.closest(".social-hub-strip");
        var toast = strip ? strip.querySelector(".social-copy-toast") : null;
        copyStringToClipboard(id, function () {
          btn.classList.add("is-copied");
          showToast(toast, msg);
          setTimeout(function () { btn.classList.remove("is-copied"); }, 2200);
        });
        playStampSfx(2);
      });
    });

    document.querySelectorAll("[data-copy-pitch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pack = getPack();
        if (!pack.press) return;
        var toast = document.getElementById("press-pitch-feedback");
        copyStringToClipboard(pack.press.pitchText, function () {
          showToast(toast, pack.press.copiedPitch);
        });
        playStampSfx(1);
      });
    });

    document.querySelectorAll("[data-copy-angles]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pack = getPack();
        if (!pack.press || !pack.press.angles) return;
        var text = pack.press.angles.map(function (a, i) {
          return (i + 1) + ". " + a.lead + " " + a.text;
        }).join("\n");
        var toast = document.getElementById("press-pitch-feedback");
        copyStringToClipboard(text, function () {
          showToast(toast, pack.press.copiedAngles);
        });
        playStampSfx(4);
      });
    });
  }

  /* ========================================================================
     Live 2.1 Video Preview Controller (Locale Reel Swap + BGM Auto-Pause)
     ======================================================================== */

  function bindVideoAudioGuard(video) {
    if (!video || video.getAttribute("data-bgm-guarded") === "1") return;
    video.setAttribute("data-bgm-guarded", "1");
    var pauseBgmIfUnmuted = function () {
      if (!video.paused && !video.muted && video.volume > 0 && isAudioOn) {
        stopAudio();
      }
    };
    video.addEventListener("play", pauseBgmIfUnmuted);
    video.addEventListener("volumechange", pauseBgmIfUnmuted);
  }

  function initPreviewVideos() {
    document.querySelectorAll("video").forEach(bindVideoAudioGuard);
  }

  function syncPreviewVideoForLocale(pack) {
    var video = document.getElementById("preview-video");
    var source = document.getElementById("preview-video-src");
    var reelBadge = document.getElementById("preview-reel-label");
    if (!video || !source || !pack.home || !pack.home.preview) return;

    var isZh = currentLang === "zh-Hans" || currentLang === "zh-Hant";
    var nextSrc = asset(isZh ? "/assets/video/preview-zh.mp4" : "/assets/video/preview-en.mp4");
    var nextPoster = asset(isZh ? "/assets/video/preview-zh-poster.webp" : "/assets/video/preview-en-poster.webp");

    if (video.getAttribute("poster") !== nextPoster) {
      video.setAttribute("poster", nextPoster);
    }
    if (source.getAttribute("src") !== nextSrc) {
      var wasPlaying = !video.paused;
      source.setAttribute("src", nextSrc);
      video.load();
      if (wasPlaying) {
        video.play().catch(function () {});
      }
    }
    if (reelBadge) {
      reelBadge.textContent = isZh ? pack.home.preview.reelZh : pack.home.preview.reelEn;
    }
  }

  /* ========================================================================
     Scroll Reveal Observer
     ======================================================================== */

  function initReveal() {
    var nodes = Array.from(document.querySelectorAll(".reveal"));
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("in-view"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    nodes.forEach(function (n) { obs.observe(n); });
  }

  /* ========================================================================
     5-Language Full-Site Rendering Engine
     ======================================================================== */

  function setText(sel, value) {
    if (value === undefined || value === null) return;
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = value; });
  }

  function setHtml(sel, value) {
    if (value === undefined || value === null) return;
    document.querySelectorAll(sel).forEach(function (el) { el.innerHTML = value; });
  }

  function renderSharedChrome(pack) {
    setText("[data-i18n='brandName']", pack.brandName);
    setText("[data-i18n='brandSub']", pack.brandSub);
    setText("[data-i18n='nav.home']", pack.nav.home);
    setText("[data-i18n='nav.press']", pack.nav.press);
    setText("[data-i18n='nav.support']", pack.nav.support);
    setText("[data-i18n='nav.privacy']", pack.nav.privacy);

    setText("[data-i18n='audio.drawerTitle']", pack.audio.drawerTitle);
    setText("[data-i18n='audio.drawerHint']", pack.audio.drawerHint);
    setText("[data-i18n='audio.volume']", pack.audio.volume);

    TRACKS.forEach(function (tr) {
      var tc = pack.audio.tracks[tr.id];
      if (!tc) return;
      setText("[data-track-title='" + tr.id + "']", tc.title);
      setText("[data-track-mood='" + tr.id + "']", tc.mood);
    });

    setText("[data-i18n='channels.globalSmall']", pack.channels.globalSmall);
    setText("[data-i18n='channels.globalMain']", pack.channels.globalMain);
    setText("[data-i18n='channels.cnSmall']", pack.channels.cnSmall);
    setText("[data-i18n='channels.cnMain']", pack.channels.cnMain);
    setText("[data-i18n='channels.macSmall']", pack.channels.macSmall);
    setText("[data-i18n='channels.macMain']", pack.channels.macMain);
    setText("[data-i18n='channels.macBadge']", pack.channels.macBadge);
    setText("[data-i18n='channels.macTipTitle']", pack.channels.macTipTitle);
    setText("[data-i18n='channels.macTipBody']", pack.channels.macTipBody);

    setText("[data-i18n='footer.copy']", pack.footer.copy);
    setText("[data-i18n='footer.tagline']", pack.footer.tagline);
    setText("[data-i18n='footer.home']", pack.footer.home);
    setText("[data-i18n='footer.press']", pack.footer.press);
    setText("[data-i18n='footer.support']", pack.footer.support);
    setText("[data-i18n='footer.privacy']", pack.footer.privacy);
    setText("[data-i18n='footer.eula']", pack.footer.eula);
    setText("[data-i18n='footer.contact']", pack.footer.contact);
    setText("[data-i18n='footer.socialLabel']", pack.footer.socialLabel);
    setText("[data-i18n='footer.douyinChip']", pack.footer.douyinChip);

    syncAudioUI();
  }

  function renderHome(pack) {
    var h = pack.home;
    document.title = h.title;
    var metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) metaDesc.setAttribute("content", h.description);

    setText("[data-i18n='home.chip1']", h.chip1);
    setText("[data-i18n='home.chip2']", h.chip2);
    setHtml("[data-i18n='home.heroH1']", h.heroH1);
    setText("[data-i18n='home.heroLead']", h.heroLead);
    setText("[data-i18n='home.heroMetricTitle']", h.heroMetricTitle);
    setText("[data-i18n='home.heroMetricSub']", h.heroMetricSub);

    var trustEl = document.getElementById("hero-trust-strip");
    if (trustEl) {
      trustEl.innerHTML = h.trust.map(function (t) {
        return "<span><i class='trust-dot' aria-hidden='true'></i>" + t + "</span>";
      }).join("");
    }

    setText("[data-i18n='home.calcEyebrow']", h.calcEyebrow);
    setText("[data-i18n='home.calcTitle']", h.calcTitle);
    setText("[data-i18n='home.calcDesc']", h.calcDesc);
    setText("[data-i18n='home.calcPriceLabel']", h.calcPriceLabel);
    setText("[data-i18n='home.calcSalaryLabel']", h.calcSalaryLabel);
    setText("[data-i18n='home.calcDaysLabel']", h.calcDaysLabel);
    setText("[data-i18n='home.calcReadoutLabel']", h.calcReadoutLabel);
    setText("[data-i18n='home.calcScaleLeft']", h.calcScaleLeft);
    setText("[data-i18n='home.calcScaleMid']", h.calcScaleMid);
    setText("[data-i18n='home.calcScaleRight']", h.calcScaleRight);
    resetCalculatorForLocale();

    if (h.preview) {
      setText("[data-i18n='home.preview.eyebrow']", h.preview.eyebrow);
      setText("[data-i18n='home.preview.title']", h.preview.title);
      setText("[data-i18n='home.preview.lead']", h.preview.lead);
      setText("[data-i18n='home.preview.audioHint']", h.preview.audioHint);
      (h.preview.highlights || []).forEach(function (item, idx) {
        setText("[data-preview-title='" + idx + "']", item.title);
        setText("[data-preview-desc='" + idx + "']", item.desc);
      });
      syncPreviewVideoForLocale(pack);
    }

    setText("[data-i18n='home.galleryEyebrow']", h.galleryEyebrow);
    setText("[data-i18n='home.galleryTitle']", h.galleryTitle);
    setText("[data-i18n='home.gallerySub']", h.gallerySub);
    setText("[data-i18n='home.tabs.companions']", h.tabs.companions);
    setText("[data-i18n='home.tabs.gifts']", h.tabs.gifts);
    setText("[data-i18n='home.tabs.medals']", h.tabs.medals);
    setText("[data-i18n='home.tabs.keepsakes']", h.tabs.keepsakes);

    ["companions", "gifts", "medals", "keepsakes"].forEach(function (group) {
      var list = h[group] || [];
      list.forEach(function (item, idx) {
        setText("[data-gallery='" + group + "-" + idx + "-tag']", item.tag);
        setText("[data-gallery='" + group + "-" + idx + "-name']", item.name);
        setText("[data-gallery='" + group + "-" + idx + "-desc']", item.desc);
      });
    });

    setText("[data-i18n='home.vinylEyebrow']", h.vinylEyebrow);
    setText("[data-i18n='home.vinylTitle']", h.vinylTitle);
    setText("[data-i18n='home.vinylSub']", h.vinylSub);
    setText("[data-i18n='home.vinylNote']", h.vinylNote);

    setText("[data-i18n='home.screensEyebrow']", h.screensEyebrow);
    setText("[data-i18n='home.screensTitle']", h.screensTitle);
    setText("[data-i18n='home.screensSub']", h.screensSub);
    setText("[data-i18n='home.zoomHint']", h.zoomHint);

    h.screens.forEach(function (sc, idx) {
      var img = document.getElementById("screen-img-" + idx);
      if (img) {
        img.src = asset("/assets/screens/" + currentLang + "/" + SCREEN_FILES[idx]);
        img.alt = sc.title;
      }
      setText("[data-screen-title='" + idx + "']", sc.title);
      setText("[data-screen-desc='" + idx + "']", sc.desc);
    });

    var lb = document.getElementById("lightbox");
    if (lb && lb.classList.contains("open")) renderLightbox();

    setText("[data-i18n='home.pillarsEyebrow']", h.pillarsEyebrow);
    setText("[data-i18n='home.pillarsTitle']", h.pillarsTitle);
    setText("[data-i18n='home.pillarsSub']", h.pillarsSub);
    h.pillars.forEach(function (p, idx) {
      setText("[data-pillar-title='" + idx + "']", p.title);
      setText("[data-pillar-desc='" + idx + "']", p.desc);
    });

    setText("[data-i18n='home.platformsEyebrow']", h.platformsEyebrow);
    setText("[data-i18n='home.platformsTitle']", h.platformsTitle);
    setHtml("[data-i18n='home.platformsBody']", h.platformsBody);
    setText("[data-i18n='home.watchNote']", h.watchNote);
    setText("[data-i18n='home.sealTop']", h.sealTop);
    setHtml("[data-i18n='home.sealMain']", h.sealMain);
    setHtml("[data-i18n='home.sealSub']", h.sealSub);

    h.editions.forEach(function (ed, idx) {
      setText("[data-edition-title='" + idx + "']", ed.title);
      setText("[data-edition-id='" + idx + "']", ed.id);
      setText("[data-edition-desc='" + idx + "']", ed.desc);
    });

    if (h.portfolio) {
      setText("[data-i18n='home.portfolio.eyebrow']", h.portfolio.eyebrow);
      setText("[data-i18n='home.portfolio.title']", h.portfolio.title);
      setText("[data-i18n='home.portfolio.sub']", h.portfolio.sub);
      setText("[data-i18n='home.portfolio.currentBadge']", h.portfolio.currentBadge);
      setText("[data-i18n='home.portfolio.visitSite']", h.portfolio.visitSite);
      setText("[data-i18n='home.portfolio.appStore']", h.portfolio.appStore);
      setText("[data-i18n='home.portfolio.pressKit']", h.portfolio.pressKit);
      setText("[data-i18n='home.portfolio.watchPreview']", h.portfolio.watchPreview);
      (h.portfolio.items || []).forEach(function (item, idx) {
        setText("[data-portfolio-genre='" + idx + "']", item.genre);
        setText("[data-portfolio-title='" + idx + "']", item.title);
        setText("[data-portfolio-desc='" + idx + "']", item.desc);
      });
    }
  }

  function renderPress(pack) {
    var pr = pack.press;
    if (!pr) return;
    document.title = pr.title;
    var metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) metaDesc.setAttribute("content", pr.description);

    setText("[data-i18n='press.eyebrow']", pr.eyebrow);
    setText("[data-i18n='press.h1']", pr.h1);
    setText("[data-i18n='press.lead']", pr.lead);
    setText("[data-i18n='press.copyEmailBtn']", pr.copyEmailBtn);

    setText("[data-i18n='press.factsEyebrow']", pr.factsEyebrow);
    setText("[data-i18n='press.factsTitle']", pr.factsTitle);
    var factList = document.getElementById("press-fact-list");
    if (factList && pr.facts) {
      factList.innerHTML = pr.facts.map(function (row) {
        return "<div class='fact-row'><dt>" + row.label + "</dt><dd>" + row.html + "</dd></div>";
      }).join("");
    }

    setText("[data-i18n='press.pitchEyebrow']", pr.pitchEyebrow);
    setText("[data-i18n='press.pitchTitle']", pr.pitchTitle);
    setText("[data-i18n='press.pitchLabel']", pr.pitchLabel);
    setText("[data-i18n='press.pitchText']", pr.pitchText);
    setText("[data-i18n='press.copyPitchBtn']", pr.copyPitchBtn);
    setText("[data-i18n='press.anglesLabel']", pr.anglesLabel);
    setText("[data-i18n='press.copyAnglesBtn']", pr.copyAnglesBtn);

    var anglesList = document.getElementById("press-angles-list");
    if (anglesList && pr.angles) {
      anglesList.innerHTML = pr.angles.map(function (a) {
        return "<li><strong>" + a.lead + "</strong> " + a.text + "</li>";
      }).join("");
    }

    setText("[data-i18n='press.assetsEyebrow']", pr.assetsEyebrow);
    setText("[data-i18n='press.assetsTitle']", pr.assetsTitle);
    setText("[data-i18n='press.assetsSub']", pr.assetsSub);
    setText("[data-i18n='press.downloadBtn']", pr.downloadBtn);
    setText("[data-i18n='press.groupCore']", pr.groupCore);
    setText("[data-i18n='press.groupCoreSub']", pr.groupCoreSub);
    setText("[data-i18n='press.groupVideos']", pr.groupVideos);
    setText("[data-i18n='press.groupVideosSub']", pr.groupVideosSub);
    setText("[data-i18n='press.groupArt']", pr.groupArt);
    setText("[data-i18n='press.groupArtSub']", pr.groupArtSub);
    setText("[data-i18n='press.groupScreens']", pr.groupScreens);
    setText("[data-i18n='press.groupScreensSub']", pr.groupScreensSub);

    (pr.coreAssets || []).forEach(function (item, idx) {
      setText("[data-press-core-title='" + idx + "']", item.title);
      setText("[data-press-core-meta='" + idx + "']", item.meta);
    });
    (pr.videoAssets || []).forEach(function (item, idx) {
      setText("[data-press-video-title='" + idx + "']", item.title);
      setText("[data-press-video-desc='" + idx + "']", item.desc);
      setText("[data-press-video-dl='" + idx + "']", item.dl);
    });
    (pr.artAssets || []).forEach(function (item, idx) {
      setText("[data-press-art-title='" + idx + "']", item.title);
      setText("[data-press-art-meta='" + idx + "']", item.meta);
    });

    (pack.home.screens || []).forEach(function (sc, idx) {
      var img = document.getElementById("press-screen-img-" + idx);
      var dl = document.getElementById("press-screen-dl-" + idx);
      var rel = "/assets/screens/" + currentLang + "/" + SCREEN_FILES[idx];
      if (img) {
        img.src = asset(rel);
        img.alt = sc.title;
      }
      if (dl) {
        dl.href = asset(rel);
        dl.setAttribute("download", "worthii-21-" + currentLang + "-" + SCREEN_FILES[idx]);
      }
      setText("[data-press-screen-title='" + idx + "']", sc.title);
      setText("[data-press-screen-meta='" + idx + "']", currentLang + " · " + SCREEN_FILES[idx]);
    });

    setText("[data-i18n='press.rightsEyebrow']", pr.rightsEyebrow);
    setText("[data-i18n='press.rightsTitle']", pr.rightsTitle);
    setText("[data-i18n='press.rightsBoxTitle']", pr.rightsBoxTitle);
    setText("[data-i18n='press.rightsBoxBody']", pr.rightsBoxBody);
    setText("[data-i18n='press.reviewBoxTitle']", pr.reviewBoxTitle);
    setText("[data-i18n='press.reviewBoxBody']", pr.reviewBoxBody);
    setText("[data-i18n='press.reviewBtn']", pr.reviewBtn);
    setText("[data-i18n='press.socialTitle']", pr.socialTitle);
  }

  function renderPrivacy(pack) {
    var p = pack.privacy;
    document.title = p.title;
    var metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) metaDesc.setAttribute("content", p.description);

    setText("[data-i18n='privacy.eyebrow']", p.eyebrow);
    setText("[data-i18n='privacy.h1']", p.h1);
    setHtml("[data-i18n='privacy.lead']", p.lead);

    var strip = document.getElementById("privacy-summary-strip");
    if (strip) {
      strip.innerHTML = p.tiles.map(function (t) {
        return "<div class='summary-tile'><strong>" + t.title + "</strong><span>" + t.desc + "</span></div>";
      }).join("");
    }

    var body = document.getElementById("privacy-sections");
    if (body) {
      body.innerHTML = p.sections.map(function (s) {
        return "<section class='legal-section'><h2>" + s.h2 + "</h2>" + s.html + "</section>";
      }).join("");
    }

    setText("[data-i18n='privacy.contactEyebrow']", p.contactEyebrow);
    setText("[data-i18n='privacy.contactTitle']", p.contactTitle);
    setHtml("[data-i18n='privacy.contactHtml']", p.contactHtml);
    setText("[data-i18n='privacy.copyBtn']", p.copyBtn);
    setText("[data-i18n='privacy.emailBtn']", p.emailBtn);
    setText("[data-i18n='privacy.supportLink']", p.supportLink);
  }

  function renderSupport(pack) {
    var s = pack.support;
    document.title = s.title;
    var metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) metaDesc.setAttribute("content", s.description);

    setText("[data-i18n='support.eyebrow']", s.eyebrow);
    setText("[data-i18n='support.h1']", s.h1);
    setText("[data-i18n='support.lead']", s.lead);

    var list = document.getElementById("faq-list");
    if (list) {
      list.innerHTML = s.faqs.map(function (f, idx) {
        return "<details class='faq-item'" + (idx === 0 ? " open" : "") + "><summary>" + f.q + "</summary><p>" + f.a + "</p></details>";
      }).join("");
    }

    setText("[data-i18n='support.contactEyebrow']", s.contactEyebrow);
    setText("[data-i18n='support.contactTitle']", s.contactTitle);
    setHtml("[data-i18n='support.contactHtml']", s.contactHtml);
    setText("[data-i18n='support.emailBtn']", s.emailBtn);
    setText("[data-i18n='support.copyBtn']", s.copyBtn);
    setText("[data-i18n='support.deskBtn']", s.deskBtn);
    setText("[data-i18n='support.privacyLink']", s.privacyLink);
    setText("[data-i18n='support.socialTitle']", s.socialTitle);
  }

  function render404(pack) {
    var nf = pack.notfound;
    document.title = nf.title;
    setText("[data-i18n='notfound.eyebrow']", nf.eyebrow);
    setText("[data-i18n='notfound.h1']", nf.h1);
    setText("[data-i18n='notfound.body']", nf.body);
    setText("[data-i18n='notfound.homeBtn']", nf.homeBtn);
    setText("[data-i18n='notfound.supportBtn']", nf.supportBtn);
    setText("[data-i18n='notfound.privacyBtn']", nf.privacyBtn);
  }

  function applyLanguage(lang, persistAndSyncUrl) {
    var norm = normalizeLang(lang) || "en";
    currentLang = SUPPORTED.indexOf(norm) !== -1 ? norm : "en";
    var pack = getPack();
    document.documentElement.lang = pack.htmlLang;

    document.querySelectorAll(".lang-pill[data-set-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === currentLang;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    renderSharedChrome(pack);
    if (PAGE === "home") renderHome(pack);
    else if (PAGE === "press") renderPress(pack);
    else if (PAGE === "privacy") renderPrivacy(pack);
    else if (PAGE === "support") renderSupport(pack);
    else if (PAGE === "404") render404(pack);

    if (persistAndSyncUrl) {
      try { localStorage.setItem(STORAGE_LANG, currentLang); } catch (_) {}
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", currentLang);
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }
  }

  window.WORTHII_SITE = {
    normalizeLang: normalizeLang,
    detectSystemLang: detectSystemLang
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".lang-pill[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-set-lang");
        applyLanguage(next, true);
        playStampSfx(SUPPORTED.indexOf(next));
      });
    });

    initAudioControls();
    initPreviewVideos();
    initPlannedTooltips();
    initCalculatorEvents();
    initCraftTabs();
    initLightbox();
    initCopyEmail();
    initReveal();

    applyLanguage(detectInitialLang(), false);
    window.addEventListener("languagechange", function () {
      if (!hasExplicitLangOverride()) applyLanguage(detectSystemLang(), false);
    });
  });
})();
