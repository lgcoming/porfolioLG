/** Medidas de la capa en px CSS; `cell` es el `background-size` de su clase. */
type Layer = { width: number; height: number; cell: number };

/** Dibuja una capa fija del hero en un contexto ya escalado a px CSS. */
type Painter = (context: CanvasRenderingContext2D, layer: Layer) => void;

/** Líneas que se funden hacia los bordes: lo mismo que el fondo y la máscara de `.hero-grid`. */
const paintGrid: Painter = (context, { width, height, cell }) => {
  context.fillStyle = "rgba(0, 217, 255, 0.12)";
  for (let x = 0; x < width; x += cell) context.fillRect(x, 0, 1, height);
  context.fillStyle = "rgba(0, 255, 102, 0.13)";
  for (let y = 0; y < height; y += cell) context.fillRect(0, y, width, 1);

  const x = width * 0.5;
  const y = height * 0.46;
  const fade = context.createRadialGradient(x, y, 0, x, y, Math.hypot(x, height - y));
  fade.addColorStop(0, "#000");
  fade.addColorStop(0.48, "rgba(0, 0, 0, 0.74)");
  fade.addColorStop(0.76, "transparent");
  context.globalCompositeOperation = "destination-in";
  context.fillStyle = fade;
  context.fillRect(0, 0, width, height);
};

/** Oscurece los bordes: los mismos degradados que `.hero-vignette`. */
const paintVignette: Painter = (context, { width, height }) => {
  const bands = context.createLinearGradient(0, 0, 0, height);
  bands.addColorStop(0, "rgba(0, 0, 0, 0.12)");
  bands.addColorStop(0.25, "transparent");
  bands.addColorStop(0.76, "transparent");
  bands.addColorStop(1, "rgba(0, 0, 0, 0.74)");
  context.fillStyle = bands;
  context.fillRect(0, 0, width, height);

  // La elipse de CSS llega hasta la esquina más lejana: un círculo de radio 1 estirado a su medida.
  const radiusX = width * 0.5 * Math.SQRT2;
  const radiusY = height * 0.57 * Math.SQRT2;
  const shade = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(0.48, "rgba(0, 0, 0, 0.045)");
  shade.addColorStop(1, "rgba(0, 0, 0, 0.88)");
  context.translate(width * 0.5, height * 0.43);
  context.scale(radiusX, radiusY);
  context.fillStyle = shade;
  context.fillRect(-width / radiusX, -height / radiusY, (2 * width) / radiusX, (2 * height) / radiusY);
};

export const backdrops = { grid: paintGrid, vignette: paintVignette };
