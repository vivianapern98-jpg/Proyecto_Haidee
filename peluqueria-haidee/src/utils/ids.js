export function generateCode(prefix) {
  const ts = Date.now().toString(36).toUpperCase().slice(-4);
  const rand = Math.floor(10 + Math.random() * 90);
  return `${prefix}-${ts}${rand}`;
}

export function normalizeText(text) {
  return (text || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
