const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/utils/translationGuard.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const context = { exports: {} };
vm.runInNewContext(compiled, context);
const { guardAgainstPageTranslation } = context.exports;

// A tiny stand-in for the DOM: the real methods throw like the browser when the node is not a child.
class FakeNode {
  constructor(name) {
    this.name = name;
    this.parentNode = null;
    this.childNodes = [];
  }
  removeChild(child) {
    const index = this.childNodes.indexOf(child);
    if (index < 0) throw new Error('NotFoundError: not a child of this node');
    this.childNodes.splice(index, 1);
    child.parentNode = null;
    return child;
  }
  insertBefore(node, child) {
    const index = child ? this.childNodes.indexOf(child) : this.childNodes.length;
    if (index < 0) throw new Error('NotFoundError: not a child of this node');
    this.childNodes.splice(index, 0, node);
    node.parentNode = this;
    return node;
  }
}
guardAgainstPageTranslation(FakeNode.prototype);

// Untranslated page: the calls behave as before.
const span = new FakeNode('span');
const text = new FakeNode('#text');
const other = new FakeNode('#text');
span.insertBefore(text, null);
span.insertBefore(other, text);
assert.deepEqual(span.childNodes, [other, text]);
assert.equal(span.removeChild(text), text);
assert.deepEqual(span.childNodes, [other]);

// Translated page: the translator moved React's text node into its own <font>.
const font = new FakeNode('font');
span.removeChild(other);
span.insertBefore(font, null);
font.insertBefore(other, null);
assert.equal(span.removeChild(other), other, 'removing a moved node must not throw');
assert.deepEqual(font.childNodes, [other], 'the translator keeps its own node');
const added = new FakeNode('#text');
assert.equal(
  span.insertBefore(added, other),
  added,
  'inserting before a moved node must not throw',
);
assert.deepEqual(span.childNodes, [font]);

console.log('translation guard tests passed');
