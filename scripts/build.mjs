import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { design } from './generate.mjs';
import { renderTokensPage } from './tokens-page.mjs';
execFileSync(process.execPath, ['scripts/generate.mjs','--check'], {stdio:'inherit'});
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const p of ['platforms','tokens','docs','playground','README.md','LICENSE','AGENTS.md','CHANGELOG.md','templates']) await cp(p,'dist/'+p,{recursive:true});

const index = await readFile('playground/index.html','utf8');
await writeFile(
  'dist/index.html',
  index
    .replaceAll('../platforms/','./platforms/')
    .replaceAll('../tokens.html','./tokens.html')
    .replace('./playground.css','./playground/playground.css')
    .replace('./playground.js','./playground/playground.js')
);
await writeFile('dist/tokens.html', renderTokensPage(design));
await writeFile('dist/.nojekyll','');
console.log('Distribution ready: dist/ (open index.html or tokens.html from a local HTTP server).');
