'use strict';
/* Story mode screens, drawn on the same canvas with the primitives handed over by ui.js. */
const STORY_SAVE='greenCourtStory:v1',STORY_ALBUM='greenCourtStoryEndings:v1';
/* Pixel backdrops, 240 by 150, with the ground starting at y=112. The middle 130 columns always show. */
function storyBackdrop(q,bg){
 const r=(x,y,w,h,col)=>px(q,x,y,w,h,col),night=bg==='night';
 const sky=(top,bottom)=>{const f=q.createLinearGradient(0,0,0,112);f.addColorStop?.(0,top);f.addColorStop?.(1,bottom);q.fillStyle=f;q.fillRect(0,0,240,112)};
 const windows=(x,y,cols,rows,on,off)=>{for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)r(x+i*11,y+j*13,6,7,(i*3+j*5+x)%4?off:on)};
 if(bg==='alley'){
  sky('#f2a47c','#ffdca8');
  r(0,34,62,78,'#8a5f58');r(0,34,62,3,'#a87a6c');windows(8,44,5,4,'#ffe9a0','#6b4744');
  r(178,22,62,90,'#7a6474');r(178,22,62,3,'#977f8f');windows(186,32,5,5,'#ffe9a0','#5c4a5a');
  for(let y=62;y<112;y+=8)for(let x=62;x<178;x+=16){r(62,y,116,8,y/8%2?'#c98766':'#c07d5e');}
  for(let y=62;y<112;y+=8){r(62,y+7,116,1,'#a2664c');for(let x=62+(y/8%2?8:0);x<178;x+=16)r(x,y,1,7,'#a2664c')}
  r(62,59,116,4,'#e0a583');r(128,76,22,26,'#5b3b3a');r(125,80,28,17,'#5b3b3a');r(131,79,16,20,'#7d5650');
  r(70,30,2,82,'#5d5148');r(62,33,18,2,'#5d5148');r(66,38,10,5,'#ffeeb0');q.strokeStyle='#5d5148';q.lineWidth=1;q.beginPath();q.moveTo(71,32);q.quadraticCurveTo(140,46,240,18);q.stroke();
  r(156,92,14,20,'#5f7f74');r(154,89,18,4,'#7fa196');r(0,112,240,38,'#b59a86');r(0,112,240,3,'#d3b9a2');for(let i=0;i<9;i++)r(i*29-6,122+i%3*8,18,2,'#a58a77');r(92,130,34,4,'#9fb4b8')
 }else if(bg==='gym'){
  r(0,0,240,112,'#e9d3a8');for(let x=0;x<240;x+=20)r(x,0,1,112,'#d9bf90');r(0,78,240,34,'#a9744a');r(0,78,240,2,'#c48d5e');for(let x=10;x<240;x+=20)r(x,80,1,32,'#935f3a');
  for(const x of [66,142]){r(x,20,32,34,'#7c5236');r(x+2,22,28,30,'#a9dcea');r(x+2,40,28,12,'#8fcb8c');r(x+15,22,2,30,'#7c5236')}
  r(102,22,36,24,'#3f6b41');r(104,24,32,20,'#5f8f4e');r(116,28,8,10,'#8a5a3c');r(114,31,12,5,'#a9744a');r(118,26,4,3,'#f3e7bd');
  r(20,58,34,3,'#7c5236');for(const [x,c1] of [[22,'#e88b4c'],[34,'#73a9de'],[45,'#d9638c']])r(x,49,8,9,c1);r(188,40,30,38,'#f4ecd8');r(192,45,22,2,'#b8a98c');r(192,51,18,2,'#b8a98c');r(192,57,20,2,'#b8a98c');
  r(0,112,240,38,'#d79a5c');for(let y=112;y<150;y+=9)r(0,y,240,1,'#bd8149');r(40,126,160,2,'#fff3d6');r(119,112,2,38,'#fff3d6')
 }else if(bg==='market'){
  sky('#8fd0e6','#dff3ea');
  for(let i=0;i<4;i++){const x=i*60,col=['#d9635b','#4f9b8c','#e0a040','#6f7fc0'][i];r(x+2,56,56,56,'#8a6248');r(x+6,72,48,26,'#5c3f30');for(let k=0;k<7;k++)r(x+k*8+2,50,8,14+k%2*2,k%2?'#fff4de':col);r(x+4,96,52,16,'#b78358');r(x+4,96,52,2,'#d3a071');for(let k=0;k<5;k++)r(x+8+k*9,90,7,6,['#f0b45a','#e07a5f','#9cc36b'][(k+i)%3])}
  for(let i=0;i<13;i++){const y=30+Math.round(Math.sin(i/12*Math.PI)*7);r(i*19+4,y,8,10,['#ff9a5a','#ffe08a','#f27d8a'][i%3]);r(i*19,y-2,19,1,'#6b5548')}
  r(92,68,58,17,'#fff4de');r(92,68,58,1,'#8a6248');for(let i=0;i<3;i++){r(102+i*16,71,8,3,'#d99a58');r(102+i*16,75,8,3,'#e8b478');r(105+i*16,70,1,13,'#8a6248')}
  r(0,112,240,38,'#c9b28f');for(let i=0;i<30;i++)r(i*17%240,116+i*7%32,9,2,'#b9a07c')
 }else if(bg==='flower'){
  r(0,0,240,112,'#f7e3d4');for(let x=0;x<240;x+=16)r(x,0,8,112,'#f3d9c6');r(0,0,240,10,'#7a9c6a');for(let i=0;i<15;i++)r(i*16,10,16,9+i%2*3,i%2?'#fff4e4':'#8fb87c');
  for(const y of [44,76]){r(58,y,124,4,'#a9744a');for(let i=0;i<8;i++){const x=62+i*15,col=['#ff8fb0','#ffd25e','#c79bea','#ff9a6b','#ffffff'][(i+y)%5];r(x+1,y-9,9,9,'#c56f4a');r(x,y-10,11,3,'#dd8a62');r(x+4,y-17,2,8,'#4f8f56');r(x+2,y-23,6,6,col);r(x+4,y-21,2,2,'#fff2b0')}}
  r(196,50,34,62,'#8fb87c');r(199,53,28,40,'#cfe9f2');r(202,56,8,14,'#ffffff');r(16,52,26,60,'#6f9a62');r(22,40,14,72,'#4f8a55');for(let y=44;y<108;y+=9){r(19,y,3,2,'#e9f5d8');r(36,y+4,3,2,'#e9f5d8')}
  r(0,94,240,18,'#c98f62');r(0,94,240,3,'#e2ac7e');r(0,112,240,38,'#d9b48f');for(let i=0;i<12;i++)for(let j=0;j<4;j++)if((i+j)%2)r(i*20,112+j*10,20,10,'#cfa67f');for(let i=0;i<14;i++)r(i*31%236,118+i*7%28,3,2,['#ff8fb0','#ffd25e','#ffffff'][i%3])
 }else if(bg==='space'){
  const f=q.createLinearGradient(0,0,0,150);f.addColorStop?.(0,'#150f35');f.addColorStop?.(1,'#4a2f73');q.fillStyle=f;q.fillRect(0,0,240,150);for(let i=0;i<90;i++)r(i*53%240,i*31%112,1+(i%9===0),1+(i%9===0),['#ffffff','#ffd9f2','#bfe4ff'][i%3]);
  q.fillStyle='#e8a15c';q.beginPath();q.arc(150,36,17,0,7);q.fill();r(134,31,32,3,'#f5c78a');r(136,41,29,3,'#c97f43');q.strokeStyle='#ffe3b0';q.lineWidth=3;q.beginPath();q.ellipse(150,37,29,6,-.25,0,7);q.stroke();
  q.fillStyle='#7ad3c9';q.beginPath();q.arc(74,58,8,0,7);q.fill();r(80,26,26,5,'#c9d6e8');r(86,20,14,7,'#9ff0c4');r(83,31,20,3,'#8494ad');for(let i=0;i<4;i++)r(83+i*6,28,2,2,'#ffe66b');
  r(0,110,240,40,'#a79bc6');r(0,110,240,3,'#d3c9ea');for(let i=0;i<11;i++){r(i*27%232,118+i*11%26,16,5,'#8a7dad');r(i*27%232+2,119+i*11%26,12,2,'#75689a')}
 }else if(bg==='court'){
  sky('#79c0e0','#d6efe6');r(0,38,240,50,'#7d5b4c');
  for(let j=0;j<4;j++){r(0,40+j*12,240,2,'#a37a62');for(let i=0;i<30;i++)r(i*8+j%2*4,43+j*12,5,7,['#eeb069','#a3b4c7','#f3e5c8','#5a6072','#d9ab6c'][(i*3+j*7)%5])}
  r(84,14,72,26,'#22302a');r(86,16,68,22,'#31463c');r(92,21,20,11,'#ffd977');r(128,21,20,11,'#8fd4ff');r(118,23,4,2,'#fff');r(118,29,4,2,'#fff');
  r(0,88,240,24,'#3d6b45');for(let i=0;i<20;i++)r(i*12+1,90,10,8,i%2?'#4d8055':'#457549');r(0,98,240,3,'#f3e7bd');
  r(0,112,240,38,'#6fae5c');for(let i=0;i<8;i+=2)r(i*30,112,30,38,'#66a454');r(0,112,240,2,'#fff8df');r(119,112,2,38,'#fff8df')
 }else{
  sky(night?'#141b3d':'#7fc4ea',night?'#3b3f73':'#fbe3bd');
  if(night){for(let i=0;i<46;i++)r(i*53%240,i*29%74,1+i%7/6,1+i%7/6,i%3?'#cdd6ff':'#fff');q.fillStyle='#fff2c4';q.beginPath();q.arc(158,28,11,0,7);q.fill()}
  else{q.fillStyle='#fff6d2';q.beginPath();q.arc(154,26,12,0,7);q.fill();for(const [x,y] of [[66,24],[180,44],[20,40]]){r(x,y,26,5,'#fff');r(x+5,y-4,14,4,'#fff')}}
  const back=night?'#262b55':'#b5a4b0',front=night?'#1c2145':'#96808f';
  for(let i=0;i<9;i++){const h=20+i*37%28;r(i*28-6,100-h,24,h,back)}for(let i=0;i<8;i++){const h=12+i*23%20,x=i*32;r(x,102-h,20,h,front);windows(x+3,104-h,2,1,'#ffe39a',back)}
  r(0,96,240,16,night?'#4a4668':'#a5877a');r(0,94,240,3,night?'#6b668c':'#cda998');for(let x=8;x<240;x+=24)r(x,99,12,8,night?'#3d395a':'#94776b');
  r(176,60,30,34,night?'#57406a':'#d98a5c');r(173,57,36,4,night?'#735788':'#eeaa7c');r(180,94,3,18,'#5b4a50');r(199,94,3,18,'#5b4a50');
  r(0,112,240,38,night?'#565173':'#c7ac98');for(let i=0;i<7;i++)r(i*38-4,120+i%2*14,30,1,night?'#4a4566':'#b59984')
 }
}
function storyView(ui){
 const {c,C,g,hit,box,card,text,cat,avatar,button,iconButton,lit,focusRing}=ui,s=new StoryGame(),art=new Map();
 const LOW='#c4492f',UP='#22764a',GOLD='#ffd977';
 let page='home',tab='train',draft=null,notice='',saved=false,album=[];
 const read=k=>{try{return window.localStorage?.getItem(k)||null}catch{return null}};
 const write=(k,v)=>{try{v===null?window.localStorage?.removeItem(k):window.localStorage?.setItem(k,v)}catch{}};
 function dress(){const skill=STORY_SKILLS[s.s?.skill||'power'];TEAM[CLUB].roles[STORY_CAST.hero.role]={name:s.s?.name||STORY_NAMES[0],role:'주인공',skill:skill.name,desc:skill.desc,kind:s.s?.skill||'power'};ui.dressHero(s.s?.look)}
 const store=()=>{write(STORY_SAVE,JSON.stringify(s.s));dress()};
 function open(){
  try{const list=JSON.parse(read(STORY_ALBUM)||'[]');album=Array.isArray(list)?list:[]}catch{album=[]}
  saved=!!s.s||s.load(read(STORY_SAVE));page='home';notice='';draft=null;dress()
 }
 // Every action goes through here so progress is saved before the next screen is drawn.
 function go(change,sound='switch'){change();notice='';if(s.s)store();ui.beep(sound)}
 const hero=()=>s.s?.name||STORY_NAMES[0],fill=t=>t.replaceAll('{name}',hero());

 /* ---------- Layout ---------- */
 function stage(bg,x,y,w,h){
  let a=art.get(bg);if(!a){a=ui.surface(240,150);storyBackdrop(a.getContext('2d'),bg);art.set(bg,a)}
  const k=Math.max(w/240,h/150);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.imageSmoothingEnabled=false;c.drawImage(a,x+(w-240*k)/2,y+h-150*k,240*k,150*k);c.restore();
  return y+h-14*k
 }
 /* A scene on one side and a white panel on the other: a bottom sheet in portrait, a card on the right in landscape. */
 function split(bg,high,lift=0){
  const {width:w,height:h,portrait,bleed:b}=ui.layout;let p,left,sw,feet,size;
  if(portrait){
   const pw=Math.min(w-32,440),top=h-high;feet=stage(bg,b.x,b.y,b.w,top-lift-b.y+26);if(lift)box(b.x,top-lift+4,b.w,lift+40,0,C.ink);
   box(b.x,top,b.w,b.y+b.h-top+30,24,C.surface);p={x:(w-pw)/2,y:top+16,w:pw};left=p.x;sw=pw;feet=Math.min(feet,top-lift-10);size=Math.min(4.4,(feet-52)/46)
  }else{
   const pw=368,x=w-pw-14,ph=Math.min(402,Math.max(high,330)),y=(h-ph)/2;feet=stage(bg,b.x,b.y,b.w,b.h-lift+(lift?6:0));if(lift)box(b.x,h-lift+4,b.w,lift+40,0,C.ink);
   card(x,y,pw,ph,24);p={x:x+18,y:y+18,w:pw-36};left=22;sw=x-44;feet=Math.min(feet,h-lift-12);size=Math.min(4.4,(feet-64)/46)
  }
  return {...p,left,sw,feet,size:Math.max(1.4,size),mid:left+sw/2}
 }
 function actor(who,x,feet,size,active=true){
  const a=STORY_CAST[who],t=ui.reducedMotion()||!active?0:Math.abs(Math.sin(performance.now()/260))*size*1.3;
  c.beginPath();c.ellipse(x,feet+2,14*size,4*size,0,0,Math.PI*2);c.fillStyle='#1e2a2a55';c.fill();cat(a.team,a.role,x,feet-t,size)
 }
 function badge(t,x,y){c.font='750 13px system-ui, sans-serif';const w=c.measureText(t).width+22;box(x,y,w,28,10,C.hud);text(t,x+11,y+15,13,C.chalk,'left',750);return w}
 function wrap(t,x,y,w,size,color=C.ink,weight=550,gap=1.5){
  c.font=weight+' '+size+'px system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';let line='',n=0;
  for(const word of String(t).split(' ')){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>w){text(line,x,y+n++*size*gap,size,color,'left',weight);line=word}else line=next}
  text(line,x,y+n++*size*gap,size,color,'left',weight,w);return y+n*size*gap
 }
 function lines(t,w,size,weight=550){
  c.font=weight+' '+size+'px system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';let line='',n=1;for(const word of String(t).split(' ')){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>w){n++;line=word}else line=next}return n
 }
 const inner=()=>ui.layout.portrait?Math.min(ui.layout.width-32,440):332;
 function choice(id,title,sub,x,y,w,h,action,off=false){
  hit(id,title+', '+sub,x,y,w,h,off?()=>ui.beep('switch'):action);box(x,y,w,h,14,!off&&lit(id)?C.softDown:C.soft);focusRing(id,x,y,w,h,14);
  text(title,x+16,y+h/2-10,16,off?C.sub:C.ink,'left',750,w-32);text(sub,x+16,y+h/2+12,13,C.sub,'left',550,w-32)
 }
 const arrows=([,fx,,twist])=>[...Object.entries(fx).filter(([k])=>STORY_LABELS[k]).map(([k,v])=>STORY_LABELS[k]+(v>0?'↑':'↓')),fx.skill&&'새 스킬!',fx.love&&'연애 시작?',fx.end&&'운명이 바뀔지도',twist&&'두근두근?!'].filter(Boolean).join('  ')||'무슨 일이 생길까';

 /* ---------- Screens ---------- */
 function home(){
  const p=split('alley',saved?344:264);actor('hero',p.mid,p.feet,p.size);
  badge('스토리 모드',p.left,16);text('골목냥 성장기',p.x,p.y+12,25,C.ink,'left',850);
  text('담벼락을 부순 길고양이의 20주 인생 역전',p.x,p.y+38,14,C.sub,'left',550,p.w);
  let y=p.y+62;
  if(saved){
   avatar(CLUB,1,p.x,y,48);text(hero(),p.x+60,y+13,17,C.ink,'left',800,p.w-60);text(progress(),p.x+60,y+35,13,C.sub,'left',550,p.w-60);y+=62;
   button('storyContinue','이어하기',p.x,y,p.w,52,()=>{page='play';ui.clearFocus();ui.beep('start')},true);y+=60
  }else{wrap('밥그릇 하나로 시작해 우승, 연애, 우주 진출까지. 엔딩은 '+STORY_ENDINGS.length+'가지!',p.x,y+6,p.w,14,C.ink,550);y+=54}
  button('storyRestart',saved?'처음부터 새로 키우기':'고양이 만들기',p.x,y,p.w,saved?42:52,()=>dressUp(true),!saved);
  y+=saved?50:60;button('storyAlbum','엔딩 도감  '+album.length+' / '+STORY_ENDINGS.length,p.x,y,p.w,42,()=>{page='album';ui.clearFocus()});
  corner('storyExit','로비로',ui.leave)
 }
 function albumPage(){
  const rows=Math.ceil(STORY_ENDINGS.length/2),p=split('roof',392);actor('hero',p.mid,p.feet,p.size);badge('엔딩 도감 '+album.length+' / '+STORY_ENDINGS.length,p.left,16);
  text('엔딩 도감',p.x,p.y+10,20,C.ink,'left',850);text('못 본 엔딩은 힌트만 보여요',p.x+p.w,p.y+11,12,C.sub,'right',550);
  STORY_ENDINGS.forEach((e,i)=>{const got=album.includes(e.id),x=p.x+(i<rows?0:p.w/2+4),y=p.y+30+i%rows*31,w=p.w/2-4;box(x,y,w,27,8,got?'#ffe9c9':C.soft);text(got?'★ '+e.name:'? '+e.hint,x+9,y+14,12,got?'#7a3d10':C.sub,'left',got?750:550,w-18)});
  button('albumBack','돌아가기',p.x,p.y+314,p.w,46,()=>{page='home';ui.clearFocus()},true);corner('storyExit','로비로',ui.leave)
 }

 /* ---------- Name and looks ---------- */
 const PARTS=[['fur','털 색'],['mark','무늬'],['eye','눈'],['acc','장식'],['wear','옷']];
 function dressUp(fresh){draft={fresh,from:page,name:fresh?STORY_NAMES[Math.floor(Math.random()*STORY_NAMES.length)]:s.s.name,look:fresh?{}:{...s.s.look}};page='dress';ui.clearFocus();ui.dressHero(draft.look)}
 function wear(change){Object.assign(draft.look,change);ui.dressHero(draft.look);ui.beep('switch')}
 function dressPage(){
  const p=split('gym',392),d=draft;actor('hero',p.mid,p.feet,p.size);badge(d.name,p.left,16);
  text(d.fresh?'나만의 고양이':'꾸미기',p.x,p.y+8,20,C.ink,'left',850);if(d.fresh&&saved)text('시작하면 지금 기록은 사라져요',p.x+p.w,p.y+9,12,LOW,'right',650,p.w*.6);
  const y=p.y+28,nw=p.w-84;hit('dressName','이름 '+d.name+', 눌러서 바꾸기',p.x,y,nw,44,()=>ui.askName(d.name,v=>{d.name=cleanStoryName(v)||d.name}));
  box(p.x,y,nw,44,13,lit('dressName')?C.softDown:C.surface,C.line,2);focusRing('dressName',p.x,y,nw,44,13);text(d.name,p.x+14,y+23,17,C.ink,'left',800,nw-110);text('눌러서 이름 쓰기',p.x+nw-12,y+23,12,C.sub,'right',550);
  button('dressRandomName','추천',p.x+nw+8,y,76,44,()=>{const rest=STORY_NAMES.filter(n=>n!==d.name);d.name=rest[Math.floor(Math.random()*rest.length)];ui.beep('switch')});
  PARTS.forEach(([k,label],i)=>{
   const list=LOOKS[k],at=lookIndex(d.look,k),ry=y+52+i*45,step=n=>()=>wear({[k]:(at+n+list.length)%list.length}),item=list[at];
   text(label,p.x,ry+21,14,C.sub,'left',650);button('prev'+k,'◀',p.x+58,ry,46,40,step(-1));button('next'+k,'▶',p.x+p.w-46,ry,46,40,step(1));
   const mid=p.x+58+(p.w-58)/2,color=k==='fur'?item.fur:k==='wear'?item.color:k==='eye'?item.eye||'#303b43':null;text(item.name,mid+(color?11:0),ry+21,15,C.ink,'center',750,p.w-180);
   if(color){c.font='750 15px system-ui, sans-serif';const half=Math.min(p.w-180,c.measureText(item.name).width)/2;box(mid-half-11,ry+13,16,16,8,color,'#00000033')}
  });
  const by=y+52+5*45+4;button('dressRandom','아무거나',p.x,by,100,46,()=>wear(Object.fromEntries(PARTS.map(([k])=>[k,Math.floor(Math.random()*LOOKS[k].length)]))));
  button('dressDone',d.fresh?'이 고양이로 시작!':'다 꾸몄어요',p.x+108,by,p.w-108,46,()=>{
   if(d.fresh)go(()=>{s.start(d.name,d.look);saved=true;tab='train'},'start');else go(()=>{s.rename(d.name);s.s.look={...d.look}},'pickup');page='play';draft=null;ui.clearFocus()},true);
  corner('dressBack','뒤로',()=>{page=d.from;draft=null;dress();ui.clearFocus()})
 }
 function nameCard(){
  const {width:w}=ui.layout,cw=Math.min(w-24,400),x=(w-cw)/2,y=12,t=ui.typing,value=[...t.el.value].slice(0,STORY_NAME_MAX).join(''),fw=cw-118;ui.clearHits();
  c.fillStyle='#0b1c1499';const b=ui.layout.bleed;c.fillRect(b.x,b.y,b.w,b.h);card(x,y,cw,112,22);text('이름이 뭐예요?',x+18,y+26,16,C.ink,'left',800);text([...value].length+' / '+STORY_NAME_MAX,x+cw-18,y+26,13,C.sub,'right',600);
  box(x+16,y+46,fw,48,13,C.surface,C.primary,2.5);text(value||'이름을 적어 주세요',x+30,y+71,19,value?C.ink:C.sub,'left',value?800:500,fw-34);
  if(value&&performance.now()%1000<560){c.font='800 19px system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';box(x+32+Math.min(fw-34,c.measureText(value).width),y+59,2,24,1,C.ink)}
  t.place(x+16,y+46,fw,48);button('nameDone','완료',x+cw-94,y+46,78,48,()=>ui.stopTyping(true),true)
 }
 const progress=()=>s.step.t==='ending'?'엔딩':Math.min(STORY_WEEKS,s.s.week+1)+'주차 · '+(s.chapter+1)+'장 '+STORY_CHAPTERS[s.chapter];
 function corner(id,label,action){
  const {width:w,portrait}=ui.layout,x=portrait?w-16-76:w-368-14-22-76;hit(id,label,x,10,76,40,action);box(x,10,76,40,12,lit(id)?'#1f3a2ef5':C.hud,C.hudLine);focusRing(id,x,10,76,40,12,C.chalk);text(label,x+38,31,14,C.chalk,'center',650);
  iconButton('sound','sound',ui.soundLabel(),x-52,10,44,40,ui.toggleSound)
 }
 function scene(){
  const {width:w,height:h,portrait,bleed:b}=ui.layout,q=s.step,sc=STORY_SCENES[q.id],[who,line]=sc.lines[q.line],high=portrait?186:120,top=h-high;
  let feet=stage(sc.bg,b.x,b.y,b.w,top-b.y+6);feet=Math.min(feet,top-14);const size=Math.min(portrait?3.6:4.4,(feet-56)/46);
  const other=[...sc.lines.slice(0,q.line+1)].reverse().find(([k])=>k&&k!=='hero')?.[0],seen=sc.lines.slice(0,q.line+1).some(([k])=>k==='hero');
  const gap=Math.min(w*.24,150);if(other&&seen){actor('hero',w/2-gap,feet,size,who==='hero');actor(other,w/2+gap,feet,size,who===other)}else if(other||seen)actor(other||'hero',w/2,feet,size,!!who);
  rect(b.x,top,b.w,b.y+b.h-top,C.ink);rect(b.x,top,b.w,3,GOLD);
  const x=portrait?20:Math.max(24,w/2-360),tw=Math.min(w-x*2,720);
  if(who)text(who==='hero'?hero():STORY_CAST[who].name,x,top+27,15,GOLD,'left',800);
  wrap(fill(line),x,top+(who?55:40),tw,portrait?18:18,who?C.chalk:C.onGrass,who?600:500);
  text((q.line+1)+' / '+sc.lines.length+'  눌러서 계속',x+tw,h-16,12,C.hudSub,'right',550);
  const sx=w-(portrait?16:22)-84;hit('storySkip','장면 건너뛰기',sx,10,84,40,()=>go(()=>s.skipScene()));box(sx,10,84,40,12,lit('storySkip')?'#1f3a2ef5':C.hud,C.hudLine);focusRing('storySkip',sx,10,84,40,12,C.chalk);text('건너뛰기',sx+42,31,14,C.chalk,'center',650);
  hit('storyNext',(who==='hero'?hero()+': ':who?STORY_CAST[who].name+': ':'')+fill(line),0,0,w,h,()=>go(()=>s.next()))
 }
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function bar(label,v,x,y,w,col){text(label,x,y,13,C.hudSub,'left',650);text(Math.round(v),x+w,y,13,C.chalk,'right',750);box(x,y+10,w,6,3,'#ffffff2e');if(v>1)box(x,y+10,Math.max(6,w*v/100),6,3,col)}
 function stats(x,y,w){
  const d=s.s,four=(w-36)/4;Object.entries(STORY_STATS).forEach(([k,label],i)=>bar(label,d[k],x+i*(four+12),y+12,four,GOLD));
  const two=(w-12)*.3;bar('체력',d.energy,x,y+50,two,d.energy<25?'#ff7a5c':'#7fd18f');bar('기분',d.mood,x+two+12,y+50,two,d.mood<30?'#ff7a5c':'#ffb3c4');
  const rest=x+two*2+30,each=(x+w-rest)/3;[['멸치',d.coin],['인기',d.fame],['우정',d.bond]].forEach(([l,v],i)=>{text(l,rest+each*(i+.5),y+50,12,C.hudSub,'center',600);text(v,rest+each*(i+.5),y+66,15,C.chalk,'center',800)})
 }
 const LIFT=88;
 function hub(bg,high){
  const p=split(bg,high,LIFT),{height:h,portrait}=ui.layout;badge(progress(),p.left,16);
  stats(p.left,portrait?h-high-LIFT+9:h-LIFT+9,p.sw);corner('storyHome','나가기',()=>{page='home';ui.clearFocus()});return p
 }
 function plan(){
  const p=hub('gym',334),m=STORY_MATCHES[s.chapter],love=s.s.love;actor('hero',p.mid,p.feet,p.size);
  const dx=p.left,dy=52;hit('storyDress','고양이 꾸미기',dx,dy,72,38,()=>dressUp(false));box(dx,dy,72,38,11,lit('storyDress')?'#1f3a2ef5':C.hud,C.hudLine);focusRing('storyDress',dx,dy,72,38,11,C.chalk);text('꾸미기',dx+36,dy+20,13,C.chalk,'center',650);
  text('이번 주 할 일 '+(s.s.slot+1)+' / 2',p.x,p.y+8,18,C.ink,'left',800);text(m.name+'까지 '+s.weeksLeft+'주',p.x+p.w,p.y+8,13,C.sub,'right',600,p.w*.5);
  ui.segmented([['tabtrain','훈련·일',tab==='train',()=>{tab='train'}],['tabout','외출·만남',tab==='out',()=>{tab='out'}]],p.x,p.y+26,p.w,38);
  const cw=(p.w-16)/3,ch=68,cell=i=>[p.x+i%3*(cw+8),p.y+72+Math.floor(i/3)*(ch+7)];
  const tile=(i,id,title,gain,foot,warn,label,action,off)=>{const [x,y]=cell(i);hit(id,label,x,y,cw,ch,action);box(x,y,cw,ch,14,!off&&lit(id)?C.softDown:C.soft);focusRing(id,x,y,cw,ch,14);text(title,x+cw/2,y+18,14,off?C.sub:C.ink,'center',750,cw-8);text(gain,x+cw/2,y+37,13,off?C.sub:UP,'center',700,cw-8);text(foot,x+cw/2,y+54,12,warn?LOW:C.sub,'center',warn?700:550,cw-8)};
  const list=STORY_ACTIONS.filter(a=>!!a.out===(tab==='out'));
  list.forEach((a,i)=>{
   if(s.locked(a)){tile(i,'act'+a.id,'???','첫 경기 뒤에','만날 수 있어요',false,'아직 만날 수 없는 상대',()=>ui.beep('switch'),true);return}
   const faint=a.energy<0&&s.s.energy+a.energy<0,risk=faint||a.stat&&a.energy<0&&s.s.energy<25;
   const gain=a.date?(love===a.id?'♥♥ ':'♥ ')+s.s[a.id]:a.sure?'무슨 일이?':[a.stat&&STORY_STATS[a.stat],a.coin>0&&'멸치',a.fame&&'인기',a.bond&&'우정',(a.id==='nap'||a.id==='gu')&&'체력',a.id==='pals'&&'기분'].filter(Boolean).slice(0,2).join('·')+'↑';
   tile(i,'act'+a.id,a.name,gain,faint?'쓰러져요!':risk?'무리일지도':a.energy<0?'체력 '+a.energy:'푹 쉬기',risk,a.name+', '+gain+(risk?', 쓰러질 위험':''),()=>go(()=>{s.act(a.id);ui.clearFocus()}))
  });
  if(tab==='train')tile(list.length,'storyShop','멸치 상점','멸치 '+s.s.coin,'구경하기',false,'멸치 상점',()=>{page='shop';ui.clearFocus();ui.beep('switch')})
 }
 function shop(){
  const p=hub('market',366);actor('boss',p.mid,p.feet,p.size);text('멸치 상점',p.x,p.y+8,18,C.ink,'left',800);text(notice||'가진 멸치 '+s.s.coin,p.x+p.w,p.y+8,14,notice?UP:C.sub,'right',650,p.w*.6);
  STORY_ITEMS.forEach((item,i)=>{const y=p.y+28+i*52,id='item'+item.id,own=item.once&&s.s.items.includes(item.id),ok=s.canBuy(item);
   hit(id,item.name+', '+item.text+', 멸치 '+item.cost+(own?', 이미 샀어요':''),p.x,y,p.w,46,()=>{if(ok)go(()=>s.buy(item.id),'pickup');notice=ok?item.name+' 샀어요!':own?'이미 산 물건이에요':'멸치가 모자라요'});
   box(p.x,y,p.w,46,13,ok&&lit(id)?C.softDown:C.soft);focusRing(id,p.x,y,p.w,46,13);text(item.name,p.x+14,y+24,15,ok?C.ink:C.sub,'left',750,p.w*.42);text(item.text,p.x+p.w*.55,y+24,13,ok?UP:C.sub,'left',650);text(own?'보유 중':'멸치 '+item.cost,p.x+p.w-14,y+24,14,ok?C.ink:C.sub,'right',700)});
  button('shopBack','돌아가기',p.x,p.y+290,p.w,44,()=>{page='play';notice='';ui.clearFocus()},true)
 }
 function report(){
  const q=s.step,body=fill(q.text),n=lines(body,inner(),15),chips=Object.entries(q.delta).map(([k,v])=>[STORY_LABELS[k]+' '+(v>0?'+':'')+Math.round(v),v>0?'#dff1e2':'#fbe4de',v>0?UP:LOW]);if(q.skill)chips.unshift(['새 스킬 ★ '+STORY_SKILLS[q.skill].name,'#ffe3b3','#7a3d10']);
  c.font='750 14px system-ui, sans-serif';let rows=chips.length?1:0,run=0;for(const chip of chips){chip.w=c.measureText(chip[0]).width+22;if(run&&run+chip.w>inner()){rows++;run=0}run+=chip.w+8}
  const foot=52+n*22.5+rows*36+10,p=hub(q.bg,Math.max(270,foot+80));actor('hero',p.mid,p.feet,p.size);text(q.title,p.x,p.y+14,21,q.great?'#a5531a':C.ink,'left',850,p.w);let cy=wrap(body,p.x,p.y+46,p.w,15,C.sub)+2,x=p.x;
  for(const chip of chips){if(x>p.x&&x+chip.w>p.x+p.w){x=p.x;cy+=36}box(x,cy,chip.w,30,10,chip[1]);text(chip[0],x+chip.w/2,cy+16,14,chip[2],'center',750);x+=chip.w+8}
  button('storyNext','다음',p.x,p.y+Math.max(foot,ui.layout.portrait?190:0),p.w,48,()=>go(()=>s.next()),true)
 }
 function event(){
  const e=s.event,third=e.choices.length>2,p=hub(e.bg,Math.max(330,60+lines(fill(e.text),inner(),17,650)*25.5+(third?198:148)+14));if(e.who){const gap=Math.min(p.sw*.24,110);actor('hero',p.mid-gap,p.feet,p.size*.92,false);actor(e.who,p.mid+gap,p.feet,p.size*.92)}else actor('hero',p.mid,p.feet,p.size);
  text(e.who?STORY_CAST[e.who].name:'돌발 사건!',p.x,p.y+10,15,C.sub,'left',750);let y=wrap(fill(e.text),p.x,p.y+38,p.w,17,C.ink,650)+2;
  e.choices.forEach(([title,fx],i)=>choice('choice'+i,title,third?STORY_SKILLS[fx.skill].desc:arrows(e.choices[i]),p.x,y+i*(third?66:74),p.w,third?58:66,()=>go(()=>{s.pick(i);ui.clearFocus()},'pickup')))
 }
 function versus(){
  const q=s.step,m=STORY_MATCHES[q.n],t=TEAM[m.team],p=hub(m.bg,330),gap=Math.min(p.sw*.24,110),odds=s.chance(q.n);
  actor('hero',p.mid-gap,p.feet,p.size*.92);cat(m.team,0,p.mid+gap,p.feet,p.size*.92);
  text(m.name,p.x,p.y+12,21,C.ink,'left',850);text('상대: '+t.name+' · '+t.description,p.x,p.y+38,13,C.sub,'left',550,p.w);
  text('지금 컨디션',p.x,p.y+66,14,C.sub,'left',650);text(odds>.75?'아주 좋아요':odds>.5?'해볼 만해요':odds>.28?'조금 불안해요':'많이 힘들어요',p.x+p.w,p.y+66,16,odds>.5?UP:LOW,'right',800);
  const many=s.s.skills.length,sk=STORY_SKILLS[s.s.skill];hit('storySkill','내 스킬 '+sk.name+', '+sk.desc+(many>1?', 눌러서 바꾸기':''),p.x,p.y+88,p.w,44,()=>go(()=>s.nextSkill()));box(p.x,p.y+88,p.w,44,13,lit('storySkill')&&many>1?C.softDown:C.soft);focusRing('storySkill',p.x,p.y+88,p.w,44,13);text(many>1?'스킬 바꾸기 '+(s.s.skills.indexOf(s.s.skill)+1)+'/'+many:'내 스킬',p.x+14,p.y+111,13,C.sub,'left',650);text(sk.name+(many>1?'  ▶':''),p.x+p.w-14,p.y+111,16,C.ink,'right',800,p.w*.55);
  button('storyPlay','직접 뛰기',p.x,p.y+142,p.w,52,()=>{dress();ui.play(m,s.matchBoost())},true);
  button('storyAuto','동료에게 맡기고 구경하기',p.x,p.y+202,p.w,44,()=>go(()=>s.autoMatch(),'start'));
  wrap('직접 뛰면 키운 능력치만큼 나와 동료들이 강해져요. 먼저 두 라운드를 이기면 승리!',p.x,p.y+264,p.w,13,C.sub,500)
 }
 function ending(){
  const e=STORY_ENDINGS.find(e=>e.id===s.step.id),p=hub(e.bg,Math.max(340,72+lines(e.text,inner(),15,500)*24+126)),wins=s.s.wins.filter(Boolean).length;if(!album.includes(e.id)){album.push(e.id);write(STORY_ALBUM,JSON.stringify(album))}
  const gap=Math.min(p.sw*.3,120),[left,right]={'love-dal':['dal'],'love-kka':['kka'],'love-rao':['raon'],solo:['kka','dal'],space:['alien'],pigeon:[],shop:['gu'],oden:['boss'],idol:['fan'],star:['fan']}[e.id]||['tori','gu'];
  if(left&&right){actor(left,p.mid-gap,p.feet,p.size*.75);actor(right,p.mid+gap,p.feet,p.size*.75);actor('hero',p.mid,p.feet,p.size)}else if(left){actor('hero',p.mid-gap*.75,p.feet,p.size*.92);actor(left,p.mid+gap*.75,p.feet,p.size*.92)}else actor('hero',p.mid,p.feet,p.size);
  text('엔딩 · '+hero()+'의 이야기',p.x,p.y+10,13,C.sub,'left',650);text(e.name,p.x,p.y+38,24,C.ink,'left',850,p.w);const y=wrap(e.text,p.x,p.y+72,p.w,15,C.ink,500,1.6);
  text('경기 '+wins+'승 '+(5-wins)+'패 · 엔딩 도감 '+album.length+' / '+STORY_ENDINGS.length,p.x,y+8,13,C.sub,'left',650);
  button('storyEnd','다시 골목으로',p.x,Math.max(y+32,p.y+226),p.w,48,()=>{s.s=null;write(STORY_SAVE,null);open();ui.clearFocus();ui.beep('start')},true)
 }
 function draw(){
  if(ui.typing)dressPage();
  if(ui.typing)return nameCard();
  if(page==='dress'&&draft)return dressPage();
  if(page==='album')return albumPage();
  if(page==='home'||!s.s)return home();
  if(page==='shop'&&s.step.t==='plan')return shop();
  ({plan,scene,report,event,match:versus,ending})[s.step.t]()
 }
 return {open,draw,finishMatch(win){go(()=>s.finishMatch(win),win?'catch':'switch');page='play'},
  advance(){if(page==='play'&&(s.step.t==='scene'||s.step.t==='report'))go(()=>s.next())},
  snapshot:()=>({page,draft:draft&&{name:draft.name,look:{...draft.look},fresh:draft.fresh},step:s.s?{...s.step}:null,state:s.s?JSON.parse(JSON.stringify(s.s)):null,album:[...album]})}
}
