#!/usr/bin/env node
import { execSync, spawnSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const distAssetsDir = path.join(distDir, 'assets');
const publicDir = path.join(rootDir, 'public');
const stagingDir = path.join(rootDir, 'ador-tutorial-portal-staging');
const pluginSlug = 'ador-tutorial-portal';
const pluginStagingDir = path.join(stagingDir, pluginSlug);
const targetZip = path.join(publicDir, 'ador-tutorial-portal.zip');
const compatZip2 = path.join(publicDir, 'ador-tutorial-center-wp-plugin.zip');

const EXCLUDED_FILES = new Set([
  'download.html',
  'ador-tutorial-portal.php',
  '.htaccess',
  '.gitignore',
  '.DS_Store',
]);

function copyDistTree(srcDir, destDir, relRoot = '') {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      if (entry.name === 'aistudio' || entry.name === 'vendor') continue;
      if (relRoot === 'educational-levels' && entry.name === 'parents') continue;
      const nextRel = relRoot ? `${relRoot}/${entry.name}` : entry.name;
      copyDistTree(path.join(srcDir, entry.name), path.join(destDir, entry.name), nextRel);
    } else if (entry.isFile()) {
      if (entry.name.endsWith('.zip') || entry.name.endsWith('.map') || EXCLUDED_FILES.has(entry.name)) continue;
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

// 1. Ensure fresh Vite production build exists in dist/
const lifecycleEvent = process.env.npm_lifecycle_event || '';
if (lifecycleEvent !== 'postbuild' || !fs.existsSync(path.join(distDir, 'index.html'))) {
  console.log('[package-wp] Running fresh vite production build...');
  execSync('npx vite build', { cwd: rootDir, stdio: 'inherit' });
}

// 2. Prepare staging directory ador-tutorial-portal/
fs.rmSync(stagingDir, { recursive: true, force: true });
fs.mkdirSync(pluginStagingDir, { recursive: true });
fs.mkdirSync(path.join(pluginStagingDir, 'templates'), { recursive: true });

// Copy compiled dist/ (including dist/index.html, dist/assets/*, PDFs, images, favicons) into ador-tutorial-portal/
copyDistTree(distDir, pluginStagingDir);

const hashSum = crypto.createHash('sha1');
if (fs.existsSync(distAssetsDir)) {
  const entries = fs.readdirSync(distAssetsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name.endsWith('.map')) continue;
    const srcPath = path.join(distAssetsDir, entry.name);
    if (entry.isFile()) {
      hashSum.update(entry.name);
      hashSum.update(fs.readFileSync(srcPath));
    }
  }
}

const bundleShortHash = hashSum.digest('hex').slice(0, 8) || String(Date.now()).slice(-8);
const nextPluginVersion = `9.9.6-${bundleShortHash}`;

// Copy main plugin file ador-tutorial-portal.php
const rootPhpSrc = path.join(rootDir, 'ador-tutorial-portal.php');
const pluginPhpDest = path.join(pluginStagingDir, 'ador-tutorial-portal.php');
if (fs.existsSync(rootPhpSrc)) {
  let phpContent = fs.readFileSync(rootPhpSrc, 'utf8');
  phpContent = phpContent.replace(
    /(\*\s*Version:\s*)[^\r\n]+/,
    `$1${nextPluginVersion}`
  );
  phpContent = phpContent.replace(
    /(define\(\s*'ADOR_PORTAL_VERSION'\s*,\s*')[^']+('\s*\);)/,
    `$1${nextPluginVersion}$2`
  );
  fs.writeFileSync(pluginPhpDest, phpContent, 'utf8');
}

// Guard index.php and uninstall.php
fs.writeFileSync(
  path.join(pluginStagingDir, 'index.php'),
  `<?php\nif ( ! defined( 'ABSPATH' ) ) {\n\texit;\n}\nrequire_once __DIR__ . '/ador-tutorial-portal.php';\nif ( function_exists( 'adortutorial_render_full_portal_now' ) && ! is_admin() ) {\n\tadortutorial_render_full_portal_now( 'website' );\n}\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(pluginStagingDir, 'uninstall.php'),
  `<?php\nif ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {\n\texit;\n}\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(pluginStagingDir, 'readme.txt'),
  `=== Ador Tutorial & Educational Support Portal ===\nContributors: adortutorial\nTags: education, tutoring, ethiopia, portal\nRequires at least: 5.0\nTested up to: 6.7\nStable tag: ${nextPluginVersion}\nLicense: GPLv2 or later\n\nOfficial WordPress Plugin for Ador Tutorial & Educational Support Service.\n`,
  'utf8'
);

// Copy templates into templates/ and root of plugin folder
const templatesSrc = path.join(rootDir, 'adortutorial-wordpress-plugin', 'templates', 'full-app.php');
const templatesDestDir = path.join(pluginStagingDir, 'templates');
if (fs.existsSync(templatesSrc)) {
  const tplContent = fs.readFileSync(templatesSrc, 'utf8');
  for (const tplName of ['full-app.php', 'page-portal.php', 'ador-full-canvas.php', 'clean-portal.php', 'ador-full-portal-template.php']) {
    fs.writeFileSync(path.join(templatesDestDir, tplName), tplContent, 'utf8');
  }
  for (const rootTplName of ['full-app.php', 'page-portal.php', 'ador-full-portal-template.php']) {
    fs.writeFileSync(path.join(pluginStagingDir, rootTplName), tplContent, 'utf8');
  }
}

// 3. Create clean zip archive public/ador-tutorial-portal.zip
fs.mkdirSync(publicDir, { recursive: true });
if (fs.existsSync(targetZip)) {
  fs.unlinkSync(targetZip);
}

const pyScript = `
import os, time, zipfile
from pathlib import Path

staging_dir = Path(${JSON.stringify(stagingDir)})
target_zip = Path(${JSON.stringify(targetZip)})
plugin_slug = ${JSON.stringify(pluginSlug)}

def add_dir(zf, rel_path):
    rel_path = rel_path.replace("\\\\", "/").rstrip("/") + "/"
    zinfo = zipfile.ZipInfo(rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = (0o040755 << 16) | 0x10
    zf.writestr(zinfo, b"")

def add_file(zf, full_path, rel_path):
    rel_path = rel_path.replace("\\\\", "/")
    zinfo = zipfile.ZipInfo(rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = 0o100644 << 16
    with open(full_path, "rb") as f:
        zf.writestr(zinfo, f.read(), compress_type=zipfile.ZIP_DEFLATED)

with zipfile.ZipFile(target_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    add_dir(zf, plugin_slug)
    priority = ["ador-tutorial-portal.php", "index.php", "index.html", "readme.txt", "uninstall.php"]
    added = set()
    for fname in priority:
        fpath = staging_dir / plugin_slug / fname
        if fpath.exists():
            add_file(zf, fpath, f"{plugin_slug}/{fname}")
            added.add(fpath.resolve())
    for root, dirs, files in os.walk(staging_dir / plugin_slug):
        dirs[:] = sorted([d for d in dirs if not d.startswith(".")])
        files = sorted([f for f in files if not f.startswith(".") and not f.endswith(".map")])
        rel_root = Path(root).relative_to(staging_dir / plugin_slug)
        if str(rel_root) != ".":
            add_dir(zf, f"{plugin_slug}/{rel_root.as_posix()}")
        for fname in files:
            full_p = Path(root) / fname
            if full_p.resolve() in added:
                continue
            rel_p = f"{plugin_slug}/{(rel_root / fname).as_posix()}" if str(rel_root) != "." else f"{plugin_slug}/{fname}"
            add_file(zf, full_p, rel_p)
            added.add(full_p.resolve())
`;

const zipRes = spawnSync('python3', ['-c', pyScript], {
  cwd: rootDir,
  stdio: 'inherit',
});
if (zipRes.status !== 0) {
  console.error('[package-wp] Python zip creation exited with status:', zipRes.status);
  process.exit(zipRes.status || 1);
}

if (fs.existsSync(targetZip)) {
  const stats = fs.statSync(targetZip);
  try {
    fs.copyFileSync(targetZip, compatZip2);
    if (fs.existsSync(distDir)) {
      fs.copyFileSync(targetZip, path.join(distDir, 'ador-tutorial-portal.zip'));
      fs.copyFileSync(targetZip, path.join(distDir, 'ador-tutorial-center-wp-plugin.zip'));
    }
  } catch {}
  console.log(
    `[package-wp] Successfully packaged ador-tutorial-portal (v${nextPluginVersion}) -> public/ador-tutorial-portal.zip (${(
      stats.size / 1024
    ).toFixed(1)} KB)`
  );
} else {
  console.error('[package-wp] Failed to create public/ador-tutorial-portal.zip');
  process.exit(1);
}

// Clean up staging dir
fs.rmSync(stagingDir, { recursive: true, force: true });

// 4. Rebuild adortutorial-wordpress-plugin.zip and adortutorial-full-site.zip
const wpPluginPy = path.join(rootDir, 'scripts', 'package_wordpress_plugin.py');
if (fs.existsSync(wpPluginPy)) {
  const res = spawnSync('python3', [wpPluginPy], { cwd: rootDir, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error('[package-wp] package_wordpress_plugin.py failed with status:', res.status);
    process.exit(res.status || 1);
  }
}

const fullSitePy = path.join(rootDir, 'make_full_site_zip.py');
if (fs.existsSync(fullSitePy)) {
  const res = spawnSync('python3', [fullSitePy], { cwd: rootDir, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error('[package-wp] make_full_site_zip.py failed with status:', res.status);
    process.exit(res.status || 1);
  }
}

