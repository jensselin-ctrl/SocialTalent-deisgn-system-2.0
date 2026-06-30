#!/usr/bin/env node
/**
 * Sync design tokens from the Figma file to src/tokens/tokens.css.
 *
 * Usage:
 *   FIGMA_TOKEN=figd_xxx npm run tokens:sync
 *
 * Or save the token to a local file (gitignored):
 *   echo "FIGMA_TOKEN=figd_xxx" > .env.local
 *   npm run tokens:sync   # picks up .env.local automatically via --env-file
 *
 * Get a Figma personal access token:
 *   https://www.figma.com/developers/api#access-tokens
 *   (Generate one with `file_variables:read` scope — read-only is enough.)
 *
 * Outputs:
 *   - src/tokens/tokens.css            ← regenerated end-to-end
 *   - src/tokens/figma-variables.json  ← raw extract for reference
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const FILE_KEY = "Bb1aHYvJOCos7ZByukWqfs";

const TOKEN = process.env.FIGMA_TOKEN;
if (!TOKEN) {
  console.error("✖ Missing FIGMA_TOKEN env var.");
  console.error("");
  console.error("Get a personal access token at https://www.figma.com/developers/api#access-tokens");
  console.error("Then either:");
  console.error("  • export FIGMA_TOKEN=figd_... && npm run tokens:sync");
  console.error("  • or put FIGMA_TOKEN=figd_... in .env.local (gitignored)");
  process.exit(1);
}

// ----------- 1. Fetch the file's local variables --------------------------

console.log("→ fetching variables from Figma…");
const res = await fetch(
  `https://api.figma.com/v1/files/${FILE_KEY}/variables/local`,
  { headers: { "X-Figma-Token": TOKEN } },
);
if (!res.ok) {
  const body = await res.text();
  console.error(`✖ Figma API ${res.status}: ${body.slice(0, 300)}`);
  process.exit(1);
}
const json = await res.json();
const variables = json.meta.variables;
const collections = json.meta.variableCollections;
const varList = Object.values(variables);
console.log(`  ${varList.length} variables across ${Object.keys(collections).length} collections`);

// ----------- 2. Helpers ----------------------------------------------------

function rgbaToHex(c) {
  if (!c || typeof c !== "object" || !("r" in c)) return null;
  const r = Math.round(c.r * 255).toString(16).padStart(2, "0");
  const g = Math.round(c.g * 255).toString(16).padStart(2, "0");
  const b = Math.round(c.b * 255).toString(16).padStart(2, "0");
  const a =
    c.a !== undefined && c.a < 1
      ? Math.round(c.a * 255).toString(16).padStart(2, "0")
      : "";
  return ("#" + r + g + b + a).toUpperCase();
}

function rgbaToCss(c) {
  if (!c || typeof c !== "object") return null;
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);
  const a = c.a !== undefined && c.a < 1 ? c.a.toFixed(2).replace(/0+$/, "") : null;
  return a !== null ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
}

/** Figma variable name → CSS custom property name. e.g. `color/button/primary/bg` → `--color-button-primary-bg`. */
function toCss(name) {
  return "--" + name.toLowerCase().replace(/[\s\/_]+/g, "-");
}

/** Resolve a value for a given mode, following alias chains. Returns the resolved raw value (RGBA object, number, or string). */
function resolveRaw(varId, modeId, depth = 0) {
  if (depth > 10) return null;
  const v = variables[varId];
  if (!v) return null;
  const val = v.valuesByMode[modeId];
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
    return resolveRaw(val.id, modeId, depth + 1);
  }
  return val;
}

/** If the variable in `modeId` directly aliases another variable, return that target's name. Otherwise null. */
function directAlias(v, modeId) {
  const val = v.valuesByMode[modeId];
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
    return variables[val.id]?.name ?? null;
  }
  return null;
}

