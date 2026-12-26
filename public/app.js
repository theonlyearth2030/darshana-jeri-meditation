{
const $=i=>document.getElementById(i),START=Date.UTC(2026,11,31,15);
// 별 이름과 문장, 6단계 안내와 시간은 여기에서 바꾼다
const GIFT=[['숨의 별','숨 하나에 온전히 머물면, 그곳이 이미 고요입니다.'],['울림의 별','내 안의 작은 울림이 마음의 소란을 잠재웁니다.'],['멈춤의 별','숨과 숨 사이, 아무것도 하지 않는 곳에 평화가 있습니다.'],['아함의 별','나는 무한한 의식입니다.'],['빛의 별','빛으로 넓어질 때, 나와 너의 경계가 사라집니다.'],['의도의 별','이미 이루어진 것처럼 감사할 때, 길이 열립니다.'],['하나의 별','일곱 별이 이어지듯, 우리는 처음부터 하나였습니다.']];
// [이름, 짧은 설명, 안내 말, 호흡 수(0이면 시간으로), 들숨 초, 날숨 초 또는 전체 초]
const STEP=[['의식적인 호흡','천천히 깊은 호흡 8번','천천히 깊이 숨 쉬어요. 내쉴 때 엄지로 손가락 끝을 짚으며 세요. 마음이 다른 곳으로 가면 부드럽게 돌아와요.',8,4,6],
['허밍 호흡','내쉬며 벌처럼 허밍 8번','깊이 들이쉬고, 내쉬면서 벌처럼 윙 하고 허밍해요. 머리에 울리는 진동을 느껴 보세요.',8,4,8],
['멈춤 알아차리기','숨과 숨 사이의 멈춤 8번','들숨과 날숨 사이에 저절로 생기는 멈춤을 지켜봐요. 그 멈춤에 가만히 머물러요.',8,5,6],
['아함 챈팅','“나는 무한한 의식이다” 8번','깊이 들이쉬고, 내쉬면서 부드럽게 “아함”을 챈팅해요. 한계를 넘어 넓어지는 나를 느껴요.',8,4,8],
['빛으로 확장하기','모든 것이 하나로 이어져요','내 몸이 빛이 되어 끝없는 의식으로 넓어져요. 바닥도, 주위 사람들도, 모든 것이 하나로 이어져요.',0,0,60],
['의도 세우기','이미 이루어진 것처럼 느껴요','새해를 위한 의도 하나를 품어요. 지금 이루어지고 있는 것처럼 기쁨과 감사로 느껴요. 그리고 깊이 숨 쉬고 천천히 눈을 떠요.',0,0,90]];
const MOOD=['고요해요','기뻐요','감사해요','설레요','그저 그래요','지쳤어요','불안해요','슬퍼요','답답해요'];
const POS=[[9,34],[27,20],[43,30],[57,45],[60,76],[88,80],[91,46]];
let me=null,today=Math.floor((Date.now()-START)/864e5)+1,people=[],rooms=null,pick=0,how='',before='',away=0;
try{me=JSON.parse(localStorage.getItem('festa'))}catch(e){}
const keep=()=>{try{me?localStorage.setItem('festa',JSON.stringify(me)):localStorage.removeItem('festa')}catch(e){}};
const api=async(p,body)=>{
  let r;try{r=await fetch('/api/'+p,{method:body?'POST':'GET',headers:{...(body&&{'content-type':'application/json'}),...(me?.token&&{authorization:'Bearer '+me.token})},body:body&&JSON.stringify(body)})}catch(e){throw Error('인터넷 연결을 확인해 주세요.')}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error||'조금 뒤에 다시 해 주세요.'),{status:r.status});return j;
};
const days=()=>me?.days||{},count=()=>Object.keys(days()).length;
const open=d=>{if(!d.open)d.showModal();d.scrollTop=0},shut=d=>d.open&&d.close();

