// The page's security policy: what the browser lets index.html do.
//
// The policy allows the game's own script files ('self') and, by fingerprint,
// the one script written inside index.html. Any edit to that script changes its
// fingerprint, and a page whose fingerprint is out of step will not run. So run
// this after every edit to index.html, before the gate:
//
//   node tools/csp.js          rewrite the policy in index.html
//   node tools/csp.js --check  only say whether it is up to date (exit 1 if not)
//
// The security runner (tests/harness_security.js) makes the same check.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE = path.join(__dirname, '..', 'index.html');

/* The fingerprint of each script written inside the page: base64 of the
   SHA-256 of the exact text between <script> and </script>. */
function inlineHashes(html) {
  const out = [];
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] && /\bsrc\s*=/.test(m[1])) continue;
    out.push("'sha256-" + crypto.createHash('sha256').update(m[2], 'utf8').digest('base64') + "'");
  }
  return out;
}

/* Everything else stays 'none'. The game fetches nothing from anywhere: its
   pictures are data: addresses built into it, its sounds are made as it plays,
   its fonts are the device's own. Exports are downloaded through blob: links. */
function policy(hashes) {
  return [
    "default-src 'none'",
    "script-src 'self' " + hashes.join(' '),
    "style-src 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'none'",
    "connect-src 'none'",
    "media-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
  ].join('; ');
}

const META_RE = /<meta http-equiv="Content-Security-Policy" content="[^"]*">\n?/;

function expected(html) { return policy(inlineHashes(html)); }
function current(html) { const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/); return m ? m[1] : null; }

if (require.main === module) {
  let html = fs.readFileSync(FILE, 'utf8');
  const want = expected(html);
  if (process.argv.includes('--check')) {
    const ok = current(html) === want;
    console.log(ok ? 'policy up to date' : 'policy OUT OF DATE: run node tools/csp.js');
    process.exit(ok ? 0 : 1);
  }
  const tag = '<meta http-equiv="Content-Security-Policy" content="' + want + '">\n';
  html = META_RE.test(html) ? html.replace(META_RE, tag) : html.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n' + tag);
  fs.writeFileSync(FILE, html);
  console.log('policy written:', inlineHashes(html).length, 'inline script(s)');
}

module.exports = { inlineHashes, policy, expected, current };
