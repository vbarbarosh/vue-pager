const {registerHooks} = require('module');

// Vue 2.7 in place of Vue 3 for the whole run: `vue` is taken from `vue2`
registerHooks({
    resolve: function (specifier, context, next) {
        return next((specifier === 'vue') ? 'vue2' : specifier, context);
    },
});
