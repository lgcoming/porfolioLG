/** El asistente solo existe si están los datos de Cloudflare. Las páginas lo comprueban al compilar. */
export const isAssistantEnabled = () => (
  Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN)
);
