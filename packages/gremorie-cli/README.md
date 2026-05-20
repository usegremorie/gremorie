# @gremorie/cli

Command line interface for Gremorie. Scaffolds AI components into your Angular app.

## Install

```bash
# Use without installing (recommended):
npx gremorie init

# Or install globally:
npm install -g @gremorie/cli
```

## Commands

### `gremorie init`

Set up Gremorie in an existing project:

- Detects your package manager (npm / pnpm / yarn / bun)
- Installs `@gremorie/core` and peer dependencies
- Adds `@import '@gremorie/core/theme.css'` to your global stylesheet
- Reports any manual steps remaining

Flags:

- `--dry-run` — print what would happen without writing files
- `-y, --yes` — skip confirmation prompts

### `gremorie add <component>`

Install a component family:

```bash
gremorie add prompt-input
```

Installs the npm package and prints an import snippet. Currently available:

- `core` — utilities + Button primitive
- `prompt-input` — PromptInput container family (10 components)

### `gremorie list`

List available components and what's coming in future phases.

```bash
gremorie list
# or
gremorie ls
```

## Roadmap

- v0.1 — install pre-built packages from npm (current)
- v0.2 — copy source files into your project (shadcn-style) so you own the code
- v0.3 — hosted registry at gremorie.dev so new components ship without a CLI release