/** Format a primitive value as a CSS literal (hex, px, string, etc.). */
function formatPrimitive(v, raw) {
  if (v.resolvedType === "COLOR") return rgbaToHex(raw);
  if (v.resolvedType === "FLOAT") return `${raw}px`;
  if (v.resolvedType === "STRING") {
    // Font families — wrap with quotes + add reasonable fallback chain
    if (v.name.startsWith("font/family/")) {
      const fallback =
        v.name.endsWith("/mono")
          ? 'ui-monospace, SF Mono, monospace'
          : 'system-ui, sans-serif';
      return `"${raw}", ${fallback}`;
    }
    // Font weights — map Figma weight names to CSS numeric weights
    if (v.name.startsWith("font/weight/")) {
      const map = {
        Thin: 100,
        ExtraLight: 200,
        Light: 300,
        Regular: 400,
        Medium: 500,
        DemiBold: 600,
        SemiBold: 600,
        Bold: 700,
        ExtraBold: 800,
        Black: 900,
      };
      return String(map[raw] ?? raw);
    }
    return JSON.stringify(raw);
  }
  return String(raw);
}

/** Format a literal value for the dark `[data-theme="dark"]` block, used when there's no alias target. */
function formatLiteralForMode(v, modeId) {
  const raw = resolveRaw(v.id, modeId, 0);
  if (v.resolvedType === "COLOR") {
    // Use rgba() for alpha < 1, hex otherwise
    if (raw && typeof raw === "object" && raw.a !== undefined && raw.a < 1) {
      return rgbaToCss(raw);
    }
    return rgbaToHex(raw);
  }
  return formatPrimitive(v, raw);
}

// ----------- 3. Organise variables ----------------------------------------

const PRIMITIVES_COL = Object.values(collections).find((c) => c.name === "Primitives");
const SEMANTIC_COL = Object.values(collections).find((c) => c.name === "Semantic");

if (!PRIMITIVES_COL || !SEMANTIC_COL) {
  console.error("✖ Couldn't find 'Primitives' or 'Semantic' collections — file structure may have changed.");
  process.exit(1);
}

const primitives = varList.filter((v) => v.variableCollectionId === PRIMITIVES_COL.id);
const semantics = varList.filter((v) => v.variableCollectionId === SEMANTIC_COL.id);

const lightMode = SEMANTIC_COL.modes.find((m) => /light/i.test(m.name)) ?? SEMANTIC_COL.modes[0];
const darkMode = SEMANTIC_COL.modes.find((m) => /dark/i.test(m.name));
if (!lightMode || !darkMode) {
  console.error("✖ Semantic collection should have Light + Dark modes.");
  process.exit(1);
}
const primitiveMode = PRIMITIVES_COL.modes[0];

