// A torus knot swept with a circular cross section. The mesh is shared by all frames.
type Vec = [number, number, number];
const { sin, cos, PI, hypot } = Math;
const segments = 160,
  sides = 40;
const unit = ([x, y, z]: Vec): Vec => {
  const n = hypot(x, y, z);
  return [x / n, y / n, z / n];
};
const cross = ([a, b, c]: Vec, [x, y, z]: Vec): Vec => [b * z - c * y, c * x - a * z, a * y - b * x];
function path(t: number): Vec {
  const r = 1.72 + 0.76 * cos(3 * t);
  return [r * cos(2 * t), r * sin(2 * t), 1.06 * sin(3 * t)];
}
function createGeometry() {
  const mesh: Vec[] = [];
  for (let i = 0; i < segments; i++) {
    const t = (i * PI * 2) / segments,
      p = path(t),
      q = path(t + 0.001);
    const forward = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
    const right = unit(cross(forward, [0, 0, 1])),
      up = cross(forward, right);
    for (let j = 0; j < sides; j++) {
      const a = (2 * PI * j) / sides;
      mesh.push(p.map((c, k) => c + 0.69 * (cos(a) * right[k] + sin(a) * up[k])) as Vec);
    }
  }
  // Keep the same longitudinal grooves at both resolutions. Skip alternate rings during a drag.
  const projected = mesh.map((): Vec => [0, 0, 0]);
  const depths = new Float32Array(mesh.length);
  const visible: number[] = [];
  const nextSide = mesh.map((_, i) => ((i + 1) % sides === 0 ? i - sides + 1 : i + 1));
  const shade = mesh.map((_, i) => sin((i * 2 * PI) / sides) * 0.11);
  return { mesh, projected, depths, visible, nextSide, shade };
}
// Avoid allocating the geometry when the visitor starts below the hero.
let geometry: ReturnType<typeof createGeometry> | undefined;
function palette(dark: boolean) {
  return Array.from({ length: 128 }, (_, n) => {
    const light = n / 127,
      hue = 228 - 28 * light;
    return {
      surface: 'hsl(' + hue + ' 89% ' + (dark ? 18 + light * 35 : 25 + light * 58) + '%)',
      line: 'hsla(' + (hue + 6) + ' 98% ' + (dark ? 76 + light * 21 : 16 + light * 34) + '% / .88)',
    };
  });
}
const day = palette(false),
  night = palette(true);
export function draw(
  canvas: HTMLCanvasElement,
  yaw: number,
  pitch: number,
  dark: boolean,
  moving = false,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { mesh, projected, depths, visible, nextSide, shade } = (geometry ??= createGeometry());
  const size = canvas.width,
    stride = moving ? 2 * sides : sides;
  const cy = cos(yaw),
    sy = sin(yaw),
    cp = cos(pitch),
    sp = sin(pitch);
  const colors = dark ? night : day;
  ctx.clearRect(0, 0, size, size);
  for (let ring = 0; ring < mesh.length; ring += stride) {
    for (let i = ring; i < ring + sides; i++) {
      const [x, y, z] = mesh[i];
      const a = x * cy - y * sy,
        b = x * sy + y * cy;
      const depth = b * sp + z * cp,
        k = size / (7.15 - depth * 0.28);
      const point = projected[i];
      point[0] = size * 0.5 + a * k;
      point[1] = size * 0.51 + (b * cp - z * sp) * k;
      point[2] = depth;
    }
  }
  // Only sort front-facing quads. Buffers are reused between pointer events.
  visible.length = 0;
  for (let ring = 0; ring < mesh.length; ring += stride) {
    for (let i = ring; i < ring + sides; i++) {
      const a = projected[i],
        b = projected[(i + stride) % mesh.length],
        d = projected[nextSide[i]];
      if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) >= 0) continue;
      const c = projected[(nextSide[i] + stride) % mesh.length];
      depths[i] = a[2] + b[2] + c[2] + d[2];
      visible.push(i);
    }
  }
  visible.sort((a, b) => depths[a] - depths[b]);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const i of visible) {
    const a = projected[i],
      b = projected[(i + stride) % mesh.length],
      c = projected[(nextSide[i] + stride) % mesh.length],
      d = projected[nextSide[i]];
    const light = 0.42 + depths[i] * 0.056 - (a[1] / size - 0.45) * 0.55 + shade[i];
    const color = colors[Math.max(0, Math.min(127, Math.round(light * 127)))];
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    ctx.fillStyle = color.surface;
    ctx.fill();
    ctx.lineWidth = size / 850;
    ctx.strokeStyle = color.surface;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color.line;
    ctx.lineWidth = size / 485;
    ctx.stroke();
  }
}
