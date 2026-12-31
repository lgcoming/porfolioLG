import {
  ALPHA_BUCKETS,
  alphaStep,
  between,
  clamp,
  smooth,
  tint,
  tintStep,
  type FieldFrame,
  type Hue,
} from "@/components/motion/field/shared";

type Node = {
  x: number;
  y: number;
  /** Deriva propia en px/s: nunca se agota, así la red no se queda quieta. */
  driftX: number;
  driftY: number;
  /** Impulso en px/s que dejan el puntero, el scroll y los pulsos; se amortigua. */
  pushX: number;
  pushY: number;
  /** Posición pintada, con el parallax ya aplicado. */
  px: number;
  py: number;
  depth: number;
  radius: number;
  phase: number;
  hue: Hue;
  /** Energía recibida de pulsos y señales (0 a 1). */
  charge: number;
  /** Cuánto se ha encendido el nodo en la entrada (0 a 1). */
  lit: number;
};

type Signal = { from: Node; to: Node; travelled: number; hops: number };

type Ripple = { x: number; y: number; power: number; born: number; age: number };

const LINK_DISTANCE = 148;
const POINTER_REACH = 210;
const POINTER_LINK = 185;
const PUSH_DECAY_MS = 900;
const CHARGE_DECAY_MS = 620;
const MAX_PUSH = 120;
const SIGNAL_SPEED = 230;
const IGNITION_MS = 1500;
const RIPPLE_SPEED = 0.62;

/** Vida de un aro en ms: cuanto más fuerte, más lejos llega. */
const lifeOf = ({ power }: Ripple) => 520 + power * 900;

/** Como `Math.hypot`, que es varias veces más lento y aquí se llama miles de veces por fotograma. */
const lengthOf = (x: number, y: number) => Math.sqrt(x * x + y * y);

const HUES = ["green", "cyan"] as const;

/** Un cajón por color y escalón de opacidad. */
const createBuckets = (): Record<Hue, number[][]> => ({
  green: Array.from({ length: ALPHA_BUCKETS }, () => []),
  cyan: Array.from({ length: ALPHA_BUCKETS }, () => []),
});

/** Rellena de una vez los círculos (x, y, radio) de cada cajón y los vacía. */
function fillCircles(context: CanvasRenderingContext2D, buckets: Record<Hue, number[][]>) {
  for (const hue of HUES) {
    buckets[hue].forEach((circles, step) => {
      if (!circles.length) return;
      context.fillStyle = tintStep(hue, step);
      context.beginPath();
      for (let index = 0; index < circles.length; index += 3) {
        const radius = circles[index + 2];
        context.moveTo(circles[index] + radius, circles[index + 1]);
        context.arc(circles[index], circles[index + 1], radius, 0, Math.PI * 2);
      }
      context.fill();
      circles.length = 0;
    });
  }
}

