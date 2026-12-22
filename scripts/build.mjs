import { cp, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['scripts/generate.mjs','--check'], {stdio:'inherit'});
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const p of ['platforms','tokens','docs','playground','README.md','LICENSE','AGENTS.md','CHANGELOG.md','templates']) await cp(p,'dist/'+p,{recursive:true});

console.log('Distribution ready: dist/ (open playground/index.html from a local HTTP server).');