// Group primitives by their top-level prefix for prettier output
function groupBy(arr, getKey) {
  const map = new Map();
  for (const item of arr) {
    const key = getKey(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}

const primGroups = groupBy(primitives, (v) => v.name.split("/").slice(0, -1).join("/"));
const semGroups = groupBy(semantics, (v) => v.name.split("/").slice(0, -1).join("/"));

// ----------- 4. Emit CSS ---------------------------------------------------

const lines = [];

lines.push("/* =========================================================");
lines.push("   Design System 2.0 — Tokens");
lines.push("   AUTO-GENERATED from Figma. Do not edit by hand.");
lines.push("   Re-run with `npm run tokens:sync` after updating Figma.");
lines.push(`   Source: Figma file ${FILE_KEY}`);
lines.push("   ========================================================= */");
lines.push("");
lines.push(":root {");
lines.push("");

// 4a — Primitives (literal values)
lines.push("  /* =========================================================");
lines.push("     PRIMITIVES — literal values, single source of truth");
lines.push("     ========================================================= */");
for (const [prefix, vars] of primGroups) {
  lines.push("");
  lines.push(`  /* ${prefix} */`);
  for (const v of vars) {
    const raw = resolveRaw(v.id, primitiveMode.modeId, 0);
    const formatted = formatPrimitive(v, raw);
    lines.push(`  ${toCss(v.name)}: ${formatted};`);
  }
}

lines.push("");
lines.push("  /* =========================================================");
lines.push("     SEMANTIC — Light mode (defaults). Each token aliases a primitive.");
lines.push("     ========================================================= */");

// 4b — Semantic Light (aliases via var())
for (const [prefix, vars] of semGroups) {
  lines.push("");
  lines.push(`  /* ${prefix} */`);
  for (const v of vars) {
    const alias = directAlias(v, lightMode.modeId);
    if (alias) {
      lines.push(`  ${toCss(v.name)}: var(${toCss(alias)});`);
    } else {
      // No alias — emit literal
      lines.push(`  ${toCss(v.name)}: ${formatLiteralForMode(v, lightMode.modeId)};`);
    }
  }
}
lines.push("}");
lines.push("");

// 4c — Semantic Dark (only emit overrides where dark ≠ light)
lines.push("/* =========================================================");
lines.push("   SEMANTIC — Dark mode. Same alias names, different primitives.");
lines.push("   Only tokens whose alias differs from Light are emitted here.");
lines.push("   ========================================================= */");
lines.push("[data-theme=\"dark\"] {");
for (const [prefix, vars] of semGroups) {
  const overrides = [];
  for (const v of vars) {
    const lightAlias = directAlias(v, lightMode.modeId);
    const darkAlias = directAlias(v, darkMode.modeId);
    if (lightAlias && darkAlias && lightAlias !== darkAlias) {
      overrides.push(`  ${toCss(v.name)}: var(${toCss(darkAlias)});`);
    } else if (!lightAlias || !darkAlias) {
      // One side is a literal — compare resolved values
      const lightVal = JSON.stringify(resolveRaw(v.id, lightMode.modeId, 0));
      const darkVal = JSON.stringify(resolveRaw(v.id, darkMode.modeId, 0));
      if (lightVal !== darkVal) {
        if (darkAlias) {
          overrides.push(`  ${toCss(v.name)}: var(${toCss(darkAlias)});`);
        } else {
          overrides.push(`  ${toCss(v.name)}: ${formatLiteralForMode(v, darkMode.modeId)};`);
        }
      }
    }
  }
  if (overrides.length > 0) {
    lines.push("");
    lines.push(`  /* ${prefix} */`);
    lines.push(...overrides);
  }
}
lines.push("}");
lines.push("");

// 4d — prefers-color-scheme fallback (mirror of dark block under :root:not([data-theme="light"]))
lines.push("/* Respect system preference when no [data-theme] is set explicitly. */");
lines.push("@media (prefers-color-scheme: dark) {");
lines.push("  :root:not([data-theme=\"light\"]) {");
for (const [prefix, vars] of semGroups) {
  const overrides = [];
  for (const v of vars) {
    const lightAlias = directAlias(v, lightMode.modeId);
    const darkAlias = directAlias(v, darkMode.modeId);
    if (lightAlias && darkAlias && lightAlias !== darkAlias) {
      overrides.push(`    ${toCss(v.name)}: var(${toCss(darkAlias)});`);
    } else if ((!lightAlias || !darkAlias)) {
      const lightVal = JSON.stringify(resolveRaw(v.id, lightMode.modeId, 0));
      const darkVal = JSON.stringify(resolveRaw(v.id, darkMode.modeId, 0));
      if (lightVal !== darkVal) {
        if (darkAlias) {
          overrides.push(`    ${toCss(v.name)}: var(${toCss(darkAlias)});`);
        } else {
          overrides.push(`    ${toCss(v.name)}: ${formatLiteralForMode(v, darkMode.modeId)};`);
        }
      }
    }
  }
  if (overrides.length > 0) {
    lines.push("");
    lines.push(`    /* ${prefix} */`);
    lines.push(...overrides);
  }
}
lines.push("  }");
lines.push("}");
lines.push("");

// 4e — Compat layer for legacy component CSS that still uses kebab-case names without "color-" prefix.
//      This is hand-curated, NOT generated. Edit this list when retiring or renaming components.
lines.push("/* =========================================================");
lines.push("   COMPAT — legacy token names forwarded to the authoritative");
lines.push("   --color-* / --space-* / etc. Edit when retiring tokens.");
lines.push("   ========================================================= */");
lines.push(":root {");
const COMPAT = [
  ["--bg-default",       "--color-bg-default"],
  ["--bg-subtle",        "--color-bg-subtle"],
  ["--bg-muted",         "--color-bg-muted"],
  ["--bg-brand-subtle",  "--color-bg-brand-subtle"],
  ["--text-primary",     "--color-text-primary"],
  ["--text-secondary",   "--color-text-secondary"],
  ["--text-tertiary",    "--color-text-tertiary"],
  ["--text-disabled",    "--color-text-disabled"],
  ["--text-brand",       "--color-text-brand"],
  ["--text-link",        "--color-text-link"],
  ["--text-on-action",   "--color-text-onaction"],
  ["--text-on-success",  "--color-text-onsuccess"],
  ["--text-on-warning",  "--color-text-onwarning"],
  ["--text-on-danger",   "--color-text-ondanger"],
  ["--text-on-info",     "--color-text-oninfo"],
  ["--surface-action",   "--color-action-default"],
  ["--surface-success",  "--color-success-default"],
  ["--surface-warning",  "--color-warning-default"],
  ["--surface-danger",   "--color-danger-default"],
  ["--surface-info",     "--color-info-default"],
  ["--border-default",   "--color-border-default"],
  ["--border-subtle",    "--color-border-subtle"],
  ["--border-strong",    "--color-border-strong"],
  ["--border-interactive","--color-border-interactive"],
  ["--border-focus",     "--color-border-focus"],
  ["--button-primary-bg",         "--color-button-primary-bg"],
  ["--button-primary-bg-hover",   "--color-button-primary-bghover"],
  ["--button-primary-text",       "--color-button-primary-text"],
  ["--button-secondary-bg",       "--color-button-secondary-bg"],
  ["--button-secondary-bg-hover", "--color-button-secondary-bghover"],
  ["--button-secondary-text",     "--color-button-secondary-text"],
  ["--button-secondary-border",   "--color-button-secondary-border"],
  ["--button-ghost-bg",           "--color-button-ghost-bg"],
  ["--button-ghost-bg-hover",     "--color-button-ghost-bghover"],
  ["--button-ghost-text",         "--color-button-ghost-text"],
  ["--button-stop-bg",            "--color-button-stop-bg"],
  ["--button-stop-bg-hover",      "--color-button-stop-bghover"],
  ["--button-stop-text",          "--color-button-stop-text"],
  ["--button-disabled-bg",        "--color-button-sleep-bg"],
  ["--button-disabled-text",      "--color-button-sleep-text"],
  ["--tooltip-bg",        "--color-tooltip-bg"],
  ["--tooltip-text",      "--color-tooltip-text"],
  ["--scrollbar-track",   "--color-scrollbar-track"],
  ["--scrollbar-thumb",   "--color-scrollbar-thumb"],
  ["--font-sans",         "--font-family-body"],
];
for (const [oldName, newName] of COMPAT) {
  lines.push(`  ${oldName}: var(${newName});`);
}
// Typography token shorthands used by component CSS (hand-curated mapping)
lines.push("");
lines.push("  /* Typography shorthands */");
const TYPO = [
  ["--font-label-default-size",   "var(--font-size-sm)"],
  ["--font-label-default-lh",     "18px"],
  ["--font-label-default-weight", "500"],
  ["--font-label-sm-size",        "var(--font-size-xs)"],
  ["--font-label-sm-lh",          "var(--font-line-height-xs)"],
  ["--font-label-sm-weight",      "500"],
  ["--font-label-xs-size",        "10px"],
  ["--font-label-xs-lh",          "10px"],
  ["--font-label-xs-weight",      "500"],
  ["--font-label-strong-size",    "var(--font-size-base)"],
  ["--font-label-strong-lh",      "19.5px"],
  ["--font-label-strong-weight",  "500"],
  ["--font-body-xs-size",         "var(--font-size-xs)"],
  ["--font-body-xs-lh",           "var(--font-line-height-xs)"],
  ["--font-body-xs-weight",       "var(--font-weight-regular)"],
  ["--font-body-sm-size",         "var(--font-size-sm)"],
  ["--font-body-sm-lh",           "var(--font-line-height-sm)"],
  ["--font-body-sm-weight",       "var(--font-weight-regular)"],
  ["--font-body-default-size",    "var(--font-size-base)"],
  ["--font-body-default-lh",      "var(--font-line-height-base)"],
  ["--font-body-default-weight",  "var(--font-weight-regular)"],
  ["--font-body-lg-size",         "var(--font-size-lg)"],
  ["--font-body-lg-lh",           "var(--font-line-height-lg)"],
  ["--font-body-lg-weight",       "var(--font-weight-regular)"],
  ["--font-h1-size", "var(--font-size-4xl)"], ["--font-h1-lh", "44px"], ["--font-h1-weight", "600"],
  ["--font-h2-size", "var(--font-size-3xl)"], ["--font-h2-lh", "var(--font-line-height-3xl)"], ["--font-h2-weight", "600"],
  ["--font-h3-size", "var(--font-size-2xl)"], ["--font-h3-lh", "var(--font-line-height-2xl)"], ["--font-h3-weight", "600"],
  ["--font-h4-size", "var(--font-size-xl)"],  ["--font-h4-lh", "var(--font-line-height-xl)"],  ["--font-h4-weight", "600"],
  ["--font-h5-size", "var(--font-size-lg)"],  ["--font-h5-lh", "26px"], ["--font-h5-weight", "600"],
  ["--font-h6-size", "var(--font-size-base)"],["--font-h6-lh", "22px"], ["--font-h6-weight", "600"],
];
for (const [name, value] of TYPO) {
  lines.push(`  ${name}: ${value};`);
}
lines.push("}");
lines.push("");

// 4g — EXTRAS: hand-curated, MODE-FLIPPING tokens not (yet) in the Figma
//      variable library. Emitted into :root (light), [data-theme="dark"], AND
//      the prefers-color-scheme fallback so OS-dark consumers (e.g. the
//      Playbooks prototype) flip too. Move into Figma when adopted, then drop
//      the entry here.
const EXTRAS = [
  {
    name: "--color-shadow-glyph",
    comment:
      "Soft glyph drop-shadow colour — brand-black (light) / brand-white (dark) at very low opacity. Used by SuccessBadge's check. Not yet a Figma variable.",
    light: "color-mix(in srgb, var(--color-brand-black) 16%, transparent)",
    dark: "color-mix(in srgb, var(--color-brand-white) 16%, transparent)",
  },
];
if (EXTRAS.length > 0) {
  lines.push("/* =========================================================");
  lines.push("   EXTRAS — hand-curated, mode-flipping tokens not yet in Figma.");
  lines.push("   ========================================================= */");
  lines.push(":root {");
  for (const e of EXTRAS) {
    if (e.comment) lines.push(`  /* ${e.comment} */`);
    lines.push(`  ${e.name}: ${e.light};`);
  }
  lines.push("}");
  lines.push("");
  lines.push('[data-theme="dark"] {');
  for (const e of EXTRAS) lines.push(`  ${e.name}: ${e.dark};`);
  lines.push("}");
  lines.push("");
  lines.push("@media (prefers-color-scheme: dark) {");
  lines.push('  :root:not([data-theme="light"]) {');
  for (const e of EXTRAS) lines.push(`    ${e.name}: ${e.dark};`);
  lines.push("  }");
  lines.push("}");
  lines.push("");
}

const css = lines.join("\n");

// ----------- 5. Write outputs ----------------------------------------------

const cssPath = join(ROOT, "src", "tokens", "tokens.css");
await writeFile(cssPath, css, "utf8");
console.log(`✓ wrote ${cssPath.replace(ROOT + "/", "")}`);

// Also write a fresh raw extract for reference
const jsonPath = join(ROOT, "src", "tokens", "figma-variables.json");
const jsonOut = {
  $meta: {
    source: `Figma file ${FILE_KEY}`,
    syncedAt: new Date().toISOString(),
  },
  collections: Object.values(collections).map((c) => ({
    name: c.name,
    modes: c.modes.map((m) => m.name),
  })),
  variables: varList.map((v) => {
    const c = collections[v.variableCollectionId];
    const values = {};
    const aliases = {};
    for (const mode of c.modes) {
      values[mode.name] =
        v.resolvedType === "COLOR"
          ? rgbaToHex(resolveRaw(v.id, mode.modeId, 0))
          : resolveRaw(v.id, mode.modeId, 0);
      const a = directAlias(v, mode.modeId);
      if (a) aliases[mode.name] = a;
    }
    return { name: v.name, type: v.resolvedType, collection: c.name, values, aliases };
  }),
};
await writeFile(jsonPath, JSON.stringify(jsonOut, null, 2), "utf8");
console.log(`✓ wrote ${jsonPath.replace(ROOT + "/", "")}`);

console.log("");
console.log("done.");
