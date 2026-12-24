# vue-pager

Paged data as one reactive object for Vue: `vue_pager(fn, options)` asks `fn`
for a page and holds what it returned. How it is used: [README.md](README.md).

## What has to hold

- **One code for Vue 2.7 and Vue 3.** `src/make_pager.js` takes from Vue only
  `reactive` and `nextTick`, which both export, and never asks which one it
  runs on. Vue 2.6 has no `reactive`.
- **One Vue in an app.** The pager runs on the app's own copy of Vue: two copies
  do not see each other's changes. So Vue comes into `make_pager` as an
  argument, and `import` and `require` have an entry each.
- **`vue` and `bluebird` belong to the page.** They are peer dependencies and
  are never built into `dist/`, which reads them from the globals `Vue` and
  `Promise`. The native promise is not enough: the code calls `Promise.method`.
- **The response has the last word.** `fn` gets `{limit, offset}` and returns
  `{limit, offset, total, items}`; the pager takes all four from there, a limit
  that `fn` lowered included.
- **Only the newest request counts.** A response that comes after a newer
  request was sent changes nothing.
- **The first request waits for `nextTick`.** A pager is made in `data`, before
  the component's computed properties can be read, and `fn` may need them.
- **What pages use goes away only in a major version.** `rows`, the older name
  of `items` in a response, is still read for that reason.

## How it is built

- `src/make_pager.js`: the whole library
- `src/vue_pager.mjs`, `src/vue_pager.js`: the entries for `import` and for
  `require`. Each hands `make_pager` the Vue that its kind of app has
- `src/vue_pager.test.js`: its tests, run by mocha on Vue 2.7 and on Vue 3
- `tests/vue2.js`: puts Vue 2.7 in the place of Vue 3 for the first of the two runs
- `tests/app.test.js`: the package bundled into an app beside the app's own Vue,
  on both versions
- `dist/`: the build for a script tag, the global `vue_pager`, plain and
  minified. Only a release commits it: a change to `src/` goes in without it
- `docs/`: [the demos](https://vbarbarosh.github.io/vue-pager/docs/), a page
  that lists them and one page for each. All load the published package from
  unpkg, not the working copy
- `docs/demos.json`: the list, made from the pages in `docs/demos/`. After a
  change to one, in `docs/`:
  `node ../src/build/build-docs.js demos/*.html > demos.json`

## Commands

- `npm ci`: the dependencies, after `git pull`. The tools need Node 22.18 or newer,
  in the 24 line 24.11
- `bin/test`: the tests
- `bin/build`: writes `dist/`
- `bin/release major|minor|patch`: from a clean tree only: the tests, the
  version, `dist/`, the version in `docs/index.html`, the commit, the tag, the
  push and `npm publish`

<!-- rules: begin https://github.com/vbarbarosh/rules 0d0f279edfa0634749897856effda301aa1765e6 2026-12-24 -->

## Rulebook

The code follows [vbarbarosh/rules](https://github.com/vbarbarosh/rules). Read
the rules that touch your change before you make it:
[the rule index](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/docs/rules.md).

How the work is done, read before the first edit:

- [Consequences first](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/consequences_first.md):
  picture what the change leads to
- [One example, all cases](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/one_example_all_cases.md):
  find every case like the one that was named
- [Every state before done](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/every_state_before_done.md):
  try a screen long, empty and absurd
- [Every point of view](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/every_point_of_view.md):
  tell the story of the user, the code and the attacker
- [Data as a picture](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/data_as_a_picture.md):
  show the data of a reply as a picture
- [Fixing](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/fixing.md):
  make a failure happen on demand before fixing its cause
- [Review before the commit](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/agents/review_before_commit.md):
  read the diff against the rules of its files

Rules that apply:

- all code, the scripts of the pages included: CORE, NAME, VAR, FN, FMT, FLOW,
  FILE, LINT-01 to LINT-07. The library and its scripts are CommonJS (LINT-07),
  but for `src/vue_pager.mjs`
- the pages in `docs/`: CSS, LINT-08, LINT-09, UI, UIM-01 to UIM-03, UIM-13 to
  UIM-15, VUE-03 to VUE-06, VUE-15 to VUE-19, VUE-25
- the project: PROJ, REL, GIT
- Markdown: DOC-06 to DOC-10, DOC-12, DOC-15, DOC-16

Rules that do not apply:

- VAR-20, VAR-21, FILE-27, SQL: no PHP and no queries
- FMT-21 to FMT-23, FMT-36: no server, so no routes and no private ids
- LOG: a library keeps no log
- FILE-17: the module format of the rulebook's own repository
- PROJ-05 to PROJ-08, PROJ-18, PROJ-19: a library has no runtime state, no
  configuration and no image, and this one is a single part
- CSS-08, CSS-09, LINT-10 to LINT-12: no Sass, no `#-` classes, no `.vue` files
- the rest of UIM and of VUE: the pages take no files, change nothing that is
  kept, have no forms, search or icons, and share no component
- DOC-01 to DOC-05, DOC-11, DOC-13, DOC-14: they are about the rulebook's own
  documents
- the rules with an index of their own:
  [ANIM](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/docs/animations.md),
  for nothing on the pages moves;
  [HIST and CMD](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/docs/system.md)
  and [ERR](https://github.com/vbarbarosh/rules/blob/0d0f279edfa0634749897856effda301aa1765e6/docs/errors.md),
  for they are about a whole application

Run the rulebook's linter over a change. It reports old code too, which may stay
as it is; a change adds nothing to the list.

```sh
npx --allow-git=all vbarbarosh/rules src docs webpack.config.js
```

It does not read the bash scripts in `bin/`, nor `src/build/`, for it leaves out
every folder named `build`: check those by hand.

<!-- rules: end -->
