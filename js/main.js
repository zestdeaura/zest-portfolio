/* =========================================================
   ZEST — portfolio · main.js
   Vanilla JS + Lenis (opcional, vía CDN)
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     1. Boot screen
     --------------------------------------------------------- */
  const boot = $("#boot");
  const bootLog = $("#bootLog");
  const bootBar = $("#bootBar");
  let bootDone = false;

  const bootLines = [
    "ZEST_OS v2.6 — (c) buenos aires",
    "<span class='hl'>&gt;</span> verificando memoria .......... <span class='okc'>OK</span>",
    "<span class='hl'>&gt;</span> cargando builder.exe ......... <span class='okc'>OK</span>",
    "<span class='hl'>&gt;</span> montando web.dev ............. <span class='okc'>OK</span>",
    "<span class='hl'>&gt;</span> parseando events.yml ......... <span class='okc'>OK</span>",
    "<span class='hl'>&gt;</span> sheriff.cfg en línea ......... <span class='okc'>OK</span>",
    "<span class='hl'>&gt;</span> ubicación: -34.6037, -58.3816",
    "<span class='hl'>&gt;</span> modo: <span class='hl'>nocturno</span>",
  ];

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    bootBar.style.width = "100%";
    boot.classList.add("is-done");
    document.body.classList.remove("is-loading");
    setTimeout(() => document.body.classList.add("is-ready"), 120);
    try { sessionStorage.setItem("zest-booted", "1"); } catch (_) {}
  }

  function runBoot() {
    const fast = reduceMotion || (() => { try { return sessionStorage.getItem("zest-booted"); } catch (_) { return null; } })();
    if (fast) { bootLog.innerHTML = bootLines.slice(0, 2).join("\n"); setTimeout(finishBoot, 250); return; }
    let i = 0;
    const step = () => {
      if (bootDone) return;
      bootLog.innerHTML = bootLines.slice(0, i + 1).join("\n");
      bootBar.style.width = `${((i + 1) / bootLines.length) * 100}%`;
      i++;
      if (i < bootLines.length) setTimeout(step, 150 + Math.random() * 120);
      else setTimeout(finishBoot, 420);
    };
    step();
  }
  boot.addEventListener("click", finishBoot);
  window.addEventListener("keydown", (e) => { if (!bootDone && (e.key === "Enter" || e.key === "Escape" || e.key === " ")) finishBoot(); });
  runBoot();

  /* ---------------------------------------------------------
     2. Smooth scroll (Lenis si está disponible)
     --------------------------------------------------------- */
  let lenis = null;
  function initLenis() {
    if (reduceMotion || typeof window.Lenis !== "function") return;
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  window.addEventListener("load", initLenis);

  // Anclas internas
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const target = id === "#top" ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: id === "#top" ? 0 : -20 });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------------------------------------------------------
     3. Reloj Buenos Aires
     --------------------------------------------------------- */
  const clockEls = [$("#baClock"), $("#baClock2")];
  const fmt = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tick = () => { const t = fmt.format(new Date()); clockEls[0].textContent = t; clockEls[1].textContent = t.slice(0, 5); };
  tick(); setInterval(tick, 1000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     4. Typer (roles en el hero)
     --------------------------------------------------------- */
  const typer = $("#typer");
  const roles = ["builder", "desarrollador web", "lógica de eventos // ConditionalEvents", "roleplayer", "moderador de comunidades"];
  (function typeLoop() {
    if (reduceMotion) { typer.textContent = roles.join(" · "); return; }
    let r = 0, c = roles[0].length, deleting = true;
    const loop = () => {
      const word = roles[r];
      if (deleting) {
        c--;
        if (c <= 0) { deleting = false; r = (r + 1) % roles.length; }
      } else {
        c++;
        if (c >= roles[r].length) { deleting = true; typer.textContent = roles[r]; return setTimeout(loop, 1800); }
      }
      typer.textContent = roles[r].slice(0, Math.max(0, c));
      setTimeout(loop, deleting ? 35 : 70);
    };
    setTimeout(loop, 2200);
  })();

  /* ---------------------------------------------------------
     5. Reveal on scroll (+ stagger)
     --------------------------------------------------------- */
  $$(".bento, .contact__inner, .about__side").forEach((group) => {
    $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${i * 0.08}s`));
  });

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      revealIO.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* Contadores */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1400;
      const run = (now) => {
        const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e) + suf;
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------------------------------------------------------
     6. Texto "sobre mí" que se ilumina palabra por palabra
     --------------------------------------------------------- */
  const splitEl = $(".split-words");
  const words = [];
  (function splitWords(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = part;
          frag.appendChild(s); words.push(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        splitWords(child);
      }
    });
  })(splitEl);

  let lastLit = -1;
  function updateWords() {
    const r = splitEl.getBoundingClientRect(), vh = window.innerHeight;
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
    const n = Math.round(p * words.length);
    if (n === lastLit) return;
    words.forEach((w, i) => w.classList.toggle("is-in", i < n));
    lastLit = n;
  }

  /* ---------------------------------------------------------
     7. Nav: ocultar al bajar, link activo, menú móvil
     --------------------------------------------------------- */
  const nav = $("#nav");
  const burger = $("#burger");
  let lastY = 0;

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 30);
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > lastY && y > 400);
    lastY = y;
    updateWords();
  }
  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => { onScroll(); scrollTicking = false; });
  }, { passive: true });
  onScroll();

  const navLinks = $$(".nav__links a");
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionIO.observe(s));

  function closeMenu() { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    nav.classList.remove("is-hidden");
    burger.setAttribute("aria-expanded", String(open));
  });

  /* ---------------------------------------------------------
     8. Cursor personalizado
     --------------------------------------------------------- */
  const cursor = $(".cursor");
  const dot = $(".cursor__dot");
  const ring = $(".cursor__ring");
  const label = $(".cursor__label");
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const ringPos = { x: mouse.x, y: mouse.y };

  if (finePointer) {
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; cursor.classList.remove("is-hidden"); }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
    window.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));

    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button, [role='button'], .tab");
      if (!t) { cursor.classList.remove("is-hover", "is-label"); return; }
      const txt = t.dataset.cursor;
      cursor.classList.toggle("is-label", !!txt);
      cursor.classList.toggle("is-hover", !txt);
      if (txt) label.textContent = txt;
    });

    const renderCursor = () => {
      ringPos.x = lerp(ringPos.x, mouse.x, 0.18);
      ringPos.y = lerp(ringPos.y, mouse.y, 0.18);
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);
  }

  /* ---------------------------------------------------------
     9. Botones magnéticos
     --------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = el.classList.contains("btn") || el.classList.contains("clink") ? 0.28 : 0.4;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * strength;
        const y = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.transition = "transform .15s ease-out";
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
      });
    });
  }

  /* ---------------------------------------------------------
     10. Tilt 3D + brillo que sigue al cursor
     --------------------------------------------------------- */
  $$("[data-tilt]").forEach((el) => {
    const max = el.classList.contains("win--avatar") ? 12 : 7;
    let raf = null, tx = 0, ty = 0;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      if (!finePointer || reduceMotion) return;
      if (el.classList.contains("reveal") && !el.classList.contains("is-in")) return;
      tx = (0.5 - py) * max; ty = (px - 0.5) * max;
      if (!raf) raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${tx}deg) rotateY(${ty}deg)`;
        raf = null;
      });
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1), opacity 1s, border-color .4s";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 700);
    });
  });

  /* Glitch extra al pasar por el título */
  const glitch = $(".glitch");
  glitch.addEventListener("pointerenter", () => glitch.classList.add("is-burst"));
  glitch.addEventListener("pointerleave", () => glitch.classList.remove("is-burst"));

  /* ---------------------------------------------------------
     11. Pestañas (skills.cfg)
     --------------------------------------------------------- */
  const tabs = $$(".tab");
  const tabStatus = $("#tabStatus");
  function selectTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = $("#" + t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    tabStatus.textContent = `${tab.textContent}.cfg — OK`;
    if (tab.id === "t-logic") typeCode();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus(); selectTab(next);
    });
  });

  /* Código ConditionalEvents que se escribe solo */
  const codeEl = $("#codeType");
  const codeSrc =
