#!/usr/bin/env python3
"""
Packages the compiled Ador Tutorial Center React SPA (dist/) into a fast,
ready-to-upload WordPress Plugin (and Theme-compatible) ZIP archive at:
  - public/adortutorial-wordpress-plugin.zip
with root folder `adortutorial-wordpress-plugin/` containing:
  - adortutorial.php (main plugin file)
  - ador-tutorial-portal.php (bridge file)
  - style.css & functions.php (so uploading as a Theme also works seamlessly)
  - templates/page-portal.php & templates/full-app.php ("Ador Full-Screen Portal (No Theme Chrome)")
  - assets/index.js, assets/index.css, assets/css/ador-portal.css, assets/js/ador-portal.js
  - app/ (index.html and all compiled static assets)
"""

import os
import shutil
import time
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT_DIR / "dist"
PUBLIC_DIR = ROOT_DIR / "public"
PLUGIN_SLUG = "adortutorial-wordpress-plugin"
PLUGIN_BUILD_DIR = ROOT_DIR / "wp-plugin" / PLUGIN_SLUG
PRIMARY_WP_ZIP = PUBLIC_DIR / "adortutorial-wordpress-plugin.zip"

EXCLUDED_APP_FILES = {
    "download.html",
    ".htaccess",
    ".gitignore",
    ".DS_Store",
    "ador-tutorial-portal.php",
}


