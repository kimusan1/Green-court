'use strict';
/* GREEN COURT v4.1: Canvas scene graph, hit regions and touch coordinate transforms.
   The DOM is only a bootstrap surface; no HTML menus, buttons, HUD or dialog. */
(()=>{
const canvas=document.getElementById('game'),c=canvas.getContext('2d'),g=new DodgeGame();
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const world=surface(W,H),glow=surface(32,18),renderer=new Renderer(world,g);
const C={ink:'#12261d',sub:'#56685d',surface:'#ffffff',soft:'#ebf1ea',softDown:'#d9e4d8',line:'#d3ded3',grass:'#2c7a4c',grassAlt:'#297347',chalk:'#ffffff',onGrass:'#e2f3e2',hud:'#10231beb',hudLine:'#ffffff24',hudSub:'#b9cdbf',primary:'#ff9a4d',primaryDown:'#ee8434',warn:'#ffb057'};
let chosenTeam=0,chosenRole=0,difficulty='normal',sound=false,audio=null,tutorialSeen=false;
let touchSeen=false;const padTouches=new Map();
let layout={},buttons=[],focusId='',hoverId='',pressed=null,gesture=null,last=performance.now(),acc=0,lastViewport='',forcedLandscape=false,glowKey='';
const INFIELD=5,TUTORIAL_INFIELD=2,STEP=1/120,TUTORIAL_KEY='greenCourtTutorial:v2.1';
try{tutorialSeen=window.localStorage?.getItem(TUTORIAL_KEY)==='done'}catch{}
const reducedMotion=()=>!!window.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches;
// [title, keyboard hint, touch hint]
const lessons=[
 ['이동','방향키나 WASD로 움직여 보세요','코트를 드래그해 움직여 보세요'],
 ['공 줍기','공에 가까이 가면 자동으로 잡아요','공 쪽으로 드래그하면 자동으로 잡아요'],
 ['패스','아군 쪽을 향하고 X를 누르세요','패스할 아군을 탭하세요'],
 ['스킬 공격','상대를 향하고 C를 누르세요','오른쪽 스킬 버튼을 누르세요'],
 ['캐치','공이 닿기 직전에 Space를 누르세요','공이 닿기 직전에 내 선수를 탭하세요']
];
function markTutorialSeen(){tutorialSeen=true;try{window.localStorage?.setItem(TUTORIAL_KEY,'done')}catch{}}
/* ---- synth: every skill has its own sound, built from sweeps and filtered noise ----
   Tone  [wave, from Hz, to Hz, start s, length s, volume]
   Noise ['noise', from Hz, to Hz, start s, length s, volume, filter] */
const SOUNDS={
 rally:[['square',392,392,0,.1,.5],['square',523,523,.1,.1,.5],['square',659,659,.2,.1,.5],['square',784,784,.3,.28,.6]],
 relay:[['sine',523,523,0,.16,.7],['sine',659,659,.08,.16,.7],['sine',880,880,.16,.18,.7],['sine',1319,1319,.24,.3,.6]],
 guard:[['triangle',262,262,0,.6,.6],['triangle',330,330,.06,.55,.6],['triangle',392,392,.12,.5,.6],['noise',3000,7000,0,.3,.15,'highpass']],
 shield:[['square',98,82,0,.45,.6],['triangle',587,560,.03,.6,.6],['triangle',880,860,.05,.5,.4],['noise',900,300,0,.14,.7,'lowpass']],
 speed:[['noise',700,6500,0,.35,.6,'bandpass'],['sine',500,1700,.04,.26,.5]],
 roar:[['sawtooth',150,62,0,.8,.8],['sawtooth',157,58,0,.8,.7],['noise',900,180,0,.75,.8,'lowpass']],
 power:[['sawtooth',160,760,0,.24,.6],['noise',500,4200,0,.32,.6,'bandpass'],['square',110,55,.2,.25,.7]],
 accel:[['sawtooth',70,900,0,.7,.55],['noise',250,5200,0,.75,.75,'lowpass']],
 curve:[['sine',620,1250,0,.18,.7],['sine',1250,520,.18,.24,.7],['triangle',930,1870,.05,.3,.3]],
 star:[['triangle',1047,1047,0,.1,.6],['triangle',1319,1319,.07,.1,.6],['triangle',1568,1568,.14,.1,.6],['triangle',2093,2093,.21,.34,.6]],
 pierce:[['square',240,1500,0,.16,.45],['square',260,1500,.14,.16,.45],['noise',1500,5500,0,.34,.45,'bandpass']],
 wave:[['noise',250,2600,0,.4,.9,'lowpass'],['noise',2600,350,.36,.55,.9,'lowpass'],['sine',150,85,.1,.6,.6]],
 quake:[['sine',95,34,0,.5,1],['noise',420,80,0,.5,1,'lowpass'],['square',60,38,.18,.3,.6]],
 palm:[['noise',300,1500,0,.2,.5,'bandpass'],['sine',180,520,.1,.14,.9],['sine',240,720,.24,.16,.8],['sine',320,960,.38,.2,.6]],
 slash:[['noise',7500,1600,0,.13,.8,'bandpass'],['noise',8500,2000,.12,.15,.8,'bandpass'],['triangle',2400,1300,.02,.32,.35]],
 tornado:[['noise',350,1900,0,.35,.8,'bandpass'],['noise',1900,450,.3,.35,.8,'bandpass'],['sine',190,410,0,.35,.4],['sine',410,170,.33,.35,.4]],
 skillHit:[['sine',170,38,0,.45,1],['noise',2600,160,0,.38,.9,'lowpass'],['square',330,70,0,.18,.4]],
 break:[['noise',5200,900,0,.4,.7,'highpass'],['triangle',1250,310,0,.3,.5],['triangle',1660,420,.06,.3,.4]]
};
let noiseBuffer=null;
function noiseFor(ctx){
 if(!noiseBuffer||noiseBuffer.sampleRate!==ctx.sampleRate){noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 return noiseBuffer
}
function playSound(ctx,parts,volume=.075){
 const now=ctx.currentTime;
 for(const [wave,from,to,start,length,level,filter] of parts){
  const v=ctx.createGain(),at=now+start,end=at+length;
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(level*volume,at+Math.min(.015,length/4));v.gain.exponentialRampToValueAtTime(.0001,end);v.connect(ctx.destination);
  let source;
  if(wave==='noise'){
   source=ctx.createBufferSource();source.buffer=noiseFor(ctx);const f=ctx.createBiquadFilter();f.type=filter;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,end);source.connect(f);f.connect(v)
  }else{source=ctx.createOscillator();source.type=wave;source.frequency.setValueAtTime(from,at);source.frequency.exponentialRampToValueAtTime(to,end);source.connect(v)}
  source.start(at);source.stop(end)
 }
}
/* Cat voices: a buzzing pitch curve shaped by three moving mouth resonances.
   Curves are [share of the length, value]; formants are [curve, sharpness, level]. */
const VOICES={
 // "nyaang": closed nasal start, open mouth, soft nasal tail.
 throw:{length:.46,volume:.2,rough:0,pitch:[[0,500],[.22,690],[.5,640],[1,430]],loud:[[0,0],[.08,.45],[.3,1],[.65,.7],[1,0]],
  formants:[[[[0,330],[.3,980],[.6,900],[1,380]],5,1],[[[0,2500],[.3,1750],[.65,1500],[1,1150]],8,.7],[[[0,3300],[1,2900]],9,.25]]},
 // A sharp yowl: jumps high, rasps, and ends in a hiss.
 out:{length:.62,volume:.2,rough:.55,pitch:[[0,620],[.14,1180],[.45,1040],[.75,820],[1,460]],loud:[[0,0],[.04,1],[.5,.9],[.8,.45],[1,0]],
  formants:[[[[0,700],[.15,1250],[.7,1100],[1,600]],4,1],[[[0,2300],[.2,2500],[1,1700]],6,.9],[[[0,3900],[1,3300]],7,.5]]}
};
const voicePitch=(side,role)=>[1,1.12,1.2,.84,1.06,1.26,.9,1.16][role]*(side?.94:1);
function playVoice(ctx,name,pitch=1){
 const {length,volume,rough,pitch:tune,loud,formants}=VOICES[name],at=ctx.currentTime+.005,end=at+length;
 const curve=(param,points,scale=1)=>points.forEach(([q,value],i)=>param[i?'linearRampToValueAtTime':'setValueAtTime'](value*scale,at+q*length));
 const voice=ctx.createOscillator(),wobble=ctx.createOscillator(),depth=ctx.createGain(),out=ctx.createGain(),nodes=[voice,wobble];
 voice.type='sawtooth';curve(voice.frequency,tune,pitch);
 wobble.frequency.value=rough?74:7;depth.gain.value=rough?95:9;wobble.connect(depth);depth.connect(voice.frequency);
 curve(out.gain,loud,volume);out.connect(ctx.destination);
 for(const [path,sharp,level] of formants){const f=ctx.createBiquadFilter(),v=ctx.createGain();f.type='bandpass';f.Q.value=sharp;curve(f.frequency,path,.6+.4*pitch);v.gain.value=level;voice.connect(f);f.connect(v);v.connect(out)}
 if(rough){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();s.buffer=noiseFor(ctx);f.type='bandpass';f.frequency.value=4200;f.Q.value=1.2;
  curve(v.gain,[[0,0],[.1,.25],[.6,.35],[.85,.6],[1,0]],rough*volume*.6);s.connect(f);f.connect(v);v.connect(ctx.destination);nodes.push(s)
 }
 for(const n of nodes){n.start(at);n.stop(end)}
}
/* ---- end synth ---- */
 function beep(kind,event={}){
   if(!sound)return;
   try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
     const voice=kind==='hit'?'out':kind==='throw'||kind==='pass'?'throw':null;if(voice)playVoice(audio,voice,voicePitch(event.side,event.role));
     const layered=SOUNDS[kind==='skill'?event.kind:kind==='hit'&&event.skill?'skillHit':kind];if(layered){playSound(audio,layered);return}
     const map={start:[440,610,.17,'triangle'],throw:[350,130,.13,'sine'],pass:[480,720,.11,'triangle'],passReceive:[580,850,.12,'triangle'],pickup:[450,620,.10,'sine'],hit:[180,64,.18,'square'],catch:[430,880,.21,'triangle'],dodge:[330,500,.07,'sine'],skill:[420,1040,.35,'triangle'],roundEnd:[340,770,.35,'triangle'],switch:[470,530,.07,'sine'],block:[140,440,.12,'triangle']},m=map[kind];if(!m)return;
     const o=audio.createOscillator(),v=audio.createGain(),n=audio.currentTime;o.type=m[3];o.frequency.setValueAtTime(m[0],n);o.frequency.exponentialRampToValueAtTime(m[1],n+m[2]);v.gain.setValueAtTime(.045,n);v.gain.exponentialRampToValueAtTime(.0001,n+m[2]);o.connect(v);v.connect(audio.destination);o.start(n);o.stop(n+m[2])
   }catch(e){}
 }
/* ---------- Drawing primitives ---------- */
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function roundPath(x,y,w,h,r){
 r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);
 c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function box(x,y,w,h,r,fill,stroke=null,line=1){
 roundPath(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function card(x,y,w,h,r=20){
 c.save();c.shadowColor='#0a1f1540';c.shadowBlur=28*layout.scale*layout.dpr;c.shadowOffsetY=8*layout.scale*layout.dpr;
 box(x,y,w,h,r,C.surface);c.restore()
}
function text(t,x,y,size=16,color=C.ink,align='left',weight=500,max=undefined){
 c.font=weight+' '+size+'px system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
 if(max!==undefined)c.fillText(String(t),x,y,Math.max(1,max));else c.fillText(String(t),x,y)
}
/* Cats are rasterized once at 8x, then scaled smoothly so pixels stay even at any size. */
const SPRITE=8,sprites=new Map();
function sprite(team,role){
 const key=team*8+role;let s=sprites.get(key);
 if(!s){s=surface(44*SPRITE,52*SPRITE);catSprite(s.getContext('2d'),22*SPRITE,45*SPRITE,TEAM[team],role,Math.PI/2,0,false,SPRITE,{portrait:true});sprites.set(key,s)}
 return s
}
function cat(team,role,x,feet,scale){
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(sprite(team,role),x-22*scale,feet-45*scale,44*scale,52*scale)
}
function avatar(team,role,x,y,s){
 c.save();roundPath(x,y,s,s,s*.28);c.fillStyle=TEAM[team].color;c.fill();c.clip();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(sprite(team,role),8*SPRITE,0,28*SPRITE,28*SPRITE,x+s*.04,y+s*.08,s*.92,s*.92);c.restore()
}
function icon(name,x,y,color){
 c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=color;c.lineWidth=2;c.lineCap='round';c.lineJoin='round';
 if(name==='pause'){box(-6,-7,4,14,1.5,color);box(2,-7,4,14,1.5,color)}
 else{
  c.beginPath();c.moveTo(-9,-3);c.lineTo(-5,-3);c.lineTo(0,-7);c.lineTo(0,7);c.lineTo(-5,3);c.lineTo(-9,3);c.closePath();c.fill();
  c.beginPath();
  if(sound){c.arc(1,0,4.5,-.8,.8);c.stroke();c.beginPath();c.arc(1,0,8.5,-.8,.8)}
  else{c.moveTo(4,-3);c.lineTo(10,3);c.moveTo(10,-3);c.lineTo(4,3)}
  c.stroke()
 }
 c.restore()
}

/* ---------- Controls ---------- */
const contains=(r,p)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
function hit(id,label,x,y,w,h,action){const b={id,label,x,y,w,h,action};buttons.push(b);return b}
function focusRing(id,x,y,w,h,r,color=C.ink){if(focusId===id)box(x-3,y-3,w+6,h+6,r+3,null,color,2.5)}
const lit=id=>pressed?.id===id||hoverId===id;
function button(id,label,x,y,w,h,action,primary=false){
 hit(id,label,x,y,w,h,action);
 box(x,y,w,h,14,primary?(lit(id)?C.primaryDown:C.primary):(lit(id)?C.softDown:C.soft));
 focusRing(id,x,y,w,h,14);
 text(label,x+w/2,y+h/2,primary?17:14,C.ink,'center',primary?800:650,w-16)
}
function iconButton(id,name,label,x,y,w,h,action){
 hit(id,label,x,y,w,h,action);box(x,y,w,h,12,lit(id)?'#1f3a2ef5':C.hud,C.hudLine);
 focusRing(id,x,y,w,h,12,C.chalk);icon(name,x+w/2,y+h/2,C.chalk)
}
function segmented(items,x,y,w,h){
 box(x,y,w,h,13,C.soft);const each=(w-6)/items.length;
 items.forEach(([id,label,on,action],i)=>{
  const bx=x+3+i*each;hit(id,label,bx,y,each,h,action);
  if(on){c.save();c.shadowColor='#0a1f1530';c.shadowBlur=5*layout.scale*layout.dpr;c.shadowOffsetY=1;box(bx,y+3,each,h-6,10,C.surface);c.restore()}
  else if(lit(id))box(bx,y+3,each,h-6,10,C.softDown);
  focusRing(id,bx,y+3,each,h-6,10);
  text(label,bx+each/2,y+h/2,14,on?C.ink:C.sub,'center',on?750:550,each-10)
 })
}
const soundLabel=()=>sound?'소리 끄기':'소리 켜기';
function toggleSound(){sound=!sound;beep('switch')}
function cancelGesture(){if(gesture?.charged){g.charging=false;g.charge=0}gesture=null;pressed=null;g.touchVector=[0,0]}
function transition(){cancelGesture();g.clearInput();focusId='';hoverId='';refresh(true);canvas.focus({preventScroll:true})}
function beginMatch(rival=null){g.story=null;g.infieldCount=INFIELD;g.start(chosenTeam,rival,difficulty);transition()}
function beginTutorial(){g.story=null;g.infieldCount=TUTORIAL_INFIELD;g.beginTraining(chosenTeam,null,difficulty);transition()}
function start(){tutorialSeen?beginMatch():beginTutorial()}
function completeTraining(){markTutorialSeen();beginMatch()}
/* Typing a name needs the phone's own keyboard, so one invisible text field sits over the drawn one.
   Everything the player sees is still drawn on the canvas. */
let typing=null;
function askName(value,done){
 stopTyping(false);const el=document.createElement('input');el.type='text';el.value=value;el.autocomplete='off';el.spellcheck=false;el.enterKeyHint='done';el.setAttribute('aria-label','고양이 이름');
 Object.assign(el.style,{position:'fixed',opacity:'0',border:'0',padding:'0',fontSize:'16px',zIndex:'2'});
 typing={el,done,at:performance.now(),place(x,y,w,h){const l=layout;Object.assign(el.style,{left:l.ox+x*l.scale+'px',top:l.oy+y*l.scale+'px',width:w*l.scale+'px',height:h*l.scale+'px'})}};
 el.addEventListener('blur',()=>stopTyping(true));document.body.appendChild(el);refresh();el.focus();el.select?.()
}
function stopTyping(keep){const t=typing;if(!t)return;typing=null;const value=t.el.value;t.el.remove();if(keep)t.done(value);refresh(true)}
canvas.addEventListener('mousedown',e=>{if(typing&&performance.now()-typing.at<700)e.preventDefault()});
/* Story screens live in story-ui.js and draw with this file's primitives. */
let inStory=false;
const story=storyView({c,C,g,hit,box,card,text,cat,avatar,button,iconButton,lit,focusRing,surface,beep,reducedMotion,get layout(){return layout},get sound(){return sound},soundLabel,toggleSound,
 clearFocus(){focusId=''},clearHits(){buttons=[]},segmented,askName,get typing(){return typing},stopTyping,
 dressHero(look){TEAM[CLUB].coats[STORY_CAST.hero.role]=lookCoat(look);sprites.delete(CLUB*8+STORY_CAST.hero.role)},leave(){inStory=false;transition()},
 play(match,boost){g.infieldCount=INFIELD;g.story=boost;g.start(CLUB,match.team,match.level);transition()}});
function openStory(){inStory=true;story.open();transition()}
function endStoryMatch(){const win=g.score[0]===2;g.lobby();g.story=null;story.finishMatch(win);transition()}
function showLobby(){g.lobby();transition()}
function pause(){g.pause();transition()}

/* ---------- Viewport ---------- */
function viewport(){const v=window.visualViewport;return {w:Math.max(1,Math.floor(v?.width||window.innerWidth||800)),h:Math.max(1,Math.floor(v?.height||window.innerHeight||450)),left:v?.offsetLeft||0,top:v?.offsetTop||0}}
function isPhone(v=viewport()){return Math.min(v.w,v.h)<=700&&(v.w<=700||/iPhone|iPod|Android.*Mobile/i.test(window.navigator?.userAgent||'')||!!window.matchMedia?.('(pointer:coarse)')?.matches)}
function fit(x,y,w,h){const width=Math.min(w,h*W/H),height=width*H/W;return {x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height}}
/* Notch and home-indicator insets, published by style.css as custom properties. */
function safeArea(){
 const s=document.documentElement&&window.getComputedStyle?.(document.documentElement),read=k=>parseFloat(s?.getPropertyValue('--safe-'+k))||0;
 return {t:read('top'),r:read('right'),b:read('bottom'),l:read('left')}
}
let safe=safeArea();
function resize(){
 const v=viewport();
 // The on-screen keyboard shrinks the viewport; keep the picture still while a name is typed.
 if(typing&&layout.screenWidth===v.w)return;
 const menu=g.mode==='menu',rotate=!menu&&isPhone(v)&&v.h>v.w;
 const vw=rotate?v.h:v.w,vh=rotate?v.w:v.h,dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 const key=[menu,rotate,v.w,v.h,v.left,v.top,dpr,safe.t,safe.r,safe.b,safe.l].join(':');if(key===lastViewport)return;
 cancelGesture();g.clearInput();lastViewport=key;forcedLandscape=rotate;acc=0;last=performance.now();
 // Rotating the scene a quarter turn also rotates which physical edge each inset belongs to.
 const inset=rotate?{l:safe.t,r:safe.b,t:safe.r,b:safe.l}:safe;
 const aw=vw-inset.l-inset.r,ah=vh-inset.t-(menu?inset.b:0),portrait=menu&&aw/ah<1.05;
 const scale=menu?(portrait?Math.min(aw/390,ah/730,1.7):Math.min(aw/860,ah/430,1.7)):Math.min(aw/760,ah/410,1.65);
 layout={width:aw/scale,height:ah/scale,scale,ox:inset.l,oy:inset.t,screenWidth:v.w,screenHeight:v.h,dpr,portrait,court:null,
  bleed:{x:-inset.l/scale,y:-inset.t/scale,w:vw/scale,h:vh/scale}};
 canvas.width=Math.round(v.w*dpr);canvas.height=Math.round(v.h*dpr);
 Object.assign(canvas.style,{left:v.left+'px',top:v.top+'px',width:v.w+'px',height:v.h+'px'})
}

/* ---------- Lobby ---------- */
function lawn(line){
 const b=layout.bleed;rect(b.x,b.y,b.w,b.h,C.grass);
 for(let x=b.x;x<b.x+b.w;x+=112)rect(x,b.y,56,b.h,C.grassAlt);
 rect(b.x,line,b.w,2,'#ffffff59')
}
function teamTile(i,x,y,w,h){
 const t=TEAM[i],id='team'+i,on=i===chosenTeam;
 hit(id,t.name+', '+t.description,x,y,w,h,()=>{chosenTeam=i;beep('switch')});
 box(x,y,w,h,14,on?t.color+'38':lit(id)?C.softDown:C.soft,on?t.shade:null,2);
 focusRing(id,x,y,w,h,14);avatar(i,0,x+8,y+(h-42)/2,42);
 text(t.name,x+59,y+h/2-9,14,C.ink,'left',750,w-67);
 text(t.bonus,x+59,y+h/2+10,12,C.sub,'left',500,w-67)
}
function settings(x,y,w){
 text('팀',x,y+6,13,C.sub,'left',650);
 TEAM.slice(0,LEAGUE).forEach((_,i)=>{const wide=i===LEAGUE-1&&i%2===0;teamTile(i,x+i%2*((w+8)/2),y+20+Math.floor(i/2)*66,wide?w:(w-8)/2,58)});
 text('난이도',x,y+233,13,C.sub,'left',650);
 segmented([['easy','입문'],['normal','일반'],['hard','도전']].map(([d,label])=>['level'+d,label,difficulty===d,()=>difficulty=d]),x,y+246,w,40)
}
/* The whole squad stands on the lawn; picking a cat explains its skill. */
function squad(x,w,back,front,backScale,frontScale){
 const now=reducedMotion()?0:performance.now()/420,rows=[[[5,6,7],back,backScale],[Array.from({length:INFIELD},(_,i)=>i),front,frontScale]];
 for(const [roles,feet,scale] of rows){
  const gap=Math.min(w/roles.length,(roles.length===3?72:54)*scale),left=x+w/2-gap*(roles.length-1)/2;
  roles.forEach((role,i)=>{
   const cx=left+i*gap,id='role'+role,on=role===chosenRole,r=roleInfo(chosenTeam,role);
   hit(id,r.name+', '+r.role+', '+r.skill+', '+r.desc,cx-gap/2,feet-42*scale,gap,46*scale,()=>{chosenRole=role;beep('switch')});
   c.beginPath();c.ellipse(cx,feet+2,15*scale,5*scale,0,0,Math.PI*2);c.fillStyle=on?C.chalk:'#0d2f1d59';c.fill();
   cat(chosenTeam,role,cx,feet-(on?Math.abs(Math.sin(now))*4*scale/2:0),scale);
   if(focusId===id||lit(id)&&!on)box(cx-gap/2+2,feet-44*scale,gap-4,51*scale,12,null,C.chalk,focusId===id?2.5:1)
  })
 }
}
function skillCard(x,y,w){
 const r=roleInfo(chosenTeam,chosenRole);box(x,y,w,46,14,C.hud);avatar(chosenTeam,chosenRole,x+7,y+7,32);
 text(r.name+' · '+r.role,x+49,y+15,12,C.hudSub,'left',600,w*.36);
 text(r.skill,x+49,y+32,14,C.chalk,'left',750,w*.36);
 text(r.desc,x+w-14,y+23,13,C.chalk,'right',500,w*.64-68)
}
function brand(x,y){text('GREEN COURT',x,y,15,C.chalk,'left',850);const w=c.measureText('GREEN COURT').width;text('냥볼 리그',x+w+9,y,13,C.onGrass,'left',550)}
function menu(){
 const {width:w,height:h,portrait,bleed:b}=layout,t=TEAM[chosenTeam];
 if(portrait){
  const cw=Math.min(w-32,440),x=(w-cw)/2,sheet=h-426,front=sheet-66,extra=sheet-274,size=1.55+Math.min(.9,extra/160);
  lawn(front-24);
  brand(x,25);
  iconButton('sound','sound',soundLabel(),x+cw-44,6,44,40,toggleSound);
  text(t.name,x,58,26,C.chalk,'left',850);text(t.breed+' · '+t.description,x,82,13,C.onGrass,'left',500,cw);
  box(b.x,sheet,b.w,b.y+b.h-sheet+30,24,C.surface);
  settings(x,sheet+15,cw);
  button('start','경기 시작',x,sheet+317,cw,50,start,true);
  button('story','스토리 모드',x,sheet+375,(cw-8)*.58,42,openStory);
  button('tutorial','튜토리얼',x+(cw-8)*.58+8,sheet+375,(cw-8)*.42,42,beginTutorial);
  squad(x,cw,front-70*size/1.55,front,size*.74,size);skillCard(x,sheet-54,cw);return
 }
 const pw=368,ph=402,px0=w-pw-14,py=(h-ph)/2,sw=px0-14-22,front=h-88,size=Math.min(2.8,sw/212,h/205);
 lawn(front-34);
 iconButton('sound','sound',soundLabel(),px0-14-44,14,44,40,toggleSound);
 card(px0,py,pw,ph,24);settings(px0+18,py+17,pw-36);
 button('start','경기 시작',px0+18,py+331,126,54,start,true);
 button('story','스토리 모드',px0+152,py+331,106,54,openStory);
 button('tutorial','튜토리얼',px0+266,py+331,84,54,beginTutorial);
 brand(22,34);
 text(t.name,22,76,36,C.chalk,'left',850,sw);text(t.breed+' · '+t.description,22,106,14,C.onGrass,'left',500,sw);
 squad(22,sw,front-52*size,front,size*.76,size);skillCard(22,h-62,sw)
}

/* ---------- Match HUD ---------- */
function backdrop(){
 const b=layout.bleed,key=g.team+':'+g.rival;
 // A tiny copy of the arena, enlarged with smoothing, extends its colors past the court.
 if(key!==glowKey){glowKey=key;const q=glow.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(renderer.bg,0,0,32,18)}
 c.imageSmoothingEnabled=true;c.drawImage(glow,b.x,b.y,b.w,b.h);rect(b.x,b.y,b.w,b.h,'#10231b8c')
}
function scoreboard(cx,y){
 const w=404,h=34,x=cx-w/2;box(x,y,w,h,12,C.hud,C.hudLine);
 for(const side of [0,1]){
  const index=side?g.rival:g.team,t=TEAM[index],dir=side?-1:1,edge=side?x+w:x,align=side?'right':'left',alive=g.live(side).length;
  avatar(index,0,side?edge-31:edge+5,y+4,26);
  text(t.name,edge+dir*38,y+12,12,C.chalk,align,700,82);
  for(let i=0;i<g.infieldCount;i++)box(edge+dir*(38+i*11)-(side?8:0),y+22,8,5,2.5,i<alive?t.color:'#ffffff2e');
  text(g.score[side],cx-dir*46,y+18,23,C.chalk,'center',850)
 }
 const left=Math.max(0,Math.ceil(g.remaining));
 text(g.round+'라운드',cx,y+10,10,C.hudSub,'center',600);text(left,cx,y+23,16,left<=10?C.warn:C.chalk,'center',800)
}
function lesson(x,y,w){
 const i=Math.min(4,g.training.step),h=34,[title,keys,touch]=lessons[i];box(x,y,w,h,12,C.hud,C.hudLine);
 for(let n=0;n<5;n++)box(x+12+n*11,y+14,n===i?9:7,6,3,n<=i?C.primary:'#ffffff40');
 text(title,x+76,y+18,14,C.chalk,'left',800,70);text(usesTouch()?touch:keys,x+150,y+18,13,C.chalk,'left',500,w-238);
 const id='trainingSkip',bx=x+w-80;hit(id,'튜토리얼 건너뛰기',bx,y,80,h,completeTraining);
 box(bx+2,y+4,74,h-8,9,lit(id)?'#ffffff40':'#ffffff24');focusRing(id,bx+2,y+4,74,h-8,9,C.chalk);text('건너뛰기',bx+39,y+18,12,C.chalk,'center',650)
}
function activePanel(cx,y){
 const p=g.active;if(!p)return;
 const role=g.roleOf(p),w=372,h=38,x=cx-w/2,ready=p.gauge>=99.999,t=TEAM[g.team],gx=x+184,gw=w-196;
 box(x,y,w,h,12,C.hud,ready?C.primary:C.hudLine,ready?2:1);avatar(g.team,p.role,x+5,y+5,28);
 text(role.name+' · '+role.role,x+41,y+12,12,C.hudSub,'left',600,136);text(role.skill,x+41,y+27,13,C.chalk,'left',750,136);
 text(p.queued>0?'공 잡으면 발사':ready?'스킬 준비 완료':g.ball.holder===p.id?'공 보유':'스킬 충전',gx,y+12,12,ready?C.warn:C.hudSub,'left',650);
 text(Math.floor(p.gauge)+'%',gx+gw,y+12,12,C.chalk,'right',700);
 box(gx,y+23,gw,7,3.5,'#ffffff2e');if(p.gauge>1)box(gx,y+23,Math.max(7,gw*p.gauge/100),7,3.5,ready?C.primary:t.color)
}
/* Skill name card in the hedge corner of the team that used it, clear of the court. */
function skillCutin(w,y){
 const s=g.cutin;if(!s)return;const index=s.side?g.rival:g.team,t=TEAM[index],r=roleInfo(index,s.role),cw=Math.min(214,(w-372)/2-12),h=50,age=s.max-s.life;
 const slide=reducedMotion()?0:Math.max(0,1-age*7)*230,x=s.side?w-cw-8+slide:8-slide;c.save();c.globalAlpha=clamp(s.life*4,0,1);
 box(x,y,cw,h,14,t.shade,t.light,3);c.save();roundPath(x+2,y+2,cw-4,h-4,12);c.clip();c.fillStyle=t.effect+'59';for(let i=0;i<9;i++){const sx=x+((i*46+age*260)%(cw+80))-50;c.beginPath();c.moveTo(sx,y+h);c.lineTo(sx+30,y);c.lineTo(sx+44,y);c.lineTo(sx+10,y+h);c.fill()}c.restore();cat(index,s.role,s.side?x+cw-29:x+29,y+h-3,1.2);
 const tx=s.side?x+cw-58:x+58,align=s.side?'right':'left';text(r.name,tx,y+15,12,t.light,align,650,cw-68);text(r.skill,tx,y+33,18,C.chalk,align,850,cw-68);c.restore()
}
/* Thumb buttons, shown only on touch devices. They act on press and work while another finger drags. */
const usesTouch=()=>touchSeen||isPhone()||!!window.matchMedia?.('(pointer:coarse)')?.matches;
function padButton(id,label,cx,cy,r,fill,ready,color,action){
 const held=[...padTouches.values()].includes(id),b=hit(id,label,cx-r,cy-r,r*2,r*2,action);b.pad=true;
 const circle=(radius,paint,line)=>{c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);if(line){c.strokeStyle=paint;c.lineWidth=line;c.stroke()}else{c.fillStyle=paint;c.fill()}};
 circle(r,ready?color:'#10231bd1');if(held)circle(r,'#ffffff40');circle(r-3,'#ffffff30',4);
 if(fill>0){c.strokeStyle=ready?C.chalk:color;c.lineWidth=4;c.beginPath();c.arc(cx,cy,r-3,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,fill));c.stroke()}
 if(focusId===id)circle(r+3,C.chalk,2.5);
 return ready?C.ink:C.chalk
}
function touchPad(w,h){
 const p=g.active;if(!p||!usesTouch())return;
 const ready=p.gauge>=99.999,ink=padButton('padSkill','스킬 '+g.roleOf(p).skill,w-40,h-82,32,p.gauge/100,ready,C.primary,()=>{if(g.active)g.useSkill(g.active,true)});
 text('스킬',w-40,h-88,16,ink,'center',850);text(p.queued>0?'예약됨':ready?'준비!':Math.floor(p.gauge)+'%',w-40,h-70,12,ink,'center',700);
 const rested=p.cooldown<=0,tone=padButton('padDash','대시',w-38,h-150,27,1-p.cooldown,rested,'#bfe6c6',()=>{if(g.active)g.dodge(g.active)});
 text('대시',w-38,h-150,15,tone,'center',850)
}
/* Match text is drawn at screen resolution, above the pixel arena. */
function outlined(t,x,y,size,color,alpha=1){
 c.save();c.globalAlpha=alpha;c.font='800 '+size+'px system-ui, -apple-system, "Apple SD Gothic Neo", sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineJoin='round';c.lineWidth=size*.26;c.strokeStyle='#10231bd9';c.strokeText(String(t),x,y);c.fillStyle=color;c.fillText(String(t),x,y);c.restore()
}
function courtText(r){
 for(const f of g.floaters)outlined(f.text,clamp(r.x+f.x*r.w/W,r.x+44,r.x+r.w-44),r.y+f.y*r.h/H,14,f.color,clamp(f.life*3,0,1));
 if(g.mode==='playing'&&g.countdown>0){
  const go=g.countdown<=.55;outlined(go?'시작!':Math.ceil(g.countdown-.55),r.x+r.w/2,r.y+r.h*.3,60,C.chalk);
  if(!go)outlined('먼저 공을 잡으세요',r.x+r.w/2,r.y+r.h*.3+44,16,C.chalk)
 }
}
function match(){
 const {width:w,height:h}=layout,court=layout.court=fit(0,0,w,h);backdrop();
 c.save();if(court.x>1||court.y>1){roundPath(court.x,court.y,court.w,court.h,10);c.clip()}
 c.imageSmoothingEnabled=false;c.drawImage(world,court.x,court.y,court.w,court.h);c.restore();courtText(court);
 // HUD sits over the stands and hedges, or in the margin when the screen leaves one.
 const top=court.y>40?(court.y-34)/2:3,bottom=court.y>44?h-(court.y+38)/2:h-42;
 const gutter=court.x>=56,bw=44,by=gutter?8:top,bh=gutter?44:34,bx=gutter?w-52:w-bw*2-14;
 iconButton('pause','pause','일시정지',bx,by,bw,bh,pause);
 iconButton('sound','sound',soundLabel(),gutter?bx:bx+bw+6,gutter?by+52:by,bw,bh,toggleSound);
 if(g.training&&g.mode!=='trainingend'){const lw=510;lesson(gutter?w/2-lw/2:Math.min(w/2-lw/2,bx-lw-10),top,lw)}
 else scoreboard(w/2,top);
 activePanel(w/2,bottom);skillCutin(w,bottom-12);touchPad(w,h);
 if(g.mode!=='playing')dialog()
}

/* ---------- Dialogs ---------- */
let keyboardHelp=false;
function keycap(label,cx,cy,w){box(cx-w/2,cy-12,w,26,7,C.line);box(cx-w/2,cy-13,w,24,7,C.surface,C.line);text(label,cx,cy,13,C.ink,'center',700)}
function keyboardDialog(){
 const {width:w,height:h}=layout,dw=540,dh=346,x=(w-dw)/2,y=(h-dh)/2,cols=[x+72,x+148,x+356];card(x,y,dw,dh,24);
 text('키보드 조작',x+24,y+32,21,C.ink,'left',800);
 text('공이 있을 때',cols[1],y+66,13,C.sub,'left',650);text('공이 없을 때',cols[2],y+66,13,C.sub,'left',650);
 [['Space','던지기 · 길게 눌러 차지','타이밍 캐치'],['X','패스','내야 선수 교대'],['Z','대시','대시'],['C','스킬 발사 · 게이지 100%','스킬 사용 또는 예약']].forEach(([key,a,d],i)=>{
  const cy=y+97+i*38;if(i)rect(x+24,cy-19,dw-48,1,C.soft);
  keycap(key,cols[0],cy,key==='Space'?68:32);text(a,cols[1],cy,15,C.ink,'left',550);text(d||'—',cols[2],cy,15,d?C.ink:C.sub,'left',550)
 });
 text('이동·조준은 방향키 또는 WASD, 일시정지는 P 또는 Esc',x+24,y+252,14,C.sub);
 button('keyboardBack','돌아가기',x+24,y+280,dw-48,46,()=>{keyboardHelp=false;focusId='keyboard'},true)
}
function result(x,y,w){
 for(const side of [0,1]){const i=side?g.rival:g.team,cx=x+w/2+(side?1:-1)*98;avatar(i,0,cx-23,y,46);text(TEAM[i].name,cx,y+60,13,C.sub,'center',600,120)}
 text(g.score.join(' : '),x+w/2,y+24,36,C.ink,'center',850)
}
function dialog(){
 const {width:w,height:h,bleed:b}=layout;buttons=[];rect(b.x,b.y,b.w,b.h,'#0b1c149e');
 if(g.mode==='paused'&&keyboardHelp){keyboardDialog();return}
 const paused=g.mode==='paused',scored=g.mode==='roundend'||g.mode==='matchend',ended=g.mode==='matchend';
 let title,detail,primary,action;
 if(paused){title='일시정지';detail='준비되면 이어서 플레이하세요.';primary='계속하기';action=pause}
 else if(g.mode==='trainingend'){markTutorialSeen();title='튜토리얼 완료!';detail='이제 진짜 경기에 도전해 보세요.';primary='경기 시작';action=completeTraining}
 else if(!ended){title='라운드 종료';detail=g.roundReason;primary='다음 라운드';action=()=>{g.nextRound();transition()}}
 else{title=g.score[0]===2?'승리!':'아쉬운 패배';detail=TEAM[g.score[0]===2?g.team:g.rival].name+' 팀이 이겼어요.';primary='다시 경기';action=()=>beginMatch(g.rival)}
 if(g.story&&ended){primary='이야기 계속';action=endStoryMatch}
 const leave=g.story?'스토리로 나가기':'팀 선택';
 const dw=380,dh=184+(scored?84:0)+(ended?60:0)-(g.story&&ended?42:0),x=(w-dw)/2,y=(h-dh)/2,inner=dw-48;card(x,y,dw,dh,24);
 text(title,w/2,y+34,24,C.ink,'center',850,inner);text(detail,w/2,y+62,14,C.sub,'center',500,inner);
 let top=y+82;if(scored){result(x,top+4,dw);top+=84}
 if(ended){[['공격 성공',g.stats.hits],['캐치',g.stats.catches],['패스',g.stats.passes]].forEach(([label,n],i)=>{const cx=x+24+inner*(i+.5)/3;text(n,cx,top+16,20,C.ink,'center',800);text(label,cx,top+37,12,C.sub,'center',550)});top+=60}
 button('dialogPrimary',primary,x+24,top,inner,46,action,true);
 const row=paused?[['keyboard','키보드 조작',()=>{keyboardHelp=true;focusId=''}],['dialogSound',soundLabel(),toggleSound],['dialogSecondary',leave,showLobby]]:g.story&&ended?[]:[['dialogSecondary',leave,showLobby]];
 const each=(inner-8*(row.length-1))/row.length;row.forEach(([id,label,fn],i)=>button(id,label,x+24+i*(each+8),top+54,each,36,fn))
}
function refresh(force=false){
 resize();buttons=[];const l=layout;
 c.setTransform(l.dpr,0,0,l.dpr,0,0);rect(0,0,l.screenWidth,l.screenHeight,C.ink);c.save();
 if(forcedLandscape){c.translate(l.screenWidth,0);c.rotate(Math.PI/2)}
 c.translate(l.ox,l.oy);c.scale(l.scale,l.scale);
 if(g.mode==='menu'&&inStory)story.draw();else if(g.mode==='menu')menu();else{renderer.draw(clamp(acc/STEP,0,1));match()}
 c.restore()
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
 if(e.pointerType==='touch'||e.pointerType==='pen')touchSeen=true;
 const p=point(e),pad=g.mode==='playing'&&buttons.find(b=>b.pad&&contains(b,p));
 if(pad){e.preventDefault();padTouches.set(e.pointerId,pad.id);capture(e);if(g.countdown<=0)pad.action();return}
 if(gesture||pressed)return;
 const button=buttons.find(b=>contains(b,p));
 if(button){e.preventDefault();pressed={id:button.id,pointerId:e.pointerId};focusId='';capture(e);return}
 if(g.mode!=='playing'||g.countdown>0||!layout.court||!contains(layout.court,p))return;
 const {x,y}=courtPoint(p),friend=friendlyAt(x,y);
 if(e.pointerType!=='touch'&&e.pointerType!=='pen'){if(g.ball.holder===g.selected)g.aim(x,y);else if(!g.training&&friend&&friend.id!==g.selected)g.choose(friend.id);return}
 e.preventDefault();capture(e);const held=g.ball.holder===g.selected;
 gesture={id:e.pointerId,x,y,clientX:e.clientX,clientY:e.clientY,stage:g.training?.step,round:g.round,selected:g.selected,held,friend:friend?.id,dragged:false,charged:false};
 if(held&&!friend){g.aim(x,y);g.charging=true;g.charge=0;gesture.charged=true}
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){const p=point(e);hoverId=buttons.find(b=>contains(b,p))?.id||'';canvas.style.cursor=hoverId?'pointer':'default'}
 const t=gesture;if(!t||t.id!==e.pointerId)return;e.preventDefault();if(!validGesture(t)){cancelGesture();return}
 const dx=e.clientX-t.clientX,dy=e.clientY-t.clientY;
 if(!t.dragged&&len(dx,dy)>9){t.dragged=true;if(t.charged){g.charging=false;g.charge=0;t.charged=false}}
 if(t.dragged)g.touchVector=len(dx,dy)>5?(forcedLandscape?norm(dy,-dx):norm(dx,dy)):[0,0];
});
canvas.addEventListener('pointerup',e=>{
 if(padTouches.delete(e.pointerId))return;
 if(pressed?.pointerId===e.pointerId){const id=pressed.id;pressed=null;if(e.pointerType!=='mouse')hoverId='';const b=buttons.find(b=>b.id===id&&contains(b,point(e)));if(b){b.action();refresh()}return}
 const t=gesture;if(!t||t.id!==e.pointerId)return;e.preventDefault();const valid=validGesture(t);gesture=null;g.touchVector=[0,0];
 if(!valid||t.dragged){if(t.charged){g.charging=false;g.charge=0}return}
 const {x,y}=courtPoint(point(e)),p=g.active,ally=g.byId(t.friend);
 if(!p){g.charging=false;g.charge=0;return}
 if(t.held&&p.id===t.selected&&g.ball.holder===p.id){
  if(ally?.alive&&ally.id!==p.id)g.launch(p,ally.x-p.x,ally.y-p.y,.25,ally);
  else if(!ally){g.aim(x,y);g.attack(p,Math.max(.18,g.charge),null,false)}
  g.charging=false;g.charge=0
 }else if(!t.held&&g.ball.holder!==p.id){if(!g.training&&ally?.alive&&ally.id!==p.id)g.choose(ally.id);else if(g.dodge(p))p.catchWindow=g.catchTime(p)}
 else if(t.charged){g.charging=false;g.charge=0}
});
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{padTouches.delete(e.pointerId);if(gesture?.id===e.pointerId||pressed?.pointerId===e.pointerId)cancelGesture()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const supported=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyX','KeyZ','KeyC','Escape','KeyP']);
window.addEventListener('keydown',e=>{
 if(typing){if((e.key==='Enter'||e.code==='Enter')&&!e.isComposing){e.preventDefault();stopTyping(true)}else if(e.code==='Escape')stopTyping(false);return}
 if(e.repeat&&supported.has(e.code)){e.preventDefault();return}
 if(keyboardHelp&&(e.code==='Escape'||e.code==='KeyP')){e.preventDefault();keyboardHelp=false;focusId='keyboard';refresh();return}
 if(e.code==='Tab'&&buttons.length){e.preventDefault();let i=buttons.findIndex(b=>b.id===focusId);i=(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length;focusId=buttons[i].id;canvas.setAttribute('aria-label',buttons[i].label);return}
 if((e.code==='Enter'||e.code==='Space'&&g.mode!=='playing')&&focusId){const b=buttons.find(b=>b.id===focusId);if(b){e.preventDefault();b.action();refresh();return}}
 if(inStory&&g.mode==='menu'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();story.advance();refresh();return}
 if(supported.has(e.code)&&g.mode!=='menu'){e.preventDefault();g.press(e.code);refresh()}
});
window.addEventListener('keyup',e=>{if(supported.has(e.code)&&g.mode!=='menu'){e.preventDefault();g.releaseKey(e.code)}});
window.addEventListener('blur',()=>{cancelGesture();g.clearInput();if(g.mode==='playing'&&(document.hidden||!isPhone()))g.pause();refresh()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();if(g.mode==='playing')g.pause();refresh()}});
for(const name of ['resize','orientationchange'])window.addEventListener(name,()=>{safe=safeArea();refresh()});
for(const name of ['resize','scroll'])window.visualViewport?.addEventListener(name,()=>refresh());
function frame(now){
 const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;acc+=dt;let n=0;
 while(acc>=STEP&&n++<30){g.update(STEP);if(gesture&&!validGesture(gesture))cancelGesture();acc-=STEP}
 while(g.events.length){const e=g.events.shift();beep(e.type,e)}
 refresh();requestAnimationFrame(frame)
}
window.getGameState=()=>({...g.snapshot(),forcedLandscape,story:inStory?story.snapshot():null,ui:{...layout,chosenTeam,difficulty,tutorialSeen,buttons:buttons.map(({action,...b})=>b)}});
refresh();requestAnimationFrame(frame);
})();
