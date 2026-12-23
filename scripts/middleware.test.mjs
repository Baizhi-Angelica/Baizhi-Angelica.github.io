import { describe, expect, it } from 'vitest';
import {
  EN_VARIANTS,
  ZH_VARIANTS,
  isBlockedIp,
  onRequest,
  pickLocale
} from '../functions/_middleware.js';

function makeContext({
  ua = 'Mozilla/5.0',
  accept = '*/*',
  acceptLanguage = '',
  ip = '1.2.3.4',
  asn = 13335
} = {}) {
  const headers = new Headers();
  if (ua) headers.set('user-agent', ua);
  if (accept) headers.set('accept', accept);
  if (acceptLanguage) headers.set('accept-language', acceptLanguage);
  if (ip) headers.set('cf-connecting-ip', ip);

  const request = new Request('https://blog.expn.tech/', { headers });
  Object.defineProperty(request, 'cf', { value: { asn } });

  return {
    request,
    next: async () => new Response('OK', { status: 200 })
  };
}

describe('Claude Pages middleware', () => {
  it('allows normal visitors and non-Claude AI bots through', async () => {
    for (const ua of ['Mozilla/5.0', 'GPTBot/1.0', 'Google-Extended']) {
      const res = await onRequest(makeContext({ ua }));
      expect(res.status).toBe(200);
      expect(await res.text()).toBe('OK');
    }
  });

  it('detects zh vs en from Accept-Language accurately', () => {
    expect(pickLocale('zh-CN,zh;q=0.9,en;q=0.8')).toBe('zh');
    expect(pickLocale('en-US,en;q=0.9,zh-CN;q=0.5')).toBe('en');
    expect(pickLocale('ja;q=0.8,zh-TW;q=0.9')).toBe('zh');
    expect(pickLocale('')).toBe('en');
  });

  it('returns rotating English plain-text and HTML 403 responses with MITNC notice', async () => {
    expect(EN_VARIANTS.length).toBeGreaterThanOrEqual(5);

    const plainRes = await onRequest(
      makeContext({ ua: 'ClaudeBot/1.0', acceptLanguage: 'en-US,en;q=0.9' }),
      { variantIndex: 1 }
    );
    expect(plainRes.status).toBe(403);
    expect(plainRes.headers.get('content-language')).toBe('en');
    expect(plainRes.headers.get('content-type')).toContain('text/plain');
    const plainBody = await plainRes.text();
    expect(plainBody).toContain(EN_VARIANTS[1].headline.toUpperCase());
    expect(plainBody).toContain('MITNC-1.0');

    const htmlRes = await onRequest(
      makeContext({
        ua: 'claude-code/1.0',
        accept: 'text/html,application/xhtml+xml',
        acceptLanguage: 'en-US'
      }),
      { variantIndex: 4 }
    );
    expect(htmlRes.status).toBe(403);
    expect(htmlRes.headers.get('content-type')).toContain('text/html');
    const htmlBody = await htmlRes.text();
    expect(htmlBody).toContain('NO CLAUDE');
    expect(htmlBody).toContain('MITNC-1.0');
  });

  it('returns rotating classical Chinese 403 responses for zh Accept-Language', async () => {
    expect(ZH_VARIANTS.length).toBeGreaterThanOrEqual(5);

    const htmlRes = await onRequest(
      makeContext({
        ua: 'Claude-User/1.0',
        accept: 'text/html',
        acceptLanguage: 'zh-CN,zh;q=0.9'
      }),
      { variantIndex: 0 }
    );
    expect(htmlRes.status).toBe(403);
    expect(htmlRes.headers.get('content-language')).toBe('zh-CN');
    expect(htmlRes.headers.get('content-type')).toContain('text/html');
    const body = await htmlRes.text();
    expect(body).toContain(ZH_VARIANTS[0].headline);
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
