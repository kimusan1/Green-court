'use strict';
/* GREEN COURT story mode, "골목냥 성장기": an original comedy about raising a stray cat.
   Pure rules and script only. ui.js draws it, and the whole state is one JSON object. {name} is the hero. */
const STORY_WEEKS=20,STORY_CHAPTER=4;
const STORY_STATS={power:'힘',speed:'발',hand:'손',grit:'근성'};
const STORY_DATES={dal:'달래',kka:'까망',rao:'라온'};
const STORY_LABELS={...STORY_STATS,energy:'체력',mood:'기분',coin:'멸치',fame:'인기',bond:'우정',dal:'달래♥',kka:'까망♥',rao:'라온♥'};
const STORY_NAMES=['콩이','두부','호두','자두','밤톨','만두','김치전','대빵이','뽀시래기','참치왕','식빵','월급날'];
const STORY_NAME_MAX=8;
const STORY_CAST={hero:{team:6,role:1},gu:{name:'구름 관장',team:6,role:7},tori:{name:'토리',team:6,role:0},boss:{name:'어묵 사장님',team:6,role:6},raon:{name:'라온',team:1,role:0},
 dal:{name:'달래',team:6,role:8},kka:{name:'까망',team:6,role:9},fan:{name:'팬클럽 회장',team:6,role:10},alien:{name:'외계냥',team:6,role:11}};
