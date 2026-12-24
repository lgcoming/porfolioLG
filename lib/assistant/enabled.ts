/** El asistente solo existe si hay una clave de la API. Las páginas lo comprueban al compilar. */
export const isAssistantEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);