// 하늘
$('lines').innerHTML=[...POS.keys()].map(i=>{const a=POS[i],b=POS[i===6?3:i+1];return `<path d="M${a}L${b}"/>`}).join('');
$('sky').insertAdjacentHTML('beforeend',POS.map((p,i)=>`<button class="star" data-d="${i+1}" style="left:${p[0]}%;top:${p[1]}%"><svg viewBox="0 0 52 52" aria-hidden="true"><circle class="ring" cx="26" cy="26" r="20"/><circle class="halo" cx="26" cy="26" r="20"/><path class="core" d="M26 10Q28 24 42 26Q28 28 26 42Q24 28 10 26Q24 24 26 10Z"/></svg>${i+1}일</button>`).join(''));
const stars=[...document.querySelectorAll('.star')],lines=[...$('lines').children];
function nextDay(){for(const d of[today,1,2,3,4,5,6,7])if(d>=1&&d<=7&&d<=today&&!days()[d])return d;return 0}
function draw(){
  const n=count(),nx=nextDay();
  stars.forEach((s,i)=>{const d=i+1,l=!!days()[d];s.classList.toggle('lit',l);s.classList.toggle('now',!l&&d===nx);s.setAttribute('aria-label',`${d}일차, ${l?'밝힌 별':d>today?'아직 열리지 않은 별':'밝힐 수 있는 별'}`)});
  lines.forEach((l,i)=>l.classList.toggle('on',!!days()[i+1]&&!!days()[i===6?4:i+2]));
  $('dawn').style.setProperty('--dawn',(.1+n/7*.9).toFixed(2));
  $('msg').innerHTML=n===7?'<b>일곱 별이 모두 이어졌어요</b><br>나는 이 모든 별을 품고 있는 하늘이에요.':today<1?`<b>페스타까지 ${1-today}일</b><br>1월 1일, 첫 번째 별이 열려요.`:nx===today?`<b>${today}일차 별이 열렸어요</b><br>소울싱크하고 별을 밝혀요.`:nx?`<b>${nx}일차 별이 기다려요</b><br>놓친 날은 언제든 채울 수 있어요.`:`<b>오늘의 별을 밝혔어요</b><br>내일 또 만나요.`;
  $('go').textContent=n===7?'완주 증서 보기':!me?'별명으로 들어오기':today<1?'미리 연습하기':nx?`${nx}일차 별 밝히기`:'내 별 다시 보기';
  $('who').textContent=me?`${me.nick} 님, 별 ${n}개 · 나가기`:'';$('who').hidden=!me;
}
$('steps').innerHTML=STEP.map((s,i)=>`<li><i>${i+1}</i><div><b>${s[0]}</b><span>${s[1]}</span></div></li>`).join('');

// 물결과 함께한 사람들의 빛
const cv=$('water'),cx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let W=0,H=0,seen=true;
function water(t){
  cx.clearRect(0,0,W,H);
  for(let r=0;r<14;r++){const p=(r+.5)/14,y=H*p;cx.beginPath();for(let x=0;x<=W+14;x+=14){const v=y+Math.sin(x/(40+p*120)+t/1000+r*1.7)*(1+p*4);x?cx.lineTo(x,v):cx.moveTo(x,v)}cx.strokeStyle=`rgba(170,205,225,${.2-p*.1})`;cx.lineWidth=1+p;cx.stroke()}
  POS.forEach((p,i)=>{if(!days()[i+1])return;const w=Math.min(W,660),x=(W-w)/2+w*p[0]/100;for(let k=0;k<5;k++){cx.fillStyle=`rgba(255,233,160,${.55-k*.1})`;const l=5+k*3;cx.fillRect(x-l+Math.sin(t/700+k+i)*3,8+k*11,l*2,2)}});
  people.slice(0,240).forEach((q,i)=>{const x=((i*61.8+17)%100)/100*W+Math.sin(t/1600+i)*5,y=H*(.12+((i*38.2+9)%80)/100)+Math.sin(t/1100+i*2)*2,a=.35+.09*q.d.length;cx.fillStyle=`rgba(255,226,140,${a*.28})`;cx.beginPath();cx.arc(x,y,6,0,7);cx.fill();cx.fillStyle=`rgba(255,240,190,${a})`;cx.beginPath();cx.arc(x,y,2,0,7);cx.fill()});
}
const wo=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);water(0)});wo.observe(cv);
new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(cv);
if(!still){const loop=t=>{if(seen&&!document.querySelector('dialog[open]'))water(t);requestAnimationFrame(loop)};requestAnimationFrame(loop)}