`# ConditionalEvents — bienvenida al servidor
Events:
  bienvenida:
    type: player_join
    conditions:
    - "%player_world% == spawn"
    actions:
      default:
      - "message: &b¡Bienvenido &f%player%&b a la ciudad!"
      - "title: 20;60;20;&b&lZEST;&7noches largas"
      - "playsound: ENTITY_EXPERIENCE_ORB_PICKUP;10;1"
      - "wait: 2"
      - "actionbar: &7el sheriff te está mirando;80"
    cooldown: 10`;

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function highlight(src) {
    return src.split("\n").map((line) => {
      if (/^\s*#/.test(line)) return `<span class="y-c">${esc(line)}</span>`;
      let out = esc(line);
      out = out.replace(/(&quot;|")(.*?)("|$)/g, (m) => `<span class="y-s">${m}</span>`);
      out = out.replace(/^(\s*-?\s*)([A-Za-z_]+)(:)/, '$1<span class="y-k">$2</span>$3');
      out = out.replace(/(:\s)(\d+)\s*$/, '$1<span class="y-d">$2</span>');
      return out;
    }).join("\n");
  }
  let codeTyped = false;
  function typeCode() {
    if (codeTyped) return;
    codeTyped = true;
    if (reduceMotion) { codeEl.innerHTML = highlight(codeSrc); return; }
    let i = 0;
    const step = () => {
      i = Math.min(codeSrc.length, i + (codeSrc[i] === " " ? 3 : 2));
      codeEl.innerHTML = highlight(codeSrc.slice(0, i)) + '<span class="cur"></span>';
      if (i < codeSrc.length) setTimeout(step, 14);
    };
    step();
  }

  /* ---------------------------------------------------------
     12. Modales de roles
     --------------------------------------------------------- */
  const modalData = {
    builder: {
      bar: "◆ builder.exe", kicker: "role_01 · construcción", title: "Builder", img: "assets/img4.png",
      text: "Diseño y construyo entornos y mapas pensados para jugarse: cada espacio tiene ritmo, recorrido y atmósfera. Desde lobbies hasta escenarios completos para eventos.",
      list: ["Mapas y ciudades con identidad propia", "Lobbies y spawns que reciben bien", "Escenarios a medida para eventos", "Ambientación, iluminación y detalle"],
    },
    web: {
      bar: "◆ web.dev", kicker: "role_02 · desarrollo", title: "Desarrollo Web", img: "assets/img2.png",
      text: "Creo páginas web a medida con HTML, CSS y JavaScript: rápidas, responsivas y con animaciones que le dan vida. Sitios para servidores, comunidades y proyectos personales.",
      list: ["Landing pages y portfolios", "Webs para servidores y comunidades", "Animaciones e interacciones fluidas", "Diseño 100% responsive"],
    },
    events: {
      bar: "◆ events.yml", kicker: "role_03 · lógica", title: "Lógica de Eventos", img: "assets/img1.png",
      text: "Configuro eventos con ConditionalEvents (aprendiz avanzado): condiciones, acciones, cooldowns y variables para que el servidor reaccione a lo que hacen los jugadores.",
      list: ["Eventos por condición y tipo", "Mensajes, títulos, sonidos y acciones", "Cooldowns, esperas y flujos encadenados", "Integración con placeholders"],
    },
    rp: {
      bar: "◆ sheriff.cfg", kicker: "role_04 · comunidad", title: "Roleplay & Moderación", img: "assets/img3.png",
      text: "Roleplayer y moderador de eventos y comunidades. Construyo historias junto a los demás y mantengo el orden para que todos la pasen bien.",
      list: ["Roleplay y narrativa en vivo", "Moderación de eventos", "Gestión y cuidado de comunidades", "Resolución de conflictos con calma"],
    },
  };

  const modal = $("#modal");
  let lastFocus = null;
  function openModal(key) {
    const d = modalData[key]; if (!d) return;
    $("#modalBarTitle").textContent = d.bar;
    $("#modalKicker").textContent = d.kicker;
    $("#modalTitle").textContent = d.title;
    $("#modalText").textContent = d.text;
    $("#modalImg").src = d.img; $("#modalImg").alt = d.title;
    $("#modalList").innerHTML = d.list.map((li) => `<li>${esc(li)}</li>`).join("");
    lastFocus = document.activeElement;
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop(); document.body.style.overflow = "hidden";
    setTimeout(() => $(".modal__win button[data-close]").focus(), 50);
  }
  function closeModal() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start(); document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$("[data-modal]").forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.modal));
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(card.dataset.modal); } });
  });
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeMenu(); } });

  /* ---------------------------------------------------------
     13. Stickers arrastrables
     --------------------------------------------------------- */
  const desk = $("#desk");
  const deskPlayer = $("#player");
  let zTop = 60; // el sticker que agarrás queda arriba del reproductor (z 50)
  const shake = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
  $$(".sticker", desk).forEach((st) => {
    let dx = 0, dy = 0, sx = 0, sy = 0, dragging = false, moved = false;
    let hold = 0, pending = null, userMoved = false;
    const place = (anim) => {
      st.style.transition = anim ? "transform .55s cubic-bezier(.22,1,.36,1), rotate .4s" : "";
      st.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      if (anim) setTimeout(() => (st.style.transition = ""), 560);
    };
    const grab = (x, y, id) => {
      dragging = true; moved = false;
      sx = x - dx; sy = y - dy;
      try { st.setPointerCapture(id); } catch (_) {}
      st.classList.add("is-dragging");
      st.style.zIndex = ++zTop;
      if (!reduceMotion) { st.classList.remove("is-flash"); void st.offsetWidth; st.classList.add("is-flash"); }
    };
    const cancelHold = () => { clearTimeout(hold); pending = null; st.classList.remove("is-pressing"); };
    // si lo soltás encima del reproductor, rebota y queda justo arriba (así nunca tapa el botón de Spotify)
    const avoidPlayer = () => {
      if (!deskPlayer) return;
      const a = st.getBoundingClientRect(), b = deskPlayer.getBoundingClientRect();
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      if (overlapX > 12 && a.bottom > b.top + 10 && a.top < b.bottom) {
        dy -= a.bottom - b.top + 14;
        place(true);
      }
    };

    // al cargar (y al cambiar el tamaño) ninguna foto queda debajo del reproductor
    st._avoid = () => { if (!dragging && !userMoved) { dy = 0; place(false); avoidPlayer(); } };

    st.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch") {
        if (e.button !== 0) return;
        grab(e.clientX, e.clientY, e.pointerId);
        return;
      }
      // en el celu: mantener apretado para levantarlo; si deslizás, la página scrollea normal
      pending = { x: e.clientX, y: e.clientY, id: e.pointerId };
      st.classList.add("is-pressing");
      hold = setTimeout(() => {
        if (!pending) return;
        const p = pending; cancelHold();
        grab(p.x, p.y, p.id);
        shake(16);
      }, 260);
    });
    st.addEventListener("pointermove", (e) => {
      if (pending) {
        if (Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 10) cancelHold();
        return;
      }
      if (!dragging) return;
      const dr = desk.getBoundingClientRect();
      const base = st.offsetLeft, baseT = st.offsetTop;
      dx = clamp(e.clientX - sx, -base - st.offsetWidth * 0.4, dr.width - base - st.offsetWidth * 0.6);
      dy = clamp(e.clientY - sy, -baseT - st.offsetHeight * 0.4, dr.height - baseT - st.offsetHeight * 0.6);
      moved = true; userMoved = true;
      place(false);
    });
    // mientras lo llevás con el dedo, la página no se mueve
    st.addEventListener("touchmove", (e) => { if (dragging && e.cancelable) e.preventDefault(); }, { passive: false });
    st.addEventListener("contextmenu", (e) => e.preventDefault());
    const end = () => {
      cancelHold();
      if (!dragging) return;
      dragging = false; st.classList.remove("is-dragging");
      if (moved) { st.style.setProperty("--r", `${(Math.random() * 16 - 8).toFixed(1)}deg`); avoidPlayer(); }
    };
    st.addEventListener("pointerup", end);
    st.addEventListener("pointercancel", end);
    st.addEventListener("dblclick", () => {
      userMoved = true;
      const W = desk.clientWidth, w = st.offsetWidth, h = st.offsetHeight;
      const maxTop = Math.max(0, (deskPlayer ? deskPlayer.offsetTop : desk.clientHeight) - h - 16);
      dx = Math.random() * (W - w) - st.offsetLeft;
      dy = Math.random() * maxTop - st.offsetTop;
      st.style.setProperty("--r", `${(Math.random() * 20 - 10).toFixed(1)}deg`);
      place(true);
    });
  });
  const deskFit = () => $$(".sticker", desk).forEach((st) => st._avoid && st._avoid());
  window.addEventListener("load", deskFit);
  let deskRT;
  window.addEventListener("resize", () => { clearTimeout(deskRT); deskRT = setTimeout(deskFit, 200); }, { passive: true });

  /* ---------------------------------------------------------
     14. Playlist de Spotify
     Para cambiar la playlist, reemplazá SPOTIFY_ID por el código que va
     después de "open.spotify.com/playlist/" en el link de tu playlist.
     --------------------------------------------------------- */
  const SPOTIFY_ID = "2QDxV22RaMg5BeX5NqjyGs";
  const player = $("#player"), playerStatus = $("#playerStatus");
  $("#spotifyLink").href = `https://open.spotify.com/playlist/${SPOTIFY_ID}`;

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    IFrameAPI.createController(
      $("#spotifyEmbed"),
      { uri: `spotify:playlist:${SPOTIFY_ID}`, width: "100%", height: window.innerWidth < 560 ? 152 : 352 },
      (ctrl) => {
        ctrl.addListener("ready", () => {
          player.classList.add("has-spotify");
          playerStatus.textContent = "elegí un tema y dale play";
        });
        ctrl.addListener("playback_update", (e) => {
          const d = e.data || {};
          player.classList.toggle("is-playing", !d.isPaused);
        });
      }
    );
  };
  // El reproductor de Spotify se carga recién cuando te acercás al moodboard (la página arranca más rápido).
  // Si no carga (sin internet, bloqueador, vista previa), queda el botón verde que abre la playlist.
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting) return;
    obs.disconnect();
    const tag = document.createElement("script");
    tag.src = "https://open.spotify.com/embed/iframe-api/v1";
    tag.async = true;
    document.head.appendChild(tag);
  }, { rootMargin: "900px 0px" }).observe(player);

  /* ---------------------------------------------------------
     15. Copiar al portapapeles + toast
     --------------------------------------------------------- */
  const toast = $("#toast");
  let toastT;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("is-show");
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-show"), 2200);
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); showToast(`✓ copiado: ${b.dataset.copy}`); }
    catch (_) { showToast(b.dataset.copy); }
  }));

  /* Glitch aleatorio en el avatar */
  const avatarImg = $(".glitch-img");
  avatarImg.style.setProperty("--img", `url("${$("img", avatarImg).src}")`);
  if (!reduceMotion) setInterval(() => {
    avatarImg.classList.add("is-glitching");
    setTimeout(() => avatarImg.classList.remove("is-glitching"), 350);
  }, 5200);
})();

