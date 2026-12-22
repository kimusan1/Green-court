const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('node:path');let createCanvas;try{({createCanvas}=require('@napi-rs/canvas'))}catch{createCanvas=(width,height)=>({width,height,getContext:()=>new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)}),toBuffer:()=>Buffer.alloc(0)})}
const markup=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),src=fs.readFileSync(path.join(__dirname,'../game.js'),'utf8');
const all=new Map(),buttons=[],handlers=new Map(),windowHandlers=new Map();
const mkClass=()=>({items:new Set(),toggle(k,v){if(v===undefined)v=!this.items.has(k);v?this.items.add(k):this.items.delete(k);return v},add(k){this.items.add(k)},remove(k){this.items.delete(k)},contains(k){return this.items.has(k)}});
class El{
 constructor(id='',type='DIV',w=56,h=56){this.id=id;this.tagName=type;this.classList=mkClass();this.attrs={};this.style={setProperty:(k,v)=>this.style[k]=v};this.dataset={};this.hidden=false;this.disabled=false;this.events=new Map();this._html='';this._text='';this.children=[];this.canvas=type==='CANVAS'?createCanvas(w,h):null;this.width=w;this.height=h;}
 getContext(t){return this.canvas.getContext(t)}
 get innerHTML(){return this._html}set innerHTML(s){this._html=s;for(const m of s.matchAll(/id="([^"]+)"/g))all.set(m[1],new El(m[1],'BUTTON'));if(s.includes('<canvas'))this.childCanvas=new El('','CANVAS',56,56)}
 set textContent(s){this._text=s}get textContent(){return this._text}
 setAttribute(k,v){this.attrs[k]=v}
 getAttribute(k){return this.attrs[k]}
 append(e){this.children.push(e)}
 querySelector(s){return s==='canvas'?this.childCanvas:null}
 addEventListener(k,f){this.events.set(k,f)}
 invoke(k,fields={}){let e={code:'',pointerId:1,clientX:0,clientY:0,currentTarget:this,preventDefault(){},...fields};this.events.get(k)?.(e);if(k==='click')this.onclick?.(e)}
 setPointerCapture(){} focus(){} getBoundingClientRect(){return {left:0,top:0,width:this.rotated?this.height:this.width,height:this.rotated?this.width:this.height}}
}
for(const m of markup.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){let [tag,id]=[m[1],m[2]],size=m[0].match(/width="(\d+)" height="(\d+)"/);all.set(id,new El(id,tag.toUpperCase(),size?+size[1]:56,size?+size[2]:56))}
for(const m of markup.matchAll(/<button[^>]*data-(format|level|key)="([^"]+)"/g)){let el=new El('','BUTTON');el.dataset[m[1]]=m[2];buttons.push(el)}
const document={body:{classList:mkClass()},getElementById:id=>{assert.ok(all.has(id),'missing ID '+id);return all.get(id)},createElement:tag=>new El('',tag.toUpperCase(),800,450),querySelectorAll:sel=>buttons.filter(b=>sel==='[data-key]'?b.dataset.key:sel==='[data-format]'?b.dataset.format:sel==='[data-level]'?b.dataset.level:false),addEventListener:(k,f)=>handlers.set(k,f),hidden:false,activeElement:null};
const storage=new Map();let mobile=false;const viewportEvents=new Map();const viewport={width:1365,height:900,offsetLeft:0,offsetTop:0,addEventListener:(k,f)=>viewportEvents.set(k,f)};const window={visualViewport:viewport,matchMedia:()=>({matches:mobile}),addEventListener:(k,f)=>windowHandlers.set(k,f),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};let next=()=>{};let now=0;
const ctx=vm.createContext({console,Math,document,window,performance:{now:()=>now},requestAnimationFrame:f=>next=f});
vm.runInContext(src,ctx);
const state=()=>window.getGameState();const el=id=>all.get(id);el('arenaSlot').clientWidth=800;el('arenaSlot').clientHeight=450;const step=ms=>{for(let i=0;i<Math.ceil(ms/16.67);i++){now+=16.67;next(now)}};
const down=code=>windowHandlers.get('keydown')({code,preventDefault(){}}),up=code=>windowHandlers.get('keyup')({code,preventDefault(){}});
assert.equal(el('teamCards').children.length,4);el('teamCards').children[2].invoke('click');assert.equal(el('teamCards').children[2].attrs['aria-pressed'],'true');el('start').invoke('click');assert.equal(state().team,2);assert.equal(state().mode,'playing');assert.equal(state().players.length,16);assert.equal(state().training.step,0);assert.equal(el('trainingPanel').hidden,false);el('trainingSkip').invoke('click');assert.equal(state().training,null);assert.equal(el('trainingPanel').hidden,true);assert.equal(storage.get('greenCourtTutorial:v2.1'),'done');step(2700);assert.equal(state().countdown,0);
let id=state().selected,x=state().players.find(p=>p.id===id).x;down('ArrowRight');step(300);up('ArrowRight');assert.ok(state().players.find(p=>p.id===id).x>x+15);
down('Escape');step(50);assert.equal(state().mode,'paused');assert.equal(el('overlay').hidden,false);el('dialogPrimary').invoke('click');step(50);assert.equal(state().mode,'playing');
el('home').invoke('click');assert.equal(state().mode,'menu');buttons.find(b=>b.dataset.format==='2').invoke('click');el('start').invoke('click');assert.equal(state().players.length,10);assert.equal(state().training,null);step(2700);
const touch=(event,x,y,pointerId=1)=>el('game').invoke(event,{pointerType:'touch',pointerId,clientX:x,clientY:y});
let p=state().players.find(p=>p.id===state().selected);let y=p.y;
touch('pointerdown',300,200);touch('pointermove',300,245);step(300);touch('pointerup',300,245);assert.ok(state().players.find(q=>q.id===p.id).y>y+10);
touch('pointerdown',300,200);touch('pointermove',300,165);step(100);touch('pointercancel',300,165);step(350);let stopped=state().players.find(q=>q.id===state().selected);assert.ok(Math.abs(stopped.vy)<5);
assert.ok(!/desktopKeys|mobileControls|data-key=|arenaLegend/.test(markup));
el('home').invoke('click');el('tutorial').invoke('click');assert.equal(state().training.step,0);assert.equal(el('trainingPanel').hidden,false);
// Complete the real touch-only tutorial: drag, collect, exact teammate pass, charge, catch.
touch('pointerdown',200,200);touch('pointermove',245,200);step(450);touch('pointerup',245,200);assert.equal(state().training.step,1);
p=state().players.find(p=>p.id===state().selected);let b=state().ball;
touch('pointerdown',200,200);touch('pointermove',200+b.x-p.x,200+b.y-p.y);step(800);touch('pointerup',240,200);assert.equal(state().training.step,2);
let ally=state().players.find(q=>q.side===0&&q.alive&&!q.outer&&q.id!==state().selected);
touch('pointerdown',ally.x,ally.y-16);touch('pointerup',ally.x,ally.y-16);step(800);assert.equal(state().training.step,3);assert.equal(state().selected,ally.id);
p=state().players.find(p=>p.id===state().selected);touch('pointerdown',650,225);step(450);assert.ok(state().charging&&state().charge>.5);touch('pointermove',675,225);step(100);touch('pointerup',675,225);assert.equal(state().ball.holder,p.id);assert.equal(state().charging,false);
touch('pointerdown',650,225);step(800);assert.ok(state().charge>.95);touch('pointerup',650,225);step(200);assert.equal(state().training.step,4);
for(let i=0;i<200&&state().training.step===4;i++){let s=state(),p=s.players.find(q=>q.id===s.selected);if(s.ball.state==='shot'&&s.ball.owner===1&&Math.abs(s.ball.x-p.x)<45){touch('pointerdown',p.x,p.y-16);touch('pointerup',p.x,p.y-16)}step(20)}
assert.equal(state().training.step,5);assert.equal(state().mode,'trainingend');
// Locked iPhone / embedded browser: the tall viewport must rotate at match start without a dialog.
el('home').invoke('click');mobile=true;viewport.width=390;viewport.height=740;viewportEvents.get('resize')();
assert.ok(!document.body.classList.contains('match-active'));
el('start').invoke('click');assert.equal(state().forcedLandscape,true);assert.ok(document.body.classList.contains('forced-landscape'));
assert.equal(el('appShell').style['--game-width'],'740px');assert.equal(el('appShell').style['--game-height'],'390px');assert.equal(el('appShell').style['--game-center-x'],'195px');
assert.equal(el('game').width,800);assert.equal(el('game').height,450);step(3000);assert.equal(state().countdown,0);
assert.equal(el('arena').style.width,'800px');assert.equal(el('arena').style.height,'450px');
// Browser chrome shrinks the actual viewport. Refit using exactly the visual viewport.
viewport.height=675;viewport.offsetTop=12;viewportEvents.get('resize')();assert.equal(el('appShell').style['--game-width'],'675px');assert.equal(el('appShell').style['--game-center-y'],'349.5px');
el('arenaSlot').clientWidth=600;el('arenaSlot').clientHeight=300;viewportEvents.get('resize')();assert.equal(el('arena').style.width,'533px');assert.equal(el('arena').style.height,'299px');
// Native landscape removes CSS rotation; a return to portrait auto-rotates without pausing the match.
viewport.width=844;viewport.height=390;viewport.offsetTop=0;windowHandlers.get('orientationchange')();assert.equal(state().forcedLandscape,false);assert.equal(el('appShell').style['--game-width'],'844px');assert.ok(document.body.classList.contains('landscape-match'));
const remain=state().remaining;viewport.width=390;viewport.height=740;viewportEvents.get('resize')();step(1000);assert.ok(state().remaining<remain);assert.equal(state().forcedLandscape,true);
el('home').invoke('click');assert.equal(state().mode,'menu');assert.ok(!document.body.classList.contains('forced-landscape'));
// Complete touch gesture steps in locked-rotation mode without needing an orientation permission or button.
el('tutorial').invoke('click');assert.equal(state().forcedLandscape,true);el('game').rotated=true;
const physical=(event,x,y)=>touch(event,450-y,x);
p=state().players.find(p=>p.id===state().selected);physical('pointerdown',200,200);physical('pointermove',245,200);step(450);physical('pointerup',245,200);assert.ok(state().players.find(q=>q.id===p.id).x>p.x+25);assert.equal(state().training.step,1);
p=state().players.find(p=>p.id===state().selected);b=state().ball;physical('pointerdown',200,200);physical('pointermove',200+b.x-p.x,200+b.y-p.y);step(800);physical('pointerup',240,200);assert.equal(state().training.step,2);
ally=state().players.find(q=>q.side===0&&q.alive&&!q.outer&&q.id!==state().selected);
physical('pointerdown',ally.x,ally.y-16);physical('pointerup',ally.x,ally.y-16);step(800);assert.equal(state().training.step,3);assert.equal(state().selected,ally.id);
physical('pointerdown',650,225);step(800);assert.ok(state().charge>.95);physical('pointerup',650,225);step(100);assert.equal(state().training.step,4);
viewport.width=844;viewport.height=390;viewportEvents.get('resize')();el('game').rotated=false;assert.equal(state().forcedLandscape,false);assert.ok(!document.body.classList.contains('forced-landscape'));assert.equal(el('game').width,800);assert.equal(el('game').height,450);
el('game').canvas.toBuffer('image/png');console.log('PASS DOM integration: automatic locked-portrait landscape, visual viewport resizing and offset, native landscape, court fitting, rotated touch movement/pass/attack, keyboard, replay and pause.');
