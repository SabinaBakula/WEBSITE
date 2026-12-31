import { isIP } from 'node:net';

/** Validate a real public HTTPS base URL, optionally including a Pages project path. */
export function validateOrigin(value) {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value.trim()) || /[\s\\?#]/.test(value.trim()) || /%(?![a-f\d]{2})/i.test(value)) throw new Error('Use a public HTTPS URL without credentials, a query or fragment.');
  let url;
  try { url = new URL(value.trim()); } catch { throw new Error('Invalid public website URL.'); }
  const host = url.hostname.toLowerCase();
  const blocked = /(?:^|\.)(?:localhost|local|internal|intranet|lan|home|test|invalid|example|computer)$/;
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.search || url.hash || isIP(host.replace(/^\[|\]$/g,'')) || blocked.test(host) || !host.includes('.') || !host.split('.').every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(label)) || !/[a-z]/.test(host.split('.').at(-1)) || /(?:^|\.)(?:example|example-domain)\.(?:com|net|org)$/.test(host)) throw new Error('Use a real public HTTPS website URL. Internal and placeholder domains are not allowed.');
  url.pathname = url.pathname.replace(/\/{2,}/g,'/').replace(/\/+$/,'') || '/';
  return url.href.replace(/\/+$/,'');
}
