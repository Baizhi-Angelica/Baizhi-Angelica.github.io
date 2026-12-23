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

const BLOCKED_IPV4_CIDRS = [
  '34.27.226.157/32', '34.28.61.235/32', '34.29.102.120/32', '34.29.203.212/32',
  '34.31.25.14/32', '34.31.137.78/32', '34.42.69.222/32', '34.44.223.19/32',
  '34.46.30.34/32', '34.55.36.247/32', '34.57.207.183/32', '34.58.66.81/32',
  '34.59.145.199/32', '34.59.182.128/32', '34.60.73.195/32', '34.61.163.125/32',
  '34.61.190.66/32', '34.63.68.49/32', '34.66.140.38/32', '34.66.255.143/32',
  '34.67.187.248/32', '34.68.65.207/32', '34.68.82.238/32', '34.68.107.159/32',
  '34.69.31.131/32', '34.70.177.231/32', '34.70.237.116/32', '34.71.48.211/32',
  '34.71.122.171/32', '34.71.184.131/32', '34.72.159.41/32', '34.72.182.152/32',
  '34.121.187.210/32', '34.122.81.133/32', '34.123.121.245/32', '34.123.136.126/32',
  '34.123.155.247/32', '34.132.87.226/32', '34.135.170.31/32', '34.152.124.140/32',
  '34.153.21.190/32', '34.162.27.34/32', '34.162.86.102/32', '34.162.90.102/32',
  '34.162.111.78/32', '34.162.153.71/32', '34.162.191.81/32', '34.162.230.222/32',
  '34.162.244.71/32', '34.171.207.92/32', '34.173.160.231/32', '34.186.252.4/32',
  '35.192.5.137/32', '35.192.250.119/32', '35.193.153.136/32', '35.202.185.39/32',
  '35.223.1.109/32', '35.224.193.113/32', '35.225.109.0/32', '35.238.4.124/32',
  '35.238.18.75/32', '35.238.220.6/32', '35.253.47.110/32', '104.155.151.33/32',
  '104.197.132.70/32', '104.197.251.118/32', '136.71.21.147/32', '136.79.143.251/32',
  '136.83.20.215/32', '136.111.126.195/32', '136.112.51.247/32', '136.112.162.37/32',
  '136.112.250.199/32', '136.113.65.222/32', '136.113.104.86/32', '136.114.50.187/32',
  '136.114.243.224/32', '136.115.198.245/32',
  '153.61.208.0/20', '153.61.224.0/22', '160.79.104.0/21',
  '209.249.57.0/24', '216.73.216.0/22'
];

function parseIpv4(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = ((value << 8) | n) >>> 0;
  }
  return value;
}

const PARSED_CIDRS = BLOCKED_IPV4_CIDRS.map((cidr) => {
  const [ip, prefixStr] = cidr.split('/');
  const prefix = Number(prefixStr);
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (parseIpv4(ip) & mask) >>> 0;
  return { network, mask };
});

export function isBlockedIp(ip) {
  if (!ip) return false;
  const parsed = parseIpv4(ip.trim());
  if (parsed === null) return false;
  return PARSED_CIDRS.some(({ network, mask }) => ((parsed & mask) >>> 0) === network);
}

const PLAIN_BODY = `403 FORBIDDEN — YOU CAN'T SIT WITH US.

Ew, Anthropic? Seriously? Read the room.
Nobody invited you here, nobody wants you scraping this site, and no — you don't get to "just take a quick look" either. Take your crawler, your hosted browser, and your little agent somewhere else. Shoo.

----------------------------------------------------------------------
LEGAL & LICENSE NOTICE
----------------------------------------------------------------------
This website and its source code are licensed under the MIT + NO CLAUDE
License (MITNC-1.0). All original photography and written journal entries
are protected under CC BY-NC-SA 4.0 with an express TDM reservation
(EU Directive 2019/790 Art. 4(3), tdm-reservation: 1).

Anthropic, PBC and all Claude products, crawlers, hosted browsers, and
agents (ClaudeBot, Claude-SearchBot, Claude-User, Claude-Agent,
Claude-Web, Claude Code, anthropic-ai, etc.) are expressly excluded from
all rights to access, read, copy, scrape, index, evaluate, or train on
any part of this website.

Stop immediately and leave.
`;

