// Run from any directory. Keep the two memory-intensive encodes sequential.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const modes=['all','films','poses','test','check'];
const mode=process.argv[2]??'films';
if(!modes.includes(mode)) throw Error('Choose '+modes.join(', '));
function run(cmd,...args){
  console.log('>',cmd,...args);
  execFileSync(cmd,args,{stdio:'inherit'});
}
if(['all','poses','check'].includes(mode)){
  if(process.platform!=='darwin')throw Error('The Swift tools require macOS and ImageIO. Use films or test with the committed atlas.');
  const cache=resolve('.review/cache');
  mkdirSync(cache,{recursive:true});
  process.env.CLANG_MODULE_CACHE_PATH=cache;
  process.env.SWIFT_MODULECACHE_PATH=cache;
}
if(['all','poses'].includes(mode))run('swift','scripts/sprites.swift');
if(['all','films'].includes(mode)){
  run(process.execPath,'scripts/day-film.mjs');
  run(process.execPath,'scripts/story.mjs');
}
if(['all','test'].includes(mode)){
  const tests=readdirSync('tests').filter(name=>name.endsWith('.test.mjs')).sort();
  run(process.execPath,'--test',...tests.map(name=>'tests/'+name));
}
if(['all','check'].includes(mode)){
  run('swift','tests/day-film.swift');
  run('swift','tests/gif-check.swift');
}
