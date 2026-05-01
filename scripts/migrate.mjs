#!/usr/bin/env node
// Converts data/**/*.md (markdown table format) to src/content/**/*.md (YAML frontmatter)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseMarkdownTable(md) {
  const fields = {};
  const lines = md.split('\n');
  let inTable = false;
  let bodyStart = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('| Field') || line.startsWith('|---|')) {
      inTable = true;
      continue;
    }
    if (inTable && line.startsWith('|')) {
      const parts = line.split('|').map(s => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        const key = parts[0].toLowerCase().replace(/\s+/g, '_');
        const value = parts.slice(1).join('|').trim();
        fields[key] = value;
      }
    } else if (inTable && !line.startsWith('|')) {
      inTable = false;
      bodyStart = i;
      break;
    }
  }

  const body = bodyStart >= 0 ? lines.slice(bodyStart).join('\n').trim() : '';
  return { fields, body };
}

function toYamlValue(val) {
  if (!val || val === 'none' || val === '') return 'null';
  // Multiline or contains special chars — use block scalar
  if (val.includes('\n') || val.includes('"') || val.length > 120) {
    const escaped = val.replace(/\\/g, '\\\\');
    return `|\n  ${escaped.split('\n').join('\n  ')}`;
  }
  // Contains yaml-special chars
  if (/[:#\[\]{}&*!|>'"%@`]/.test(val)) {
    return `"${val.replace(/"/g, '\\"')}"`;
  }
  return val;
}

function buildFrontmatter(fields) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(fields)) {
    const yaml = toYamlValue(v);
    if (yaml.startsWith('|')) {
      lines.push(`${k}: ${yaml}`);
    } else {
      lines.push(`${k}: ${yaml}`);
    }
  }
  lines.push('---');
  return lines.join('\n');
}

function migrateFile(srcPath, destPath, slugOverride) {
  const raw = fs.readFileSync(srcPath, 'utf8');
  const { fields, body } = parseMarkdownTable(raw);

  // Derive slug from filename if not in fields
  if (!fields.slug) {
    fields.slug = slugOverride || path.basename(srcPath, '.md');
  }

  const fm = buildFrontmatter(fields);
  const content = body ? `${fm}\n\n${body}` : fm;

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, content);
}

function migrateDir(srcDir, destDir, skip = []) {
  const files = fs.readdirSync(srcDir).filter(f =>
    f.endsWith('.md') && !skip.includes(f)
  );
  let count = 0;
  for (const f of files) {
    const slug = path.basename(f, '.md');
    migrateFile(path.join(srcDir, f), path.join(destDir, f), slug);
    count++;
  }
  return count;
}

// ── Projects (data/products/ → src/content/projects/)
const projectsCount = migrateDir(
  path.join(ROOT, 'data/products'),
  path.join(ROOT, 'src/content/projects'),
  ['README.md', '0-masterlist.md']
);

// ── Ideas (data/ideas/ → src/content/ideas/)
const ideasCount = migrateDir(
  path.join(ROOT, 'data/ideas'),
  path.join(ROOT, 'src/content/ideas'),
  ['README.md']
);

// ── Sources (data/sources/ → src/content/sources/)
const sourcesCount = migrateDir(
  path.join(ROOT, 'data/sources'),
  path.join(ROOT, 'src/content/sources'),
  ['README.md']
);

console.log(`Migrated: ${projectsCount} projects, ${ideasCount} ideas, ${sourcesCount} sources`);

// ── Extract builders from project files
const buildersMap = {};
const projectFiles = fs.readdirSync(path.join(ROOT, 'src/content/projects')).filter(f => f.endsWith('.md'));

for (const f of projectFiles) {
  const content = fs.readFileSync(path.join(ROOT, 'src/content/projects', f), 'utf8');
  const buildersLine = content.match(/^builders:\s*(.+)$/m);
  if (!buildersLine) continue;
  const names = buildersLine[1].split(',').map(s => s.trim()).filter(Boolean);
  const slug = path.basename(f, '.md');
  for (const name of names) {
    if (!name || name === 'null') continue;
    const bslug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!buildersMap[bslug]) buildersMap[bslug] = { name, projects: [] };
    buildersMap[bslug].projects.push(slug);
  }
}

const buildersDest = path.join(ROOT, 'src/content/builders');
fs.mkdirSync(buildersDest, { recursive: true });

for (const [slug, data] of Object.entries(buildersMap)) {
  const destPath = path.join(buildersDest, `${slug}.md`);
  // Don't overwrite manually enriched builder files
  if (fs.existsSync(destPath)) continue;
  const fm = [
    '---',
    `slug: ${slug}`,
    `name: "${data.name.replace(/"/g, '\\"')}"`,
    `type: null`,
    `website: null`,
    `twitter: null`,
    `github: null`,
    `description: null`,
    `founded: null`,
    `icon_url: null`,
    '---',
  ].join('\n');
  fs.writeFileSync(destPath, fm);
}

console.log(`Extracted ${Object.keys(buildersMap).length} builder stubs`);
