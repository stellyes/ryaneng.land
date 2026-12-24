// node tests/app.test.js
const assert = require('assert');
const { safeUrl } = require('../site/app.js');

assert.equal(safeUrl('https://example.com'), 'https://example.com');
assert.equal(safeUrl('mailto:a@example.com'), 'mailto:a@example.com');
for (const bad of ['javascript:alert(1)', 'http://example.com', '', undefined]) assert.equal(safeUrl(bad), null);
console.log('ok');
