// Rubric unit tests — no network, run with `npm test`.
const assert = require('assert');
const { score } = require('../lib/score');

const clean = {
  mintAuthorityCg: 'no', freezeAuthorityCg: 'no', mintAuthorityRpc: null, freezeAuthorityRpc: null,
  isHoneypot: 'unknown', topPoolLiquidityUsd: 5_000_000, topPoolAgeHours: 24 * 400,
  top10HolderPct: 18, developerHoldingPct: 1, sellSharePct: 48, gtScore: 82,
};
let r = score(clean);
assert.strictEqual(r.verdict, 'CLEAR', `clean token should CLEAR, got ${r.verdict} (${r.score})`);
assert.ok(r.score >= 90, `clean token score should be >=90, got ${r.score}`);

const rug = {
  mintAuthorityCg: 'yes', freezeAuthorityCg: 'yes', mintAuthorityRpc: 'SomeAuth111', freezeAuthorityRpc: 'SomeAuth111',
  isHoneypot: 'unknown', topPoolLiquidityUsd: 2_000, topPoolAgeHours: 3,
  top10HolderPct: 71, developerHoldingPct: 22, sellSharePct: 83, gtScore: 12,
};
r = score(rug);
assert.strictEqual(r.verdict, 'AVOID', `rug-like token should AVOID, got ${r.verdict} (${r.score})`);
assert.ok(r.score <= 40, 'active mint authority must cap score at 40');

const disagree = { ...clean, mintAuthorityCg: 'no', mintAuthorityRpc: 'SomeAuth111' };
r = score(disagree);
assert.ok(r.factors.some((f) => f.label === 'SOURCE DISAGREEMENT'), 'disagreement must be surfaced as a factor');
assert.strictEqual(r.verdict, 'AVOID', 'RPC says mint authority is set -> capped AVOID');

const newborn = {
  mintAuthorityCg: 'no', freezeAuthorityCg: 'no', mintAuthorityRpc: null, freezeAuthorityRpc: null,
  isHoneypot: 'unknown', topPoolLiquidityUsd: 2_337, topPoolAgeHours: 0.2,
  top10HolderPct: null, developerHoldingPct: null, sellSharePct: 53, gtScore: 21,
};
r = score(newborn);
assert.strictEqual(r.verdict, 'AVOID', `newborn thin token should AVOID, got ${r.verdict} (${r.score})`);

console.log('score.test.js: all assertions passed');
