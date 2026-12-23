import { Fragment } from "react";

type SplitTextProps = {
  text: string;
  /** Unidad que se anima: cada letra o cada palabra. */
  by?: "letter" | "word";
};

/**
 * Trocea un texto para que una escena anime cada `.split-unit` por separado. Es solo
 * marcado, así que funciona como Server Component. Con `role="text"` VoiceOver lee la frase
 * de una vez en lugar de palabra por palabra; dividido en letras, el nombre lo aporta el
 * elemento padre.
 */
export function SplitText({ text, by = "letter" }: SplitTextProps) {
  const words = text.split(" ").map((word) => (by === "letter" ? [...word] : [word]));

  return (
    <span className="split" role="text">
      {words.map((units, wordIndex) => (
        <Fragment key={wordIndex}>
          {wordIndex > 0 ? " " : null}
          <span className="split-word">
            {units.map((unit, unitIndex) => <span className="split-unit" key={unitIndex}>{unit}</span>)}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
