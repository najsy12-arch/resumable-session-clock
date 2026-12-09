import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startSession, elapsedMs, transitionSession, restoreSession } from '../dist/index.js';
const start=1_000_000, minute=60_000;
const active=()=>startSession('synthetic-demo', start);
test('reads elapsed time without ticks while suspended',()=>assert.equal(elapsedMs(active(),start+25*minute),25*minute));
test('pause and resume count active time only',()=>{
 const pause=transitionSession(active(),'rest',start+25*minute);
 assert.equal(elapsedMs(pause,start+35*minute),25*minute);
 const resume=transitionSession(pause,'study',start+35*minute);
 assert.equal(elapsedMs(resume,start+40*minute),30*minute);
 assert.deepEqual(restoreSession(JSON.stringify(resume)),resume);
});
test('duplicate state changes are idempotent',()=>{
 const pause=transitionSession(active(),'rest',start+25*minute);
 assert.equal(transitionSession(pause,'rest',start+26*minute),pause);
 const resume=transitionSession(pause,'study',start+35*minute);
 assert.equal(transitionSession(resume,'study',start+37*minute),resume);
});
test('ended is terminal and time freezes',()=>{
 const end=transitionSession(active(),'ended',start+40*minute);
 assert.equal(elapsedMs(end,start+90*minute),40*minute);
 assert.equal(transitionSession(end,'study',start+99*minute),end);
});
test('ignores backwards clock movement for elapsed time and transitions',()=>{
 const s=active(), pause=transitionSession(s,'rest',start+25*minute);
 assert.equal(elapsedMs(s,start-1000),0);
 assert.equal(transitionSession(pause,'study',start-1000).updatedAt,pause.updatedAt);
});
test('rejects invalid snapshots and strips unknown fields',()=>{
 const s=active(), pause=transitionSession(s,'rest',start+25*minute);
 for(const invalid of ['{',null,{}, {...s,version:2},{...s,accumulatedMs:-1},{...s,startedAt:NaN},{...pause,startedAt:12},{...s,revision:Infinity}])assert.equal(restoreSession(invalid),null);
 assert.deepEqual(restoreSession({...s, unknown:'ignore'}),s);
});
test('rejects invalid identifiers and clock values',()=>{
 assert.throws(()=>startSession('',start));
 assert.throws(()=>startSession('demo',-1));
 assert.throws(()=>elapsedMs(active(),Infinity));
 assert.throws(()=>transitionSession(active(),'rest',NaN));
});
