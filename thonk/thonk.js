// THONK! mini board — the same little game as on thonkgame.com
(() => {
  const A = "thonk/";
  const board = document.getElementById("thonk-board");
  const scoreEl = document.getElementById("thonk-score");
  const game = document.getElementById("thonk-game");
  if (!board || !scoreEl || !game) return;
  const cast = [
    { k: "blob", w: 5, hp: 1, pts: 10 }, { k: "cyclope", w: 3, hp: 2, pts: 25 },
    { k: "ghost", w: 2, hp: 1, pts: 30 }, { k: "golem", w: 2, hp: 3, pts: 40, s: 1.3 },
    { k: "bombe", w: 3, bomb: true }, { k: "dore", w: .4, hp: 1, pts: 200 },
  ];
  const total = cast.reduce((s, c) => s + c.w, 0);
  const pick = () => { let r = Math.random() * total; for (const c of cast) { if ((r -= c.w) < 0) return c; } return cast[0]; };
  const holes = [];
  let score = 0;
  for (let i = 0; i < 9; i++) {
    const b = document.createElement("button");
    b.className = "thonk-hole"; b.type = "button"; b.setAttribute("aria-label", "Hole " + (i + 1));
    const img = document.createElement("img"); img.alt = "";
    b.appendChild(img); board.appendChild(b);
    const h = { el: b, img, mon: null, hp: 0, timer: 0 };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); bonk(h, e); });
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bonk(h); } });
    holes.push(h);
  }
  function pop(text, x, y, boom) {
    const p = document.createElement("div");
    p.className = "thonk-pop" + (boom ? " boom" : ""); p.textContent = text;
    const r = game.getBoundingClientRect();
    p.style.left = (x - r.left) + "px"; p.style.top = (y - r.top) + "px";
    game.appendChild(p); setTimeout(() => p.remove(), 720);
  }
  function hide(h) { h.el.classList.remove("up", "hit"); h.mon = null; clearTimeout(h.timer); }
  function bonk(h, e) {
    const r = h.el.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX : r.left + r.width / 2, y = e && e.clientY ? e.clientY : r.top + r.height / 2;
    if (!h.mon || h.mon.dead) return;
    const m = h.mon;
    if (m.bomb) {
      h.img.src = A + "bombe_death.webp"; h.el.classList.add("hit");
      pop("BOOM!", x, y, true); score = 0; scoreEl.textContent = score;
      game.classList.remove("shake"); void game.offsetWidth; game.classList.add("shake");
      if (navigator.vibrate) navigator.vibrate(60);
      h.mon = { dead: true };
      clearTimeout(h.timer); h.timer = setTimeout(() => hide(h), 380);
      return;
    }
    h.hp -= 1;
    h.el.classList.add("hit");
    if (h.hp > 0) {
      h.img.src = A + m.k + "_hit.webp";
      pop("THONK!", x, y);
      setTimeout(() => { if (h.mon === m) { h.el.classList.remove("hit"); h.img.src = A + m.k + (h.hp * 2 <= m.hp ? "_damaged.webp" : "_idle1.webp"); } }, 140);
      return;
    }
    h.img.src = A + m.k + "_death.webp";
    pop(m.k === "dore" ? "+200!" : "THONK!", x, y);
    score += m.pts; scoreEl.textContent = score;
    if (navigator.vibrate) navigator.vibrate(15);
    h.mon = { dead: true };
    clearTimeout(h.timer); h.timer = setTimeout(() => hide(h), 260);
  }
  function spawn() {
    const free = holes.filter((h) => !h.mon);
    if (free.length) {
      const h = free[Math.floor(Math.random() * free.length)];
      const m = pick();
      h.mon = m; h.hp = m.hp || 0;
      h.img.src = A + m.k + "_idle1.webp";
      h.img.style.setProperty("--s", m.s || 1);
      h.el.classList.remove("hit");
      requestAnimationFrame(() => h.el.classList.add("up"));
      h.timer = setTimeout(() => hide(h), m.k === "dore" ? 700 : m.bomb ? 1700 : 1500 + Math.random() * 500);
    }
    setTimeout(spawn, 520 + Math.random() * 480);
  }
  cast.forEach((c) => ["idle1", "hit", "death", "damaged"].forEach((f) => { const i = new Image(); i.src = A + c.k + "_" + f + ".webp"; }));
  setTimeout(spawn, 600);
})();