def add_dir_to_zip(zf: zipfile.ZipFile, dir_rel_path: str):
    """Add explicit directory entry with proper Unix and DOS attributes for WordPress PclZip/ZipArchive."""
    dir_rel_path = dir_rel_path.replace("\\", "/")
    if not dir_rel_path.endswith("/"):
        dir_rel_path += "/"
    zinfo = zipfile.ZipInfo(dir_rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = (0o040755 << 16) | 0x10
    zf.writestr(zinfo, b"")


def add_file_to_zip(zf: zipfile.ZipFile, file_full_path: Path, file_rel_path: str):
    """Add file with standard 0644 permissions and fresh build timestamps."""
    file_rel_path = file_rel_path.replace("\\", "/")
    zinfo = zipfile.ZipInfo(file_rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = 0o100644 << 16
    with open(file_full_path, "rb") as f:
        zf.writestr(zinfo, f.read(), compress_type=zipfile.ZIP_DEFLATED)


def create_wp_plugin_files():
    wp_plugin_root = ROOT_DIR / "wp-plugin"
    if wp_plugin_root.exists():
        shutil.rmtree(wp_plugin_root)

    PLUGIN_BUILD_DIR.mkdir(parents=True, exist_ok=True)

    root_php = ROOT_DIR / "ador-tutorial-portal.php"
    main_php_path = PLUGIN_BUILD_DIR / "adortutorial.php"
    workspace_plugin_php = ROOT_DIR / "adortutorial-wordpress-plugin" / "adortutorial.php"

    if root_php.exists():
        php_text = root_php.read_text(encoding="utf-8")
        build_stamp = str(int(time.time()))
        plugin_version = f"8.8.{build_stamp[-5:]}"

        # Rename guard constant, class name, and constants so older installations never collide
        php_text = php_text.replace("ADOR_PORTAL_LOADED", "ADORTUTORIAL_WP_V88_LOADED")
        php_text = php_text.replace("Ador_Tutorial_Portal_Plugin", "AdorTutorial_WordPress_Portal_Plugin")
        php_text = php_text.replace("ADOR_PORTAL_VERSION", "ADORTUTORIAL_WP_VERSION")
        php_text = php_text.replace("ADOR_PORTAL_DIR", "ADORTUTORIAL_WP_DIR")
        php_text = php_text.replace("ADOR_PORTAL_PATH", "ADORTUTORIAL_WP_PATH")
        php_text = php_text.replace("ADOR_PORTAL_URL", "ADORTUTORIAL_WP_URL")
        php_text = php_text.replace("Text Domain:       ador-tutorial-portal", "Text Domain:       adortutorial")

        php_text = php_text.replace("Version:           8.4.0", f"Version:           {plugin_version}", 1)
        php_text = php_text.replace("define( 'ADORTUTORIAL_WP_VERSION', '8.5.0' );", f"define( 'ADORTUTORIAL_WP_VERSION', '{plugin_version}' );", 1)

        # Strip legacy hooks from older installations in __construct before registering hooks
        php_text = php_text.replace(
            "\tpublic function __construct() {\n\t\t// Self-heal plugin cache & legacy plugin slug references",
            "\tpublic function __construct() {\n\t\tremove_all_actions( 'send_headers', 1 );\n\t\tremove_all_actions( 'init', 0 );\n\t\tremove_all_actions( 'init', 1 );\n\t\tremove_all_filters( 'template_include', 9999 );\n\n\t\t// Self-heal plugin cache & legacy plugin slug references",
            1,
        )

        # Write main plugin entry point as adortutorial.php
        main_php_path.write_text(php_text, encoding="utf-8")
        workspace_plugin_php.parent.mkdir(parents=True, exist_ok=True)
        workspace_plugin_php.write_text(php_text, encoding="utf-8")

        # Write bridge files without duplicate Plugin Name headers
        bridge_php = """<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
require_once __DIR__ . '/adortutorial.php';
"""
        for bridge_name in [
            "ador-tutorial-portal.php",
            "adortutorial-wordpress-plugin.php",
            "ador-tutorial-center.php",
            "functions.php",
        ]:
            (PLUGIN_BUILD_DIR / bridge_name).write_text(bridge_php, encoding="utf-8")

        # Make index.php work as both a plugin directory guard AND a standalone WordPress Theme index.php
        theme_and_plugin_index_php = """<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
require_once __DIR__ . '/adortutorial.php';
if ( function_exists( 'adortutorial_render_full_portal_now' ) && ! is_admin() ) {
	adortutorial_render_full_portal_now( 'website' );
}
"""
        (PLUGIN_BUILD_DIR / "index.php").write_text(theme_and_plugin_index_php, encoding="utf-8")

        # Add style.css with WordPress Theme Header so uploading the ZIP in Appearance -> Themes -> Add New also works
        theme_style_css = f"""/*
Theme Name: Ador Tutorial & Educational Support Portal
Theme URI: https://adortutorial.com
Author: Ador Tutorial Center
Author URI: https://adortutorial.com
Description: Official WordPress Theme & Plugin for Ador Tutorial & Educational Support Service (አዶር አስጠኚ እና የትምህርት ድጋፍ አገልግሎት).
Version: {plugin_version}
Requires at least: 5.0
Tested up to: 6.7
Requires PHP: 7.2
License: GPL v2 or later
Text Domain: adortutorial
*/
@import url('app/assets/index.css');
"""
        (PLUGIN_BUILD_DIR / "style.css").write_text(theme_style_css, encoding="utf-8")

    uninstall_php = """<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
"""
    (PLUGIN_BUILD_DIR / "uninstall.php").write_text(uninstall_php, encoding="utf-8")

    # 2. Create templates/page-portal.php and templates/full-app.php
    templates_dir = PLUGIN_BUILD_DIR / "templates"
    templates_dir.mkdir(parents=True, exist_ok=True)

    full_canvas_php = """<?php
/**
 * Template Name: Ador Full-Screen Portal (No Theme Chrome)
 * Description: Renders the Ador Tutorial & Educational Support Portal edge-to-edge without WordPress theme headers or footers.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
if ( function_exists( 'adortutorial_render_full_portal_now' ) ) {
	adortutorial_render_full_portal_now( 'website' );
}
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title><?php wp_title( '|', true, 'right' ); ?><?php bloginfo( 'name' ); ?></title>
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?> style="margin:0;padding:0;overflow-x:hidden;">
	<?php echo do_shortcode( '[adortutorial_portal]' ); ?>
	<?php wp_footer(); ?>
</body>
</html>
"""
    for tpl_name in [
        "page-portal.php",
        "full-app.php",
        "ador-full-canvas.php",
        "clean-portal.php",
        "ador-full-portal-template.php",
    ]:
        (templates_dir / tpl_name).write_text(full_canvas_php, encoding="utf-8")
    (PLUGIN_BUILD_DIR / "full-app.php").write_text(full_canvas_php, encoding="utf-8")
    (PLUGIN_BUILD_DIR / "page-portal.php").write_text(full_canvas_php, encoding="utf-8")
    (PLUGIN_BUILD_DIR / "ador-full-portal-template.php").write_text(full_canvas_php, encoding="utf-8")

    # 3. Write readme.txt
    readme_txt = """=== Ador Tutorial & Educational Support Portal ===
Contributors: adortutorial
Tags: education, tutoring, ethiopia, portal, lms
Requires at least: 5.0
Tested up to: 6.7
Stable tag: 8.8.0
License: GPLv2 or later

Official WordPress Plugin for Ador Tutorial & Educational Support Service (አዶር አስጠኚ እና የትምህርት ድጋፍ አገልግሎት).

== Installation ==
1. Go to WordPress Admin -> Plugins -> Add New -> Upload Plugin (or Appearance -> Themes -> Add New -> Upload Theme).
2. Upload `adortutorial-wordpress-plugin.zip` and click "Install Now".
3. Click "Activate".
4. Your homepage automatically displays the full live Ador Tutorial Center platform, or place `[adortutorial_portal]` on any page.
"""
    (PLUGIN_BUILD_DIR / "readme.txt").write_text(readme_txt, encoding="utf-8")

    # 4. Copy compiled dist/ into wp-plugin/adortutorial-wordpress-plugin/app/
    app_dir = PLUGIN_BUILD_DIR / "app"
    app_dir.mkdir(parents=True, exist_ok=True)

    for root, dirs, files in os.walk(DIST_DIR):
        rel_root = Path(root).relative_to(DIST_DIR)
        dirs[:] = [
            d
            for d in sorted(dirs)
            if not d.startswith(".")
            and d != "aistudio"
            and d != "vendor"
            and not (str(rel_root) == "educational-levels" and d == "parents")
        ]
        target_dir = app_dir if str(rel_root) == "." else (app_dir / rel_root)
        target_dir.mkdir(parents=True, exist_ok=True)

        for file in sorted(files):
            if (
                file.startswith(".")
                or file.endswith(".zip")
                or file.endswith(".map")
                or file == "ador-tutorial-portal.php"
                or file in EXCLUDED_APP_FILES
            ):
                continue
            shutil.copy2(Path(root) / file, target_dir / file)

    # 5. Create lightweight ES module & CSS bridges in adortutorial-wordpress-plugin/assets/
    assets_dir = PLUGIN_BUILD_DIR / "assets"
    assets_css_dir = assets_dir / "css"
    assets_js_dir = assets_dir / "js"
    assets_css_dir.mkdir(parents=True, exist_ok=True)
    assets_js_dir.mkdir(parents=True, exist_ok=True)

    (assets_dir / "index.css").write_text("@import url('../app/assets/index.css');\n", encoding="utf-8")
    (assets_css_dir / "ador-portal.css").write_text("@import url('../../app/assets/index.css');\n", encoding="utf-8")
    (assets_dir / "index.js").write_text("import '../app/assets/index.js';\n", encoding="utf-8")
    (assets_js_dir / "ador-portal.js").write_text("import '../../app/assets/index.js';\n", encoding="utf-8")


def zip_plugin():
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    if PRIMARY_WP_ZIP.exists():
        PRIMARY_WP_ZIP.unlink()

    with zipfile.ZipFile(PRIMARY_WP_ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        add_dir_to_zip(zf, f"{PLUGIN_SLUG}/")

        root_priority_files = [
            "adortutorial.php",
            "style.css",
            "functions.php",
            "index.php",
            "ador-tutorial-portal.php",
            "page-portal.php",
            "full-app.php",
            "ador-full-portal-template.php",
            "readme.txt",
            "adortutorial-wordpress-plugin.php",
            "ador-tutorial-center.php",
            "uninstall.php",
        ]
        added_files = set()
        for fname in root_priority_files:
            fpath = PLUGIN_BUILD_DIR / fname
            if fpath.exists():
                arc = f"{PLUGIN_SLUG}/{fname}"
                add_file_to_zip(zf, fpath, arc)
                added_files.add(fpath.resolve())

        for root, dirs, files in os.walk(PLUGIN_BUILD_DIR):
            dirs[:] = [d for d in sorted(dirs) if not d.startswith(".")]
            root_path = Path(root)
            rel_dir = root_path.relative_to(PLUGIN_BUILD_DIR)
            if str(rel_dir) != ".":
                add_dir_to_zip(zf, f"{PLUGIN_SLUG}/{rel_dir}")
            for file in sorted(files):
                if file.startswith(".") or file.endswith(".zip") or file.endswith(".map"):
                    continue
                file_path = (root_path / file).resolve()
                if file_path in added_files:
                    continue
                arcname = Path(PLUGIN_SLUG) / (root_path / file).relative_to(PLUGIN_BUILD_DIR)
                add_file_to_zip(zf, root_path / file, str(arcname))
                added_files.add(file_path)

    shutil.copy2(PRIMARY_WP_ZIP, DIST_DIR / "adortutorial-wordpress-plugin.zip")

    size_kb = PRIMARY_WP_ZIP.stat().st_size / 1024
    print(f"WordPress Plugin ZIP created at: {PRIMARY_WP_ZIP} ({size_kb:.1f} KB)")

    wp_plugin_parent = ROOT_DIR / "wp-plugin"
    if wp_plugin_parent.exists():
        shutil.rmtree(wp_plugin_parent)


if __name__ == "__main__":
    create_wp_plugin_files()
    zip_plugin()