export function createNetwork({ density, mobile }: { density: number; mobile: boolean }) {
  let nodes: Node[] = [];
  let signals: Signal[] = [];
  let ripples: Ripple[] = [];
  let nextSignal = 0;
  let ignition: { start: number; x: number; y: number } | null = null;
  let fieldWidth = 0;
  let fieldHeight = 0;
  const maxSignals = mobile ? 3 : 8;
  // Enlaces y nodos agrupados por color y opacidad: unas pocas decenas de trazos por fotograma.
  const links = createBuckets();
  const halos = createBuckets();
  const cores = createBuckets();

  const contain = (node: Node) => {
    const margin = node.radius * 3.2;
    const maxX = Math.max(margin, fieldWidth - margin);
    const maxY = Math.max(margin, fieldHeight - margin);
    if (node.x < margin || node.x > maxX) {
      const inward = node.x < margin ? 1 : -1;
      node.x = clamp(node.x, margin, maxX);
      node.driftX = Math.abs(node.driftX) * inward;
      node.pushX = Math.abs(node.pushX) * inward * 0.82;
    }
    if (node.y < margin || node.y > maxY) {
      const inward = node.y < margin ? 1 : -1;
      node.y = clamp(node.y, margin, maxY);
      node.driftY = Math.abs(node.driftY) * inward;
      node.pushY = Math.abs(node.pushY) * inward * 0.82;
    }
  };

  const resize = (width: number, height: number) => {
    if (nodes.length) {
      // Reescala la red existente: redimensionar la ventana no la vuelve a barajar.
      for (const node of nodes) {
        node.x *= width / fieldWidth;
        node.y *= height / fieldHeight;
      }
      fieldWidth = width;
      fieldHeight = height;
      nodes.forEach(contain);
      return;
    }
    fieldWidth = width;
    fieldHeight = height;
    const base = mobile ? 34 : clamp(Math.round(width / 13), 72, 112);
    const count = Math.max(mobile ? 24 : 52, Math.round(base * density));
    const drift = mobile ? 5 : 11;
    nodes = Array.from({ length: count }, (_, index) => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      return {
        x,
        y,
        px: x,
        py: y,
        driftX: between(-drift, drift),
        driftY: between(-drift, drift),
        pushX: 0,
        pushY: 0,
        depth: between(0.35, 1),
        radius: index % 8 === 0 ? 2.25 : between(0.58, 1.73),
        phase: Math.random() * Math.PI * 2,
        hue: index % 3 === 0 ? "green" : "cyan",
        charge: 0,
        lit: 1,
      };
    });
  };

  const neighbours = (origin: Node, except?: Node) => nodes.filter((node) => (
    node !== origin
    && node !== except
    && lengthOf(node.x - origin.x, node.y - origin.y) < LINK_DISTANCE * 0.92
  ));

  const launchSignal = (origin: Node, hops: number) => {
    if (signals.length >= maxSignals) return;
    const options = neighbours(origin);
    if (!options.length) return;
    signals.push({ from: origin, to: options[Math.floor(Math.random() * options.length)], travelled: 0, hops });
  };

  const ripple = (x: number, y: number, power: number) => {
    ripples.push({ x, y, power, born: performance.now(), age: 0 });
    let closest: Node | undefined;
    let best = Infinity;
    for (const node of nodes) {
      const distance = lengthOf(node.x - x, node.y - y);
      if (distance < best) {
        best = distance;
        closest = node;
      }
    }
    if (closest && best < 320) launchSignal(closest, 2 + Math.round(power * 3));
  };

  const nudge = (scrollDelta: number) => {
    for (const node of nodes) {
      const green = node.hue === "green";
      node.x += scrollDelta * (green ? 0.075 : -0.045);
      node.y -= scrollDelta * (green ? 0.022 : 0.012);
      contain(node);
    }
  };

  /** Apaga la red y la vuelve a encender como una onda que nace en el punto dado. */
  const ignite = (time: number, x: number, y: number) => {
    ignition = { start: time, x, y };
    for (const node of nodes) node.lit = 0;
    ripple(x, y, 1);
  };

  const updateIgnition = ({ time, width, height }: FieldFrame) => {
    if (!ignition) return;
    const progress = clamp((time - ignition.start) / IGNITION_MS);
    const reach = lengthOf(width, height) * 0.62;
    const front = (1 - (1 - progress) ** 2.2) * (reach + 180);
    for (const node of nodes) {
      const distance = lengthOf(node.x - ignition.x, node.y - ignition.y);
      const lit = smooth(clamp((front - distance) / 180));
      // El frente de la onda deja cargados los nodos que acaba de encender.
      if (lit > node.lit && lit < 0.98) node.charge = Math.max(node.charge, 0.85);
      node.lit = Math.max(node.lit, lit);
    }
    if (progress >= 1) {
      ignition = null;
      for (const node of nodes) node.lit = 1;
    }
  };

  const updateRipples = ({ time, delta }: FieldFrame) => {
    ripples = ripples.filter((wave) => {
      // Con el reloj y no con `delta`, que está recortado: en un equipo lento no se acumulan.
      wave.age = Math.max(0, time - wave.born);
      return wave.age < lifeOf(wave);
    });
    for (const wave of ripples) {
      const radius = wave.age * RIPPLE_SPEED;
      const fade = 1 - wave.age / lifeOf(wave);
      for (const node of nodes) {
        const dx = node.x - wave.x;
        const dy = node.y - wave.y;
        const distance = lengthOf(dx, dy) || 1;
        const proximity = 1 - Math.abs(distance - radius) / 42;
        if (proximity <= 0) continue;
        const energy = proximity * fade * wave.power;
        node.charge = Math.max(node.charge, Math.min(1, energy * 1.5));
        node.pushX += (dx / distance) * energy * delta * 0.9;
        node.pushY += (dy / distance) * energy * delta * 0.9;
      }
    }
  };

  const updateNodes = ({ delta, time, width, height, pointer, calm }: FieldFrame) => {
    const seconds = delta / 1000;
    const pushDecay = Math.exp(-delta / PUSH_DECAY_MS);
    const chargeDecay = Math.exp(-delta / CHARGE_DECAY_MS);
    const shiftX = (pointer.x - width / 2) * -0.018 * pointer.presence;
    const shiftY = (pointer.y - height / 2) * -0.018 * pointer.presence;

    for (const node of nodes) {
      if (pointer.presence > 0.05) {
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const distance = lengthOf(dx, dy) || 1;
        if (distance < POINTER_REACH) {
          const force = (1 - distance / POINTER_REACH) * 620 * seconds * pointer.presence;
          node.pushX += (dx / distance) * force;
          node.pushY += (dy / distance) * force;
        }
      }
      node.pushX = clamp(node.pushX * pushDecay, -MAX_PUSH, MAX_PUSH);
      node.pushY = clamp(node.pushY * pushDecay, -MAX_PUSH, MAX_PUSH);
      node.x += (node.driftX + node.pushX) * seconds;
      node.y += (node.driftY + node.pushY) * seconds;
      node.charge *= chargeDecay;
      contain(node);
      node.px = node.x + shiftX * node.depth;
      node.py = node.y + shiftY * node.depth;
    }

    if (!calm && time > nextSignal) {
      nextSignal = time + between(260, mobile ? 1700 : 720);
      launchSignal(nodes[Math.floor(Math.random() * nodes.length)], 4);
    }
  };

  const drawLinks = ({ context }: FieldFrame) => {
    for (let i = 0; i < nodes.length; i += 1) {
      const first = nodes[i];
      if (first.lit < 0.02) continue;
      for (let j = i + 1; j < nodes.length; j += 1) {
        const second = nodes[j];
        const dx = first.x - second.x;
        if (dx > LINK_DISTANCE || dx < -LINK_DISTANCE) continue;
        const dy = first.y - second.y;
        if (dy > LINK_DISTANCE || dy < -LINK_DISTANCE) continue;
        const distance = lengthOf(dx, dy);
        if (distance >= LINK_DISTANCE) continue;
        const closeness = 1 - distance / LINK_DISTANCE;
        const energy = Math.min(first.charge, 1) * 0.5 + Math.min(second.charge, 1) * 0.5;
        const step = alphaStep(closeness * (0.36 + energy * 0.75) * Math.min(first.lit, second.lit));
        if (!step) continue;
        links[first.hue][step].push(first.px, first.py, second.px, second.py);
      }
    }

    context.lineWidth = 0.7;
    for (const hue of HUES) {
      links[hue].forEach((segments, step) => {
        if (!segments.length) return;
        context.strokeStyle = tintStep(hue, step);
        context.beginPath();
        for (let index = 0; index < segments.length; index += 4) {
          context.moveTo(segments[index], segments[index + 1]);
          context.lineTo(segments[index + 2], segments[index + 3]);
        }
        context.stroke();
        segments.length = 0;
      });
    }
  };

  const drawPointerLinks = ({ context, pointer }: FieldFrame) => {
    if (pointer.presence < 0.05) return;
    context.lineWidth = 0.65;
    for (const node of nodes) {
      const distance = lengthOf(node.px - pointer.x, node.py - pointer.y);
      if (distance >= POINTER_LINK) continue;
      context.strokeStyle = tint(node.hue, (1 - distance / POINTER_LINK) * 0.42 * pointer.presence * node.lit);
      context.beginPath();
      context.moveTo(pointer.x, pointer.y);
      context.lineTo(node.px, node.py);
      context.stroke();
    }
  };

  const drawSignals = ({ context, delta }: FieldFrame) => {
    context.lineCap = "round";
    signals = signals.filter((signal) => {
      const { from, to } = signal;
      const length = lengthOf(to.x - from.x, to.y - from.y) || 1;
      // Si los nodos se separan el enlace se rompe y la señal se pierde.
      if (length > LINK_DISTANCE * 1.1 || !from.lit || !to.lit) return false;
      signal.travelled += (SIGNAL_SPEED * delta) / 1000;
      const head = Math.min(1, signal.travelled / length);
      const tail = Math.max(0, (signal.travelled - 34) / length);
      const headX = from.px + (to.px - from.px) * head;
      const headY = from.py + (to.py - from.py) * head;

      context.strokeStyle = tint(to.hue, 0.85);
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(from.px + (to.px - from.px) * tail, from.py + (to.py - from.py) * tail);
      context.lineTo(headX, headY);
      context.stroke();
      context.fillStyle = "rgba(236, 255, 246, 0.95)";
      context.beginPath();
      context.arc(headX, headY, 1.5, 0, Math.PI * 2);
      context.fill();

      if (head < 1) return true;
      to.charge = Math.max(to.charge, 0.8);
      if (signal.hops <= 1) return false;
      const options = neighbours(to, from);
      if (!options.length) return false;
      signal.from = to;
      signal.to = options[Math.floor(Math.random() * options.length)];
      signal.travelled = 0;
      signal.hops -= 1;
      return true;
    });
    context.lineCap = "butt";
  };

  const drawRipples = ({ context }: FieldFrame) => {
    context.lineWidth = 1;
    for (const wave of ripples) {
      const fade = 1 - wave.age / lifeOf(wave);
      const radius = wave.age * RIPPLE_SPEED;
      context.strokeStyle = tint("green", fade * fade * (0.16 + wave.power * 0.34));
      context.beginPath();
      context.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
      context.stroke();
      if (wave.power < 0.5) continue;
      context.strokeStyle = tint("cyan", fade * fade * 0.3);
      context.beginPath();
      context.arc(wave.x, wave.y, radius * 0.72, 0, Math.PI * 2);
      context.stroke();
    }
  };

  const drawNodes = ({ context, time }: FieldFrame) => {
    for (const node of nodes) {
      if (node.lit < 0.02) continue;
      const pulse = 0.68 + Math.sin(time * 0.0011 + node.phase) * 0.28;
      const radius = node.radius * (1 + node.charge * 0.75);
      const halo = alphaStep((pulse * 0.22 + node.charge * 0.2) * node.lit);
      const core = alphaStep(Math.min(1, pulse + node.charge * 0.4) * node.lit);
      if (halo) halos[node.hue][halo].push(node.px, node.py, radius * (3.2 + node.charge * 1.6));
      if (core) cores[node.hue][core].push(node.px, node.py, radius);
    }
    fillCircles(context, halos);
    fillCircles(context, cores);
  };

  const update = (frame: FieldFrame) => {
    updateIgnition(frame);
    updateRipples(frame);
    updateNodes(frame);
  };

  const draw = (frame: FieldFrame) => {
    drawLinks(frame);
    drawPointerLinks(frame);
    drawRipples(frame);
    drawSignals(frame);
    drawNodes(frame);
  };

  return { resize, ignite, ripple, nudge, update, draw };
}
