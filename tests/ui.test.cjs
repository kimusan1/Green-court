const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('node:path');
let createCanvas;try{({createCanvas}=require('@napi-rs/canvas'))}catch{createCanvas=(width,height)=>({width,height,getContext:()=>new Proxy({}, {get:(t,k)=>t[k]??(k==='measureText'?(s=>({width:s.length*8})):(()=>{})),set:(t,k,v)=>(t[k]=v,true)}),toBuffer:()=>Buffer.alloc(0)})}
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),markup=read('index.html');
const events=new Map(),windowEvents=new Map(),docEvents=new Map(),viewportEvents=new Map(),storage=new Map();
const canvas=createCanvas(800,450);
Object.assign(canvas,{style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},focus(){},setPointerCapture(){},addEventListener(k,f){events.set(k,f)},getBoundingClientRect(){return{left:parseFloat(this.style.left),top:parseFloat(this.style.top),width:parseFloat(this.style.width),height:parseFloat(this.style.height)}}});
const viewport={width:1365,height:900,offsetLeft:0,offsetTop:0,addEventListener:(k,f)=>viewportEvents.set(k,f)};
const window={visualViewport:viewport,devicePixelRatio:1,matchMedia:()=>({matches:viewport.width<701}),addEventListener:(k,f)=>windowEvents.set(k,f),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
let field=null; // the invisible text field that exists only while a name is typed
const document={getElementById:id=>{assert.equal(id,'game');return canvas},body:{appendChild:el=>field=el},createElement:tag=>{if(tag==='input'){const on={};return{style:{},value:'',setAttribute(){},focus(){},select(){},remove(){field=null},addEventListener:(k,f)=>on[k]=f,fire:k=>on[k]?.()}}assert.equal(tag,'canvas');return createCanvas(800,450)},addEventListener:(k,f)=>docEvents.set(k,f),hidden:false};
let next=()=>{},now=0;
const ctx=vm.createContext({console,Math,document,window,performance:{now:()=>now},requestAnimationFrame:f=>next=f});
for(const file of ['game.js','story.js','story-ui.js','ui.js'])vm.runInContext(read(file),ctx);
const state=()=>window.getGameState(),step=ms=>{for(let i=0;i<Math.ceil(ms/16.67);i++){now+=16.67;next(now)}};
const event=(type,x,y,pointerType='touch')=>events.get(type)({pointerId:1,pointerType,clientX:x,clientY:y,preventDefault(){}});
const screen=(x,y)=>{const s=state(),l=s.ui,r=canvas.getBoundingClientRect(),sx=l.ox+x*l.scale,sy=l.oy+y*l.scale;return s.forcedLandscape?[r.left+l.screenWidth-sy,r.top+sx]:[r.left+sx,r.top+sy]};
function click(id){const b=state().ui.buttons.find(b=>b.id===id);assert.ok(b,'Missing Canvas hit region '+id);const [x,y]=screen(b.x+b.w/2,b.y+b.h/2);event('pointerdown',x,y);event('pointerup',x,y)}
// Leaving a match goes through the pause dialog, so one stray tap cannot end it.
function goHome(){click('pause');assert.equal(state().mode,'paused');click('dialogSecondary');assert.equal(state().mode,'menu')}
function touch(type,x,y){const r=state().ui.court;event(type,...screen(r.x+x*r.w/800,r.y+y*r.h/450))}
const down=code=>windowEvents.get('keydown')({code,preventDefault(){}}),up=code=>windowEvents.get('keyup')({code,preventDefault(){}});
function resize(w,h,top=0){viewport.width=w;viewport.height=h;viewport.offsetTop=top;viewportEvents.get('resize')()}
function checkFit(){const s=state(),l=s.ui,r=l.court;assert.ok(r.w>200&&r.h>100);assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=l.width+.001&&r.y+r.h<=l.height+.001);assert.equal(canvas.width,l.screenWidth);assert.equal(canvas.height,l.screenHeight);for(const b of l.buttons)assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=l.width+.001&&b.y+b.h<=l.height+.001,'out-of-bounds '+b.id)}
assert.equal((markup.match(/<canvas\b/g)||[]).length,1);assert.ok(!/<(?:button|div|section|header|footer|nav|input|dialog)\b/i.test(markup));
assert.equal(state().ui.buttons.filter(b=>/^team\d$/.test(b.id)).length,6);assert.ok(!state().ui.buttons.some(b=>/^format/.test(b.id)));
click('role3');assert.equal(state().mode,'menu');click('team2');assert.equal(state().ui.chosenTeam,2);click('levelhard');click('start');assert.equal(state().team,2);assert.equal(state().level,'hard');assert.equal(state().training.step,0);assert.equal(state().players.length,10);
click('trainingSkip');assert.equal(state().training,null);assert.equal(state().players.length,16);assert.equal(storage.get('greenCourtTutorial:v2.1'),'done');step(2700);
let p=state().players.find(p=>p.id===state().selected);down('ArrowRight');step(300);up('ArrowRight');assert.ok(state().players.find(q=>q.id===p.id).x>p.x+15);
down('Escape');assert.equal(state().mode,'paused');click('keyboard');assert.equal(state().mode,'paused');click('keyboardBack');click('dialogPrimary');assert.equal(state().mode,'playing');
goHome();click('team4');click('levelnormal');click('start');assert.equal(state().team,4);assert.equal(state().players.length,16);step(2700);
p=state().players.find(p=>p.id===state().selected);touch('pointerdown',300,200);touch('pointermove',300,245);step(300);touch('pointerup',300,245);assert.ok(state().players.find(q=>q.id===p.id).y>p.y+10);
touch('pointerdown',300,200);touch('pointermove',300,165);step(100);touch('pointercancel',300,165);step(700);assert.ok(Math.abs(state().players.find(q=>q.id===state().selected).vy)<5);
goHome();resize(390,740);assert.equal(state().forcedLandscape,false);click('tutorial');assert.equal(state().forcedLandscape,true);checkFit();
touch('pointerdown',200,200);touch('pointermove',245,200);step(450);touch('pointerup',245,200);assert.equal(state().training.step,1);
p=state().players.find(p=>p.id===state().selected);let b=state().ball;
touch('pointerdown',200,200);touch('pointermove',200+b.x-p.x,200+b.y-p.y);step(800);touch('pointerup',240,200);assert.equal(state().training.step,2);
let ally=state().players.find(q=>q.side===0&&q.alive&&!q.outer&&q.id!==state().selected);
touch('pointerdown',ally.x,ally.y-16);touch('pointerup',ally.x,ally.y-16);step(800);assert.equal(state().training.step,3);assert.equal(state().selected,ally.id);
p=state().players.find(p=>p.id===state().selected);touch('pointerdown',650,225);step(450);assert.ok(state().charging&&state().charge>.5);touch('pointermove',675,225);step(100);touch('pointerup',675,225);assert.equal(state().ball.holder,p.id);assert.equal(state().charging,false);
touch('pointerdown',650,225);step(800);assert.ok(state().charge>.95);touch('pointerup',650,225);step(200);assert.equal(state().training.step,4);
resize(844,390);assert.equal(state().forcedLandscape,false);checkFit();
for(let i=0;i<200&&state().training.step===4;i++){let s=state(),p=s.players.find(q=>q.id===s.selected);if(s.ball.state==='shot'&&s.ball.owner===1&&Math.abs(s.ball.x-p.x)<45){touch('pointerdown',p.x,p.y-16);touch('pointerup',p.x,p.y-16)}step(20)}
assert.equal(state().training.step,5);assert.equal(state().mode,'trainingend');click('dialogPrimary');assert.equal(state().mode,'playing');
resize(390,620,12);assert.equal(state().forcedLandscape,true);checkFit();assert.equal(canvas.style.top,'12px');step(3000);assert.equal(state().countdown,0);
const remaining=state().remaining;resize(844,390);assert.equal(state().forcedLandscape,false);checkFit();step(1000);assert.ok(state().remaining<remaining);
{ // Thumb buttons work while another finger keeps dragging.
 const pad=(type,id,pointerId)=>{const b=state().ui.buttons.find(b=>b.id===id);assert.ok(b,'missing '+id);const [x,y]=screen(b.x+b.w/2,b.y+b.h/2);events.get(type)({pointerId,pointerType:'touch',clientX:x,clientY:y,preventDefault(){}})};
 for(const [w,h] of [[844,390],[390,740]]){
  goHome();resize(w,h);click('start');step(2700);checkFit();
  touch('pointerdown',300,200);touch('pointermove',300,240);step(60);let q=state().players.find(p=>p.id===state().selected);
  if(q.cooldown<=0){pad('pointerdown','padDash',2);q=state().players.find(p=>p.id===state().selected);assert.ok(q.cooldown>.9,'dash button');pad('pointerup','padDash',2)}
  const id=state().selected,y=state().players.find(p=>p.id===id).y;step(120);assert.ok(state().players.find(p=>p.id===id).y>y,'drag survives the second finger');
  pad('pointerdown','padSkill',2);pad('pointerup','padSkill',2);assert.equal(state().mode,'playing');touch('pointerup',300,240)
 }
}
goHome();down('Tab');assert.ok(canvas.attrs['aria-label']);down('Enter');assert.equal(state().mode,'menu');
{ // Story mode, from the lobby to an ending, using only the visible buttons.
 const s=()=>state().story,ids=()=>state().ui.buttons.map(b=>b.id),inside=()=>{const l=state().ui;for(const b of l.buttons)assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=l.width+.001&&b.y+b.h<=l.height+.001,'story button out of bounds '+b.id+' at '+l.screenWidth)};
 let real=false;
 for(const [w,h] of [[390,740],[844,390],[1365,900],[768,1024]]){
  resize(w,h);assert.equal(state().mode,'menu');click('story');inside();assert.equal(s().page,'home');click('storyAlbum');inside();click('albumBack');click('storyRestart');inside();assert.equal(s().page,'dress');
  click('dressName');assert.ok(field);inside();assert.equal(field.style.opacity,'0');field.value='  용감한  참치대장군님 ';step(50);const kept=state().ui.height;viewport.height=h/2;viewportEvents.get('resize')();assert.equal(state().ui.height,kept,'the keyboard must not squash the screen');viewport.height=h;
  down('Space');assert.ok(field,'space belongs to the name');if(w===844)click('nameDone');else if(w===390)field.fire('blur');else windowEvents.get('keydown')({key:'Enter',code:'Enter',preventDefault(){}});assert.equal(field,null);assert.equal(s().draft.name,'용감한 참치대장');
  for(const k of ['fur','mark','eye','acc','wear']){click('next'+k);assert.equal(s().draft.look[k],1);click('prev'+k);click('prev'+k);assert.ok(s().draft.look[k]>=4);step(20)}click('dressRandom');const look=JSON.stringify(s().draft.look);
  click('dressDone');assert.equal(s().state.name,'용감한 참치대장');assert.equal(JSON.stringify(s().state.look),look);const seen=new Set();let n=0;
  while(s().step.t!=='ending'&&n++<1500){
   const t=s().step.t;seen.add(t);inside();
   if(t==='scene'){if(n%3)click('storyNext');else if(n%2)down('Space');else click('storySkip')}
   else if(t==='report')click('storyNext');
   else if(t==='event')click('choice'+n%2);
   else if(t==='match'){
    if(!real){real=true;click('storyPlay');assert.equal(state().mode,'playing');assert.equal(state().team,6);assert.equal(state().level,'story1');checkFit();step(2800);click('pause');click('dialogSecondary');assert.equal(state().mode,'menu');assert.equal(s().step.t,'match')}
    if(s().state.skills.length>1){const was=s().state.skill;click('storySkill');assert.notEqual(s().state.skill,was)}
    click('storyAuto')
   }else{
    if(!seen.has('shop')){seen.add('shop');click('tabtrain');click('storyShop');inside();assert.equal(s().page,'shop');click('itemsoup');click('shopBack')}
    const saved=JSON.parse(storage.get('greenCourtStory:v1'));assert.equal(saved.week,s().state.week);if(!seen.has('dress')){seen.add('dress');click('storyDress');inside();click('nextacc');click('dressBack');assert.equal(JSON.stringify(s().state.look),look,'back keeps the old look');click('storyDress');click('nextacc');click('dressDone');assert.notEqual(JSON.stringify(s().state.look),look)}
    const act=s().state.energy<34?'nap':['dal','walk','fans','catch','rao','gu','sns','pals','play','kka','wall'][n%11];click(['nap','catch','wall'].includes(act)?'tabtrain':'tabout');inside();click('act'+act)
   }
  }
  assert.equal(s().step.t,'ending');for(const t of ['scene','plan','report','event','match'])assert.ok(seen.has(t),t);inside();step(50);assert.ok(s().album.length>=1);
  click('storyEnd');assert.equal(storage.has('greenCourtStory:v1'),false);assert.equal(s().page,'home');inside();click('storyExit');assert.equal(s(),null);assert.equal(state().ui.buttons.filter(b=>/^team\d$/.test(b.id)).length,6)
 }
 click('story');click('storyRestart');click('dressDone');click('storySkip');click('storyHome');assert.ok(ids().includes('storyContinue'));click('storyRestart');inside();click('dressBack');click('storyContinue');assert.equal(s().step.t,'plan');click('storyHome');click('storyExit');
 click('start');assert.equal(state().mode,'playing');assert.notEqual(state().team,6);goHome()
}
canvas.toBuffer('image/png');
console.log('PASS Canvas UI: single surface, menu, difficulty, pause, touch tutorial (all 5 stages), rotated pointer mapping, visual viewport offset, native landscape, court bounds, keyboard focus, story mode to an ending.');