// 함께하는 호수
let full=false;
async function lake(){
  try{const j=await api('lake');people=j.people;today=j.day}catch(e){return}
  if(me&&count()&&!people.some(p=>p.n===me.nick))people.push({n:me.nick,d:Object.keys(days()).map(Number)});
  const t=people.filter(p=>p.d.includes(today)).length,all=people.reduce((a,p)=>a+p.d.length,0);
  $('sum').textContent=!people.length?(today<1?'1월 1일, 첫 번째 빛이 켜져요.':'첫 번째 빛을 기다리고 있어요.'):`지금까지 ${people.length}명이 별 ${all}개를 밝혔어요.`+(today>=1&&today<=7&&t?` 오늘은 ${t}명이 함께했어요.`:'');
  folk();draw();
}
function folk(){
  const l=full?people:people.slice(0,30);$('folk').replaceChildren(...l.map(p=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('em');a.textContent=p.n;b.textContent=p.d.length===7?'완주 ★':`★ ${p.d.length}`;li.append(a,b);return li}));
  $('all').hidden=full||people.length<=30;
}
$('all').onclick=()=>{full=true;folk()};

// 미트라 시간표
const ko=t=>{const [h,m]=t.split(':').map(Number);return (h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(m?` ${m}분`:'')};
async function timetable(){
  try{rooms=(await api('rooms')).rooms}catch(e){if(!rooms)$('list').innerHTML='<li>시간표를 불러오지 못했어요. 조금 뒤에 다시 열어 주세요.</li>';return}
  if(!rooms.length){$('list').innerHTML='<li>시간은 곧 공지할게요.</li>';return}
  const k=new Date(Date.now()+324e5),mins=k.getUTCHours()*60+k.getUTCMinutes(),live=today>=1&&today<=7;
  const diff=r=>{const [h,m]=r.t.split(':');return h*60+ +m-mins},next=live?rooms.find(r=>diff(r)>-30):null;
  $('list').replaceChildren(...rooms.map(r=>{
    const li=document.createElement('li'),t=document.createElement('time'),d=document.createElement('div'),s=document.createElement('small'),a=document.createElement('a');
    t.textContent=r.t;d.textContent=r.n+' 미트라';const x=diff(r);s.textContent=r===next?(x<=0?'지금 진행하고 있어요':x<=60?`${x}분 뒤에 시작해요`:ko(r.t)+'에 시작해요'):live?ko(r.t):'1월 1일부터 매일 '+ko(r.t);d.append(s);
    a.className='btn';a.href=r.u;a.target='_blank';a.rel='noopener';a.textContent='입장하기';a.setAttribute('aria-label',`${ko(r.t)} ${r.n} 미트라 줌 방 입장하기`);a.onclick=()=>{away=Date.now()};
    if(r===next)li.className='next';li.append(t,d,a);return li}));
}
// 줌에 다녀오면 기록하기를 권한다
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;timetable();lake();
  if(away&&Date.now()-away>3e5&&me&&today>=1&&today<=7&&!days()[today]&&!document.querySelector('dialog[open]')){pick=today;how='미트라';record()}
  if(Date.now()-away>3e5)away=0;
});

// 들어오기
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('fJoin').onsubmit=async e=>{
  e.preventDefault();const er=e.target.querySelector('.err'),b=e.target.querySelector('.btn');er.textContent='';b.disabled=true;
  try{const j=await api('join',{nick:$('nick').value,pin:$('num').value});me={token:j.token,nick:j.nick,days:j.days};today=j.day;keep();$('num').value='';shut($('dJoin'));draw();if(nextDay())begin(nextDay())}
  catch(x){er.textContent=x.message}b.disabled=false;
};
$('who').onclick=()=>{if($('who').dataset.sure){me=null;keep();draw();delete $('who').dataset.sure}else{$('who').dataset.sure=1;$('who').textContent='한 번 더 누르면 이 휴대폰에서 나가요';setTimeout(()=>{delete $('who').dataset.sure;draw()},4000)}};
$('go').onclick=()=>count()===7?cert():!me?open($('dJoin')):today<1?sync(false):nextDay()?begin(nextDay()):gift(Math.max(...Object.keys(days())));
$('sky').onclick=e=>{const b=e.target.closest('.star');if(!b)return;const d=+b.dataset.d;if(days()[d])gift(d);else if(d>today){$('msg').innerHTML=`<b>${d}일차 별은 1월 ${d}일에 열려요</b><br>그날 만나요.`}else if(!me)open($('dJoin'));else begin(d)};

