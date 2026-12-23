import { between, clamp, smooth, tint, type FieldFrame, type Hue } from "@/components/motion/field/shared";

type Star = { x: number; y: number; radius: number; alpha: number; twinkle: number; phase: number };

type ShootingStar = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  speed: number;
  length: number;
  age: number;
  life: number;
};

type ConstellationStar = { x: number; y: number; radius: number; phase: number };

type Constellation = {
  stars: ConstellationStar[];
  edges: Array<[number, number]>;
  bright: number;
  cx: number;
  cy: number;
  period: number;
  offset: number;
  depth: number;
  hue: Hue;
};

/** Cielo del hero: estrellas, constelaciones laterales y alguna estrella fugaz. */
export function createSky({ mobile }: { mobile: boolean }) {
  let stars: Star[] = [];
  let twinkling: Star[] = [];
  let constellations: Constellation[] = [];
  let shootingStar: ShootingStar | null = null;
  let nextShootingStar = 0;
  let layer: HTMLCanvasElement | null = null;

  const paintStar = (target: CanvasRenderingContext2D, star: Star, alpha: number) => {
    target.globalAlpha = alpha;
    if (star.radius < 0.7) {
      target.fillRect(star.x, star.y, star.radius * 1.6, star.radius * 1.6);
      return;
    }
    target.beginPath();
    target.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    target.fill();
  };

  // Estrellas diminutas y mayoritariamente tenues; solo una parte parpadea.
  const createStars = (width: number, height: number, dpr: number) => {
    const count = Math.round(Math.min(mobile ? 90 : 230, (width * height) / (mobile ? 4200 : 5600)));
    stars = Array.from({ length: count }, () => {
      const depth = Math.random() ** 2.2;
      // Un 40 % se reparte en las bandas laterales, que el texto central no ocupa.
      const lateral = Math.random() < 0.4;
      const side = Math.random() < 0.5;
      return {
        x: lateral
          ? width * (side ? Math.random() * 0.3 : 0.7 + Math.random() * 0.3)
          : Math.random() * width,
        y: Math.random() * height,
        radius: 0.3 + depth * 0.95,
        alpha: 0.14 + depth * 0.5 + Math.random() * 0.12,
        twinkle: Math.random() < 0.32 ? 0.0006 + Math.random() * 0.0012 : 0,
        phase: Math.random() * Math.PI * 2,
      };
    });
    twinkling = stars.filter((star) => star.twinkle);

    // Las estrellas fijas se pintan una sola vez en un bitmap reutilizado cada fotograma.
    layer ??= document.createElement("canvas");
    layer.width = Math.round(width * dpr);
    layer.height = Math.round(height * dpr);
    const context = layer.getContext("2d");
    if (!context) {
      layer = null;
      twinkling = stars;
      return;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.fillStyle = "#fff";
    for (const star of stars) {
      if (!star.twinkle) paintStar(context, star, star.alpha);
    }
  };

  // Constelaciones pequeñas en los laterales: se trazan, se mantienen y se apagan.
  const createConstellations = (width: number, height: number) => {
    constellations = [];
    const perSide = mobile ? 1 : width < 1200 ? 3 : 4;
    for (const side of [0, 1]) {
      for (let slot = 0; slot < perSide; slot += 1) {
        const scale = (mobile ? 0.72 : 1) * between(0.8, 1.3);
        const count = 4 + Math.floor(Math.random() * 4);
        const points: ConstellationStar[] = [];
        let x = 0;
        let y = 0;
        let angle = Math.random() * Math.PI * 2;
        for (let index = 0; index < count; index += 1) {
          if (index > 0) {
            angle += between(-1.1, 1.1);
            const step = between(24, 62) * scale;
            x += Math.cos(angle) * step;
            y += Math.sin(angle) * step;
          }
          points.push({ x, y, radius: between(0.75, 1.6), phase: Math.random() * Math.PI * 2 });
        }
        const meanX = points.reduce((sum, point) => sum + point.x, 0) / count;
        const meanY = points.reduce((sum, point) => sum + point.y, 0) / count;
        let extent = 0;
        for (const point of points) {
          point.x -= meanX;
          point.y -= meanY;
          extent = Math.max(extent, Math.hypot(point.x, point.y));
        }

        const edges: Array<[number, number]> = [];
        for (let index = 1; index < count; index += 1) edges.push([index - 1, index]);
        if (count >= 5 && Math.random() < 0.6) edges.push([count - 1, count - 4]);

        const band = height / perSide;
        const rawX = mobile
          ? width * (side ? 0.84 : 0.16)
          : width * (side ? between(0.76, 0.96) : between(0.04, 0.24));
        const rawY = mobile
          ? height * (side ? 0.88 : 0.12)
          : band * (slot + 0.5) + between(-0.5, 0.5) * band * 0.45;
        const margin = extent + 14;
        const bright = Math.floor(Math.random() * count);
        points[bright].radius = 1.55;
        const period = between(16000, 28000);
        constellations.push({
          stars: points,
          edges,
          bright,
          cx: clamp(rawX, margin, Math.max(margin, width - margin)),
          cy: clamp(rawY, margin, Math.max(margin, height - margin)),
          period,
          offset: Math.random() * period,
          depth: between(0.4, 1),
          hue: Math.random() < 0.45 ? "green" : "cyan",
        });
      }
    }
  };

  const resize = (width: number, height: number, dpr: number) => {
    createStars(width, height, dpr);
    createConstellations(width, height);
  };

  const drawStars = ({ context, width, height, time, scrollVelocity, calm }: FieldFrame) => {
    context.fillStyle = "#fff";
    if (layer) context.drawImage(layer, 0, 0, width, height);
    for (const star of twinkling) {
      const flicker = star.twinkle && !calm ? 0.62 + Math.sin(time * star.twinkle + star.phase) * 0.38 : 1;
      paintStar(context, star, star.alpha * flicker);
    }

    // Con un scroll rápido las estrellas más cercanas dejan estela en el sentido del avance.
    const stretch = clamp(scrollVelocity * 16, -70, 70);
    if (!calm && Math.abs(stretch) > 3) {
      context.strokeStyle = "#dffcff";
      context.lineWidth = 0.8;
      for (const star of stars) {
        if (star.radius < 0.5) continue;
        context.globalAlpha = Math.min(0.6, star.alpha * 0.9);
        context.beginPath();
        context.moveTo(star.x, star.y);
        context.lineTo(star.x, star.y + stretch * star.radius);
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  };

  const drawConstellations = ({ context, width, height, time, pointer, scrollProgress, calm }: FieldFrame) => {
    const pointerX = (pointer.x - width * 0.5) * 0.02 * pointer.presence;
    const pointerY = (pointer.y - height * 0.5) * 0.02 * pointer.presence;
    context.lineWidth = 0.6;
    for (const constellation of constellations) {
      const cycle = ((time + constellation.offset) % constellation.period) / constellation.period;
      if (cycle >= 0.86) continue;
      let alpha = 1;
      let drawn = 1;
      if (cycle < 0.14) {
        alpha = smooth(cycle / 0.14);
        drawn = alpha;
      } else if (cycle >= 0.72) {
        alpha = 1 - smooth((cycle - 0.72) / 0.14);
      }

      // Más profundidad = más desplazamiento con puntero y scroll (parallax suave).
      const { depth, stars: points, edges, hue } = constellation;
      const drift = calm ? 0 : Math.sin(time * 0.00004 + constellation.offset) * 5 * depth;
      const originX = constellation.cx + pointerX * depth + drift;
      const originY = constellation.cy + pointerY * depth - scrollProgress * 46 * depth;

      context.strokeStyle = tint(hue, 0.24 * alpha);
      context.beginPath();
      for (let index = 0; index < edges.length; index += 1) {
        const portion = clamp(drawn * edges.length - index);
        if (!portion) break;
        const from = points[edges[index][0]];
        const to = points[edges[index][1]];
        context.moveTo(originX + from.x, originY + from.y);
        context.lineTo(originX + from.x + (to.x - from.x) * portion, originY + from.y + (to.y - from.y) * portion);
      }
      context.stroke();

      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        const twinkle = calm ? 1 : 0.7 + Math.sin(time * 0.0016 + point.phase) * 0.3;
        const x = originX + point.x;
        const y = originY + point.y;
        if (index === constellation.bright) {
          context.fillStyle = tint(hue, 0.14 * alpha * twinkle);
          context.beginPath();
          context.arc(x, y, point.radius * 4, 0, Math.PI * 2);
          context.fill();
        }
        context.globalAlpha = 0.78 * alpha * twinkle;
        context.fillStyle = "#e4faff";
        context.beginPath();
        context.arc(x, y, point.radius, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
      }
    }
  };

  const drawShootingStar = ({ context, width, height, time, delta }: FieldFrame) => {
    if (!shootingStar) {
      if (!nextShootingStar) nextShootingStar = time + between(4500, 9000);
      if (time < nextShootingStar) return;
      const fromLeft = Math.random() < 0.5;
      const angle = between(0.24, 0.54);
      shootingStar = {
        x: width * (fromLeft ? between(0.05, 0.5) : between(0.5, 0.95)),
        y: height * between(0.04, 0.42),
        dx: Math.cos(angle) * (fromLeft ? 1 : -1),
        dy: Math.sin(angle),
        speed: (mobile ? 0.55 : 0.75) + Math.random() * 0.35,
        length: (mobile ? 90 : 130) + Math.random() * 90,
        age: 0,
        life: between(900, 1400),
      };
    }

    shootingStar.age += delta;
    const progress = shootingStar.age / shootingStar.life;
    if (progress >= 1) {
      shootingStar = null;
      nextShootingStar = time + between(5000, 10000);
      return;
    }

    // Envolvente suave: aparece, cruza y se desvanece sin cortes.
    const fade = Math.sin(progress * Math.PI);
    const travel = shootingStar.age * shootingStar.speed;
    const headX = shootingStar.x + shootingStar.dx * travel;
    const headY = shootingStar.y + shootingStar.dy * travel;
    const tail = shootingStar.length * (0.45 + fade * 0.55);
    const tailX = headX - shootingStar.dx * tail;
    const tailY = headY - shootingStar.dy * tail;
    const trail = context.createLinearGradient(headX, headY, tailX, tailY);
    trail.addColorStop(0, `rgba(255, 255, 255, ${0.85 * fade})`);
    trail.addColorStop(0.35, `rgba(210, 245, 255, ${0.28 * fade})`);
    trail.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.strokeStyle = trail;
    context.lineWidth = 1.1;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(headX, headY);
    context.lineTo(tailX, tailY);
    context.stroke();
    context.lineCap = "butt";
    context.fillStyle = `rgba(255, 255, 255, ${0.9 * fade})`;
    context.beginPath();
    context.arc(headX, headY, 1.1, 0, Math.PI * 2);
    context.fill();
  };

  const draw = (frame: FieldFrame) => {
    drawStars(frame);
    drawConstellations(frame);
    if (!frame.calm) drawShootingStar(frame);
  };

  return { resize, draw };
}
