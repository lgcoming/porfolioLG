import { tint, type FieldFrame } from "@/components/motion/field/shared";

const ARCS = [
  { hue: "green", radius: 1, start: -0.88, end: 0.62, dash: [5, 13], alpha: 0.34, spin: 0.000025, scroll: 1.8 },
  { hue: "cyan", radius: 0.68, start: -0.15, end: 1.38, dash: [3, 19], alpha: 0.31, spin: -0.00003, scroll: -0.8 },
] as const;

/** Arcos orbitales inspirados en el anillo del logo, con un satélite recorriendo cada uno. */
export function drawOrbits({ context, width, height, time, mobile, pointer, scrollProgress }: FieldFrame) {
  const x = width * (mobile ? 0.5 : 0.72) + (pointer.x - width * 0.5) * 0.045 * pointer.presence;
  const y = height * 0.47 + (pointer.y - height * 0.5) * 0.035 * pointer.presence;
  const base = Math.min(width, height) * (mobile ? 0.31 : 0.39);

  context.save();
  context.translate(x, y);
  context.lineWidth = 0.85;
  for (const arc of ARCS) {
    context.save();
    context.rotate(time * arc.spin + scrollProgress * arc.scroll);
    context.setLineDash([...arc.dash]);
    context.strokeStyle = tint(arc.hue, arc.alpha);
    context.beginPath();
    context.arc(0, 0, base * arc.radius, Math.PI * arc.start, Math.PI * arc.end);
    context.stroke();
    context.setLineDash([]);

    // El satélite va y viene por su arco y se apaga en los extremos.
    const travel = (Math.sin(time * 0.00022 + arc.radius * 4) + 1) / 2;
    const angle = Math.PI * (arc.start + (arc.end - arc.start) * travel);
    const satelliteX = Math.cos(angle) * base * arc.radius;
    const satelliteY = Math.sin(angle) * base * arc.radius;
    const glow = Math.sin(travel * Math.PI);
    context.fillStyle = tint(arc.hue, 0.2 * glow);
    context.beginPath();
    context.arc(satelliteX, satelliteY, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = tint(arc.hue, 0.95 * glow);
    context.beginPath();
    context.arc(satelliteX, satelliteY, 1.9, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  context.restore();
}