// 하루 순서
const chips=(id,name)=>{$(id).innerHTML=MOOD.map(m=>`<label><input type="radio" name="${name}" value="${m}"><span>${m}</span></label>`).join('')};chips('cBefore','b');chips('cAfter','a');
const val=n=>document.querySelector(`input[name=${n}]:checked`)?.value||'';
function begin(d){pick=d;before='';document.querySelectorAll('#cBefore input').forEach(i=>i.checked=false);$('hDay').textContent=`${d}일차, ${GIFT[d-1][0]}`;open($('dDay'))}
const leave=h=>{before=val('b');how=h;shut($('dDay'))};
$('mRoom').onclick=()=>{leave('미트라');$('rooms').scrollIntoView({behavior:still?'auto':'smooth'})};
$('mSelf').onclick=()=>{leave('화면');sync(true)};$('mFilm').onclick=()=>{leave('영상');film(true)};$('mDone').onclick=()=>{leave('따로');record()};
$('practice').onclick=()=>sync(false);$('film').onclick=()=>film(false);
function film(rec){$('tube').innerHTML='<iframe title="소울싱크 명상 영상" src="https://www.youtube-nocookie.com/embed/6ejGSGlnxPE?playsinline=1" style="width:100%;height:100%;border:0" allow="autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';$('filmEnd').onclick=()=>{shut($('dFilm'));if(rec)record()};open($('dFilm'))}
$('dFilm').addEventListener('close',()=>{$('tube').innerHTML=''});
function record(){document.querySelectorAll('#cAfter input').forEach(i=>i.checked=false);$('note').value=days()[pick]?.note||'';$('fRec').querySelector('.err').textContent='';open($('dRec'))}
$('fRec').onsubmit=async e=>{
  e.preventDefault();const er=e.target.querySelector('.err'),b=e.target.querySelector('.btn');er.textContent='';b.disabled=true;
  try{const j=await api('done',{day:pick,before,after:val('a'),note:$('note').value,how});me.days=j.days;today=j.day;keep();shut($('dRec'));bell('end');draw();lake();count()===7?cert():gift(pick)}
  catch(x){if(x.status===401){me=null;keep();draw();shut($('dRec'));open($('dJoin'))}else er.textContent=x.message}b.disabled=false;
};

// 소리: 무음 모드에서도 들리도록 오디오 요소로 재생
const SR=22050,snd={};try{navigator.audioSession.type='playback'}catch(e){}
function wav(sec,fn){const n=SR*sec|0,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,fn(i/SR)))*32000,true);return new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})))}
const Q=2*Math.PI,bowl=(f,g,k)=>u=>u<0?0:g*Math.min(1,u*40)*Math.exp(-u*k)*(Math.sin(Q*f*u)+.5*Math.sin(Q*f*1.006*u)+.3*Math.sin(Q*f*2.71*u)*Math.exp(-u*2));
function sounds(){if(snd.in)return;const e=[523.3,659.3,784].map(f=>bowl(f,.22,1));
  snd.in=wav(2.4,bowl(392,.2,1.6));snd.out=wav(2.4,bowl(293.7,.2,1.6));snd.step=wav(4,bowl(196,.42,.8));snd.end=wav(4,t=>e[0](t)+e[1](t-.25)+e[2](t-.5));
  snd.bed=wav(8,t=>Math.sin(Math.PI*t/8)**2*(.06*Math.sin(Q*146.8*t)+.05*Math.sin(Q*220*t)+.03*Math.sin(Q*293.7*t)));snd.bed.loop=true}
function bell(k){sounds();const a=snd[k];a.currentTime=0;a.play().catch(()=>{})}
function unlock(){sounds();for(const k of['in','out','step','end']){const a=snd[k];a.muted=true;a.play().then(()=>{a.pause();a.currentTime=0;a.muted=false}).catch(()=>{a.muted=false})}}

