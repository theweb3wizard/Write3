import test from 'node:test';
import assert from 'node:assert/strict';
import {example,buildDraft,validSource,warningPhrases} from '../src/components/preview/release-draft.mjs';
test('both output formats preserve results, limitations and source',()=>{for(const channel of ['x','discord']) {const draft=buildDraft(example,channel);assert.ok(draft.includes(example.result));assert.ok(draft.includes(example.limit));assert.ok(draft.includes(example.source));}});
test('reject incomplete fields and unsafe link schemes',()=>{assert.throws(()=>buildDraft({...example,limit:''},'x'),/all five/);for(const source of ['javascript:alert(1)','http://example.com','https://user:pass@example.com',''])assert.equal(validSource(source),false);assert.equal(validSource('https://example.com/doc'),true);});
test('warning is case insensitive and no claims added',()=>{assert.deepEqual(warningPhrases('GUARANTEED RETURNS are not established'),['guaranteed returns']);assert.deepEqual(warningPhrases(buildDraft(example,'discord')),[]);});
