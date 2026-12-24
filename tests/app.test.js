const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const webpack = require('webpack');
const {promisify} = require('util');

const VUES = [
    {name: 'Vue 2.7', vue: 'vue2', vue_file: 'vue2/dist/vue.runtime.esm.js'},
    {name: 'Vue 3', vue: 'vue', vue_file: 'vue/dist/vue.runtime.esm-bundler.js'},
];

// The package as an app has it: bundled with the app's own Vue. Two copies of
// Vue in one bundle do not see each other's changes
describe('in an app', function () {
    this.timeout(20000);
    for (const {name, vue, vue_file} of VUES) {
        for (const file of ['import.mjs', 'require.js']) {
            it(`${file} • ${name}`, async function () {
                await assert_app_sees_pager(await app_load(file, vue));
            });
            it(`${file}, vue an alias of one file, as Vue CLI and Vite have it • ${name}`, async function () {
                await assert_app_sees_pager(await app_load(file, vue_file));
            });
        }
    }
    it('a path into the package leads to its file', function () {
        for (const file of ['src/vue_pager.js', 'dist/vue-pager.js', 'dist/vue-pager.min.js', 'README.md', 'package.json']) {
            assert.strictEqual(require.resolve(`@vbarbarosh/vue-pager/${file}`), path.resolve(__dirname, '..', file));
        }
        assert.strictEqual(require('@vbarbarosh/vue-pager/src/vue_pager'), require('../src/vue_pager'));
    });
});

async function app_load(file, vue)
{
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vue-pager-'));
    try {
        const stats = await promisify(webpack)({
            mode: 'development',
            // A browser's app: for `node` Vue 2.7 gives one file to both `import` and `require`
            target: 'web',
            devtool: false,
            entry: path.join(__dirname, 'app', file),
            output: {path: dir, filename: 'app.js', library: {type: 'commonjs2'}},
            resolve: {alias: {vue$: vue}},
        });
        assert(!stats.hasErrors(), stats.toString({all: false, errors: true}));
        const app = require(path.join(dir, 'app.js'));
        return app.default || app;
    }
    finally {
        fs.rmSync(dir, {recursive: true});
    }
}

async function assert_app_sees_pager({Vue, vue_pager})
{
    const pager = vue_pager(v => ({limit: 10, offset: v.offset || 0, total: 95, items: []}));
    const page = Vue.computed(() => pager.page_active);
    assert.strictEqual(page.value, 1);
    await pager.promise_loaded();
    pager.next();
    await pager.promise_loaded();
    assert.strictEqual(page.value, 2);
    await pager.rewind();
    assert.strictEqual(page.value, 1);
}
