#!/usr/bin/env node
/**
 * Zips the skill folder for Claude upload, excluding node_modules and junk.
 * Run from skill root: node scripts/package-claude-zip.mjs
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(__dirname, '..');
const skillName = path.basename(skillRoot);
const outDir = path.resolve(skillRoot, '..');
const outZip = path.join(outDir, `${skillName}-claude.zip`);

const EXCLUDE_DIR_NAMES = new Set([
  'node_modules',
  '.git',
  '.dart_tool',
  'build',
  '.idea',
  '.vscode',
]);

const EXCLUDE_FILE_NAMES = new Set(['.DS_Store', 'Thumbs.db']);

function shouldSkip(relPosix) {
  const parts = relPosix.split('/');
  if (parts.some((p) => EXCLUDE_DIR_NAMES.has(p))) return true;
  const base = parts[parts.length - 1];
  if (EXCLUDE_FILE_NAMES.has(base)) return true;
  if (base.endsWith('.zip')) return true;
  return false;
}

function collectFiles(dir, base, acc) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    const rel = path.relative(base, abs);
    const relPosix = rel.split(path.sep).join('/');
    if (shouldSkip(relPosix)) continue;
    if (ent.isDirectory()) collectFiles(abs, base, acc);
    else if (ent.isFile()) acc.push(relPosix);
  }
}

function trySystemZip(files) {
  // zip must run with skill parent as cwd and paths prefixed by skill folder name
  const args = ['-q', '-r', outZip, ...files.map((f) => path.join(skillName, f))];
  // Actually easier: cd to skillRoot's parent and zip skillName with -x patterns
  const r = spawnSync(
    'zip',
    [
      '-q',
      '-r',
      outZip,
      skillName,
      '-x',
      '*/node_modules/*',
      '*/.git/*',
      '*/.dart_tool/*',
      '*/build/*',
      '*.zip',
      '*/.DS_Store',
    ],
    { cwd: outDir, encoding: 'utf8' },
  );
  return r;
}

async function writeZipJs(files) {
  // Minimal ZIP (store only) without dependencies
  const { crc32 } = await import('node:zlib').then(async () => {
    // Implement CRC32
    const table = (() => {
      const t = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[i] = c >>> 0;
      }
      return t;
    })();
    function crc32(buf) {
      let c = 0xffffffff;
      for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    }
    return { crc32 };
  });

  const locals = [];
  const central = [];
  let offset = 0;
  const encoder = new TextEncoder();

  function u16(n) {
    const b = Buffer.alloc(2);
    b.writeUInt16LE(n, 0);
    return b;
  }
  function u32(n) {
    const b = Buffer.alloc(4);
    b.writeUInt32LE(n >>> 0, 0);
    return b;
  }

  for (const rel of files) {
    const abs = path.join(skillRoot, rel);
    const data = fs.readFileSync(abs);
    const name = `${skillName}/${rel}`.replace(/\\/g, '/');
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const local = Buffer.concat([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0), // store
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBuf.length),
      u16(0),
      nameBuf,
      data,
    ]);
    locals.push(local);
    const cen = Buffer.concat([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBuf.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      nameBuf,
    ]);
    central.push(cen);
    offset += local.length;
  }

  const centralBuf = Buffer.concat(central);
  const end = Buffer.concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralBuf.length),
    u32(offset),
    u16(0),
  ]);
  void encoder;
  fs.writeFileSync(outZip, Buffer.concat([...locals, centralBuf, end]));
}

async function main() {
  const files = [];
  collectFiles(skillRoot, skillRoot, files);
  files.sort();

  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

  const hasZip = spawnSync('zip', ['-v'], { encoding: 'utf8' });
  if (!hasZip.error) {
    const r = trySystemZip(files);
    if (r.status === 0 && fs.existsSync(outZip)) {
      console.log(`Wrote ${outZip}`);
      console.log(`files: packaged via system zip (${files.length} tracked under exclusions)`);
      return;
    }
    console.error('system zip failed; falling back to built-in store zip');
    if (r.stderr) console.error(r.stderr);
  }

  await writeZipJs(files);
  console.log(`Wrote ${outZip}`);
  console.log(`files: ${files.length} (node_modules / .dart_tool / .git excluded)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
