import make_pager from './make_pager.js';
import {nextTick, reactive} from 'vue';

// For `import`: here `vue` is the same file as in an app that imports it, while
// `require('vue')` is another one, a second copy of Vue in the app's bundle
function vue_pager(fn, options)
{
    return make_pager({nextTick, reactive}, fn, options);
}

export default vue_pager;
