const assert=require('node:assert/strict');
const S=require('../story.js');
function rng(seed=7){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function test(name,fn){fn();console.log('PASS',name)}
function begin(seed){const g=new S.StoryGame(rng(seed));g.start('콩이');return g}
const calm=g=>{let n=0;while(['scene','report'].includes(g.step.t)&&n++<200)g.next()};
// Play a whole story with one habit and return the ending.
function play(g,act,win){let n=0;while(g.step.t!=='ending'){assert.ok(n++<3000,'story never ends');const t=g.step.t;if(t==='plan')g.act(act(g));else if(t==='event')g.pick(0);else if(t==='match')win===null?g.autoMatch():g.finishMatch(win);else g.next();
 for(const k of Object.keys(S.STORY_LABELS))assert.ok(g.s[k]>=0&&g.s[k]<=(k==='coin'?999:100),k+' '+g.s[k])}return g.step.id}
test('script is complete',()=>{
 for(const n of [1,2,3,4,5])for(const k of ['pre','win','lose'])assert.ok(S.STORY_SCENES[k+n],k+n);for(const n of [2,3,4,5])assert.ok(S.STORY_SCENES['ch'+n]);
 for(const [id,sc] of Object.entries(S.STORY_SCENES))for(const [who,line] of sc.lines)assert.ok((who===''||S.STORY_CAST[who])&&line,id);
 for(const e of [...S.STORY_EVENTS,S.STORY_SKILL])for(const [title,fx,after] of e.choices){assert.ok(title&&after);for(const k of Object.keys(fx))assert.ok(k==='skill'||S.STORY_LABELS[k],e.id+' '+k)}
 assert.equal(S.STORY_MATCHES.length,5);assert.equal(S.STORY_ENDINGS.length,7)
});
test('a week is two activities and every fourth week is a match',()=>{
 const g=begin(1);calm(g);for(let w=0;w<4;w++){assert.equal(g.s.week,w);for(let i=0;i<2;i++){assert.equal(g.step.t,'plan');g.act('nap');calm(g);if(g.step.t==='event'){g.pick(0);calm(g)}}}
 assert.equal(g.s.week,4);assert.equal(g.step.t,'match');assert.equal(g.act('run'),null);assert.equal(g.s.week,4)
});
test('training raises its stat, costs energy, and overwork backfires',()=>{
 const g=begin(2);calm(g);const p=g.s.power,e=g.s.energy;g.act('wall');assert.ok(g.s.power>p&&g.s.energy<e);calm(g);if(g.step.t==='event'){g.pick(0);calm(g)}
 g.s.energy=5;const q=g.s.speed;const r=g.act('run');assert.equal(r.title,'무리했다!');assert.equal(g.s.speed,q);assert.ok(g.s.energy>5)
});
test('shop charges once and refuses what it should',()=>{
 const g=begin(3);g.s.coin=40;assert.ok(g.buy('band'));assert.equal(g.s.coin,6);assert.equal(g.s.power,25);g.s.coin=100;assert.ok(!g.buy('band'));g.s.coin=3;assert.ok(!g.buy('soup'));assert.equal(g.s.coin,3)
});
test('every ending can be reached',()=>{
 const seen=new Set();const pick=S.STORY_ACTIONS.map(a=>a.id);
 for(let i=0;i<60;i++)for(const win of [true,false]){const g=begin(i*31+5),fav=pick[i%pick.length];seen.add(play(g,g=>g.s.energy<30?'nap':fav,win))}
 for(const e of S.STORY_ENDINGS)assert.ok(seen.has(e.id),'unreachable '+e.id)
});
test('a skill is chosen before the third match and used in it',()=>{
 const g=begin(4);let asked=false,n=0;while(g.s.wins.length<3&&n++<500){const t=g.step.t;if(t==='event'){if(g.step.id==='skill')asked=true;g.pick(1)}else if(t==='plan')g.act('nap');else if(t==='match'){if(g.step.n===2)assert.ok(asked);g.finishMatch(true)}else g.next()}
 assert.equal(g.s.skill,'palm');const b=g.matchBoost();for(const k of ['power','speed','hand','grit','team'])assert.ok(b[k]>=0&&b[k]<=1)
});
test('saves survive at every step and broken saves are refused',()=>{
 const g=begin(5);let n=0;while(g.step.t!=='ending'&&n++<3000){const copy=new S.StoryGame(rng());assert.ok(copy.load(JSON.stringify(g.s)));assert.deepEqual(copy.s,g.s);const t=g.step.t;t==='plan'?g.act('run'):t==='event'?g.pick(0):t==='match'?g.autoMatch():g.next()}
 for(const bad of ['','{','null','{}','{"v":1,"name":"x"}',JSON.stringify({...g.s,power:null}),JSON.stringify({...g.s,queue:[{t:'scene',id:'nope',line:0}]}),JSON.stringify({...g.s,queue:[{t:'zzz'}]}),JSON.stringify({...g.s,queue:[{t:'event',id:'nope'}]})])assert.ok(!new S.StoryGame().load(bad),bad)
});
console.log('All story checks passed.');
