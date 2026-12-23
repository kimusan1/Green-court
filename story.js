'use strict';
/* GREEN COURT story mode, "골목냥 성장기": an original raising game about a stray cat.
   Pure rules and script only. ui.js draws it, and the whole state is one JSON object. */
const STORY_WEEKS=20,STORY_CHAPTER=4;
const STORY_STATS={power:'힘',speed:'발',hand:'손',grit:'근성'};
const STORY_LABELS={...STORY_STATS,energy:'체력',mood:'기분',coin:'멸치',fame:'인기',bond:'우정'};
const STORY_NAMES=['콩이','두부','호두','자두','밤톨','만두'];
const STORY_CAST={hero:{team:6,role:1},gu:{name:'구름 관장',team:6,role:7},tori:{name:'토리',team:6,role:0},raon:{name:'라온',team:1,role:0},boss:{name:'어묵 사장님',team:6,role:6}};
const STORY_ACTIONS=[
 {id:'wall',name:'벽 맞히기',stat:'power',energy:-18,mood:-4,bg:'gym',text:'담벼락에 공을 백 번 던졌다. 벽이 먼저 사과했다.'},
 {id:'run',name:'골목 달리기',stat:'speed',energy:-18,mood:-4,bg:'alley',text:'배달 자전거와 나란히 달렸다. 막판엔 앞질렀다.'},
 {id:'catch',name:'공 받기',stat:'hand',energy:-18,mood:-4,bg:'gym',text:'관장님이 던진 공을 받고 또 받았다. 발바닥이 얼얼하다.'},
 {id:'rain',name:'타이어 끌기',stat:'grit',energy:-20,mood:-5,bg:'roof',text:'타이어를 끌고 옥상을 돌았다. 비둘기들이 박수를 쳤다.'},
 {id:'fish',name:'어묵 가게 알바',stat:'power',small:true,energy:-16,mood:-5,coin:14,bg:'market',text:'반죽을 치대고 솥을 날랐다. 먹은 어묵은 비밀이다.'},
 {id:'post',name:'전단지 알바',stat:'speed',small:true,energy:-16,mood:-5,coin:14,bg:'alley',text:'온 동네 우편함을 돌았다. 개가 있는 집은 특히 빨리.'},
 {id:'nap',name:'햇볕 낮잠',energy:46,mood:8,bg:'roof',text:'따끈한 옥상에서 몸을 동그랗게 말았다. 완벽한 하루.'},
 {id:'play',name:'토리와 놀기',energy:-8,mood:20,bond:9,bg:'alley',text:'토리와 종이 상자를 두고 다퉜다. 결국 둘이 들어갔다.'},
 {id:'show',name:'시장 공연',energy:-14,mood:4,fame:8,coin:4,bg:'market',text:'꼬리로 공을 돌리자 장바구니들이 멈춰 섰다.'}
];
const STORY_ITEMS=[
 {id:'soup',name:'보양 어묵탕',cost:12,text:'체력 +40',fx:{energy:40}},
 {id:'yarn',name:'새 털실 뭉치',cost:10,text:'기분 +35',fx:{mood:35}},
 {id:'band',name:'모래 손목띠',cost:34,once:true,text:'힘 +9',fx:{power:9}},
 {id:'shoes',name:'구름 밑창 신발',cost:34,once:true,text:'발 +9',fx:{speed:9}},
 {id:'glove',name:'쫀득 장갑',cost:34,once:true,text:'손 +9',fx:{hand:9}}
];
const STORY_MATCHES=[
 {team:0,level:'story1',need:21,name:'골목 대항전',bg:'alley'},
 {team:3,level:'story2',need:31,name:'시장배 친선전',bg:'market'},
 {team:2,level:'story3',need:40,name:'그린 코트컵 예선',bg:'court'},
 {team:4,level:'story4',need:49,name:'그린 코트컵 준결승',bg:'court'},
 {team:1,level:'story5',need:57,name:'그린 코트컵 결승',bg:'night'}
];
const STORY_CHAPTERS=['담벼락을 부순 고양이','새하얀 운동복','비법 공책','옥상의 밤','마지막 네 주'];
const STORY_SCENES={
 prologue:{bg:'alley',lines:[
  ['','소나기가 막 그친 저녁. 어묵 가게 뒷골목.'],
  ['hero','오늘 저녁 메뉴는… 빗물 한 접시. 어제랑 똑같네.'],
  ['','그때 낡은 공 하나가 데굴데굴 굴러와 발끝에 멈췄다.'],
  ['hero','에잇, 저리 가!'],
  ['','쾅! 공은 담벼락에 고양이만 한 구멍을 냈다.'],
  ['gu','허허. 그 담벼락, 내 건데.'],
  ['hero','…도망가도 돼요?'],
  ['gu','그 팔 힘으로 도망은 아깝지. 솔방울 체육관에서 피구 한번 해 볼래?'],
  ['gu','사실 곧 문을 닫을 판이야. 20주 뒤 그린 코트컵에서 우승 못 하면 주차장이 된단다.'],
  ['hero','밥은 줘요?'],
  ['gu','어묵탕 무제한.'],
  ['hero','오늘부터 제 집이네요. 잘 부탁드려요!']]},
 pre1:{bg:'gym',lines:[['tori','야, 새로 온 애! 난 토리. 이 체육관 유일한 선수였어. 어제까지는.'],['gu','첫 시합이다. 상대는 옆 골목의 치즈 플레어. 불같은 녀석들이지.'],['hero','규칙은 알아요. 맞히고, 안 맞기!'],['tori','…그 정도면 다 안 거야. 근데 우리 둘뿐인데?'],['boss','둘은 무슨! 시장 식구들 다 데려왔다. 앞치마만 벗으면 선수야!']]},
 win1:{bg:'alley',lines:[['tori','이겼다! 우리 체육관 3년 만의 승리야!'],['boss','어이, 솔방울! 오늘 어묵은 내가 쏜다!'],['hero','이 맛에 피구 하는구나. 아, 어묵 말고요.']]},
 lose1:{bg:'alley',lines:[['hero','담벼락은 안 피하던데… 고양이는 피하네요.'],['gu','허허, 좋은 걸 배웠구나. 지는 법을 알면 이기는 법도 보인단다.'],['tori','내일 또 하자. 나도 오늘 엄청 못했어.']]},
 ch2:{bg:'market',lines:[['','며칠 뒤, 시장 한복판. 새하얀 운동복의 고양이가 길을 막아섰다.'],['raon','네가 담벼락을 부쉈다는 길고양이? 난 라온. 블루 프로스트의 주장이야.'],['raon','체육관 자리에 생길 주차장, 우리 구단 버스가 쓸 거래. 미리 고맙다고 하려고.'],['hero','버스 자리는 다른 데 알아봐. 거긴 내 밥그릇 자리거든.'],['raon','재밌네. 결승까지 올라오면 상대해 줄게.']]},
 pre2:{bg:'market',lines:[['boss','시장배 우승 상품은 멸치 한 상자! 상대는 삼색 클로버야.'],['tori','걔네 응원이 진짜 무서워. 지고 있어도 점점 세져.'],['hero','그럼 우리도 크게 떠들자. 그건 자신 있어.']]},
 win2:{bg:'market',lines:[['boss','멸치 상자 나가신다! 솔방울 만세!'],['','시장 사람들이 체육관 간판의 먼지를 닦아 주었다.'],['gu','간판이 이렇게 반짝인 게 얼마 만인지…']]},
 lose2:{bg:'market',lines:[['tori','졌는데 왜 다들 박수를 쳐?'],['boss','끝까지 안 도망갔잖아. 그거면 단골 자격 있지.'],['hero','다음엔 멸치로 받을게요, 박수.']]},
 ch3:{bg:'gym',lines:[['gu','이제 너만의 스킬을 익힐 때다. 내 젊을 적 공책을 보여 주마.'],['hero','관장님, 여기 어묵 국물 자국밖에 없는데요.'],['gu','…그 사이사이를 잘 읽어 보거라.']]},
 pre3:{bg:'court',lines:[['','드디어 그린 코트컵 예선. 관중석이 산처럼 높다.'],['tori','나 다리가 떨려. 너는?'],['hero','꼬리까지 떨려. 그러니까 더 빨라 보일 거야.'],['gu','상대는 턱시도 볼트. 스킬이 번개처럼 차오르니 서둘러라.']]},
 win3:{bg:'court',lines:[['','전광판에 처음으로 "솔방울 클럽"이 떴다.'],['raon','…진짜 올라왔네.'],['hero','버스 자리 알아봤어?']]},
 lose3:{bg:'court',lines:[['','아쉬운 패배. 그런데 상대 팀의 등록 서류가 비에 젖어 버렸다.'],['gu','대회 측에서 추가 진출권을 준다는구나. 서류를 비닐에 넣은 보람이 있어!'],['hero','근성 말고 비닐로 올라가다니…']]},
 ch4:{bg:'night',lines:[['','늦은 밤 옥상. 라온이 혼자 벽에 공을 던지고 있다.'],['raon','…왜 왔어. 구경났어?'],['hero','아니. 나도 잠이 안 와서. 같이 던질래?'],['raon','우리 팀은 지면 안 돼. 이기는 게 당연하대. 재밌었던 게 언젠지 모르겠어.'],['hero','그럼 지금 재밌게 하면 되지. 자, 받아!']]},
 pre4:{bg:'court',lines:[['gu','준결승 상대는 벵갈 스피릿. 쓰러질수록 강해지는 팀이다.'],['tori','우리랑 비슷하네. 우린 배고플수록 강해지잖아.'],['hero','그럼 오늘 아침은 굶을걸!'],['tori','세 그릇 먹었으면서.']]},
 win4:{bg:'court',lines:[['tori','결승이야! 우리가 결승이라고!'],['','체육관 앞에 응원 현수막이 걸렸다. 글자는 반쯤 틀렸다.'],['gu','솔방울이 이렇게 멀리 굴러올 줄이야.']]},
 lose4:{bg:'court',lines:[['','준결승 패배. 하지만 상대 주장이 다가와 손을 내밀었다.'],['','벵갈 스피릿은 부상 선수가 많아 결승 자리를 솔방울에 넘기기로 했다.'],['hero','이 마음까지 들고 올라갈게요. 꼭.']]},
 ch5:{bg:'gym',lines:[['gu','마지막 네 주다. 이기든 지든, 나는 이미 충분히 행복했단다.'],['hero','그런 말은 우승하고 하세요. 무서우니까.'],['tori','나 요즘 꿈에서도 공 던져. 이불이 다 찢어졌어.']]},
 pre5:{bg:'night',lines:[['','결승전 밤. 조명이 켜지고, 온 동네가 관중석에 앉았다.'],['raon','약속대로 상대해 줄게. 봐주지 않아.'],['hero','나도. 끝나면 어묵 먹으러 가자.'],['raon','…지는 쪽이 사는 거다.'],['gu','자, 골목에서 하던 대로. 던지고, 받고, 웃어라!']]},
 win5:{bg:'night',lines:[['','마지막 공이 코트에 떨어지고, 잠깐 아무 소리도 나지 않았다.'],['tori','…우리가 이긴 거야? 이긴 거지?!'],['raon','하하! 졌다. 이렇게 재밌게 진 건 처음이야.']]},
 lose5:{bg:'night',lines:[['','한 끗 차이의 패배. 그런데 관중석이 모두 일어섰다.'],['raon','네 마지막 공, 아직도 손이 저려. 어묵은 내가 살게.'],['hero','곱빼기로 부탁해.']]}
};
const STORY_EVENTS=[
 {id:'box',bg:'alley',who:'tori',text:'골목에 커다란 냉장고 상자가 버려져 있다. 토리의 눈이 반짝인다.',choices:[['비밀 기지를 만든다',{bond:8,mood:8,energy:-6},'기지 이름은 "솔방울 2호점"으로 정했다.'],['과녁으로 쓴다',{power:5,mood:-2},'구멍이 숭숭. 바람이 잘 통하는 과녁이 됐다.']]},
 {id:'rain',bg:'gym',who:'gu',text:'체육관 천장에서 물이 샌다. 관장님이 냄비를 들고 뛰어다닌다.',choices:[['지붕에 올라가 고친다',{grit:6,energy:-14},'망치질보다 미끄러지기를 더 많이 했다.'],['물방울 피하기 훈련',{speed:5,energy:-8},'한 방울도 안 맞을 때까지 뛰었다. 거의 성공했다.']]},
 {id:'kid',bg:'market',who:'',text:'꼬마 고양이가 다가와 공책을 내민다. "사인해 주세요!"',choices:[['정성껏 발도장을 찍는다',{fame:8,mood:8},'꼬마는 공책을 안고 깡충깡충 뛰어갔다.'],['피구를 가르쳐 준다',{hand:5,fame:4,energy:-8},'가르치다 보니 내 자세가 더 좋아졌다.']]},
 {id:'fishy',bg:'market',who:'boss',text:'"이 어묵 신메뉴 좀 먹어 봐. 매운맛 100배야."',choices:[['단숨에 삼킨다',{grit:7,energy:-10},'눈물이 났지만 울지는 않았다. 조금만 울었다.'],['정중히 사양한다',{mood:4},'사장님도 사실 아직 못 먹어 봤다고 한다.']]},
 {id:'coin',bg:'alley',who:'',text:'길에서 묵직한 멸치 주머니를 주웠다. 이름표에는 "어묵 가게".',choices:[['바로 돌려준다',{fame:6,bond:4,coin:6},'사장님이 사례로 멸치를 한 줌 쥐여 주었다.'],['한 마리만… 꺼낸다',{coin:10,mood:-10},'맛있는데 자꾸 뒤를 돌아보게 된다.']]},
 {id:'raonball',bg:'roof',who:'raon',text:'"던지는 폼이 엉망이네. 한 번만 보여 줄 테니까 잘 봐."',choices:[['얌전히 배운다',{power:6,hand:3,energy:-8},'분하지만 공이 정말 곧게 날아갔다.'],['바로 승부를 건다',{speed:5,grit:4,energy:-12},'열 번 던져 다섯 번 피했다. 무승부라고 우겼다.']]},
 {id:'cold',bg:'gym',who:'tori',text:'토리가 감기에 걸렸다. 훈련은 혼자 해야 할 것 같다.',choices:[['죽을 끓여 병문안',{bond:12,coin:-5},'죽은 탔지만 토리는 두 그릇을 먹었다.'],['토리 몫까지 훈련',{grit:6,power:3,energy:-14},'두 배로 뛰고 두 배로 뻗었다.']]},
 {id:'radio',bg:'market',who:'',text:'동네 라디오에서 인터뷰를 하자고 한다.',choices:[['체육관 자랑을 한다',{fame:10,energy:-4},'"솔방울"을 서른두 번 말했다.'],['응원가를 부른다',{fame:5,mood:12},'음은 틀렸지만 마이크는 뜨거웠다.']]},
 {id:'moon',bg:'night',who:'gu',text:'"나도 젊을 땐 결승 코트에 섰단다. 마지막 공을 놓쳤지."',choices:[['그 공, 제가 잡을게요',{hand:7,bond:4},'관장님은 한참 말없이 달을 보았다.'],['그날 이야기를 더 듣는다',{mood:10,grit:4},'이야기는 새벽까지 이어졌다. 공은 점점 커졌다.']]},
 {id:'pigeon',bg:'roof',who:'',text:'옥상 비둘기들이 자리를 두고 피구 대결을 신청했다.',choices:[['정정당당하게 겨룬다',{hand:5,speed:3,energy:-10},'상대는 날 수 있었다. 억울하지만 좋은 훈련이었다.'],['빵 부스러기로 화해한다',{mood:8,coin:-3},'이제 옥상에 전용 응원단이 생겼다.']]},
 {id:'sofa',bg:'gym',who:'gu',text:'누군가 체육관에 푹신한 소파를 기증했다.',choices:[['온종일 뒹군다',{energy:26,mood:8},'소파에 고양이 모양 자국이 남았다.'],['장애물로 쓴다',{speed:6,energy:-8},'소파를 넘고, 돌고, 결국 그 위에서 잤다.']]},
 {id:'poster',bg:'alley',who:'tori',text:'"우리 응원 포스터 만들자! 모델은 당연히 너!"',choices:[['멋진 자세를 잡는다',{fame:9,mood:4},'열두 번째 사진에서야 눈을 떴다.'],['둘이 함께 찍는다',{bond:10,fame:3},'초점은 토리 꼬리에 맞았다. 그래도 마음에 든다.']]}
];
const STORY_SKILL={id:'skill',bg:'gym',who:'gu',text:'공책에는 세 가지 비법이 적혀 있다. 하나만 익힐 수 있다.',choices:[
 ['소나기 파도',{skill:'wave'},'소나기 오던 그날처럼, 물결이 코트를 휩쓴다!'],
 ['담벼락 부수기',{skill:'palm'},'커다란 발바닥이 공과 함께 날아간다!'],
 ['배달 자전거 슛',{skill:'accel'},'날아갈수록 빨라진다. 개 있는 집 앞에서처럼!']]};
