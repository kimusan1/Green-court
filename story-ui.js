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
 let page='home',naming=false,name=STORY_NAMES[0],notice='',saved=false,album=[];
 const read=k=>{try{return window.localStorage?.getItem(k)||null}catch{return null}};
 const write=(k,v)=>{try{v===null?window.localStorage?.removeItem(k):window.localStorage?.setItem(k,v)}catch{}};
 function dress(){const skill=STORY_SKILLS[s.s?.skill||'power'];TEAM[CLUB].roles[STORY_CAST.hero.role]={name:s.s?.name||name,role:'주인공',skill:skill.name,desc:skill.desc,kind:s.s?.skill||'power'}}
 const store=()=>{write(STORY_SAVE,JSON.stringify(s.s));dress()};
 function open(){
  try{const list=JSON.parse(read(STORY_ALBUM)||'[]');album=Array.isArray(list)?list:[]}catch{album=[]}
  saved=!!s.s||s.load(read(STORY_SAVE));page='home';naming=!saved;notice='';dress()
 }
 // Every action goes through here so progress is saved before the next screen is drawn.
 function go(change,sound='switch'){change();notice='';if(s.s)store();ui.beep(sound)}
 const hero=()=>s.s?.name||name;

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
 function choice(id,title,sub,x,y,w,h,action,off=false){
  hit(id,title+', '+sub,x,y,w,h,off?()=>ui.beep('switch'):action);box(x,y,w,h,14,!off&&lit(id)?C.softDown:C.soft);focusRing(id,x,y,w,h,14);
  text(title,x+16,y+h/2-10,16,off?C.sub:C.ink,'left',750,w-32);text(sub,x+16,y+h/2+12,13,C.sub,'left',550,w-32)
 }
 const arrows=fx=>Object.entries(fx).map(([k,v])=>STORY_LABELS[k]+(v>0?'↑':'↓')).join('  ');

 /* ---------- Screens ---------- */
 function home(){
  const p=split('alley',392),fresh=naming;actor('hero',p.mid,p.feet,p.size);
  badge('스토리 모드',p.left,16);text('골목냥 성장기',p.x,p.y+12,25,C.ink,'left',850);
  text('길고양이가 동네 체육관을 구하는 20주',p.x,p.y+38,14,C.sub,'left',550,p.w);
  let y=p.y+58;
  if(fresh){
   text(saved?'새로 시작하면 지금 기록은 사라져요':'이름을 골라 주세요',p.x,y+8,13,saved?LOW:C.sub,'left',650,p.w);
   const cw=(p.w-16)/3;STORY_NAMES.forEach((n,i)=>{const x=p.x+i%3*(cw+8),ny=y+22+Math.floor(i/3)*44,on=n===name,id='name'+i;hit(id,n,x,ny,cw,38,()=>{name=n;ui.beep('switch')});box(x,ny,cw,38,12,on?'#5f8f4e38':lit(id)?C.softDown:C.soft,on?'#3b5a35':null,2);focusRing(id,x,ny,cw,38,12);text(n,x+cw/2,ny+20,15,C.ink,'center',on?800:600)});
   y+=116;const back=saved?96:0;
   button('storyNew',name+' 키우기 시작',p.x,y,p.w-(back?back+8:0),48,()=>go(()=>{s.start(name);saved=true;naming=false;page='play'},'start'),true);
   if(back)button('storyBack','취소',p.x+p.w-back,y,back,48,()=>{naming=false})
  }else{
   avatar(CLUB,1,p.x,y+4,48);text(hero(),p.x+60,y+17,17,C.ink,'left',800);text(progress(),p.x+60,y+39,13,C.sub,'left',550,p.w-60);
   y+=66;button('storyContinue','이어하기',p.x,y,p.w,50,()=>{page='play';ui.clearFocus();ui.beep('start')},true);button('storyRestart','처음부터 새로 키우기',p.x,y+58,p.w,40,()=>{naming=true;ui.clearFocus()});y+=50
  }
  y+=62;text('엔딩 도감 '+album.length+' / '+STORY_ENDINGS.length,p.x,y+4,13,C.sub,'left',650);
  STORY_ENDINGS.forEach((e,i)=>{const got=album.includes(e.id),x=p.x+i%2*p.w/2;text(got?'★ '+e.name:'? '+e.hint,x,y+26+Math.floor(i/2)*20,12,got?C.ink:C.sub,'left',got?750:500,p.w/2-8)});
  corner('storyExit','로비로',ui.leave)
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
  wrap(line,x,top+(who?55:40),tw,portrait?18:18,who?C.chalk:C.onGrass,who?600:500);
  text((q.line+1)+' / '+sc.lines.length+'  눌러서 계속',x+tw,h-16,12,C.hudSub,'right',550);
  const sx=w-(portrait?16:22)-84;hit('storySkip','장면 건너뛰기',sx,10,84,40,()=>go(()=>s.skipScene()));box(sx,10,84,40,12,lit('storySkip')?'#1f3a2ef5':C.hud,C.hudLine);focusRing('storySkip',sx,10,84,40,12,C.chalk);text('건너뛰기',sx+42,31,14,C.chalk,'center',650);
  hit('storyNext',(who==='hero'?hero()+': ':who?STORY_CAST[who].name+': ':'')+line,0,0,w,h,()=>go(()=>s.next()))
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
  stats(p.left,portrait?h-high-LIFT+9:h-LIFT+9,p.sw);corner('storyHome','나가기',()=>{page='home';naming=false;ui.clearFocus()});return p
 }
 function plan(){
  const p=hub('gym',330),m=STORY_MATCHES[s.chapter];actor('hero',p.mid,p.feet,p.size);
  text('이번 주 할 일 '+(s.s.slot+1)+' / 2',p.x,p.y+8,18,C.ink,'left',800);text(notice||m.name+'까지 '+s.weeksLeft+'주',p.x+p.w,p.y+8,13,notice?LOW:C.sub,'right',600,p.w*.5);
  const cw=(p.w-16)/3,ch=66;STORY_ACTIONS.forEach((a,i)=>{
   const x=p.x+i%3*(cw+8),y=p.y+28+Math.floor(i/3)*(ch+8),id='act'+a.id,faint=a.energy<0&&s.s.energy+a.energy<0,risk=faint||a.stat&&s.s.energy<25;
   const gain=[a.stat&&STORY_STATS[a.stat],a.coin&&'멸치',a.fame&&'인기',a.bond&&'우정',a.id==='nap'&&'체력',a.id==='play'&&'기분'].filter(Boolean).slice(0,2).join('·')+'↑';
   hit(id,a.name+', '+gain+(risk?', 쓰러질 위험':''),x,y,cw,ch,()=>go(()=>{s.act(a.id);ui.clearFocus()}));box(x,y,cw,ch,14,lit(id)?C.softDown:C.soft);focusRing(id,x,y,cw,ch,14);
   text(a.name,x+cw/2,y+17,14,C.ink,'center',750,cw-10);text(gain,x+cw/2,y+36,13,UP,'center',700,cw-10);
   text(faint?'쓰러져요!':risk?'무리일지도':a.energy<0?'체력 '+a.energy:'푹 쉬기',x+cw/2,y+53,12,risk?LOW:C.sub,'center',risk?700:550,cw-10)
  });
  button('storyShop','멸치 상점',p.x,p.y+28+3*(ch+8)+2,p.w,42,()=>{page='shop';ui.clearFocus();ui.beep('switch')})
 }
 function shop(){
  const p=hub('market',366);actor('boss',p.mid,p.feet,p.size);text('멸치 상점',p.x,p.y+8,18,C.ink,'left',800);text(notice||'가진 멸치 '+s.s.coin,p.x+p.w,p.y+8,14,notice?UP:C.sub,'right',650,p.w*.6);
  STORY_ITEMS.forEach((item,i)=>{const y=p.y+28+i*52,id='item'+item.id,own=item.once&&s.s.items.includes(item.id),ok=s.canBuy(item);
   hit(id,item.name+', '+item.text+', 멸치 '+item.cost+(own?', 이미 샀어요':''),p.x,y,p.w,46,()=>{if(ok)go(()=>s.buy(item.id),'pickup');notice=ok?item.name+' 샀어요!':own?'이미 산 물건이에요':'멸치가 모자라요'});
   box(p.x,y,p.w,46,13,ok&&lit(id)?C.softDown:C.soft);focusRing(id,p.x,y,p.w,46,13);text(item.name,p.x+14,y+24,15,ok?C.ink:C.sub,'left',750,p.w*.42);text(item.text,p.x+p.w*.55,y+24,13,ok?UP:C.sub,'left',650);text(own?'보유 중':'멸치 '+item.cost,p.x+p.w-14,y+24,14,ok?C.ink:C.sub,'right',700)});
  button('shopBack','돌아가기',p.x,p.y+290,p.w,44,()=>{page='play';notice='';ui.clearFocus()},true)
 }
 function report(){
  const q=s.step,p=hub(q.bg,250);actor('hero',p.mid,p.feet,p.size);text(q.title,p.x,p.y+14,21,q.great?'#a5531a':C.ink,'left',850,p.w);const y=wrap(q.text,p.x,p.y+46,p.w,15,C.sub);
  let x=p.x,cy=y+2;for(const [k,v] of Object.entries(q.delta)){const t=STORY_LABELS[k]+' '+(v>0?'+':'')+Math.round(v);c.font='750 14px system-ui, sans-serif';const w=c.measureText(t).width+22;if(x+w>p.x+p.w){x=p.x;cy+=36}box(x,cy,w,30,10,v>0?'#dff1e2':'#fbe4de');text(t,x+w/2,cy+16,14,v>0?UP:LOW,'center',750);x+=w+8}
  button('storyNext','다음',p.x,ui.layout.portrait?p.y+176:cy+52,p.w,48,()=>go(()=>s.next()),true)
 }
 function event(){
  const e=s.event,p=hub(e.bg,330),third=e.choices.length>2;if(e.who){const gap=Math.min(p.sw*.24,110);actor('hero',p.mid-gap,p.feet,p.size*.92,false);actor(e.who,p.mid+gap,p.feet,p.size*.92)}else actor('hero',p.mid,p.feet,p.size);
  text(e.who?STORY_CAST[e.who].name:'골목 소식',p.x,p.y+10,15,C.sub,'left',750);let y=wrap(e.text,p.x,p.y+38,p.w,17,C.ink,650)+2;
  e.choices.forEach(([title,fx],i)=>choice('choice'+i,title,fx.skill?STORY_SKILLS[fx.skill].desc:arrows(fx),p.x,y+i*(third?66:74),p.w,third?58:66,()=>go(()=>{s.pick(i);ui.clearFocus()},'pickup')))
 }
 function versus(){
  const q=s.step,m=STORY_MATCHES[q.n],t=TEAM[m.team],p=hub(m.bg,330),gap=Math.min(p.sw*.24,110),odds=s.chance(q.n);
  actor('hero',p.mid-gap,p.feet,p.size*.92);cat(m.team,0,p.mid+gap,p.feet,p.size*.92);
  text(m.name,p.x,p.y+12,21,C.ink,'left',850);text('상대: '+t.name+' · '+t.description,p.x,p.y+38,13,C.sub,'left',550,p.w);
  text('지금 컨디션',p.x,p.y+72,14,C.sub,'left',650);text(odds>.75?'아주 좋아요':odds>.5?'해볼 만해요':odds>.28?'조금 불안해요':'많이 힘들어요',p.x+p.w,p.y+72,16,odds>.5?UP:LOW,'right',800);
  text('내 스킬',p.x,p.y+100,14,C.sub,'left',650);text(STORY_SKILLS[s.s.skill].name,p.x+p.w,p.y+100,16,C.ink,'right',800);
  button('storyPlay','직접 뛰기',p.x,p.y+128,p.w,54,()=>{dress();ui.play(m,s.matchBoost())},true);
  button('storyAuto','동료에게 맡기고 구경하기',p.x,p.y+190,p.w,44,()=>go(()=>s.autoMatch(),'start'));
  wrap('직접 뛰면 키운 능력치만큼 나와 동료들이 강해져요. 먼저 두 라운드를 이기면 승리!',p.x,p.y+258,p.w,13,C.sub,500)
 }
 function ending(){
  const e=STORY_ENDINGS.find(e=>e.id===s.step.id),p=hub(e.bg,340),wins=s.s.wins.filter(Boolean).length;if(!album.includes(e.id)){album.push(e.id);write(STORY_ALBUM,JSON.stringify(album))}
  const gap=Math.min(p.sw*.3,120);actor('tori',p.mid-gap,p.feet,p.size*.75);actor('gu',p.mid+gap,p.feet,p.size*.75);actor('hero',p.mid,p.feet,p.size);
  text('엔딩 · '+hero()+'의 이야기',p.x,p.y+10,13,C.sub,'left',650);text(e.name,p.x,p.y+38,24,C.ink,'left',850,p.w);const y=wrap(e.text,p.x,p.y+72,p.w,15,C.ink,500,1.6);
  text('경기 '+wins+'승 '+(5-wins)+'패 · 엔딩 도감 '+album.length+' / '+STORY_ENDINGS.length,p.x,y+8,13,C.sub,'left',650);
  button('storyEnd','다시 골목으로',p.x,Math.max(y+32,p.y+226),p.w,48,()=>{s.s=null;write(STORY_SAVE,null);open();ui.clearFocus();ui.beep('start')},true)
 }
 function draw(){
  if(page==='home'||!s.s)return home();
  if(page==='shop'&&s.step.t==='plan')return shop();
  ({plan,scene,report,event,match:versus,ending})[s.step.t]()
 }
 return {open,draw,finishMatch(win){go(()=>s.finishMatch(win),win?'catch':'switch');page='play'},
  advance(){if(page==='play'&&(s.step.t==='scene'||s.step.t==='report'))go(()=>s.next())},
  snapshot:()=>({page,step:s.s?{...s.step}:null,state:s.s?JSON.parse(JSON.stringify(s.s)):null,album:[...album]})}
}