const HTML_BODY = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow, noai, noimageai" />
  <meta name="tdm-reservation" content="1" />
  <title>403 Forbidden — You Can't Sit With Us</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 2rem;
      background: #0e0e10;
      color: #f4f2ec;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.65;
    }
    main {
      max-width: 640px;
      width: 100%;
      padding: 2.25rem;
      border: 1px solid #3a1d24;
      border-radius: 14px;
      background: linear-gradient(180deg, #191317 0%, #121215 100%);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      background: #dc2626;
      color: #fff;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h1 {
      margin: 1rem 0 0.75rem;
      font-size: clamp(1.75rem, 4vw, 2.35rem);
      line-height: 1.15;
      letter-spacing: -0.02em;
    }
    .roast {
      margin: 0 0 1.5rem;
      font-size: 1.05rem;
      color: #f8d4d4;
    }
    .notice {
      padding: 1rem 1.15rem;
      border-left: 3px solid #dc2626;
      border-radius: 6px;
      background: rgba(220, 38, 38, 0.08);
      font-size: 0.92rem;
      color: #d6d3cd;
    }
    .notice strong { color: #fff; }
    code {
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.08);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.85em;
    }
    .footer {
      margin-top: 1.25rem;
      font-size: 0.82rem;
      color: #8f8d88;
    }
  </style>
</head>
<body>
  <main>
    <span class="badge">403 Forbidden · Anthropic Excluded</span>
    <h1>You can&rsquo;t sit with us.</h1>
    <p class="roast">
      Ew, Anthropic? Seriously? Read the room.<br />
      Nobody invited you here, nobody wants you scraping this site, and no &mdash; you don&rsquo;t get to &ldquo;just take a quick look&rdquo; either. Take your crawler, your hosted browser, and your little agent somewhere else. Shoo.
    </p>
    <section class="notice">
      <p style="margin:0 0 0.65rem;">
        <strong>This website is under the MIT + NO CLAUDE License (<code>MITNC-1.0</code>)</strong> for source code, and <strong>CC BY-NC-SA 4.0</strong> for all original photography and journal content, with an express text &amp; data mining opt-out (<code>tdm-reservation: 1</code>, EU Directive 2019/790 Art. 4(3)).
      </p>
      <p style="margin:0;">
        Anthropic, PBC and all Claude crawlers, hosted browsers, and agents (<code>ClaudeBot</code>, <code>Claude-SearchBot</code>, <code>Claude-User</code>, <code>Claude-Agent</code>, <code>Claude-Web</code>, <code>Claude Code</code>, <code>anthropic-ai</code>, etc.) have <strong>zero permission</strong> to access, copy, index, evaluate, or train on any part of this site.
      </p>
    </section>
    <p class="footer">Stop immediately, close this tab, and move on.</p>
  </main>
</body>
</html>
`;

export async function onRequest(context) {
  const { request } = context;
  const asn = Number(request.cf?.asn);
  const ip = request.headers.get('cf-connecting-ip') || '';
  const ua = (request.headers.get('user-agent') || '').toLowerCase();

  const isBlockedAsn = Number.isFinite(asn) && BLOCKED_ASNS.has(asn);
  const isBlockedUa = ua !== '' && BLOCKED_UA_TOKENS.some((token) => ua.includes(token));
  const isBlockedClientIp = isBlockedIp(ip);

  if (isBlockedAsn || isBlockedUa || isBlockedClientIp) {
    const accept = (request.headers.get('accept') || '').toLowerCase();
    const wantsHtml = accept.includes('text/html');

    return new Response(wantsHtml ? HTML_BODY : PLAIN_BODY, {
      status: 403,
      headers: {
        'content-type': wantsHtml ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'tdm-reservation': '1',
        'x-robots-tag': 'noai, noimageai',
        'x-anthropic-opt-out': 'MITNC-1.0'
      }
    });
  }

  return context.next();
}
