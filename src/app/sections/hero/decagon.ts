export const LAYERS = 10;
export const SIDES = 10;
export const INITIAL_VIEW = { yaw: -0.16, pitch: 0.55, spacing: 0 };

export function turn(view: typeof INITIAL_VIEW, dx: number, dy: number) {
  return { ...view, yaw: view.yaw + dx, pitch: view.pitch + dy };
}

export function advance(value: number, target: number, reduced: boolean, elapsed: number) {
  const distance = target - value;
  return reduced || Math.abs(distance) < 0.003
    ? target
    : value + distance * (1 - Math.exp(-elapsed / 52));
}

export function geometry(spacing: number) {
  const step = 0.16 + 0.08 * spacing;
  return Array.from({ length: LAYERS }, (_, i) => ({
    center: (i - (LAYERS - 1) / 2) * step,
    thickness: 0.099,
    vertices: Array.from({ length: SIDES }, (_, j) => {
      const angle = ((j + 0.5) * 2 * Math.PI) / SIDES;
      return { x: Math.cos(angle), z: Math.sin(angle) };
    }),
  }));
}

type Point = [number, number];

export function draw(canvas: HTMLCanvasElement, view: typeof INITIAL_VIEW, dark: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.width;
  const scale = size / (2.98 + 0.57 * view.spacing);
  const { sin, cos } = Math;
  const yawSin = sin(view.yaw);
  const yawCos = cos(view.yaw);
  const tilt = sin(view.pitch);
  const height = cos(view.pitch);
  const layers = geometry(view.spacing);
  // Paint the farthest layer first. The viewing side switches when the stack flips.
  if (tilt > 0) layers.reverse();

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  const polygon = (points: Point[], fill: string | CanvasGradient, edge: string, width: number) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  for (const [index, plate] of layers.entries()) {
    const vertices = plate.vertices.map(({ x, z }) => ({
      x: x * yawCos - z * yawSin,
      z: x * yawSin + z * yawCos,
    }));
    const face = (radius: number, side: number): Point[] =>
      vertices.map(({ x, z }) => [
        x * radius,
        (plate.center + side * plate.thickness) * height + z * radius * tilt,
      ]);
    const near = tilt > 0 ? -0.5 : 0.5;
    const top = face(1, near);
    const bottom = face(1, -near);
    for (let i = 0; i < SIDES; i++) {
      const next = (i + 1) % SIDES;
      const normal = (vertices[i].z + vertices[next].z) / 2;
      if (normal * height <= 0) continue;
      const light = 36 + (dark ? 5 : 0) - 16 * (vertices[i].x + vertices[next].x) / 2;
      const wall = ctx.createLinearGradient(...top[i], ...bottom[i]);
      wall.addColorStop(0, 'hsl(214 90% ' + (light + 15) + '%)');
      wall.addColorStop(0.28, 'hsl(218 84% ' + light + '%)');
      wall.addColorStop(1, 'hsl(226 86% ' + (light - 13) + '%)');
      polygon([top[i], top[next], bottom[next], bottom[i]], wall, '#102f7c', 0.004);
    }
    const metal = ctx.createLinearGradient(-1, -1, 1, 0.8);
    metal.addColorStop(0, dark ? '#a3daff' : '#84c9ff');
    metal.addColorStop(0.42, '#3988fb');
    metal.addColorStop(0.75, '#1e56ce');
    metal.addColorStop(1, '#133795');
    polygon(top, metal, '#a9e2ff', 0.009);
    polygon(face(0.957, near), '', '#113b9899', 0.006);
    if (index === LAYERS - 1) {
      polygon(face(0.82, near), '', '#c1e6ff99', 0.005);
      // Brushed finish follows the plane of the exposed face.
      ctx.save();
      ctx.clip();
      ctx.translate(0, (plate.center + near * plate.thickness) * height);
      ctx.scale(1, tilt);
      ctx.rotate(view.yaw);
      ctx.fillStyle = '#d7f1ff24';
      for (let i = -90; i <= 90; i++) ctx.fillRect(-1, i / 100, 2, 0.002);
      ctx.restore();
      for (const [x, y] of face(0.89, near)) {
        ctx.beginPath();
        ctx.ellipse(x, y, 0.019, Math.abs(tilt) * 0.019, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#154093';
        ctx.fill();
        ctx.strokeStyle = '#c5efff';
        ctx.lineWidth = 0.005;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
