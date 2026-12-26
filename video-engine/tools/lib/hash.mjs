import crypto from 'node:crypto';
// Canonical JSON: sorted keys, no whitespace, so hashes ignore formatting and key order.
export const canon = (v) => Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object'
  ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v);
export const sha256 = (data) => 'sha256:' + crypto.createHash('sha256').update(data).digest('hex');
export const hashJson = (v) => sha256(canon(v));
