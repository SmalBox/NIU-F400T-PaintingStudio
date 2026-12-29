// Exercise the browser scripts together without a build step or a third-party test runner.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const dom = {};
function mock() {
  return {
    clientWidth: 800, clientHeight: 650, style: {}, dataset: {},
    textContent: '', innerHTML: '',
    classList: { toggle() {}, add() {}, remove() {} },
    insertAdjacentHTML() {}, addEventListener() {},
    showModal() { this.open = true; },
    close() { this.open = false; }
  };
}
const location = { pathname: '/f400t-studio/', hash: '' };
const document = {
  body: mock(), addEventListener() {},
  querySelector: s => dom[s] ??= mock(),
  querySelectorAll: () => []
};
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const scripts = ['geometry', 'paper', 'views', 'studio'].map(f => read('../docs/studio/' + f + '.js'));
const browser = {
  assert, dom, mock, document, location, window: { ...mock(), location },
  localStorage: { getItem() { return null; }, setItem() {} },
  F400TFilm: { available: false }, setTimeout() {}, clearTimeout() {}
};
const check = vm.compileFunction([...scripts, read('studio.js')].join('\n'), Object.keys(browser));
check(...Object.values(browser));
