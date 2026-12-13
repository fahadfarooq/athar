import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { join, relative } from 'node:path';
import { Script, runInNewContext } from 'node:vm';

const site = 'docs/badr';
const read = p => fs.readFileSync(p, 'utf8');
const source = f => read(join(site,f));
const files = root => fs.readdirSync(root, {withFileTypes:true}).flatMap(entry => {
  const path = join(root,entry.name);
  assert.equal(entry.isSymbolicLink(), false, path);
  return entry.isDirectory() ? files(path) : [path];
});

test('the publishing folder contains only the intended static files and media', () => {
  const media = [];
  for (const path of files('docs')) {
    assert.ok(fs.statSync(path).size < 50 * 1024 ** 2, path);
    assert.doesNotMatch(path, /\.zip$|\.env|^.*\/output\/|\.git\/|Battle-of-Badr\.html|Interface-study/);
    if (/\.(m4a|mp3|mp4|aiff?|mov|ogg|wav)$/i.test(path)) media.push(relative(site,path).replaceAll('\\','/'));
    if (/\.(html|css|js)$/.test(path)) {
      const text = read(path);
      assert.doesNotMatch(text,/file:\/\/|\/Users\/|data:audio\/[^;]+;base64,/i);
      if (path.endsWith('.js')) new Script(text,{filename:path});
    }
  }
  assert.deepEqual(media.sort(),['assets/ambience.m4a','assets/film-score.m4a','assets/valley-fallback.mp4']);
  assert.ok(fs.existsSync('docs/.nojekyll'));
});

test('the film and atlas load their respective edited mixes', () => {
  assert.match(source('index.html'), /<audio\b[^>]*data-src="assets\/film-score\.m4a"/);
  assert.match(source('atlas.html'), /<audio\b[^>]*\ssrc="assets\/ambience\.m4a"/);
});

test('the film and atlas use relative URLs under the project path', () => {
  for(const file of ['index.html','atlas.html','style.css','film.css']) {
    for(const match of source(file).matchAll(/(?:src="|href="|url\(["']?)([^"')]+)/g)) {
      const value=match[1];
      if(value.startsWith('#')) continue;
      assert.doesNotMatch(value,/^(?:\/|\.\.|https?:)/);
      assert.ok(fs.existsSync(join(site,value)),file+' → '+value);
    }
  }
  for (const name of ['sand_01','sand_01-n','clay_plaster','clay_plaster-n','wooden_planks']) {
    assert.ok(fs.existsSync(join(site,'assets',name+'.jpg')));
  }
});

test('all scenes have notes, working reference keys and consistent timeline data', () => {
  const data = runInNewContext(['story.js','passages.js','score.js'].map(source).join('\n')+
    '\n;({chapters,sources,library,passages,holds,periods,sourceTimes,lengthSeconds,regions})',
    {makeRandom: seed => () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296});
  assert.equal(data.chapters.length,12);
  for(const [i,chapter] of data.chapters.entries()){
    assert.ok(data.passages.some(p => p[0]===i),chapter.title);
    assert.ok(chapter.text.length && chapter.refs.length);
    for(const key of chapter.refs) assert.ok((data.sources[key]||data.library[key])?.[2].startsWith('https://'),key);
  }
  assert.equal(data.passages.length,31);
  assert.equal(data.holds.length,data.passages.length);
  assert.equal(data.periods.length,data.passages.length);
  assert.equal(data.sourceTimes.length,data.passages.length+1);
  assert.equal(data.regions.story[1]-data.regions.story[0],data.lengthSeconds);
  assert.equal(data.lengthSeconds,380);
});