/* =========================================================
   v2 — progreso, cubo 3D, voxels, frase 3D
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---- Barra de progreso de scroll ---- */
  const bar = $("#progress");
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", () => requestAnimationFrame(updateBar), { passive: true });
  updateBar();

  /* ---- Cubo 3D arrastrable con inercia ---- */
  const cube = $("#cube"), wrap = $("#cubeWrap");
  if (cube) {
    let rx = -18, ry = 30, vx = 0, vy = reduceMotion ? 0 : 0.25, dragging = false, lx = 0, ly = 0, visible = false;
    wrap.addEventListener("pointerdown", (e) => { dragging = true; lx = e.clientX; ly = e.clientY; wrap.setPointerCapture(e.pointerId); });
    wrap.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      vy = (e.clientX - lx) * 0.35; vx = -(e.clientY - ly) * 0.35;
      ry += vy; rx += vx; lx = e.clientX; ly = e.clientY;
    });
    const end = () => { dragging = false; };
    wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
    const spin = () => {
      if (!visible) return;
      if (!dragging) {
        vx *= 0.94; vy = vy * 0.96 + (reduceMotion ? 0 : 0.25) * 0.04;
        ry += vy; rx += vx;
        rx += (-18 - rx) * 0.02; // vuelve suave a su inclinación
      }
      cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      requestAnimationFrame(spin);
    };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) requestAnimationFrame(spin); }).observe(wrap);
  }

  /* ---- Mini construcción en voxels (card Builder) ---- */
  const voxScene = $("#voxScene");
  if (voxScene) {
    // [x, y(altura), z, paleta]
    const P = {
      g: ["#8dffb0", "#3c8a5a", "#2a6342"],   // pasto
      s: ["#e9e7e2", "#a8a6a2", "#76746f"],   // piedra
      b: ["#a9c1ff", "#6f8fff", "#3e58c7"],   // vidrio / torre
      r: ["#ff6b6b", "#ff3b3b", "#a82020"],   // techo
    };
    const map = [];
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) map.push([x, 0, z, "g"]);
    map.push([-1, 1, -1, "s"], [-1, 2, -1, "s"], [-1, 3, -1, "b"], [-1, 4, -1, "r"]);
    map.push([0, 1, -1, "s"], [1, 1, -1, "s"], [1, 2, -1, "b"], [1, 3, -1, "r"]);
    map.push([-1, 1, 0, "s"], [-1, 2, 0, "b"], [-1, 3, 0, "r"]);
    map.push([1, 1, 1, "b"]);
    voxScene.innerHTML = map.map(([x, y, z, k], i) => {
      const [c1, c2, c3] = P[k];
      return `<div class="vox vox--drop" style="--c1:${c1};--c2:${c2};--c3:${c3};--dl:${(i * 0.06).toFixed(2)}s;transform:translate3d(calc(var(--v) * ${x}), calc(var(--v) * ${-y}), calc(var(--v) * ${z}))"><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
    }).join("");
    // las piezas caen cuando la card entra en pantalla
    voxScene.style.animationPlayState = "paused";
    const voxs = [...voxScene.children];
    voxs.forEach((v) => (v.style.animationPlayState = "paused"));
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      voxs.forEach((v) => (v.style.animationPlayState = "running"));
      voxScene.style.animationPlayState = reduceMotion ? "paused" : "running";
      obs.disconnect();
    }, { threshold: 0.3 }).observe(voxScene.closest(".card"));
  }

  /* ---- Frase 3D extruida ---- */
  const qText = $("#quoteText");
  if (qText) {
    const depth = window.innerWidth < 820 ? 10 : 16;
    qText.querySelectorAll(".quote__line").forEach((line) => {
      const word = line.dataset.line;
      const isB = line.classList.contains("quote__line--b");
      let html = "";
      for (let i = depth; i >= 1; i--) {
        const k = i / depth;
        const lc = isB
          ? `hsl(${228 - k * 6}, ${70 - k * 25}%, ${34 - k * 26}%)`
          : `hsl(230, ${12 - k * 6}%, ${42 - k * 34}%)`;
        html += `<span class="q-layer" aria-hidden="true" style="--lc:${lc};transform:translateZ(${-i * 3}px)">${word}</span>`;
      }
      html += `<span class="q-front">${word}</span>`;
      line.innerHTML = html;
    });

    let tx = 12, ty = -14, cx = 12, cy = -14, qVisible = false;
    const quote = $("#quote");
    if (finePointer && !reduceMotion) {
      quote.addEventListener("pointermove", (e) => {
        const r = quote.getBoundingClientRect();
        ty = ((e.clientX - r.left) / r.width - 0.5) * 40;
        tx = -((e.clientY - r.top) / r.height - 0.5) * 30;
      });
      quote.addEventListener("pointerleave", () => { tx = 12; ty = -14; });
    }
    const animQ = () => {
      if (!qVisible || reduceMotion) return;
      const r = quote.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height); // 0 → 1 mientras cruza la pantalla
      const scrollTilt = (0.5 - p) * 30;
      cx += (tx + scrollTilt - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      qText.style.setProperty("--qrx", `${cx.toFixed(2)}deg`);
      qText.style.setProperty("--qry", `${cy.toFixed(2)}deg`);
      requestAnimationFrame(animQ);
    };
    new IntersectionObserver(([en]) => { qVisible = en.isIntersecting; if (qVisible) requestAnimationFrame(animQ); }).observe(quote);
  }
})();

/* =========================================================
   v4 — Mixtape: caja de CD 3D
   ========================================================= */
(() => {
  "use strict";
  const stage = document.getElementById("caseStage");
  const box = document.getElementById("case");
  if (!stage || !box) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let rx = 8, ry = -24, trx = 8, tryy = -24, base = -24, dragging = false, moved = 0, lx = 0, ly = 0, visible = false, flipped = false;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a")) return; // deja clickear el tracklist
    dragging = true; moved = 0; lx = e.clientX; ly = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - lx, dy = e.clientY - ly;
      moved += Math.abs(dx) + Math.abs(dy);
      tryy += dx * 0.5; trx = Math.max(-40, Math.min(40, trx - dy * 0.3));
      lx = e.clientX; ly = e.clientY;
    } else if (e.pointerType === "mouse") {
      const r = stage.getBoundingClientRect();
      trx = 8 - ((e.clientY - r.top) / r.height - 0.5) * 18;
      tryy = base + ((e.clientX - r.left) / r.width - 0.5) * 26;
    }
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    // al soltar, se acomoda de frente o de espaldas (lo que esté más cerca)
    const turns = Math.round((tryy + 24) / 180);
    base = turns * 180 - 24; tryy = base;
    flipped = Math.abs(turns) % 2 === 1;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("pointerleave", () => { if (!dragging) { trx = 8; tryy = base; } });

  document.getElementById("flipCase").addEventListener("click", () => {
    flipped = !flipped; base += 180; tryy = base;
  });
  document.getElementById("listenBtn").addEventListener("click", () => {
    const player = document.getElementById("player");
    player.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    player.classList.remove("is-called");
    void player.offsetWidth; // reinicia la animación
    player.classList.add("is-called");
  });

  const loop = (t) => {
    if (!visible) return;
    rx += (trx - rx) * 0.08;
    ry += (tryy - ry) * 0.08;
    const float = reduceMotion ? 0 : Math.sin(t / 1400) * 6;
    box.style.setProperty("--crx", `${rx.toFixed(2)}deg`);
    box.style.setProperty("--cry", `${ry.toFixed(2)}deg`);
    box.style.translate = `0 ${float.toFixed(1)}px`;
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) { requestAnimationFrame(loop); setTimeout(() => stage.classList.add("is-out"), 600); }
  }, { threshold: 0.25 }).observe(stage);
})();

/* =========================================================
   v5 — estela de estrellas,
   flash en los stickers y un easter egg
   ========================================================= */
(() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const star = (cls) => {
    const s = document.createElementNS(SVG_NS, "svg");
    s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<use href="#star4"/>';
    return s;
  };

  /* ---- Estela de estrellitas detrás del cursor ---- */
  if (finePointer && !reduceMotion) {
    const pool = Array.from({ length: 16 }, () => document.body.appendChild(star("trail")));
    let n = 0, lx = 0, ly = 0, lt = 0;
    window.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - lt < 50 || Math.hypot(e.clientX - lx, e.clientY - ly) < 30) return;
      lx = e.clientX; ly = e.clientY; lt = now;
      const s = pool[n++ % pool.length];
      s.classList.toggle("is-red", n % 3 === 0);
      const sc = 0.5 + Math.random() * 0.7, dx = (Math.random() - 0.5) * 34;
      s.animate([
        { transform: `translate(${lx}px, ${ly}px) scale(${sc}) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${lx + dx}px, ${ly + 28}px) scale(0) rotate(120deg)`, opacity: 0 },
      ], { duration: 850, easing: "cubic-bezier(.22,1,.36,1)" });
    }, { passive: true });
  }

  /* ---- Flash de cámara al agarrar un sticker ---- */
  document.addEventListener("pointerdown", (e) => {
    const st = e.target.closest(".sticker");
    if (!st || reduceMotion || e.pointerType === "touch" || st.closest("#desk")) return;
    st.classList.remove("is-flash");
    void st.offsetWidth; // reinicia la animación
    st.classList.add("is-flash");
  });

  /* ---- Easter egg: escribí "chelo" en cualquier parte ---- */
  const toast = document.getElementById("toast");
  let typed = "", toastTimer;
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1 || e.target.closest("input, textarea")) return;
    typed = (typed + e.key.toLowerCase()).slice(-5);
    if (typed !== "chelo") return;
    typed = "";
    toast.textContent = "✦ tamo chelo ✦";
    toast.classList.add("is-show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2400);
    if (reduceMotion) return;
    for (let i = 0; i < 26; i++) {
      const s = document.body.appendChild(star("burst" + (i % 3 === 0 ? " is-red" : "")));
      const a = (i / 26) * Math.PI * 2, r = 160 + Math.random() * 260;
      s.animate([
        { transform: "translate(0, 0) scale(.2) rotate(0deg)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${0.6 + Math.random()}) rotate(180deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => s.remove();
    }
  });

  console.log("%c ZEST %c hecho a mano en el 011 ✦ escribí \"chelo\" ",
    "background:#a9c1ff;color:#07070a;font-weight:900;padding:4px 8px", "color:#ff3b3b;padding:4px");
})();

/* =========================================================
   v6 — parallax de las palabras fantasma + firma del footer en 3D
   ========================================================= */
(() => {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghosts = [...document.querySelectorAll(".section[data-ghost]")];
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    ghosts.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      sec.style.setProperty("--gy", `${((r.top + r.height / 2 - vh / 2) * -0.18).toFixed(1)}px`);
    });
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  const footer = document.getElementById("footer"), sign = document.getElementById("footerSign");
  if (footer && sign && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    footer.addEventListener("pointermove", (e) => {
      const r = footer.getBoundingClientRect();
      sign.style.setProperty("--fry", `${(((e.clientX - r.left) / r.width) - 0.5) * 24}deg`);
      sign.style.setProperty("--frx", `${-(((e.clientY - r.top) / r.height) - 0.5) * 16}deg`);
    });
    footer.addEventListener("pointerleave", () => { sign.style.setProperty("--fry", "0deg"); sign.style.setProperty("--frx", "0deg"); });
  }
})();

/* =========================================================
   v7 — scroll 3D, marquesinas con inercia y onda al hacer click
   ========================================================= */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Tarjetas: cuando termina la entrada 3D, el tilt responde rápido
  const cards = document.querySelectorAll(".card.reveal");
  const mo = new MutationObserver((list) => {
    list.forEach(({ target: el }) => {
      if (!el.classList.contains("is-in") || el.dataset.live) return;
      el.dataset.live = "1";
      const d = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
      setTimeout(() => el.classList.add("is-live"), 1350 + d * 1000);
    });
  });
  cards.forEach((c) => mo.observe(c, { attributes: true, attributeFilter: ["class"] }));
  if (reduce) return;

  // Ventanas que se acuestan/levantan con el scroll
  const s3d = [...document.querySelectorAll("[data-scroll3d]")];
  const marquees = [...document.querySelectorAll(".marquee")];
  const tracks = marquees.map((m) => m.querySelector(".marquee__track"));
  let lastY = window.scrollY, skew = 0, running = false;

  const frame = () => {
    const y = window.scrollY, v = y - lastY;
    lastY = y;
    const vh = window.innerHeight;
    s3d.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(Math.max((vh - r.top) / (vh * 0.75), 0), 1);
      el.style.setProperty("--p3d", p.toFixed(3));
    });
    const target = Math.max(-9, Math.min(9, v * 0.22));
    skew += (target - skew) * 0.12;
    const rate = 1 + Math.min(Math.abs(skew) * 0.45, 4);
    marquees.forEach((m, i) => {
      m.style.setProperty("--skew", `${skew.toFixed(2)}deg`);
      const a = tracks[i] && tracks[i].getAnimations ? tracks[i].getAnimations()[0] : null;
      if (a && !m.matches(":hover")) a.playbackRate = rate;
    });
    if (Math.abs(skew) > 0.02 || Math.abs(v) > 0) requestAnimationFrame(frame);
    else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  window.addEventListener("scroll", kick, { passive: true });
  kick();

  // Onda expansiva doble al hacer click
  if (!fine || !document.body.animate) return;
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("input, textarea, .sticker")) return;
    [["", 0, 11], ["is-red", 70, 7]].forEach(([cls, delay, scale]) => {
      const r = document.createElement("i");
      r.className = `ring ${cls}`;
      r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      r.animate([
        { transform: "scale(.3)", opacity: 1 },
        { transform: `scale(${scale})`, opacity: 0 },
      ], { duration: 750, delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }).onfinish = () => r.remove();
    });
  });
})();

/* =========================================================
   v8 — skin de Minecraft en 3D (CSS 3D, sin WebGL)
   Cada parte es una caja con 6 caras que recortan la textura
   64×64 con el mismo mapa UV que usa el juego.
   ========================================================= */
(() => {
  "use strict";
  const stage = document.getElementById("skinStage"), mc = document.getElementById("mc");
  if (!stage || !mc) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SKIN = mc.dataset.skin || "assets/skin.png";
  const aw = mc.dataset.model === "classic" ? 4 : 3; // ancho del brazo: slim 3, clásico 4
  const mk = (cls, parent) => { const e = document.createElement("i"); e.className = cls; if (parent) parent.appendChild(e); return e; };
  const u = (n) => `calc(var(--s) * ${n})`;

  /* caja w×h×d (en píxeles de skin). uv = esquina de la parte en la textura */
  function box(parent, w, h, d, uv, cls) {
    const b = mk(`mc-b ${cls || ""}`, parent);
    const faces = [
      ["f-front", w, h, uv && [uv[0] + d, uv[1] + d], `translateZ(${u(d / 2)})`],
      ["f-back", w, h, uv && [uv[0] + 2 * d + w, uv[1] + d], `rotateY(180deg) translateZ(${u(d / 2)})`],
      ["f-right", d, h, uv && [uv[0], uv[1] + d], `rotateY(-90deg) translateZ(${u(w / 2)})`],
      ["f-left", d, h, uv && [uv[0] + d + w, uv[1] + d], `rotateY(90deg) translateZ(${u(w / 2)})`],
      ["f-top", w, d, uv && [uv[0] + d, uv[1]], `rotateX(90deg) translateZ(${u(h / 2)})`],
      // la cara de abajo se ve "desde atrás": así la textura queda orientada como en el juego
      ["f-bottom", w, d, uv && [uv[0] + d + w, uv[1]], `rotateX(90deg) translateZ(${u(-h / 2)})`],
    ];
    faces.forEach(([c, fw, fh, p, tr]) => {
      const f = mk(`mc-f ${c}`, b);
      let css = `width:${u(fw)};height:${u(fh)};margin:${u(-fh / 2)} 0 0 ${u(-fw / 2)};transform:${tr};`;
      if (p) css += `background-image:url("${SKIN}");background-size:${u(64)} ${u(64)};background-position:${u(-p[0])} ${u(-p[1])};`;
      f.style.cssText = css;
    });
    return b;
  }

  /* partes: pivote (articulación), desplazamiento de la caja, tamaño, UV base, UV de la 2ª capa */
  const P = {
    head: { pv: [0, -8, 0], off: [0, -4, 0], sz: [8, 8, 8], uv: [0, 0], uv2: [32, 0], inf: 1, ex: [0, -5, 0] },
    body: { pv: [0, -2, 0], off: [0, 0, 0], sz: [8, 12, 4], uv: [16, 16], uv2: [16, 32], inf: 0.5, ex: [0, 0, 0] },
    armR: { pv: [-(4 + aw / 2), -6, 0], off: [0, 4, 0], sz: [aw, 12, 4], uv: [40, 16], uv2: [40, 32], inf: 0.5, ex: [-4.5, -1, 0] },
    armL: { pv: [4 + aw / 2, -6, 0], off: [0, 4, 0], sz: [aw, 12, 4], uv: [32, 48], uv2: [48, 48], inf: 0.5, ex: [4.5, -1, 0] },
    legR: { pv: [-2, 4, 0], off: [0, 6, 0], sz: [4, 12, 4], uv: [0, 16], uv2: [0, 32], inf: 0.5, ex: [-1.6, 4, 0] },
    legL: { pv: [2, 4, 0], off: [0, 6, 0], sz: [4, 12, 4], uv: [16, 48], uv2: [0, 48], inf: 0.5, ex: [1.6, 4, 0] },
  };

  const model = mk("mc-model", mc);
  Object.values(P).forEach((p) => {
    const [w, h, d] = p.sz;
    p.el = mk("mc-p", model);
    p.base = box(p.el, w, h, d, p.uv, "is-base");
    p.layer = box(p.el, w, h, d, p.uv2, "is-layer");
    p.base.style.transform = `translate3d(${u(p.off[0])}, ${u(p.off[1])}, ${u(p.off[2])})`;
    p.k = [(w + p.inf) / w, (h + p.inf) / h, (d + p.inf) / d];
    p.rx = p.ry = p.rz = 0;
  });

  // podio + sombra
  const pod = box(model, 22, 3, 22, null, "mc-pod");
  pod.style.transform = `translate3d(0, ${u(17.5)}, 0)`;
  const shadow = mk("mc-shadow", model);
  shadow.style.cssText = `width:${u(16)};height:${u(11)};margin:${u(-5.5)} 0 0 ${u(-8)};transform:translate3d(0, ${u(15.9)}, 0) rotateX(90deg);`;

  // nametag (siempre mira a la cámara)
  const tag = mk("mc-tag", mc);
  tag.innerHTML = "<b>✦</b> zest";

  // partículas de píxeles alrededor
  if (!reduce) {
    const cols = ["#a9c1ff", "#a9c1ff", "#ff3b3b", "#ffd23f", "#ffffff"];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, r = 9 + Math.random() * 7;
      const px = mk("mc-px", mc);
      px.style.cssText = `--x:${(Math.cos(a) * r).toFixed(2)};--y:${(4 + Math.random() * 12).toFixed(2)};--z:${(Math.sin(a) * r).toFixed(2)};` +
        `--c:${cols[i % cols.length]};--dur:${(3.5 + Math.random() * 3).toFixed(2)}s;--dl:${(-Math.random() * 6).toFixed(2)}s;`;
    }
  }

  /* ---- estado ---- */
  const TILT = -10;
  let S = 10, rot = reduce ? 28 : -35, vel = 0, auto = !reduce, autoHold = 0, walking = false, layerOn = true;
  let e = reduce ? 0 : 1.7, eT = reduce ? 1.7 : 1.7; // desarmado actual / objetivo (entra armándose)
  let frontT = null, waveT = -1, t = 0, last = 0, raf = 0, visible = false, seen = false, hudN = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const hud = document.getElementById("skinRot");
  // celu (Android): inclinar el teléfono gira un poco al personaje y la cabeza mira hacia ese lado
  let gyro = 0, gyroS = 0;
  if (!reduce && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function" &&
      window.matchMedia("(pointer: coarse)").matches) {
    window.addEventListener("deviceorientation", (ev) => {
      if (ev.gamma == null) return;
      gyro = Math.max(-40, Math.min(40, ev.gamma));
      look.tx = gyro / 40;
      if (ev.beta != null) look.ty = Math.max(-1, Math.min(1, (ev.beta - 50) / 40));
    }, { passive: true });
  }
  const readS = () => { S = parseFloat(getComputedStyle(mc).getPropertyValue("--s")) || 10; };
  readS();
  window.addEventListener("resize", readS);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
  const mix = (a, b, k) => a + (b - a) * k;

  function apply() {
    const breath = Math.sin(t * 1.8);
    const sw = walking ? Math.sin(t * 7.5) : 0;
    const bob = walking ? -Math.abs(Math.cos(t * 7.5)) * 0.7 : breath * 0.12;
    P.legR.rx = sw * 40; P.legL.rx = -sw * 40;
    P.armR.rx = -sw * 34; P.armL.rx = sw * 34;
    P.armR.rz = 3 + breath * 2.2; P.armL.rz = -(3 + breath * 2.2);
    if (waveT >= 0) {
      const env = Math.min(waveT / 0.25, 1) * Math.min(Math.max((1.9 - waveT) / 0.35, 0), 1);
      P.armR.rz = mix(P.armR.rz, 160 + Math.sin(waveT * 15) * 17, env);
      P.armR.rx = mix(P.armR.rx, 0, env);
    }
    // la cabeza sigue al cursor (si queda de espaldas, vuelve al frente)
    let rel = wrap(look.x * 55 - rot);
    if (Math.abs(rel) > 110) rel = 0;
    P.head.ry = clamp(rel, -55, 55);
    P.head.rx = clamp(-look.y * 32, -30, 30);

    const m = 1 + e * 0.45;
    for (const k in P) {
      const p = P[k];
      const x = (p.pv[0] + p.ex[0] * e) * S, y = (p.pv[1] + p.ex[1] * e + bob) * S, z = (p.pv[2] + p.ex[2] * e) * S;
      p.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg)`;
      p.layer.style.transform = `translate3d(${u(p.off[0])}, ${u(p.off[1])}, ${u(p.off[2])}) scale3d(${(p.k[0] * m).toFixed(4)}, ${(p.k[1] * m).toFixed(4)}, ${(p.k[2] * m).toFixed(4)})`;
    }
    model.style.transform = `rotateX(${TILT}deg) rotateY(${(rot + gyroS * 0.9).toFixed(2)}deg)`;
    tag.style.transform = `translate3d(0, ${((-20 - e * 5 + bob) * S).toFixed(2)}px, 0) translate(-50%, -50%)`;
    if (hud && ++hudN % 6 === 0) hud.textContent = `${String(Math.round(((rot % 360) + 360) % 360)).padStart(3, "0")}°`;
  }

  function frame(now) {
    raf = 0;
    if (!visible) return;
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now; t += dt;
    if (!dragging) {
      if (frontT !== null) {
        const d = wrap(frontT - rot); rot += d * Math.min(dt * 6, 1);
        if (Math.abs(d) < 0.3) { rot = frontT; frontT = null; }
      } else if (Math.abs(vel) > 0.02) { rot += vel * dt * 60; vel *= Math.pow(0.015, dt); }
      else if (auto && t > autoHold) rot += dt * 24;
    }
    e += (eT - e) * Math.min(dt * 4.5, 1);
    gyroS += (gyro - gyroS) * Math.min(dt * 5, 1);
    look.x += (look.tx - look.x) * Math.min(dt * 8, 1);
    look.y += (look.ty - look.y) * Math.min(dt * 8, 1);
    if (waveT >= 0) { waveT += dt; if (waveT > 1.9) waveT = -1; }
    apply();
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); } };

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !seen) {
      seen = true; eT = 0; scan();
      if (reduce) { e = 0; apply(); }
    }
    if (visible && !reduce) kick();
  }, { threshold: 0.15 }).observe(stage);
  apply();

  function scan() {
    if (reduce) return;
    stage.classList.remove("is-scan"); void stage.offsetWidth; stage.classList.add("is-scan");
  }
  function wave() { waveT = 0; if (reduce) { /* sin animación */ } kick(); }

  /* ---- arrastrar para girar ---- */
  let dragging = false, lx = 0, moved = 0, lastMove = 0;
  stage.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0) return;
    dragging = true; moved = 0; lx = ev.clientX; vel = 0; frontT = null;
    try { stage.setPointerCapture(ev.pointerId); } catch (_) {}
    stage.classList.add("is-drag");
  });
  stage.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - lx; lx = ev.clientX; moved += Math.abs(dx);
    rot += dx * 0.6; vel = dx * 0.6; lastMove = performance.now();
    if (reduce) apply(); else kick();
  });
  const end = (click) => () => {
    if (!dragging) return;
    dragging = false; stage.classList.remove("is-drag");
    if (performance.now() - lastMove > 90) vel = 0; // si soltó quieto, no sigue girando
    vel = clamp(vel, -14, 14);
    autoHold = t + 2.5;
    if (click && moved < 6) wave();
  };
  stage.addEventListener("pointerup", end(true));
  stage.addEventListener("pointercancel", end(false));

  // la cabeza mira al cursor
  window.addEventListener("pointermove", (ev) => {
    if (!visible) return;
    const r = stage.getBoundingClientRect();
    look.tx = clamp((ev.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.5, 1.5);
    look.ty = clamp((ev.clientY - (r.top + r.height * 0.3)) / (r.height / 2), -1.2, 1.2);
    if (reduce) apply();
  }, { passive: true });

  /* ---- botones ---- */
  const press = (b, on) => b.setAttribute("aria-pressed", on ? "true" : "false");
  document.querySelectorAll("[data-skin]").forEach((b) => b.addEventListener("click", () => {
    const a = b.dataset.skin;
    if (a === "walk") { walking = !walking; press(b, walking); }
    else if (a === "wave") wave();
    else if (a === "layer") { layerOn = !layerOn; mc.classList.toggle("no-layer", !layerOn); press(b, layerOn); scan(); }
    else if (a === "explode") { eT = eT > 0.5 ? 0 : 1; press(b, eT > 0.5); if (reduce) { e = eT; } }
    else if (a === "spin") { auto = !auto; press(b, auto); }
    else if (a === "front") { frontT = 0; vel = 0; autoHold = t + 3; if (reduce) rot = 0; }
    if (reduce) apply(); else kick();
  }));
})();

