// Spring 2027 sponsorship intake. Payment is collected only by Square, never here.
export const packages = {
  'presenting-venue': { name: 'Presenting Venue Sponsor', price: 5000 },
  'community-venue': { name: 'Community Venue Sponsor', price: 1000 },
  'sponsor-bundle': { name: 'Sponsor Table Bundle', price: 250 },
  'weeklong-table': { name: 'Weeklong sponsor table', price: 125 },
  'two-day-table': { name: 'Two-day sponsor table', price: 75 },
  website: { name: 'Website sponsor', price: 75, checkout: 'https://square.link/u/4wqtOUnp' },
  email: { name: 'Email sponsor', price: 75, checkout: 'https://square.link/u/4YrTAh9e' },
  flyer: { name: 'Shopping bag flyers', price: 60, checkout: 'https://square.link/u/mIXrAFmf' },
};
const fields = {
  business_name: ['Business name', 150, true],
  business_category: ['Type of business', 150, true],
  business_description: ['Business description', 1500, true],
  website: ['Website', 300],
  facebook: ['Facebook', 250],
  instagram: ['Instagram', 250],
  contact_name: ['Contact name', 150, true],
  contact_email: ['Contact email', 254, true],
  contact_phone: ['Phone', 40],
  promotion: ['What to promote', 1000],
  table_needs: ['Table needs', 1000],
  notes: ['Additional details', 1000],
};
const allowed = new Set(['package', 'website_check', 'reference', ...Object.keys(fields)]);
const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const maxBytes = 20000;
const escapeHtml = value => value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

// Inline styles and presentation tables render consistently in email clients.
function sponsorshipEmail({offer, clean, mode, id}) {
  const currency = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(offer.price);
  const wrap = value => escapeHtml(value).replace(/\r?\n/g, '<br>');
  const section = (title, keys) => `<h2 style="font-family:Georgia,serif;font-size:19px;color:#684913;margin:24px 0 10px">${title}</h2>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse">${keys.map(key => `<tr><td style="width:35%;padding:10px 12px;border-bottom:1px solid #e4ddce;font-size:13px;font-weight:bold;color:#684913;vertical-align:top">${escapeHtml(fields[key][0])}</td><td style="padding:10px 12px;border-bottom:1px solid #e4ddce;font-size:15px;color:#523e32;vertical-align:top;overflow-wrap:anywhere">${clean[key] ? wrap(clean[key]) : '<span style="color:#827769">Not provided</span>'}</td></tr>`).join('')}</table>`;
  return `<div style="margin:0;padding:22px 8px;background:#f7f3e8;font-family:Arial,sans-serif;color:#523e32">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #e4ddce;border-radius:8px;overflow:hidden">
<tr><td style="background:#b62041;color:#fff;padding:20px 24px;font-family:Georgia,serif;font-size:24px;font-weight:bold">Boutique for a Week<br><span style="font:normal 13px Arial,sans-serif">New sponsorship request · Spring 2027</span></td></tr>
<tr><td style="padding:22px 24px"><div style="background:#f7f3e8;border-radius:6px;padding:16px;margin-bottom:12px"><div style="font-size:13px;font-weight:bold;color:#684913;text-transform:uppercase">Selected sponsorship</div><div style="font: bold 23px Georgia,serif;color:#684913;margin:8px 0">${escapeHtml(offer.name)}</div><div style="font-size:24px;font-weight:bold;color:#b62041">${currency}</div></div>
<div style="border-left:4px solid #b62041;background:#fdf1f4;padding:12px 14px;font-size:14px;line-height:1.5"><strong>${offer.checkout ? 'Payment pending' : 'Application received'}</strong><br>${escapeHtml(mode)}</div>
${section('Business information',['business_name','business_category','business_description','website','facebook','instagram'])}
${section('Primary contact',['contact_name','contact_email','contact_phone'])}
${section('Sponsorship details',offer.checkout ? ['promotion','notes'] : ['promotion','table_needs','notes'])}
<p style="margin-top:26px;font-size:12px;color:#827769">Reference: ${escapeHtml(id)}</p></td></tr>
</table></div>`;
}

