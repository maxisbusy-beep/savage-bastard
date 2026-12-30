// =====================================================================
//  THE SAVAGE BASTARD  -  Full screen on phones and tablets
//  Held sideways: hide the browser's and Android's bars, and fill the edges.
//  Works in a browser tab and from the home screen icon. iPads are left alone.
// =====================================================================
const PHONE = navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600;
const TABLET = !PHONE && navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches && !APPLE_TOUCH;   // not by name: some tablets call themselves computers
const INSTALLED = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
const CAN_FULL = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
// iPhones that don't let a web page go full screen: the home screen icon is the only way
const NEEDS_ICON = PHONE && !INSTALLED && !CAN_FULL && /iPhone|iPod/.test(navigator.userAgent);

if (PHONE) {
  const turn = document.getElementById('turn');
  turn.innerHTML = '<div>Turn your phone sideways, partner.' + (NEEDS_ICON ? '<p style="font-size:18px;font-weight:normal;line-height:1.5;margin:24px 0 0">For full screen: tap <b>Share</b>, then <b>Add to Home Screen</b>.<br>Then open the game from its new icon.</p>' : '') + '</div>';
}

// ---------- hide the bars ----------
if ((PHONE || TABLET) && CAN_FULL) {
  let want = true, asking = false;
  const sideways = () => screen.orientation ? screen.orientation.type.startsWith('landscape') : innerWidth > innerHeight;
  const goFull = () => {
    if (!want || asking || document.fullscreenElement || !sideways()) return;
    asking = true;
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}).then(() => { asking = false; });   // refused: the next tap tries again
  };
  const turned = () => {
    want = true;
    if (sideways()) goFull(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  if (screen.orientation) screen.orientation.addEventListener('change', turned); else window.addEventListener('orientationchange', turned);
  window.addEventListener('pointerup', goFull, true);   // some browsers only allow it after a tap
  // left full screen on purpose (swiped back): stay out until the device is turned or the game is opened again
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && sideways()) want = false; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) want = true; });
}

// ---------- fill the strips around the picture with a soft, dim copy of it ----------
const Edges = (() => {
  if (!PHONE && !TABLET) return { tick() {} };
  // shrunk to a tiny picture and stretched back up, which blurs it for free (a real blur slowed the game down)
  const small = () => document.createElement('canvas');
  const m = small(), mg = m.getContext('2d'), b = small(), g = b.getContext('2d'); m.width = 256; m.height = 144; b.width = 32; b.height = 18;
  g.imageSmoothingQuality = 'high';
  b.style.cssText = 'width:112%;height:124%;pointer-events:none;will-change:transform';
  document.body.insertBefore(b, document.body.firstChild);
  let n = 0;
  return { tick() {
    const show = Math.max(innerWidth - W * scale, innerHeight - H * scale) > 8 && innerWidth > innerHeight; b.style.visibility = show ? 'visible' : 'hidden';
    if (!show || n++ % 6) return;
    mg.drawImage(cv, 0, 0, 256, 144);
    g.globalAlpha = 0.5; g.drawImage(m, 0, 0, 32, 18); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.fillRect(0, 0, 32, 18);
  } };
})();
