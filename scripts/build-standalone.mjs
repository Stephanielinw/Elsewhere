import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {ensureBrandAssets} from './ensure-brand-assets.mjs';

const root = process.cwd();
ensureBrandAssets(root);
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
const themeBoot = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script id="theme-boot">[\s\S]*?<\/script>/)?.[0];
if (!themeBoot) throw new Error('Missing first-paint theme bootstrap');

const result = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.tsx')],
  bundle: true,
  write: false,
  format: 'iife',
  target: ['es2020'],
  loader: { '.css': 'empty', '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl' },
  minify: false,
  plugins: [{
    name: 'local-worker-source',
    setup(build) {
      build.onResolve({filter: /\?raw$/}, args => ({path: path.resolve(args.resolveDir, args.path), namespace: 'raw-source'}));
      build.onLoad({filter: /\?raw$/, namespace: 'raw-source'}, args => {
        const source = fs.readFileSync(args.path.slice(0, -4), 'utf8');
        return {contents: `export default ${JSON.stringify(source)};`, loader: 'js'};
      });
    },
  }],
});

const jsCode = result.outputFiles[0].text.replaceAll('// raw-source:' + root + path.sep, '// raw-source:');

const touchIconB64 = fs.readFileSync(path.join(root, 'public/apple-touch-icon.png')).toString('base64');
const touchIconHref = `data:image/png;base64,${touchIconB64}`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#edf6ff">
<meta name="color-scheme" content="light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Elsewhere">
<link rel="apple-touch-icon" sizes="180x180" href="${touchIconHref}">
<link rel="icon" type="image/png" sizes="180x180" href="${touchIconHref}">
<title>Elsewhere · 一角色一手机 (Phase 1 Standalone)</title>
<style>
${css}
</style>
${themeBoot}
</head>
<body>
<div id="app"></div>
<script>
${jsCode}
</script>
</body>
</html>
`;

fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/Elsewhere_Phase1_Standalone.html'), html, 'utf8');
console.log('Standalone HTML generated:', path.join(root, 'public/Elsewhere_Phase1_Standalone.html'), 'bytes:', Buffer.byteLength(html));