/* =========================================================
   v9 — fanzine: garabatos a mano, títulos riso, fotos
   fotocopiadas con fecha de cámara, tacto y giroscopio
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };

  /* ---- Biblioteca de garabatos (trazos a mano alzada) ---- */
  const D = {
    under:  { vb: "0 0 300 24", fit: "none", p: ["M3 15 C 40 7, 80 19, 128 12 S 220 5, 297 12"] },
    under2: { vb: "0 0 300 28", fit: "none", p: ["M4 9 C 70 3, 160 15, 296 7", "M24 21 C 92 15, 170 24, 270 17"] },
    under3: { vb: "0 0 300 26", fit: "none", p: ["M3 18 C 30 6, 52 6, 70 16 S 110 26, 138 14 S 190 4, 214 15 S 262 24, 297 10"] },
    circle: { vb: "0 0 200 90", fit: "none", p: ["M38 18 C 82 2, 170 6, 190 36 C 206 64, 132 88, 76 82 C 22 76, 0 54, 14 32 C 24 16, 62 8, 112 10"] },
    arrow:  { vb: "0 0 120 80", p: ["M6 8 C 22 44, 54 66, 104 62", "M104 62 L 84 52", "M104 62 L 90 78"] },
    curl:   { vb: "0 0 100 100", p: ["M10 8 C 52 4, 78 30, 60 52 C 46 68, 26 54, 40 42 C 56 30, 84 52, 80 92", "M80 92 L 66 80", "M80 92 L 92 76"] },
    crown:  { vb: "0 0 120 84", p: ["M16 66 L 10 26 L 38 48 L 60 12 L 82 46 L 110 24 L 104 66 L 14 67", "M12 74 C 40 79, 80 79, 108 73",
              "M10 26 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0", "M60 12 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0", "M110 24 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0"] },
    star:   { vb: "0 0 100 100", p: ["M50 7 L 61 39 L 95 40 L 67 60 L 78 93 L 50 73 L 22 92 L 33 60 L 6 41 L 40 38 L 52 10"] },
  };
  function doodle(kind, cls, opts = {}) {
    const d = D[kind];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", d.vb);
    svg.setAttribute("class", `doodle ${cls || ""}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    if (d.fit) svg.setAttribute("preserveAspectRatio", d.fit);
    const step = opts.step != null ? opts.step : 0.22;
    d.p.forEach((pd, i) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", pd);
      path.setAttribute("pathLength", "1");
      path.style.setProperty("--ddl", `${(opts.delay || 0) + i * step}s`);
      if (i > 0 && kind !== "under2") path.style.setProperty("--dd", ".28s");
      svg.appendChild(path);
    });
    if (opts.delay) svg.style.setProperty("--ddl", `${opts.delay}s`);
    return svg;
  }

  // dibujar cuando aparece; temblar (boil) solo mientras está en pantalla
  const drawIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) {
        if (!el.classList.contains("is-drawn") && !el.dataset.manual) el.classList.add("is-drawn");
        if (!reduce) el.classList.add("is-live");
      } else el.classList.remove("is-live");
    });
  }, { threshold: 0.4, rootMargin: "0px 0px -8% 0px" });
  const watch = (svg) => { drawIO.observe(svg); return svg; };

  /* ---- Encabezados: número en círculo, título que cae letra por letra, subrayado ---- */
  if (!reduce) document.documentElement.classList.add("js-titles");
  const unders = ["under", "under3", "under2"];
  $$(".section__title").forEach((t, k) => {
    const text = t.textContent;
    t.setAttribute("aria-label", text);
    const wrap = document.createElement("span");
    wrap.setAttribute("aria-hidden", "true");
    // letras agrupadas por palabra: así la línea solo se corta entre palabras
    let i = 0;
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { wrap.appendChild(document.createTextNode(" ")); i++; return; }
      const wd = document.createElement("span");
      wd.className = "wd";
      [...part].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "ch"; c.textContent = ch;
        c.style.setProperty("--i", i);
        c.style.setProperty("--cr", `${((i * 37) % 13) - 6}deg`);
        wd.appendChild(c); i++;
      });
      wrap.appendChild(wd);
    });
    t.textContent = "";
    t.appendChild(wrap);
    const u = doodle(unders[k % unders.length], "doodle--under");
    u.dataset.manual = "1";
    u.style.setProperty("--ddl", `${0.25 + text.length * 0.032}s`);
    t.appendChild(u);
    drawIO.observe(u);
  });
  const titleIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-set");
      const u = en.target.querySelector(".doodle");
      if (u) u.classList.add("is-drawn");
      titleIO.unobserve(en.target);
    });
  }, { threshold: 0.5 });
  $$(".section__title").forEach((t) => titleIO.observe(t));

  $$(".section__num").forEach((n) => {
    const num = (n.textContent.match(/\d+/) || [""])[0];
    n.textContent = num;
    n.setAttribute("aria-hidden", "true");
    n.appendChild(watch(doodle("circle", "doodle--circle", { delay: 0.1 })));
  });

  /* ---- Garabatos sueltos ---- */
  $$("[data-doodle]").forEach((el) => {
    const kind = el.dataset.doodle;
    if (kind === "under") el.appendChild(watch(doodle("under3", "doodle--under", { delay: 0.5 })));
    if (kind === "circle") el.appendChild(watch(doodle("circle", "doodle--circle", { delay: 0.3 })));
  });
  /* ---- Tipografía variable: textos que se estiran al aparecer ---- */
  if (!reduce) {
    document.documentElement.classList.add("stretch-js");
    const stretchIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-wide");
        stretchIO.unobserve(en.target);
      });
    }, { threshold: 0.35 });
    $$("[data-stretch]").forEach((el) => stretchIO.observe(el));
  }

  /* ---- Hoja de cuaderno: se escribe sola, tacha "de día" y corrige en rojo ---- */
  const note = $("#note");
  if (note) {
    Object.assign(D, {
      strike: { vb: "0 0 200 40", fit: "none", p: ["M4 25 C 50 17, 120 23, 196 13", "M10 15 C 70 22, 130 11, 192 25"] },
      moon:   { vb: "0 0 100 100", p: ["M62 8 C 28 12, 12 44, 22 70 C 32 94, 66 100, 90 80 C 60 86, 38 64, 42 42 C 45 26, 52 15, 62 8"] },
      zzz:    { vb: "0 0 120 90", p: ["M8 54 L 34 52 L 9 80 L 37 79", "M47 28 L 68 27 L 47 50 L 70 49", "M82 5 L 97 5 L 82 22 L 99 21"] },
      stars:  { vb: "0 0 120 60", p: ["M20 8 L 21 42 M 4 26 L 37 25", "M70 20 L 70 46 M 57 33 L 83 32", "M104 5 L 104 23 M 95 14 L 113 14"] },
    });
    const x = $(".note__x", note), fix = $(".note__fix", note), art = $(".note__art", note);
    const marks = [];
    const add = (parent, svg) => { svg.dataset.manual = "1"; parent.appendChild(svg); marks.push(watch(svg)); };
    if (x) add(x, doodle("strike", "doodle--strike", { delay: 2.15, step: 0.18 }));
    if (fix) add(fix, doodle("circle", "doodle--circle", { delay: 3.0 }));
    if (art) {
      add(art, doodle("zzz", "d-zzz", { delay: 4.1, step: 0.22 }));
      add(art, doodle("moon", "d-moon", { delay: 4.5 }));
      add(art, doodle("stars", "d-stars", { delay: 4.9, step: 0.12 }));
    }
    if (reduce) marks.forEach((m) => m.classList.add("is-drawn"));
    else {
      document.documentElement.classList.add("note-js");
      new IntersectionObserver(([en], obs) => {
        if (!en.isIntersecting) return;
        obs.disconnect();
        note.classList.add("is-writing");
        marks.forEach((m) => m.classList.add("is-drawn"));
        setTimeout(() => note.classList.add("is-written"), 6000);
      }, { threshold: 0.45 }).observe(note);
    }
  }

  const avatarWin = $(".win--avatar");
  if (avatarWin) {
    avatarWin.appendChild(watch(doodle("crown", "doodle--crown", { delay: 1.1, step: 0.12 })));
    const note = document.createElement("span");
    note.className = "hero-note hero-note--yo";
    note.setAttribute("aria-hidden", "true");
    note.textContent = "yo";
    note.appendChild(watch(doodle("arrow", "doodle--white", { delay: 1.5 })));
    avatarWin.appendChild(note);
  }
  const hand = $(".contact__hand");
  if (hand) hand.appendChild(watch(doodle("curl", "doodle--curl", { delay: 0.6 })));
  const qStage = $(".quote__stage");
  if (qStage) {
    qStage.appendChild(watch(doodle("star", "doodle--star s-a", { delay: 0.2 })));
    qStage.appendChild(watch(doodle("star", "doodle--star s-b", { delay: 0.6 })));
  }

  /* ---- Fotos: fotocopia + trama + fecha de cámara digital ---- */
  const stampTxt = (() => {
    try {
      const d = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-");
      return `'${d[0].slice(2)} ${d[1]} ${d[2]}`;
    } catch (_) { return "'26 12 05"; }
  })();
  const shots = [];
  $$(".sticker-frame img, .sticker img, .avatar__img img").forEach((img) => {
    const w = document.createElement("span");
    w.className = "xerox";
    const st = img.closest(".sticker");
    if ((st && [1, 4].includes($$(".desk .sticker").indexOf(st))) || img.closest(".card--web")) w.classList.add("xerox--red");
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    const stamp = document.createElement("span");
    stamp.className = "stamp"; stamp.setAttribute("aria-hidden", "true"); stamp.textContent = stampTxt;
    w.appendChild(stamp);
    shots.push(w);
  });
  // "revelado" con flash la primera vez que aparece
  if (!reduce) {
    const shotIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const w = en.target;
        w.classList.add("is-shot");
        w.querySelector("img").addEventListener("animationend", () => w.classList.remove("is-shot"), { once: true });
        shotIO.unobserve(w);
      });
    }, { threshold: 0.45 });
    shots.forEach((w) => shotIO.observe(w));
  }
  // en el celu no hay hover: la foto toma color cuando pasa por el centro de la pantalla
  if (touch) {
    const colorIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle("is-color", en.isIntersecting));
    }, { rootMargin: "-38% 0px -38% 0px" });
    shots.forEach((w) => colorIO.observe(w));
  }

  /* ---- Tacto: onda al tocar + vibración cortita (Android) ---- */
  let lastType = "mouse";
  window.addEventListener("pointerdown", (e) => { lastType = e.pointerType; }, { passive: true, capture: true });
  if (!reduce && document.body.animate) {
    document.addEventListener("click", (e) => {
      if (lastType !== "touch" || (!e.clientX && !e.clientY)) return;
      const r = document.createElement("i");
      r.className = "ring";
      r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      r.animate([{ transform: "scale(.4)", opacity: 1 }, { transform: "scale(6)", opacity: 0 }],
        { duration: 600, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }).onfinish = () => r.remove();
    });
  }
  $$("[data-copy], [data-skin], .btn, .tab").forEach((b) => b.addEventListener("click", () => { if (lastType === "touch") buzz(9); }));

  /* ---- Moodboard: los stickers entran de a uno, como si los pegaran contra la pared ---- */
  const deskEl = $("#desk");
  if (deskEl && !reduce) {
    const sts = $$(".sticker", deskEl);
    deskEl.classList.add("pre-slap");
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      deskEl.classList.remove("pre-slap");
      sts.forEach((st, k) => {
        st.style.setProperty("--k", k);
        st.classList.add("is-slap");
        const done = (e) => { if (e.animationName !== "tape") return; st.classList.remove("is-slap"); st.removeEventListener("animationend", done); };
        st.addEventListener("animationend", done);
      });
    }, { threshold: 0.18 }).observe(deskEl);
  }

  /* ---- Hero: todo el contenido se queda atrás al bajar (parallax) ----
     Título, texto y avatar se mueven JUNTOS (nunca uno encima del otro).
     Se usan las propiedades translate/scale para no pelear con los
     transform de .reveal y del tilt del avatar. */
  if (!reduce) {
    const brand = $(".hero__brand"), copy = $(".hero__copy"), avatar = $(".win--avatar"), bottom = $(".hero__bottom");
    const layers = [brand, copy, avatar].filter(Boolean);
    let ticking = false, off = false;
    const upd = () => {
      ticking = false;
      const y = window.scrollY, vh = window.innerHeight;
      if (y > vh * 1.2) {
        if (!off) { off = true; layers.forEach((el) => (el.style.visibility = "hidden")); }
        return;
      }
      if (off) { off = false; layers.forEach((el) => (el.style.visibility = "")); }
      const k = Math.min(y / vh, 1);
      const ty = `0 ${(y * 0.3).toFixed(1)}px`;
      layers.forEach((el) => (el.style.translate = ty));
      if (brand) { brand.style.scale = (1 - k * 0.07).toFixed(4); brand.style.opacity = (1 - k * 0.9).toFixed(3); }
      if (bottom) bottom.style.opacity = (1 - Math.min(k * 1.25, 0.95)).toFixed(3);
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener("resize", upd, { passive: true });
  }
})();
