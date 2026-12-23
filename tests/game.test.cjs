const assert=require('node:assert/strict');
const {DodgeGame,TEAM,LEAGUE,CLUB,LOOKS,lookCoat,ROLES,FIELD,BOUNDS,project}=require('../game.js');
function rng(seed=23){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
let g;
function setup(team=0,rival=1,level='normal'){g=new DodgeGame({random:rng(),level});g.start(team,rival,level);g.countdown=0;return g}
function steps(seconds){for(let i=0;i<Math.round(seconds*120);i++)g.update(1/120)}
function test(name,fn){fn();console.log('PASS',name)}
function hold(id){let p=g.byId(id);g.choose(id);g.pick(p);return p}
function pos(p,x,y){p.x=x;p.y=y;p.px=x;p.py=y;p.vx=p.vy=0}
test('six unique cat teams and eight unique role skills',()=>{assert.equal(LEAGUE,6);assert.equal(TEAM.length,7);assert.equal(new Set(TEAM.map(x=>x.breed)).size,7);assert.equal(ROLES.length,8);assert.equal(new Set(ROLES.map(x=>x.kind)).size,8)});
test('joined center line and three opposing perimeter lanes only',()=>{setup();assert.equal(FIELD[0].r,FIELD[1].l);assert.equal(g.players.length,16);for(let s=0;s<2;s++){assert.equal(g.live(s).length,5);let out=g.players.filter(p=>p.side===s&&p.outer),o=FIELD[1-s];assert.equal(out.length,3);assert.ok(out.find(p=>p.role===5).y<o.t);assert.ok(s===0?out.find(p=>p.role===6).x>o.r:out.find(p=>p.role===6).x<o.l);assert.ok(out.find(p=>p.role===7).y>o.b);assert.ok(!out.some(p=>p.bounds.axis==='y'&&Math.abs(p.x-400)<50))}});
test('team selection and distinct rival',()=>{g=new DodgeGame({random:rng()});for(let t=0;t<TEAM.length;t++)for(let i=0;i<9;i++){g.start(t);assert.equal(g.team,t);assert.notEqual(g.rival,t);assert.ok(g.rival<LEAGUE)}});
test('movement acceleration and deceleration',()=>{setup();g.ball.lock=999;let p=g.active,x=p.x;g.press('ArrowRight');steps(.0167);assert.ok(p.vx>0&&p.vx<116);steps(.25);assert.ok(p.x>x+10);g.releaseKey('ArrowRight');let vx=p.vx;steps(.05);assert.ok(p.vx<vx&&p.vx>0);steps(.5);assert.ok(Math.abs(p.vx)<1.5)});
test('ball carrier moves while charging then throws in direction',()=>{setup();let p=hold(0);pos(p,200,220);let x=p.x;g.press('ArrowRight');g.press('Space');steps(.6);assert.ok(p.x>x+35);assert.ok(g.charge>.85);g.releaseKey('Space');assert.equal(g.ball.state,'shot');assert.ok(g.ball.vx>480);assert.equal(g.ball.holder,null);g.releaseKey('ArrowRight')});
test('directional pass to exterior ally and control transfer',()=>{setup();let p=hold(1),q=g.byId(5);pos(p,320,125);pos(q,450,83);g.aim(q.x,q.y);assert.ok(g.pass(p));assert.equal(g.ball.target,q.id);steps(.6);assert.equal(g.ball.holder,q.id);assert.equal(g.selected,q.id);assert.equal(g.stats.passes,1)});
test('exterior role cannot leave its lane, can hold and attack',()=>{setup();let p=hold(5);let x=p.x;g.press('ArrowRight');g.press('ArrowDown');steps(.4);assert.ok(p.x>x);assert.equal(p.y,p.bounds.t);g.releaseKey('ArrowRight');g.releaseKey('ArrowDown');g.press('Space');steps(.2);g.releaseKey('Space');assert.equal(g.ball.state,'shot')});
test('outer players not eliminated and do not count toward round victory',()=>{setup();let s=g.byId(105);g.out(s);assert.ok(s.alive);for(const p of g.live(1))g.out(p);assert.equal(g.mode,'roundend');assert.equal(g.score[0],1);assert.equal(g.players.filter(p=>p.side===1&&p.outer&&p.alive).length,3)});
test('catch window changes possession and counts',()=>{setup();let p=g.byId(0);g.choose(p.id);pos(p,210,220);g.ball.state='shot';g.ball.owner=1;g.ball.holder=null;g.ball.x=245;g.ball.y=220;g.ball.vx=-430;g.ball.vy=0;g.ball.ttl=1;g.ball.kickoff=false;g.press('Space');g.releaseKey('Space');steps(.12);assert.equal(g.ball.holder,0);assert.equal(g.stats.catches,1);assert.ok(p.alive)});
test('hit eliminates an infield cat',()=>{setup();let p=g.byId(100);pos(p,520,220);p.cooldown=2;g.ball.state='shot';g.ball.owner=0;g.ball.holder=null;g.ball.x=495;g.ball.y=220;g.ball.vx=440;g.ball.vy=0;g.ball.ttl=1;steps(.09);assert.ok(!p.alive);assert.equal(g.stats.hits,1)});
test('skill gauge charges passively and full attack triggers team and role effect',()=>{setup();let p=hold(1);p.gauge=99;steps(.8);assert.equal(p.gauge,100);g.attack(p,1);assert.equal(g.ball.skill,true);assert.equal(g.ball.kind,'power');assert.equal(g.ball.element,'불꽃');assert.ok(Math.hypot(g.ball.vx,g.ball.vy)>660);assert.ok(p.gauge<1);assert.equal(g.stats.skills,1)});
test('eight individual skills apply mechanics correctly',()=>{for(let role=0;role<8;role++){setup(3,1);let p=hold(role),ally=g.players.find(q=>q.side===0&&q.id!==p.id);p.gauge=100;ally.gauge=10;g.attack(p,.5);assert.equal(g.ball.kind,ROLES[role].kind);assert.equal(g.ball.element,'바람');assert.ok(ally.gauge>=19);if(role===0||role===7)assert.ok(ally.gauge>=38);if(role===1)assert.ok(Math.hypot(g.ball.vx,g.ball.vy)>500);if(role===2)assert.equal(p.boost,5);if(role===3)assert.equal(p.shield,6);if(role===4)assert.equal(g.ball.radius,14);if(role===5)assert.equal(g.ball.radius,21);if(role===6){assert.equal(g.ball.pierce,1);assert.equal(g.ball.bounce,1)}}});
test('shield survives a direct hit and is consumed',()=>{setup();let p=g.byId(0);g.choose(0);pos(p,200,220);p.shield=5;g.ball.state='shot';g.ball.owner=1;g.ball.x=229;g.ball.y=220;g.ball.vx=-500;g.ball.vy=0;g.ball.ttl=1;steps(.1);assert.ok(p.alive);assert.equal(p.shield,0);assert.equal(g.ball.state,'loose')});
test('frost skill slows nearby opposing cats',()=>{setup(1,0);let p=hold(1);p.gauge=100;pos(p,365,220);p.dir=0;let a=g.byId(100),b=g.byId(101);pos(a,440,220);pos(b,460,254);a.cooldown=b.cooldown=4;g.attack(p,1);steps(.15);assert.ok(!a.alive||!b.alive);assert.ok(g.players.some(q=>q.side===1&&q.alive&&q.slow>0))});
test('automatic possession selection and round/match progression',()=>{setup();g.pick(g.byId(5));assert.equal(g.selected,5);g.switchPlayer();g.choose(0);assert.equal(g.selected,5);for(const p of g.live(1))g.out(p);assert.equal(g.mode,'roundend');g.nextRound();assert.equal(g.round,2);assert.equal(g.live(1).length,5);g.countdown=0;for(const p of g.live(1))g.out(p);assert.equal(g.mode,'matchend');assert.equal(g.score[0],2);g.start(2,3);assert.equal(g.round,1);assert.equal(g.score[0],0)});
test('pause freezes timer and clears charging',()=>{setup();hold(0);g.press('Space');g.pause();let t=g.remaining;steps(1);assert.equal(g.remaining,t);assert.equal(g.mode,'paused');assert.equal(g.charging,false);g.pause();assert.equal(g.mode,'playing')});
test('AI kickoff and long simulation: no stuck kickoff or invalid positions across difficulty',()=>{for(const level of ['easy','normal','hard']){setup(0,2,level);let possession=false;for(let i=0;i<120*75&&g.mode==='playing';i++){g.update(1/120);if(g.ball.state!=='loose')possession=true;for(const p of g.players){assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));assert.ok(p.x>=p.bounds.l-1e-6&&p.x<=p.bounds.r+1e-6);assert.ok(p.y>=p.bounds.t-1e-6&&p.y<=p.bounds.b+1e-6)}assert.ok(Number.isFinite(g.ball.x)&&Number.isFinite(g.ball.y))}assert.ok(possession,level+' failed to acquire ball')}});
test('compact format has exactly five cats per team',()=>{g=new DodgeGame({random:rng(),infieldCount:2});g.start(2,3);assert.equal(g.live(0).length,2);assert.equal(g.live(1).length,2);assert.equal(g.players.length,10);assert.equal(g.players.filter(p=>p.side===0&&p.outer).length,3)});
test('ricochet shot reflects once',()=>{setup(0,2);let p=hold(6);p.gauge=100;g.launch(p,1,0,.8,null);let count=g.ball.bounce;assert.equal(count,1);steps(1.1);assert.ok(g.ball.bounce===0||g.ball.state==='loose')});
test('piercing shot can hit two enemies before becoming loose',()=>{setup(0,2);let p=hold(6);p.gauge=100;pos(p,760,220);let a=g.byId(100),b=g.byId(101);pos(a,664,220);pos(b,600,220);a.cooldown=b.cooldown=5;g.launch(p,-1,0,1,null);steps(.3);assert.ok(!a.alive&&!b.alive);assert.equal(g.stats.hits,2)});
test('stalled ball returns safely when only one inactive infield cat remains',()=>{setup(0,2);let p=g.byId(0);g.choose(0);for(let q of g.live(0))if(q!==p){q.alive=false};pos(p,215,210);g.drop(260,240);g.ball.looseTime=5.1;steps(3);assert.equal(g.ball.holder,p.id)});
test('ordinary loose-ball pickup auto-selects the receiving teammate',()=>{setup();const recipient=g.byId(5);g.drop(recipient.x,recipient.y,0);steps(.025);assert.equal(g.ball.holder,5);assert.equal(g.selected,5);g.press('KeyC');assert.equal(g.selected,5);g.releaseKey('KeyC');g.attack(recipient,.2);g.switchPlayer();assert.notEqual(g.selected,5)});
test('opponent pickup never changes selected friendly cat',()=>{setup();let old=g.selected;g.pick(g.byId(106));assert.equal(g.selected,old);assert.equal(g.ball.owner,1)});
test('all five interactive tutorial tasks lead to completion, no match clock loss',()=>{g=new DodgeGame({random:rng()});g.beginTraining(0,1);assert.equal(g.training.step,0);g.press('ArrowRight');steps(.4);g.releaseKey('ArrowRight');assert.equal(g.training.step,1);g.press('ArrowRight');steps(.6);g.releaseKey('ArrowRight');assert.equal(g.training.step,2);g.press('KeyX');g.releaseKey('KeyX');steps(.6);assert.equal(g.training.step,3);assert.equal(g.active.gauge,100);g.press('KeyC');g.releaseKey('KeyC');steps(1);assert.equal(g.training.step,4);assert.equal(g.ball.state,'shot');let t=0;while(g.ball.x-g.active.x>30&&t++<300)steps(1/120);g.press('Space');g.releaseKey('Space');steps(.3);assert.equal(g.mode,'trainingend');assert.equal(g.training.step,5);assert.equal(g.remaining,90);g.start(0,1);assert.equal(g.training,null);assert.equal(g.countdown,2.6)});
test('only the controlled cat stays still while holding, in both formats',()=>{
  for(const infieldCount of [2,5]){
    g=new DodgeGame({random:rng(),infieldCount});
    g.start(0,1);g.countdown=0;
    const carrier=hold(0);
    for(let i=0;i<14;i++){
      const before=g.players.map(p=>[p.x,p.y]);
      steps(.5);
      g.players.forEach((p,j)=>{
        const [x,y]=before[j],move=Math.hypot(p.x-x,p.y-y);
        if(p===carrier)assert.equal(move,0);
        else assert.ok(move>.01,'stationary AI '+p.id);
        assert.deepEqual(project(p,p.x,p.y),{x:p.x,y:p.y});
      });
    }
  }
});
test('outside loose balls exclude infield pickup, pursuit and rescue',()=>{
  for(const [x,y] of [[200,99],[200,349],[54,220],[746,220]]){
    setup();const p=g.byId(x>400?100:0),q=project(p,x,y);
    pos(p,q.x,q.y);g.drop(x,y,0);
    assert.ok(g.seekBall().every(c=>!c||c.p.outer));
    g.ball.looseTime=5.1;steps(.025);assert.notEqual(g.ball.holder,p.id);
    for(let i=0;i<600&&g.ball.state==='loose';i++)g.update(1/120);
    assert.ok(g.byId(g.ball.holder)?.outer);
  }
});
test('Space catches without dash or throwing on release, Z only dashes',()=>{
  setup();const p=g.active;g.press('Space');assert.ok(p.catchWindow>0);assert.equal(p.dash,0);
  g.pick(p,'catch');g.releaseKey('Space');assert.equal(g.ball.holder,p.id);
  for(const holding of [true,false]){
    setup();if(holding)hold(1);g.press('KeyZ');assert.ok(g.active.dash>0);assert.equal(g.active.catchWindow,0);
  }
});
test('X cycles live infield only, including from an exterior player',()=>{
  setup();g.choose(5);g.byId(2).alive=false;
  for(const id of [0,1,3,4,0]){g.press('KeyX');g.releaseKey('KeyX');assert.equal(g.selected,id)}
});
test('Space keeps a full gauge, C requires and spends it, aiming turns smoothly',()=>{
  setup();const p=hold(0);p.dir=0;g.press('ArrowDown');steps(.025);
  assert.ok(p.dir>0&&p.dir<Math.PI/2);
  p.gauge=100;g.press('Space');g.releaseKey('Space');assert.equal(g.ball.skill,false);assert.equal(p.gauge,100);
  hold(0);p.gauge=90;g.press('KeyC');g.releaseKey('KeyC');assert.equal(g.ball.holder,0);
  p.gauge=100;g.press('KeyC');assert.ok(g.ball.skill);assert.equal(p.gauge,0);
});
function throwFrom(id,x,y,dx,dy,target=null){const p=hold(id);pos(p,x,y);p.gauge=0;g.launch(p,dx,dy,.8,target);return p}
test('perimeter throws become ours when they touch a friendly infield cat',()=>{
  for(const side of [0,1]){
    setup();for(const p of g.players)if(!p.outer)pos(p,p.side?700:100,p.bounds.b);
    const mate=g.byId(side*100+1);pos(mate,side?500:300,200);mate.dash=0;
    throwFrom(side*100+6,side?40:760,200,side?1:-1,0);
    for(const p of g.live(1-side))p.alive=p.id%100===0;
    for(let i=0;i<120&&g.ball.state==='shot';i++){pos(mate,side?500:300,200);g.update(1/120)}
    assert.equal(g.ball.state,'held');assert.equal(g.ball.holder,mate.id);if(!side)assert.equal(g.selected,mate.id)
  }
});
test('infield throws still pass through friendly infield cats',()=>{
  setup();for(const p of g.live(1))pos(p,700,340);const mate=g.byId(0);pos(mate,250,200);
  throwFrom(1,180,200,1,0);for(let i=0;i<30;i++){pos(mate,250,200);g.update(1/120)}
  assert.equal(g.ball.state,'shot');assert.ok(g.ball.x>270)
});
test('dash covers about twice the old distance and stays in bounds',()=>{
  setup();g.ball.lock=999;const p=g.active;pos(p,150,220);p.dir=0;g.press('KeyZ');g.releaseKey('KeyZ');steps(.5);
  assert.ok(p.x-150>70&&p.x-150<110,'dash '+(p.x-150));
  pos(p,380,220);p.cooldown=0;p.dir=0;g.press('KeyZ');steps(.5);assert.ok(p.x<=p.bounds.r)
});
test('C fires support skills without the ball and arms throwing skills until pickup',()=>{
  setup();let p=g.byId(3);g.choose(3);p.gauge=100;g.press('KeyC');g.releaseKey('KeyC');assert.equal(p.shield,6);assert.equal(p.gauge,0);
  p=g.byId(1);g.choose(1);p.gauge=100;g.press('KeyC');assert.ok(p.queued>0);assert.equal(p.gauge,100);
  g.pick(p);steps(.02);assert.equal(g.ball.state,'shot');assert.ok(g.ball.skill);assert.equal(p.queued,0)
});
test('a loose ball outside hands control to our nearest exterior cat and back',()=>{
  for(const [x,y,id] of [[560,80,5],[762,220,6],[560,368,7]]){
    setup();g.choose(2);g.drop(x,y,1);steps(.02);assert.equal(g.selected,id);
    g.pick(g.byId(105));steps(.02);assert.equal(g.selected,2)
  }
  setup();g.choose(2);g.drop(200,80,1);steps(.02);assert.equal(g.selected,2,'opponent side of the perimeter');
  g.drop(560,80,1);steps(.02);assert.equal(g.selected,5);g.press('KeyX');g.releaseKey('KeyX');steps(.02);assert.ok(!g.active.outer)
});
test('Bengal Spirit cats have their own skills',()=>{
  const spirit=role=>{setup(4,1);const p=hold(role);p.gauge=100;return p};
  let p=spirit(0);g.attack(p,1);assert.ok(g.live(0).every(q=>q.shield===3));
  p=spirit(1);g.launch(p,1,0,.5,null);let v=Math.hypot(g.ball.vx,g.ball.vy);for(const q of g.live(1))pos(q,700,340);steps(.2);assert.ok(Math.hypot(g.ball.vx,g.ball.vy)>v*1.3);
  p=spirit(2);pos(p,100,220);for(const q of g.live(1))pos(q,700,340);g.launch(p,1,0,.5,null);let turnsUp=false,turnsDown=false;for(let i=0;i<70;i++){g.update(1/120);turnsUp||=g.ball.vy<-20;turnsDown||=g.ball.vy>20}assert.ok(turnsUp&&turnsDown);
  p=spirit(3);pos(p,380,220);const a=g.byId(100),b=g.byId(101);pos(a,440,220);pos(b,460,270);a.cooldown=b.cooldown=4;g.launch(p,1,0,1,null);steps(.15);assert.ok(!a.alive&&b.stagger>0);
  p=spirit(4);g.launch(p,1,0,.5,null);v=Math.hypot(g.ball.vx,g.ball.vy);p=spirit(4);g.byId(0).alive=g.byId(1).alive=false;g.launch(p,1,0,.5,null);assert.ok(Math.hypot(g.ball.vx,g.ball.vy)>v*1.1)
});
function enemyShot(x,y,dx,dy){const p=g.byId(100);pos(p,x,y);g.ball.kickoff=false;g.pick(p);p.gauge=0;g.launch(p,dx,dy,.6,null);return p}
test('big shield covers three teammates, takes three hits and ignores shots from behind',()=>{
  const ys=[165,220,275],place=()=>{pos(g.byId(3),260,220);[0,1,2].forEach((id,i)=>{const p=g.byId(id);p.cooldown=9;pos(p,200,ys[i])});pos(g.byId(4),70,340)};
  setup();place();for(const q of g.live(1))pos(q,q.id===100?500:700,220);
  g.choose(3);const caster=g.byId(3);caster.gauge=100;g.press('KeyC');assert.equal(g.walls.length,1);
  ys.forEach((y,i)=>{place();enemyShot(500,y,-1,0);for(let n=0;n<120&&g.ball.state==='shot';n++){place();g.update(1/120)}assert.equal(g.live(0).length,5,'teammate hit at '+y);assert.equal(g.walls[0]?.hp||0,2-i)});
  setup();place();g.choose(3);g.byId(3).gauge=100;g.press('KeyC');g.byId(3).shield=0;const back=g.byId(106);g.pick(back);pos(back,40,220);g.launch(back,1,0,.6,null);
  for(let n=0;n<120&&g.ball.state==='shot';n++){place();g.update(1/120)}assert.equal(g.walls[0].hp,3);assert.equal(g.live(0).length,4)
});
test('wave shoves and slows cats beside the ball, twister drags them in',()=>{
  setup(4,1);let p=hold(2);p.gauge=100;pos(p,380,220);for(const q of g.live(1))pos(q,720,120);let q=g.byId(100);pos(q,480,262);q.cooldown=9;
  g.launch(p,1,0,.5,null);steps(.3);assert.ok(q.alive&&q.slow>0&&q.x>484);
  setup(5,1);p=hold(6);p.gauge=100;pos(p,760,220);for(const r of g.live(1))pos(r,420,120);q=g.byId(100);pos(q,620,280);q.cooldown=9;const y=q.y;q.slow=99;g.launch(p,-1,0,.5,null);steps(.3);assert.ok(!q.alive||q.y<y-4)
});
test('Inkwind roar, palm, blade and gauge recovery',()=>{
  setup(5,1);let p=g.byId(0);g.choose(0);p.gauge=100;g.press('KeyC');assert.ok(g.live(1).every(q=>q.slow>2.9));
  setup(5,1);p=hold(1);p.gauge=100;pos(p,380,220);const q=g.byId(100);pos(q,430,240);q.cooldown=9;g.launch(p,1,0,1,null);assert.equal(g.ball.radius,26);steps(.15);assert.ok(!q.alive);assert.ok(p.gauge>=50);
  setup(5,1);p=hold(4);p.gauge=100;g.attack(p,1);assert.equal(g.ball.pierce,2)
});
test('an opposing throw hands control to the infield cat it is aimed at',()=>{
  setup();g.choose(5);pos(g.byId(0),250,220);[1,2,3,4].forEach((id,i)=>pos(g.byId(id),100,130+i*8));enemyShot(500,220,-1,0);assert.equal(g.selected,0);
  setup();g.choose(1);pos(g.byId(1),300,220);pos(g.byId(0),200,222);enemyShot(500,220,-1,0);assert.equal(g.selected,1,'keep a cat already in the line of fire')
});
test('control returns to the infield after a perimeter throw or an infield loose ball',()=>{
  setup();g.choose(2);g.drop(560,80,0);steps(.02);assert.equal(g.selected,5);const p=g.byId(5);g.pick(p);g.attack(p,.5,Math.PI/2);assert.equal(g.selected,2);
  setup();g.pick(g.byId(6));g.byId(2).alive=false;g.attack(g.byId(6),.5,Math.PI);assert.ok(g.active.alive&&!g.active.outer);
  setup();g.choose(5);g.drop(300,200,1);steps(.02);assert.ok(!g.active.outer)
});
test('teammates and rivals collect loose balls quickly',()=>{
  for(const [x,y] of [[120,320],[330,130],[660,320],[500,120],[600,80],[200,368]]){setup();g.drop(x,y,.12);let t=0;while(g.ball.state==='loose'&&t<5){g.update(1/120);t+=1/120}assert.ok(t<2.6,x+','+y+' took '+t)}
});
test('rivals use support skills when they help, sooner on harder levels, never in training',()=>{
  const wait=level=>{let total=0;for(let n=0;n<12;n++){g=new DodgeGame({random:rng(100+n*7919),level});g.start(1,0,level);g.countdown=0;const p=hold(0);let t=0;while(!g.walls.length&&t<12){g.byId(103).gauge=100;p.hold=0;g.update(1/120);t+=1/120}total+=t}return total/12};
  const easy=wait('easy'),normal=wait('normal'),hard=wait('hard');assert.ok(easy>normal&&normal>hard&&hard<1.5,[easy,normal,hard].join());
  setup(1,0,'hard');const s=g.byId(103);s.gauge=100;hold(6);assert.equal(g.wantsSupport(s),false,'no shield against a throw from behind');
  hold(0);assert.ok(g.wantsSupport(s));g.castSkill(s);s.gauge=100;assert.equal(g.wantsSupport(s),false,'one wall at a time');
  g.byId(3).gauge=100;assert.equal(g.wantsSupport(g.byId(3)),false,'teammates leave their gauge to the player');
  g.beginTraining(1,0);g.byId(100).gauge=100;assert.equal(g.wantsSupport(g.byId(100)),false)
});
test('skill events name the skill so each can have its own sound',()=>{
  setup(5,1);const p=hold(4);p.gauge=100;g.events=[];g.attack(p,1);assert.equal(g.events.find(e=>e.type==='skill').kind,'slash')
});
test('touch skill aims at an opponent even when running away',()=>{
  setup();const p=hold(1);pos(p,300,220);for(const q of g.live(1))pos(q,560,150);p.dir=Math.PI;p.gauge=100;g.useSkill(p,true);assert.ok(g.ball.skill&&g.ball.vx>0&&g.ball.vy<0)
});
test('throws, passes and outs say which cat should meow',()=>{
  setup();let p=hold(3);g.events=[];g.attack(p,.5,null,false);let e=g.events.find(e=>e.type==='throw');assert.equal(e.side,0);assert.equal(e.role,3);
  setup();p=hold(1);g.events=[];g.pass(p);assert.equal(g.events.find(e=>e.type==='pass').role,1);
  g.out(g.byId(104));e=g.events.find(e=>e.type==='hit');assert.equal(e.side,1);assert.equal(e.role,4)
});
test('story training helps the hero most, teammates partly, and rivals never',()=>{
  const story=v=>({hero:1,power:v,speed:v,hand:v,grit:v,team:v}),shot=v=>{setup(CLUB,0,'story1');if(v!==null)g.story=story(v);const p=hold(1);p.gauge=0;g.attack(p,.5,0,false);return g.ball.vx};
  assert.ok(shot(1)>shot(null)&&shot(null)>shot(0));
  const run=v=>{setup(CLUB,0,'story1');g.story=story(v);g.ball.lock=999;const p=g.active,x=p.x;g.press('ArrowLeft');steps(.6);return x-p.x};assert.ok(run(1)>run(0)+10);
  setup(CLUB,0,'story1');g.story=story(1);assert.ok(g.catchTime(g.byId(1))>g.catchTime(g.byId(2))&&g.catchTime(g.byId(2))>.32);assert.equal(g.catchTime(g.byId(101)),.32);
  const strike=()=>{const p=g.byId(1),b=g.ball;Object.assign(b,{state:'shot',owner:1,shooter:101,holder:null,x:p.x+40,y:p.y,vx:-400,vy:0,ttl:2,radius:12,hitIds:[],skill:false,kind:null,pierce:0,bounce:0});p.cooldown=0;p.dash=0;steps(.12)};
  g.random=()=>.5;strike();assert.ok(g.byId(1).alive,'grit saves the hero once');strike();assert.ok(!g.byId(1).alive,'but only once per round')
});
test('looks always resolve to a drawable coat',()=>{
  for(const part of Object.keys(LOOKS))for(let i=-1;i<=LOOKS[part].length;i++){const coat=lookCoat({[part]:i});for(const k of ['fur','furLight','furDark','color','light','shade'])assert.ok(/^#[0-9a-f]{6}$/.test(coat[k]),part+i+k)}
  assert.ok(lookCoat(undefined).fur&&lookCoat({fur:'x',acc:null}).fur)
});
console.log('All engine checks passed.');