async function readJson(request) {
  if (!request.body || Number(request.headers.get('content-length') || 0) > maxBytes) throw new Error('Body too large');
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = '', length = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) { await reader.cancel(); throw new Error('Body too large'); }
    body += decoder.decode(value, {stream:true});
  }
  return JSON.parse(body + decoder.decode());
}
function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(key => !allowed.has(key)) ||
      !Object.hasOwn(packages, data.package) || data.website_check ||
      typeof data.reference !== 'string' || !uuid.test(data.reference)) return null;
  const clean = {};
  for (const [name, [, max, required]] of Object.entries(fields)) {
    const raw = data[name] ?? '';
    if (typeof raw !== 'string' || raw.length > max || (required && !raw.trim())) return null;
    clean[name] = raw.trim();
  }
  if (!email.test(clean.contact_email) || /[\r\n]/.test(clean.contact_email)) return null;
  if (clean.website) {
    try { if (!['http:', 'https:'].includes(new URL(clean.website).protocol)) return null; }
    catch { return null; }
  }
  if (packages[data.package].checkout && clean.table_needs) return null;
  return clean;
}
export function createHandler(send = fetch) {
  return async (request, env) => {
    const origin = request.headers.get('Origin');
    const headers = {'Content-Type':'application/json', 'Cache-Control':'no-store', 'Vary':'Origin'};
    const origins = (env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim());
    if (origin && origins.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
    }
    const reply = (body, status = 200) => new Response(JSON.stringify(body), {status,headers});
    if (new URL(request.url).pathname !== '/application') return reply({ok:false}, 404);
    if (!origin || !origins.includes(origin)) return reply({ok:false},403);
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
    if (request.method !== 'POST') return reply({ok:false},405);
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return reply({ok:false},415);
    if (!env.BREVO_API_KEY || !env.RATE_LIMIT || !env.GLOBAL_LIMIT) return reply({ok:false},503);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip) return reply({ok:false},403);
    let data;
    try { data = await readJson(request); } catch { return reply({ok:false},400); }
    if (data && data.package === 'vendor-bundle') data.package = 'sponsor-bundle';
    const clean = validate(data);
    if (!clean) return reply({ok:false},400);
    const id = data.reference;
    const offer = packages[data.package];
    // Limit per visitor and overall. Cloudflare counters are local/approximate;
    // shortcut: add challenge verification or stricter shared quota if abuse appears.
    try {
      if (!(await env.RATE_LIMIT.limit({key:'ip:'+ip})).success ||
          !(await env.RATE_LIMIT.limit({key:'email:'+clean.contact_email.toLowerCase()})).success ||
          !(await env.GLOBAL_LIMIT.limit({key:'all'})).success) return reply({ok:false},429);
      const mode = offer.checkout ? 'Payment pending; check Square before fulfilling. This email is not proof of payment.' : 'Review business category, table capacity and availability before accepting payment or confirming.';
      const lines = [
        'Spring 2027 sponsorship request', offer.name + ' — $' + offer.price,
        mode, 'Reference: ' + id, '',
        ...Object.entries(fields).map(([key,[label]]) => label + ': ' + (clean[key] || 'Not provided')),
      ];
      const text = lines.join('\n');
      const provider = await send('https://api.brevo.com/v3/smtp/email', {
        method:'POST',
        headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({
          sender:{name:'Boutique for a Week',email:'info@boutiqueforaweek.com'},
          to:[{email:'kendall@boutiqueforaweek.com'}],
          replyTo:{email:clean.contact_email},
          subject:'Spring 2027 sponsorship: '+offer.name+(offer.checkout?' (payment pending)':' (application)'),
          textContent:text,
          htmlContent:sponsorshipEmail({offer, clean, mode, id}),
          headers:{IdempotencyKey:id},
        }),
        signal:AbortSignal.timeout(10000),
      });
      if (!provider.ok) return reply({ok:false},502);
      const accepted = await provider.json();
      if (!accepted.messageId) return reply({ok:false},502);
      return reply({ok:true, ...(offer.checkout ? {checkout:offer.checkout} : {})});
    } catch { return reply({ok:false},502); }
  };
}
export default {fetch:createHandler()};
