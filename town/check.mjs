import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {townPaths} from './paths.mjs';

export async function checkTown(dist, host) {
  const local = 'https://' + host;
  const studio = 'https://wongkoo.group';
  const root = new URL('town/', dist);
  const get = file => readFile(new URL(file, root), 'utf8');
  const routes = JSON.parse(await readFile(new URL('_routes.json',dist), 'utf8'));
  assert.deepEqual(routes, {version:1,include:['/api/jury','/api/jury/*'],exclude:[]});
  const code = await get('assets/links.js');
  const files = await readdir(root, {recursive:true});
  assert.deepEqual(files.filter(f=>f.endsWith('.html')).sort(),townPaths.map(path=>path.slice(6)+'index.html').sort());
  assert.match(await readFile(new URL('index.html',dist),'utf8'), /href="\/town\/"/);
  for (const path of townPaths) {
    const page = await get(path.slice(6)+'index.html');
    assert.ok(page.includes('rel="canonical" href="https://petterdays.app'+path+'"'));
    assert.ok(page.includes('name="description"') && page.includes('<title>'));
    assert.ok(page.includes('property="og:title"') && page.includes('property="og:image" content="https://petterdays.app/town/assets/editorial/'));
    assert.ok(page.includes('name="twitter:card" content="summary_large_image"'));
    assert.ok(page.includes('rel="icon" href="/town/assets/favicon.png"'));
    assert.match(page, /<meta name="referrer" content="no-referrer">/);
    assert.match(page, /content="script-src 'self'; connect-src 'self'"/);
    const ldBlocks = [...page.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)];
    assert.equal(ldBlocks.length, 1, path+' needs structured data');
    const ld = JSON.parse(ldBlocks[0][1]);
    assert.equal(ld['@context'], 'https://schema.org');
    const executable = page.replace(/<script type="application\/ld\+json">[^<]*<\/script>/g, '');
    assert.doesNotMatch(executable, /<script\b(?![^>]+\bsrc=)|\son\w+=|<base\b|javascript:/i);
    assert.equal([...page.matchAll(/<h1\b/gi)].length, 1, path+' must have exactly one h1');
    const scripts = [...page.matchAll(/<script[^>]* src="([^"]+)"/g)].map(m=>m[1]);
    assert.ok(scripts.every(src=>src.startsWith('/town/') || src.startsWith('./')));
    assert.ok(scripts.indexOf('/town/assets/links.js') >= 0 && scripts.indexOf('/town/assets/base.js') > scripts.indexOf('/town/assets/links.js'));
    if (path !== '/town/') {
      assert.ok(scripts.includes('/town/assets/qr.js') && scripts.includes('/town/assets/poster.js'));
    }
    for (const [,href] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href, local+path);
      if(target.origin !== local || !target.pathname.startsWith('/town/')) continue;
      const file = target.pathname.slice(6) + (target.pathname.endsWith('/')?'index.html':'');
      assert.ok(files.includes(file), path+' missing '+file);
    }
  }
  // These illustrations load from JavaScript when a case or receipt opens.
  const cases = [...(await get('court/court.js')).matchAll(/['"]\/town\/assets\/editorial\/([\w-]+)\.webp['"]/g)].map(m=>m[1]);
  assert.deepEqual(cases,['court','parkour','pillow','slipper','night','box']);
  assert.ok((await get('food/food.js')).includes('/town/assets/editorial/food.webp'));
  for (const name of cases) {
    assert.ok(files.includes('assets/editorial/'+name+'.webp'), 'Missing court illustration '+name);
  }
  function load(origin, lang='zh-CN', userAgent='', via='join') {
    const context = {window:{}, URL, location:new URL(origin+'/town/?via='+via), document:{documentElement:{lang}},navigator:{userAgent}};
    runInNewContext(code, context);
    return context.window.pdTown;
  }
  const {shareURL,downloadURL} = load(local);
  const samples = ['','age/','tailor/','join/#job-01','join/#relay-2105','coats/#blue-white',
    'court/#a8db7efacc170246','spot/#v1-3218747856-321','food/#18900-2500-1-1-500-6900-1000-1-1-0-500'];
  for(const suffix of samples) {
    const [page,hash] = suffix.split('#');
    const route = '/town/'+page;
    for(const from of ['share','qr']){
      assert.equal(shareURL(local+route+'?unrelated=name'+(hash?'#'+hash:''),from).href,
        studio+route+'?from='+from+(hash?'#'+hash:''));
    }
  }
  assert.throws(()=>shareURL('https://unrelated.example/town/age/', 'qr'));
  assert.throws(()=>shareURL('/town/../support/', 'share'));
  assert.equal(shareURL('/town/tailor/?age=2#private','qr').hash,'');
  assert.equal(load('http://localhost:4173').shareURL('/town/age/','qr').origin,'http://localhost:4173');
  assert.equal(load(local,'en').shareURL('/town/age/','share').origin,local);
  const store = 'https://apps.apple.com/app/apple-store/id6802897091?pt=117877977&ct=web_town&mt=8';
  assert.equal(new URL(downloadURL(store)).searchParams.get('ct'), local===studio?'wk_join':'web_join');
  assert.equal(load(local,'zh-CN','MicroMessenger').downloadURL(store),studio+'/wx/?via=join');
  assert.equal(load(local,'zh-CN','MicroMessenger','untrusted').downloadURL(store),studio+'/wx/?via=town');
  console.log('Checked '+townPaths.length+' Pet Town routes and sharing on '+host);
}
