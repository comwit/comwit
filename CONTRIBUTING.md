# Contributing

## Working on a library

Install with `pnpm install` at the repository root. State and UI have independent public APIs and versions. Keep the UI runtime independent of State.

- State source and tests: `packages/state/core`.
- UI behavior: `packages/ui/core`.
- Editable UI component source and shared tokens: `packages/ui/templates`.
- UI installer and bundled registry: `packages/ui/cli`.
- Project scaffolder and bundled template: `packages/template` (`create-comwit`).

Use the existing tests and add regression coverage when behavior changes. The workspace integration tests verify that moved CLI paths still produce usable component source without overwriting local consumer edits.

## Documentation

`apps/docs` is the only public documentation app. State MDX lives in `content/state`; UI guides and the gallery layout (`content/ui/gallery.mjs`: groups, order and one-line summaries) live in `content/ui`. The site has shared navigation and separate product routes.

`public/llms.txt` is the hand-written index of the agent guides (plus the prompt for existing projects); keep it to routing. State agent guidance lives in `public/state/llms.txt` and `public/state/llm/`; update it when State's public API changes. The template guide, `public/template/llms.txt`, carries the migration procedure for existing projects; update it when the snapshot's rule files, lint rules or Storybook setup change. UI agent guidance is `public/ui/llms.txt`, an index that routes each situation to a topic guide in `public/ui/llms/<topic>.txt`. `scripts/gen-ui.mjs` writes both from `content/ui/llms-template.txt` and `content/ui/llms/<topic>.txt`, which hold only agent rules; their placeholders pull in the gallery groups and summaries, registry entries, gallery examples, English MDX sections, tokens and icon names (see the comment in the script), so each fact keeps one source. Keep a passage of an MDX guide out of the agent guides with `{/* llms:skip */}` … `{/* /llms:skip */}`. Edit the templates, the gallery or the MDX, not the output.

Keep user-facing docs and agent guides focused on information readers need to act:
commands, required settings, page paths, schema meaning and public API usage.
Remove incidental commentary, work history, internal deployment notes, restated
implementation requests, obvious behavior and unnecessary reassurance. Do not
replace removed explanations with longer ones. Keep implementation mechanics and
maintainer instructions in source comments or PR descriptions.

UI examples are generated from `packages/ui/apps/storybook/specs/*.mjs`; the story marked `gallery: true` is the one shown on the gallery card, and `docsOnly: true` specs produce docs examples without a Storybook story. The registry comes from the actual template files. Every template component must appear once in `gallery.mjs`; the generator warns about gaps. Run `pnpm --filter docs gen` after changing specs or template source. Do not hand-edit `app/ui/_generated`, `public/ui/llms.txt`, `public/ui/llms/` or `packages/ui/cli/registry`.

Icons live in `packages/ui/core/src/icons/` and ship as the `@comwit/ui/icons` subpaths. The category files in `src/icons/definitions/` are the source; `pnpm --filter @comwit/ui generate` (run by its `build` and `typecheck`) writes `src/icons/{index,animated,catalog}.ts` and the ignored `src/icons/generated/`. `pnpm --filter @comwit/ui test` builds, runs the icon tests and `scripts/verify-icons.mjs` (every catalog name exported, ESM/CJS/RSC, the client boundary on `/icons/animated`, one icon tree-shakes to a few kilobytes, the primitives entry stays icon-free).

The theme editor runs inside an iframe so CSS changes and portaled components cannot change the outer documentation shell. Site tokens use the `--site-` prefix to avoid colliding with library tokens.

## Documentation languages

The docs site uses `next-intl` without locale prefixes. Locale selection is an
explicit `COMWIT_LOCALE` cookie first, then the supported browser language from
`Accept-Language`, then the deployment country header (`KR` selects Korean), then
English. The switch stores a one-year cookie and refreshes the current URL.
Request-specific rendering keeps one visitor's language out of another's response.

English MDX stays in `apps/docs/content/{state,ui,template,blog}`. Every document has
a Korean counterpart at `content/ko/<same path>`. Keep frontmatter IDs, groups,
ordering, dates and authors stable, and keep executable code fences identical.
An explicit `<a id="original-heading-id"></a>` before a translated heading preserves
the English fragment; `remark-stable-anchors.mjs` moves that ID onto the heading.
Update both languages together. Site controls and catalog prose live in
`apps/docs/messages/{en,ko}.json`; API identifiers and code samples remain unchanged.

Run `pnpm --filter docs test:i18n` to validate locale precedence, complete document
coverage, unchanged examples, MDX compilation and matching ICU message catalogs.
The static `public/llms.txt` index and linked agent guides stay English and retain
their existing URLs and plain-text response format.

## Shop Template documentation

Template documents support nested template paths under `content/template/<id>/`
(with matching Korean files); base URLs stay stable. Sidebar groups separate
common guidance, the base template and each product template.

