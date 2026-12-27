import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const ignored = new Set(['.git', 'node_modules', 'dist', 'build', 'tmp', 'edge_prof', 'edge_profile']);
const languages = ['kaa', 'uz', 'ru'];

function listFiles(dir = '') {
  return readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(entry => {
    const name = path.posix.join(dir, entry.name);
    if (entry.isFile()) return entry.name === 'index.backup.html' ? [] : [name];
    return entry.isDirectory() && !ignored.has(entry.name) ? listFiles(name) : [];
  });
}

const files = new Set(listFiles());
const matching = pattern => [...files].filter(file => pattern.test(file));
const read = file => readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '');
const htmlFiles = matching(/\.html$/i);
const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const context = vm.createContext({ URL, window: { localStorage: { getItem: () => null } } });

function runtime(file, global) {
  if (!context.window[global]) {
    new vm.Script(read(file), { filename: file }).runInContext(context, { timeout: 2000 });
  }
  assert.ok(context.window[global], file + ' did not export ' + global);
  return context.window[global];
}

function check(label, verify) {
  try {
    const detail = verify();
    console.log('PASS ' + label + (detail ? ' — ' + detail : ''));
  } catch (error) {
    console.error('FAIL ' + label + '\n' + error.message);
    process.exitCode = 1;
  }
}

function verifyEach(items, verify) {
  const errors = [];
  for (const item of items) {
    try { verify(item); } catch (error) { errors.push(error.message); }
  }
  assert.equal(errors.length, 0, errors.join('\n'));
}

function attributes(text) {
  return Object.fromEntries([...text.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
    .map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare]));
}

function checkJavaScript(file, source, module = false) {
  if (!module) {
    new vm.Script(source, { filename: file });
    return;
  }
  const result = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: source, encoding: 'utf8' });
  assert.equal(result.status, 0, file + '\n' + (result.stderr || result.error?.message || ''));
}

check('Standalone storage adapter parity', () => {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts/sync-storage.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
});

check('Editable content matches the loaded scripts', () => {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts/build-content.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
});

check('JavaScript syntax', () => {
  const standalone = matching(/\.(?:js|cjs|mjs)$/i);
  const inline = htmlFiles.flatMap(file => [...read(file).matchAll(scripts)].flatMap(([, raw, source], index) => {
    const { src, type = '' } = attributes(raw);
    const kind = type.trim().toLowerCase();
    return !src && ['', 'module', 'text/javascript', 'application/javascript'].includes(kind)
      ? [[file + ': script ' + (index + 1), source, kind === 'module']] : [];
  }));
  verifyEach(standalone.map(file => [file, read(file), file.endsWith('.mjs') || /[\\/]app[\\/]assets[\\/]/.test(file)]).concat(inline),
    ([file, source, module]) => checkJavaScript(file, source, module));
  return standalone.length + ' files and ' + inline.length + ' inline scripts';
});

check('JSON syntax', () => {
  const json = matching(/\.json$/i);
  verifyEach(json, file => {
    try { JSON.parse(read(file)); } catch (error) { throw new Error(file + ': ' + error.message); }
  });
  return json.length + ' files';
});

