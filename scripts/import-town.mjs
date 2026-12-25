// Refresh the release snapshot from the only authoring tree. No network, no deployment.
import { readdir, readFile, writeFile, mkdir, unlink, lstat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = resolve(process.argv[2] || join(root,'../app/projects/website'));
const directories = ['town', 'functions/api/jury'];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const lock = join(root,'town-snapshot.json');
async function snapshot(folder) {
  const output = {};
  async function visit(path) {
    for (const entry of (await readdir(join(folder,path),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
      if (entry.name === '.DS_Store') continue;
      const file = join(path,entry.name);
      if (entry.isDirectory()) await visit(file);
      else {
        assert.ok(entry.isFile() && !entry.name.startsWith('.') &&
          /\.(?:html|js|mjs|css|sql|txt|woff2|png|webp|svg)$/.test(file), 'Unexpected file: '+file);
        output[file] = digest(await readFile(join(folder,file)));
      }
    }
  }
  for (const dir of directories) {
    const stat = await lstat(join(folder,dir)).catch(error => {if(error.code!=='ENOENT') throw error});
    if (stat) {
      assert.ok(stat.isDirectory());
      await visit(dir);
    }
  }
  return output;
}
const previous = JSON.parse(await readFile(lock,'utf8').catch(error=>{
  if (error.code !== 'ENOENT') throw error;
  return '{}';
}));
assert.deepEqual(await snapshot(root),previous,'Snapshot was edited locally. Keep changes in the official source tree.');
if (process.argv[2] === '--check') {
  assert.ok(previous['town/public/index.html'] && previous['functions/api/jury/index.js']);
} else {
  const next = await snapshot(source);
  for(const file of ['town/public/index.html','town/check.mjs','town/jury-schema.sql','functions/api/jury/index.js','functions/api/jury/[key].js']) {
    assert.ok(next[file], 'Missing town source: '+file);
  }
  for (const [file,hash] of Object.entries(next)) {
    if(previous[file] === hash) continue;
    const bytes = await readFile(join(source,file));
    assert.equal(digest(bytes),hash);
    await mkdir(dirname(join(root,file)), {recursive:true});
    await writeFile(join(root,file),bytes);
  }
  // Only old generated files whose hashes were checked above are removed.
  for(const file of Object.keys(previous)) if(!next[file]) await unlink(join(root,file));
  assert.deepEqual(await snapshot(root), next);
  await writeFile(lock, JSON.stringify(next,null,2)+'\n');
  console.log('Synced '+Object.keys(next).length+' files from '+source);
}