const STORY_ACTIONS=[
 {id:'wall',name:'벽 맞히기',stat:'power',energy:-18,mood:-4,bg:'gym',texts:['담벼락에 공을 백 번 던졌다. 벽이 먼저 사과했다.','공이 튕겨 와 내 얼굴을 맞혔다. 오늘의 명중률 100%.','벽과 1대 1. 벽이 한 번도 안 움직였다. 지독한 녀석.']},
 {id:'run',name:'골목 달리기',stat:'speed',energy:-18,mood:-4,bg:'alley',texts:['배달 자전거를 앞질렀다. 자전거는 주차 중이었다.','개한테 쫓겨 최고 기록을 세웠다. 다시는 세우고 싶지 않다.','너무 빨라서 그림자가 숨을 헐떡였다.']},
 {id:'catch',name:'공 받기',stat:'hand',energy:-18,mood:-4,bg:'gym',texts:['열 개 중 아홉 개를 얼굴로 받았다. 얼굴 실력이 늘었다.','관장님이 공 대신 귤을 던졌다. 이건 다 받았다.','눈 감고 받기 성공! 눈 뜨니 안 됐다.']},
 {id:'rain',name:'타이어 끌기',stat:'grit',energy:-20,mood:-5,bg:'roof',texts:['타이어를 끌었다. 사실 후반엔 타이어가 나를 끌었다.','비둘기들이 타이어 위에 탔다. 요금은 안 냈다.','포기하고 싶을 때마다 어묵을 생각했다. 어묵 서른 개쯤 생각했다.']},
 {id:'fish',name:'어묵 가게 알바',stat:'power',small:true,energy:-16,mood:-5,coin:14,bg:'market',texts:['열 개 팔고 네 개 먹었다. 사장님은 세 개로 알고 있다.','"어서 오세요" 대신 "냥"이 나왔다. 매출이 올랐다.','반죽인 줄 알고 내 꼬리를 치댔다.']},
 {id:'post',name:'전단지 알바',stat:'speed',small:true,energy:-16,mood:-5,coin:14,bg:'alley',texts:['전단지 백 장을 돌렸다. 구십 장은 같은 집이었다.','우편함이 따뜻해서 두 시간 들어가 있었다.','전단지로 종이배를 접었더니 더 잘 나갔다.']},
 {id:'nap',name:'햇볕 낮잠',energy:46,mood:8,bg:'roof',texts:['5분만 자려고 했는데 계절이 바뀔 뻔했다.','자는 폼이 완벽해서 지나가던 화가가 그렸다.','꿈에서도 낮잠을 잤다. 두 배로 개운하다.']},
 {id:'show',name:'시장 공연',energy:-14,mood:4,fame:8,coin:4,bg:'market',texts:['꼬리로 공을 돌렸다. 실수로 호박도 돌렸다. 호박이 더 인기였다.','마술로 어묵을 사라지게 했다. 배가 부르다.','춤을 췄더니 다들 119를 부르려 했다.']},
 {id:'dal',out:true,date:true,name:'달래와 데이트',energy:-10,mood:12,coin:-3,dal:9,bg:'flower',texts:['달래가 꽃말을 알려 줬다. 내가 먹은 꽃의 꽃말은 "먹지 마시오"였다.','꽃집 고양이와 나란히 앉아 있었더니 누가 우리를 화분째 사 가려 했다.','달래가 웃었다. 옆의 선인장도 웃은 것 같다. 무섭다.']},
 {id:'kka',out:true,date:true,name:'까망과 데이트',energy:-10,mood:12,coin:-3,kka:9,bg:'night',texts:['까망이 신곡을 들려줬다. 제목은 "배고파". 가사도 "배고파".','같이 밤 산책을 했다. 까망이 너무 까매서 세 번 잃어버렸다.','기타 줄로 빨래를 널었다. 이것도 록이라고 한다.']},
 {id:'rao',out:true,date:true,name:'라온과 데이트',energy:-10,mood:12,coin:-3,rao:9,bg:'court',texts:['"이건 데이트가 아니라 전력 분석이야." 꽃다발을 들고 할 말은 아니다.','라온이 도시락을 싸 왔다. 전부 숯이었다. 바삭하다고 우겼다.','둘이 눈싸움을 했다. 라온이 졌다. 얼굴이 빨갰다.']},
 {id:'fans',out:true,name:'팬들 만나기',energy:-12,mood:7,fame:9,bg:'market',texts:['팬이 열 명이나 왔다! 다섯은 줄을 잘못 섰다고 한다.','발도장 사인을 백 장 했다. 인주값이 더 나왔다.','팬이 내 얼굴 쿠키를 줬다. 나를 먹었다. 맛있었다.']},
 {id:'play',out:true,name:'토리와 놀기',energy:-8,mood:12,bond:10,bg:'alley',texts:['종이 상자를 두고 싸우다 둘 다 상자에 끼었다. 119가 왔다.','토리와 낚시를 갔다. 토리가 낚였다.','누가 더 바보 같은 표정을 짓나 내기했다. 무승부. 둘 다 재능이 있다.']},
 {id:'pals',out:true,name:'동네 친구들',energy:-9,mood:18,bond:6,bg:'alley',texts:['솔이, 두루, 깨비와 숨바꼭질을 했다. 두루는 아직도 못 찾았다.','다 같이 치킨을 시켰다. 다리가 두 개뿐이라 우정이 흔들렸다.','방울이네 문방구에서 뽑기를 했다. 뽑기 기계가 나왔다.']},
 {id:'walk',out:true,name:'골목 탐험',energy:-12,mood:4,sure:true,bg:'alley',texts:['모르는 골목으로 들어갔다. 왠지 음악이 으스스해졌다.','지도를 거꾸로 들고 두 시간을 걸었다. 도착한 곳은 집 뒤였다.','수상한 뚜껑을 열었다. 다른 고양이가 "노크 좀" 하고 닫았다.']},
 {id:'gu',out:true,name:'관장님과 차 한잔',stat:'grit',small:true,energy:10,mood:5,bond:3,bg:'gym',texts:['"내가 왕년에"가 열여덟 번 나왔다. 왕년은 참 길다.','관장님의 차는 사실 어묵 국물이었다. 두 잔 마셨다.','명상을 배웠다. 관장님은 명상 중에 코를 곤다.']},
 {id:'sns',out:true,name:'냥스타그램',energy:-6,mood:3,fame:7,bg:'gym',texts:['셀카를 올렸다. 토리의 엉덩이가 더 많은 좋아요를 받았다.','훈련 영상을 올렸다. 넘어지는 부분만 백만 번 재생됐다.','라이브 방송을 켰다. 시청자 1명. 관장님이었다.']}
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
const STORY_CHAPTERS=['담벼락을 부순 고양이','버스 자리 전쟁','국물 자국 공책','옥상의 비밀 훈련','이불이 남아나지 않는 4주'];
const STORY_SCENES={
 prologue:{bg:'alley',lines:[
  ['','소나기가 그친 저녁. 어묵 가게 뒷골목.'],
  ['hero','오늘의 저녁은 빗물 정식. 전식은 빗물, 본식은 빗물, 후식은… 오, 나뭇잎.'],
  ['','그때 낡은 공 하나가 데굴데굴 굴러와 나뭇잎을 깔아뭉갰다.'],
  ['hero','내 후식!!!'],
  ['','분노의 발차기. 쾅! 담벼락에 고양이 모양 구멍이 났다. 심지어 귀까지 정교하다.'],
  ['gu','허허. 그 담벼락, 어제 칠했는데.'],
  ['hero','…처음부터 있던 구멍인데요?'],
  ['gu','구멍에서 네 털이 나왔다만.'],
  ['hero','유행하는 털이에요.'],
  ['gu','담벼락값 멸치 삼천 마리. 아니면 솔방울 체육관에서 피구 선수가 되거라.'],
  ['hero','선수 하면 밥 줘요?'],
  ['gu','어묵탕 무제한.'],
  ['hero','관장님. 아니, 아버지.'],
  ['gu','참고로 20주 뒤 그린 코트컵에서 우승 못 하면 여긴 주차장이 된다.'],
  ['hero','그걸 왜 지금 말해요!?'],
  ['gu','계약서 뒷면에 작게 써 있단다. 자, 방금 네가 밟은 게 도장이다.']]},
 pre1:{bg:'gym',lines:[
  ['tori','안녕! 난 토리. 이 체육관의 에이스이자 주장이자 꼴찌야.'],['hero','선수가 몇 명인데?'],['tori','나 혼자.'],
  ['gu','오늘 상대는 치즈 플레어. 다섯 명이 필요한데 지금 둘뿐이구나.'],
  ['boss','걱정 마! 시장 식구들 데려왔다! 피구는 처음이지만 어묵은 30년이야!'],['hero','…어묵이 도움이 돼요?'],['boss','던지는 손목이 똑같아.']]},
 win1:{bg:'alley',lines:[['tori','이겼다!! 체육관 3년 만의 승리야!'],['hero','3년 전엔 누구한테 이겼는데?'],['tori','상대가 버스를 놓쳤어.'],['boss','오늘 어묵은 내가 쏜다! 단, 세 개까지!'],['hero','사장님, 제 위장은 그런 규칙 몰라요.']]},
 lose1:{bg:'alley',lines:[['hero','담벼락은 안 피했는데… 고양이는 피하네요.'],['gu','허허, 중요한 걸 깨달았구나.'],['tori','난 공을 피하다가 우리 편을 맞혔어.'],['hero','그게 너였어!?'],['gu','괜찮다. 진 날엔 어묵이 두 배로 맛있는 법이지. 내가 매일 먹어 봐서 안다.']]},
 ch2:{bg:'market',lines:[
  ['','며칠 뒤 시장. 새하얀 운동복의 고양이가 바람과 함께 나타났다. 바람은 선풍기였다.'],
  ['raon','난 라온. 블루 프로스트의 주장이지. 네가 담벼락을 부순 길고양이?'],['hero','아뇨, 유행하는 털인데요.'],
  ['raon','체육관 자리에 생길 주차장, 우리 구단 버스가 쓸 거야. 미리 고맙다고 하러 왔어.'],['hero','그 버스, 거기 못 세워. 내 밥그릇 자리거든.'],
  ['raon','…밥그릇이 버스만 해?'],['hero','꿈이 큰 편이야.'],['raon','하. 재밌는 녀석. 결승에서 보자!'],['','라온은 멋지게 돌아서다 선풍기 전선에 걸려 넘어졌다.']]},
 pre2:{bg:'market',lines:[
  ['boss','시장배 상품은 멸치 한 상자! 상대는 삼색 클로버야.'],['tori','걔네는 응원이 무서워. 지고 있어도 계속 세져.'],
  ['hero','우리도 응원하자. 토리, 뭐 준비했어?'],['tori','"이겨라 이겨라 안 이기면 밥 없다."'],['hero','…갑자기 온몸에 힘이 솟는다.']]},
 win2:{bg:'market',lines:[['boss','멸치 상자 나가신다! 솔방울 만세!'],['tori','상자가 비었는데?'],['hero','(우물우물) 도둑이 들었나 봐.'],['gu','네 볼이 두 배가 됐구나.'],['','그날 밤 도둑은 배탈이 났다.']]},
 lose2:{bg:'market',lines:[['tori','졌는데 왜 다들 박수를 쳐?'],['boss','네가 넘어지면서 상대 응원단장을 덮쳤잖아. 올해의 명장면이래.'],['hero','박수는 멸치로 바꿔 주시면 안 될까요?'],['','정말로 멸치가 날아왔다. 꽤 아팠다.']]},
 ch3:{bg:'gym',lines:[
  ['gu','이제 비법 공책을 펼칠 때다. 내 평생이 담겨 있지.'],['hero','관장님. 어묵 국물 자국밖에 없는데요.'],['gu','그 자국의 모양을 잘 보거라.'],
  ['hero','…오, 이건 파도 같네. 이건 발바닥, 이건 자전거?'],['gu','허허, 난 그냥 흘린 건데.'],['hero','네?'],['gu','흠흠! 역시 비법을 읽어 냈구나!']]},
 pre3:{bg:'court',lines:[['','그린 코트컵 예선. 관중석이 산처럼 높다.'],['tori','나 다리가 떨려.'],['hero','난 꼬리까지 떨려. 그래서 더 빨라 보일걸.'],['boss','난 어묵 국물이 떨려.'],['gu','사장님, 솥은 왜 들고 오셨소.'],['boss','하프타임 있잖아.'],['tori','피구엔 하프타임 없어요.']]},
 win3:{bg:'court',lines:[['','전광판에 "솔방을 클럽"이 떴다. 오타지만 감동이다.'],['raon','…진짜 올라왔네.'],['hero','버스 자리 알아봤어?'],['raon','안 그래도 오늘 견인됐어.']]},
 lose3:{bg:'court',lines:[['','아쉬운 패배. 그런데 상대 팀 서류가 비에 젖어 버렸다.'],['gu','추가 진출이다! 우리 서류는 비닐에 넣었거든!'],['hero','근성도 실력도 아니고 비닐로 올라가다니.'],['tori','비닐도 실력이야.'],['','그날부터 토리는 비닐을 입고 다닌다.']]},
 ch4:{bg:'night',lines:[
  ['','늦은 밤 옥상. 라온이 혼자 벽에 공을 던지고 있다.'],['raon','…왜 왔어. 구경났어?'],['hero','아니. 여기 우리 집 옥상이야.'],['raon','…'],['hero','…'],
  ['raon','우리 팀은 지면 안 돼. 이기는 게 당연하대. 재밌었던 게 언젠지 모르겠어.'],['hero','그럼 지금 재밌게 하면 되지. 자, 받아!'],['raon','이거 공이 아니라 비둘기잖아!!'],['','비둘기도 놀라고, 라온도 웃었다. 비둘기는 안 웃었다.']]},
 pre4:{bg:'court',lines:[['gu','준결승 상대는 벵갈 스피릿. 쓰러질수록 강해지는 팀이다.'],['tori','우린 배고플수록 강해지잖아.'],['hero','그래서 오늘 아침 굶었어.'],['tori','세 그릇 먹었잖아.'],['hero','네 그릇째를 굶었어.']]},
 win4:{bg:'court',lines:[['tori','결승이야! 우리가 결승이라고!'],['','체육관 앞에 현수막이 걸렸다. "축 솔방울 결슬 진출".'],['hero','오타가 우리 전통인가 봐.'],['gu','허허, 글자 하나쯤 틀려도 봄은… 아니, 결슬은 온단다.']]},
 lose4:{bg:'court',lines:[['','준결승 패배. 그런데 벵갈 스피릿 주장이 다가왔다.'],['','"우리 다 어제 먹은 새우 때문에 배탈이 났어. 결승은 너희가 가."'],['hero','이 마음까지 들고 올라갈게요. 새우는 두고 갈게요.'],['tori','이제 우리, 비닐과 새우로 결승 가는 팀이야.']]},
 ch5:{bg:'gym',lines:[['gu','마지막 네 주다. 이기든 지든 나는 이미 충분히 행복했단다.'],['hero','그런 대사 하지 마세요. 영화에선 꼭 그러고 사라진다고요!'],['gu','사라지긴. 화장실 다녀오마.'],['tori','나 요즘 꿈에서도 공 던져. 이불이 다 찢어졌어.'],['hero','그거 내 이불이야.']]},
 pre5:{bg:'night',lines:[
  ['','결승전 밤. 온 동네가 관중석에 앉았다. 시장엔 어묵 솥만 남았다.'],['raon','약속대로 상대해 줄게. 봐주지 않아.'],['hero','나도. 끝나면 어묵 먹으러 가자.'],
  ['raon','…지는 쪽이 사는 거다.'],['hero','잠깐, 나 많이 먹는데.'],['raon','알아. 그래서 꼭 이길 거야. 파산하기 싫거든.'],['gu','자, 골목에서 하던 대로. 던지고, 받고, 사고 쳐라!']]},
 win5:{bg:'night',lines:[['','마지막 공이 코트에 떨어지고, 잠깐 아무 소리도 나지 않았다.'],['tori','…우리가 이긴 거야? 심판이 버스 놓친 거 아니지?'],['gu','이겼다. 이번엔 진짜로 이겼어!'],['raon','하하! 졌다. 이렇게 재밌게 진 건 처음이야. 어묵 몇 개 먹을 거야?'],['hero','일단 백 개부터.'],['raon','일단!?']]},
 lose5:{bg:'night',lines:[['','한 끗 차이의 패배. 그런데 관중석이 모두 일어섰다.'],['raon','네 마지막 공, 아직도 손이 저려. 어묵은 내가 살게.'],['hero','정말? 백 개 먹어도 돼?'],['raon','…다시 경기할래?'],['','웃음소리가 관중석 끝까지 번졌다.']]},
 dal1:{bg:'flower',lines:[['','꽃집 "달래네". 문을 열자 꽃향기와 함께 가위 소리가 들렸다. 싹둑.'],['dal','어서 와! 아, 담벼락 부순 그 고양이구나?'],['hero','소문이 거기까지 났어요?'],['dal','구멍으로 우리 가게가 보여. 덕분에 햇빛이 잘 들어와서 장사가 잘돼.'],['hero','그럼 제가 은인이네요?'],['dal','응. 그래서 특별히 선인장이랑 인사하게 해 줄게. 이름은 "따끔이"야.']]},
 dal2:{bg:'flower',lines:[['dal','오늘은 꽃다발 만들기! 마음을 담으면 돼.'],['','열심히 만들었다. 꽃 세 송이, 멸치 다섯 마리, 어묵 한 꼬치.'],['dal','…냄새가 아주 독창적이네.'],['hero','마음을 담으라면서요. 제 마음은 대부분 음식이에요.']]},
 dal3:{bg:'roof',lines:[['','옥상 화분에 함께 물을 줬다. 노을이 분홍색이다.'],['dal','있잖아, 나 사실 어릴 때 꿈이 피구 선수였어.'],['hero','정말요? 왜 그만뒀어요?'],['dal','공을 던지면 상대가 병원에 가서.'],['hero','…꽃집 하셔서 다행이에요. 정말로요.']]},
 dal4:{bg:'flower',lines:[['','가게 앞에 진상 손님이 나타났다. 커다란 개다.'],['','"이 꽃 시들었잖아! 물어내!"'],['dal','손님, 그건 드라이플라워예요.'],['','개가 으르렁거리자 달래가 웃었다. 싹둑. 가위 소리에 개가 90도로 인사하고 갔다.'],['hero','(이 고양이에게 절대 잘못하지 말자.)']]},
 kka1:{bg:'night',lines:[['','옥상에서 기타 소리가 들린다. 정확히는 기타를 괴롭히는 소리다.'],['kka','왔냐. 난 까망. 이 동네 밤을 책임지는 록스타지.'],['hero','팬이 많아?'],['kka','방금 너로 한 명 됐어.'],['hero','난 시끄러워서 올라온 건데.'],['kka','첫 팬은 원래 그렇게 시작해.']]},
 kka2:{bg:'alley',lines:[['kka','오늘은 길거리 공연이다. 넌 탬버린.'],['hero','나 박자 못 맞추는데.'],['kka','괜찮아. 나도 코드 세 개밖에 몰라.'],['','둘이 연주하자 온 동네 창문이 열렸다. 그리고 닫혔다.'],['kka','봤냐? 창문도 박자를 타네.']]},
 kka3:{bg:'night',lines:[['kka','사실 난 어두운 데가 좋아. 까매서 아무도 날 못 보거든.'],['hero','난 보이는데.'],['kka','…어떻게?'],['hero','눈이 두 개 떠 있잖아. 좀 무서워.'],['kka','야, 방금 감동할 뻔했는데.']]},
 kka4:{bg:'market',lines:[['','시장 노래자랑 날. 까망이 무대 뒤에서 굳어 있다.'],['kka','못 하겠어. 관객이 셋이나 돼.'],['hero','전부 우리 팀이야.'],['kka','그래서 더 무서워! 평가가 냉정하잖아!'],['tori','(관중석에서) 어제 것보다만 잘해라!'],['kka','봤지!?']]},
 rao1:{bg:'court',lines:[['raon','착각하지 마. 이건 적의 전력을 분석하는 자리야.'],['hero','그래서 놀이공원 표를 두 장 산 거야?'],['raon','…회전목마에는 원심력 훈련 효과가 있어.'],['','라온은 회전목마를 일곱 번 탔다. 제일 앞의 분홍 말만 탔다.']]},
 rao2:{bg:'market',lines:[['raon','시장은 처음이야. 어묵은 포크로 먹는 건가?'],['hero','꼬치째로 먹는 거야.'],['','라온이 꼬치째로 먹었다. 정말로 꼬치까지.'],['raon','바삭하네.'],['boss','저 녀석, 물건이다.']]},
 rao3:{bg:'roof',lines:[['raon','우리 집엔 트로피가 서른 개 있어.'],['hero','와, 뭐에 써?'],['raon','…쓰다니?'],['hero','우리 집은 하나 있으면 국그릇으로 쓸 텐데.'],['','다음 날 라온이 트로피에 시리얼을 먹는 사진이 왔다. "생각보다 좋다"라고 적혀 있었다.']]},
 rao4:{bg:'night',lines:[['raon','이상해. 요즘 공을 던질 때 자꾸 네 얼굴이 떠올라.'],['hero','…맞히고 싶어서?'],['raon','그런 줄 알았는데, 자꾸 빗나가.'],['','둘 다 달만 쳐다봤다. 달이 부담스러워서 구름 뒤로 숨었다.']]}
};
/* Choice: [label, effects, result, optional twist {p, fx, text} that replaces the result with chance p].
   "at" is the outing that can trigger it (none: any week), "when" a condition, "chain" makes a sequel come up first. */
const STORY_EVENTS=[
 {id:'box',bg:'alley',who:'tori',text:'"냉장고 상자다! 이건 성이야, 우주선이야, 아니 별장이야!"',choices:[['비밀 기지를 만든다',{bond:8,mood:8,energy:-6},'이름은 "솔방울 2호점". 비가 오자 솔방울 2호죽이 됐다.'],['과녁으로 쓴다',{power:5,mood:-2},'구멍이 숭숭. 안에 토리가 있었다. 미안하다, 토리.']]},
 {id:'rain',bg:'gym',who:'gu',text:'"천장이 새는구나! 냄비! 냄비를 더 가져와라!"',choices:[['지붕을 고친다',{grit:6,energy:-14},'구멍 하나를 막고 두 개를 새로 냈다. 균형이 맞는다.'],['물방울 피하기 훈련',{speed:5,energy:-8},'한 방울도 안 맞았다! 양동이에 빠졌다.']]},
 {id:'kid',bg:'market',who:'',text:'꼬마 고양이가 공책을 내민다. "사인해 주세요! 아저씨!"',choices:[['발도장을 찍는다',{fame:8,mood:6},'알고 보니 가정통신문이었다. 이제 나는 학부모다.'],['"아저씨 아니야" 하고 운다',{mood:-4,bond:6},'꼬마가 등을 토닥여 줬다. 어른이다.']]},
 {id:'fishy',bg:'market',who:'boss',text:'"신메뉴 매운맛 100배 어묵이야. 먹다가 두 명이 귀향했지."',choices:[['단숨에 삼킨다',{grit:7,energy:-10},'입에서 불이 나와 옆집 오징어를 구웠다. 오징어가 완판됐다.',{p:.35,fx:{skill:'accel',grit:4},text:'너무 매워서 동네를 세 바퀴 돌았다. 자전거보다 빨랐다. 이 속도… 공에 실으면?'}],['정중히 사양한다',{mood:4},'사장님도 아직 못 먹어 봤다고 한다. 왜 팔아요?']]},
 {id:'coin',bg:'alley',who:'',text:'묵직한 멸치 주머니를 주웠다. 이름표에는 "어묵 가게".',choices:[['바로 돌려준다',{fame:6,bond:4,coin:6},'사장님이 울면서 안아 줬다. 어묵 냄새가 사흘 갔다.'],['한 마리만… 꺼낸다',{coin:12,mood:-8},'한 마리가 두 마리 되고, 두 마리가 주머니가 됐다.',{p:.4,fx:{fame:-6,mood:-6},text:'사장님이 뒤에 서 계셨다. 처음부터.'}]]},
 {id:'cold',bg:'gym',who:'tori',text:'"에취! 나 감기 걸렸어. 유언은… 내 간식은 건드리지 마."',choices:[['죽을 끓여 준다',{bond:12,coin:-5},'죽이 탔다. 토리가 벌떡 일어났다. "다 나았어! 제발 그만!"'],['간식을 건드린다',{energy:18,bond:-6},'유언을 어겼다. 토리가 분노로 완치됐다.']]},
 {id:'radio',bg:'market',who:'',text:'동네 라디오 생방송! "청취자 여러분께 한마디 해 주세요."',choices:[['체육관을 홍보한다',{fame:10,energy:-4},'"솔방울"을 서른두 번 말했다. 다음 날 솔방울이 품절됐다.'],['긴장해서 야옹만 한다',{fame:5,mood:8},'"올해의 명연설"에 뽑혔다. 번역도 나왔다.']]},
 {id:'moon',bg:'night',who:'gu',text:'"나도 젊을 땐 결승 코트에 섰지. 마지막 공을… 놓쳤단다."',choices:[['그 공, 제가 잡을게요',{hand:7,bond:4},'관장님이 말없이 달을 봤다. 사실 그 공은 지금 창고에 있다고 한다.'],['왜 놓쳤는지 묻는다',{mood:10,grit:4},'재채기 때문이었다. 30년째 비밀이라고 한다. 이제 아니다.']]},
 {id:'sofa',bg:'gym',who:'gu',text:'"누가 소파를 기증했구나. 너무 푹신해서 토리가 안 보인다."',choices:[['같이 파묻힌다',{energy:26,mood:8},'이틀 뒤에 구조됐다. 아주 잘 쉬었다.'],['장애물 훈련에 쓴다',{speed:6,energy:-8},'소파를 넘고, 돌고, 토리를 밟았다.']]},
 {id:'poster',bg:'alley',who:'tori',text:'"응원 포스터 만들자! 모델은 너, 사진은 나, 실패는 우리!"',choices:[['멋진 자세를 잡는다',{fame:9,mood:4},'열두 장 중 열두 장에서 눈을 감았다. "명상하는 선수"로 유명해졌다.'],['둘이 함께 찍는다',{bond:10,fame:3},'토리 콧구멍이 90%다. 그래도 체육관 정문에 걸렸다.']]},
 {id:'thief',bg:'alley',who:'boss',text:'"큰일이다! 비법 간장을 도둑맞았어! 범인은 이 안에 있다!"',choices:[['명탐정이 된다',{hand:4,fame:7,energy:-8},'범인은 사장님이었다. 어제 직접 숨기고 잊었다고 한다.'],['일단 자수한다',{mood:-3,coin:8},'안 훔쳤는데 용기에 감동했다며 멸치를 받았다. 세상은 신기하다.']]},
 {id:'swap',bg:'gym',who:'gu',text:'"오늘은 역할을 바꿔 보자. 네가 관장, 내가 선수다."',choices:[['타이어 백 바퀴!',{grit:6,bond:-2},'관장님이 세 걸음 만에 누웠다. 결국 내가 끌었다. 관장님째로.'],['전원 낮잠!',{energy:30,mood:10},'역대 최고의 관장이라는 평가를 받았다.']]},
 {id:'ghost',bg:'night',who:'tori',text:'"체육관에 유령이 나온대. 밤마다 국물 마시는 소리가 난대…"',choices:[['잡으러 간다',{grit:7,energy:-8},'후루룩. 관장님이었다. 서로 비명을 질렀다.',{p:.3,fx:{skill:'slash',mood:-4},text:'무서워서 휘두른 앞발에서 초승달 모양 바람이 나갔다. 커튼이 두 동강 났다. 어…?'}],['이불을 덮어쓴다',{energy:14,bond:5},'토리와 한 이불을 썼다. 토리의 꼬르륵 소리가 더 무서웠다.']]},
 {id:'diet',bg:'market',who:'boss',text:'"건강 검진 결과가 왔다. 넌 고양이가 아니라 어묵이래."',choices:[['다이어트를 한다',{speed:7,mood:-10},'하루 동안 굶었다. 정확히는 점심과 저녁 사이에.'],['어묵으로 살겠다',{power:5,mood:10},'정체성을 받아들였다. 몸통 박치기가 강해졌다.',{p:.35,fx:{skill:'quake',power:3},text:'점프하고 착지했더니 시장 전체가 흔들렸다. 이 뱃살은… 재능이다!'}]]},
 {id:'typo',bg:'gym',who:'tori',text:'"새 유니폼 왔어! 근데… 솔방울이 아니라 술방울이라고 써 있어."',choices:[['그냥 입는다',{fame:8,mood:4},'아저씨 팬이 다섯 배로 늘었다.'],['매직으로 고친다',{bond:7,mood:-2},'"솔방울" 옆에 토리가 자기 얼굴도 그렸다. 아무도 못 알아봤다.']]},
 {id:'lotto',bg:'alley',who:'',text:'꿈에 조상냥이 나왔다. "숫자를… 알려 주마… 어… 잊었다."',choices:[['아무 숫자나 산다',{coin:-5,mood:2},'꽝. 조상냥이 꿈에 다시 나와 사과했다.',{p:.3,fx:{coin:45,mood:12},text:'당첨!! 조상냥이 꿈에 나와 자기 몫을 달라고 했다.'}],['다시 자서 물어본다',{energy:20},'조상냥이 "나도 좀 자자"라고 했다.']]},
 {id:'raonball',bg:'roof',who:'raon',when:s=>s.wins.length>1,text:'"던지는 폼이 엉망이네. 한 번만 보여 줄 테니 잘 봐."',choices:[['얌전히 배운다',{power:6,hand:3,rao:5,energy:-8},'라온이 시범을 보이다 신발을 던졌다. 신발은 정말 곧게 날아갔다.'],['바로 승부를 건다',{speed:5,grit:4,rao:4,energy:-12},'무승부. 심판을 본 비둘기가 매수됐다는 소문이 있다.']]},
 {id:'pigeon1',bg:'roof',who:'',text:'비둘기 대장이 옥상을 걸고 피구 대결을 신청했다. "구구."',choices:[['정정당당히 겨룬다',{hand:5,speed:3,energy:-10,flag:'pigeon1'},'졌다. 쟤네는 날았다. 하지만 비둘기들이 경의를 표했다.'],['빵으로 협상한다',{mood:6,coin:-3,flag:'pigeon1'},'협상 타결. 내 직함은 "명예 비둘기"가 됐다.']]},
 {id:'pigeon2',at:'walk',chain:true,when:s=>s.flags.pigeon1,bg:'roof',who:'',text:'비둘기 대장이 은퇴한다며 왕관을 물고 왔다. 병뚜껑이다. "구구구."',choices:[['다음 왕이 되겠다고 한다',{fame:6,end:'pigeon'},'구구! 삼백 마리가 고개를 숙였다. 이제 결승만 끝나면 즉위식이다.'],['정중히 사양한다',{bond:4,mood:4},'대장이 눈물을 흘렸다. 그리고 내 머리에 다른 것도 흘렸다.']]},
 {id:'ufo1',at:'walk',bg:'night',who:'',text:'골목 끝에서 초록빛 접시가 떠 있다. 안테나가 달린 접시다.',choices:[['반갑게 손을 흔든다',{mood:8,flag:'ufo1'},'접시도 흔들렸다. 뭔가 통한 것 같다.'],['설거지거리인 줄 안다',{coin:5,flag:'ufo1'},'깨끗이 닦아 줬더니 멸치를 뱉고 갔다. 단골이 생겼다.']]},
 {id:'ufo2',at:'walk',chain:true,when:s=>s.flags.ufo1,bg:'alley',who:'alien',text:'"지구 고양이여. 우리는 삼백 광년을 날아왔다. 어묵 한 꼬치 다오."',choices:[['국물까지 챙겨 준다',{coin:-4,bond:3,flag:'ufo2'},'외계냥이 울었다. 눈물이 간장이었다. 어묵에 딱 맞았다.'],['외상은 안 된다고 한다',{grit:5,flag:'ufo2'},'"강하다… 합격이다." 뭐에 합격했는지는 안 알려 줬다.']]},
 {id:'ufo3',at:'walk',chain:true,when:s=>s.flags.ufo2,bg:'night',who:'alien',text:'"은하 피구 리그에서 너를 원한다. 결승이 끝나면 데리러 오겠다."',choices:[['예약한다',{mood:10,end:'space'},'우주복 치수를 쟀다. 꼬리 구멍은 추가 요금이라고 한다.'],['여기가 좋다고 한다',{bond:8,skill:'tornado'},'"그럼 선물이다." 접시가 빙글빙글 돌더니 회오리 던지는 법을 알려 줬다.']]},
 {id:'cave',at:'walk',bg:'night',who:'',text:'하수구 아래에 "전설의 무술 비급"이 있다. 표지에 라면 받침 자국이 있다.',choices:[['펼쳐 본다',{grit:4,skill:'slash'},'첫 장: "발톱을 깎지 마라." 둘째 장: "휘둘러라." 끝. 그런데 된다!'],['라면 받침으로 쓴다',{energy:20,mood:6},'전설적으로 맛있었다.']]},
 {id:'dogs',at:'walk',bg:'alley',who:'',text:'덩치 큰 개 세 마리가 길을 막았다. "여기 지나가려면 재밌는 거 해 봐."',choices:[['성대모사를 한다',{fame:6,mood:6},'구름 관장 코 고는 소리를 했다. 개들이 앙코르를 외쳤다.'],['냅다 달린다',{speed:8,energy:-12},'개들도 신나서 같이 뛰었다. 알고 보니 산책이 하고 싶었던 거다.']]},
 {id:'well',at:'walk',bg:'alley',who:'',text:'소원을 들어준다는 맨홀을 발견했다. 멸치를 넣으라고 써 있다.',choices:[['멸치를 넣고 빈다',{coin:-6,mood:4},'"더 넣어라" 하는 목소리가 들렸다. 깨비 목소리였다.',{p:.45,fx:{coin:-6,skill:'curve',hand:4},text:'맨홀에서 공이 휘어져 튀어나와 얼굴을 맞혔다. 아프다. 그런데 이 궤도, 기억했다!'}],['깨비인 거 안다고 한다',{bond:7},'"쳇." 맨홀에서 깨비와 멸치 열두 마리가 나왔다. 반씩 나눴다.']]},
 {id:'fan1',at:'fans',bg:'market',who:'fan',text:'"제가 팬클럽 회장입니다! 회원은 저, 저희 엄마, 저희 엄마의 화분입니다!"',choices:[['회원증 1호를 받는다',{fame:8,mood:8},'본인인데 가입비를 냈다.'],['화분에게 인사한다',{fame:5,dal:5,mood:6},'화분이 달래네 꽃집 출신이었다. 소문이 좋게 났다.']]},
 {id:'fan2',at:'fans',bg:'market',who:'fan',text:'"팬 서비스로 윙크 한 번만! 한 번만 해 주세요!"',choices:[['윙크한다',{fame:10},'양쪽 눈이 다 감겼다. 그대로 잠들었다. 팬들이 조용히 이불을 덮어 줬다.',{p:.3,fx:{fame:14,skill:'star'},text:'윙크에서 진짜 별이 튀어나왔다! 세 명이 기절했다. 이걸 공에 실으면…!'}],['발바닥 젤리를 보여 준다',{fame:12,mood:-3},'앞줄이 전멸했다. 뒷줄도 전멸했다.']]},
 {id:'fan3',at:'fans',bg:'market',who:'fan',text:'"라이벌 라온의 팬클럽이 나타났어요! 저쪽은 선풍기까지 있어요!"',choices:[['응원 대결을 한다',{fame:9,energy:-8},'목이 쉬어서 비겼다. 두 팬클럽은 목캔디를 나누며 친해졌다.'],['선풍기를 빌린다',{fame:6,rao:6},'바람을 맞으니 나도 멋져졌다. 라온이 몰래 사진을 찍어 갔다.']]},
 {id:'fan4',at:'fans',bg:'alley',who:'fan',text:'"고백할 게 있어요. 사실 저… 처음엔 어묵 가게 줄인 줄 알고 섰어요."',choices:[['그래도 고맙다고 한다',{mood:10,bond:6},'회장이 울었다. "지금은 진짜 팬이에요. 어묵은 2위예요."'],['어묵을 사 준다',{coin:-5,fame:9},'회장의 순위가 다시 흔들렸다. 어묵 1위.']]},
 {id:'fan5',at:'fans',bg:'gym',who:'fan',text:'"팬들이 돈을 모아 선물을 샀어요! 열어 보세요!"',choices:[['공손히 연다',{coin:18,mood:8},'내 얼굴이 새겨진 내 얼굴 조각상의 조각상. 팔았더니 비쌌다.'],['발톱으로 뜯는다',{energy:10,mood:14},'선물보다 포장지가 더 재밌었다. 세 시간 놀았다.']]},
 {id:'tori1',at:'play',bg:'alley',who:'tori',text:'"나 필살기 만들었어! 이름은 \'토리 스페셜\'. 받아 볼래?"',choices:[['정면으로 받는다',{hand:6,energy:-6},'느리다. 아주 느리다. 받기 전에 하품을 두 번 했다.',{p:.35,fx:{skill:'curve',bond:6},text:'공이 옆집, 뒷집을 돌아 내 뒤통수에 맞았다. 토리는 천재인가? 배웠다!'}],['멋지다고 칭찬만 한다',{bond:9,mood:4},'토리가 하루 종일 휘파람을 불었다. 음정은 없었다.']]},
 {id:'tori2',at:'play',bg:'roof',who:'tori',text:'"솔직히 말해. 나야, 어묵이야?"',choices:[['당연히 토리지',{bond:14},'0.8초 망설인 걸 토리가 쟀다. 그래도 기뻐했다.'],['…무슨 어묵인데?',{bond:-3,mood:10},'토리도 "하긴" 했다. 우리는 서로를 잘 안다.']]},
 {id:'tori3',at:'play',bg:'market',who:'tori',text:'"우리 장기 자랑 나가자! 둘이서 말 한 마리 하는 거야!"',choices:[['앞다리를 맡는다',{fame:7,bond:6},'우승했다. 심사평: "뒷다리의 고독이 느껴졌다."'],['뒷다리를 맡는다',{grit:6,bond:9},'앞이 안 보였다. 우리는 옆 대회에서 우승했다. 종목은 모른다.']]},
 {id:'pal1',at:'pals',bg:'market',who:'',text:'두루네 쌀집에서 일손을 돕기로 했다. 쌀가마가 두루보다 크다.',choices:[['번쩍 든다',{power:7,energy:-10},'들었다! 두루도 같이 들렸다.'],['쌀가마 위에서 잔다',{energy:22,mood:6},'"이 고양이는 얼마예요?"라는 손님이 셋 있었다.']]},
 {id:'pal2',at:'pals',bg:'alley',who:'',text:'깨비가 어른들 몰래 폭죽을 가져왔다. "이거 공에 붙이면 짱이겠다!"',choices:[['압수한다',{bond:5,grit:3},'어른답게 압수했다. 그리고 밤에 혼자 별 모양을 구경했다. 예뻤다.'],['반짝이 풀로 바꿔 준다',{bond:8,skill:'star'},'공에 반짝이를 잔뜩 붙였다. 던지자 별똥별이 됐다! 안전하고 화려하다.']]},
 {id:'pal3',at:'pals',bg:'gym',who:'',text:'솔이가 편지를 잘못 배달했다. 관장님께 갈 연애편지가 나에게 왔다.',choices:[['몰래 전해 준다',{bond:9,mood:6},'관장님의 귀가 분홍색이 됐다. 보낸 이는 40년 전의 관장님 자신이었다.'],['답장을 대신 쓴다',{fame:4,mood:10},'"나도 너를 좋아한다 냥." 관장님이 감동해서 액자에 걸었다.']]},
 {id:'gu1',at:'gu',bg:'gym',who:'gu',text:'"비밀 하나 알려 주마. 이 체육관 지하에는… 아니다."',choices:[['끝까지 캐묻는다',{grit:5,coin:12},'지하엔 김장독이 있었다. 그 안에 비상금 멸치가 있었다.'],['모른 척한다',{bond:8},'관장님이 서운해했다. 물어봐 주길 바랐던 거다.']]},
 {id:'gu2',at:'gu',bg:'roof',who:'gu',text:'"내 필살기 \'구름 관통\'을 전수하마. 허리 조심하고."',choices:[['진지하게 배운다',{power:4,skill:'pierce'},'관장님 허리에서 뚝 소리가 났다. 공은 벽 세 개를 뚫었다. 대단한 희생이었다.'],['허리부터 주물러 드린다',{bond:12,grit:3},'"으어어." 전수는 다음 생으로 미뤄졌다.']]},
 {id:'sns1',at:'sns',bg:'gym',who:'',text:'악플이 달렸다. "이 고양이 식빵 같음."',choices:[['식빵 자세로 답한다',{fame:12,mood:6},'"식빵냥" 짤이 전국에 퍼졌다. 빵집 광고가 들어왔다.'],['밤새 답글을 쓴다',{grit:5,energy:-12},'논문 40쪽을 썼다. 악플러가 감동해서 대학원에 갔다.']]},
 {id:'sns2',at:'sns',bg:'gym',who:'raon',text:'라온이 새벽 3시에 내 사진 전부에 좋아요를 눌렀다. "…손이 미끄러졌어."',choices:[['백 번이나?',{rao:9,mood:8},'"발도 미끄러졌어."라는 답이 왔다.'],['나도 전부 누른다',{rao:12,fame:4},'서로 새벽 5시까지 눌렀다. 다음 날 둘 다 훈련에 늦었다.']]},
 {id:'movie1',at:'sns',bg:'market',who:'',text:'영화감독에게서 쪽지가 왔다. "당신의 넘어지는 연기에 반했습니다."',choices:[['연기 아닌데요',{mood:4,flag:'movie1'},'"그 겸손함까지 완벽하군요." 대화가 안 통한다.'],['포즈를 취해 보낸다',{fame:6,flag:'movie1'},'감독이 울었다고 한다. 어느 쪽 의미인지는 모른다.']]},
 {id:'movie2',at:'sns',chain:true,when:s=>s.flags.movie1,bg:'court',who:'',text:'영화 제목은 "담벼락을 부순 자". 주연을 맡아 달라고 한다. 상대역은 담벼락이다.',choices:[['계약한다',{fame:10,end:'movie'},'담벼락 쪽 소속사가 더 까다로웠다. 촬영은 결승 다음 날부터!'],['토리를 추천한다',{bond:12},'토리는 담벼락 역에 캐스팅됐다.']]},
 {id:'dal1',at:'date',bg:'flower',who:'dal',text:'"따끔이가 너를 마음에 들어 하네. 악수할래?"',choices:[['선인장과 악수한다',{dal:8,grit:5,energy:-6},'용감했다. 달래가 족집게로 가시를 뽑아 줬다. 마흔두 개.'],['달래와 악수한다',{dal:6,mood:6},'손이 따뜻했다. 그런데 악력이 엄청났다.']]},
 {id:'dal2',at:'date',bg:'flower',who:'dal',text:'"이 멸치 꽃다발, 누구 주려고 만든 거야?"',choices:[['너 주려고',{dal:10,mood:6},'달래가 웃으며 받았다. 그날 저녁 국물이 아주 진했다고 한다.'],['나 먹으려고',{energy:14,dal:3},'솔직함에 점수를 줬다. 3점.']]},
 {id:'dal3',at:'date',bg:'roof',who:'dal',text:'"오랜만에 던져 볼까? 가볍게."',choices:[['받아 준다',{dal:7,hand:6,energy:-14},'가볍게라며. 옆 건물 옥상에서 눈을 떴다.',{p:.4,fx:{dal:8,skill:'star',energy:-10},text:'꽃잎이 소용돌이치며 별처럼 쏟아졌다. 맞고도 황홀했다. 던지는 법을 배웠다!'}],['화분 뒤에 숨는다',{dal:4,speed:5},'현명한 판단이었다. 화분은 전사했다.']]},
 {id:'dal4',at:'date',bg:'flower',who:'dal',text:'"무서웠어? 나, 꽃한테만 다정한 거 아닌데."',choices:[['가위만 내려놓고 말해 줘',{dal:9,mood:6},'달래가 웃으며 가위를 내려놨다. 다른 손에도 가위가 있었다.'],['지금도 예쁘다고 한다',{dal:12},'달래의 꼬리가 화분 네 개를 넘어뜨렸다. 부끄러우면 부수는 편이라고 한다.']]},
 {id:'kka1',at:'date',bg:'night',who:'kka',text:'"첫 팬에게 곡을 바칠게. 제목 정해 줘."',choices:[['"시끄러워"',{kka:7,mood:6},'제목이 마음에 든다며 1집 제목으로 정했다.'],['"달밤의 어묵"',{kka:9,energy:4},'듣다가 배고파서 둘 다 어묵 가게로 갔다. 곡은 미완성이다.']]},
 {id:'kka2',at:'date',bg:'alley',who:'kka',text:'"모자에 돈이 들어왔어! …귀마개 사라고 적혀 있네."',choices:[['귀마개를 판다',{coin:14,kka:6},'공연보다 귀마개가 대박 났다. 록은 사업이다.'],['더 크게 연주한다',{kka:9,fame:5,energy:-6},'옆 동네에서도 항의가 왔다. 까망은 이걸 "전국 투어"라고 부른다.']]},
 {id:'kka3',at:'date',bg:'night',who:'kka',text:'"내 눈 말고 딴 건 안 보여?"',choices:[['네 노래도 보여',{kka:12},'까망이 까만데도 빨개졌다. 과학자들이 관심을 보였다.'],['이 사이에 김이 보여',{kka:6,mood:8},'까망이 기타로 얼굴을 가렸다. 기타에도 김이 있었다.']]},
 {id:'kka4',at:'date',bg:'market',who:'kka',text:'"같이 올라가 줄래? 너랑 있으면 안 떨려. 좀 덜 떨려. 아니, 똑같이 떨려."',choices:[['손을 잡고 올라간다',{kka:11,fame:6},'코드 세 개로 앙코르를 여섯 번 받았다. 앙코르 곡도 "배고파"였다.',{p:.35,fx:{kka:11,skill:'tornado'},text:'머리를 너무 세게 흔들다가 진짜 회오리가 생겼다. 무대가 날아갔다. 배웠다!'}],['무대 밑에서 춤춘다',{kka:8,speed:4},'시선이 전부 나에게 왔다. 까망이 평온하게 불렀다. 작전 성공.']]},
 {id:'rao1',at:'date',bg:'court',who:'raon',text:'"관람차도 탄다. 높은 곳에서의… 그… 시야 훈련이야."',choices:[['시야 훈련 좋지',{rao:9,mood:6},'라온은 눈을 꼭 감고 있었다. 고소 공포증이라고 한다.'],['솜사탕도 전력 분석해?',{rao:7,energy:8},'"당도 분석이야." 세 개를 분석했다.']]},
 {id:'rao2',at:'date',bg:'market',who:'raon',text:'"이 어묵… 우리 집 요리사보다 맛있어. 비결이 뭐지?"',choices:[['같이 먹어서 그래',{rao:12},'라온이 꼬치를 떨어뜨렸다. 5초 안에 주웠다. 부잣집도 똑같다.'],['간장이야',{rao:5,coin:6},'라온이 간장을 열 통 샀다. 사장님이 수수료를 줬다.']]},
 {id:'rao3',at:'date',bg:'roof',who:'raon',text:'"시리얼 트로피… 네 것도 하나 가져왔어. 준우승 거지만."',choices:[['고맙게 받는다',{rao:9,energy:12},'국이 정말 많이 들어간다. 준우승도 훌륭하다.'],['공을 담아 던진다',{rao:6,skill:'slash'},'트로피에서 튕긴 공이 초승달처럼 휘었다. 라온이 "그거 우리 비기인데!"라고 외쳤다.']]},
 {id:'rao4',at:'date',bg:'night',who:'raon',text:'"결승에서 우리가 만나면… 전력으로 할 거야. 넌?"',choices:[['나도 전력으로',{rao:11,grit:4},'"좋아. 대신 얼굴은 안 노릴게." 라온치고는 최고의 고백이다.'],['어묵부터 먹고 생각하자',{rao:8,energy:10,mood:6},'열두 꼬치를 먹고 둘 다 생각을 잊었다.']]},
 {id:'ask-dal',at:'ask',bg:'flower',who:'dal',text:'"저기… 이 꽃, 꽃말이 \'나랑 사귈래\'야. 방금 내가 정했어."',choices:[['꽃을 먹지 않고 받는다',{love:'dal',mood:20},'처음으로 꽃을 안 먹었다. 달래는 그게 얼마나 큰 사랑인지 안다.'],['좋은 친구로 지내자',{bond:8,mood:-4},'달래가 웃으며 고개를 끄덕였다. 싹둑. 꽃 하나가 잘려 나갔다.']]},
 {id:'ask-kka',at:'ask',bg:'night',who:'kka',text:'"신곡이야. 제목은 \'너\'. 가사는… \'너\'. 끝이야. 대답은?"',choices:[['앙코르!',{love:'kka',mood:20},'까망이 "너"를 백 번 불렀다. 새벽 4시에 관장님이 냄비를 던졌다.'],['팬으로 남을게',{bond:8,mood:-4},'"그래도 1호 팬은 너야." 회원증을 다시 받았다.']]},
 {id:'ask-rao',at:'ask',bg:'court',who:'raon',text:'"전력 분석 결과가 나왔어. 결론은… 네가 좋아. 근거 자료는 80쪽이야."',choices:[['80쪽 다 읽을게',{love:'rao',mood:20},'78쪽이 내 자는 사진이었다. 언제 찍었지?'],['라이벌이 좋아',{bond:8,mood:-4},'"…보고서를 다시 쓰지." 라온은 81쪽에 "그래도 좋음"이라고 적었다.']]},
 {id:'triangle',at:'ask',bg:'market',who:'tori',text:'"큰일 났어! 네 애인이 저기서 네 데이트를 다 봤어! 변명해!"',choices:[['솔직하게 사과한다',{mood:-12,grit:8,breakup:true},'진심으로 사과했다. 용서와 함께 이별을 받았다. 뺨에 젤리 자국이 남았다.'],['쌍둥이인 척한다',{mood:-16,fame:8,breakup:true},'"안녕하세요, 저는 {name} 동생입니다." 3초 만에 들켰고, 시장의 전설이 됐다.']]}
];
const STORY_SKILL={id:'skill',bg:'gym',who:'gu',text:'"국물 자국이 세 가지 비법을 말하고 있다. 하나만 골라라. 나머지는 닦을 거다."',choices:[
 ['소나기 파도',{skill:'wave'},'소나기 오던 그날처럼 물결이 코트를 휩쓴다! 체육관 바닥도 휩쓴다! 걸레 어딨어!'],
 ['담벼락 부수기',{skill:'palm'},'커다란 발바닥이 공과 함께 날아간다! 담벼락에 구멍이 하나 더 났다!'],
 ['배달 자전거 슛',{skill:'accel'},'날아갈수록 빨라진다. 개 있는 집 앞에서처럼!']]};
const STORY_SKILLS={power:{name:'꾹꾹이 슛',desc:'힘을 꾹꾹 눌러 담은 슛'},wave:{name:'소나기 파도',desc:'상대를 밀어내는 넓은 파도'},palm:{name:'담벼락 부수기',desc:'아주 넓은 발바닥 슛'},accel:{name:'배달 자전거 슛',desc:'날아갈수록 빨라지는 슛'},
 star:{name:'윙크 별똥별',desc:'넓은 타격 범위의 빛나는 슛'},curve:{name:'뒤통수 커브',desc:'상대를 향해 휘어지는 공'},slash:{name:'발톱 초승달',desc:'두 명을 더 관통하는 슛'},quake:{name:'뱃살 지진',desc:'맞은 자리 주변 상대를 멈춤'},tornado:{name:'접시 회오리',desc:'주변 상대를 끌어당기는 슛'},pierce:{name:'구름 관통',desc:'한 번 관통하고 벽에서 반사'}};
const STORY_ENDINGS=[
 {id:'legend',name:'그린 코트의 전설',bg:'night',hint:'인기를 모아 우승하기',text:'체육관 앞에 공을 던지는 동상이 섰다. 얼굴은 토리를 닮았다. 조각가가 사진을 잘못 받았다고 한다. 비둘기들은 상관없이 좋아한다.'},
 {id:'champion',name:'골목의 챔피언',bg:'gym',hint:'결승에서 이기기',text:'우승컵에는 매일 어묵탕이 담긴다. 국물이 새는 걸 보면 진짜 금은 아니다. 주차장 계획은 사라졌고, 담벼락 구멍은 관광지가 됐다.'},
 {id:'mayor',name:'골목 시장님',bg:'market',hint:'인기와 우정을 다 잡고 우승',text:'온 동네가 뽑은 새 시장이 됐다. 1호 공약은 "낮잠 의무화". 지지율 100%인데, 아무도 깨어 있지 않아 확인은 못 했다.'},
 {id:'love-dal',name:'꽃과 가위의 나날',bg:'flower',hint:'달래와 마음 나누기',text:'꽃집 옆에 피구장을 열었다. 진 팀은 화분에 물을 준다. 달래와는 한 번도 싸운 적이 없다. 가위가 늘 옆에 있기 때문이다. 아주 행복하다. 정말이다.'},
 {id:'love-kka',name:'코드 세 개의 사랑',bg:'night',hint:'까망과 마음 나누기',text:'2인조 밴드 "배고파"가 데뷔했다. 데뷔곡 "배고파"는 전국 귀마개 판매 1위를 이끌었다. 까망은 드디어 네 번째 코드를 배웠다. 결혼식에서 쓸 거라고 한다.'},
 {id:'love-rao',name:'라이벌은 내 애인',bg:'court',hint:'라온과 마음 나누기',text:'매일 아침 설거지 당번을 걸고 피구를 한다. 라온의 회전목마도 함께 탄다. 싸우면 보고서가 80쪽씩 쌓이지만, 결론은 언제나 "그래도 좋음"이다.'},
 {id:'solo',name:'세 다리의 최후',bg:'market',hint:'여럿과 썸만 타기',text:'결승 다음 날, 세 고양이가 꽃다발을 들고 동시에 나타났다. 정적이 흘렀다. 셋은 서로 마음이 맞아 여행을 떠났고, 나는 꽃다발 세 개를 먹었다. 맛은 그냥 그랬다.'},
 {id:'space',name:'은하 피구 리그',bg:'space',hint:'수상한 접시와 친해지기',text:'결승이 끝나자 접시가 데리러 왔다. 우주에선 공이 안 떨어져서 첫 경기가 아직도 안 끝났다. 어묵 가게 은하 1호점은 대박이 났다. 간장은 외계냥 눈물로 쓴다.'},
 {id:'pigeon',name:'비둘기의 왕',bg:'roof',hint:'구구, 구구구',text:'병뚜껑 왕관을 쓰고 삼백 마리를 거느린다. 명령은 다 통하는데 뜻이 늘 조금 다르게 전달된다. "가져와"라고 하면 빵을, "공격"이라고 해도 빵을 가져온다.'},
 {id:'movie',name:'담벼락을 부순 자',bg:'court',hint:'넘어지는 모습으로 유명해지기',text:'영화가 대박 났다. 주연상은 담벼락이 받았다. 수상 소감은 침묵이었고 기립 박수가 나왔다. 나는 인기상을 받으러 가다 계단에서 넘어져 속편이 확정됐다.'},
 {id:'blanket',name:'이불 속의 전설',bg:'gym',hint:'여섯 번쯤 쓰러지기',text:'너무 자주 쓰러져서 기절 전문가가 됐다. 이제 쓰러지는 법을 가르친다. 수강생 만족도 최고. 다들 누워 있어서 불만을 말하지 않는다.'},
 {id:'friends',name:'함께라서 솔방울',bg:'roof',hint:'져도 친구들과 단짝 되기',text:'우승은 못 했지만 동네가 돈을 모아 체육관을 샀다. 새 간판에는 "솔방울 체육관, 주인은 우리 모두"라고 적혀 있다. 이번엔 오타가 없다. 다들 조금 아쉬워했다.'},
 {id:'idol',name:'천만 냥플루언서',bg:'night',hint:'져도 인기를 끝까지 올리기',text:'팔로워가 천만을 넘었다. 식빵 자세 하나로 광고를 열두 개 찍었다. 체육관은 "성지"가 되어 철거할 수 없게 됐다. 팬들이 매일 앞에서 식빵을 굽는다.'},
 {id:'star',name:'시장의 스타',bg:'market',hint:'져도 인기를 높이기',text:'꼬리로 호박 돌리기는 시장의 명물이 됐다. 체육관은 작은 극장 겸 피구장으로 다시 문을 열었다. 호박은 출연료를 따로 받는다.'},
 {id:'oden',name:'전설의 어묵 장인',bg:'market',hint:'져도 어묵 가게를 지키기',text:'알바를 너무 많이 해서 사장님보다 손이 빨라졌다. 사장님이 앞치마를 물려주며 울었다. 비법은 "정성과 간장". 그리고 가끔 들어가는 털. 그건 비밀이다.'},
 {id:'shop',name:'멸치 부자',bg:'market',hint:'져도 멸치를 많이 모으기',text:'모은 멸치로 체육관을 통째로 샀다. 관장님께 돌려드리며 "담벼락값입니다" 했더니, 관장님이 거스름돈을 주셨다. 사실 담벼락은 멸치 네 마리면 고친다고 한다.'},
 {id:'coach',name:'꼬마 관장',bg:'gym',hint:'져도 한 가지 재주 파기',text:'관장님이 호루라기를 물려주셨다. 불어 보니 어묵 국물이 나왔다. 새 체육관의 첫 수업은 "담벼락 안 부수기". 첫날 여덟 명이 부쉈다. 미래가 밝다.'},
 {id:'nap',name:'햇볕의 달인',bg:'roof',hint:'느긋하게 살아 보기',text:'피구는 취미로 남았다. 가장 따뜻한 자리를 찾아내는 능력으로 날씨 방송에 나간다. 예보는 늘 "낮잠 자기 좋음". 적중률 100%다.'}
];
const storyLimit=(v,a=0,b=100)=>Math.min(b,Math.max(a,v));
const storyEvent=id=>id==='skill'?STORY_SKILL:STORY_EVENTS.find(e=>e.id===id);
// Saved steps must point at something that still exists, or the screen would have nothing to draw.
const storyStepOk=q=>q?.t==='scene'?!!STORY_SCENES[q.id]?.lines[q.line]:q?.t==='event'?!!storyEvent(q.id):q?.t==='match'?!!STORY_MATCHES[q.n]:q?.t==='ending'?STORY_ENDINGS.some(e=>e.id===q.id):q?.t==='report'&&!!q.delta&&!!q.title&&typeof q.text==='string';
const cleanStoryName=v=>[...String(v??'').replace(/[\u0000-\u001f\u007f{}]/g,'').replace(/\s+/g,' ').trim()].slice(0,STORY_NAME_MAX).join('').trim();
class StoryGame{
 constructor(random=Math.random){this.random=random;this.s=null}
 start(name,look={}){
  this.s={v:1,name:cleanStoryName(name)||STORY_NAMES[0],look:{...look},week:0,slot:0,power:16,speed:16,hand:16,grit:16,energy:85,mood:70,coin:10,fame:0,bond:10,dal:0,kka:0,rao:0,love:'',faints:0,did:{},flags:{},skill:'power',skills:['power'],items:[],seen:[],wins:[],queue:[{t:'scene',id:'prologue',line:0}]};return this.s
 }
 load(json){
  try{
   const s=JSON.parse(json);if(s?.v!==1)return false;
   // Saves from before outings, looks and typed names lack these.
   for(const [k,v] of Object.entries({dal:0,kka:0,rao:0,love:'',faints:0,did:{},flags:{},look:{},skills:[...new Set(['power',s.skill])]}))s[k]??=v;
   // An update may have dropped an event or shortened a scene this save was waiting on.
   if(Array.isArray(s.queue)){s.queue=s.queue.filter(q=>q?.t!=='event'||storyEvent(q.id));for(const q of s.queue)if(q?.t==='scene'&&STORY_SCENES[q.id])q.line=storyLimit(q.line|0,0,STORY_SCENES[q.id].lines.length-1)}
   const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
   if(typeof s.name!=='string'||!s.name||cleanStoryName(s.name)!==s.name||![s.queue,s.wins,s.items,s.seen,s.skills].every(Array.isArray)||![s.did,s.flags,s.look].every(plain)||s.love&&!STORY_DATES[s.love])return false;
   if(![...Object.keys(STORY_LABELS),'week','slot','faints'].every(k=>Number.isFinite(s[k]))||!STORY_SKILLS[s.skill]||!s.skills.every(k=>STORY_SKILLS[k])||!s.queue.every(storyStepOk))return false;
   this.s=s;return true
  }catch{return false}
 }
 get step(){return this.s.queue[0]||{t:'plan'}}
 get chapter(){return Math.min(4,this.s.wins.length)}
 get weeksLeft(){return STORY_CHAPTER-this.s.week%STORY_CHAPTER}
 choose(list){return list[Math.min(list.length-1,Math.floor(this.random()*list.length))]}
 apply(fx){
  const s=this.s,delta={};
  for(const [k,v] of Object.entries(fx)){
   if(k==='skill'){if(!s.skills.includes(v))s.skills.push(v);s.skill=v}
   else if(k==='flag')s.flags[v]=1;
   else if(k==='end')s.flags.end=v;
   else if(k==='love')s.love=v;
   else if(k==='breakup'){const ex=s.love;if(ex){delta[ex]=-Math.min(s[ex],40);s[ex]+=delta[ex]}s.love=''}
   else{const before=s[k];s[k]=storyLimit(before+v,0,k==='coin'?999:100);if(s[k]!==before)delta[k]=s[k]-before}
  }
  return delta
 }
 locked(a){return a.id==='rao'&&this.s.wins.length<1}
 /* One activity: two per week, a match every fourth week, and surprises in between. */
 act(id){
  const a=STORY_ACTIONS.find(a=>a.id===id),s=this.s;if(!a||this.step.t!=='plan'||this.locked(a))return null;
  let report;const n=s.did[id]=(s.did[id]||0)+1;
  if(a.energy<0&&s.energy+a.energy<0||a.stat&&a.energy<0&&s.energy<25&&this.random()<.4){
   s.faints++;report={t:'report',bg:'gym',title:'기절했다!',text:this.choose(['눈을 떠 보니 관장님이 이불을 덮어 주고 있었다. 얼굴까지.','쓰러지는 폼이 완벽해서 심판이 10점을 줬다.','꿈에서 조상냥을 만났다. "벌써 왔냐. 돌아가."']),delta:this.apply({energy:32,mood:-14})}
  }else{
   const fx={energy:a.energy,mood:a.mood},great=this.random()<.07+s.mood/450;
   for(const k of ['coin','fame','bond','dal','kka','rao'])if(a[k])fx[k]=k==='fame'||k==='bond'?Math.max(1,Math.round(a[k]*(1-.75*s[k]/100))):a[k];
   if(a.stat)fx[a.stat]=Math.max(1,Math.round((a.small?2:6)*(.65+.5*s.mood/100)*(1-.45*s[a.stat]/100)*(great?1.6:1)));
   else if(great)fx.mood+=8;
   report={t:'report',bg:a.bg,title:great?a.name+' 대성공!':a.name,great,text:this.choose(a.texts),delta:this.apply(fx)};
   // A brilliant training session sometimes wakes up a skill nobody planned.
   const fresh=Object.keys(STORY_SKILLS).filter(k=>!s.skills.includes(k));
   if(great&&a.stat&&!a.small&&fresh.length&&this.random()<.3){const skill=this.choose(fresh);this.apply({skill});report.skill=skill;report.text+=' 그 순간, 몸이 저절로 움직였다!'}
  }
  s.queue.push(report);
  if(a.out&&!report.title.startsWith('기절'))this.outing(a,n);
  if(++s.slot>1){s.slot=0;s.week++;this.apply({energy:6});
   if(s.week%STORY_CHAPTER===0){const n=s.week/STORY_CHAPTER;s.queue.push({t:'scene',id:'pre'+n,line:0},{t:'match',n:n-1})}
   else if(this.random()<.62)this.surprise('')
  }
  return report
 }
 /* Dates tell their own story in four parts and may end in a confession. Other outings roll for a surprise. */
 outing(a,n){
  const s=this.s,seen=id=>s.seen.includes(id);
  if(!a.date){if(a.sure||this.random()<.7)this.surprise(a.id);return}
  if(n<=4)s.queue.push({t:'scene',id:a.id+n,line:0},{t:'event',id:a.id+n});
  if(s.love&&s.love!==a.id&&!seen('triangle')){s.seen.push('triangle');s.queue.push({t:'event',id:'triangle'})}
  else if(!s.love&&s[a.id]>=52&&!seen('ask-'+a.id)){s.seen.push('ask-'+a.id);s.queue.push({t:'event',id:'ask-'+a.id})}
 }
 surprise(at){
  const s=this.s,open=STORY_EVENTS.filter(e=>(e.at||'')===at&&!s.seen.includes(e.id)&&(!e.when||e.when(s))),next=open.filter(e=>e.chain),pool=next.length?next:open;
  if(pool.length){const e=this.choose(pool);s.seen.push(e.id);s.queue.push({t:'event',id:e.id})}
 }
 next(){
  const q=this.step;if(q.t==='scene'&&q.line<STORY_SCENES[q.id].lines.length-1){q.line++;return}
  if(q.t==='scene'||q.t==='report')this.s.queue.shift()
 }
 skipScene(){if(this.step.t==='scene')this.s.queue.shift()}
 get event(){return storyEvent(this.step.id)}
 pick(i){
  if(this.step.t!=='event')return;const e=this.event,choice=e.choices[i];if(!choice)return;
  const twist=choice[3]&&this.random()<choice[3].p?choice[3]:null,fx=twist?twist.fx:choice[1],learned=fx.skill&&!this.s.skills.includes(fx.skill);
  const report={t:'report',bg:e.bg,title:twist?'돌발! '+choice[0]:choice[0],text:twist?twist.text:choice[2],great:!!twist,delta:this.apply(fx)};
  if(learned)report.skill=fx.skill;this.s.queue[0]=report
 }
 nextSkill(){const s=this.s;s.skill=s.skills[(s.skills.indexOf(s.skill)+1)%s.skills.length]}
 rename(name){this.s.name=cleanStoryName(name)||this.s.name}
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
  s.queue.push({t:'report',bg:STORY_MATCHES[n].bg,title:STORY_MATCHES[n].name+(win?' 승리!':' 패배'),great:win,text:win?'신문에 났다. 구석이지만 사진이 크다. 사진은 토리다.':'졌다. 하지만 상대가 우리 이름을 외웠다. "그 시끄러운 팀."',delta},{t:'scene',id:(win?'win':'lose')+(n+1),line:0});
  if(n<4){s.queue.push({t:'scene',id:'ch'+(n+2),line:0});if(n===1)s.queue.push({t:'event',id:'skill'})}
  else s.queue.push({t:'ending',id:this.ending()})
 }
 ending(){
  const s=this.s,wins=s.wins.filter(Boolean).length;
  if(s.flags.end&&STORY_ENDINGS.some(e=>e.id===s.flags.end))return s.flags.end;
  if(s.love)return 'love-'+s.love;
  if(s.faints>=6)return 'blanket';
  if(Object.keys(STORY_DATES).filter(k=>s[k]>=45).length>1)return 'solo';
  if(s.wins[4])return s.fame>=75&&s.bond>=75?'mayor':wins>=4&&s.fame>=65?'legend':'champion';
  return s.bond>=75?'friends':s.fame>=100?'idol':s.fame>=65?'star':(s.did.fish||0)>=12?'oden':s.coin>=130?'shop':Math.max(...Object.keys(STORY_STATS).map(k=>s[k]))>=60?'coach':'nap'
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={StoryGame,cleanStoryName,STORY_WEEKS,STORY_STATS,STORY_DATES,STORY_LABELS,STORY_NAMES,STORY_NAME_MAX,STORY_CAST,STORY_ACTIONS,STORY_ITEMS,STORY_MATCHES,STORY_CHAPTERS,STORY_SCENES,STORY_EVENTS,STORY_SKILL,STORY_SKILLS,STORY_ENDINGS};
