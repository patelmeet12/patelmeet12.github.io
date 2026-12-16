/** Approved prices must be supplied per currency: { base: { complexity: [min,max] }, platform: { platform: multiplier }, features: { name: [min,max] } }. */
export function estimateScope(selection, pricing) {
  const custom = { label: 'Request a Custom Estimate', range: null };
  const table = pricing?.approved && pricing.currencies?.[selection.currency];
  if (!table) return custom;
  const base = table.base?.[selection.complexity];
  const multiplier = table.platform?.[selection.platform];
  if (!validRange(base) || !Number.isFinite(multiplier) || multiplier <= 0) return custom;
  let [min, max] = base.map(value => value * multiplier);
  for (const feature of selection.features || []) {
    const extra = table.features?.[feature];
    if (!validRange(extra)) return custom;
    min += extra[0]; max += extra[1];
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return custom;
  const format = new Intl.NumberFormat('en', { style: 'currency', currency: selection.currency, maximumFractionDigits: 0 });
  return { label: `${format.format(min)} – ${format.format(max)}`, range: [min, max] };
}
function validRange(value) { return Array.isArray(value) && value.length === 2 && value.every(n => Number.isFinite(n) && n >= 0) && value[1] >= value[0]; }

export function scopeSummary(selection) {
  return [`Platform: ${selection.platform || 'To discuss'}`, `Complexity: ${selection.complexity || 'To discuss'}`, `Features: ${(selection.features || []).join(', ') || 'To discuss'}`, `Timeline: ${selection.timeline || 'Flexible'}`, `Budget: ${selection.budget || 'To discuss'} ${selection.currency || 'USD'}`].join('\n');
}

export function safeCampaign(params) {
  // Codes only, no arbitrary URLs, free text or query strings. Never send form data.
  const result = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = params.get(key);
    if (value && /^[a-zA-Z0-9_-]{1,64}$/.test(value)) result[key] = value;
  }
  return result;
}

export function emailDraft(email, data, summary = '') {
  const lines = ['Hi Meet,', '', 'I would like to discuss a project.', '', ...Object.entries(data).filter(([key]) => !['website', 'consent'].includes(key)).map(([key, value]) => `${key}: ${String(value).replace(/\r/g, '')}`), '', summary];
  return `mailto:${email}?subject=${encodeURIComponent('Project enquiry — ' + (data.projectType || 'Mobile application'))}&body=${encodeURIComponent(lines.join('\n'))}`;
}
