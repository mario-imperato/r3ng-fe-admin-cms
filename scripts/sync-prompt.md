# Prompt: synchronize shared code across the r3ng Angular apps (+ generator)

Paste this to a Claude Code session to drive a sync effort. It is **parametric**:
the environments, the number of root folders, and the authoritative source *per file*
are all inputs. It is not tied to `cms` as the single source or to four roots.

The companion artifacts live next to this file:
- `scripts/sync-manifest.md` — the per-file decision table (human-reviewed).
- `scripts/sync-shared.sh` — the executor that reads the manifest. It already
  implements the contract in §2e; update it only if the env set/labels change.

> Direction is **per row**, not global. Each manifest row names its own `Source`
> env; the copy is pushed *from that Source* to the envs its `Copy` flag selects.
> Most rows are `cms`-sourced; the theme/style rows are `yc`-sourced (yc holds the
> newer themes). So "source of truth" is a per-row value, defaulting to `cms`.

---

## 0. Inputs — FILL THESE IN before running

**Environments** (2 or more; add/remove freely). Use the SAME short labels the
manifest and executor use (`cms`, `a-home`, `yc`, `gen`). `prefix` is prepended to
each area path inside that env's root — empty for a normal Angular app,
`ts/templates/` for the gong generator (whose root points at the `newapp` dir):

| label  | root (absolute path)                                                                        | prefix         |
|--------|---------------------------------------------------------------------------------------------|----------------|
| cms    | /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-fe-admin-cms                         |                |
| a-home | /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-fe-admin-home                        |                |
| yc     | /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-fe-yc-home                           |                |
| gen    | /Users/marioa.imperato/projects/tpm/schematics/tpm-gong-schematics/gong-schematics-cli/cmds/newapp | ts/templates/ |

> Set a prefix only where a root does NOT mirror `src/...` directly.

**Default source** (used for a row unless its `Source` cell says otherwise):

    DEFAULT_SOURCE = cms

**Sync areas** (repo-root-relative paths). Tag each `code` (normally pushed) or
`brand` (styles/theme/branding — reviewed, and often authored in a *non-default* env):

| area    | path                                                                      | kind  |
|---------|---------------------------------------------------------------------------|-------|
| store   | src/app/store                                                             | code  |
| shared  | src/app/shared                                                            | code  |
| styles  | src/styles                                                                | brand |
| login   | src/app/features/authid/pages/login-page                                  | code  |
| profpic | src/app/features/home/pages/users/my-profile-page/my-profile-picture-form | code  |

---

## 1. Safety invariants (do not violate)

1. **Never delete** anything in any env. Target-only files (e.g. a yc-only
   `shared/cms/**` tree, an app-only `rich-text.scss`) must survive.
2. **Allowlist, not blocklist.** Only files explicitly flagged for copy are ever
   written. A whole-folder `rsync` — even without `--delete` — is wrong: it
   overwrites files the *target* legitimately owns.
3. **Report before apply.** Produce/refresh the manifest and let the human review
   the `Source`/`Copy` flags before anything is written.
4. **Direction is per row**, from each row's `Source` to the envs its `Copy` selects.

## 2. Procedure

### 2a. Confirm structure
For each env, list files under each area (`find <root>/<prefix><area> -type f`,
excluding `.DS_Store`). Confirm the areas exist; note envs that lack one.

