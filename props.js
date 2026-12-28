// =====================================================================
//  THE SAVAGE BASTARD  -  painted props (one picture, props.webp)
//  Used by Jerry Mark's game, Carlsbad, Happy Birds and Lake Day.
//  PROPS: where each thing sits in the picture [x, y, width, height]
//  (made by art/upgrade/tools/props.py)
// =====================================================================
const PROPS_IMG = new Image(); PROPS_IMG.src = 'props.webp?v=1';
const PROPS = {
  spit: [0, 0, 352, 401], stove: [356, 0, 357, 380], stove2: [717, 0, 357, 380], bow: [1078, 0, 84, 340], tear: [1166, 0, 146, 240], hammer: [1316, 0, 110, 240],
  pipe: [1430, 0, 96, 240], wheel: [0, 405, 239, 240], barrel: [243, 405, 181, 240], crate: [428, 405, 222, 240], shoe: [654, 405, 220, 240], bucket: [878, 405, 179, 240],
  crateX: [1061, 405, 222, 240], barrelX: [1287, 405, 182, 240], soap: [0, 649, 300, 235], fence: [304, 649, 330, 223], peas: [638, 649, 300, 217], suitcase: [942, 649, 240, 209],
  vhs: [1186, 649, 340, 203], rock: [0, 888, 240, 201], towel: [244, 888, 240, 188], board: [488, 888, 240, 183], cutOpen: [732, 888, 240, 158], anvil: [976, 888, 240, 139],
  slab: [1220, 888, 360, 116], slabX: [0, 1093, 360, 116], rail: [364, 1093, 240, 109], hand: [608, 1093, 240, 109], cutShut: [852, 1093, 240, 95], beamX: [1096, 1093, 420, 88],
  beam: [0, 1213, 420, 76], arrow: [424, 1213, 330, 52]
};
// Draw a prop with its middle at (x, y). Give w or h (or both, to stretch it). ax, ay = which point sits at (x, y), 0.5 = middle.
// Returns false while the picture is still loading, so the old drawing can stand in.
function prop(name, x, y, o = {}) {
  if (!PROPS_IMG.naturalWidth) return false;
  const [sx, sy, sw, sh] = PROPS[name], w = o.w || o.h * sw / sh, h = o.h || o.w * sh / sw;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1);
  const p = o.part || [0, 0, 1, 1];   // part = only this share of the thing: left, top, right, bottom
  ctx.drawImage(PROPS_IMG, sx + p[0] * sw, sy + p[1] * sh, (p[2] - p[0]) * sw, (p[3] - p[1]) * sh,
    w * (p[0] - (o.ax ?? 0.5)), h * (p[1] - (o.ay ?? 0.5)), w * (p[2] - p[0]), h * (p[3] - p[1]));
  ctx.restore(); return true;
}
