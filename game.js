'use strict';
/* GREEN COURT v4.1 — original pixel cat dodgeball, no external assets. */
const W=800,H=450,PORTRAIT_PAD=10;
const viewPoint=(x,y,portrait)=>portrait?{x:H-y,y:x+PORTRAIT_PAD}:{x,y};
const worldPoint=(x,y,portrait)=>portrait?{x:y-PORTRAIT_PAD,y:H-x}:{x,y};
const FIELD=[{l:55,r:400,t:100,b:348},{l:400,r:745,t:100,b:348}];
const BOUNDS={l:36,r:764,t:77,b:372};
const TEAM=[
 {name:'치즈 플레어',en:'CHEESE FLARE',breed:'치즈 태비',element:'불꽃',description:'강력하고 빠른 불꽃 슛',color:'#e88b4c',light:'#ffe5a3',shade:'#974d45',fur:'#eeb069',furLight:'#ffe1ad',furDark:'#b96e42',mark:'#b96e42',effect:'#ff9e58',bonus:'불꽃 가속'},
 {name:'블루 프로스트',en:'BLUE FROST',breed:'러시안 블루',element:'얼음',description:'피격 주변 상대를 둔화',color:'#73a9de',light:'#d0f1f5',shade:'#3e6886',fur:'#a3b4c7',furLight:'#dce2dc',furDark:'#6d8599',mark:'#7c92a4',effect:'#a8e7ff',bonus:'서리 둔화'},
 {name:'턱시도 볼트',en:'TUXEDO VOLT',breed:'턱시도 고양이',element:'번개',description:'스킬을 더 빨리 충전',color:'#c5a4e2',light:'#f7e3fd',shade:'#6e5b93',fur:'#3c4258',furLight:'#f6ede1',furDark:'#2b3549',mark:'#f6ede1',effect:'#edd4ff',bonus:'번개 충전'},
 {name:'삼색 클로버',en:'CALICO CLOVER',breed:'삼색 고양이',element:'바람',description:'스킬 시 팀원 게이지 보너스',color:'#7abf86',light:'#e5f6ae',shade:'#43815e',fur:'#f3e5c8',furLight:'#fffae8',furDark:'#c4a988',mark:'#cc8653',effect:'#dbf7a6',bonus:'바람 응원'},
 // An original hot-blooded comeback team with its own cats and skill set.
 {name:'벵갈 스피릿',en:'BENGAL SPIRIT',breed:'벵갈 고양이',element:'투지',description:'아군이 아웃될수록 강해지는 스킬 슛',color:'#d9638c',light:'#ffd9e2',shade:'#8a3558',fur:'#d9ab6c',furLight:'#f8e2b8',furDark:'#8a5a3c',mark:'#6b4330',effect:'#ff8fb0',bonus:'역전 투지',roles:[
  {name:'하루',role:'주장',skill:'어깨동무',desc:'내야 전원에게 3초 방패',kind:'guard'},
  {name:'가온',role:'공격수',skill:'로켓 발진',desc:'날아갈수록 빨라지는 슛',kind:'accel'},
  {name:'누리',role:'기동수',skill:'파도타기 볼',desc:'상대를 밀어내는 넓은 파도',kind:'wave'},
  {name:'마루',role:'수비수',skill:'쿵쿵 볼',desc:'맞은 자리 주변 상대를 멈춤',kind:'quake'},
  {name:'새벽',role:'변칙수',skill:'달빛 커브',desc:'상대를 향해 휘어지는 공',kind:'curve'},
  {name:'별이',role:'상단 외야',skill:'은하수 볼',desc:'넓은 타격 범위의 빛나는 슛',kind:'star'},
  {name:'한결',role:'측면 외야',skill:'벽치기 대포',desc:'한 번 관통하고 벽에서 반사',kind:'pierce'},
  {name:'다온',role:'하단 외야',skill:'이어달리기',desc:'팀원 스킬 게이지 충전',kind:'relay'}
 ]},
 // An original school of martial-arts cats.
 {name:'묵향 문파',en:'INKWIND SCHOOL',breed:'샴 고양이',element:'내공',description:'스킬 슛이 적중하면 게이지 30 회복',color:'#3f8f8a',light:'#d6f3e6',shade:'#23514f',fur:'#efe1c8',furLight:'#fff6e4',furDark:'#7a5a4a',mark:'#9a7863',effect:'#7fead0',bonus:'내공 순환',roles:[
  {name:'운해',role:'장문인',skill:'산울림 기합',desc:'상대 전원을 3초간 둔화',kind:'roar'},
  {name:'무진',role:'권법가',skill:'거대 솜방망이',desc:'아주 넓은 범위의 장풍 슛',kind:'palm'},
  {name:'소소',role:'경공술사',skill:'구름 걷기',desc:'5초간 이동속도 증가',kind:'speed'},
  {name:'철산',role:'호법',skill:'금강 병풍',desc:'동료까지 막는 대형 방패',kind:'shield'},
  {name:'연화',role:'검객',skill:'초승달 검기',desc:'두 명을 더 관통하는 슛',kind:'slash'},
  {name:'비연',role:'상단 외야',skill:'별무리 암기',desc:'넓은 타격 범위의 빛나는 슛',kind:'star'},
  {name:'태풍',role:'측면 외야',skill:'용오름',desc:'주변 상대를 끌어당기는 슛',kind:'tornado'},
  {name:'청명',role:'하단 외야',skill:'기 나누기',desc:'팀원 스킬 게이지 충전',kind:'relay'}
 ]},
 // Story mode only: the neighbourhood club. The hero (role 1) gets its name and skill from the save.
 {name:'솔방울 클럽',en:'PINECONE CLUB',breed:'골목 고양이',element:'우정',description:'골목에서 자란 동네 팀',color:'#5f8f4e',light:'#f3e7bd',shade:'#3b5a35',fur:'#c9b79c',furLight:'#f7efdf',furDark:'#7d6a55',mark:'#8f7a61',effect:'#ffd977',bonus:'골목 우정',roles:[
  {name:'토리',role:'단짝',skill:'힘내자 냥',desc:'팀 전체의 게이지 충전',kind:'rally'},
  {name:'콩이',role:'주인공',skill:'꾹꾹이 슛',desc:'힘을 꾹꾹 눌러 담은 슛',kind:'power'},
  {name:'솔이',role:'우체부',skill:'빠른 배달',desc:'5초간 이동속도 증가',kind:'speed'},
  {name:'두루',role:'쌀집 막내',skill:'쌀가마 방패',desc:'동료까지 막는 대형 방패',kind:'shield'},
  {name:'깨비',role:'동네 꼬마',skill:'장난 커브',desc:'상대를 향해 휘어지는 공',kind:'curve'},
  {name:'방울',role:'문방구 주인',skill:'반짝이 볼',desc:'넓은 타격 범위의 빛나는 슛',kind:'star'},
  {name:'어묵 사장님',role:'단골 가게',skill:'꼬치 관통',desc:'한 번 관통하고 벽에서 반사',kind:'pierce'},
  {name:'구름 관장',role:'관장',skill:'호루라기',desc:'팀원 스킬 게이지 충전',kind:'relay'}
 ],coats:{
  0:{fur:'#eeb069',furLight:'#ffe1ad',furDark:'#b96e42'},2:{fur:'#8d8478',furLight:'#d8d0c2',furDark:'#5b5349'},3:{fur:'#f3ead9',furLight:'#fffaf0',furDark:'#c9b594'},
  4:{fur:'#4a4e5c',furLight:'#f1ebe0',furDark:'#30343f'},5:{fur:'#d99a78',furLight:'#fbe3d2',furDark:'#9a5f45'},6:{fur:'#a5673f',furLight:'#f3d3ae',furDark:'#6d4028'},7:{fur:'#c3ccd6',furLight:'#f6f9fb',furDark:'#8a97a6'}}}
];
const LEAGUE=6,CLUB=6; // selectable teams, and the story team after them
/* The hero's wardrobe. A look stores one index per part. */
const LOOKS={
 fur:[{name:'모래',fur:'#c9b79c',furLight:'#f7efdf',furDark:'#7d6a55'},{name:'치즈',fur:'#eeb069',furLight:'#ffe1ad',furDark:'#b96e42'},{name:'잿빛',fur:'#a3b0bd',furLight:'#e4eaee',furDark:'#66758a'},{name:'까망',fur:'#454957',furLight:'#8d93a6',furDark:'#262a35'},{name:'하양',fur:'#f7f3ea',furLight:'#ffffff',furDark:'#c4b9a6'},{name:'초코',fur:'#8a5a40',furLight:'#d9b08c',furDark:'#553425'},{name:'딸기우유',fur:'#f5b3c4',furLight:'#ffe6ec',furDark:'#c96f8a'},{name:'솜사탕',fur:'#9fd0ee',furLight:'#e6f6ff',furDark:'#5b93bd'}],
 mark:[{name:'없음'},{name:'줄무늬',mark:'stripe'},{name:'턱시도',mark:'tuxedo'},{name:'삼색',mark:'calico'},{name:'샴',mark:'siam'},{name:'눈 점박이',mark:'patch'},{name:'이마 하트',mark:'heart'}],
 eye:[{name:'까만 눈'},{name:'초록 눈',eye:'#4fae5c'},{name:'파란 눈',eye:'#4a92d9'},{name:'금색 눈',eye:'#e0a020'},{name:'보라 눈',eye:'#9a64d0'}],
 acc:[{name:'머리띠',acc:'band'},{name:'없음'},{name:'리본',acc:'ribbon'},{name:'동글 안경',acc:'glasses'},{name:'선글라스',acc:'shades'},{name:'왕관',acc:'crown'},{name:'꽃',acc:'flower'},{name:'밀짚모자',acc:'straw'},{name:'냄비',acc:'pot'},{name:'어묵 꼬치',acc:'oden'}],
 wear:[{name:'솔방울 초록',color:'#5f8f4e',light:'#f3e7bd',shade:'#3b5a35'},{name:'노을 주황',color:'#e8834a',light:'#ffe9c4',shade:'#974d2f'},{name:'바다 파랑',color:'#4f8fc9',light:'#dff1fb',shade:'#2f5a86'},{name:'포도 보라',color:'#8f6cc0',light:'#eee0fb',shade:'#5a4085'},{name:'딸기 빨강',color:'#d9555f',light:'#ffe0dc',shade:'#8c2f3c'},{name:'병아리 노랑',color:'#efc23f',light:'#fff6cf',shade:'#a77c1d'},{name:'밤하늘 검정',color:'#3d4358',light:'#cfd6ea',shade:'#232838'},{name:'핑크 요정',color:'#ee8fb4',light:'#fff0f6',shade:'#a9507a'}]
};
const lookIndex=(look,part)=>{const i=look?.[part];return Number.isInteger(i)&&i>=0&&i<LOOKS[part].length?i:0};
function lookCoat(look){const p=k=>LOOKS[k][lookIndex(look,k)],{color,light,shade}=p('wear'),{fur,furLight,furDark}=p('fur');return {...TEAM[CLUB],color,light,shade,fur,furLight,furDark,look:{mark:p('mark').mark,eye:p('eye').eye,acc:p('acc').acc}}}
for(const [role,coat] of Object.entries(TEAM[CLUB].coats))TEAM[CLUB].coats[role]={...TEAM[CLUB],...coat};
// Story characters who never play: the florist, the rocker, the fan and the visitor.
Object.assign(TEAM[CLUB].coats,{1:lookCoat({}),8:lookCoat({fur:4,mark:3,eye:1,acc:6,wear:7}),9:lookCoat({fur:3,eye:3,acc:4,wear:6}),10:lookCoat({fur:1,mark:1,acc:3,wear:5}),
 11:{...lookCoat({acc:8,wear:6}),fur:'#8fdc8a',furLight:'#d8ffcf',furDark:'#4a9a55',look:{eye:'#1f2a4a',acc:'antenna'}}});
