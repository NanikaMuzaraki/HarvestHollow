const In = { keys: new Set(), mx: 0, my: 0, down: false, seen: false };
const MOVE_KEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function listen(stage) {
  const typing = e => /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range', aim = e => { In.mx = e.clientX; In.my = e.clientY; In.seen = true; };
  addEventListener('keydown', e => {
    Snd.wake(); if (e.target.id === 'makername' && e.code === 'Enter') { e.preventDefault(); e.target.blur(); const b = $('#panel [data-do=begin]'); if (b) b.focus(); return; } if (typing(e)) { if (e.code === 'Escape') e.target.blur(); else if ((e.code === 'ArrowUp' || e.code === 'ArrowDown') && Pad.keyNav(e)) e.preventDefault(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (Cut.key(e) || UI.key(e) || Pad.keyNav(e)) { e.preventDefault(); return; }
    if (!Game.on || UI.panel) return; if (MOVE_KEYS[e.code] || e.code === 'Space') e.preventDefault(); In.keys.add(e.code); if (!e.repeat) Me.key(e.code);
  });
  addEventListener('keyup', e => In.keys.delete(e.code)); addEventListener('blur', () => { In.keys.clear(); In.down = false; });
  addEventListener('pointerdown', () => Snd.wake(), true); addEventListener('pointermove', aim); addEventListener('pointerup', () => { In.down = false; });
  stage.addEventListener('pointerdown', e => { aim(e); if (Cut.on) return Cut.press(); if (!Game.on || UI.panel) return; if (e.button === 0) { In.down = true; Me.use(true, true); } else if (e.button === 2) Me.interact(true); });
  addEventListener('contextmenu', e => { if (!typing(e)) e.preventDefault(); });
  stage.addEventListener('wheel', e => { if (Game.on && !UI.panel && !Cut.on) Me.select((P.sel + (e.deltaY > 0 ? 1 : HOTBAR - 1)) % HOTBAR); }, { passive: true });
}
