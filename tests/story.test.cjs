const assert=require('node:assert/strict');
const S=require('../story.js');
function rng(seed=7){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function test(name,fn){fn();console.log('PASS',name)}
function begin(seed){const g=new S.StoryGame(rng(seed));g.start('콩이');return g}
const calm=(g,choice=0)=>{let n=0;while(['scene','report','event'].includes(g.step.t)&&n++<300)g.step.t==='event'?g.pick(choice):g.next()};
const labels=Object.keys(S.STORY_LABELS),bounded=g=>{for(const k of labels)assert.ok(Number.isFinite(g.s[k])&&g.s[k]>=0&&g.s[k]<=(k==='coin'?999:100),k+' '+g.s[k])};
// Play a whole story with a habit and return the ending. "choose" picks event answers, win: true, false or null for by chance.
function play(g,act,win,choose=()=>0){let n=0;while(g.step.t!=='ending'){assert.ok(n++<4000,'story never ends');const t=g.step.t;if(t==='plan')assert.ok(g.act(act(g)));else if(t==='event')g.pick(choose(g.step.id,g));else if(t==='match')win===null?g.autoMatch():g.finishMatch(win);else g.next();bounded(g)}return g.step.id}
const rested=(id,low=30)=>g=>g.s.energy<low?'nap':id;
test('script is complete',()=>{
 for(const n of [1,2,3,4,5])for(const k of ['pre','win','lose'])assert.ok(S.STORY_SCENES[k+n],k+n);for(const n of [2,3,4,5])assert.ok(S.STORY_SCENES['ch'+n]);
 for(const [id,sc] of Object.entries(S.STORY_SCENES))for(const [who,line] of sc.lines)assert.ok((who===''||S.STORY_CAST[who])&&line,id);
 assert.equal(new Set(S.STORY_EVENTS.map(e=>e.id)).size,S.STORY_EVENTS.length);
 const ends=S.STORY_ENDINGS.map(e=>e.id),check=(id,fx)=>{for(const [k,v] of Object.entries(fx))assert.ok(S.STORY_LABELS[k]?Number.isFinite(v):k==='skill'?S.STORY_SKILLS[v]:k==='end'?ends.includes(v):k==='love'?S.STORY_DATES[v]:['flag','breakup'].includes(k),id+' '+k)};
 const outs=S.STORY_ACTIONS.filter(a=>a.out&&!a.date).map(a=>a.id);
 for(const e of [...S.STORY_EVENTS,S.STORY_SKILL]){assert.ok(!e.at||['date','ask',...outs].includes(e.at),e.id);assert.ok(!e.who||S.STORY_CAST[e.who],e.id);for(const [title,fx,after,twist] of e.choices){assert.ok(title&&after,e.id);check(e.id,fx);if(twist){assert.ok(twist.p>0&&twist.p<1&&twist.text,e.id);check(e.id,twist.fx)}}}
 for(const d of Object.keys(S.STORY_DATES)){for(const n of [1,2,3,4]){assert.ok(S.STORY_SCENES[d+n]);assert.ok(S.STORY_EVENTS.some(e=>e.id===d+n))}assert.ok(S.STORY_EVENTS.some(e=>e.id==='ask-'+d));assert.ok(ends.includes('love-'+d))}
 for(const id of outs)assert.ok(S.STORY_EVENTS.some(e=>e.at===id),'no surprise for '+id);
 for(const a of S.STORY_ACTIONS)assert.ok(a.texts.length>=3,a.id);assert.equal(S.STORY_ACTIONS.filter(a=>a.out).length,9);assert.equal(S.STORY_MATCHES.length,5);assert.equal(S.STORY_ENDINGS.length,18)
});
test('a week is two activities and every fourth week is a match',()=>{
 const g=begin(1);calm(g);for(let w=0;w<4;w++){assert.equal(g.s.week,w);for(let i=0;i<2;i++){assert.equal(g.step.t,'plan');g.act('nap');calm(g)}}
 assert.equal(g.s.week,4);assert.equal(g.step.t,'match');assert.equal(g.act('run'),null);assert.equal(g.s.week,4)
});
test('training raises its stat, costs energy, and overwork backfires',()=>{
 const g=begin(2);calm(g);const p=g.s.power,e=g.s.energy;g.act('wall');assert.ok(g.s.power>p&&g.s.energy<e);calm(g);
 g.s.energy=5;const q=g.s.speed;const r=g.act('run');assert.equal(r.title,'기절했다!');assert.equal(g.s.speed,q);assert.ok(g.s.energy>5);assert.equal(g.s.faints,1)
});
test('shop charges once and refuses what it should',()=>{
 const g=begin(3);g.s.coin=40;assert.ok(g.buy('band'));assert.equal(g.s.coin,6);assert.equal(g.s.power,25);g.s.coin=100;assert.ok(!g.buy('band'));g.s.coin=3;assert.ok(!g.buy('soup'));assert.equal(g.s.coin,3)
});
test('names are typed freely but kept short and clean',()=>{
 assert.equal(S.cleanStoryName('  치즈   대왕 '),'치즈 대왕');assert.equal([...S.cleanStoryName('가나다라마바사아자차카')].length,8);assert.equal([...S.cleanStoryName('😺😺😺😺😺😺😺😺😺😺')].length,8);assert.equal(S.cleanStoryName('\n\t{} '),'');
 const g=new S.StoryGame(rng());g.start('   ');assert.ok(g.s.name);g.start('우리집 뚱냥이');assert.equal(g.s.name,'우리집 뚱냥이');g.rename('');assert.equal(g.s.name,'우리집 뚱냥이');g.rename('Mr. Cat');assert.equal(g.s.name,'Mr. Cat');assert.ok(new S.StoryGame().load(JSON.stringify(g.s)))
});
test('dates unfold in four parts, lead to a confession, and cheating is found out',()=>{
 const g=begin(8);calm(g);assert.equal(g.act('rao'),null,'the rival comes later');
 for(let n=1;n<=4;n++){g.s.energy=90;g.act('dal');const ids=g.s.queue.filter(q=>q.t==='scene'||q.t==='event').map(q=>q.id);assert.ok(ids.includes('dal'+n));calm(g);if(g.step.t==='match'){g.finishMatch(true);calm(g)}}
 g.s.dal=60;g.s.energy=90;if(!g.s.love&&!g.s.seen.includes('ask-dal')){g.act('dal');calm(g)}assert.equal(g.s.love,'dal');
 if(g.step.t==='match'){g.finishMatch(true);calm(g)}g.s.energy=90;const before=g.s.dal;g.act('kka');assert.ok(g.s.queue.some(q=>q.id==='triangle'));calm(g);assert.equal(g.s.love,'');assert.ok(g.s.dal<before)
});
test('surprises can teach skills, and learned skills can be swapped',()=>{
 const g=begin(9);calm(g);g.s.queue=[{t:'event',id:'gu2'}];g.pick(0);assert.equal(g.step.skill,'pierce');assert.deepEqual(g.s.skills,['power','pierce']);assert.equal(g.s.skill,'pierce');g.nextSkill();assert.equal(g.s.skill,'power');
 const twist=S.STORY_EVENTS.find(e=>e.id==='tori1');let normal=0,odd=0;for(let i=0;i<200;i++){const h=begin(i*7919+3);h.s.queue=[{t:'event',id:'tori1'}];h.pick(0);h.step.text===twist.choices[0][3].text?odd++:normal++}assert.ok(odd>30&&normal>80,odd+' '+normal);
 let taught=new Set();for(let i=0;i<150;i++){const h=begin(i*101+1);play(h,k=>k.s.energy<30?'nap':['wall','walk','play','fans','gu','pals'][k.s.week%6],true,(id,k)=>i%2);h.s.skills.forEach(k=>taught.add(k))}assert.equal(taught.size,Object.keys(S.STORY_SKILLS).length,[...taught].join())
});
test('sequels follow their first half',()=>{
 const g=begin(10);calm(g);g.s.queue=[];g.s.flags.ufo1=1;g.surprise('walk');assert.equal(g.step.id,'ufo2');const h=begin(11);h.s.queue=[];for(let i=0;i<30;i++){h.s.seen=[];h.surprise('walk')}assert.ok(!h.s.queue.some(q=>['ufo2','ufo3','pigeon2'].includes(q.id)))
});
test('every ending can be reached by playing',()=>{
 const seen={},add=(want,make,n=40)=>{for(let i=0;i<n&&!seen[want];i++){const id=make(i*97+13);seen[id]=1}assert.ok(seen[want],'unreachable '+want)};
 const quiet=(id,g)=>id.startsWith('ask-')?1:0,avoid=(id,g)=>['pigeon2','ufo3','movie2'].includes(id)||id.startsWith('ask-')?1:0;
 for(const d of ['dal','kka','rao'])add('love-'+d,s=>play(begin(s),g=>g.s.energy<30?'nap':g.locked({id:d})?'run':d,true));
 add('solo',s=>play(begin(s),g=>g.s.energy<30?'nap':g.s.week%2?'dal':'kka',true,quiet));
 add('space',s=>play(begin(s),rested('walk'),false));add('pigeon',s=>play(begin(s),rested('walk'),true,id=>id==='ufo3'?1:0));add('movie',s=>play(begin(s),rested('sns'),false));
 add('blanket',s=>play(begin(s),()=>'wall',true,avoid));add('champion',s=>play(begin(s),()=>'nap',true,avoid));add('legend',s=>play(begin(s),rested('show'),true,avoid));
 add('mayor',s=>play(begin(s),g=>g.s.energy<30?'nap':g.s.week%2?'fans':'play',true,avoid));add('friends',s=>play(begin(s),rested('play'),false,avoid));
 add('idol',s=>play(begin(s),rested('fans'),false,avoid));add('star',s=>play(begin(s),g=>g.s.energy<30||g.s.week>7?'nap':'show',false,avoid));
 add('oden',s=>play(begin(s),rested('fish'),false,avoid));add('shop',s=>play(begin(s),rested('post'),false,avoid));add('coach',s=>play(begin(s),rested('catch'),false,avoid));add('nap',s=>play(begin(s),()=>'nap',false,avoid));
 for(const e of S.STORY_ENDINGS)assert.ok(seen[e.id],'unreachable '+e.id)
});
test('saves survive at every step, old saves upgrade, and broken saves are refused',()=>{
 const g=begin(5);let n=0;while(g.step.t!=='ending'&&n++<3000){const copy=new S.StoryGame(rng());assert.ok(copy.load(JSON.stringify(g.s)));assert.deepEqual(copy.s,g.s);const t=g.step.t;t==='plan'?g.act(['run','walk','dal','fans'][n%4]):t==='event'?g.pick(0):t==='match'?g.autoMatch():g.next()}
 const old={v:1,name:'콩이',week:9,slot:0,power:46,speed:38,hand:52,grit:41,energy:62,mood:74,coin:38,fame:27,bond:44,skill:'wave',items:['band'],seen:['pigeon','box'],wins:[true,true],queue:[{t:'event',id:'pigeon'},{t:'scene',id:'ch3',line:99}]};
 const up=new S.StoryGame(rng());assert.ok(up.load(JSON.stringify(old)));assert.deepEqual(up.s.skills,['power','wave']);assert.equal(up.step.t,'scene');assert.equal(play(up,rested('dal'),true).length>0,true);
 for(const bad of ['','{','null','{}','{"v":1,"name":"x"}',JSON.stringify({...old,name:''}),JSON.stringify({...old,name:'아주아주아주긴이름입니다'}),JSON.stringify({...old,power:null}),JSON.stringify({...old,skill:'nope'}),JSON.stringify({...old,love:'nobody'}),JSON.stringify({...old,did:[]}),JSON.stringify({...old,queue:[{t:'scene',id:'nope',line:0}]}),JSON.stringify({...old,queue:[{t:'zzz'}]}),JSON.stringify({...old,queue:[{t:'report'}]})])assert.ok(!new S.StoryGame().load(bad),bad)
});
console.log('All story checks passed.');