const ROLES=[
 {name:'모모',role:'주장',skill:'응원 파동',desc:'팀 전체의 게이지 충전',kind:'rally'},
 {name:'치치',role:'공격수',skill:'혜성 슛',desc:'강력한 고속 슛',kind:'power'},
 {name:'나비',role:'기동수',skill:'질풍 달리기',desc:'5초간 이동속도 증가',kind:'speed'},
 {name:'루루',role:'수비수',skill:'수호 방패',desc:'동료까지 막는 대형 방패',kind:'shield'},
 {name:'보리',role:'변칙수',skill:'커브 볼',desc:'상대를 향해 휘어지는 공',kind:'curve'},
 {name:'쿠키',role:'상단 외야',skill:'별똥별',desc:'넓은 타격 범위의 빛나는 슛',kind:'star'},
 {name:'토토',role:'측면 외야',skill:'리바운드 캐논',desc:'한 번 관통하고 벽에서 반사',kind:'pierce'},
 {name:'미미',role:'하단 외야',skill:'릴레이',desc:'팀원 스킬 게이지 충전',kind:'relay'}
];
const roleInfo=(team,role)=>(TEAM[team].roles||ROLES)[role];
// Skills that help the team directly and therefore work without the ball.
const SUPPORT=new Set(['speed','shield','rally','relay','guard','roar']);
// The big shield: half its length, distance from the caster, seconds, and hits it can take.
/* Opposing AI per difficulty: run speed, seconds holding the ball, aim error in radians,
   the chance to react to an incoming throw, the chance to spend a full gauge on a throw,
   and how many times per second it considers a support skill while one would help. */
const LEVELS={easy:{speed:54,hold:2.7,error:.55,react:.07,special:.3,support:.12},normal:{speed:80,hold:1.4,error:.24,react:.32,special:1,support:.7},hard:{speed:104,hold:.8,error:.08,react:.62,special:1,support:2.5},
 story1:{speed:50,hold:2.8,error:.6,react:.06,special:.2,support:.08},story2:{speed:60,hold:2.4,error:.48,react:.12,special:.5,support:.2},story3:{speed:68,hold:2.1,error:.4,react:.22,special:.6,support:.3},
 story4:{speed:74,hold:1.8,error:.32,react:.27,special:.8,support:.45},story5:{speed:82,hold:1.5,error:.24,react:.34,special:1,support:.7}};
