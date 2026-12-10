/**
 * Which code blocks on a docs page get a Run button, and the program each one runs. The rules match
 * scripts/check-examples.mjs, so a block runs in the browser exactly when the checker runs it:
 *
 * - ```js blocks only (not jsx, ts, json, or a .cjs file), importing nothing but neramjs and @neramjs packages,
 *   and at least one of them.
 * - An untitled block runs alone. A titled block that starts with an import begins an example; the titled blocks
 *   after it join it, and Run on any of them runs the whole example, imports first.
 * - Each `expr // → value` line (or an expression followed by a `// → value` line) prints the value of `expr`,
 *   so the reader sees what the comment promises.
 */
export interface RunnableBlock {
  /** The block's code with all whitespace removed, to find it again in the rendered page. */
  key: string;
  /** The JavaScript module to run. */
  program: string;
}

const BLOCK = /```(\w+)((?:[ \t][^\n]*)?)\n([\s\S]*?)```/g;
const ARROW = ' // → ';
const OURS = /^(neramjs|@neramjs\/[a-z]+)$/;

export const blockKey = (code: string) => code.replace(/\s+/g, '');

function show(expr: string): string {
  const e = expr.trim().replace(/;$/, '');
  return /\bawait\b/.test(e) ? `console.log(await (${e}))` : `console.log(${e})`;
}

/** Turns the `// →` comments of a block into console.log calls. */
function withOutput(code: string): string[] {
  const out: string[] = [];
  for (const line of code.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('// → ')) {
      for (let j = out.length - 1; j >= 0; j--) {
        const prev = out[j].trim();
        if (prev && !prev.startsWith('//')) {
          out[j] = show(out[j]);
          break;
        }
      }
      continue;
    }
    const at = line.indexOf(ARROW);
    if (at >= 0 && !trimmed.startsWith('//')) out.push(show(line.slice(0, at)));
    else out.push(line);
  }
  return out;
}

export function runnableBlocks(mdx: string): RunnableBlock[] {
  type Piece = { code: string; js: boolean };
  const units: Piece[][] = [];
  let group: Piece[] | null = null;
  for (const m of mdx.matchAll(BLOCK)) {
    const [, lang, meta, code] = m;
    if (!['js', 'jsx', 'ts'].includes(lang)) continue;
    if (lang === 'ts' && !/title="[^"]*\.ts"/.test(meta)) continue;
    const piece = { code, js: lang === 'js' };
    if (/title="[^"]*\.cjs"/.test(meta)) continue;
    if (/title=/.test(meta)) {
      if (!group || /^import /.test(code.trimStart())) units.push((group = []));
      group.push(piece);
    } else units.push([piece]);
  }

  const blocks: RunnableBlock[] = [];
  for (const unit of units) {
    if (!unit.every((p) => p.js)) continue;
    const code = unit.map((p) => p.code).join('\n');
    const sources = [...code.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    if (sources.length === 0 || !sources.every((s) => OURS.test(s))) continue;
    if (/^\s*export /m.test(code)) continue; // a module for an app to import, with nothing to show
    const lines = unit.flatMap((p) => withOutput(p.code));
    const isImport = (l: string) => /^import .* from '/.test(l);
    const program = [...new Set(lines.filter(isImport)), ...lines.filter((l) => !isImport(l))].join('\n');
    for (const p of unit) blocks.push({ key: blockKey(p.code), program });
  }
  return blocks;
}