// 화면 따라 하기
let st=null,tm=0,lock=null;
async function awake(){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}
function sync(rec){unlock();snd.bed.play().catch(()=>{});st={rec,i:0,n:0,pause:false,left:0};awake();open($('dSync'));setTimeout(step,300)}
function step(){
  if(!st)return;clearTimeout(tm);const s=STEP[st.i];st.n=0;st.left=s[5];$('sName').textContent=`${st.i+1}단계. ${s[0]}`;$('say').textContent=s[2];$('sNext').textContent=st.i===5?'마치기':'다음 단계';
  $('dots').innerHTML='<i></i>'.repeat(s[3]);$('cue').textContent='';orb(.45,1);bell('step');tm=setTimeout(beat,5000);
}
const orb=(s,t)=>{$('orb').style.setProperty('--t',t+'s');$('orb').style.setProperty('--s',s)};
function beat(){
  if(!st||st.pause)return;const s=STEP[st.i];
  if(!s[3]){if(st.left<=0)return forward();const up=(s[5]-st.left)/6%2<1;orb(up?1.25:.85,6);$('cue').textContent='';st.left-=6;tm=setTimeout(beat,6000);return}
  if(st.n>=s[3])return forward();
  $('cue').textContent='들이쉬고';orb(1.1,s[4]);bell('in');
  tm=setTimeout(()=>{if(!st||st.pause)return;$('cue').textContent=st.i===1?'음~':st.i===3?'아함~':'내쉬고';orb(.45,s[5]);bell('out');tm=setTimeout(()=>{if(!st)return;$('dots').children[st.n]?.classList.add('on');st.n++;beat()},s[5]*1000)},s[4]*1000);
}
function forward(){if(!st)return;if(st.i<5){st.i++;step()}else{const r=st.rec;bell('end');stop();shut($('dSync'));if(r)record();else{$('msg').innerHTML='<b>연습을 마쳤어요</b><br>1월 1일부터 매일 별을 밝혀요.';if(today>=1)draw();scrollTo({top:0,behavior:'smooth'})}}}
function stop(){st=null;clearTimeout(tm);snd.bed?.pause();lock?.release?.().catch(()=>{});lock=null;$('sPause').textContent='잠시 멈춤'}
$('sNext').onclick=()=>{if(st){st.pause=false;$('sPause').textContent='잠시 멈춤';forward()}};
$('sPause').onclick=()=>{if(!st)return;st.pause=!st.pause;clearTimeout(tm);$('sPause').textContent=st.pause?'이어서 하기':'잠시 멈춤';if(st.pause){snd.bed.pause();$('cue').textContent='잠시 쉬어요'}else{snd.bed.play().catch(()=>{});beat()}};
$('dSync').addEventListener('close',()=>st&&stop());

