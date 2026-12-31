export const example = {
  project: 'Bursar Recovery',
  update: 'Recovered a paid API result after restarting a local merchant component on Tempo Moderato testnet.',
  result: 'Two retries using the original credential returned 200 and 402. The buyer spent no additional units and the worker ran once.',
  limit: 'Owned test API only. The process retained the buyer credential and server secret; this was not a machine reboot or customer payment.',
  source: 'https://github.com/theweb3wizard/Bursar/blob/main/recovery/CASE.md',
};
export function validSource(value) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; }
}
export function buildDraft(fields, channel) {
  const values = ['project','update','result','limit','source'].map(key => String(fields[key] || '').trim());
  if (values.some(value => !value)) throw new Error('Complete all five fields, including the limitation.');
  const [project, update, result, limit, source] = values;
  if (!validSource(source)) throw new Error('Use a public HTTPS source link without credentials.');
  if (channel === 'x') return `${project}: ${update}\n\n${result}\n\nLimit: ${limit}\n\nSource: ${source}`;
  return `**${project} — update**\n\n**What changed:** ${update}\n\n**Observed result:** ${result}\n\n**What this does not establish:** ${limit}\n\n**Source:** ${source}`;
}
export function warningPhrases(text) {
  return ['guaranteed returns','risk-free','passive income','price prediction','guaranteed profit'].filter(phrase => String(text).toLowerCase().includes(phrase));
}