### 2b. Compute the per-file status matrix (relative to a chosen source)
For every file in the union of all envs under each area, show each env's state vs the
source env: `src` (the source itself) · `same` · `diff` · `miss` (source has it, env
doesn't) · `only` (exists only there) · `-`. Show only rows not `same` everywhere.
Run it once with the source = `DEFAULT_SOURCE`; for any file whose authority is a
different env (e.g. the themes authored in `yc`), re-run those with that source so the
status columns read `src` under the right env. Reference impl (bash 3.2-safe — macOS
`/bin/bash` is 3.2 and has **no associative arrays**):

```bash
env_root(){ case "$1" in
  cms) echo /…/r3ng-fe-admin-cms;; a-home) echo /…/r3ng-fe-admin-home;;
  yc)  echo /…/r3ng-fe-yc-home;;   gen) echo /…/cmds/newapp;; esac; }
env_prefix(){ case "$1" in gen) echo ts/templates/;; *) echo "";; esac; }

SRC=cms                                   # the source for THIS pass
ENVS="cms a-home yc gen"
AREAS="store|src/app/store shared|src/app/shared styles|src/styles \
login|src/app/features/authid/pages/login-page \
profpic|src/app/features/home/pages/users/my-profile-page/my-profile-picture-form"

st(){ [[ ! -e "$1" && -e "$2" ]]&&{ echo only;return;}; [[ -e "$1" && ! -e "$2" ]]&&{ echo miss;return;}
      [[ ! -e "$1" && ! -e "$2" ]]&&{ echo -;return;}; cmp -s "$1" "$2"&&echo same||echo diff; }

for pair in $AREAS; do name="${pair%%|*}"; rel="${pair#*|}"
  { for e in $ENVS; do d="$(env_root $e)/$(env_prefix $e)$rel"
      [[ -d "$d" ]] && (cd "$d" && find . -type f ! -name .DS_Store | sed 's#^\./##'); done; } \
   | sort -u | while read -r f; do
       S="$(env_root $SRC)/$(env_prefix $SRC)$rel/$f"; line="$name	$rel/$f"; show=0
       for e in $ENVS; do
         if [[ "$e" = "$SRC" ]]; then s=src; else s=$(st "$S" "$(env_root $e)/$(env_prefix $e)$rel/$f"); fi
         line="$line	$s"; [[ "$e" != "$SRC" && "$s" != same ]] && show=1
       done
       [[ $show -eq 1 ]] && printf '%s\n' "$line"
     done
done
```

### 2c. Classify each differing file (set `Source` + `Copy`)
Heuristics learned from the 2026-12-16 run — then let the human confirm:
- **`diff` in most targets AND the change originated in the source** (recent work) →
  `Copy=all` (or `apps` if a subset is already `same`, e.g. the generator).
- **`miss` in a target** (new file in the source) → push (`all`/`apps`) to add it.
- **`only` in one env** → `Copy=no`. It's that env's own asset; never create/delete it.
  (If it should spread everywhere, instead set that env as `Source` and `Copy=all`.)
- **A target is the authority** (e.g. `brand` styles — a newer tuned palette, or a file
  a target split out) → set that row's `Source` to that env and `Copy=all` to push
  *outward*, rather than flagging `no`. This is how the theme rows became `yc`-sourced.
- **Whitespace/format-only diff** (verify with `diff -w`) → `no` (cosmetic).
- **A feature present in the source but absent in a target** (an extra router link, a
  guard) → `review`. A product decision, not a mechanical sync.

### 2d. Write / refresh `scripts/sync-manifest.md`
Markdown table, one row per file. Columns:
`Area | Path | <one status column per env> | Source | Copy | Note`.
- **Path** is repo-root-relative (no env prefix; the executor adds each env's prefix).
- **status columns** are **relative to that row's `Source`** — the `Source` env reads
  `src`; others read `same`/`diff`/`miss`/`only`/`-`.
- **Source** — the authoritative env (default `cms`).
- **Copy** — `all` (push Source → every other env) · `apps` (push Source → the app envs
  cms/a-home/yc, excluding gen) · `no` · `review`.
- Collapse large target-only trees into one `… /**` row (always `no`).
- Keep the snapshot date; the status columns are that day's picture.

### 2e. Executor contract (`scripts/sync-shared.sh` — already implements this)
- Parses `sync-manifest.md`; acts **only** on rows whose `Copy` is `all`/`apps`.
- Skips `no`/`review` rows and any `… /**` tree row.
- Pushes **from each row's `Source`** to the selected targets; resolves each env's
  root+prefix; copies **file-by-file** (`cp -p`, `mkdir -p`), **never deletes**.
- **Report by default** (per target: `in-sync` / `would copy` create|update); writes
  only with `--apply`.
- Flags: `--apply`, `--source <env>`, `--target <env>`, `--area <name>`,
  `--manifest <path>`, `-h`. Filters combine (AND).
- bash 3.2-safe (no associative arrays; `case` functions for root/prefix; integer
  counters via `$((x+1))`, never `((x++))` under `set -e`).

Validate by running it with no args (dry-run) and spot-checking against the manifest.

## 3. Output
- Updated `scripts/sync-manifest.md` (reviewed; `Source` + `Copy` set per file).
- `scripts/sync-shared.sh` in sync with the env set/labels.
- A short summary: counts per `Source`→`Copy` combo, and any new divergence needing a
  human decision.