// 카드와 증서
let shot=null,fname='';
const logo=new Image();logo.src='logo.png';
function wrap(c,t,x,y,w,lh){let l='';for(const word of t.split(' ')){const z=l?l+' '+word:word;if(c.measureText(z).width>w&&l){c.fillText(l,x,y);y+=lh;l=word}else l=z}c.fillText(l,x,y);return y+lh}
async function paint(d){
  const F='"Noto Sans KR",sans-serif',nick=me.nick;$('pic').removeAttribute('src');shot=null;
  try{await Promise.race([Promise.all([document.fonts.load('700 50px "Noto Sans KR"',GIFT.flat().join('')+nick+'소울싱크 페스타 완주 증서'),document.fonts.load('400 40px "Noto Sans KR"',GIFT.flat().join('')+'님은 년 월 일부터 일까지 매일 밝혀 일곱 별을 모두 이었습니다 일차'),logo.decode()]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  const k=document.createElement('canvas');k.width=1080;k.height=1350;const c=k.getContext('2d'),full=d===0,n=full?7:Object.keys(days()).filter(x=>x<=d).length;
  let g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,'#0b1420');g.addColorStop(.6,'#27405a');g.addColorStop(1,full?'#e8a86a':'#4d6076');c.fillStyle=g;c.fillRect(0,0,1080,1350);
  if(full){g=c.createLinearGradient(0,300,0,880);g.addColorStop(0,'#e8a86a00');g.addColorStop(1,'#ffd98a');c.fillStyle=g;c.globalAlpha=.55;c.fillRect(0,300,1080,580);c.globalAlpha=1}
  c.fillStyle='#1c3448';c.beginPath();c.moveTo(0,830);c.quadraticCurveTo(270,740,540,820);c.quadraticCurveTo(810,770,1080,810);c.lineTo(1080,1350);c.lineTo(0,1350);c.fill();
  g=c.createLinearGradient(0,860,0,1350);g.addColorStop(0,'#1f3a50');g.addColorStop(1,'#121e2c');c.fillStyle=g;c.fillRect(0,860,1080,490);
  const X=p=>110+p[0]*8.6,Y=p=>150+p[1]*5.4,lit=i=>full||(days()[i+1]&&i+1<=d);
  c.strokeStyle='#ffe9a0';c.lineWidth=3;POS.forEach((p,i)=>{const j=i===6?3:i+1;c.globalAlpha=lit(i)&&lit(j)?.85:.14;c.beginPath();c.moveTo(X(p),Y(p));c.lineTo(X(POS[j]),Y(POS[j]));c.stroke()});c.globalAlpha=1;
  POS.forEach((p,i)=>{const on=lit(i),big=!full&&i+1===d,r=big?62:34,x=X(p),y=Y(p);if(on){const h=c.createRadialGradient(x,y,0,x,y,r*2);h.addColorStop(0,'#ffe9a0aa');h.addColorStop(1,'#ffe9a000');c.fillStyle=h;c.fillRect(x-r*2,y-r*2,r*4,r*4)}c.fillStyle=on?'#ffe9a0':'#5f7287';c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);c.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);c.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);c.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);c.fill()});
  c.textAlign='center';c.fillStyle='#fffff2';
  if(full){c.font='700 40px '+F;c.fillStyle='#ffe9a0';c.fillText('소울싱크 페스타 2027 완주 증서',540,945);c.fillStyle='#fffff2';c.font='700 68px '+F;c.fillText(nick+' 님',540,1035);c.font='400 37px '+F;wrap(c,'소울싱크로 일곱 별을 모두 밝혀 하나의 별자리를 이었습니다.',540,1100,800,54)}
  else{c.fillStyle='#ffe9a0';c.font='700 54px '+F;c.fillText(GIFT[d-1][0],540,955);c.fillStyle='#fffff2';c.font='500 42px '+F;const y=wrap(c,GIFT[d-1][1],540,1030,840,62);c.fillStyle='#c3cfda';c.font='400 32px '+F;c.fillText(`${nick} 님의 ${d}일차 · 소울싱크 페스타 2027`,540,y+14)}
  if(logo.naturalWidth)c.drawImage(logo,430,1222,220,88);
  $('pic').src=k.toDataURL('image/png');fname=full?'소울싱크 페스타 완주 증서.png':`소울싱크 ${d}일차 카드.png`;shot=await new Promise(r=>k.toBlob(r,'image/png'));
}
function gift(d){const n=count();$('hGift').textContent=GIFT[d-1][0]+'이 켜졌어요';$('gSub').textContent=n===7?'일곱 별이 모두 이어졌어요.':`지금까지 별 ${n}개를 밝혔어요.`;$('gNote').textContent='';$('gCert').hidden=n<7;open($('dGift'));paint(d)}
function cert(){$('hGift').textContent='7일을 모두 마쳤어요';$('gSub').textContent='일곱 별이 하나의 별자리로 이어졌어요.';$('gNote').textContent='';$('gCert').hidden=true;open($('dGift'));paint(0)}
$('gCert').onclick=cert;
$('gSave').onclick=async()=>{
  if(!shot){$('gNote').textContent='카드를 그리고 있어요. 잠시 뒤에 눌러 주세요.';return}
  const f=new File([shot],fname,{type:'image/png'});
  if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(shot);a.download=fname;a.click();$('gNote').textContent='저장이 안 되면 카드 그림을 길게 눌러 저장해 주세요.';
};

draw();timetable();lake();
if(me)api('me').then(j=>{me.days=j.days;today=j.day;keep();draw()}).catch(e=>{if(e.status===401){me=null;keep();draw()}});
setInterval(()=>{if(!document.hidden){lake();timetable()}},60000);
}
