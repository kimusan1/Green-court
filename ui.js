'use strict';
/* GREEN COURT v3.0: Canvas scene graph, hit regions and touch coordinate transforms.
   The DOM is only a bootstrap surface; no HTML menus, buttons, HUD or dialog. */
(()=>{
const canvas=document.getElementById('game'),c=canvas.getContext('2d'),g=new DodgeGame({infieldCount:5});
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const world=surface(W,H),hero=surface(320,144),renderer=new Renderer(world,g);
drawHero(hero);
const portraits=TEAM.map(t=>ROLES.map((_,i)=>{const a=surface(56,56);drawPortrait(a,t,i);return a}));
const C={background:'#142e2c',panel:'#24463e',panel2:'#30564a',edge:'#537765',cream:'#f8edc9',muted:'#b6cdb1',dark:'#193b34',accent:'#d6eaa4',ink:'#193b34'};
let chosenTeam=0,chosenFormat=5,difficulty='normal',sound=false,audio=null,tutorialSeen=false;
let layout={},buttons=[],focusId='',pressed=null,gesture=null,last=performance.now(),acc=0,lastViewport='',forcedLandscape=false;
const STEP=1/120,TUTORIAL_KEY='greenCourtTutorial:v2.1';
try{tutorialSeen=window.localStorage?.getItem(TUTORIAL_KEY)==='done'}catch{}
const lessons=[
 ['이동 연습','방향키 또는 손가락 드래그로 이동하세요.'],
 ['공 획득','공 가까이 이동하면 자동으로 잡습니다.'],
 ['패스 연습','아군을 탭하거나 방향을 맞추고 X를 누르세요.'],
 ['공격과 스킬','PC는 C로 스킬, Space로 일반 슛. 터치는 길게 눌렀다 떼세요.'],
 ['캐치 연습','공이 가까워질 때 내 선수 또는 빈 코트를 탭하세요. PC는 Space.']
];
function markTutorialSeen(){tutorialSeen=true;try{window.localStorage?.setItem(TUTORIAL_KEY,'done')}catch{}}
 function beep(kind){
   if(!sound)return;
   try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
     const map={start:[440,610,.17,'triangle'],throw:[350,130,.13,'sine'],pass:[480,720,.11,'triangle'],passReceive:[580,850,.12,'triangle'],pickup:[450,620,.10,'sine'],hit:[180,64,.18,'square'],catch:[430,880,.21,'triangle'],dodge:[330,500,.07,'sine'],skill:[420,1040,.35,'triangle'],roundEnd:[340,770,.35,'triangle'],switch:[470,530,.07,'sine'],block:[140,440,.12,'triangle']},m=map[kind];if(!m)return;
     const o=audio.createOscillator(),v=audio.createGain(),n=audio.currentTime;o.type=m[3];o.frequency.setValueAtTime(m[0],n);o.frequency.exponentialRampToValueAtTime(m[1],n+m[2]);v.gain.setValueAtTime(.045,n);v.gain.exponentialRampToValueAtTime(.0001,n+m[2]);o.connect(v);v.connect(audio.destination);o.start(n);o.stop(n+m[2])
   }catch(e){}
 }
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function panel(x,y,w,h,fill=C.panel,border=C.edge){
 rect(x+3,y+4,w,h,'#0f2725');rect(x,y,w,h,border);rect(x+2,y+2,w-4,h-4,fill);
 rect(x+3,y+3,w-6,2,'#ffffff12');
}
function text(t,x,y,size=16,color=C.cream,align='left',bold=false,max=undefined){
 c.font=(bold?'700 ':'500 ')+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
 if(max!==undefined)c.fillText(String(t),x,y,Math.max(1,max));else c.fillText(String(t),x,y);
}
function wrap(t,x,y,width,size=14,color=C.muted,leading=19){
 c.font='500 '+size+'px system-ui, sans-serif';let line='',n=0;
 for(const word of t.split(' ')){const next=line?line+' '+word:word;if(c.measureText(next).width>width&&line){text(line,x,y+n*leading,size,color);line=word;n++}else line=next}
 if(line)text(line,x,y+n*leading,size,color);return n+1;
}
const contains=(r,p)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
function hit(id,label,x,y,w,h,action){const b={id,label,x,y,w,h,action};buttons.push(b);return b}
function button(id,label,x,y,w,h,action,selected=false,primary=false){
 hit(id,label,x,y,w,h,action);const active=selected||primary,down=pressed?.id===id;
 panel(x,y,w,h,active?(down?'#aac080':C.accent):(down?'#416b5b':C.panel2),focusId===id?'#fff8ce':active?'#ecf5bd':C.edge);
 text(label,x+w/2,y+h/2,Math.min(16,h*.44),active?C.ink:C.cream,'center',true,w-12);
}
function toggleSound(){sound=!sound;beep('switch')}
function cancelGesture(){if(gesture?.charged){g.charging=false;g.charge=0}gesture=null;pressed=null;g.touchVector=[0,0]}
function transition(){cancelGesture();g.clearInput();focusId='';refresh(true);canvas.focus({preventScroll:true})}
function beginMatch(rival=null){g.infieldCount=chosenFormat;g.start(chosenTeam,rival,difficulty);transition()}
function beginTutorial(){g.infieldCount=chosenFormat;g.beginTraining(chosenTeam,null,difficulty);transition()}
function start(){tutorialSeen?beginMatch():beginTutorial()}
function completeTraining(){markTutorialSeen();beginMatch()}
function showLobby(){g.lobby();transition()}
function pause(){g.pause();transition()}
function viewport(){const v=window.visualViewport;return {w:Math.max(1,Math.floor(v?.width||window.innerWidth||800)),h:Math.max(1,Math.floor(v?.height||window.innerHeight||450)),left:v?.offsetLeft||0,top:v?.offsetTop||0}}
function isPhone(v=viewport()){return Math.min(v.w,v.h)<=700&&(v.w<=700||/iPhone|iPod|Android.*Mobile/i.test(window.navigator?.userAgent||'')||!!window.matchMedia?.('(pointer:coarse)')?.matches)}
function fit(x,y,w,h){const width=Math.min(w,h*W/H),height=width*H/W;return {x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height}}
function resize(){
 const v=viewport(),menu=g.mode==='menu',rotate=!menu&&isPhone(v)&&v.h>v.w;
 const vw=rotate?v.h:v.w,vh=rotate?v.w:v.h,dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 const key=[menu,rotate,v.w,v.h,v.left,v.top,dpr].join(':');if(key===lastViewport)return;
 cancelGesture();g.clearInput();lastViewport=key;forcedLandscape=rotate;acc=0;last=performance.now();
 const portrait=menu&&vw/vh<1.05;
 let bw,bh,scale,ox=0,oy=0;
 if(menu){bw=portrait?420:900;bh=portrait?720:510;scale=Math.min(vw/bw,vh/bh);ox=(vw-bw*scale)/2;oy=(vh-bh*scale)/2}
 else{scale=Math.min(vw/760,vh/410,1.65);bw=vw/scale;bh=vh/scale}
 layout={width:bw,height:bh,scale,ox,oy,screenWidth:v.w,screenHeight:v.h,dpr,portrait,side:!menu&&bw/bh>=1.74,court:null};
 canvas.width=Math.round(v.w*dpr);canvas.height=Math.round(v.h*dpr);
 Object.assign(canvas.style,{left:v.left+'px',top:v.top+'px',width:v.w+'px',height:v.h+'px'});
}
function backdrop(w,h){
 rect(0,0,w,h,C.background);
 for(let y=10;y<h;y+=24)for(let x=10+(y%48?3:12);x<w;x+=24){rect(x,y,2,2,'#385748');}
}
function teamCard(i,x,y,w,h,portrait){
 const t=TEAM[i],selected=i===chosenTeam;hit('team'+i,t.name,x,y,w,h,()=>{chosenTeam=i;beep('switch')});
 panel(x,y,w,h,selected?'#385e49':C.panel,focusId==='team'+i?'#fff9d3':selected?t.light:C.edge);
 rect(x+3,y+3,w-6,4,t.color);
 const size=portrait?50:64;c.imageSmoothingEnabled=false;
 c.drawImage(portraits[i][0],x+(w-size)/2,y+12,size,size);
 text(t.name,x+w/2,y+size+25,portrait?15:17,t.light,'center',true,w-14);
 text(t.breed+' · '+t.element,x+w/2,y+size+44,12,C.muted,'center',false,w-10);
 text(t.description,x+w/2,y+size+62,11,C.cream,'center',false,w-12);
 if(selected){rect(x+w-22,y+9,14,14,t.light);text('✓',x+w-15,y+16,12,C.ink,'center',true)}
}
function menu(){
 const {width:w,height:h,portrait:p}=layout;backdrop(w,h);
 if(p){
  panel(14,12,w-28,100,'#294e43');c.drawImage(hero,17,15,w-34,94);
  rect(17,15,w-34,94,'#173b3090');text('GREEN COURT',w/2,52,31,C.cream,'center',true);text('냥볼 리그',w/2,82,15,C.accent,'center',true);
  text('팀 선택',18,132,18,C.cream,'left',true);button('sound',sound?'♪ ON':'♪ OFF',329,116,74,32,toggleSound);
  for(let i=0;i<4;i++)teamCard(i,16+i%2*198,156+Math.floor(i/2)*126,190,120,true);
  text('경기 인원',18,424,13,C.muted,'left',true);button('format5','5 내야 + 3 외야',16,438,190,39,()=>chosenFormat=5,chosenFormat===5);button('format2','2 내야 + 3 외야',214,438,190,39,()=>chosenFormat=2,chosenFormat===2);
  text('난이도',18,497,13,C.muted,'left',true);
  ['easy','normal','hard'].forEach((d,i)=>button('level'+d,['입문','일반','도전'][i],16+i*132,511,124,39,()=>difficulty=d,difficulty===d));
  button('start','경기 시작  ▶',16,573,388,57,start,false,true);button('tutorial','튜토리얼',16,641,388,46,beginTutorial);
 }else{
  panel(18,16,864,99,'#294e43');c.drawImage(hero,560,19,319,93);rect(560,19,319,93,'#1b3c3933');
  text('GREEN COURT',40,49,36,C.cream,'left',true);text('냥볼 리그',42,86,16,C.accent,'left',true);
  button('sound',sound?'♪ ON':'♪ OFF',470,35,78,40,toggleSound);
  text('팀 선택',22,137,18,C.cream,'left',true);
  for(let i=0;i<4;i++)teamCard(i,18+i*219,156,207,145,false);
  text('경기 인원',22,323,13,C.muted,'left',true);button('format5','5 내야 + 3 외야',18,338,200,43,()=>chosenFormat=5,chosenFormat===5);button('format2','2 내야 + 3 외야',226,338,200,43,()=>chosenFormat=2,chosenFormat===2);
  text('난이도',454,323,13,C.muted,'left',true);['easy','normal','hard'].forEach((d,i)=>button('level'+d,['입문','일반','도전'][i],450+i*146,338,138,43,()=>difficulty=d,difficulty===d));
  button('start','경기 시작  ▶',18,408,565,65,start,false,true);button('tutorial','튜토리얼',598,408,284,65,beginTutorial);
 }
}
function lives(team,side,x,y,space=12){
 for(let i=0;i<g.infieldCount;i++){rect(x+i*space,y,space-3,7,i<g.live(side).length?team.light:'#49685b')}
}
function scoreTeam(side,x,y,w,small=false){
 const t=TEAM[side?g.rival:g.team],s=small?30:34;
 c.drawImage(portraits[side?g.rival:g.team][0],x,y,s,s);
 text(t.name,x+s+7,y+8,small?12:14,t.light,'left',true,w-s-7);
 lives(t,side,x+s+7,y+21,small?10:12)
}
function gauge(x,y,w,h,p){rect(x,y,w,h,'#132e2a');rect(x+2,y+2,(w-4)*p.gauge/100,h-4,p.gauge>=99.999?'#ffe6a1':TEAM[g.team].color)}
function activePanel(x,y,w,h,side){
 const p=g.active;if(!p)return;const role=ROLES[p.role];panel(x,y,w,h);
 const icon=side?34:38;c.drawImage(portraits[g.team][p.role],x+7,y+7,icon,icon);
 text(role.name+' · '+role.role,x+icon+13,y+17,side?12:14,C.cream,'left',true,w-icon-20);
 text(role.skill,x+icon+13,y+33,side?11:13,TEAM[g.team].light,'left',false,w-icon-20);
 if(side){gauge(x+8,y+49,w-16,9,p);text(Math.floor(p.gauge)+'%',x+8,y+68,12,C.muted);text(p.gauge>=99.999?'스킬 준비!':g.ball.holder===p.id?'공 보유':'',x+w-8,y+68,11,C.accent,'right',true,w-48)}
 else{let gx=x+w*.57,gw=w*.43-13;gauge(gx,y+13,gw,12,p);text(Math.floor(p.gauge)+'%'+(p.gauge>=99.999?' · 스킬 준비!':g.ball.holder===p.id?' · 공 보유':''),gx,y+35,12,C.accent,'left',true,gw)}
}
function lesson(x,y,w,h,side){
 const i=Math.min(4,g.training.step);panel(x,y,w,h,'#385849','#b7c992');
 text('연습 '+(i+1)+'/5',x+9,y+13,11,C.accent,'left',true);text(lessons[i][0],x+9,y+31,14,C.cream,'left',true,w-18);
 if(side){wrap(lessons[i][1],x+9,y+47,w-18,11,C.cream,12);button('trainingSkip','건너뛰기',x+7,y+h-30,w-14,25,completeTraining)}
 else{text(lessons[i][1],x+113,y+22,13,C.cream,'left',false,w-224);button('trainingSkip','건너뛰기',x+w-102,y+9,94,h-18,completeTraining)}
}
function match(){
 const {width:w,height:h,side}=layout;backdrop(w,h);
 const practice=!!g.training&&g.mode!=='trainingend',paused=g.mode==='paused';
 const status=practice?'TRAINING':'ROUND '+g.round+'  ·  '+Math.max(0,Math.ceil(g.remaining))+'s';
 let court;
 if(side){
  const sw=practice?172:144,sx=w-sw-7;court=fit(6,6,sx-12,h-12);
  panel(sx,6,sw,h-12);scoreTeam(0,sx+8,16,sw-16,true);
  text(g.score.join(' : '),sx+sw/2,61,29,C.cream,'center',true);
  text(status,sx+sw/2,84,12,C.accent,'center',true,sw-12);
  scoreTeam(1,sx+8,101,sw-16,true);
  activePanel(sx+6,138,sw-12,78,true);
  if(practice)lesson(sx+6,223,sw-12,h-223-75,true);
  button('pause',paused?'▶ 계속':'Ⅱ 정지',sx+6,h-69,sw/2-9,30,pause);
  button('home','팀 선택',sx+sw/2,h-69,sw/2-6,30,showLobby);
  button('sound',sound?'♪ ON':'♪ OFF',sx+6,h-35,sw-12,28,toggleSound);
 }else{
  const head=54,foot=practice?111:55;court=fit(6,head+5,w-12,h-head-foot-10);
  panel(6,5,w-12,48);scoreTeam(0,14,12,w*.28);scoreTeam(1,w*.55,12,w*.23);
  text(g.score.join(' : '),w*.43,19,25,C.cream,'center',true);text(status,w*.43,40,11,C.accent,'center',true);
  const bw=50;button('pause',paused?'▶':'Ⅱ',w-3*bw-15,12,bw-4,34,pause);button('home','팀',w-2*bw-15,12,bw-4,34,showLobby);button('sound',sound?'♪ ON':'♪ OFF',w-bw-15,12,bw+4,34,toggleSound);
  if(practice)lesson(6,h-108,w-12,49,false);
  activePanel(6,h-53,w-12,47,false)
 }
 layout.court=court;c.imageSmoothingEnabled=false;rect(court.x-2,court.y-2,court.w+4,court.h+4,'#779b70');c.drawImage(world,court.x,court.y,court.w,court.h);
 if(g.mode!=='playing')dialog();
}
let keyboardHelp=false;
function dialog(){
 const {width:w,height:h}=layout;buttons=[];rect(0,0,w,h,'#102b28ba');
 if(g.mode==='paused'&&keyboardHelp){
   const x=w/2-278,y=h/2-176;
   panel(x,y,556,352,'#23483f',C.edge);
   text('키보드 조작',w/2,y+29,22,C.cream,'center',true);
   const rows=[
     ['키','공격 · 공 보유','수비 · 공 없음'],
     ['Space','던지기 · 길게 눌러 차지','타이밍 캐치'],
     ['Z','대시','대시'],
     ['X','패스','내야 선수 교대'],
     ['C','스킬 던지기 · 100%','—']
   ];
   rows.forEach((row,i)=>{
     const top=y+52+i*37;
     if(i%2===0)rect(x+14,top,528,36,C.panel2);
     row.forEach((label,j)=>text(label,x+[69,225,435][j],top+18,16,!i||!j?C.accent:C.cream,'center',true))
   });
   text('방향키 / WASD  이동·조준      P / Esc  일시정지·재개',w/2,y+266,15,C.cream,'center');
   button('keyboardBack','정지 메뉴로 돌아가기',x+16,y+296,524,40,()=>{keyboardHelp=false;focusId='keyboard'},false,true);
   return
 }
 let title,detail,primary,action;
 if(g.mode==='paused'){title='잠깐 쉬어가기';detail='경기 상태를 그대로 유지합니다.';primary='계속하기';action=pause}
 else if(g.mode==='trainingend'){markTutorialSeen();title='튜토리얼 완료!';detail='이제 경기에 도전하세요.';primary='경기 시작';action=completeTraining}
 else if(g.mode==='roundend'){title='라운드 종료';detail=g.roundReason+' · '+g.score.join(' : ');primary='다음 라운드';action=()=>{g.nextRound();transition()}}
 else{title=TEAM[g.score[0]===2?g.team:g.rival].name+' 승리!';detail=g.score.join(' : ')+' · 공격 '+g.stats.hits+' / 캐치 '+g.stats.catches+' / 패스 '+g.stats.passes;primary='다시 경기';action=()=>beginMatch(g.rival)}
 const dw=Math.min(w-30,400),dh=194,x=(w-dw)/2,y=(h-dh)/2;panel(x,y,dw,dh,'#31564a','#d1e5a4');
 text(title,w/2,y+39,24,C.cream,'center',true,dw-24);text(detail,w/2,y+80,14,C.muted,'center',false,dw-24);
 button('dialogPrimary',primary,x+12,y+116,dw-24,35,action,false,true);const paused=g.mode==='paused';
 if(paused)button('keyboard','키보드',x+12,y+156,dw/2-16,28,()=>{keyboardHelp=true;focusId='keyboardBack'});
 button('dialogSecondary','팀 선택',paused?x+dw/2+4:x+12,y+156,paused?dw/2-16:dw-24,28,showLobby);
}
function refresh(force=false){
 resize();buttons=[];const l=layout;
 c.setTransform(l.dpr,0,0,l.dpr,0,0);rect(0,0,l.screenWidth,l.screenHeight,C.background);c.save();
 if(forcedLandscape){c.translate(l.screenWidth,0);c.rotate(Math.PI/2)}
 c.translate(l.ox,l.oy);c.scale(l.scale,l.scale);c.imageSmoothingEnabled=false;
 if(g.mode==='menu')menu();else{renderer.draw(clamp(acc/STEP,0,1));match()}
 c.restore();
}
function point(e){
 const r=canvas.getBoundingClientRect(),l=layout,sx=(e.clientX-r.left)*l.screenWidth/r.width,sy=(e.clientY-r.top)*l.screenHeight/r.height;
 const x=forcedLandscape?sy:sx,y=forcedLandscape?l.screenWidth-sx:sy;return {x:(x-l.ox)/l.scale,y:(y-l.oy)/l.scale}
}
function courtPoint(p){const r=layout.court;return {x:clamp((p.x-r.x)*W/r.w,0,W),y:clamp((p.y-r.y)*H/r.h,0,H)}}
function friendlyAt(x,y){const distance=p=>len(p.x-x,p.y-16-y);return g.players.filter(p=>p.side===0&&p.alive&&distance(p)<24).sort((a,b)=>distance(a)-distance(b))[0]}
function validGesture(t){return t&&g.mode==='playing'&&g.countdown<=0&&t.round===g.round&&t.stage===g.training?.step}
function capture(e){try{canvas.setPointerCapture(e.pointerId)}catch{}}
canvas.addEventListener('pointerdown',e=>{
 if(gesture||pressed)return;
 const p=point(e),button=buttons.find(b=>contains(b,p));
 if(button){e.preventDefault();pressed={id:button.id,pointerId:e.pointerId};focusId='';capture(e);return}
 if(g.mode!=='playing'||g.countdown>0||!layout.court||!contains(layout.court,p))return;
 const {x,y}=courtPoint(p),friend=friendlyAt(x,y);
 if(e.pointerType!=='touch'&&e.pointerType!=='pen'){if(g.ball.holder===g.selected)g.aim(x,y);else if(!g.training&&friend&&friend.id!==g.selected)g.choose(friend.id);return}
 e.preventDefault();capture(e);const held=g.ball.holder===g.selected;
 gesture={id:e.pointerId,x,y,clientX:e.clientX,clientY:e.clientY,stage:g.training?.step,round:g.round,selected:g.selected,held,friend:friend?.id,dragged:false,charged:false};
 if(held&&!friend){g.aim(x,y);g.charging=true;g.charge=0;gesture.charged=true}
});
canvas.addEventListener('pointermove',e=>{
 const t=gesture;if(!t||t.id!==e.pointerId)return;e.preventDefault();if(!validGesture(t)){cancelGesture();return}
 const dx=e.clientX-t.clientX,dy=e.clientY-t.clientY;
 if(!t.dragged&&len(dx,dy)>9){t.dragged=true;if(t.charged){g.charging=false;g.charge=0;t.charged=false}}
 if(t.dragged)g.touchVector=len(dx,dy)>5?(forcedLandscape?norm(dy,-dx):norm(dx,dy)):[0,0];
});
canvas.addEventListener('pointerup',e=>{
 if(pressed?.pointerId===e.pointerId){const id=pressed.id;pressed=null;const b=buttons.find(b=>b.id===id&&contains(b,point(e)));if(b){b.action();refresh()}return}
 const t=gesture;if(!t||t.id!==e.pointerId)return;e.preventDefault();const valid=validGesture(t);gesture=null;g.touchVector=[0,0];
 if(!valid||t.dragged){if(t.charged){g.charging=false;g.charge=0}return}
 const {x,y}=courtPoint(point(e)),p=g.active,ally=g.byId(t.friend);
 if(!p){g.charging=false;g.charge=0;return}
 if(t.held&&p.id===t.selected&&g.ball.holder===p.id){
  if(ally?.alive&&ally.id!==p.id)g.launch(p,ally.x-p.x,ally.y-p.y,.25,ally);
  else if(!ally){g.aim(x,y);g.attack(p,Math.max(.18,g.charge))}
  g.charging=false;g.charge=0
 }else if(!t.held&&g.ball.holder!==p.id){if(!g.training&&ally?.alive&&ally.id!==p.id)g.choose(ally.id);else if(g.dodge(p))p.catchWindow=.32}
 else if(t.charged){g.charging=false;g.charge=0}
});
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(gesture?.id===e.pointerId||pressed?.pointerId===e.pointerId)cancelGesture()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const supported=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyX','KeyZ','KeyC','Escape','KeyP']);
window.addEventListener('keydown',e=>{
 if(e.repeat&&supported.has(e.code)){e.preventDefault();return}
 if(keyboardHelp&&(e.code==='Escape'||e.code==='KeyP')){e.preventDefault();keyboardHelp=false;focusId='keyboard';refresh();return}
 if(e.code==='Tab'&&buttons.length){e.preventDefault();let i=buttons.findIndex(b=>b.id===focusId);i=(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length;focusId=buttons[i].id;canvas.setAttribute('aria-label',buttons[i].label);return}
 if((e.code==='Enter'||e.code==='Space'&&g.mode!=='playing')&&focusId){const b=buttons.find(b=>b.id===focusId);if(b){e.preventDefault();b.action();refresh();return}}
 if(supported.has(e.code)&&g.mode!=='menu'){e.preventDefault();g.press(e.code);refresh()}
});
window.addEventListener('keyup',e=>{if(supported.has(e.code)&&g.mode!=='menu'){e.preventDefault();g.releaseKey(e.code)}});
window.addEventListener('blur',()=>{cancelGesture();g.clearInput();if(g.mode==='playing'&&(document.hidden||!isPhone()))g.pause();refresh()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();if(g.mode==='playing')g.pause();refresh()}});
for(const name of ['resize','orientationchange'])window.addEventListener(name,()=>refresh());
for(const name of ['resize','scroll'])window.visualViewport?.addEventListener(name,()=>refresh());
function frame(now){
 const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;acc+=dt;let n=0;
 while(acc>=STEP&&n++<30){g.update(STEP);if(gesture&&!validGesture(gesture))cancelGesture();acc-=STEP}
 while(g.events.length)beep(g.events.shift().type);
 refresh();requestAnimationFrame(frame)
}
window.getGameState=()=>({...g.snapshot(),forcedLandscape,ui:{...layout,chosenTeam,chosenFormat,difficulty,tutorialSeen,buttons:buttons.map(({action,...b})=>b)}});
refresh();requestAnimationFrame(frame);
})();
