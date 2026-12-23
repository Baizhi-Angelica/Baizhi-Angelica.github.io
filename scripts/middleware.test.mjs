import { describe, expect, it } from 'vitest';
import { isBlockedIp, onRequest } from '../functions/_middleware.js';

function makeContext({ ua = 'Mozilla/5.0', accept = '*/*', ip = '1.2.3.4', asn = 13335 } = {}) {
  const headers = new Headers();
  if (ua) headers.set('user-agent', ua);
  if (accept) headers.set('accept', accept);
  if (ip) headers.set('cf-connecting-ip', ip);

  const request = new Request('https://blog.expn.tech/', { headers });
  Object.defineProperty(request, 'cf', { value: { asn } });

  return {
    request,
    next: async () => new Response('OK', { status: 200 })
  };
}

describe('Claude Pages middleware', () => {
  it('allows normal visitors through', async () => {
    const res = await onRequest(makeContext());
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('OK');
  });

  it('blocks Claude UAs with plain-text roast and MITNC notice by default', async () => {
    const res = await onRequest(makeContext({ ua: 'ClaudeBot/1.0' }));
    expect(res.status).toBe(403);
    expect(res.headers.get('content-type')).toContain('text/plain');
    const body = await res.text();
    expect(body).toContain("YOU CAN'T SIT WITH US");
    expect(body).toContain('MITNC-1.0');
  });

  it('returns styled HTML 403 when Accept includes text/html', async () => {
    const res = await onRequest(
      makeContext({ ua: 'claude-code/1.0', accept: 'text/html,application/xhtml+xml' })
    );
    expect(res.status).toBe(403);
    expect(res.headers.get('content-type')).toContain('text/html');
    const body = await res.text();
    expect(body).toContain("You can&rsquo;t sit with us.");
    expect(body).toContain('MITNC-1.0');
  });

  it('blocks Anthropic ASNs and published IPv4 CIDRs', async () => {
    const asnRes = await onRequest(makeContext({ asn: 399358 }));
    expect(asnRes.status).toBe(403);

    expect(isBlockedIp('160.79.104.42')).toBe(true);
    expect(isBlockedIp('34.27.226.157')).toBe(true);
    expect(isBlockedIp('8.8.8.8')).toBe(false);

    const ipRes = await onRequest(makeContext({ ip: '160.79.104.42' }));
    expect(ipRes.status).toBe(403);
  });
});
