const make_pager = require('./make_pager');
const {nextTick, reactive} = require('vue');

// For `require` and for the script tag; `import` gets vue_pager.mjs
function vue_pager(fn, options)
{
    return make_pager({nextTick, reactive}, fn, options);
}

module.exports = vue_pager;
