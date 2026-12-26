import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The Copyright and Ownership block must stay at the very end of README.md, unchanged.
// Any future README edit has to leave this footer exactly as it is.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOOTER = fs.readFileSync(path.join(root, 'tests', 'readme-footer.txt'), 'utf8');

test('README ends with the exact Copyright and Ownership block', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(readme.trimEnd().endsWith(FOOTER.trimEnd()), 'README footer changed or moved');
  assert.equal(readme.split('## Copyright and Ownership').length - 1, 1, 'footer must appear once');
});
