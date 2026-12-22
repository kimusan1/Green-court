'use strict';
/* GREEN COURT v2.4 — original pixel cat dodgeball, no external assets. */
const W=800,H=450,PORTRAIT_PAD=10;
const viewPoint=(x,y,portrait)=>portrait?{x:H-y,y:x+PORTRAIT_PAD}:{x,y};
const worldPoint=(x,y,portrait)=>portrait?{x:y-PORTRAIT_PAD,y:H-x}:{x,y};
const FIELD=[{l:55,r:400,t:100,b:348},{l:400,r:745,t:100,b:348}];
const BOUNDS={l:36,r:764,t:77,b:372};
const TEAM=[
 {name:'치즈 플레어',en:'CHEESE FLARE',breed:'치즈 태비',element:'불꽃',description:'강력하고 빠른 불꽃 슛',color:'#e88b4c',light:'#ffe5a3',shade:'#974d45',fur:'#eeb069',furLight:'#ffe1ad',furDark:'#b96e42',mark:'#b96e42',effect:'#ff9e58',bonus:'불꽃 가속'},
 {name:'블루 프로스트',en:'BLUE FROST',breed:'러시안 블루',element:'얼음',description:'피격 주변 상대를 둔화',color:'#73a9de',light:'#d0f1f5',shade:'#3e6886',fur:'#a3b4c7',furLight:'#dce2dc',furDark:'#6d8599',mark:'#7c92a4',effect:'#a8e7ff',bonus:'서리 둔화'},
 {name:'턱시도 볼트',en:'TUXEDO VOLT',breed:'턱시도 고양이',element:'번개',description:'스킬을 더 빨리 충전',color:'#c5a4e2',light:'#f7e3fd',shade:'#6e5b93',fur:'#3c4258',furLight:'#f6ede1',furDark:'#2b3549',mark:'#f6ede1',effect:'#edd4ff',bonus:'번개 충전'},
 {name:'삼색 클로버',en:'CALICO CLOVER',breed:'삼색 고양이',element:'바람',description:'스킬 시 팀원 게이지 보너스',color:'#7abf86',light:'#e5f6ae',shade:'#43815e',fur:'#f3e5c8',furLight:'#fffae8',furDark:'#c4a988',mark:'#cc8653',effect:'#dbf7a6',bonus:'바람 응원'}
];
const ROLES=[
 {name:'모모',role:'주장',skill:'응원 파동',desc:'팀 전체의 게이지 충전',kind:'rally'},
 {name:'치치',role:'공격수',skill:'혜성 슛',desc:'강력한 고속 슛',kind:'power'},
 {name:'나비',role:'기동수',skill:'질풍 달리기',desc:'5초간 이동속도 증가',kind:'speed'},
 {name:'루루',role:'수비수',skill:'수호 방패',desc:'6초간 피격 1회 방어',kind:'shield'},
 {name:'보리',role:'변칙수',skill:'커브 볼',desc:'상대를 향해 휘어지는 공',kind:'curve'},
 {name:'쿠키',role:'상단 외야',skill:'별똥별',desc:'넓은 타격 범위의 빛나는 슛',kind:'star'},
 {name:'토토',role:'측면 외야',skill:'리바운드 캐논',desc:'한 번 관통하고 벽에서 반사',kind:'pierce'},
 {name:'미미',role:'하단 외야',skill:'릴레이',desc:'팀원 스킬 게이지 충전',kind:'relay'}
];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),len=(x,y)=>Math.hypot(x,y),dist=(a,b)=>len(a.x-b.x,a.y-b.y);
function norm(x,y){const l=len(x,y);return l>1e-5?[x/l,y/l]:[0,0]}
function turn(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
function segmentDistance(ax,ay,bx,by,x,y){const dx=bx-ax,dy=by-ay,k=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);return len(x-(ax+dx*k),y-(ay+dy*k))}
function randomChoice(a,r){return a[Math.min(a.length-1,Math.floor(r()*a.length))]}
function roleBounds(side,role){
 const f=FIELD[side],op=FIELD[1-side];
 if(role<5)return {l:f.l+7,r:f.r-5,t:f.t+12,b:f.b-7,axis:'both'};
 if(role===5)return {l:op.l+16,r:op.r-16,t:83,b:83,axis:'x'};
 if(role===6){const x=side===0?op.r+15:op.l-15;return {l:x,r:x,t:op.t+18,b:op.b-18,axis:'y'}}
 if(role===7)return {l:op.l+16,r:op.r-16,t:365,b:365,axis:'x'};
 throw new Error('Invalid exterior role');
}
function project(p,x,y){const b=p.bounds;return {x:clamp(x,b.l,b.r),y:clamp(y,b.t,b.b)}}
function makeBall(x=400,y=224){return {x,y,prevX:x,prevY:y,vx:0,vy:0,state:'loose',holder:null,owner:null,shooter:null,target:null,ttl:0,lock:0,looseTime:0,returning:false,kickoff:true,charge:0,skill:false,kind:null,element:null,trail:[],pierce:0,bounce:0,hitIds:[],radius:12,trailClock:0}}
class DodgeGame {
 constructor(opts={}){
   this.random=opts.random||Math.random;this.infieldCount=opts.infieldCount||5;
   this.level=opts.level||'normal';this.team=0;this.rival=1;this.round=1;this.score=[0,0];
   this.mode='menu';this.training=null;this.players=[];this.selected=1;this.keys=new Set();this.ball=makeBall();this.events=[];this.particles=[];this.floaters=[];
   this.clock=0;this.remaining=90;this.countdown=0;this.charge=0;this.charging=false;this.flash=0;this.shake=0;this.stats={hits:0,catches:0,passes:0,skills:0};this.roundReason='';
   this.initRound();this.mode='menu';
 }
 get active(){return this.players.find(p=>p.id===this.selected&&p.alive)||null}
 byId(id){return this.players.find(p=>p.id===id)}
 opponents(p){return this.players.filter(q=>q.side!==p.side&&q.alive&&!q.outer)}
 allies(p){return this.players.filter(q=>q.side===p.side&&q.alive&&q.id!==p.id)}
 live(side){return this.players.filter(p=>p.side===side&&!p.outer&&p.alive)}
 teamInfo(p){return TEAM[p.side===0?this.team:this.rival]}
 emit(type,extra={}){this.events.push({type,...extra})}
 gain(p,n){if(p&&p.alive)p.gauge=clamp(p.gauge+n*(this.teamInfo(p).element==='번개'?1.2:1),0,100)}
 initRound(){
   this.players=[];this.keys.clear();this.touchVector=[0,0];this.ball=makeBall(400,224);this.selected=this.infieldCount===1?0:1;this.training=null;
   this.countdown=2.6;this.remaining=90;this.charge=0;this.charging=false;this.particles=[];this.floaters=[];this.shake=0;this.flash=0;this.aimPointer=null;
   const formations=[[206,224],[321,173],[321,276],[134,151],[134,297]];
   for(let s=0;s<2;s++){
     const roleList=[...Array(this.infieldCount).keys(),5,6,7];
     for(const i of roleList){
       let x,y;const b=roleBounds(s,i);
       if(i<5){[x,y]=formations[i];if(s)x=W-x}
       else{x=(b.l+b.r)/2;y=(b.t+b.b)/2;if(i===6)y=224}
       const p={id:s*100+i,side:s,role:i,outer:i>=5,bounds:b,x,y,px:x,py:y,homeX:x,homeY:y,vx:0,vy:0,dir:s?Math.PI:0,alive:true,gauge:36+i%3*5,hold:0,catchWindow:0,cooldown:0,dash:0,dashX:0,dashY:0,boost:0,shield:0,slow:0,wind:0,walk:0,aiCatch:0,stagger:0};
       this.players.push(p)
     }
   }
 }
 start(team=this.team,rival=null,level=this.level){this.team=clamp(team,0,3);this.rival=rival!==null&&rival!==this.team?clamp(rival,0,3):randomChoice([0,1,2,3].filter(t=>t!==this.team),this.random);this.level=level;this.score=[0,0];this.round=1;this.stats={hits:0,catches:0,passes:0,skills:0};this.initRound();this.mode='playing';this.emit('start')}
 nextRound(){if(this.mode!=='roundend')return;this.round++;this.initRound();this.mode='playing';this.emit('start')}
 pause(){if(this.mode==='playing'){this.clearInput();this.mode='paused';this.emit('pause')}else if(this.mode==='paused'){this.mode='playing';this.clearInput();this.emit('resume')}}
 lobby(){this.clearInput();this.training=null;this.mode='menu';this.emit('menu')}
 clearInput(){this.keys.clear();this.touchVector=[0,0];this.charging=false;this.charge=0;this.aimPointer=null}
 choose(id){const p=this.byId(id),holder=this.byId(this.ball.holder);if(!p?.alive||p.side!==0||holder?.side===0&&holder.alive&&holder.id!==id)return false;if(this.selected===id)return true;this.selected=id;this.charging=false;this.charge=0;this.aimPointer=null;this.emit('switch');return true}
 switchPlayer(){
   if(this.mode!=='playing'||this.training)return;
   const held=this.byId(this.ball.holder);
   if(held?.side===0&&held.alive){if(held.id!==this.selected)this.choose(held.id);return}
   const a=this.players.filter(p=>p.side===0&&p.alive),i=a.findIndex(p=>p.id===this.selected);if(a.length>1)this.choose(a[(i+1)%a.length].id)
 }
 inputVector(){const x=(this.keys.has('ArrowRight')||this.keys.has('KeyD')?1:0)-(this.keys.has('ArrowLeft')||this.keys.has('KeyA')?1:0),y=(this.keys.has('ArrowDown')||this.keys.has('KeyS')?1:0)-(this.keys.has('ArrowUp')||this.keys.has('KeyW')?1:0);return x||y?(this.viewPortrait?[y,-x]:[x,y]):this.touchVector}
 press(key){
   if(this.keys.has(key))return;this.keys.add(key);
   if(key==='Escape'||key==='KeyP'){this.pause();return}
   if(this.mode!=='playing'||this.countdown>0)return;
   const p=this.active;if(!p)return;
   if(/^Arrow|^Key[WASD]$/.test(key)){let [x,y]=this.inputVector();if(x||y){p.dir=Math.atan2(y,x);this.aimPointer=null}}
   if(key==='Space'&&this.ball.holder===p.id){this.charging=true;this.charge=0}
   if(key==='KeyX')this.pass(p);
   if(key==='KeyZ')this.dodge(p);
   if(key==='KeyC')this.switchPlayer();
 }
 releaseKey(key){
   this.keys.delete(key);
   if(key==='Space'&&this.charging){
     const p=this.active;if(this.mode==='playing'&&this.countdown<=0&&p&&this.ball.holder===p.id){this.attack(p,Math.max(.18,this.charge))}
     this.charging=false;this.charge=0
   }
 }
 aim(x,y){const p=this.active;if(!p||this.ball.holder!==p.id||this.mode!=='playing')return;this.aimPointer={x,y};p.dir=Math.atan2(y-p.y,x-p.x)}
 pick(p,kind='pickup'){
   if(!p?.alive)return;
   this.ball.state='held';this.ball.holder=p.id;this.ball.owner=p.side;this.ball.x=p.x;this.ball.y=p.y;this.ball.vx=this.ball.vy=0;this.ball.trail=[];this.ball.kickoff=false;this.ball.skill=false;this.ball.kind=null;this.ball.looseTime=0;this.ball.returning=false;p.hold=0;
   this.gain(p,kind==='catch'?32:kind==='pass'?15:10);
   if(p.side===0){this.choose(p.id);if(this.keys.has('Space')){this.charging=true;this.charge=0}}
   if(kind==='catch'){p.catchWindow=0;if(p.side===0)this.stats.catches++;this.burst(p.x,p.y-14,'#e3f8c0',18);this.float(p.x,p.y-35,'NICE CATCH!','#ecffc5');this.emit('catch')}
   else if(kind==='pass'){if(p.side===0)this.stats.passes++;this.float(p.x,p.y-32,'PASS!','#daffc7');this.burst(p.x,p.y-8,'#cfedc8',7);this.emit('passReceive')}
   else this.emit('pickup');
 }
 pass(p){
   if(!p||this.ball.holder!==p.id)return false;
   const a=p.dir,dx=Math.cos(a),dy=Math.sin(a);
   const q=this.allies(p).map(q=>({q,score:((q.x-p.x)*dx+(q.y-p.y)*dy)/(dist(p,q)||1)*2.5-dist(p,q)/650})).sort((a,b)=>b.score-a.score)[0]?.q;
   if(!q)return false;return this.launch(p,q.x-p.x,q.y-p.y,.25,q)
 }
 attack(p,force=.3,aimDir=null){
   if(!p||this.ball.holder!==p.id)return false;
   let a=aimDir===null?p.dir:aimDir,dx=Math.cos(a),dy=Math.sin(a);
   const closest=this.opponents(p).map(q=>({q,d:dist(p,q),angle:Math.abs(turn(a,Math.atan2(q.y-p.y,q.x-p.x)))})).filter(e=>e.angle<.25).sort((a,b)=>a.angle-b.angle||a.d-b.d)[0];
   if(closest&&p.side===0&&aimDir===null){[dx,dy]=norm(closest.q.x-p.x,closest.q.y-p.y)}
   return this.launch(p,dx,dy,force,null)
 }
 launch(p,dx,dy,force,passTarget){
   if(this.ball.holder!==p.id)return false;
   let [nx,ny]=norm(dx,dy);if(!nx&&!ny){nx=p.side?-1:1;ny=0}
   let b=this.ball,skill=!passTarget&&p.gauge>=99.999,kind=skill?ROLES[p.role].kind:null,team=this.teamInfo(p);
   let speed=passTarget?385:310+clamp(force,0,1)*235;
   b.skill=skill;b.kind=kind;b.element=skill?team.element:null;b.pierce=0;b.bounce=0;b.radius=12;b.hitIds=[];b.charge=force;b.target=passTarget?.id??null;b.ttl=passTarget?3.1:2.1;b.looseTime=0;b.returning=false;b.kickoff=false;b.trailClock=0;
   if(skill){p.gauge=0;if(p.side===0)this.stats.skills++;
     if(kind==='power')speed*=1.32;
     if(kind==='speed')p.boost=5;
     if(kind==='shield')p.shield=6;
     if(kind==='curve')b.radius=14;
     if(kind==='star'){b.radius=21;speed*=1.08}
     if(kind==='pierce'){b.pierce=1;b.bounce=1;speed*=1.18}
     if(kind==='rally'||kind==='relay')for(const q of this.allies(p))this.gain(q,kind==='rally'?19:26);
     if(team.element==='불꽃')speed*=1.12;
     if(team.element==='바람')for(const q of this.allies(p))this.gain(q,9);
     this.float(p.x,p.y-40,'★ '+ROLES[p.role].skill,team.light);this.burst(p.x,p.y-9,team.effect,22);this.emit('skill',{team:p.side,role:p.role});
   }else this.gain(p,passTarget?13:9);
   b.state=passTarget?'pass':'shot';b.holder=null;b.owner=p.side;b.shooter=p.id;b.x=p.x+nx*13;b.y=p.y+ny*13;b.prevX=b.x;b.prevY=b.y;b.vx=nx*speed;b.vy=ny*speed;b.trail=[];p.dir=Math.atan2(ny,nx);p.hold=0;p.wind=.22;
   this.charging=false;this.charge=0;this.burst(b.x,b.y-8,skill?team.effect:'#ffe8a6',passTarget?5:10);this.emit(passTarget?'pass':'throw');
   return true
 }
 dodge(p){
   if(!p?.alive||p.cooldown>0)return false;
   if(this.ball.holder===p.id)return false;
   let [dx,dy]=this.inputVector();if(!dx&&!dy){dx=Math.cos(p.dir);dy=Math.sin(p.dir)}
   [dx,dy]=norm(dx,dy);p.cooldown=1.0;p.catchWindow=.32;p.dash=.19;p.dashX=dx;p.dashY=dy;this.burst(p.x,p.y-4,'#d8f2d5',8);this.emit('dodge');return true
 }
 burst(x,y,color,n=8){for(let i=0;i<n;i++){const a=this.random()*Math.PI*2,v=22+this.random()*90;this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+this.random()*.32,max:.57,color,size:1+Math.floor(this.random()*3)})}}
 float(x,y,text,color='#fff0b5'){this.floaters.push({x,y,text,color,life:.95})}
 drop(x,y,lock=.12){
   let b=this.ball;b.state='loose';b.holder=null;b.target=null;b.x=clamp(x,BOUNDS.l,BOUNDS.r);b.y=clamp(y,BOUNDS.t,BOUNDS.b);b.prevX=b.x;b.prevY=b.y;b.vx=b.vy=0;b.trail=[];b.lock=lock;b.looseTime=0;b.returning=false;b.kickoff=false;b.skill=false;b.kind=null
 }
 out(p){
   if(!p.alive||p.outer)return;
   p.alive=false;p.vx=p.vy=0;this.shake=.15;this.flash=.09;this.burst(p.x,p.y-8,this.teamInfo(p).effect,20);this.burst(p.x,p.y-9,'#fff0b0',12);this.float(p.x,p.y-36,'OUT!','#ffd49b');this.emit('hit',{side:p.side});
   if(p.side===1)this.stats.hits++;
   if(p.id===this.selected){const q=this.live(0)[0]||this.players.find(q=>q.side===0&&q.alive);if(q)this.choose(q.id)}
   if(this.live(p.side).length===0)this.finish(1-p.side,'상대 내야 전원 아웃!')
 }
 finish(side,reason){
   if(this.mode!=='playing')return;
   this.score[side]++;this.roundReason=reason;this.clearInput();
   this.mode=this.score[side]>=2?'matchend':'roundend';this.emit('roundEnd',{winner:side,mode:this.mode,reason})
 }
 steer(p,dx,dy,speed,dt){
   if(p.bounds.axis==='x')dy=0;else if(p.bounds.axis==='y')dx=0;
   const [nx,ny]=norm(dx,dy),goalX=nx*speed,goalY=ny*speed,accel=1-Math.exp(-17*dt);
   p.vx+=(goalX-p.vx)*accel;p.vy+=(goalY-p.vy)*accel;
   if(!dx&&!dy&&len(p.vx,p.vy)<1.3)p.vx=p.vy=0;
   if(p.bounds.axis==='x')p.vy=0;if(p.bounds.axis==='y')p.vx=0;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   let q=project(p,p.x,p.y);if(q.x!==p.x)p.vx=0;if(q.y!==p.y)p.vy=0;p.x=q.x;p.y=q.y;p.walk+=len(p.vx,p.vy)*dt/8;
   if(len(p.vx,p.vy)>5&&this.ball.holder!==p.id&&p.catchWindow<=0)p.dir=Math.atan2(p.vy,p.vx)
 }
 seekBall(){
   const b=this.ball;if(b.state!=='loose')return [null,null];
   return [0,1].map(side=>{
     let choices=this.players.filter(p=>p.alive&&p.side===side&&p.id!==this.selected&&(!b.kickoff||!p.outer));
     return choices.map(p=>{let target=project(p,b.x,b.y),miss=dist(target,b);return {p,target,score:dist(p,target)+miss*4,miss}}).filter(e=>e.miss<29).sort((a,b)=>a.score-b.score)[0]||null
   })
 }
 ai(p,dt,chaser){
   const b=this.ball,holder=this.byId(b.holder),hold=holder?.id===p.id;let dx=p.homeX-p.x,dy=p.homeY-p.y;
   let speed=p.side===0?90:this.level==='hard'?108:this.level==='easy'?68:88;
   if(hold){
     const enemy=this.opponents(p).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!enemy){this.steer(p,0,0,0,dt);return}
     p.hold+=dt;p.dir=Math.atan2(enemy.y-p.y,enemy.x-p.x);
     let limit=p.side===0?1.15:this.level==='hard'?.68:this.level==='easy'?1.8:1.18;
     if(p.hold>limit){
       let human=this.active;let all=this.allies(p);
       if(p.side===0&&human&&human.id!==p.id&&dist(p,human)<430&&this.random()<.56)this.launch(p,human.x-p.x,human.y-p.y,.22,human);
       else if(all.length&&p.outer&&this.random()<.22){let q=all.filter(q=>!q.outer).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(q)this.launch(p,q.x-p.x,q.y-p.y,.2,q);else this.attack(p,.48,p.dir)}
       else{let err=p.side===0?.10:this.level==='hard'?.045:this.level==='easy'?.34:.15;this.attack(p,.36+this.random()*.55,p.dir+(this.random()*2-1)*err)}
     }
     const goal=project(p,p.x+(p.side?-1:1)*70,enemy.y);
     this.steer(p,goal.x-p.x,goal.y-p.y,speed*.54,dt);return
   }
   if(chaser?.p===p){dx=chaser.target.x-p.x;dy=chaser.target.y-p.y;speed*=1.12}
   if(b.state==='pass'&&b.target===p.id){const goal=project(p,b.x,b.y);dx=goal.x-p.x;dy=goal.y-p.y;speed*=.75}
   if(b.state==='held'&&holder?.side===p.side&&!p.outer){const f=FIELD[p.side],x=p.side?f.l+65:f.r-65;dx=x-p.x;dy=p.homeY-p.y;speed*=.64}
   if(b.state==='shot'&&b.owner!==p.side&&p.cooldown<=0&&p.catchWindow<=0){
     const bx=b.x-p.x,by=b.y-p.y,vel=len(b.vx,b.vy),ahead=-(bx*b.vx+by*b.vy)/(vel*vel||1),near=len(bx+b.vx*ahead,by+b.vy*ahead);
     if(ahead>0&&ahead<.22&&near<26&&dist(p,b)<120){
       let chance=p.side===0?.45:this.level==='hard'?.76:this.level==='easy'?.18:.44;p.cooldown=.85;
       if(this.random()<chance){if(this.random()<.45||p.outer){p.catchWindow=.30;dx=0;dy=0}else{let [nx,ny]=norm(-b.vy,b.vx);if((p.y-b.y)*ny+(p.x-b.x)*nx<0){nx=-nx;ny=-ny}p.dash=.16;p.dashX=nx;p.dashY=ny}}
     }
   }
   if(p.catchWindow>0){dx=0;dy=0}
   if(len(dx,dy)<3){dx=0;dy=0}
   this.steer(p,dx,dy,speed*(p.boost>0?1.45:1)*(p.slow>0?.58:1),dt)
 }
 update(dt){this.updateMatch(dt);if(this.training&&this.mode==='playing')this.updateTraining(dt)}
 updateMatch(dt){
   this.clock+=dt;
   for(const part of this.particles){part.life-=dt;part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=65*dt}this.particles=this.particles.filter(p=>p.life>0);
   for(const f of this.floaters){f.life-=dt;f.y-=18*dt}this.floaters=this.floaters.filter(f=>f.life>0);
   this.shake=Math.max(0,this.shake-dt);this.flash=Math.max(0,this.flash-dt);
   if(this.mode!=='playing')return;
   if(this.countdown>0){this.countdown=Math.max(0,this.countdown-dt);return}
   if(!this.training)this.remaining-=dt;
   if(!this.training&&this.remaining<=0){let a=this.live(0).length,b=this.live(1).length;if(a===b){this.remaining=20;this.float(400,130,'OVERTIME!','#fff0ad');this.emit('overtime')}else{this.finish(a>b?0:1,'제한 시간 종료 · 생존 인원 우세');return}}
   const selected=this.active;if(!selected){let q=this.live(0)[0];if(q)this.choose(q.id);else return}
   const ownHolder=this.byId(this.ball.holder);if(ownHolder?.side===0&&ownHolder.id!==this.selected)this.choose(ownHolder.id);
   const chasers=this.training?[null,null]:this.seekBall();
   for(const p of this.players){
     p.px=p.x;p.py=p.y;if(!p.alive)continue;
     for(const k of ['catchWindow','dash','cooldown','boost','shield','slow','wind','stagger'])p[k]=Math.max(0,p[k]-dt);
     this.gain(p,(2.4+(len(p.vx,p.vy)>5?.4:0))*dt);
     if(p.dash>0){this.steer(p,p.dashX,p.dashY,195,dt);continue}
     if(p.stagger>0){this.steer(p,0,0,0,dt);continue}
     if(p.id!==this.selected){if(this.training)this.steer(p,0,0,0,dt);else this.ai(p,dt,chasers[p.side]);continue}
     let [dx,dy]=this.inputVector();let holding=this.ball.holder===p.id;
     if(dx||dy){p.dir=Math.atan2(dy,dx);this.aimPointer=null}
     else if(holding&&this.aimPointer)p.dir=Math.atan2(this.aimPointer.y-p.y,this.aimPointer.x-p.x);
     let speed=(holding?91:116)*(p.boost>0?1.42:1)*(p.slow>0?.58:1);
     this.steer(p,dx,dy,speed,dt);
     if(holding){p.hold+=dt;if(this.charging)this.charge=Math.min(1,this.charge+dt*1.5);if(!this.training&&p.hold>8){this.attack(p,.25);this.charging=false;this.charge=0}}
   }
   // Gentle separation only for players sharing a court or lane. Preserve all legal positions.
   for(let i=0;i<this.players.length;i++)for(let j=i+1;j<this.players.length;j++){
     let a=this.players[i],b=this.players[j];if(!a.alive||!b.alive||a.side!==b.side||a.outer||b.outer)continue;
     let d=dist(a,b);if(d<23){let [dx,dy]=d>.001?norm(a.x-b.x,a.y-b.y):[1,0];let push=(23-d)*.42;let aa=project(a,a.x+dx*push,a.y+dy*push),bb=project(b,b.x-dx*push,b.y-dy*push);a.x=aa.x;a.y=aa.y;b.x=bb.x;b.y=bb.y}
   }
   const b=this.ball;b.prevX=b.x;b.prevY=b.y;
   if(b.state==='held'){
     const p=this.byId(b.holder);if(p?.alive){b.x=p.x+Math.cos(p.dir)*12;b.y=p.y+Math.sin(p.dir)*7;b.looseTime=0}else this.drop(b.x,b.y);return
   }
   if(b.state==='loose'){
     b.lock=Math.max(0,b.lock-dt);b.looseTime+=dt;
     if(b.lock<=0){
       const candidates=this.players.filter(p=>p.alive&&(!b.kickoff||!p.outer)&&(!this.training||this.training.step===1&&p.id===this.selected)&&dist(p,b)<26).sort((a,b2)=>dist(a,b)-dist(b2,b));
       if(candidates.length){this.pick(candidates[0]);return}
     }
     // Rescue unreachable balls in the gaps between court and exterior lanes.
     if(!this.training&&b.looseTime>1.45){
       let closest=this.players.filter(p=>p.alive&&(!b.kickoff||!p.outer)).map(p=>({p,goal:project(p,b.x,b.y)})).sort((a,c)=>dist(a.goal,b)-dist(c.goal,b))[0];
       if(closest&&dist(closest.goal,b)>24){let [dx,dy]=norm(closest.goal.x-b.x,closest.goal.y-b.y);b.x+=dx*75*dt;b.y+=dy*75*dt;b.kickoff=false}
     }
     if(!this.training&&b.looseTime>5){
       // A stalled rally should never require the inactive last infield cat to chase a ball.
       // Roll toward the closest eligible cat so play continues without teleporting.
       const q=this.players.filter(p=>p.alive&&(!b.kickoff||!p.outer)).sort((a,c)=>dist(a,b)-dist(c,b))[0];
       if(q){if(!b.returning){b.returning=true;this.float(b.x,b.y-14,'BALL RETURN','#fff1ad')}
         const [dx,dy]=norm(q.x-b.x,q.y-b.y);b.x=clamp(b.x+dx*110*dt,BOUNDS.l,BOUNDS.r);b.y=clamp(b.y+dy*110*dt,BOUNDS.t,BOUNDS.b)}
     }
     return
   }
   b.ttl-=dt;
   if(b.state==='pass'){
     const p=this.byId(b.target);if(!p?.alive){this.drop(b.x,b.y);return}
     const [dx,dy]=norm(p.x-b.x,p.y-b.y);const speed=385;b.vx=dx*speed;b.vy=dy*speed
   }
   if(b.state==='shot'&&b.skill&&(b.kind==='curve'||b.element==='바람')){
     const p=this.players.filter(q=>q.alive&&!q.outer&&q.side!==b.owner&&!b.hitIds.includes(q.id)).sort((a,c)=>dist(a,b)-dist(c,b))[0];
     if(p){let a=Math.atan2(b.vy,b.vx),wanted=Math.atan2(p.y-b.y,p.x-b.x),speed=len(b.vx,b.vy),maxTurn=(b.kind==='curve'?1.8:.55)*dt;a+=clamp(turn(a,wanted),-maxTurn,maxTurn);b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed}
   }
   b.trailClock+=dt;if(b.trailClock>=.022){b.trailClock=0;b.trail.unshift({x:b.x,y:b.y});if(b.trail.length>(b.skill?15:8))b.trail.pop()}
   const old={x:b.x,y:b.y};b.x+=b.vx*dt;b.y+=b.vy*dt;
   const contacts=this.players.filter(p=>p.alive&&!b.hitIds.includes(p.id)&&(b.state==='pass'?(p.id===b.target||p.side!==b.owner&&p.catchWindow>0):(p.side!==b.owner&&(!p.outer||p.catchWindow>0)))&&segmentDistance(old.x,old.y,b.x,b.y,p.x,p.y)<(p.catchWindow>0?23:(b.state==='pass'?19:b.radius))).sort((p,q)=>dist(p,old)-dist(q,old));
   for(const p of contacts){
     if(b.state==='pass'&&p.id===b.target){this.pick(p,'pass');return}
     if(p.catchWindow>0){this.pick(p,'catch');return}
     if(p.dash>0)continue;
     if(b.state!=='shot')continue;
     if(this.training){this.burst(p.x,p.y-10,'#fff0b0',12);this.drop(p.x,p.y);return}
     if(p.shield>0){p.shield=0;this.burst(p.x,p.y-12,'#e6ffa9',16);this.float(p.x,p.y-34,'BLOCK!','#e6f6a2');this.emit('block');this.drop(p.x,p.y+12);return}
     const shooter=this.byId(b.shooter);if(shooter)this.gain(shooter,24);
     if(b.skill&&b.element==='얼음'){for(const q of this.players)if(q.side===p.side&&q.alive&&dist(q,p)<72)q.slow=2.7;this.burst(p.x,p.y-18,'#b6e8ff',20)}
     b.hitIds.push(p.id);this.out(p);
     if(this.mode!=='playing'){this.drop(p.x,p.y);return}
     if(b.pierce>0){b.pierce--;continue}
     this.drop(p.x,p.y+12);return
   }
   if(b.state!=='shot'&&b.state!=='pass')return;
   const outX=b.x<BOUNDS.l||b.x>BOUNDS.r,outY=b.y<BOUNDS.t||b.y>BOUNDS.b;
   if((outX||outY)&&b.state==='shot'&&b.bounce>0){b.bounce--;if(outX)b.vx*=-1;if(outY)b.vy*=-1;b.x=clamp(b.x,BOUNDS.l,BOUNDS.r);b.y=clamp(b.y,BOUNDS.t,BOUNDS.b);b.ttl+=.55;this.burst(b.x,b.y-8,'#fff1b1',12)}
   else if(outX||outY||b.ttl<=0)this.drop(b.x,b.y,.12)
 }

 beginTraining(team=this.team,rival=null,level=this.level){
   this.start(team,rival,level);this.countdown=0;this.training={step:0,time:0,startX:0,startY:0,attempt:0};
   const p=this.active;p.x=215;p.y=224;p.px=p.x;p.py=p.y;p.vx=p.vy=0;p.dir=0;
   this.training.startX=p.x;this.training.startY=p.y;this.drop(400,224,999);this.emit('training')
 }
 trainingStep(step){
   const t=this.training;if(!t)return;t.step=step;t.time=0;t.attempt=0;this.clearInput();
   const p=this.active;
   if(step===1){
     const x=clamp(p.x+60,p.bounds.l+8,p.bounds.r-8),y=Math.abs(x-p.x)>35?p.y:clamp(p.y+65,p.bounds.t+8,p.bounds.b-8);
     this.drop(x,y,0)
   }else if(step===2){
     const q=this.allies(p).find(q=>!q.outer);
     if(q){const y=clamp(p.y+75,p.bounds.t+5,p.bounds.b-5);q.x=p.x;q.y=Math.abs(y-p.y)>40?y:clamp(p.y-75,p.bounds.t+5,p.bounds.b-5);q.px=q.x;q.py=q.y;p.dir=Math.atan2(q.y-p.y,q.x-p.x)}
   }else if(step===3){p.gauge=100;const q=this.opponents(p).sort((a,b)=>dist(p,a)-dist(p,b))[0];p.dir=q?Math.atan2(q.y-p.y,q.x-p.x):0}
   else if(step===4){t.wait=.85}
   else if(step===5){this.mode='trainingend';this.emit('trainingComplete')}
 }
 trainingCatch(){
   const t=this.training,p=this.byId(this.infieldCount===1?0:1);
   this.drop(p.x,p.y);this.choose(p.id);p.x=260;p.y=224;p.px=p.x;p.py=p.y;p.vx=p.vy=0;p.cooldown=0;p.dash=0;p.catchWindow=0;p.dir=0;
   for(const q of this.live(0))if(q!==p&&Math.abs(q.y-p.y)<37){q.y=clamp(q.y-70,q.bounds.t,q.bounds.b);q.py=q.y}
   const b=this.ball;b.state='shot';b.owner=1;b.holder=null;b.x=470;b.y=p.y;b.prevX=b.x;b.prevY=b.y;b.vx=-135;b.vy=0;b.ttl=2.1;b.radius=12;b.hitIds=[];b.skill=false;b.trail=[];
   t.attempt++;t.time=0;t.wait=0;this.float(470,p.y-25,'READY','#fff0b0')
 }
 updateTraining(dt){
   const t=this.training,p=this.active;if(!p)return;t.time+=dt;
   if(t.step===0&&Math.hypot(p.x-t.startX,p.y-t.startY)>30)this.trainingStep(1);
   else if(t.step===1&&this.ball.holder===p.id)this.trainingStep(2);
   else if(t.step===2){
     if(this.stats.passes>0)this.trainingStep(3);
     else if(this.ball.state==='loose'&&t.time>.45||this.ball.state==='shot'&&t.time>2.5)this.pick(p)
   }else if(t.step===3){
     if(this.ball.state==='shot'&&this.ball.owner===0)this.trainingStep(4);
     else if(this.ball.state==='loose'&&t.time>.4)this.pick(p)
   }else if(t.step===4){
     if(this.stats.catches>0){this.trainingStep(5);return}
     if(t.wait>0){t.wait-=dt;if(t.wait<=0)this.trainingCatch()}
     else if(this.ball.state==='loose'||this.ball.state==='held'&&this.ball.owner===1||t.time>3.2){this.trainingCatch()}
   }
 }
 snapshot(){return {mode:this.mode,viewPortrait:!!this.viewPortrait,training:this.training?{...this.training}:null,team:this.team,rival:this.rival,level:this.level,round:this.round,score:[...this.score],selected:this.selected,infieldCount:this.infieldCount,remaining:this.remaining,countdown:this.countdown,charging:this.charging,charge:this.charge,stats:{...this.stats},ball:{...this.ball,trail:undefined},players:this.players.map(p=>({id:p.id,side:p.side,role:p.role,outer:p.outer,alive:p.alive,x:p.x,y:p.y,vx:p.vx,vy:p.vy,dir:p.dir,gauge:p.gauge,cooldown:p.cooldown,shield:p.shield,boost:p.boost,slow:p.slow,skill:ROLES[p.role].skill,bounds:{...p.bounds}}))}}
}
/* Pixel renderer — hand-authored sprites, court tiles and animated effects. */
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)))}
function poly(c,points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function ellipse(c,x,y,rx,ry,col,stroke=null,lw=1){c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function label(c,t,x,y,col='#fff0bb',size=10,outline='#263b3d',align='center'){c.textAlign=align;c.font='bold '+size+'px monospace';c.lineJoin='round';c.lineWidth=2.7;c.strokeStyle=outline;c.strokeText(t,Math.round(x),Math.round(y));c.fillStyle=col;c.fillText(t,Math.round(x),Math.round(y))}
function catSprite(c,x,y,team,role=0,dir=0,walk=0,moving=false,scale=1,state={}){
 const outline='#303b43',dark=team.furDark,fur=team.fur,hi=team.furLight,front=Math.sin(dir)>.58,back=Math.sin(dir)<-.62,side=Math.cos(dir)>=0?1:-1,bob=moving?Math.round(Math.abs(Math.sin(walk*2))*2):0,step=moving?Math.round(Math.sin(walk*1.8)*2):0;
 c.save();c.translate(Math.round(x),Math.round(y-bob));c.scale(scale,scale);
 // Tail, shaded and animated separately from the body.
 let tailSide=back?1:front?-1:-side,tw=moving?Math.round(Math.sin(walk*2.1)*3):0;
 poly(c,[[tailSide*8,-14],[tailSide*14,-15],[tailSide*17,-20+tw],[tailSide*20,-19+tw],[tailSide*19,-13+tw],[tailSide*15,-9],[tailSide*8,-9]],outline);
 poly(c,[[tailSide*9,-13],[tailSide*14,-13],[tailSide*17,-18+tw],[tailSide*18,-18+tw],[tailSide*17,-13+tw],[tailSide*14,-11],[tailSide*9,-11]],dark);
 px(c,tailSide>0?16:-18,-17+tw,2,4,team===TEAM[0]?'#a36643':hi);
 // Paws / running stride.
 px(c,-10,-7,8,8+Math.max(0,step),outline);px(c,2,-7,8,8+Math.max(0,-step),outline);
 px(c,-9,-5,6,5+Math.max(0,step),team.shade);px(c,3,-5,6,5+Math.max(0,-step),team.shade);
 px(c,-10,step-2,8,4,outline);px(c,2,-step-2,8,4,outline);
 px(c,-9,step-2,6,2,hi);px(c,3,-step-2,6,2,hi);
 // Jersey, collar and arm poses.
 px(c,-11,-22,22,15,outline);px(c,-9,-21,18,13,team.color);px(c,-9,-21,18,3,team.light);px(c,-9,-11,18,3,team.shade);
 px(c,-6,-17,12,8,team.color);px(c,-4,-18,8,7,team.shade);px(c,-3,-17,6,5,team.light);
 if(back){px(c,-4,-17,8,6,team.shade);px(c,-2,-16,4,4,team.light);px(c,-1,-15,2,2,team.shade)}
 else {px(c,-2,-16,4,3,team.color);px(c,-1,-15,2,1,team.light)}
 const a=state.wind>0?-23:state.holding?-16:-17,arm=state.wind>0?4:0;
 px(c,-14,a,5,10,outline);px(c,9,a+step/2-arm,5,10,outline);px(c,-13,a+1,4,5,team.light);px(c,9,a+step/2-arm+1,4,5,team.light);px(c,-13,a+6,4,3,fur);px(c,9,a+step/2-arm+6,4,3,fur);
 // Head silhouette, angled ears, cheek pixels and species markings.
 px(c,-11,-34,22,14,outline);px(c,-12,-29,24,9,outline);px(c,-9,-37,18,5,outline);
 poly(c,[[-11,-30],[-11,-43],[-8,-43],[-2,-35],[-5,-30]],outline);
 poly(c,[[11,-30],[11,-43],[8,-43],[2,-35],[5,-30]],outline);
 poly(c,[[-10,-32],[-10,-40],[-8,-40],[-4,-34],[-5,-32]],fur);poly(c,[[10,-32],[10,-40],[8,-40],[4,-34],[5,-32]],fur);
 poly(c,[[-9,-34],[-9,-38],[-7,-36],[-6,-34]],'#cc8e8f');poly(c,[[9,-34],[9,-38],[7,-36],[6,-34]],'#cc8e8f');
 px(c,-10,-34,20,12,fur);px(c,-11,-29,22,7,fur);px(c,-8,-35,16,3,fur);px(c,-9,-33,18,2,hi);
 if(team===TEAM[0]){px(c,-1,-35,2,6,dark);px(c,-6,-35,2,4,dark);px(c,4,-35,2,4,dark);px(c,-10,-30,3,2,dark);px(c,7,-30,3,2,dark)}
 if(team===TEAM[1]){px(c,-9,-34,18,2,hi);px(c,-10,-24,20,2,dark)}
 if(team===TEAM[2]){poly(c,[[-3,-31],[3,-31],[5,-26],[9,-25],[9,-22],[-9,-22],[-9,-25],[-5,-26]],hi);px(c,-3,-30,6,4,hi)}
 if(team===TEAM[3]){poly(c,[[-10,-34],[-5,-35],[-2,-31],[-5,-27],[-10,-27]],'#c77b4c');poly(c,[[4,-35],[10,-34],[10,-26],[6,-28],[2,-31]],'#44475b');px(c,-9,-25,3,2,'#c77b4c')}
 if(back){
   px(c,-9,-27,18,5,dark);px(c,-6,-31,12,2,team===TEAM[2]?'#50546a':fur);px(c,-6,-27,12,2,fur);
 }else if(front||state.portrait){
   px(c,-10,-25,20,3,hi);px(c,-9,-27,3,2,'#d38e87');px(c,6,-27,3,2,'#d38e87');px(c,-6,-31,3,4,outline);px(c,3,-31,3,4,outline);px(c,-6,-31,1,1,'#fef8df');px(c,3,-31,1,1,'#fef8df');px(c,-1,-27,2,2,'#9a646b');px(c,-2,-24,4,1,outline);px(c,-13,-25,5,1,outline);px(c,8,-25,5,1,outline)
 }else{
   const fx=side*4,sx=side*7;
   px(c,side>0?0:-7,-27,7,5,hi);px(c,fx-1,-31,3,4,outline);px(c,fx-1,-31,1,1,'#fef8df');px(c,sx,-26,3,2,'#a06a6d');px(c,side>0?8:-12,-24,4,1,outline);px(c,side>0?1:-5,-23,4,1,outline);px(c,-side*7-1,-26,3,2,'#d38e87')
 }
 // Individual accessories help identify the chosen character even in a team.
 if(role===0){px(c,-10,-36,20,3,team.light);px(c,-2,-39,4,3,'#f8dc75');px(c,-1,-38,2,2,'#ffefba')}
 if(role===1){px(c,-10,-36,20,3,'#f4ad70');px(c,-2,-36,4,3,'#fff0ae')}
 if(role===2){px(c,-11,-34,4,5,team.light);px(c,8,-34,3,5,team.light);px(c,9,-22,4,3,team.light)}
 if(role===3){px(c,-7,-18,14,4,team.shade);px(c,-2,-18,4,4,'#f3e7b0')}
 if(role===4){px(c,-8,-31,16,3,outline);px(c,-7,-30,5,1,'#a4d5d2');px(c,2,-30,5,1,'#a4d5d2')}
 if(role>=5){px(c,-11,-36,22,2,team.light);px(c,-1,-35,2,2,team.shade)}
 c.restore();
}
function seeded(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function makeScenery(c,teamA,teamB){
 const rand=seeded(90315);
 px(c,0,0,W,H,'#6e975c');
 // Upper forest canopy and hill silhouettes.
 px(c,0,0,W,79,'#4a7259');px(c,0,0,W,13,'#385c50');
 for(let x=-12;x<W;x+=28){
   let y=3+rand()*17;px(c,x,y,35,27,'#2f5b4c');px(c,x+4,y-3,26,30,'#4a7655');px(c,x+9,y-5,16,30,'#638b56');px(c,x+13,y,10,13,'#79a16a');px(c,x+5,y+20,25,5,'#406e50')
 }
 // Raised wooden bleachers with individual tiny cat spectators.
 px(c,31,15,738,57,'#455e51');px(c,35,18,730,51,'#a28b65');px(c,35,19,730,2,'#c7af83');
 for(let j=0;j<3;j++){let y=22+j*14;px(c,35,y,730,14,j%2?'#917e5c':'#b4a075');px(c,35,y,730,2,'#d5bd8c');px(c,35,y+12,730,2,'#6e634c');
   for(let x=42;x<755;x+=13){if(rand()<.24)continue;let f=['#f0d7ad','#abbdca','#ca8f63','#efe8d5','#656b76'][Math.floor(rand()*5)],sh=['#c0ad70','#86b8b4','#dc886e','#8e9dc8','#a9cc8d'][Math.floor(rand()*5)];px(c,x,y+4,8,6,'#46504a');px(c,x+1,y+3,6,5,f);px(c,x+1,y+1,2,3,f);px(c,x+5,y+1,2,3,f);px(c,x+1,y+8,6,3,sh);px(c,x+2,y+5,1,1,'#343a39');px(c,x+5,y+5,1,1,'#343a39')}
 }
 for(let x=35;x<770;x+=72){px(c,x,17,4,54,'#54645a');px(c,x+1,19,1,48,'#e3c799')}
 px(c,26,68,748,4,'#394e48');px(c,26,72,748,3,'#c6d9a0');
 // Path and planted grass texture.
 for(let i=0;i<3800;i++){let x=rand()*W,y=76+rand()*374;px(c,x,y,1+Math.floor(rand()*4),1,['#7ba366','#648858','#83a966','#5c8957'][i%4])}
 // A single connected grass court: one outline and one shared center line, with no center aisle.
 const f0=FIELD[0],f1=FIELD[1];
 px(c,29,75,742,300,'#597953');px(c,32,77,736,296,'#b6a16c');px(c,36,80,728,290,'#c8b67e');
 for(let i=0;i<1350;i++){let x=36+rand()*728,y=80+rand()*290;px(c,x,y,1+rand()*3,1,['#d0bd86','#b8a970','#dfc990'][i%3])}
 px(c,f0.l-2,f0.t-2,f1.r-f0.l+4,f0.b-f0.t+4,'#f0e9b2');
 px(c,f0.l+1,f0.t+1,f1.r-f0.l-1,f0.b-f0.t-1,'#8eaf68');
 for(let x=f0.l+1;x<f1.r;x+=32)px(c,x,f0.t+1,Math.min(16,f1.r-x),f0.b-f0.t-1,'#84a564');
 for(let i=0;i<3000;i++){let x=f0.l+3+rand()*(f1.r-f0.l-6),y=f0.t+3+rand()*(f0.b-f0.t-6);px(c,x,y,1+rand()*3,1,['#8eae6d','#779b5f','#9cbb75','#87a85f'][i%4])}
 for(let s=0;s<2;s++){
   const f=FIELD[s],t=s?teamB:teamA;
   for(let y=f.t+13;y<f.b-8;y+=12)px(c,s?f.l+58:f.r-60,y,2,5,'#d6dba1');
   let cx=(f.l+f.r)/2,cy=(f.t+f.b)/2;
   ellipse(c,cx,cy+6,22,16,'#c3d38b55');ellipse(c,cx-18,cy-14,7,9,'#c3d38b55');ellipse(c,cx-6,cy-20,7,9,'#c3d38b55');ellipse(c,cx+7,cy-20,7,9,'#c3d38b55');ellipse(c,cx+19,cy-13,7,9,'#c3d38b55');
   const op=FIELD[1-s],outer=[{x:(op.l+op.r)/2,y:83,rx:(op.r-op.l)/2-17,ry:9},{x:s===0?op.r+15:op.l-15,y:224,rx:9,ry:104},{x:(op.l+op.r)/2,y:365,rx:(op.r-op.l)/2-17,ry:8}];
   for(const a of outer){c.strokeStyle=t.shade+'a0';c.lineWidth=1;c.setLineDash([3,4]);c.strokeRect(a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2);c.setLineDash([]);px(c,a.x-4,a.y-2,8,4,t.color)}
 }
 px(c,399,f0.t,2,f0.b-f0.t,'#f3edbe');
 ellipse(c,400,224,13,10,null,'#f3edbe',1.5);
 for(let x of [46,736]){px(c,x,57,3,23,'#e0d0a5');px(c,x+1,58,2,23,'#fff0c2');let team=x<100?teamA:teamB;poly(c,[[x+3,57],[x+20,62],[x+3,68]],team.color);px(c,x+3,58,9,1,team.light)}
 // Bottom club benches and gardens.
 px(c,34,373,732,4,'#4c6d51');px(c,37,377,726,19,'#c6ac77');px(c,37,377,726,3,'#eed39c');for(let x=38;x<757;x+=31){px(c,x,381,28,11,'#a48e64');px(c,x,381,27,1,'#d1b781')}
 for(let s=0;s<2;s++){let t=s?teamB:teamA,x=s?444:88;px(c,x,381,268,13,'#425e58');px(c,x+2,383,264,9,t.shade);label(c,t.en,x+134,390,t.light,9,'#394c4b')}
 for(let x of [-13,778])for(let j=0;j<7;j++){let y=94+j*48;px(c,x,y,35,35,'#547a52');px(c,x+3,y+1,29,30,'#759c64');for(let i=0;i<9;i++){let a=x+5+rand()*24,b=y+4+rand()*25;px(c,a,b,4,3,['#ebc17e','#ffe4a8','#c3d99c','#d59687'][i%4]);px(c,a+1,b+1,2,1,'#75965b')}}
 px(c,0,407,W,43,'#567d58');for(let x=-5;x<W;x+=24){let y=420+rand()*8;px(c,x,y,26,25,'#41694d');px(c,x+3,y-6,20,26,'#6c995e');px(c,x+8,y-8,12,22,'#86ac64');px(c,x+11,y-3,5,5,'#aac586')}
}
function drawPortrait(canvas,team,role=0){
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);const w=canvas.width,h=canvas.height;
 px(c,0,0,w,h,'#2a464b');px(c,2,2,w-4,h-4,team.shade);px(c,3,3,w-6,h-6,team.color);for(let i=0;i<w;i+=7)px(c,i,3,2,h-6,team.light+'30');
 const scale=Math.min(w/38,h/47);ellipse(c,w/2,h*.89,11*scale,3*scale,'#243f3b66');catSprite(c,w/2,h*.88,team,role,Math.PI/2,0,false,scale,{portrait:true})
}
function drawHero(canvas){
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;const w=canvas.width,h=canvas.height;px(c,0,0,w,h,'#85a966');px(c,0,0,w,35,'#4a7357');
 for(let i=0;i<9;i++){let x=i*38-6;px(c,x,4,32,32,'#38674d');px(c,x+4,0,24,30,'#5b8b57');px(c,x+12,6,12,21,'#78a262')}
 for(let x=0;x<w;x+=23)px(c,x,35,11,h-35,'#789f60');px(c,8,39,w-16,2,'#e9e7b1');px(c,8,129,w-16,2,'#e9e7b1');px(c,8,39,2,92,'#e9e7b1');px(c,w-10,39,2,92,'#e9e7b1');px(c,159,40,2,90,'#e9e7b1');ellipse(c,160,87,23,15,null,'#e9e7b1',1);
 const sprites=[{x:43,y:95,t:0,r:1,d:0,s:.96},{x:94,y:123,t:2,r:3,d:0,s:1.06},{x:244,y:100,t:1,r:0,d:Math.PI,s:1.08},{x:286,y:125,t:3,r:4,d:Math.PI,s:.95}];
 for(const p of sprites){ellipse(c,p.x,p.y+2,13*p.s,4*p.s,'#294d3c55');catSprite(c,p.x,p.y,TEAM[p.t],p.r,p.d,0,false,p.s,{})}
 poly(c,[[133,77],[151,82],[171,84],[182,86],[170,90],[149,87]],'#ffe3a2aa');ellipse(c,189,87,6,6,'#f3b660','#704f44',1);px(c,185,83,4,2,'#fff2c0');
}
class Renderer{
 constructor(canvas,game){this.canvas=canvas;this.c=canvas.getContext('2d');this.c.imageSmoothingEnabled=false;this.game=game;this.bg=document.createElement('canvas');this.bg.width=W;this.bg.height=H;this.teamKey=''}
 draw(alpha=1){
   let g=this.game,c=this.c,key=g.team+':'+g.rival;if(key!==this.teamKey){this.teamKey=key;makeScenery(this.bg.getContext('2d'),TEAM[g.team],TEAM[g.rival])}
   const portrait=!!g.viewPortrait;
   c.save();if(g.shake>0)c.translate(Math.round(Math.sin(g.clock*140)*2),Math.round(Math.cos(g.clock*110)*1.5));
   if(portrait)px(c,0,0,H,W+PORTRAIT_PAD*2,'#567d58');
   c.save();if(portrait){c.translate(H,PORTRAIT_PAD);c.rotate(Math.PI/2)}c.drawImage(this.bg,0,0);
   // Outline indicators, animated aim arrow and target zones.
   const b=g.ball,p=g.active;
   if(p&&b.holder===p.id){let dx=Math.cos(p.dir),dy=Math.sin(p.dir),q=g.opponents(p).filter(q=>Math.abs(turn(p.dir,Math.atan2(q.y-p.y,q.x-p.x)))<.25).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(q)ellipse(c,q.x,q.y,15,7,null,'#f8e5a4',1);
     for(let i=0;i<12;i++){let d=18+i*10,xx=p.x+dx*d,yy=p.y+dy*d;if(xx<BOUNDS.l||xx>BOUNDS.r||yy<BOUNDS.t||yy>BOUNDS.b)break;px(c,xx-1,yy-1,i%3===0?3:2,2,i%2?'#fff0ae':'#d8ecaf')}
   }
   c.restore();
   for(const q of g.players.slice().sort((a,b)=>portrait?a.x-b.x:a.y-b.y)){
     const {x,y}=viewPoint(q.px+(q.x-q.px)*alpha,q.py+(q.y-q.py)*alpha,portrait),t=g.teamInfo(q),chosen=q.id===g.selected&&q.side===0;
     if(!q.alive){px(c,x-6,y,12,2,'#637f53');continue}
     ellipse(c,x,y+3,13,5,'#284b3e60');
     if(q.outer){ellipse(c,x,y+1,15,7,null,t.shade,1);ellipse(c,x,y+1,16,8,null,t.color,1)}
     if(q.boost>0)for(let i=0;i<4;i++)px(c,x-18+i*4,y+3+(i%2)*2,2,1,t.effect);
     if(q.slow>0)ellipse(c,x,y,15,7,null,'#a9efff',2);
     if(q.shield>0){ellipse(c,x,y-13,18,24,null,'#e7ffb6',2);ellipse(c,x,y-13,21,27,null,'#f0ffb955',1)}
     if(q.catchWindow>0){ellipse(c,x,y-12,19,23,null,'#defbb7',2);ellipse(c,x,y-12,22,26,null,'#c7ffd077')}
     if(chosen){ellipse(c,x,y+2,16,8,null,'#fff4ad',2)}
     if(b.holder===q.id)ellipse(c,x,y+2,15,7,null,'#ffec98',2);
     catSprite(c,x,y,t,q.role,q.dir+(portrait?Math.PI/2:0),q.walk,len(q.vx,q.vy)>5,1,{holding:b.holder===q.id,wind:q.wind});
     if(chosen){poly(c,[[x-5,y-53],[x+5,y-53],[x,y-46]],'#fff5ad');px(c,x-3,y-54,6,1,'#fffbe0');if(q.gauge>=99.999)label(c,'★',x+15,y-40,t.light,13)}
     else if(q.gauge>=99.999){px(c,x+10,y-39,3,3,t.light);px(c,x+11,y-40,1,5,t.light)}
     if(q.outer)px(c,x-2,y+10,4,2,t.color);
     if(chosen&&q.cooldown>0){px(c,x-11,y+9,22,2,'#345451');px(c,x-11,y+9,22*(1-q.cooldown),2,'#d4f2b2')}
     if(b.holder===q.id&&chosen&&g.charging){px(c,x-17,y-62,34,6,'#263e3e');px(c,x-16,y-61,32*g.charge,4,g.charge>=.95?'#ffca74':'#cfe9a8')}
   }
   this.ball(alpha,portrait);
   for(const p of g.particles){const v=viewPoint(p.x,p.y,portrait);px(c,v.x,v.y,p.size,p.size,p.color)}
   for(const f of g.floaters){const v=viewPoint(f.x,f.y,portrait);label(c,f.text,v.x,v.y,f.color,12)}
   if(g.flash>0){c.fillStyle='#ffdbbd22';c.fillRect(0,0,this.canvas.width,this.canvas.height)}
   if(g.mode==='playing'&&g.countdown>0){const center=this.canvas.width/2,top=portrait?this.canvas.height/2-36:111;label(c,g.countdown>.55?Math.ceil(g.countdown-.55):'GO!',center,top,'#fff0a9',32);label(c,'GET THE BALL',center,top+15,'#f6e8bb',10)}
   c.restore()
 }
 ball(alpha,portrait=false){
   const g=this.game,b=g.ball,c=this.c;let x=b.prevX+(b.x-b.prevX)*alpha,y=b.prevY+(b.y-b.prevY)*alpha;
   if(b.state==='held'){x=b.x;y=b.y}
   ({x,y}=viewPoint(x,y,portrait));const groundY=y;const vx=portrait?-b.vy:b.vx,vy=portrait?b.vx:b.vy;
   const z=b.state==='held'?14:b.state==='loose'?3:10+Math.sin(clamp(b.ttl,0,3)*3)*3;
   let t=b.owner===null?null:TEAM[b.owner?g.rival:g.team],effect=b.skill?t.effect:'#ffcc83';
   if(b.state==='shot'||b.state==='pass'){
     for(let i=b.trail.length-1;i>=0;i--){let p=viewPoint(b.trail[i].x,b.trail[i].y,portrait),r=Math.max(1,(b.skill?6:4)-i*.32);ellipse(c,p.x,p.y-z,r,r*.75,b.state==='pass'?'#e8f3b28a':effect+(b.skill?'a0':'75'))}
     if(b.skill){
       const a=Math.atan2(vy,vx);let tx=x-Math.cos(a)*11,ty=y-z-Math.sin(a)*11;
       poly(c,[[tx,ty],[tx-Math.cos(a)*19+Math.sin(a)*8,ty-Math.sin(a)*19-Math.cos(a)*8],[tx-Math.cos(a)*13,ty-Math.sin(a)*13],[tx-Math.cos(a)*24-Math.sin(a)*5,ty-Math.sin(a)*24+Math.cos(a)*5]],effect);
       ellipse(c,x,y-z,b.kind==='star'?12:9,b.kind==='star'?9:7,null,effect,2);
       if(t?.element==='불꽃'){
         const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,flicker=Math.sin(g.clock*35)*4;
         for(let i=0;i<4;i++){let xx=x-dx*(13+i*7),yy=y-z-dy*(13+i*7),w=8-i;poly(c,[[xx+nx*w,yy+ny*w],[xx-dx*(12+flicker)+nx*2,yy-dy*(12+flicker)+ny*2],[xx-nx*w,yy-ny*w]],i%2?'#ffca65':'#ff7549')}
         ellipse(c,x-dx*6,y-z-dy*6,8,5,'#fff1a2a0')
       }
       if(t?.element==='번개'){c.strokeStyle='#fff5e7';c.lineWidth=2;c.beginPath();c.moveTo(x-10,y-z-5);c.lineTo(x-16,y-z-10);c.lineTo(x-13,y-z-15);c.lineTo(x-23,y-z-18);c.stroke();px(c,x+8,y-z+4,3,2,effect)}
       if(t?.element==='얼음'){for(let i=0;i<4;i++){let xx=x+Math.cos(i*Math.PI/2+g.clock*2)*12,yy=y-z+Math.sin(i*Math.PI/2+g.clock*2)*12;px(c,xx-2,yy,5,1,'#d6f6ff');px(c,xx,yy-2,1,5,'#d6f6ff')}}
       if(t?.element==='바람'){for(let i=0;i<3;i++){let a2=g.clock*8+i*2.1,xx=x+Math.cos(a2)*15,yy=y-z+Math.sin(a2)*11;poly(c,[[xx-3,yy],[xx,yy-4],[xx+4,yy-1],[xx+1,yy+3]],i%2?'#d8ef99':'#8fce8d')}}
     }
   }
   ellipse(c,x,y+3,7,3,'#294b3d60');y-=z;
   px(c,x-5,y-4,10,8,'#73483c');px(c,x-4,y-5,8,10,'#73483c');px(c,x-4,y-3,8,6,'#efab59');px(c,x-3,y-4,6,8,'#efab59');px(c,x-3,y-3,4,2,'#fff1aa');px(c,x+2,y-1,2,4,'#af6c48');px(c,x-3,y+2,4,1,'#b26b45');px(c,x-1,y+3,4,1,'#b26b45');
   if(b.state==='loose'){ellipse(c,x,groundY+2,10+Math.sin(g.clock*4)*2,6,null,'#fff1b5',1)}
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={DodgeGame,TEAM,ROLES,FIELD,BOUNDS,roleBounds,project,segmentDistance,viewPoint,worldPoint};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),g=new DodgeGame({infieldCount:5}),renderer=new Renderer($('game'),g);
 let chosenTeam=0,difficulty='normal',chosenFormat=5,sound=false,audio=null,last=performance.now(),acc=0,uiTime=0,previousSelection='',previousTeam='',previousMode='',lastHint='';
 const STEP=1/120;
 const TUTORIAL_KEY='greenCourtTutorial:v2.1';
 let tutorialSeen=false;
 try{tutorialSeen=window.localStorage?.getItem(TUTORIAL_KEY)==='done'}catch(e){}
 const lessons=[
   ['이동 연습','PC: 방향키로 이동. 모바일: 경기장 위를 원하는 방향으로 드래그하세요.'],
   ['공 획득','공 가까이 이동하면 자동으로 잡습니다.'],
   ['패스 연습','PC: 방향을 맞추고 X. 모바일: 패스할 아군을 탭하세요. 공을 받으면 자동 교대됩니다.'],
   ['공격과 스킬','PC: Space를 길게 누른 후 떼기. 모바일: 상대 또는 빈 코트를 길게 누른 후 떼기.'],
   ['캐치 연습','공이 가까워질 때 PC: Z. 모바일: 조종 중인 고양이 또는 빈 코트를 탭하세요. 실패해도 재시도합니다.']
 ];
 function markTutorialSeen(){tutorialSeen=true;try{window.localStorage?.setItem(TUTORIAL_KEY,'done')}catch(e){}}

 function beep(kind){
   if(!sound)return;
   try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
     const map={start:[440,610,.17,'triangle'],throw:[350,130,.13,'sine'],pass:[480,720,.11,'triangle'],passReceive:[580,850,.12,'triangle'],pickup:[450,620,.10,'sine'],hit:[180,64,.18,'square'],catch:[430,880,.21,'triangle'],dodge:[330,500,.07,'sine'],skill:[420,1040,.35,'triangle'],roundEnd:[340,770,.35,'triangle'],switch:[470,530,.07,'sine'],block:[140,440,.12,'triangle']},m=map[kind];if(!m)return;
     const o=audio.createOscillator(),v=audio.createGain(),n=audio.currentTime;o.type=m[3];o.frequency.setValueAtTime(m[0],n);o.frequency.exponentialRampToValueAtTime(m[1],n+m[2]);v.gain.setValueAtTime(.045,n);v.gain.exponentialRampToValueAtTime(.0001,n+m[2]);o.connect(v);v.connect(audio.destination);o.start(n);o.stop(n+m[2])
   }catch(e){}
 }
 drawHero($('heroCanvas'));
 const cards=TEAM.map((team,i)=>{
   const btn=document.createElement('button');btn.className='teamCard'+(i===chosenTeam?' active':'');btn.type='button';btn.dataset.team=String(i);btn.style.setProperty('--team',team.light);btn.setAttribute('aria-pressed',String(i===chosenTeam));
   btn.innerHTML='<canvas width="56" height="56" aria-hidden="true"></canvas><strong>'+team.name+'</strong><span class="breed">'+team.breed+'</span><span class="ability">'+team.description+'</span>';
   $('teamCards').append(btn);drawPortrait(btn.querySelector('canvas'),team,0);btn.addEventListener('click',()=>{chosenTeam=i;for(const c of cards){c.classList.toggle('active',c===btn);c.setAttribute('aria-pressed',String(c===btn))}beep('switch')});return btn
 });
 function showMatch(){
   cancelGesture();   $('lobby').hidden=true;$('match').hidden=false;$('overlay').hidden=true;$('home').hidden=false;$('pause').disabled=false;$('pause').textContent='Ⅱ 정지';
   previousTeam='';previousSelection='';previousMode='';lastHint='';acc=0;last=performance.now();updateUI(true);setOrientation();$('game').focus({preventScroll:true})
 }
 function beginMatch(){g.infieldCount=chosenFormat;g.start(chosenTeam,null,difficulty);showMatch()}
 function beginTutorial(){g.infieldCount=chosenFormat;g.beginTraining(chosenTeam,null,difficulty);showMatch()}
 function start(){if(tutorialSeen)beginMatch();else beginTutorial()}
 function completeTraining(){markTutorialSeen();beginMatch()}
 function showLobby(){cancelGesture();g.lobby();$('trainingPanel').hidden=true;$('lobby').hidden=false;$('match').hidden=true;$('home').hidden=true;$('pause').disabled=true;$('pause').textContent='Ⅱ 정지';$('overlay').hidden=true;lastHint='';setOrientation()}
 function dialog(kicker,title,description,primary,fn,secondary){
   $('dialog').innerHTML='<div class="kicker">'+kicker+'</div><h2>'+title+'</h2><p>'+description+'</p><div class="actionsRow"><button class="primary" id="dialogPrimary">'+primary+'</button>'+(secondary?'<button class="secondary" id="dialogSecondary">'+secondary+'</button>':'')+'</div>';
   $('overlay').hidden=false;$('dialogPrimary').onclick=fn;if(secondary)$('dialogSecondary').onclick=showLobby
 }
 function modeChanged(){
   if(previousMode===g.mode)return;previousMode=g.mode;
   if(g.mode==='paused'){$('pause').textContent='▶ 계속';dialog('TIME OUT','잠깐 쉬어가기','선수와 스킬 상태는 그대로 유지됩니다.','계속하기',()=>g.pause(),'팀 선택')}
   else if(g.mode==='playing'){$('pause').textContent='Ⅱ 정지';$('overlay').hidden=true}
   else if(g.mode==='trainingend'){markTutorialSeen();$('pause').disabled=true;$('trainingPanel').hidden=true;dialog('TRAINING COMPLETE','튜토리얼 완료!','이제 경기에 도전하세요.','경기 시작',completeTraining,'팀 선택')}
   else if(g.mode==='roundend'||g.mode==='matchend'){
     let match=g.mode==='matchend',winner=g.score[0]===2?TEAM[g.team]:TEAM[g.rival];
     $('pause').disabled=true;
     if(match)dialog('FINAL SCORE '+g.score.join(' : '),(g.score[0]===2?'🏆 ':'')+winner.name+' 승리!',g.roundReason+' · 공격 '+g.stats.hits+' / 캐치 '+g.stats.catches+' / 패스 '+g.stats.passes+' / 스킬 '+g.stats.skills,'다시 경기',()=>{g.start(chosenTeam,g.rival,difficulty);showMatch()},'팀 선택');
     else dialog('ROUND '+g.round+' COMPLETE','라운드 종료',g.roundReason+' · '+g.score.join(' : '),'다음 라운드',()=>{g.nextRound();$('pause').disabled=false;previousMode='';updateUI(true)},'팀 선택')
   }
 }
 function updateUI(force=false){
   if(g.mode==='menu')return;modeChanged();
   const practice=g.training&&g.mode!=='trainingend';$('trainingPanel').hidden=!practice;
   if(practice){const step=Math.min(4,g.training.step);$('trainingProgress').textContent='연습 '+(step+1)+' / 5';$('trainingTitle').textContent=lessons[step][0];$('trainingText').textContent=lessons[step][1]}

   const key=g.team+':'+g.rival;if(key!==previousTeam){
     previousTeam=key;$('yourName').textContent=TEAM[g.team].name;$('rivalName').textContent=TEAM[g.rival].name;drawPortrait($('yourIcon'),TEAM[g.team]);drawPortrait($('rivalIcon'),TEAM[g.rival])
   }
   function lives(side,id,team){let n=g.live(side).length;$(id).innerHTML=Array.from({length:g.infieldCount},(_,i)=>'<span class="life '+(i<n?'':'out')+'" style="--life:'+team.light+'" aria-hidden="true"></span>').join('');$(id).setAttribute('aria-label','내야 '+n+'명 생존')}
   lives(0,'yourLives',TEAM[g.team]);lives(1,'rivalLives',TEAM[g.rival]);
   $('roundLabel').textContent=practice?'튜토리얼':'ROUND '+g.round+' · '+Math.max(0,Math.ceil(g.remaining))+'s';$('score').textContent=g.score.join(' : ');$('roundDots').textContent='3판 2선승';
   const p=g.active;if(p){
     let sel=String(p.id)+':'+g.team;if(previousSelection!==sel){previousSelection=sel;drawPortrait($('selectedIcon'),TEAM[g.team],p.role);$('playerName').textContent=ROLES[p.role].name;$('roleBadge').textContent=ROLES[p.role].role;$('skillName').textContent=ROLES[p.role].skill+' · '+ROLES[p.role].desc}
     $('skillFill').style.width=p.gauge+'%';$('skillPct').textContent=Math.floor(p.gauge)+'%';$('skillGauge').setAttribute('aria-valuenow',String(Math.floor(p.gauge)));$('skillGauge').classList.toggle('ready',p.gauge>=99.999);
     let hint;
     if(practice)hint='<strong>연습 중</strong>';
     else if(g.countdown>0)hint='<strong>READY</strong>';
     else if(g.ball.holder===p.id)hint=p.gauge>=99.999?'<strong>★ 스킬 준비 완료!</strong>':'<strong>공 보유</strong>';
     else if(g.ball.state==='held'&&g.ball.owner===0)hint='<strong>우리 팀 공</strong>';
     else if(g.ball.state==='loose')hint=g.ball.returning?'<strong>공 복귀</strong>':'<strong>루즈볼</strong>';
     else hint='<strong>수비 중</strong>';
     if(hint!==lastHint){lastHint=hint;$('hint').innerHTML=hint}
   }
   $('hitCount').textContent=g.stats.hits;$('catchCount').textContent=g.stats.catches;$('passCount').textContent=g.stats.passes;fitCourt();
 }
 $('start').onclick=start;$('tutorial').onclick=beginTutorial;$('trainingSkip').onclick=completeTraining;$('pause').onclick=()=>g.pause();$('home').onclick=showLobby;
 $('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♪ ON':'♪ OFF';$('sound').setAttribute('aria-label',sound?'소리 끄기':'소리 켜기');beep('switch')};
 document.querySelectorAll('[data-format]').forEach(btn=>{btn.onclick=()=>{chosenFormat=Number(btn.dataset.format);$('infieldBadge').textContent=chosenFormat+'인 내야';document.querySelectorAll('[data-format]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});beep('switch')}});
 document.querySelectorAll('[data-level]').forEach(btn=>{btn.onclick=()=>{difficulty=btn.dataset.level;document.querySelectorAll('[data-level]').forEach(b=>b.classList.toggle('active',b===btn));beep('switch')}});
 const supported=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyX','KeyZ','KeyC','Escape','KeyP']);
 window.addEventListener('keydown',e=>{if(!supported.has(e.code)||g.mode==='menu')return;if(e.code==='Space'&&g.mode!=='playing'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();g.press(e.code)},{passive:false});
 window.addEventListener('keyup',e=>{if(supported.has(e.code)&&g.mode!=='menu'){e.preventDefault();g.releaseKey(e.code)}},{passive:false});
 window.addEventListener('blur',()=>{cancelGesture();g.clearInput();if(g.mode==='playing'&&(document.hidden||!isPhoneViewport()))g.pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();if(g.mode==='playing')g.pause()}});
 // Touch-only input on the court; keyboard and mouse retain their previous behavior.
 const court=$('game');let gesture=null,forcedLandscape=false,lastViewport='';
 function viewportSize(){
   const v=window.visualViewport;
   // visualViewport reflects the area actually visible inside an iOS browser or embedded browser.
   return {width:Math.max(1,Math.floor(v?.width||window.innerWidth||800)),height:Math.max(1,Math.floor(v?.height||window.innerHeight||450)),left:v?.offsetLeft||0,top:v?.offsetTop||0}
 }
 function isPhoneViewport(v=viewportSize()){
   const touch=/iPhone|iPod|Android.*Mobile/i.test(window.navigator?.userAgent||'')||!!window.matchMedia?.('(pointer:coarse)').matches;
   return Math.min(v.width,v.height)<=700&&(touch||v.width<=700)
 }
 function fitCourt(){
   if(g.mode==='menu')return;
   const slot=$('arenaSlot'),arena=$('arena'),w=slot.clientWidth,h=slot.clientHeight;
   if(!(w>0&&h>0))return;
   const width=Math.floor(Math.min(w,h*16/9)),height=Math.floor(width*9/16);
   if(width>0&&height>0){const sw=width+'px',sh=height+'px';if(arena.style.width!==sw)arena.style.width=sw;if(arena.style.height!==sh)arena.style.height=sh}
 }
 function setOrientation(){
   const v=viewportSize(),playing=g.mode!=='menu',phone=isPhoneViewport(v);
   // Auto-rotate the game surface whenever a phone still reports a tall viewport.
   const rotated=playing&&phone&&v.height>v.width;
   const width=rotated?v.height:v.width,height=rotated?v.width:v.height;
   const compact=playing&&height<=600;
   const key=[playing,rotated,width,height,v.left,v.top].join(':');
   if(key!==lastViewport){cancelGesture();g.clearInput();acc=0;last=performance.now();lastViewport=key}
   forcedLandscape=rotated;
   document.body.classList.toggle('match-active',playing);
   document.body.classList.toggle('forced-landscape',rotated);
   document.body.classList.toggle('landscape-match',compact);
   const shell=$('appShell');
   if(playing){
     shell.style.setProperty('--game-width',width+'px');shell.style.setProperty('--game-height',height+'px');
     shell.style.setProperty('--game-center-x',(v.left+v.width/2)+'px');shell.style.setProperty('--game-center-y',(v.top+v.height/2)+'px');
     fitCourt()
   }
 }
 setOrientation();window.addEventListener('resize',setOrientation);
 window.addEventListener('orientationchange',setOrientation);
 window.visualViewport?.addEventListener('resize',setOrientation);
 window.visualViewport?.addEventListener('scroll',setOrientation);
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(fitCourt);observer.observe($('arenaSlot'))}
 function courtPoint(e){
   const r=court.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   const v=forcedLandscape?{x:y*W/r.height,y:(r.width-x)*H/r.width}:{x:x*W/r.width,y:y*H/r.height};
   return {x:clamp(v.x,0,W),y:clamp(v.y,0,H)}
 }
 function friendlyAt(x,y){const distance=p=>len(p.x-x,p.y-16-y);return g.players.filter(p=>p.side===0&&p.alive&&distance(p)<24).sort((a,b)=>distance(a)-distance(b))[0]}
 function validGesture(t){return t&&g.mode==='playing'&&g.countdown<=0&&t.round===g.round&&t.stage===g.training?.step}
 function cancelGesture(){
   if(gesture?.charged){g.charging=false;g.charge=0}
   gesture=null;g.touchVector=[0,0]
 }
 court.addEventListener('pointerdown',e=>{
   if(g.mode!=='playing'||g.countdown>0)return;
   const {x,y}=courtPoint(e),p=friendlyAt(x,y);
   if(e.pointerType!=='touch'&&e.pointerType!=='pen'){
     if(g.ball.holder===g.selected)g.aim(x,y);else if(!g.training&&p&&p.id!==g.selected)g.choose(p.id);return
   }
   if(gesture)return;
   e.preventDefault();try{court.setPointerCapture(e.pointerId)}catch{}
   const held=g.ball.holder===g.selected;
   gesture={id:e.pointerId,x,y,clientX:e.clientX,clientY:e.clientY,stage:g.training?.step,round:g.round,selected:g.selected,held,friend:p?.id,dragged:false,charged:false};
   if(held&&!p){g.aim(x,y);g.charging=true;g.charge=0;gesture.charged=true}
 });
 court.addEventListener('pointermove',e=>{
   const t=gesture;if(!t||t.id!==e.pointerId)return;
   e.preventDefault();if(!validGesture(t)){cancelGesture();return}
   const dx=e.clientX-t.clientX,dy=e.clientY-t.clientY;
   if(!t.dragged&&len(dx,dy)>9){t.dragged=true;if(t.charged){g.charging=false;g.charge=0;t.charged=false}}
   if(t.dragged){g.touchVector=len(dx,dy)>5?(forcedLandscape?norm(dy,-dx):norm(dx,dy)):[0,0]}
 });
 court.addEventListener('pointerup',e=>{
   const t=gesture;if(!t||t.id!==e.pointerId)return;e.preventDefault();
   const valid=validGesture(t);gesture=null;g.touchVector=[0,0];
   if(!valid||t.dragged){if(t.charged){g.charging=false;g.charge=0}return}
   const {x,y}=courtPoint(e),p=g.active,ally=g.byId(t.friend);
   if(!p){g.charging=false;g.charge=0;return}
   if(t.held&&p.id===t.selected&&g.ball.holder===p.id){
     if(ally?.alive&&ally.id!==p.id){g.launch(p,ally.x-p.x,ally.y-p.y,.25,ally)}
     else if(!ally){g.aim(x,y);g.attack(p,Math.max(.18,g.charge))}
     g.charging=false;g.charge=0
   }else if(!t.held&&g.ball.holder!==p.id){
     if(!g.training&&ally?.alive&&ally.id!==p.id)g.choose(ally.id);
     else g.dodge(p)
   }else if(t.charged){g.charging=false;g.charge=0}
 });
 court.addEventListener('contextmenu',e=>e.preventDefault());
 for(const ev of ['pointercancel','lostpointercapture'])court.addEventListener(ev,e=>{if(gesture?.id===e.pointerId)cancelGesture()});
 function frame(now){
   let dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;acc+=dt;let stepCount=0;
   while(acc>=STEP&&stepCount<30){g.update(STEP);if(gesture&&!validGesture(gesture))cancelGesture();acc-=STEP;stepCount++}
   if(g.mode!=='menu'){renderer.draw(clamp(acc/STEP,0,1));uiTime+=dt;if(uiTime>.08||g.mode!==previousMode){updateUI();uiTime=0}}
   while(g.events.length){let event=g.events.shift();beep(event.type)}
   requestAnimationFrame(frame)
 }
 window.getGameState=()=>({...g.snapshot(),forcedLandscape});
 requestAnimationFrame(frame);
}