function localPath(owner, value) {
  const href = value.trim().replace(/&amp;/g, '&');
  if (!href || href.startsWith('#') || href.startsWith('//') || /^[a-z][a-z\d+.-]*:/i.test(href)) return null;
  const pathname = decodeURIComponent(href.split(/[?#]/, 1)[0]);
  if (!pathname) return null;
  const target = pathname.startsWith('/')
    ? path.posix.normalize(pathname.slice(1))
    : path.posix.join(path.posix.dirname(owner), pathname);
  return pathname.endsWith('/') || target === '.' ? path.posix.join(target, 'index.html') : target;
}

function verifyReferences(references) {
  let checked = 0;
  verifyEach(references, ([owner, value]) => {
    const target = localPath(owner, value);
    if (!target) return;
    checked++;
    assert.ok(files.has(target), owner + ' → ' + value + ' (missing or incorrect filename case)');
  });
  return checked + ' local references';
}

const markupRefs = htmlFiles.flatMap(file => {
  // Preserve script opening tags so their src is checked, but ignore raw script and style text.
  const markup = read(file).replace(/<!--[\s\S]*?-->/g, '')
    .replace(scripts, '<script$1></script>').replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '');
  return [...markup.matchAll(/<[a-z][\w:-]*\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi)].flatMap(([tag]) => {
    const attrs = attributes(tag);
    return ['href', 'src', 'poster'].filter(key => attrs[key]).map(key => [file, attrs[key]]);
  });
});

check('HTML links and game targets', () => {
  const dataTargets = runtime('data.js', 'APP_DATA').games.map(game => game.filePath).filter(Boolean);
  const links = markupRefs.filter(([, url]) => /\.html?(?:[?#]|$)/i.test(url));
  return verifyReferences(links.concat([...new Set(dataTargets)].map(url => ['data.js', url])));
});

check('Static resources', () => {
  const entrypoints = ['index.html', 'styles.css', 'app.js', 'data.js', 'math.js', 'translations.js', 'assets/logos/MathKAA-logo.svg'];
  for (const file of entrypoints) assert.ok(files.has(file), 'Missing ' + file);
  const cssRefs = matching(/\.css$/i).flatMap(file =>
    [...read(file).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]+))\s*\)/gi)]
      .map(([, double, single, bare]) => [file, double ?? single ?? bare]));
  return verifyReferences(markupRefs.filter(([, url]) => !/\.html?(?:[?#]|$)/i.test(url)).concat(cssRefs));
});

check('Module registry and manifests', () => {
  const modules = runtime('core/module-registry.js', 'ModuleRegistry').getAll();
  const manifests = matching(/^modules\/[^/]+\/module\.json$/);
  const activeIds = ['home', 'lessons', 'visuals', 'tools', 'eboard', 'constructor', 'ai', 'task', 'formula', 'life', 'live', 'studio', 'play', 'sat'];
  assert.equal(new Set(modules.map(module => module.id)).size, modules.length, 'Duplicate module ID');
  assert.equal(new Set(modules.map(module => module.route)).size, modules.length, 'Duplicate module route');
  assert.equal(modules.length, manifests.length, 'Manifest count differs from registry');
  assert.equal(modules.filter(module => module.status === 'active').map(module => module.id).sort().join(),
    activeIds.sort().join(), 'Unexpected active modules');
  const index = read('index.html');
  verifyEach(modules, module => {
    const manifest = JSON.parse(read(module.modulePath + '/module.json'));
    for (const field of ['id', 'route', 'status', 'group', 'componentReference', 'modulePath']) {
      assert.equal(manifest[field], module[field], module.id + ': inconsistent ' + field);
    }
    assert.ok(['active', 'soon'].includes(module.status), module.id + ': invalid status');
    if (module.status === 'active') {
      assert.ok(index.includes('id="' + module.componentReference + '"'), module.id + ': missing view');
    }
    for (const lang of languages) {
      assert.ok(module.translations[lang]?.label?.trim() && module.translations[lang]?.desc?.trim(),
        module.id + ': incomplete ' + lang + ' translation');
    }
  });
  return modules.length + ' modules';
});

const catalog = () => runtime('modules/kaa-lab/catalog-150.js', 'KAALabCatalog150');

check('KAALab catalog size and category coverage', () => {
  const { CATEGORIES_15: categories, LABS_150: labs } = catalog();
  assert.equal(labs.length, 150);
  assert.equal(categories.length, 15);
  assert.equal(new Set(categories.map(category => category.id)).size, 15, 'Duplicate category ID');
  for (const category of categories) {
    assert.equal(labs.filter(lab => lab.categoryId === category.id).length, 10, category.id);
  }
  runtime('core/storage.js', 'MathKAAStorage');
  const registry = runtime('core/lab-registry.js', 'CentralLabRegistry');
  assert.equal(registry.getAllLabs().length, labs.length, 'Runtime registry dropped catalog items');
  return '150 labs in 15 categories';
});

check('Unique and complete laboratory IDs', () => {
  const ids = catalog().LABS_150.map(lab => lab.id).sort();
  const expected = Array.from({ length: 150 }, (_, index) => 'LAB-' + String(index + 1).padStart(3, '0'));
  assert.deepEqual(Array.from(ids), expected);
});

check('Laboratory statuses and active launch targets', () => {
  const allowed = ['active', 'coming-soon', 'development', 'testing'];
  verifyEach(catalog().LABS_150, lab => {
    assert.ok(allowed.includes(lab.status), lab.id + ': invalid status ' + lab.status);
    if (lab.status === 'active') {
      const target = lab.file && localPath('index.html', lab.file);
      assert.ok(target && /\.html$/i.test(target) && files.has(target), lab.id + ': missing local HTML launch target');
    }
  });
});

function leaves(value, prefix = '') {
  if (value === null || typeof value !== 'object') return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, prefix ? prefix + '.' + key : key));
}

check('KAAKlass codes name exactly one material', () => {
  runtime('data.js', 'APP_DATA');
  const code = runtime('modules/kaa-klass/task-code.js', 'KAAKlassCode');
  const materials = [
    ...Object.keys(JSON.parse(read('modules/kaa-sabaq/data/manifest.json')).lessons).map(ref => ({ type: 'lesson', ref })),
    ...catalog().LABS_150.map(lab => ({ type: 'lab', ref: lab.id })),
    ...context.window.ModuleRegistry.getById('play').games.map(game => ({ type: 'game', ref: game.id }))
  ];
  assert.equal(new Set(materials.map(item => code.materialHash(item.type, item.ref))).size, materials.length, 'Two materials share a hash');
  for (const item of materials) {
    for (const day of [null, 1, 357, 4095]) {
      const text = code.encodeCode({ ...item, day });
      assert.match(text, /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
      assert.equal(JSON.stringify(code.decodeCode(text.toLowerCase().replace('-', ' '), materials)), JSON.stringify({ ...item, day }));
    }
  }
  // A code already given to students must keep working.
  assert.equal(code.encodeCode({ type: 'lab', ref: 'LAB-001', day: 365 }), '3ECB-GPTK');
  const good = code.encodeCode({ type: 'lab', ref: 'LAB-001', day: 365 }).replace('-', '');
  let opened = 0;
  for (let i = 0; i < 8; i++) {
    for (const char of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') {
      if (char !== good[i] && code.decodeCode(good.slice(0, i) + char + good.slice(i + 1), materials)) opened++;
    }
  }
  assert.ok(opened <= 6, opened + ' of 248 one-character mistakes open a task');
  assert.equal(code.fileUrl(' drive.google.com/file/d/1/view '), 'https://drive.google.com/file/d/1/view');
  for (const bad of ['javascript:alert(1)', 'http://drive.google.com/a', 'https://drive.google.com', 'https://drive.google.com.evil.uz/a',
    'https://drive.google.com@evil.uz/a', 'https://evil.uz/drive.google.com', 'https://t.me:8443/a', 'data:text/html,a', '']) {
    assert.equal(code.fileUrl(bad), null, bad);
  }
  assert.equal(code.dayFromInput('2026-12-31'), 365);
  assert.equal(code.dayLabel(365), '31.12.2026');
  assert.equal(code.dayFromInput('2025-01-01'), null);
  return materials.length + ' materials, ' + opened + ' of 248 typing mistakes unnoticed';
});

check('KAA, UZ and RU translation parity', () => {
  const dictionaries = runtime('translations.js', 'TRANSLATIONS');
  const defaultKeys = new Set(leaves(dictionaries.kaa).map(([key]) => key));
  const errors = [];
  for (const lang of languages) {
    assert.ok(dictionaries[lang], 'Missing runtime language ' + lang);
    const entries = new Map(leaves(dictionaries[lang]));
    const json = new Map(leaves(JSON.parse(read('locales/' + lang + '.json'))));
    for (const key of new Set([...entries.keys(), ...json.keys()])) {
      if (!entries.has(key) || !json.has(key) || !Object.is(entries.get(key), json.get(key))) {
        errors.push(lang + ': JSON differs from runtime at ' + key);
      }
    }
    for (const key of new Set([...defaultKeys, ...entries.keys()])) {
      if (entries.has(key) !== defaultKeys.has(key)) errors.push(lang + ': key coverage differs from KAA at ' + key);
    }
  }
  for (const category of catalog().CATEGORIES_15) {
    for (const lang of languages) {
      if (!category[lang]?.trim()) errors.push(category.id + ': missing ' + lang + ' label');
    }
  }
  for (const item of catalog().LABS_150) {
    for (const lang of languages) {
      for (const field of ['title', 'description']) {
        if (!item[field]?.[lang]?.trim()) errors.push(item.id + ': missing ' + lang + ' ' + field);
      }
    }
  }
  assert.equal(errors.length, 0, errors.length + ' differences:\n' + errors.join('\n'));
});