Shop pages use `templates/shop/docs/shop-reference.json`, generated by that
branch's `pnpm reference:generate` from static Drizzle schema definitions and
App Router files without connecting to a database. `reference:check` catches drift.
The canonical brand catalog and screenshots live inside its `shop-setup` skill;
admin captures and their provenance live in `templates/shop/docs/screenshots`.

`pnpm --filter docs gen` runs `scripts/gen-shop.mjs`, verifies source/image hashes,
and generates `lib/shop-reference.json` plus the ignored `public/template/shop/`
assets. Edit the source on the template repository’s `shop` branch first; never hand-edit generated
copies. `COMWIT_SHOP_SOURCE` may point to a local checkout while developing a
product PR, but submitted parent gitlinks and normal builds use the published,
pinned submodule commit. Product PRs must merge before dependent parent PRs;
refresh the gitlink to the product merge commit before merging the parent.

Additional docs gallery captures live in `apps/docs/assets/shop-gallery`. Their
`captures.json` records the actual public URL, viewport, capture time, navigation
source and image hash. Keep the original product catalog intact; `gen-shop.mjs`
verifies and copies both sets of images and publishes `gallery.json` alongside the
original `catalog.json`. Capture responsive pages in the browser, without changing
the page DOM or synthesizing layouts; encode the untouched viewport image as WebP.

## Course Template documentation

Course pages use `templates/course/docs/course-reference.json` from that branch's
`pnpm reference:generate`, and admin captures with provenance in
`templates/course/docs/screenshots`. `scripts/gen-course.mjs` verifies the schema
hashes and images, then generates `lib/course-reference.json` and the ignored
`public/template/course/` assets. `COMWIT_COURSE_SOURCE` may point to a local checkout
while developing a course PR.

The course branch ships no example catalog. Example site captures live only in
`apps/docs/assets/course-gallery`, with the same `captures.json` provenance as the
shop gallery: home, course list and course detail at 1440 × 960 and 390 × 844.
`lib/course-diagram.mjs` sets the initial relationship layout; keep every foreign key
on its own track when tables change.

The docs relationship view follows the Cloud console's key-column nodes and
column inspector, using native HTML/SVG with four initial columns, draggable
nodes and keyboard movement. It renders declared foreign keys only and never
queries or changes a database.

## Template source and repository ownership

`templates/base`, `templates/shop` and `templates/course` are separate submodule checkouts of
`comwit/template`, pinned to its `main`, `shop` and `course` branches. They are not generated
vendor-neutral snapshots. Their initial public snapshots include the maintainer's
uncommitted public source and preserve code, settings, skills and rules exactly.
`PUBLIC_SOURCE.json` records initial fingerprints; review and update it deliberately
when changing maintained source. Never include real environment values, user data,
local caches or build output.

`packages/template` preserves the `create-comwit` package. `prepack` exports the
pinned template submodules to ignored packaging directories and verifies byte equality.
`--shop` and `--course` select those snapshots; the default remains the base. Packaged `template-sources.json`
records the shared repository, each source branch and its pinned commit.
Common changes belong on `main`; shop- and course-specific changes target their branches.
Bring common updates into the shop and course branches before updating their parent pins.
Never hand-edit the ignored package snapshot.

Work in the repository owning each file, even from the parent workspace. Open its
branch/PR and push its commit first, then update the parent gitlink in a separate PR.
Verify standalone installation and the integrated docs. See AGENTS.md and README.md.

## Verification

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm --filter storybook build
pnpm --filter ui-dev build
pnpm --filter state-playground build
```

Use the browser to check the home page, product navigation, mobile menus, live UI examples, theme isolation, and legacy redirects. `pnpm --filter docs lint` checks the documentation source.

## Releases

The packages retain independent versions: State, the UI engine, template sources, and the CLI need not be released together. Use package-specific tags for future package releases. A repository/documentation milestone may use a `libraries-YYYY-MM-DD` tag; it does not imply a new npm version.

Before publishing a package, build/typecheck it and inspect its packed contents. For the UI CLI, `prepack` generates its bundled registry. For `create-comwit`, check that `npm pack --dry-run` lists `template/_gitignore`, `shop-template/_gitignore`, `course-template/_gitignore`, `template-sources.json` (npm would drop a `.gitignore`). This repository does not automatically publish npm packages when a GitHub release is created.

## Repository consolidation

State was imported from `burrr-ai/comwit` at `477113cc24db0e5b3222905177cdbef36ce63df7` (v2.4.0).
UI was imported from the local `comwit-ui` checkout based on `f34fff2`, including the existing uncommitted template/token refinements. The original UI checkout was left unchanged. Public package names and versions are retained.

Old `/docs/*` and `/llm/*` URLs redirect to their State equivalents; `/llms.txt` is served from `public/` as the index and must not be redirected. The `comwit` compatibility package is removed from this workspace; existing registry publications are not unpublished.
