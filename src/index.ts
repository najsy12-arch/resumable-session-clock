/** Native-ready session arithmetic. Persist snapshots on transitions; do not tick storage.
 * Wall-clock timestamps are for display/recovery, not proof of attention or trusted rankings.
 */
export type StudySession = {version:1;id:string;state:'study'|'rest'|'ended';accumulatedMs:number;startedAt:number|null;updatedAt:number;revision:number}
const validTime=(n:unknown): n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
export function startSession(id:string,now:number):StudySession {
 if(typeof id !== 'string'||!id||!validTime(now))throw new Error('Invalid study session')
 return {version:1,id,state:'study',accumulatedMs:0,startedAt:now,updatedAt:now,revision:0}
}
export function elapsedMs(s:StudySession,now:number):number {
 if(!validTime(now))throw new Error('Invalid clock')
 return s.accumulatedMs+(s.state==='study'&&s.startedAt!==null?Math.max(0,now-s.startedAt):0)
}
export function transitionSession(s:StudySession,state:StudySession['state'],now:number):StudySession {
 if(!validTime(now))throw new Error('Invalid clock')
 if(s.state==='ended'||s.state===state)return s
 // A backwards device-clock change must not create negative time or double count.
 const time=Math.max(now,s.updatedAt)
 return {...s,state,accumulatedMs:elapsedMs(s,time),startedAt:state==='study'?time:null,updatedAt:time,revision:s.revision+1}
}
export function restoreSession(raw:unknown):StudySession|null {
 try {
  const parsed:unknown=typeof raw==='string'?JSON.parse(raw):raw
  if(!parsed||typeof parsed!=='object')return null
  const s=parsed as Record<string,unknown>
  if(s.state!=='study'&&s.state!=='rest'&&s.state!=='ended')return null
  if(!s||s.version!==1||typeof s.id!=='string'||!s.id||!validTime(s.accumulatedMs)||!validTime(s.updatedAt)||!validTime(s.revision))return null
  const startedAt=s.startedAt
  if(s.state==='study'){
   if(!validTime(startedAt)||startedAt!==s.updatedAt)return null
  }else if(startedAt!==null)return null
  return {version:1,id:s.id,state:s.state,accumulatedMs:s.accumulatedMs,startedAt,updatedAt:s.updatedAt,revision:s.revision}
 }catch{return null}
}