// Loose balls: AI chase multiplier, pickup reach, and when a stuck or ignored ball starts to roll.
const LOOSE={chase:1.6,reach:29,rescue:.4,roll:2.2,rescueSpeed:150,rollSpeed:150,outerRun:165};
const HIT_WORDS={power:'콰앙!',accel:'슈우웅 쾅!',curve:'휘릭 퍽!',star:'반짝 펑!',pierce:'푸슉!',wave:'촤아악!',quake:'쿠궁!',palm:'꾸우욱!',slash:'서걱!',tornado:'휘오오!'};
const WALL={half:80,gap:30,life:6,hp:3};
const DASH_SPEED=340,DASH_TIME=.25;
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
const isOutside=b=>b.x<FIELD[0].l||b.x>FIELD[1].r||b.y<FIELD[0].t||b.y>FIELD[0].b;
function canCollect(p,b){
 return p.alive&&(isOutside(b)?p.outer:(!b.kickoff||!p.outer))
}
function makeBall(x=400,y=224){return {x,y,prevX:x,prevY:y,vx:0,vy:0,state:'loose',holder:null,owner:null,shooter:null,target:null,ttl:0,lock:0,looseTime:0,returning:false,kickoff:true,charge:0,skill:false,kind:null,element:null,trail:[],pierce:0,bounce:0,hitIds:[],radius:12,trailClock:0}}
class DodgeGame {
 constructor(opts={}){
   this.random=opts.random||Math.random;this.infieldCount=opts.infieldCount||5;
   this.level=opts.level||'normal';this.team=0;this.rival=1;this.round=1;this.score=[0,0];
   this.mode='menu';this.training=null;this.story=null;this.players=[];this.selected=1;this.keys=new Set();this.ball=makeBall();this.events=[];this.particles=[];this.floaters=[];
   this.clock=0;this.remaining=90;this.countdown=0;this.charge=0;this.charging=false;this.flash=0;this.shake=0;this.stats={hits:0,catches:0,passes:0,skills:0};this.roundReason='';
   this.initRound();this.mode='menu';
 }
 get active(){return this.players.find(p=>p.id===this.selected&&p.alive)||null}
 byId(id){return this.players.find(p=>p.id===id)}
 /* Story training, 0 to 1 per stat, for our side: shot speed, run speed, catch timing and grit.
    The hero gets all of it, and teammates who train alongside get part. */
 trained(p,stat){return this.story&&p.side===0?this.story[stat]*(p.role===this.story.hero?1:.65):null}
 catchTime(p){const hand=this.trained(p,'hand');return hand===null?.32:.29+.22*hand}
 opponents(p){return this.players.filter(q=>q.side!==p.side&&q.alive&&!q.outer)}
 allies(p){return this.players.filter(q=>q.side===p.side&&q.alive&&q.id!==p.id)}
 live(side){return this.players.filter(p=>p.side===side&&!p.outer&&p.alive)}
 teamInfo(p){return TEAM[p.side===0?this.team:this.rival]}
 roleOf(p){return roleInfo(p.side===0?this.team:this.rival,p.role)}
 emit(type,extra={}){this.events.push({type,...extra})}
 gain(p,n){if(p&&p.alive)p.gauge=clamp(p.gauge+n*(this.teamInfo(p).element==='번개'?1.2:1),0,100)}
 initRound(){
   this.players=[];this.fx=[];this.walls=[];this.cutin=null;this.infieldReturn=null;this.outsideHandled=false;this.keys.clear();this.touchVector=[0,0];this.ball=makeBall(400,224);this.selected=this.infieldCount===1?0:1;this.training=null;
   this.countdown=2.6;this.remaining=90;this.charge=0;this.charging=false;this.particles=[];this.floaters=[];this.shake=0;this.flash=0;this.aimPointer=null;
   const formations=[[206,224],[321,173],[321,276],[134,151],[134,297]];
   for(let s=0;s<2;s++){
     const roleList=[...Array(this.infieldCount).keys(),5,6,7];
     for(const i of roleList){
       let x,y;const b=roleBounds(s,i);
       if(i<5){[x,y]=formations[i];if(s)x=W-x}
       else{x=(b.l+b.r)/2;y=(b.t+b.b)/2;if(i===6)y=224}
       const p={id:s*100+i,side:s,role:i,outer:i>=5,bounds:b,x,y,px:x,py:y,homeX:x,homeY:y,vx:0,vy:0,dir:s?Math.PI:0,alive:true,gauge:36+i%3*5,hold:0,catchWindow:0,cooldown:0,dash:0,dashX:0,dashY:0,boost:0,shield:0,slow:0,wind:0,walk:0,aiCatch:0,stagger:0,queued:0};
       this.players.push(p)
     }
   }
 }
 start(team=this.team,rival=null,level=this.level){this.team=clamp(team,0,TEAM.length-1);this.rival=rival!==null&&rival!==this.team?clamp(rival,0,TEAM.length-1):randomChoice([...TEAM.keys()].filter(t=>t<LEAGUE&&t!==this.team),this.random);this.level=level;this.score=[0,0];this.round=1;this.stats={hits:0,catches:0,passes:0,skills:0};this.initRound();this.mode='playing';this.emit('start')}
 nextRound(){if(this.mode!=='roundend')return;this.round++;this.initRound();this.mode='playing';this.emit('start')}
 pause(){if(this.mode==='playing'){this.clearInput();this.mode='paused';this.emit('pause')}else if(this.mode==='paused'){this.mode='playing';this.clearInput();this.emit('resume')}}
 lobby(){this.clearInput();this.training=null;this.mode='menu';this.emit('menu')}
 clearInput(){this.keys.clear();this.touchVector=[0,0];this.charging=false;this.charge=0;this.aimPointer=null}
 choose(id){const p=this.byId(id),holder=this.byId(this.ball.holder);if(!p?.alive||p.side!==0||holder?.side===0&&holder.alive&&holder.id!==id)return false;if(this.selected===id)return true;this.selected=id;this.charging=false;this.charge=0;this.aimPointer=null;this.emit('switch');return true}
 switchPlayer(){
   if(this.mode!=='playing'||this.training)return;
   this.infieldReturn=null;
   const held=this.byId(this.ball.holder);
   if(held?.side===0&&held.alive){if(held.id!==this.selected)this.choose(held.id);return}
   const a=this.live(0),i=a.findIndex(p=>p.id===this.selected);if(a.length)this.choose(a[(i+1)%a.length].id)
 }
 inputVector(){const x=(this.keys.has('ArrowRight')||this.keys.has('KeyD')?1:0)-(this.keys.has('ArrowLeft')||this.keys.has('KeyA')?1:0),y=(this.keys.has('ArrowDown')||this.keys.has('KeyS')?1:0)-(this.keys.has('ArrowUp')||this.keys.has('KeyW')?1:0);return x||y?(this.viewPortrait?[y,-x]:[x,y]):this.touchVector}
 press(key){
   if(this.keys.has(key))return;this.keys.add(key);
   if(key==='Escape'||key==='KeyP'){this.pause();return}
   if(this.mode!=='playing'||this.countdown>0)return;
   const p=this.active;if(!p)return;
   const holding=this.ball.holder===p.id;
   if(key==='Space'){
     if(holding){this.charging=true;this.charge=0}
     else if(p.cooldown<=0){p.catchWindow=this.catchTime(p);p.cooldown=1}
   }
   if(key==='KeyX')holding?this.pass(p):this.switchPlayer();
   if(key==='KeyZ')this.dodge(p);
   if(key==='KeyC')this.useSkill(p)
 }
 /* Fires at once with the ball. Without it, support skills still fire at once and
    throwing skills are armed so they go off the moment this cat gets the ball. */
 useSkill(p,autoAim=false){
   if(p.gauge<99.999){this.float(p.x,p.y-35,'스킬 '+Math.floor(p.gauge)+'%','#fff1ad');return false}
   if(this.ball.holder===p.id){
     // Touch has no separate aim while running, so throw at the opponent closest to the facing direction.
     const angle=q=>Math.atan2(q.y-p.y,q.x-p.x),score=q=>Math.abs(turn(p.dir,angle(q)))+dist(p,q)/600;
     const q=autoAim&&this.opponents(p).sort((a,b)=>score(a)-score(b))[0];
     return this.attack(p,1,q?angle(q):null)
   }
   if(this.training)return false;
   if(SUPPORT.has(this.roleOf(p).kind)){this.castSkill(p);return true}
   p.queued=4;this.float(p.x,p.y-35,'공 잡으면 스킬!','#fff1ad');return true
 }
 addFx(type,x,y,life,extra={}){this.fx.push({type,x,y,life,max:life,...extra})}
 /* A shield long enough for several teammates. It faces the nearest opposing infield cat and follows its caster. */
 raiseWall(p){
   const ahead=p.side?Math.PI:0,q=this.opponents(p).sort((a,b)=>dist(p,a)-dist(p,b))[0];
   const angle=ahead+(q?clamp(turn(ahead,Math.atan2(q.y-p.y,q.x-p.x)),-.45,.45):0);
   this.walls=this.walls.filter(w=>w.id!==p.id);this.walls.push({id:p.id,side:p.side,angle,life:WALL.life,hp:WALL.hp,x:p.x,y:p.y,flash:0});this.placeWalls(0)
 }
 placeWalls(dt){
   for(const w of this.walls){const p=this.byId(w.id);w.life=p?.alive?w.life-dt:0;w.flash=Math.max(0,w.flash-dt);if(p){w.x=p.x+Math.cos(w.angle)*WALL.gap;w.y=p.y+Math.sin(w.angle)*WALL.gap}}
   this.walls=this.walls.filter(w=>w.life>0&&w.hp>0)
 }
 blockedBy(old){
   const b=this.ball;if(b.state!=='shot')return null;
   return this.walls.find(w=>{
     if(w.side===b.owner)return false;
     const nx=Math.cos(w.angle),ny=Math.sin(w.angle),before=(old.x-w.x)*nx+(old.y-w.y)*ny,after=(b.x-w.x)*nx+(b.y-w.y)*ny,along=(b.y-w.y)*nx-(b.x-w.x)*ny;
     return b.vx*nx+b.vy*ny<0&&before>-6&&after<=6&&Math.abs(along)<WALL.half+8
   })||null
 }
 /* Before an opposing throw arrives, control the infield cat it is heading for. */
 defend(){
   if(this.training)return;
   const b=this.ball,[nx,ny]=norm(b.vx,b.vy),now=this.active;
   const threat=p=>{const dx=p.x-b.x,dy=p.y-b.y,ahead=dx*nx+dy*ny;return {p,miss:ahead>0?Math.abs(dx*ny-dy*nx):999,ahead}};
   if(now&&!now.outer&&threat(now).miss<30)return;
   const target=this.live(0).map(threat).sort((a,c)=>a.miss+a.ahead*.1-c.miss-c.ahead*.1)[0];
   if(target&&(now?.outer||target.miss<60)){this.infieldReturn=null;this.choose(target.p.id)}
 }
 castSkill(p){
   const {kind,skill}=this.roleOf(p),team=this.teamInfo(p);
   p.gauge=0;p.queued=0;if(p.side===0)this.stats.skills++;
   if(kind==='speed')p.boost=5;
   if(kind==='shield'){p.shield=6;this.raiseWall(p)}
   if(kind==='roar'){for(const q of this.opponents(p))q.slow=Math.max(q.slow,3);this.addFx('roar',p.x,p.y-12,1.1,{color:team.effect,r:520})}
   if(kind==='rally'||kind==='relay'||kind==='guard')for(const q of kind==='guard'?this.live(p.side):this.allies(p))if(q!==p){this.addFx('link',p.x,p.y-14,.65,{color:team.effect,x2:q.x,y2:q.y-14});this.addFx('ring',q.x,q.y,.7,{color:team.light,r:30})}
   this.addFx('cast',p.x,p.y,.95,{color:team.effect,light:team.light});this.addFx('ring',p.x,p.y,.6,{color:team.effect,r:130});this.addFx('ring',p.x,p.y,.85,{color:team.light,r:190});this.addFx('screen',p.x,p.y-14,.6,{color:team.effect,light:team.light});
   this.shake=Math.max(this.shake,.2);this.cutin={side:p.side,role:p.role,life:1.3,max:1.3};
   if(kind==='guard')for(const q of this.live(p.side))q.shield=Math.max(q.shield,3);
   if(kind==='rally'||kind==='relay')for(const q of this.allies(p))this.gain(q,kind==='rally'?19:26);
   if(team.element==='바람')for(const q of this.allies(p))this.gain(q,9);
   this.float(p.x,p.y-40,'★ '+skill,team.light);this.burst(p.x,p.y-9,team.effect,40);this.burst(p.x,p.y-9,team.light,24);
   if(SUPPORT.has(kind))for(const q of kind==='speed'||kind==='shield'?[p]:kind==='roar'?[]:this.allies(p).concat(p))this.addFx('aura',q.x,q.y,1.1,{color:team.effect,light:team.light,who:q.id});
   this.emit('skill',{team:p.side,role:p.role,kind})
 }
 releaseKey(key){
   this.keys.delete(key);
   if(key==='Space'&&this.charging){
     const p=this.active;if(this.mode==='playing'&&this.countdown<=0&&p&&this.ball.holder===p.id){this.attack(p,Math.max(.18,this.charge),null,false)}
     this.charging=false;this.charge=0
   }
 }
 aim(x,y){const p=this.active;if(!p||this.ball.holder!==p.id||this.mode!=='playing')return;this.aimPointer={x,y};p.dir=Math.atan2(y-p.y,x-p.x)}
 pick(p,kind='pickup'){
   if(!p?.alive)return;
   this.ball.state='held';this.ball.holder=p.id;this.ball.owner=p.side;this.ball.x=p.x;this.ball.y=p.y;this.ball.vx=this.ball.vy=0;this.ball.trail=[];this.ball.kickoff=false;this.ball.skill=false;this.ball.kind=null;this.ball.looseTime=0;this.ball.returning=false;p.hold=0;
   this.gain(p,kind==='catch'?32:kind==='pass'?15:10);
   if(p.side===0)this.choose(p.id);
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
 attack(p,force=.3,aimDir=null,useSkill=true){
   if(!p||this.ball.holder!==p.id)return false;
   let a=aimDir===null?p.dir:aimDir,dx=Math.cos(a),dy=Math.sin(a);
   const closest=this.opponents(p).map(q=>({q,d:dist(p,q),angle:Math.abs(turn(a,Math.atan2(q.y-p.y,q.x-p.x)))})).filter(e=>e.angle<.25).sort((a,b)=>a.angle-b.angle||a.d-b.d)[0];
   if(closest&&p.side===0&&aimDir===null){
     const delta=turn(a,Math.atan2(closest.q.y-p.y,closest.q.x-p.x));
     a+=delta*(1-(delta/.25)**2);
     dx=Math.cos(a);dy=Math.sin(a)
   }
   return this.launch(p,dx,dy,force,null,useSkill)
 }
 launch(p,dx,dy,force,passTarget,useSkill=true){
   if(this.ball.holder!==p.id)return false;
   let [nx,ny]=norm(dx,dy);if(!nx&&!ny){nx=p.side?-1:1;ny=0}
   let b=this.ball,skill=useSkill&&!passTarget&&p.gauge>=99.999,kind=skill?this.roleOf(p).kind:null,team=this.teamInfo(p);
   let speed=passTarget?385:310+clamp(force,0,1)*235;
   b.skill=skill;b.kind=kind;b.element=skill?team.element:null;b.pierce=0;b.bounce=0;b.radius=12;b.hitIds=[];b.charge=force;b.target=passTarget?.id??null;b.ttl=passTarget?3.1:2.1;b.looseTime=0;b.returning=false;b.kickoff=false;b.trailClock=0;
   if(skill){this.castSkill(p);
     if(kind==='power')speed*=1.32;
     if(kind==='accel')speed*=.8;
     if(kind==='curve')b.radius=14;
     if(kind==='star'){b.radius=21;speed*=1.08}
     if(kind==='pierce'){b.pierce=1;b.bounce=1;speed*=1.18}
     if(kind==='palm'){b.radius=26;speed*=.95}
     if(kind==='slash'){b.pierce=2;b.radius=16}
     if(kind==='tornado'){b.radius=17;speed*=.9}
     this.addFx('blast',p.x+nx*16,p.y-10+ny*16,.55,{color:team.effect,light:team.light,dir:Math.atan2(ny,nx)});
     if(team.element==='불꽃')speed*=1.12;
     if(team.element==='투지')speed*=1+.07*(this.infieldCount-this.live(p.side).length);
   }else this.gain(p,passTarget?13:9);
   if(!passTarget&&this.trained(p,'power')!==null)speed*=.95+.35*this.trained(p,'power');
   b.state=passTarget?'pass':'shot';b.holder=null;b.owner=p.side;b.shooter=p.id;b.x=p.x+nx*13;b.y=p.y+ny*13;b.prevX=b.x;b.prevY=b.y;b.vx=nx*speed;b.vy=ny*speed;b.trail=[];p.dir=Math.atan2(ny,nx);p.hold=0;p.wind=.22;
   this.charging=false;this.charge=0;this.burst(b.x,b.y-8,skill?team.effect:'#ffe8a6',passTarget?5:10);this.emit(passTarget?'pass':'throw',{side:p.side,role:p.role});
   if(p.side===1&&!passTarget)this.defend();
   if(p.side===0&&p.outer&&!passTarget&&!this.training&&p.id===this.selected)this.returnToInfield();
   return true
 }
 dodge(p){
   if(!p?.alive||p.cooldown>0)return false;
   let [dx,dy]=this.inputVector();
   if(p.outer){
     if(p.bounds.axis==='x'){dy=0;dx=dx||(p.x<(p.bounds.l+p.bounds.r)/2?1:-1)}
     else{dx=0;dy=dy||(p.y<(p.bounds.t+p.bounds.b)/2?1:-1)}
   }if(!dx&&!dy){dx=Math.cos(p.dir);dy=Math.sin(p.dir)}
   [dx,dy]=norm(dx,dy);p.cooldown=1.0;p.catchWindow=0;p.dash=DASH_TIME;p.dashX=dx;p.dashY=dy;this.burst(p.x,p.y-4,'#d8f2d5',8);this.emit('dodge');return true
 }
 burst(x,y,color,n=8){for(let i=0;i<n;i++){const a=this.random()*Math.PI*2,v=22+this.random()*90;this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+this.random()*.32,max:.57,color,size:1+Math.floor(this.random()*3)})}}
 float(x,y,text,color='#fff0b5'){this.floaters.push({x,y,text,color,life:.95})}
 drop(x,y,lock=.12){
   let b=this.ball;this.outsideHandled=false;b.state='loose';b.holder=null;b.target=null;b.x=clamp(x,BOUNDS.l,BOUNDS.r);b.y=clamp(y,BOUNDS.t,BOUNDS.b);b.prevX=b.x;b.prevY=b.y;b.vx=b.vy=0;b.trail=[];b.lock=lock;b.looseTime=0;b.returning=false;b.kickoff=false;b.skill=false;b.kind=null
 }
 out(p){
   if(!p.alive||p.outer)return;
   p.alive=false;p.vx=p.vy=0;this.shake=.15;this.flash=.09;this.burst(p.x,p.y-8,this.teamInfo(p).effect,20);this.burst(p.x,p.y-9,'#fff0b0',12);this.float(p.x,p.y-36,'OUT!','#ffd49b');this.emit('hit',{side:p.side,role:p.role,skill:this.ball.state==='shot'&&this.ball.skill});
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
 /* Leave the perimeter for the cat controlled before it, or the infield cat closest to the ball. */
 returnToInfield(){
   const back=this.byId(this.infieldReturn),q=back?.alive?back:this.live(0).sort((a,b)=>dist(a,this.ball)-dist(b,this.ball))[0];
   this.infieldReturn=null;if(q)this.choose(q.id)
 }
 /* Hand control to the friendly exterior cat when a loose ball lands on its side of the
    perimeter, then back to the infield cat if the opponents end up with the ball. */
 followOutsideBall(){
   const b=this.ball;if(this.training)return;
   if(b.state==='loose'&&!this.outsideHandled&&!isOutside(b)){
     this.outsideHandled=true;if(this.active?.outer)this.returnToInfield()
   }else if(b.state==='loose'&&!this.outsideHandled){
     this.outsideHandled=true;
     const near=this.players.filter(p=>p.outer&&p.alive).map(p=>{const goal=project(p,b.x,b.y);return {p,miss:dist(goal,b),run:dist(p,goal)}}).sort((a,c)=>a.miss-c.miss||a.run-c.run)[0]?.p;
     if(near?.side===0){const from=this.active;if(from&&!from.outer)this.infieldReturn=from.id;this.choose(near.id)}
   }else if(b.state==='held'&&b.owner===1&&this.infieldReturn!==null){
     if(this.active?.outer)this.returnToInfield();else this.infieldReturn=null
   }
 }
 seekBall(){
   const b=this.ball;if(b.state!=='loose')return [null,null];
   return [0,1].map(side=>{
     let choices=this.players.filter(p=>canCollect(p,b)&&p.side===side&&p.id!==this.selected);
     return choices.map(p=>{let target=project(p,b.x,b.y),miss=dist(target,b);return {p,target,score:dist(p,target)+miss*4,miss}}).filter(e=>e.miss<29).sort((a,b)=>a.score-b.score)[0]||null
   })
 }
 /* Whether a rival without the ball would gain from its support skill right now. */
 wantsSupport(p){
   const {kind}=this.roleOf(p),b=this.ball,holder=this.byId(b.holder);
   if(p.side!==1||this.training||p.gauge<99.999||!SUPPORT.has(kind))return false;
   if(kind==='shield')return !this.walls.some(w=>w.side===p.side)&&holder?.side===0&&!holder.outer;
   if(kind==='guard')return holder?.side===0;
   if(kind==='speed')return b.state==='loose';
   return holder?.side===p.side
 }
 ai(p,dt,chaser){
   const b=this.ball,holder=this.byId(b.holder),hold=holder?.id===p.id;
   // Stagger the routes so teammates keep moving without marching in sync.
   const phase=this.clock*(1.35+.08*p.role)+p.id*2.4;
   let dx,dy;
   if(p.outer){
     const vertical=p.bounds.axis==='y',pos=vertical?p.y:p.x;
     const lo=vertical?p.bounds.t:p.bounds.l,hi=vertical?p.bounds.b:p.bounds.r;
     if(!p.patrolDir)p.patrolDir=p.id%3===0?-1:1;
     if(pos<=lo+12)p.patrolDir=1;
     if(pos>=hi-12)p.patrolDir=-1;
     dx=vertical?0:p.patrolDir;
     dy=vertical?p.patrolDir:0;
   }else{
     const supporting=holder?.side===p.side&&!hold;
     const center=p.homeX+(supporting?(p.side?-1:1)*36:0);
     dx=center+26*Math.cos(phase)-p.x;
     dy=p.homeY+23*Math.sin(phase)-p.y;
   }
   const skill=LEVELS[this.level]||LEVELS.normal;let speed=p.side===0?90*(1+.35*(this.trained(p,'speed')||0)):skill.speed;
   if(hold){
     const enemy=this.opponents(p).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!enemy){this.steer(p,0,0,0,dt);return}
     p.hold+=dt;p.dir=Math.atan2(enemy.y-p.y,enemy.x-p.x);
     let limit=p.side===0?1.15:skill.hold;
     if(p.hold>limit){
       let human=this.active;let all=this.allies(p);
       if(p.side===0&&human&&human.id!==p.id&&dist(p,human)<430&&this.random()<.56)this.launch(p,human.x-p.x,human.y-p.y,.22,human);
       else if(all.length&&p.outer&&this.random()<.22){let q=all.filter(q=>!q.outer).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(q)this.launch(p,q.x-p.x,q.y-p.y,.2,q);else this.attack(p,.48,p.dir)}
       else{let err=p.side===0?.10:skill.error;this.attack(p,.36+this.random()*.55,p.dir+(this.random()*2-1)*err,p.side===0||this.random()<skill.special)}
     }
     this.steer(p,dx,dy,speed*.54,dt);return
   }
   if(this.wantsSupport(p)&&this.random()<skill.support*dt)this.castSkill(p);
   if(chaser?.p===p&&dist(p,chaser.target)>3){
     dx=chaser.target.x-p.x;dy=chaser.target.y-p.y;speed*=LOOSE.chase
   }else if(b.state==='pass'&&b.target===p.id){
     const goal=project(p,b.x,b.y);
     if(dist(p,goal)>3){dx=goal.x-p.x;dy=goal.y-p.y}
     speed*=.75
   }else speed=p.outer?speed*.65:Math.min(speed,8*len(dx,dy));
   if(b.state==='shot'&&b.owner!==p.side&&p.cooldown<=0&&p.catchWindow<=0){
     const bx=b.x-p.x,by=b.y-p.y,vel=len(b.vx,b.vy),ahead=-(bx*b.vx+by*b.vy)/(vel*vel||1),near=len(bx+b.vx*ahead,by+b.vy*ahead);
     if(ahead>0&&ahead<.22&&near<26&&dist(p,b)<120){
       let chance=p.side===0?(this.story?.25+.3*this.story.team+.4*this.trained(p,'hand'):.45):skill.react*(1-.7*(this.trained(this.byId(b.shooter)||p,'power')||0));p.cooldown=.85;
       if(this.random()<chance){if(this.random()<.45||p.outer){p.catchWindow=.30}else{let [nx,ny]=norm(-b.vy,b.vx);if((p.y-b.y)*ny+(p.x-b.x)*nx<0){nx=-nx;ny=-ny}p.dash=.16;p.dashX=nx;p.dashY=ny}}
     }
   }
   if(p.catchWindow>0)speed*=.25;
   this.steer(p,dx,dy,speed*(p.boost>0?1.45:1)*(p.slow>0?.58:1),dt)
 }
 update(dt){this.updateMatch(dt);if(this.training&&this.mode==='playing')this.updateTraining(dt)}
 updateMatch(dt){
   this.clock+=dt;
   for(const part of this.particles){part.life-=dt;part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=65*dt}this.particles=this.particles.filter(p=>p.life>0);
   for(const f of this.floaters){f.life-=dt;f.y-=18*dt}this.floaters=this.floaters.filter(f=>f.life>0);
   for(const e of this.fx)e.life-=dt;this.fx=this.fx.filter(e=>e.life>0);
   if(this.cutin&&(this.cutin.life-=dt)<=0)this.cutin=null;
   this.shake=Math.max(0,this.shake-dt);this.flash=Math.max(0,this.flash-dt);
   if(this.mode!=='playing')return;
   if(this.countdown>0){this.countdown=Math.max(0,this.countdown-dt);return}
   if(!this.training)this.remaining-=dt;
   if(!this.training&&this.remaining<=0){let a=this.live(0).length,b=this.live(1).length;if(a===b){this.remaining=20;this.float(400,130,'OVERTIME!','#fff0ad');this.emit('overtime')}else{this.finish(a>b?0:1,'제한 시간 종료 · 생존 인원 우세');return}}
   const selected=this.active;if(!selected){let q=this.live(0)[0];if(q)this.choose(q.id);else return}
   const ownHolder=this.byId(this.ball.holder);if(ownHolder?.side===0&&ownHolder.id!==this.selected)this.choose(ownHolder.id);
   this.followOutsideBall();
   const chasers=this.training?[null,null]:this.seekBall();
   for(const p of this.players){
     p.px=p.x;p.py=p.y;if(!p.alive)continue;
     for(const k of ['catchWindow','dash','cooldown','boost','shield','slow','wind','stagger','queued'])p[k]=Math.max(0,p[k]-dt);
     this.gain(p,(2.4+(len(p.vx,p.vy)>5?.4:0))*dt);
     if(p.id===this.selected&&this.ball.holder===p.id){p.hold+=dt;if(this.charging)this.charge=Math.min(1,this.charge+dt*1.5);if(!this.training&&p.hold>8){this.attack(p,.25,null,false);this.charging=false;this.charge=0}}
     if(p.dash>0){this.steer(p,p.dashX,p.dashY,DASH_SPEED,dt);continue}
     if(p.stagger>0){this.steer(p,0,0,0,dt);continue}
     if(p.id!==this.selected){if(this.training)this.steer(p,0,0,0,dt);else this.ai(p,dt,chasers[p.side]);continue}
     let [dx,dy]=this.inputVector();let holding=this.ball.holder===p.id;
     if(dx||dy){
       const target=Math.atan2(dy,dx);
       p.dir=holding?p.dir+turn(p.dir,target)*(1-Math.exp(-21*dt)):target;
       this.aimPointer=null
     }
     else if(holding&&this.aimPointer)p.dir=Math.atan2(this.aimPointer.y-p.y,this.aimPointer.x-p.x);
     let speed=(holding?91:p.outer&&this.ball.state==='loose'?LOOSE.outerRun:116)*(p.boost>0?1.42:1)*(p.slow>0?.58:1)*(this.trained(p,'speed')===null?1:.94+.35*this.trained(p,'speed'));
     this.steer(p,dx,dy,speed,dt);
   }
   // Gentle separation only for players sharing a court or lane. Preserve all legal positions.
   for(let i=0;i<this.players.length;i++)for(let j=i+1;j<this.players.length;j++){
     let a=this.players[i],b=this.players[j];if(!a.alive||!b.alive||a.side!==b.side||a.outer||b.outer)continue;
     let d=dist(a,b);if(d<23){let [dx,dy]=d>.001?norm(a.x-b.x,a.y-b.y):[1,0];let push=(23-d)*.42;let aa=project(a,a.x+dx*push,a.y+dy*push),bb=project(b,b.x-dx*push,b.y-dy*push);a.x=aa.x;a.y=aa.y;b.x=bb.x;b.y=bb.y}
   }
   this.placeWalls(dt);
   const b=this.ball;b.prevX=b.x;b.prevY=b.y;
   if(b.state==='held'){
     const p=this.byId(b.holder);if(p?.alive){b.x=p.x+Math.cos(p.dir)*12;b.y=p.y+Math.sin(p.dir)*7;b.looseTime=0;
     if(p.queued>0&&p.gauge>=99.999){const q=this.opponents(p).sort((a,c)=>dist(p,a)-dist(p,c))[0];this.attack(p,1,q?Math.atan2(q.y-p.y,q.x-p.x):p.dir)}}else this.drop(b.x,b.y);return
   }
   if(b.state==='loose'){
     b.lock=Math.max(0,b.lock-dt);b.looseTime+=dt;
     if(b.lock<=0){
       const candidates=this.players.filter(p=>canCollect(p,b)&&(!this.training||this.training.step===1&&p.id===this.selected)&&dist(p,b)<LOOSE.reach).sort((a,b2)=>dist(a,b)-dist(b2,b));
       if(candidates.length){this.pick(candidates[0]);return}
     }
     // Rescue unreachable balls in the gaps between court and exterior lanes.
     if(!this.training&&b.looseTime>LOOSE.rescue){
       let closest=this.players.filter(p=>canCollect(p,b)).map(p=>({p,goal:project(p,b.x,b.y)})).sort((a,c)=>dist(a.goal,b)-dist(c.goal,b))[0];
       if(closest&&dist(closest.goal,b)>24){let [dx,dy]=norm(closest.goal.x-b.x,closest.goal.y-b.y);b.x+=dx*LOOSE.rescueSpeed*dt;b.y+=dy*LOOSE.rescueSpeed*dt;b.kickoff=false}
     }
     if(!this.training&&b.looseTime>LOOSE.roll){
       // A stalled rally should never require the inactive last infield cat to chase a ball.
       // Roll toward the closest eligible cat so play continues without teleporting.
       const q=this.players.filter(p=>canCollect(p,b)).sort((a,c)=>dist(a,b)-dist(c,b))[0];
       if(q){if(!b.returning){b.returning=true;this.float(b.x,b.y-14,'BALL RETURN','#fff1ad')}
         const [dx,dy]=norm(q.x-b.x,q.y-b.y);b.x=clamp(b.x+dx*LOOSE.rollSpeed*dt,BOUNDS.l,BOUNDS.r);b.y=clamp(b.y+dy*LOOSE.rollSpeed*dt,BOUNDS.t,BOUNDS.b)}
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
   if(b.state==='shot'&&b.kind==='accel'){const k=Math.min(1+1.9*dt,900/(len(b.vx,b.vy)||1));b.vx*=k;b.vy*=k}
   if(b.state==='shot'&&b.kind==='wave'){const a=Math.atan2(b.vy,b.vx)+Math.cos((2.1-b.ttl)*11)*4*dt,speed=len(b.vx,b.vy);b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed}
   if(b.state==='shot'&&(b.kind==='wave'||b.kind==='tornado')){
     // The wave shoves and slows whoever it washes over; the twister drags cats toward the ball.
     const [nx,ny]=norm(b.vx,b.vy);
     for(const q of this.players)if(q.alive&&!q.outer&&q.side!==b.owner&&q.dash<=0){
       const dx=q.x-b.x,dy=q.y-b.y;let to=null;
       if(b.kind==='wave'){if(Math.abs(dx*nx+dy*ny)<28&&Math.abs(dy*nx-dx*ny)<70){q.slow=Math.max(q.slow,1.6);to=project(q,q.x+nx*230*dt,q.y+ny*230*dt)}}
       else if(len(dx,dy)<95){const [ux,uy]=norm(-dx,-dy);to=project(q,q.x+ux*95*dt,q.y+uy*95*dt)}
       if(to){q.x=to.x;q.y=to.y}
     }
   }
   b.trailClock+=dt;if(b.trailClock>=.022){b.trailClock=0;b.trail.unshift({x:b.x,y:b.y});if(b.skill&&b.state==='shot'){const t=TEAM[b.owner?this.rival:this.team];this.addFx('trail',b.x,b.y-12,.55,{kind:b.kind,color:t.effect,light:t.light,dir:Math.atan2(b.vy,b.vx),n:b.trailCount=(b.trailCount||0)+1})}if(b.trail.length>(b.skill?15:8))b.trail.pop()}
   const old={x:b.x,y:b.y};b.x+=b.vx*dt;b.y+=b.vy*dt;
   const wall=this.blockedBy(old);
   if(wall){
     wall.hp--;wall.flash=.3;this.shake=.14;this.addFx('impact',b.x,b.y-14,.4,{color:TEAM[wall.side?this.rival:this.team].effect,r:34});this.burst(b.x,b.y-12,'#f4ffd9',18);
     this.float(b.x,b.y-34,wall.hp>0?'BLOCK!':'방패 파괴!','#e6f6a2');this.emit(wall.hp>0?'block':'break');this.drop(b.x-Math.cos(wall.angle)*14,b.y-Math.sin(wall.angle)*14);return
   }
   // A ball thrown from the perimeter belongs to any teammate in the infield it touches.
   const thrower=this.byId(b.shooter),mate=p=>!!thrower?.outer&&thrower.side===b.owner&&p.side===b.owner&&!p.outer;
   const contacts=this.players.filter(p=>p.alive&&!b.hitIds.includes(p.id)&&(mate(p)||(b.state==='pass'?(p.id===b.target||p.side!==b.owner&&p.catchWindow>0):(p.side!==b.owner&&(!p.outer||p.catchWindow>0))))&&segmentDistance(old.x,old.y,b.x,b.y,p.x,p.y)<(p.catchWindow>0||mate(p)?23:(b.state==='pass'?19:b.radius))).sort((p,q)=>dist(p,old)-dist(q,old));
   for(const p of contacts){
     if(b.state==='pass'&&p.id===b.target){this.pick(p,'pass');return}
     if(mate(p)){this.pick(p,b.state==='pass'?'pass':'pickup');return}
     if(p.catchWindow>0){this.pick(p,'catch');return}
     if(p.dash>0)continue;
     if(b.state!=='shot')continue;
     if(this.training){this.burst(p.x,p.y-10,'#fff0b0',12);this.drop(p.x,p.y);return}
     if(p.shield>0){p.shield=0;this.burst(p.x,p.y-12,'#e6ffa9',16);this.float(p.x,p.y-34,'BLOCK!','#e6f6a2');this.emit('block');this.drop(p.x,p.y+12);return}
     // Grit: a trained cat may shrug off one hit per round.
     if(this.trained(p,'grit')!==null&&!p.braced&&this.random()<this.trained(p,'grit')){p.braced=true;this.burst(p.x,p.y-12,'#ffe0a8',18);this.float(p.x,p.y-34,'버텼다!','#ffe9a8');this.emit('block');this.drop(p.x,p.y+12);return}
     const shooter=this.byId(b.shooter);if(shooter)this.gain(shooter,24);
     if(b.skill&&b.element==='얼음'){for(const q of this.players)if(q.side===p.side&&q.alive&&dist(q,p)<72)q.slow=2.7;this.burst(p.x,p.y-18,'#b6e8ff',20)}
     if(b.skill){const color=b.kind==='wave'?'#6fd0f5':this.teamInfo(shooter||p).effect;this.addFx('impact',p.x,p.y-14,.75,{color,r:112});this.addFx('ring',p.x,p.y,.6,{color:'#fff4cf',r:130});this.addFx('ring',p.x,p.y,.9,{color,r:210});this.burst(p.x,p.y-12,color,36);this.burst(p.x,p.y-12,'#ffffff',16);this.float(p.x,p.y-60,HIT_WORDS[b.kind]||'쾅!','#fff3bd');if(b.element==='내공')this.gain(shooter,30)}
     if(b.kind==='quake'){this.addFx('crack',p.x,p.y,1.3,{r:135});for(const q of this.players)if(q.side===p.side&&q.alive&&q!==p&&dist(q,p)<95)q.stagger=1.1;this.burst(p.x,p.y,'#ffe0a8',24)}
     b.hitIds.push(p.id);this.out(p);if(b.skill)this.shake=.4;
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
   const b=this.ball;b.state='shot';b.owner=1;b.shooter=null;b.kind=null;b.holder=null;b.x=470;b.y=p.y;b.prevX=b.x;b.prevY=b.y;b.vx=-135;b.vy=0;b.ttl=2.1;b.radius=12;b.hitIds=[];b.skill=false;b.trail=[];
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
 snapshot(){return {walls:this.walls.map(w=>({...w})),mode:this.mode,viewPortrait:!!this.viewPortrait,training:this.training?{...this.training}:null,team:this.team,rival:this.rival,level:this.level,round:this.round,score:[...this.score],selected:this.selected,infieldCount:this.infieldCount,remaining:this.remaining,countdown:this.countdown,charging:this.charging,charge:this.charge,stats:{...this.stats},ball:{...this.ball,trail:undefined},players:this.players.map(p=>({id:p.id,side:p.side,role:p.role,outer:p.outer,alive:p.alive,x:p.x,y:p.y,vx:p.vx,vy:p.vy,dir:p.dir,gauge:p.gauge,cooldown:p.cooldown,shield:p.shield,boost:p.boost,slow:p.slow,queued:p.queued,skill:this.roleOf(p).skill,bounds:{...p.bounds}}))}}
}
/* Pixel renderer — hand-authored sprites, court tiles and animated effects. */
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)))}
function poly(c,points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function ellipse(c,x,y,rx,ry,col,stroke=null,lw=1){c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function label(c,t,x,y,col='#fff0bb',size=10,outline='#263b3d',align='center'){c.textAlign=align;c.font='bold '+size+'px monospace';c.lineJoin='round';c.lineWidth=2.7;c.strokeStyle=outline;c.strokeText(t,Math.round(x),Math.round(y));c.fillStyle=col;c.fillText(t,Math.round(x),Math.round(y))}
function catSprite(c,x,y,team,role=0,dir=0,walk=0,moving=false,scale=1,state={}){
 team=team.coats?.[role]||team;
 const outline='#303b43',eye=team.look?.eye||'#303b43',dark=team.furDark,fur=team.fur,hi=team.furLight,front=Math.sin(dir)>.58,back=Math.sin(dir)<-.62,side=Math.cos(dir)>=0?1:-1,bob=moving?Math.round(Math.abs(Math.sin(walk*2))*2):0,step=moving?Math.round(Math.sin(walk*1.8)*2):0;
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
 if(team.look)lookMark(c,team);
 if(team===TEAM[0]){px(c,-1,-35,2,6,dark);px(c,-6,-35,2,4,dark);px(c,4,-35,2,4,dark);px(c,-10,-30,3,2,dark);px(c,7,-30,3,2,dark)}
 if(team===TEAM[1]){px(c,-9,-34,18,2,hi);px(c,-10,-24,20,2,dark)}
 if(team===TEAM[2]){poly(c,[[-3,-31],[3,-31],[5,-26],[9,-25],[9,-22],[-9,-22],[-9,-25],[-5,-26]],hi);px(c,-3,-30,6,4,hi)}
 if(team===TEAM[3]){poly(c,[[-10,-34],[-5,-35],[-2,-31],[-5,-27],[-10,-27]],'#c77b4c');poly(c,[[4,-35],[10,-34],[10,-26],[6,-28],[2,-31]],'#44475b');px(c,-9,-25,3,2,'#c77b4c')}
 if(team===TEAM[4]){
   // Bengal rosettes, brow stripes and a long club scarf.
   px(c,-9,-33,3,3,dark);px(c,-8,-32,1,1,hi);px(c,6,-33,3,3,dark);px(c,7,-32,1,1,hi);px(c,-3,-35,1,4,dark);px(c,0,-35,1,5,dark);px(c,3,-35,1,4,dark);px(c,-11,-28,2,2,dark);px(c,9,-28,2,2,dark);
   const flap=moving?Math.round(Math.sin(walk*2)*2):0;px(c,-9,-22,18,3,'#ffd36b');px(c,-9,-20,18,1,'#c98f35');px(c,-side*10-2,-20+flap,4,9,'#ffd36b');px(c,-side*10-2,-13+flap,4,2,'#c98f35')
 }
 if(team===TEAM[5]){
   // Siamese mask, crossed robe, belt and a knotted headband.
   px(c,-6,-32,12,9,team.mark);px(c,-4,-33,8,1,team.mark);px(c,-10,-39,2,4,dark);px(c,8,-39,2,4,dark);
   poly(c,[[-7,-21],[-4,-21],[5,-12],[1,-12]],hi);poly(c,[[7,-21],[4,-21],[-1,-15],[1,-13]],hi);px(c,-9,-12,18,2,'#22303a');px(c,1,-10,2,4,'#22303a');
   const flap=moving?Math.round(Math.sin(walk*2)*2):0;px(c,-11,-35,22,2,'#22303a');px(c,-side*13-1,-35+flap,4,2,'#22303a');px(c,-side*15-1,-33+flap,3,5,'#22303a')
 }
 if(back){
   px(c,-9,-27,18,5,dark);px(c,-6,-31,12,2,team===TEAM[2]?'#50546a':fur);px(c,-6,-27,12,2,fur);
 }else if(front||state.portrait){
   px(c,-10,-25,20,3,hi);px(c,-9,-27,3,2,'#d38e87');px(c,6,-27,3,2,'#d38e87');px(c,-6,-31,3,4,eye);px(c,3,-31,3,4,eye);if(eye!==outline){px(c,-5,-30,1,3,outline);px(c,4,-30,1,3,outline)}px(c,-6,-31,1,1,'#fef8df');px(c,3,-31,1,1,'#fef8df');px(c,-1,-27,2,2,'#9a646b');px(c,-2,-24,4,1,outline);px(c,-13,-25,5,1,outline);px(c,8,-25,5,1,outline)
 }else{
   const fx=side*4,sx=side*7;
   px(c,side>0?0:-7,-27,7,5,hi);px(c,fx-1,-31,3,4,eye);if(eye!==outline)px(c,fx,-30,1,3,outline);px(c,fx-1,-31,1,1,'#fef8df');px(c,sx,-26,3,2,'#a06a6d');px(c,side>0?8:-12,-24,4,1,outline);px(c,side>0?1:-5,-23,4,1,outline);px(c,-side*7-1,-26,3,2,'#d38e87')
 }
 // Individual accessories help identify the chosen character even in a team.
 if(team.look){lookAccessory(c,team.look.acc,back,front||state.portrait?0:side);c.restore();return}
 if(role===0){px(c,-10,-36,20,3,team.light);px(c,-2,-39,4,3,'#f8dc75');px(c,-1,-38,2,2,'#ffefba')}
 if(role===1){px(c,-10,-36,20,3,'#f4ad70');px(c,-2,-36,4,3,'#fff0ae')}
 if(role===2){px(c,-11,-34,4,5,team.light);px(c,8,-34,3,5,team.light);px(c,9,-22,4,3,team.light)}
 if(role===3){px(c,-7,-18,14,4,team.shade);px(c,-2,-18,4,4,'#f3e7b0')}
 if(role===4){px(c,-8,-31,16,3,outline);px(c,-7,-30,5,1,'#a4d5d2');px(c,2,-30,5,1,'#a4d5d2')}
 if(role>=5){px(c,-11,-36,22,2,team.light);px(c,-1,-35,2,2,team.shade)}
 c.restore();
}
function lookMark(c,team){
 const dark=team.furDark,hi=team.furLight,kind=team.look.mark;
 if(kind==='stripe'){px(c,-1,-35,2,6,dark);px(c,-6,-35,2,4,dark);px(c,4,-35,2,4,dark);px(c,-11,-29,3,2,dark);px(c,8,-29,3,2,dark);px(c,-11,-26,3,1,dark);px(c,8,-26,3,1,dark)}
 if(kind==='tuxedo'){poly(c,[[-3,-34],[3,-34],[5,-27],[9,-25],[9,-22],[-9,-22],[-9,-25],[-5,-27]],'#fffaf0');px(c,-4,-20,8,8,'#fffaf0')}
 if(kind==='calico'){poly(c,[[-10,-34],[-4,-35],[-2,-31],[-5,-27],[-10,-27]],'#d58447');poly(c,[[4,-35],[10,-34],[10,-26],[6,-28],[2,-31]],'#4a4757')}
 if(kind==='siam'){px(c,-6,-32,12,10,dark);px(c,-4,-33,8,1,dark);px(c,-10,-39,2,5,dark);px(c,8,-39,2,5,dark)}
 if(kind==='patch'){poly(c,[[1,-34],[9,-34],[10,-27],[7,-25],[2,-26]],dark)}
 if(kind==='heart'){const r='#e8607d';px(c,-3,-35,2,1,r);px(c,1,-35,2,1,r);px(c,-3,-34,6,1,r);px(c,-2,-33,4,1,r);px(c,-1,-32,2,1,r)}
}
/* turn: 0 facing the viewer or away, otherwise the side the cat looks to. */
function lookAccessory(c,kind,back,turn){
 const ink='#303b43',lens=(paint,shine)=>{if(back)return;if(turn){px(c,turn*4-3,-32,7,6,ink);px(c,turn*4-2,-31,5,4,paint);px(c,turn*4-2,-31,1,1,shine);px(c,turn>0?-10:7,-31,4,1,ink);return}px(c,-9,-32,8,6,ink);px(c,1,-32,8,6,ink);px(c,-1,-31,2,1,ink);px(c,-8,-31,6,4,paint);px(c,2,-31,6,4,paint);px(c,-8,-31,2,1,shine);px(c,2,-31,2,1,shine)};
 if(kind==='band'){px(c,-10,-36,20,3,'#f4ad70');px(c,-2,-36,4,3,'#fff0ae')}
 if(kind==='ribbon'){px(c,2,-41,5,6,ink);px(c,9,-41,5,6,ink);px(c,3,-40,4,4,'#ff6f91');px(c,9,-40,4,4,'#ff6f91');px(c,7,-39,2,3,'#c93f63');px(c,3,-40,2,1,'#ffc0cf')}
 if(kind==='glasses'){if(!back&&!turn){for(const x of [-9,1]){px(c,x,-32,8,1,ink);px(c,x,-26,8,1,ink);px(c,x,-32,1,7,ink);px(c,x+7,-32,1,7,ink)}px(c,-1,-30,2,1,ink)}else if(!back){const x=turn*4-3;px(c,x,-32,7,1,ink);px(c,x,-26,7,1,ink);px(c,x,-32,1,7,ink);px(c,x+6,-32,1,7,ink)}}
 if(kind==='shades')lens('#1b2230','#8fa6c8');
 if(kind==='crown'){px(c,-8,-42,16,7,ink);for(const x of [-8,-2,4])px(c,x,-45,4,4,ink);px(c,-7,-40,14,4,'#ffd24d');for(const x of [-7,-1,5])px(c,x,-44,2,5,'#ffd24d');px(c,-1,-39,2,2,'#e8506a');px(c,-7,-37,14,1,'#d59a22')}
 if(kind==='flower'){for(const [x,y] of [[-9,-41],[-12,-38],[-6,-38],[-11,-35],[-7,-35]])px(c,x,y,4,3,'#ff8fb4');px(c,-9,-38,4,3,'#ffe27a')}
 if(kind==='straw'){px(c,-15,-37,30,4,ink);px(c,-8,-43,16,7,ink);px(c,-14,-36,28,2,'#ecc974');px(c,-7,-42,14,5,'#ecc974');px(c,-7,-38,14,2,'#d9555f')}
 if(kind==='pot'){px(c,-11,-43,22,10,ink);px(c,-15,-39,30,3,ink);px(c,-10,-42,20,8,'#9fb0bb');px(c,-10,-42,20,2,'#dfe9ee');px(c,-14,-38,3,1,'#c9565f');px(c,11,-38,3,1,'#c9565f')}
 if(kind==='oden'){px(c,-1,-45,2,11,'#a87542');px(c,-6,-45,12,4,ink);px(c,-5,-44,10,2,'#f0c27c');px(c,-5,-41,10,4,ink);px(c,-4,-40,8,2,'#fff3dc');px(c,-6,-37,12,4,ink);px(c,-5,-36,10,2,'#d99a58')}
 if(kind==='antenna'){for(const x of [-5,4]){px(c,x,-43,1,8,ink);px(c,x-1,-45,3,3,'#ffe66b')}}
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
/* ---- Skill effects. Everything is drawn in the 800x450 arena, so it keeps the pixel look. ---- */
const GROUND_FX=new Set(['cast','crack','ring','roar','screen','trail']);
function drawFx(c,e){
 const k=1-e.life/e.max,a=1-k,grow=1-(1-k)**3;c.save();
 if(e.type==='ring'){c.globalAlpha=a;ellipse(c,e.x,e.y+2,e.r*grow,e.r*.52*grow,null,e.color,1+4*a)}
 if(e.type==='roar')for(let i=0;i<4;i++){const q=grow-i*.13;if(q>0){c.globalAlpha=a*.85;ellipse(c,e.x,e.y,e.r*q,e.r*.6*q,null,i%2?'#ffffff':e.color,5*a+1)}}
 if(e.type==='screen'){
   // One soft wash of colour and speed lines rushing out from the caster.
   c.globalAlpha=a*.26;c.fillStyle=e.color;c.fillRect(-8,-8,W+16,H+16);
   for(let i=0;i<26;i++){const n=i*Math.PI*2/26+(i%3)*.07,near=70+grow*150+(i*37)%60,far=near+60+(i*53)%110,w=.012+.012*(i%3);c.globalAlpha=a*.55;poly(c,[[e.x+Math.cos(n)*near,e.y+Math.sin(n)*near],[e.x+Math.cos(n-w)*far,e.y+Math.sin(n-w)*far],[e.x+Math.cos(n+w)*far,e.y+Math.sin(n+w)*far]],i%2?e.light:'#ffffff')}
 }
 if(e.type==='aura'){
   c.globalAlpha=a*.5;for(let i=0;i<3;i++){const q=(k*1.6+i/3)%1;ellipse(c,e.x,e.y-q*52,22*(1-q*.35),9*(1-q*.35),null,i%2?e.light:e.color,3)}
   c.globalAlpha=a;for(let i=0;i<8;i++){const q=(k*1.3+i/8)%1;px(c,e.x+Math.sin(i*2.4)*18,e.y-q*62,2,7,i%2?e.light:'#ffffff')}
 }
 if(e.type==='trail')drawTrail(c,e,k,a);
 if(e.type==='cast'){
   const r=50+26*grow;c.globalAlpha=a*.55;ellipse(c,e.x,e.y+2,r,r*.5,e.color);c.globalAlpha=a;ellipse(c,e.x,e.y+2,r,r*.5,null,e.light,2);
   c.strokeStyle=e.light;c.lineWidth=1.5;c.beginPath();for(let i=0;i<=5;i++){const n=i*Math.PI*.8+k*3;c[i?'lineTo':'moveTo'](e.x+Math.cos(n)*r,e.y+2+Math.sin(n)*r*.5)}c.stroke();
   c.globalAlpha=a*.45;px(c,e.x-30*a,e.y-230,60*a,231,e.color);c.globalAlpha=a*.6;px(c,e.x-14*a,e.y-260,28*a,261,e.light);c.globalAlpha=a*.7;px(c,e.x-5*a,e.y-280,10*a,281,'#ffffff');
   c.globalAlpha=a;for(let i=0;i<18;i++)px(c,e.x+Math.sin(i*2.3)*r*.9,e.y-((k*170+i*23)%150),3,9,i%2?e.light:'#ffffff')
 }
 if(e.type==='crack'){
   c.globalAlpha=Math.min(1,a*1.6);for(let i=0;i<10;i++){const n=i*.63+.2,l=e.r*(.65+.35*((i*7)%5)/4)*Math.min(1,k*6);c.strokeStyle='#4b3a2c';c.lineWidth=3;c.beginPath();c.moveTo(e.x,e.y);for(let j=1;j<=4;j++){const w=(j%2?1:-1)*5;c.lineTo(e.x+Math.cos(n)*l*j/4-Math.sin(n)*w,e.y+(Math.sin(n)*l*j/4+Math.cos(n)*w)*.62)}c.stroke();
     const hop=Math.sin(Math.min(1,k*2.2)*Math.PI)*24;px(c,e.x+Math.cos(n)*l*.75-3,e.y+Math.sin(n)*l*.46-hop,6,5,i%2?'#a58a64':'#6f5a43')}
   c.globalAlpha=a*.6;ellipse(c,e.x,e.y,e.r*grow,e.r*.6*grow,null,'#e6cf9f',6*a)
 }
 if(e.type==='link'){
   c.globalAlpha=a*.7;c.strokeStyle=e.color;c.lineWidth=4*a+1;c.beginPath();c.moveTo(e.x,e.y);c.quadraticCurveTo((e.x+e.x2)/2,(e.y+e.y2)/2-40,e.x2,e.y2);c.stroke();
   c.globalAlpha=1;const q=Math.min(1,k*1.5),x=(1-q)**2*e.x+2*q*(1-q)*(e.x+e.x2)/2+q*q*e.x2,y=(1-q)**2*e.y+2*q*(1-q)*((e.y+e.y2)/2-40)+q*q*e.y2;ellipse(c,x,y,6,6,e.color);ellipse(c,x,y,3,3,'#ffffff')
 }
 if(e.type==='blast'){
   c.translate(e.x,e.y);c.rotate(e.dir);c.globalAlpha=a*.8;for(let i=-5;i<=5;i++){const v=i*10,s=120*grow*(1-Math.abs(i)*.11);poly(c,[[8,v*.4],[8+s,v*1.5-2],[14+s,v*1.5],[8+s,v*1.5+2]],i%2?e.light:e.color)}
   c.globalAlpha=a;ellipse(c,8+20*grow,0,9+7*grow,58*grow,null,e.light,5*a+1);ellipse(c,8+52*grow,0,7+5*grow,40*grow,null,e.color,4*a+1)
 }
 if(e.type==='impact'){
   c.translate(e.x,e.y);const star=(n,r,color)=>{const pts=[];for(let i=0;i<n*2;i++){const q=i*Math.PI/n+.3,l=i%2?r*.38:r*(i%4?.8:1);pts.push([Math.cos(q)*l,Math.sin(q)*l])}poly(c,pts,color)};
   if(e.r>60)for(let i=0;i<16;i++){const n=i*Math.PI/8+.2,near=e.r*(.5+.7*grow),far=near+e.r*(.3+(i*7%5)*.12)*a;c.globalAlpha=a*.85;poly(c,[[Math.cos(n-.05)*near,Math.sin(n-.05)*near],[Math.cos(n)*far,Math.sin(n)*far],[Math.cos(n+.05)*near,Math.sin(n+.05)*near]],i%2?'#fff3bd':e.color)}
   c.globalAlpha=a;star(9,e.r*(.45+.55*grow),e.color);star(9,e.r*.62*(.5+.5*grow),'#fff3bd');star(7,e.r*.34,'#ffffff')
 }
 c.restore()
}
/* What each skill ball leaves behind, one stamp per step of its path. */
function drawTrail(c,e,k,a){
 const kind=e.kind,odd=e.n%2;c.translate(e.x,e.y);
 if(kind==='palm'){if(e.n%3)return;c.rotate(e.dir);c.globalAlpha=a*.7;const v=e.n%6?-12:12;ellipse(c,0,v,9,11,e.color);for(const [u,w] of [[10,-8],[14,0],[10,8]])ellipse(c,u,v+w,3.5,3.5,e.light);return}
 if(kind==='star'||kind==='curve'){c.globalAlpha=a;for(let i=0;i<2;i++){const n=e.n*2.4+i*3.1;starShape(c,Math.cos(n)*(10+26*k),Math.sin(n)*(8+18*k)+k*16,(kind==='star'?9:6)*a+2,n+k*5,(e.n+i)%3?'#ffe48a':(odd?e.light:'#ffffff'))}return}
 if(kind==='slash'){if(e.n%2)return;c.rotate(e.dir);c.globalAlpha=a*.55;crescent(c,0,58*(1-.2*k),24,8*a+2,e.n%4?e.light:e.color);return}
 if(kind==='wave'){c.globalAlpha=a*.65;ellipse(c,0,10,20+44*k,8+17*k,null,odd?'#bdeeff':'#5cc4f2',3*a+1);for(let i=0;i<3;i++){const n=e.n*1.9+i*2.1;px(c,Math.cos(n)*(14+44*k),Math.sin(n)*(12+30*k)-Math.sin(k*Math.PI)*26,4,5,i%2?'#ffffff':'#7bd3f7')}return}
 if(kind==='tornado'){c.globalAlpha=a*.6;for(let i=0;i<3;i++)ellipse(c,Math.sin(e.n+i)*6,14-i*16,(14+i*9)*(1+k),(5+i*3)*(1+k),null,i%2?e.light:e.color,2);return}
 if(kind==='quake'){c.globalAlpha=a*.9;for(let i=0;i<3;i++){const n=e.n*2.2+i*2.1,hop=Math.sin(k*Math.PI)*28;px(c,Math.cos(n)*(12+30*k)-4,14+Math.sin(n)*12-hop,8,7,i%2?'#a58a64':'#5d4b39')}return}
 if(kind==='pierce'){if(e.n%2)return;c.rotate(e.dir);c.globalAlpha=a*.8;ellipse(c,0,0,5+5*k,18+34*k,null,e.n%4?e.light:e.color,4*a+1);return}
 // Power and accelerating shots burn.
 c.globalAlpha=a*.75;const r=(kind==='power'||kind==='accel'?19:12)*(1-.55*k);ellipse(c,Math.sin(e.n*3)*6,-k*16,r,r*.85,k<.3?'#fff2b8':k<.6?'#ffb347':odd?'#ff6a3d':e.color)
}
/* A curved band across the direction of flight, used for waves, blades and gusts. */
function crescent(c,u,half,bulge,thick,color){
 const front=[],back=[];for(let i=-8;i<=8;i++){const q=i/8,edge=1-q*q;front.push([u+bulge*edge,q*half]);back.unshift([u+bulge*edge-thick*Math.sqrt(edge),q*half])}
 poly(c,[...front,...back],color)
}
function starShape(c,x,y,r,spin,color){const pts=[];for(let i=0;i<10;i++){const a=spin+i*Math.PI/5,l=i%2?r*.45:r;pts.push([x+Math.cos(a)*l,y+Math.sin(a)*l])}poly(c,pts,color)}
/* The large shape that travels with each skill ball. */
const SHAPE_SCALE={wave:1.3,palm:1.45,star:1.35,tornado:1.45,slash:1.5,power:1.5,accel:1.5,curve:1.5,pierce:1.55,quake:1.4};
function drawSkillShape(c,b,x,y,dir,team,clock){
 const E=team.effect,L=team.light,beat=Math.sin(clock*30),kind=b.kind,speed=len(b.vx,b.vy);c.save();c.translate(Math.round(x),Math.round(y));
 // A pulsing halo behind every skill, then the shape itself, larger than the ball's real reach.
 for(let i=3;i>0;i--){c.globalAlpha=.13;ellipse(c,0,0,i*21+beat*3,i*18+beat*3,i%2?E:L)}
 const big=SHAPE_SCALE[kind]||1.4;c.scale(big,big);
 if(kind==='tornado'){
   for(let i=0;i<9;i++){const r=9+i*5,sway=Math.sin(clock*9+i*.7)*5;c.globalAlpha=.75-i*.04;ellipse(c,sway,14-i*9,r,r*.32,i%2?E+'55':null,i%2?L:E,3)}
   c.globalAlpha=1;for(let i=0;i<8;i++){const q=clock*12+i*.8,r=16+i*4;px(c,Math.cos(q)*r,10-i*9+Math.sin(q)*r*.3,4,3,i%2?'#ffffff':'#9fb98a')}c.restore();return
 }
 if(kind==='star'){
   c.globalAlpha=.4;starShape(c,0,0,38+beat*3,clock*3,E);c.globalAlpha=.9;starShape(c,0,0,26,-clock*4,L);
   for(let i=0;i<6;i++){const q=clock*6+i*1.05;starShape(c,Math.cos(q)*36,Math.sin(q)*24,6,q,i%2?'#ffffff':'#ffe48a')}c.restore();return
 }
 c.rotate(dir);
 const tail=(length,half,color,alpha)=>{c.globalAlpha=alpha;poly(c,[[8,-half*.7],[12,0],[8,half*.7],[-length*.45,half+beat*2],[-length,beat*5],[-length*.45,-half+beat*2]],color)};
 if(kind==='wave'){
   const S='#2f8fd0',M='#5cc4f2',F='#eafaff';c.globalAlpha=.45;crescent(c,-34,46,16,30,S);c.globalAlpha=.7;crescent(c,-18,54,20,34,S);c.globalAlpha=.85;crescent(c,-4,60,24,26,M);c.globalAlpha=1;crescent(c,2,60,24,8,F);
   for(let i=-7;i<=7;i++){const q=i/7.6,u=26*(1-q*q)+2+Math.sin(clock*22+i*2)*4;ellipse(c,u,q*60,4+Math.abs(i%3),4,F);if(i%2)px(c,u+9+((clock*60+i*13)%14),q*58,3,3,M)}
 }else if(kind==='palm'){
   tail(80,26,E,.35);c.globalAlpha=.8;const pad=(u,v,ru,rv)=>{ellipse(c,u,v,ru+3,rv+3,L);ellipse(c,u,v,ru,rv,E)};pad(-2,0,17,21);for(const [u,v] of [[18,-25],[28,-9],[28,9],[18,25]])pad(u+beat,v,8,8)
 }else if(kind==='slash'){
   for(let i=2;i>=0;i--){c.globalAlpha=.35+.3*(2-i);crescent(c,6-i*20,50-i*7,22,13,i?E:'#ffffff')}c.globalAlpha=1;crescent(c,9,50,22,4,L)
 }else if(kind==='curve'){
   tail(62,13,E,.4);c.globalAlpha=.9;crescent(c,-6,32,24,20,L);c.globalAlpha=1;for(let i=0;i<5;i++)starShape(c,-22-i*13,Math.sin(clock*10+i*1.7)*15,4,clock*5,'#fff6c2')
 }else if(kind==='accel'){
   const l=40+speed*.13;tail(l,18,'#ff6a3d',.6);tail(l*.75,12,'#ffb347',.85);tail(l*.5,6,'#fff6c9',1);for(let i=0;i<5;i++){c.globalAlpha=.4-i*.06;ellipse(c,-l-i*13,Math.sin(i*4+clock*20)*7,7+i*2,6+i*2,'#e9e2da')}
 }else if(kind==='power'){
   tail(105,24,E,.45);tail(78,16,'#ffd27a',.75);tail(50,9,'#ffffff',.95);c.globalAlpha=.8;crescent(c,8,24,16,8,'#fff3c4')
 }else if(kind==='pierce'){
   tail(70,12,E,.45);c.globalAlpha=.95;poly(c,[[34,0],[6,-15],[6,15]],L);poly(c,[[34,0],[6,-5],[6,6]],E);for(let i=0;i<5;i++){c.globalAlpha=.85-i*.13;ellipse(c,4-i*13,0,5,17+i*2+beat*2,null,i%2?L:E,3)}
 }else if(kind==='quake'){
   tail(90,30,'#b79a6e',.55);c.globalAlpha=1;for(let i=0;i<8;i++){const q=clock*10+i*.785,r=25+(i%2)*10;px(c,Math.cos(q)*r-8,Math.sin(q)*r-8,16,15,'#4f4132');px(c,Math.cos(q)*r-6,Math.sin(q)*r-6,12,9,i%2?'#a58a64':'#c7ad82')}
 }else{
   tail(72,15,E,.45);tail(48,8,L,.8);c.globalAlpha=.9;ellipse(c,0,0,15+beat*2,19+beat*2,null,L,3)
 }
 c.restore()
}
function drawWall(c,w,team,clock){
 const nx=Math.cos(w.angle),ny=Math.sin(w.angle),fade=Math.min(1,w.life*2)*Math.min(1,(WALL.life-w.life)*6+.15),high=38;
 const at=(q,z,push=0)=>{const n=30*(1-q*q)-10+push;return [w.x-ny*WALL.half*q+nx*n,w.y+nx*WALL.half*q+ny*n-z]};
 c.save();const glow=w.flash>0?.35:0;
 for(let i=0;i<8;i++){const a=i/4-1,b=(i+1)/4-1;c.globalAlpha=fade*((i%2?.42:.54)+glow);poly(c,[at(a,0),at(b,0),at(b,high),at(a,high)],team.color);c.globalAlpha=fade*.5;poly(c,[at(a,high),at(b,high),at(b,high,-20),at(a,high,-20)],team.light);c.globalAlpha=fade*.3;poly(c,[at(a,0),at(b,0),at(b,0,-20),at(a,0,-20)],team.shade)}
 const line=(z,push,color,lw)=>{c.strokeStyle=color;c.lineWidth=lw;c.beginPath();for(let i=-8;i<=8;i++){const p=at(i/8,z,push);c[i>-8?'lineTo':'moveTo'](...p)}c.stroke()};
 c.globalAlpha=fade;line(0,0,team.shade,5);line(high,-20,team.light,3);line(high,0,'#ffffff',4);
 for(const q of [-1,1]){c.strokeStyle=team.light;c.lineWidth=3;c.beginPath();c.moveTo(...at(q,0));c.lineTo(...at(q,high));c.stroke()}
 // One paw crest per remaining hit, and a glint that runs along the rim.
 for(let i=0;i<w.hp;i++){const [x,y]=at((i-(w.hp-1)/2)*.62,high*.62,-10);ellipse(c,x,y+3,8,7,'#ffffff');for(const [dx,dy] of [[-9,-4],[-3,-9],[4,-9],[10,-4]])ellipse(c,x+dx,y+dy,3,3.5,'#ffffff')}
 const g=at(Math.sin(clock*3),high);ellipse(c,g[0],g[1],6,4,'#ffffff');c.restore()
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
   if(!portrait)for(const e of g.fx)if(GROUND_FX.has(e.type))drawFx(c,e);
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
     if((q.boost>0||q.dash>0)&&len(q.vx,q.vy)>20)for(let i=3;i>0;i--){c.globalAlpha=.42-i*.1;catSprite(c,x-q.vx*.05*i,y-q.vy*.05*i,t,q.role,q.dir,q.walk,true,1,{});c.globalAlpha=1}
     catSprite(c,x,y,t,q.role,q.dir+(portrait?Math.PI/2:0),q.walk,len(q.vx,q.vy)>5,1,{holding:b.holder===q.id,wind:q.wind});
     if(chosen){poly(c,[[x-5,y-53],[x+5,y-53],[x,y-46]],'#fff5ad');px(c,x-3,y-54,6,1,'#fffbe0');if(q.gauge>=99.999)label(c,'★',x+15,y-40,t.light,13)}
     else if(q.gauge>=99.999){px(c,x+10,y-39,3,3,t.light);px(c,x+11,y-40,1,5,t.light)}
     if(q.outer)px(c,x-2,y+10,4,2,t.color);
     if(chosen&&q.cooldown>0){px(c,x-11,y+9,22,2,'#345451');px(c,x-11,y+9,22*(1-q.cooldown),2,'#d4f2b2')}
     if(b.holder===q.id&&chosen&&g.charging){px(c,x-17,y-62,34,6,'#263e3e');px(c,x-16,y-61,32*g.charge,4,g.charge>=.95?'#ffca74':'#cfe9a8')}
   }
   if(!portrait)for(const w of g.walls)drawWall(c,w,TEAM[w.side?g.rival:g.team],g.clock);
   this.ball(alpha,portrait);
   if(!portrait)for(const e of g.fx)if(!GROUND_FX.has(e.type))drawFx(c,e);
   for(const p of g.particles){const v=viewPoint(p.x,p.y,portrait);px(c,v.x,v.y,p.size,p.size,p.color)}
   if(g.flash>0){c.fillStyle='#ffdbbd22';c.fillRect(0,0,this.canvas.width,this.canvas.height)}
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
       const a=Math.atan2(vy,vx);if(!portrait)drawSkillShape(c,b,x,y-z,a,t,g.clock);let tx=x-Math.cos(a)*11,ty=y-z-Math.sin(a)*11;
       poly(c,[[tx,ty],[tx-Math.cos(a)*19+Math.sin(a)*8,ty-Math.sin(a)*19-Math.cos(a)*8],[tx-Math.cos(a)*13,ty-Math.sin(a)*13],[tx-Math.cos(a)*24-Math.sin(a)*5,ty-Math.sin(a)*24+Math.cos(a)*5]],effect);
       ellipse(c,x,y-z,b.kind==='star'?12:9,b.kind==='star'?9:7,null,effect,2);
       if(t?.element==='불꽃'){
         const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,flicker=Math.sin(g.clock*35)*4;
         for(let i=0;i<4;i++){let xx=x-dx*(13+i*7),yy=y-z-dy*(13+i*7),w=8-i;poly(c,[[xx+nx*w,yy+ny*w],[xx-dx*(12+flicker)+nx*2,yy-dy*(12+flicker)+ny*2],[xx-nx*w,yy-ny*w]],i%2?'#ffca65':'#ff7549')}
         ellipse(c,x-dx*6,y-z-dy*6,8,5,'#fff1a2a0')
       }
       if(t?.element==='번개'){c.strokeStyle='#fff5e7';c.lineWidth=2;c.beginPath();c.moveTo(x-10,y-z-5);c.lineTo(x-16,y-z-10);c.lineTo(x-13,y-z-15);c.lineTo(x-23,y-z-18);c.stroke();px(c,x+8,y-z+4,3,2,effect)}
       if(t?.element==='투지'){const dx=Math.cos(a),dy=Math.sin(a);c.lineWidth=2;for(let i=0;i<5;i++){const o=(i-2)*5,l=22+(i*7+Math.floor(g.clock*30)*5)%18;c.strokeStyle=i%2?'#ffd36b':'#ffe9ef';c.beginPath();c.moveTo(x-dx*9-dy*o,y-z-dy*9+dx*o);c.lineTo(x-dx*(9+l)-dy*o,y-z-dy*(9+l)+dx*o);c.stroke()}}
       if(t?.element==='얼음'){for(let i=0;i<4;i++){let xx=x+Math.cos(i*Math.PI/2+g.clock*2)*12,yy=y-z+Math.sin(i*Math.PI/2+g.clock*2)*12;px(c,xx-2,yy,5,1,'#d6f6ff');px(c,xx,yy-2,1,5,'#d6f6ff')}}
       if(t?.element==='바람'){for(let i=0;i<3;i++){let a2=g.clock*8+i*2.1,xx=x+Math.cos(a2)*15,yy=y-z+Math.sin(a2)*11;poly(c,[[xx-3,yy],[xx,yy-4],[xx+4,yy-1],[xx+1,yy+3]],i%2?'#d8ef99':'#8fce8d')}}
     }
   }
   ellipse(c,x,y+3,7,3,'#294b3d60');y-=z;
   px(c,x-5,y-4,10,8,'#73483c');px(c,x-4,y-5,8,10,'#73483c');px(c,x-4,y-3,8,6,'#efab59');px(c,x-3,y-4,6,8,'#efab59');px(c,x-3,y-3,4,2,'#fff1aa');px(c,x+2,y-1,2,4,'#af6c48');px(c,x-3,y+2,4,1,'#b26b45');px(c,x-1,y+3,4,1,'#b26b45');
   if(b.state==='loose'){ellipse(c,x,groundY+2,10+Math.sin(g.clock*4)*2,6,null,'#fff1b5',1)}
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={DodgeGame,TEAM,LEAGUE,CLUB,LOOKS,lookCoat,ROLES,roleInfo,FIELD,BOUNDS,roleBounds,project,segmentDistance,viewPoint,worldPoint};
