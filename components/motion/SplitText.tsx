import { Fragment, type CSSProperties } from "react";

type SplitTextProps = {
  text: string;
  /** Unidad que se anima: cada letra o cada palabra. */
  by?: "letter" | "word";
  /** Numera las unidades (`--i`) para escalonar una entrada por tiempo. */
  indexed?: boolean;
};

/**
 * Trocea un texto para que una escena anime cada `.split-unit` por separado. Es solo
 * marcado, así que funciona como Server Component. Con `role="text"` VoiceOver lee la frase
 * de una vez en lugar de palabra por palabra; dividido en letras, el nombre lo aporta el
 * elemento padre.
 */
export function SplitText({ text, by = "letter", indexed = false }: SplitTextProps) {
  const words = text.split(" ").map((word) => (by === "letter" ? [...word] : [word]));
  const starts = words.map((_, index) => words.slice(0, index).flat().length);

  return (
    <span className="split" role="text">
      {words.map((units, wordIndex) => (
        <Fragment key={wordIndex}>
          {wordIndex > 0 ? " " : null}
          <span className="split-word">
            {units.map((unit, unitIndex) => (
              <span
                className="split-unit"
                style={indexed ? { "--i": starts[wordIndex] + unitIndex } as CSSProperties : undefined}
                key={unitIndex}
              >
                {unit}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
