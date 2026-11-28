// Phone/tablet controls: two thumb sticks (left walks, right looks) and an action button by the right stick.
// Only on touch-only devices (not Chromebooks/laptops, which also have a trackpad).
export const mobile = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
export const stick = { x: 0, y: 0 }, lookStick = { x: 0, y: 0 };   // -1..1, y = up/forward
export function initTouch({ act, label }) {
  if (!mobile) return () => {};
  document.body.classList.add("mobile");
  const el = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; document.body.appendChild(d); return d; };
  const MAX = 52;
  // a stick sits at its resting place, jumps to where the thumb lands, and springs back when let go
  function makeStick(zoneCls, restCls, out) {
    const zone = el("tz " + zoneCls), base = el("tstick " + restCls, "<i></i>"), knob = base.firstChild; let t = null;
    zone.addEventListener("pointerdown", e => { e.preventDefault(); zone.setPointerCapture(e.pointerId); t = { id: e.pointerId, x: e.clientX, y: e.clientY };
      base.style.left = e.clientX + "px"; base.style.top = e.clientY + "px"; base.classList.add("on"); });
    zone.addEventListener("pointermove", e => { if (!t || e.pointerId !== t.id) return;
      let dx = e.clientX - t.x, dy = e.clientY - t.y; const d = Math.hypot(dx, dy); if (d > MAX) { dx *= MAX / d; dy *= MAX / d; }
      knob.style.transform = `translate(${dx}px,${dy}px)`; out.x = dx / MAX; out.y = -dy / MAX; });
    const end = e => { if (!t || e.pointerId !== t.id) return; t = null; out.x = out.y = 0; knob.style.transform = ""; base.style.left = base.style.top = ""; base.classList.remove("on"); };
    zone.addEventListener("pointerup", end); zone.addEventListener("pointercancel", end);
  }
  makeStick("tz-l", "rest-l", stick); makeStick("tz-r", "rest-r", lookStick);
  const btn = document.createElement("button"); btn.className = "tact"; btn.hidden = true; document.body.appendChild(btn);
  btn.addEventListener("pointerdown", e => { e.preventDefault(); act(); });
  let last = null;
  return () => { const t = label(); if (t !== last) { last = t; btn.textContent = t; btn.hidden = !t; } };
}
