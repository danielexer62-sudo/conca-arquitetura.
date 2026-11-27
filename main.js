(() => {
  // Entrada com a marca
  const intro = document.getElementById("intro");
  if (intro) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("intro-on", "pre");
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      intro.classList.add("is-out");
      document.documentElement.classList.remove("intro-on");
      document.documentElement.classList.add("is-ready");
      setTimeout(() => intro.remove(), 1000);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add("is-in")));
    setTimeout(finish, reduce ? 600 : 2900);
    intro.addEventListener("click", finish);
    addEventListener("keydown", finish, { once: true });
    addEventListener("wheel", finish, { once: true, passive: true });
    addEventListener("touchstart", finish, { once: true, passive: true });
  }

  // Topo sólido ao rolar + item ativo
  const top = document.getElementById("top");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("is-solid", y > 40);
    const menuOpen = document.querySelector(".top__menu")?.getAttribute("aria-expanded") === "true";
    if (Math.abs(y - lastY) > 6) { top.classList.toggle("is-hidden", y > lastY && y > 240 && !menuOpen); lastY = y; }
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const links = [...document.querySelectorAll(".top__nav a")];
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

  // Menu do celular
  const btn = document.querySelector(".top__menu");
  const menu = document.getElementById("menu");
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); }
    else { menu.classList.remove("is-open"); setTimeout(() => { if (btn.getAttribute("aria-expanded") === "false") menu.hidden = true; }, 700); }
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });

  // Aparecer ao rolar
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Formulário: envia pelo WhatsApp quando houver número; até lá, abre o Direct do Instagram com a mensagem copiada.
  const WHATSAPP = "5511956872602";
  const form = document.getElementById("form");
  const msg = form.querySelector(".form__msg");
  // Limpa o texto: tira caracteres de controle e limita o tamanho
  const LIM = { "#f-nome": 80, "#f-tel": 20, "#f-email": 120, "#f-msg": 1500 };
  const v = (id) => form.querySelector(id).value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, "").trim().slice(0, LIM[id] || 200);
  let lastSend = 0;
  const say = (t) => { msg.textContent = t; msg.hidden = false; };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!v("#f-nome")) { say("Preencha seu nome."); return form.querySelector("#f-nome").focus(); }
    if (v("#f-email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("#f-email"))) { say("Confira o e-mail."); return form.querySelector("#f-email").focus(); }
    if (v("#f-tel") && !/^[0-9()+\-\s]{8,20}$/.test(v("#f-tel"))) { say("Confira o telefone."); return form.querySelector("#f-tel").focus(); }
    if (Date.now() - lastSend < 8000) { say("Aguarde alguns segundos para enviar de novo."); return; }
    if (!form.querySelector("#f-ok").checked) { say("Marque a caixa de concordância para enviar."); return; }
    const text = [`Olá, CONCA! Meu nome é ${v("#f-nome")}.`, v("#f-email") && `E-mail: ${v("#f-email")}`, v("#f-tel") && `Telefone: ${v("#f-tel")}`, v("#f-msg") && `\n${v("#f-msg")}`].filter(Boolean).join("\n");
    lastSend = Date.now();
    if (WHATSAPP) { window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); return; }
    try { await navigator.clipboard.writeText(text); say("Mensagem copiada. Cole no Direct do Instagram que acabou de abrir."); }
    catch { say("Abrimos o Direct do Instagram para você falar com a CONCA."); }
    window.open("https://ig.me/m/conca.arq", "_blank", "noopener");
  });

  // Abertura: projetos passando sozinhos (5 s cada), pausa ao clicar
  const hs = document.querySelector(".hs");
  if (hs) {
    const slides = [...hs.querySelectorAll(".hs__slide")];
    const cap = hs.querySelector(".hs__cap"), cur = hs.querySelector("[data-hs-cur]"), name = hs.querySelector("[data-hs-name]");
    const bar = hs.querySelector(".hs__bar span"), pauseBtn = hs.querySelector(".hs__pause");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, timer = null, paused = reduce;
    const runBar = () => { bar.classList.remove("run"); void bar.offsetWidth; if (!paused) bar.classList.add("run"); };
    const go = (n) => {
      slides[i].classList.remove("is-on"); i = (n + slides.length) % slides.length; slides[i].classList.add("is-on");
      const nx = slides[(i + 1) % slides.length].querySelector("img"); nx.loading = "eager";
      cap.classList.add("is-swap");
      setTimeout(() => { cur.textContent = String(i + 1).padStart(2, "0"); name.textContent = slides[i].dataset.name; cap.classList.remove("is-swap"); }, 400);
      runBar();
    };
    const play = () => { clearInterval(timer); if (!paused) timer = setInterval(() => go(i + 1), 5000); runBar(); };
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.textContent = paused ? "▶" : "II";
      pauseBtn.setAttribute("aria-label", paused ? "Continuar as imagens" : "Pausar as imagens");
      play();
    });
    if (reduce) pauseBtn.textContent = "▶";
    // Arrastar com o dedo troca a imagem
    let sx = 0, sy = 0;
    hs.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hs.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(i + (dx < 0 ? 1 : -1)); play(); }
    }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearInterval(timer); else play(); });
    setTimeout(play, 2600);
  }

  // Botão flutuante do WhatsApp: aparece depois da abertura; sem número, leva ao Direct do Instagram
  const wa = document.getElementById("wa");
  if (wa) {
    wa.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá, CONCA! Vim pelo site e gostaria de conversar sobre um projeto.")}` : "https://ig.me/m/conca.arq";
    const show = () => wa.classList.toggle("is-on", scrollY > innerHeight * 0.5 || document.documentElement.scrollHeight <= innerHeight * 1.2);
    addEventListener("scroll", show, { passive: true }); setTimeout(show, 3000);
    // No celular o botão sai da frente quando o formulário e o rodapé estão na tela
    const sendBtn = document.querySelector("#form"), foot = document.querySelector(".foot");
    const seen = new Set();
    const away = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      wa.classList.toggle("is-away", seen.size > 0);
    });
    [sendBtn, foot].forEach((el) => el && away.observe(el));
  }

  /* Cursor bolinha */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const c = document.createElement("div"); c.className = "cursor"; c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c); document.documentElement.classList.add("has-cursor");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100, y = -100, cx = -100, cy = -100, first = true;
    addEventListener("mousemove", (e) => {
      x = e.clientX; y = e.clientY;
      if (first) { cx = x; cy = y; first = false; }
      c.classList.add("is-on");
      const t = e.target;
      c.classList.toggle("is-text", !!t.closest("input:not([type=checkbox]), textarea"));
      c.classList.toggle("is-link", !!t.closest("a, button, label, [role=button], .proj"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => c.classList.remove("is-on"));
    addEventListener("mousedown", () => c.classList.add("is-down"));
    addEventListener("mouseup", () => c.classList.remove("is-down"));
    (function loop() {
      const k = calm ? 1 : 0.28; cx += (x - cx) * k; cy += (y - cy) * k;
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop);
    })();
  }

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
