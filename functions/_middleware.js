const BLOCKED_ASNS = new Set([4167, 60808, 399358, 400243, 401551]);

const BLOCKED_UA_TOKENS = [
  'claudebot',
  'claude-searchbot',
  'claude-user',
  'claude-agent',
  'anthropic-ai',
  'claude-web',
  'claude-code',
  'claude-cli',
  'claude-desktop',
  'claude-mcp',
  'anthropicbot'
];

export async function onRequest(context) {
  const { request } = context;
  const asn = Number(request.cf?.asn);
  const ua = (request.headers.get('user-agent') || '').toLowerCase();

  const isBlockedAsn = Number.isFinite(asn) && BLOCKED_ASNS.has(asn);
  const isBlockedUa = ua !== '' && BLOCKED_UA_TOKENS.some((token) => ua.includes(token));

  if (isBlockedAsn || isBlockedUa) {
    return new Response(
      '403 Forbidden: Access by Anthropic / Claude crawlers, agents, and services is prohibited under MITNC-1.0.\n',
      {
        status: 403,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'tdm-reservation': '1',
          'x-robots-tag': 'noai, noimageai'
        }
      }
    );
  }

  return context.next();
}
