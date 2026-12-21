const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c2d=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
const el=()=>({textContent:'',innerHTML:'',hidden:false,style:{},classList:{toggle(){},add(){},remove(){}},dataset:{},setAttribute(){},addEventListener(){},getContext:()=>c2d});
const els=new Map();
const document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},querySelector:()=>el(),querySelectorAll:()=>[],createElement:()=>el()};
const sandbox=vm.createContext({document,window:{addEventListener(){}},performance:{now:()=>0},requestAnimationFrame(){},console,Math});
vm.runInContext(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0],sandbox);
const run=s=>vm.runInContext(s,sandbox), state=()=>run('window.getGameState()');
function steps(n=1){run('for(let i=0;i<'+n+';i++) update(1/60)')}
function setup(){run('start(); countdown=0')}
function test(n,fn){fn();console.log('PASS',n)}
test('title and six players',()=>{assert.equal(state().mode,'menu');assert.equal(state().players.length,6);run('render()')});
test('movement and center-line pickup',()=>{setup();let before=state().players[0].x;run("actionDown('ArrowRight')");steps(20);run("actionUp('ArrowRight')");assert.ok(state().players[0].x>before);run('players[0].x=306;players[0].y=201;ball.x=320;ball.y=201;ball.state="loose";ball.lock=0');steps();assert.equal(state().ball.holder,0)});
test('directional pass and receiver control',()=>{setup();run('players[0].x=180;players[0].y=150;players[1].x=180;players[1].y=200;players[2].x=180;players[2].y=260;giveBall(players[0]); actionDown("ArrowDown");actionDown("KeyX");actionUp("ArrowDown");actionUp("KeyX")');assert.equal(state().ball.state,'pass');assert.equal(state().ball.target,1);steps(50);assert.equal(state().selected,1);assert.equal(state().ball.holder,1)});
test('charge and directional attack',()=>{setup();run('giveBall(players[0]); actionDown("ArrowRight"); actionDown("Space")');steps(45);assert.ok(state().charge>.9);run('actionUp("Space"); actionUp("ArrowRight")');assert.equal(state().ball.state,'shot');assert.ok(state().ball.vx>400);});
test('timed catch changes possession',()=>{setup();run('selected=0;players[0].x=220;players[0].y=200;ball.state="shot";ball.owner=1;ball.holder=null;ball.x=245;ball.y=200;ball.vx=-400;ball.vy=0;ball.ttl=1;actionDown("KeyZ");actionUp("KeyZ")');steps(6);assert.equal(state().ball.holder,0);assert.ok(state().players[0].alive)});
test('opponent hit and elimination',()=>{setup();run('players[3].x=420;players[3].y=200;players[3].cd=1;ball.state="shot";ball.owner=0;ball.holder=null;ball.x=390;ball.y=200;ball.vx=400;ball.vy=0;ball.ttl=1');steps(7);assert.equal(state().players[3].alive,false)});
test('round and match progression; rematch',()=>{setup();run('knock(players[3]);knock(players[4]);knock(players[5])');assert.equal(state().mode,'roundend');assert.equal(state().teamScore[0],1);run('restartRound();countdown=0;knock(players[3]);knock(players[4]);knock(players[5])');assert.equal(state().mode,'matchend');assert.equal(state().teamScore[0],2);run('start()');assert.equal(state().teamScore[0],0);assert.equal(state().round,1)});
test('pause and resume',()=>{setup();run('togglePause()');assert.equal(state().mode,'paused');let t=state().remaining;steps(120);assert.equal(state().remaining,t);run('togglePause()');assert.equal(state().mode,'playing')});
test('AI possession and no invalid coordinates during simulated play',()=>{setup();let gotBall=false;for(let i=0;i<1800&&state().mode==='playing';i++){steps();let s=state();if(s.ball.state!=='loose')gotBall=true;assert.ok(s.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));assert.ok(Number.isFinite(s.ball.x)&&Number.isFinite(s.ball.y));}assert.ok(gotBall)});
console.log('All game-engine checks passed.');
