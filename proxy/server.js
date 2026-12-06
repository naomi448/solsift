// SolSift proxy server — a tiny backend for the SolSift mobile app.
// The CoinGecko API key lives ONLY in this process's environment.
// The app calls this proxy; it never calls CoinGecko directly and never
// sees a key. No dependencies: Node >= 18. Read-only endpoints only.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Minimal .env loader (server-side file, never served)
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch { /* env may come from the host (e.g. Vercel) instead */ }

const { check } = require('./lib/check');
const { isMintAddress } = require('./lib/solana');
const cg = require('./lib/coingecko');

function json(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,OPTIONS', 'access-control-allow-headers': 'content-type' }); return res.end(); }
    if (u.pathname === '/api/health') return json(res, 200, { ok: true, live: cg.hasKey(), service: 'solsift-proxy' });
    if (u.pathname === '/api/check') {
      const mint = (u.searchParams.get('mint') || '').trim();
      if (!isMintAddress(mint)) return json(res, 400, { error: 'That does not look like a Solana mint address.' });
      return json(res, 200, await check(mint));
    }
    if (u.pathname === '/api/examples') {
      const out = [{ mint: 'So11111111111111111111111111111111111111112', label: 'Wrapped SOL — established' }, { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', label: 'BONK — large memecoin' }];
      try { const np = await cg.newPools(); const p = np.data.data && np.data.data[0]; if (p) { const rel = (p.relationships && p.relationships.base_token && p.relationships.base_token.data && p.relationships.base_token.data.id || '').replace('solana_', ''); if (rel) out.push({ mint: rel, label: `Just launched: ${p.attributes.name}` }); } } catch { /* examples degrade gracefully */ }
      return json(res, 200, out);
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'not found' }));
  } catch (e) {
    return json(res, 502, { error: 'check failed', detail: String(e && e.message || e) });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 8787;
  server.listen(port, () => console.log(`solsift-proxy listening on :${port} (live=${cg.hasKey()})`));
}
module.exports = server;
