# Resumable Session Clock

A no-runtime-dependency TypeScript timer for focus sessions. It computes elapsed study time from timestamps, so the host does not need a background loop or a storage write every second.

```js
import { startSession, transitionSession, restoreSession, elapsedMs } from './dist/index.js';

const start = 1000000;
const active = startSession('demo', start);
const resting = transitionSession(active, 'rest', start + 25 * 60000);
const saved = JSON.stringify(resting);
const restored = restoreSession(saved);
console.assert(elapsedMs(restored, start + 35 * 60000) === 25 * 60000);
```

- Pass milliseconds as nonnegative safe integers using a consistent timestamp source.
- Persist snapshots on transitions; this library does not manage storage.
- A backward clock jump cannot make elapsed time go negative, and transitions never precede the last update. A changed wall clock can still affect elapsed-time estimates. Do not use it as proof of attention or a trusted timestamp.
- The three states are `study`, `rest`, and `ended`. Duplicate transitions are idempotent; an ended session cannot resume.

Node 22+: `npm install && npm test`.

한국어: 앱이 잠시 중단되어도 타이머가 매초 실행될 필요 없이, 저장한 시점과 상태로 공부 시간을 복원해요.

Published source preview. No reuse license has been selected.
