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
 setPointerCapture(){} focus(){} getBoundingClientRect(){return {left:0,top:0,width:800,height:450}}
}
for(const m of markup.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){let [tag,id]=[m[1],m[2]],size=m[0].match(/width="(\d+)" height="(\d+)"/);all.set(id,new El(id,tag.toUpperCase(),size?+size[1]:56,size?+size[2]:56))}
for(const m of markup.matchAll(/<button[^>]*data-(format|level|key)="([^"]+)"/g)){let el=new El('','BUTTON');el.dataset[m[1]]=m[2];buttons.push(el)}
const document={getElementById:id=>{assert.ok(all.has(id),'missing ID '+id);return all.get(id)},createElement:tag=>new El('',tag.toUpperCase(),800,450),querySelectorAll:sel=>buttons.filter(b=>sel==='[data-key]'?b.dataset.key:sel==='[data-format]'?b.dataset.format:sel==='[data-level]'?b.dataset.level:false),addEventListener:(k,f)=>handlers.set(k,f),hidden:false,activeElement:null};
const storage=new Map();const window={addEventListener:(k,f)=>windowHandlers.set(k,f),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};let next=()=>{};let now=0;
const ctx=vm.createContext({console,Math,document,window,performance:{now:()=>now},requestAnimationFrame:f=>next=f});
vm.runInContext(src,ctx);
const state=()=>window.getGameState();const el=id=>all.get(id);const step=ms=>{for(let i=0;i<Math.ceil(ms/16.67);i++){now+=16.67;next(now)}};
const down=code=>windowHandlers.get('keydown')({code,preventDefault(){}}),up=code=>windowHandlers.get('keyup')({code,preventDefault(){}});
assert.equal(el('teamCards').children.length,4);el('teamCards').children[2].invoke('click');assert.equal(el('teamCards').children[2].attrs['aria-pressed'],'true');el('start').invoke('click');assert.equal(state().team,2);assert.equal(state().mode,'playing');assert.equal(state().players.length,16);assert.equal(state().training.step,0);assert.equal(el('trainingPanel').hidden,false);el('trainingSkip').invoke('click');assert.equal(state().training,null);assert.equal(el('trainingPanel').hidden,true);assert.equal(storage.get('greenCourtTutorial:v2.1'),'done');step(2700);assert.equal(state().countdown,0);
let id=state().selected,x=state().players.find(p=>p.id===id).x;down('ArrowRight');step(300);up('ArrowRight');assert.ok(state().players.find(p=>p.id===id).x>x+15);
down('Escape');step(50);assert.equal(state().mode,'paused');assert.equal(el('overlay').hidden,false);el('dialogPrimary').invoke('click');step(50);assert.equal(state().mode,'playing');
el('home').invoke('click');assert.equal(state().mode,'menu');buttons.find(b=>b.dataset.format==='2').invoke('click');el('start').invoke('click');assert.equal(state().players.length,10);assert.equal(state().training,null);step(2700);let p=state().players.find(p=>p.id===state().selected);let y=p.y;let arrow=buttons.find(b=>b.dataset.key==='ArrowDown');arrow.invoke('pointerdown');step(300);arrow.invoke('pointerup');assert.ok(state().players.find(q=>q.id===p.id).y>y+10);
assert.ok(!markup.includes('desktopKeys'));el('home').invoke('click');el('tutorial').invoke('click');assert.equal(state().training.step,0);assert.equal(el('trainingPanel').hidden,false);el('game').canvas.toBuffer('image/png');console.log('PASS DOM integration: first-run tutorial, skip and persistence, replay tutorial, team cards, joined court, keyboard, pause/resume, simulated pointer control.');
