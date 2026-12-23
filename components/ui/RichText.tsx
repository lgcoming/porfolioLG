import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { RichText as RichTextContent } from "@/types/content";

type Tone = Exclude<RichTextContent[number], string>["tone"];

type RichTextProps = {
  content: RichTextContent;
  /** Separa el texto en palabras indexadas (`--i`) para animarlas por separado. */
  split?: boolean;
};

const countWords = (text: string) => text.split(" ").filter(Boolean).length;
const textOf = (part: RichTextContent[number]) => (typeof part === "string" ? part : part.text);

function Toned({ tone, className, style, children }: {
  tone: Tone;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  switch (tone) {
    case "strong":
      return <strong className={className} style={style}>{children}</strong>;
    case "code":
      return <em className={className} style={style}>{children}</em>;
    case "ai":
    case "security":
      return (
        <span className={[`statement-${tone}`, className].filter(Boolean).join(" ")} style={style}>
          {children}
        </span>
      );
  }
}

function Words({ text, start }: { text: string; start: number }) {
  let index = start;
  // Se conservan los espacios como texto normal: el párrafo parte las líneas igual que sin dividir.
  return text.split(/( +)/).filter(Boolean).map((token, position) => (
    token.trim()
      ? <span className="split-unit" style={{ "--i": index++ } as CSSProperties} key={position}>{token}</span>
      : token
  ));
}

/** `role="text"`: VoiceOver lee el párrafo de una vez, no palabra por palabra. */
function SplitContent({ content }: { content: RichTextContent }) {
  const starts = content.map((_, index) => (
    content.slice(0, index).reduce((sum, part) => sum + countWords(textOf(part)), 0)
  ));

  return (
    <span className="split" role="text">
      {content.map((part, index) => {
        if (typeof part === "string") return <Words text={part} start={starts[index]} key={index} />;
        // Una sola palabra se anima con su propia etiqueta: así no se rompe `background-clip: text`.
        if (countWords(part.text) === 1) {
          return (
            <Toned tone={part.tone} className="split-unit" style={{ "--i": starts[index] } as CSSProperties} key={index}>
              {part.text}
            </Toned>
          );
        }
        return (
          <Toned tone={part.tone} key={index}>
            <Words text={part.text} start={starts[index]} />
          </Toned>
        );
      })}
    </span>
  );
}

export function RichText({ content, split = false }: RichTextProps) {
  if (split) return <SplitContent content={content} />;
  return content.map((part, index) => (
    typeof part === "string"
      ? <Fragment key={index}>{part}</Fragment>
      : <Toned tone={part.tone} key={index}>{part.text}</Toned>
  ));
}