const STORY_SKILLS={power:{name:'꾹꾹이 슛',desc:'힘을 꾹꾹 눌러 담은 슛'},wave:{name:'소나기 파도',desc:'상대를 밀어내는 넓은 파도'},palm:{name:'담벼락 부수기',desc:'아주 넓은 발바닥 슛'},accel:{name:'배달 자전거 슛',desc:'날아갈수록 빨라지는 슛'}};
const STORY_ENDINGS=[
 {id:'legend',name:'그린 코트의 전설',bg:'night',hint:'인기를 모아 우승하기',text:'체육관 앞에는 공을 던지는 동상이 섰다. 비둘기들이 가장 좋아하는 자리다. 이제 온 나라의 길고양이가 담벼락 앞에서 연습한다.'},
 {id:'champion',name:'골목의 챔피언',bg:'gym',hint:'결승에서 이기기',text:'우승컵에는 매일 어묵탕이 담긴다. 주차장 계획은 사라졌고, 솔방울 체육관에는 오늘도 공 튀는 소리가 가득하다.'},
 {id:'friends',name:'함께라서 솔방울',bg:'roof',hint:'져도 토리와 단짝 되기',text:'우승은 못 했지만 동네가 힘을 모아 체육관을 샀다. 문 앞에는 새 간판이 걸렸다. "솔방울 체육관, 주인은 우리 모두."'},
 {id:'shop',name:'어묵 가게 2호점',bg:'market',hint:'져도 멸치를 많이 모으기',text:'모은 멸치로 가게를 열었다. 옆자리는 새 솔방울 체육관이다. 피구에서 이기면 어묵이 공짜라 줄이 끝이 없다.'},
 {id:'star',name:'시장의 스타',bg:'market',hint:'져도 인기를 높이기',text:'공 돌리기 공연은 시장의 명물이 됐다. 공연 수익으로 체육관은 작은 극장 겸 피구장으로 다시 문을 열었다.'},
 {id:'coach',name:'꼬마 관장',bg:'gym',hint:'져도 한 가지 재주 파기',text:'구름 관장님이 호루라기를 물려주었다. 골목 빈터에서 새 체육관이 시작된다. 첫 수업은 담벼락 안 부수기.'},
 {id:'nap',name:'햇볕의 달인',bg:'roof',hint:'느긋하게 살아 보기',text:'피구는 취미로 남았다. 매일 가장 따뜻한 자리를 찾아내는 재주로 동네의 존경을 받는다. 어쩌면 이게 진짜 우승이다.'}
];
// Saved steps must point at something that still exists, or the screen would have nothing to draw.
const storyStepOk=q=>q?.t==='scene'?!!STORY_SCENES[q.id]?.lines[q.line]:q?.t==='event'?q.id==='skill'||STORY_EVENTS.some(e=>e.id===q.id):q?.t==='match'?!!STORY_MATCHES[q.n]:q?.t==='ending'?STORY_ENDINGS.some(e=>e.id===q.id):q?.t==='report'&&!!q.delta&&!!q.title;
const storyLimit=(v,a=0,b=100)=>Math.min(b,Math.max(a,v));
class StoryGame{
 constructor(random=Math.random){this.random=random;this.s=null}
 start(name){
  this.s={v:1,name,week:0,slot:0,power:16,speed:16,hand:16,grit:16,energy:85,mood:70,coin:10,fame:0,bond:10,skill:'power',items:[],seen:[],wins:[],queue:[{t:'scene',id:'prologue',line:0}]};return this.s
 }
 load(json){try{const s=JSON.parse(json);if(s?.v!==1||!STORY_NAMES.includes(s.name)||!Array.isArray(s.queue)||!Array.isArray(s.wins)||![...Object.keys(STORY_LABELS),'week','slot'].every(k=>Number.isFinite(s[k]))||!STORY_SKILLS[s.skill]||!s.queue.every(storyStepOk))return false;this.s=s;return true}catch{return false}}
 get step(){return this.s.queue[0]||{t:'plan'}}
 get chapter(){return Math.min(4,this.s.wins.length)}
 get weeksLeft(){return STORY_CHAPTER-this.s.week%STORY_CHAPTER}
 apply(fx){
  const delta={};for(const [k,v] of Object.entries(fx)){if(k==='skill'){this.s.skill=v;continue}const before=this.s[k];this.s[k]=storyLimit(before+v,0,k==='coin'?999:100);if(this.s[k]!==before)delta[k]=this.s[k]-before}
  return delta
 }
 /* One activity: two per week, a training match every fourth week, and random events in between. */
 act(id){
  const a=STORY_ACTIONS.find(a=>a.id===id),s=this.s;if(!a||this.step.t!=='plan')return null;
  let report;
  if(a.energy<0&&s.energy+a.energy<0||a.stat&&s.energy<25&&this.random()<.4){
   report={t:'report',bg:'gym',title:'무리했다!',text:'눈앞이 빙글빙글. 정신을 차려 보니 관장님이 이불을 덮어 주고 있었다.',delta:this.apply({energy:32,mood:-14})}
  }else{
   const fx={energy:a.energy,mood:a.mood},great=this.random()<.07+s.mood/450;
   for(const k of ['coin','fame','bond'])if(a[k])fx[k]=a[k];
   if(a.stat)fx[a.stat]=Math.max(1,Math.round((a.small?2:6)*(.65+.5*s.mood/100)*(1-.45*s[a.stat]/100)*(great?1.6:1)));
   else if(great)fx.mood+=8;
   report={t:'report',bg:a.bg,title:great?a.name+' 대성공!':a.name,great,text:a.text,delta:this.apply(fx)}
  }
  s.queue.push(report);
  if(++s.slot>1){s.slot=0;s.week++;this.apply({energy:6});
   if(s.week%STORY_CHAPTER===0){const n=s.week/STORY_CHAPTER;s.queue.push({t:'scene',id:'pre'+n,line:0},{t:'match',n:n-1})}
   else if(this.random()<.62){const left=STORY_EVENTS.filter(e=>!s.seen.includes(e.id)&&(e.id!=='raonball'||s.week>8));if(left.length){const e=left[Math.floor(this.random()*left.length)];s.seen.push(e.id);s.queue.push({t:'event',id:e.id})}}
  }
  return report
 }
 next(){
  const q=this.step;if(q.t==='scene'&&q.line<STORY_SCENES[q.id].lines.length-1){q.line++;return}
  if(q.t==='scene'||q.t==='report')this.s.queue.shift()
 }
 skipScene(){if(this.step.t==='scene')this.s.queue.shift()}
 get event(){return this.step.id==='skill'?STORY_SKILL:STORY_EVENTS.find(e=>e.id===this.step.id)}
 pick(i){
  if(this.step.t!=='event')return;const e=this.event,choice=e.choices[i];if(!choice)return;
  this.s.queue[0]={t:'report',bg:e.bg,title:choice[0],text:choice[2],delta:this.apply(choice[1])}
 }
 canBuy(item){return this.s.coin>=item.cost&&!(item.once&&this.s.items.includes(item.id))}
 buy(id){const item=STORY_ITEMS.find(i=>i.id===id);if(!item||!this.canBuy(item))return false;this.apply({coin:-item.cost,...item.fx});if(item.once)this.s.items.push(id);return true}
 /* How ready the cat is, on the same scale as each match's "need". */
 get rating(){const s=this.s;return (s.power+s.speed+s.hand+s.grit)/4+s.bond*.08+(s.mood-50)*.05+(s.energy-50)*.04}
 chance(n){return storyLimit(.5+(this.rating-STORY_MATCHES[n].need)/36,.08,.94)}
 /* Strength handed to the real dodgeball match, each 0 to 1. */
 matchBoost(){const s=this.s,q=v=>v/100;return {hero:STORY_CAST.hero.role,power:q(s.power),speed:q(s.speed),hand:q(s.hand),grit:q(s.grit),team:q(s.bond)}}
 autoMatch(){const n=this.step.n,win=this.random()<this.chance(n);this.finishMatch(win);return win}
 finishMatch(win){
  if(this.step.t!=='match')return;const s=this.s,n=this.step.n;s.wins.push(!!win);s.queue.shift();
  const delta=this.apply(win?{fame:9,coin:16+n*4,mood:14,energy:-12,bond:4}:{fame:3,coin:6,mood:-6,energy:-12,grit:4,bond:4});
  s.queue.push({t:'report',bg:STORY_MATCHES[n].bg,title:STORY_MATCHES[n].name+(win?' 승리!':' 패배'),great:win,text:win?'솔방울 클럽의 이름이 한 골목 더 멀리 퍼졌다.':'졌지만 다음에 뭘 연습할지는 확실히 알았다.',delta},{t:'scene',id:(win?'win':'lose')+(n+1),line:0});
  if(n<4){s.queue.push({t:'scene',id:'ch'+(n+2),line:0});if(n===1)s.queue.push({t:'event',id:'skill'})}
  else s.queue.push({t:'ending',id:this.ending()})
 }
 ending(){
  const s=this.s,wins=s.wins.filter(Boolean).length;
  if(s.wins[4])return wins>=4&&s.fame>=65?'legend':'champion';
  return s.bond>=70?'friends':s.fame>=65?'star':s.coin>=130?'shop':Math.max(...Object.keys(STORY_STATS).map(k=>s[k]))>=60?'coach':'nap'
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={StoryGame,STORY_WEEKS,STORY_STATS,STORY_LABELS,STORY_NAMES,STORY_CAST,STORY_ACTIONS,STORY_ITEMS,STORY_MATCHES,STORY_CHAPTERS,STORY_SCENES,STORY_EVENTS,STORY_SKILL,STORY_SKILLS,STORY_ENDINGS};
