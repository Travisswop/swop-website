const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const fonts = path.join(root, 'assets/webfonts/v1');

test('published HTML and styles do not contact Google Fonts', () => {
  const tracked = execFileSync('git', ['ls-files', '-z', '--', '*.html', '*.css'], { cwd: root });
  for (const file of tracked.toString().split('\0').filter(Boolean)) {
    const contents = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(contents, /(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com/i, file);
    for (const [, sheet] of contents.matchAll(/href=["'](\/assets\/webfonts\/v1\/[\w-]+\.css)["']/g)) {
      assert.ok(fs.existsSync(path.join(root, sheet)), file + ' links to ' + sheet);
    }
  }
});

test('each web font has a license and valid local WOFF2 data', () => {
  for (const file of fs.readdirSync(fonts).filter(name => name.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(fonts, file), 'utf8');
    assert.doesNotMatch(css, /@import|https?:\/\//);
    const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)];
    assert.ok(faces.length, file);
    for (const [, rules] of faces) {
      const family = rules.match(/font-family:\s*'([^']+)'/)[1];
      const id = family.toLowerCase().replaceAll(' ', '-');
      const license = fs.readFileSync(path.join(fonts, 'licenses', id + '.txt'), 'utf8');
      assert.match(license, /copyright/i, family);
      const sources = [...rules.matchAll(/url\(([^)]+)\)/g)];
      assert.ok(sources.length, family);
      for (const [, url] of sources) {
        assert.match(url, /^\.\/files\/[\w-]+\.woff2$/);
        const bytes = fs.readFileSync(path.join(fonts, url));
        assert.equal(bytes.toString('ascii', 0, 4), 'wOF2');
        assert.equal(bytes.readUInt32BE(8), bytes.length);
      }
    }
  }
});
