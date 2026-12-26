// =====================================================================
//  THE SAVAGE BASTARD  -  Full screen on phones
//  Sideways phone in a browser: hide the browser's bars and fill the edges.
//  Tablets and the installed app are left alone.
// =====================================================================
const PHONE = navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600;
const INSTALLED = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
const CAN_FULL = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
// iPhones that don't let a web page go full screen: the home screen icon is the only way
const NEEDS_ICON = PHONE && !INSTALLED && !CAN_FULL && /iPhone|iPod/.test(navigator.userAgent);

if (PHONE) {
  const turn = document.getElementById('turn');
  turn.innerHTML = '<div>Turn your phone sideways, partner.' + (NEEDS_ICON ? '<p style="font-size:18px;font-weight:normal;line-height:1.5;margin:24px 0 0">For full screen: tap <b>Share</b>, then <b>Add to Home Screen</b>.<br>Then open the game from its new icon.</p>' : '') + '</div>';
}

// ---------- hide the browser's bars ----------
if (PHONE && !INSTALLED && CAN_FULL) {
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
  // left full screen on purpose (swiped back): stay out until the phone is turned again
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && sideways()) want = false; });
}

// ---------- fill the strips beside the picture with a soft, dim copy of it ----------
const Edges = (() => {
  if (!PHONE) return { tick() {} };
  const b = document.createElement('canvas'), g = b.getContext('2d'); b.width = 256; b.height = 144;
  b.style.cssText = 'width:112%;height:124%;filter:blur(12px) brightness(.6);pointer-events:none';
  document.body.insertBefore(b, document.body.firstChild);
  let n = 0;
  return { tick() {
    const show = innerWidth - W * scale > 8 && innerWidth > innerHeight; b.style.visibility = show ? 'visible' : 'hidden';
    if (!show || n++ % 6) return;
    g.globalAlpha = 0.5; g.drawImage(cv, 0, 0, 256, 144);
  } };
})();
