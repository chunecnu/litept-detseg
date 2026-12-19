const $ = s => document.querySelector(s);
const film = $('#film'), list = $('#list'), play = $('#play');
const scenes = [
 ['变道与排队','Lane change'], ['右转过桥','Bridge turn'], ['路口行人','Crossing pedestrians'],
 ['红灯与公交车','Bus at a light'], ['高架桥下','Under the flyover'], ['停车场与摩托车','Parking lot'],
 ['雨中半挂车','Truck in rain'], ['公交车与行人','Bus and pedestrians'], ['驶上桥面','Bridge approach'], ['路口左转','Left turn']
];
let chapter = -1;
scenes.forEach(([zh,en],i)=>{
  const button = document.createElement('button');
  const time = document.createElement('time');
  time.textContent = '0'+Math.floor(i/3)+':'+['00','20','40'][i%3];
  const title = document.createElement('span');
  title.textContent = zh;
  title.dataset.en = en;
  button.append(time,title);
  list.append(button);
  button.onclick = () => start(i*20);
});
function highlight(i) {
  if(i===chapter) return;
  chapter=i;
  const btn=list.children[i];
  for(const b of list.children) {
    b.classList.toggle('active',b===btn);
    b.setAttribute('aria-current',String(b===btn));
  }
  if(list.scrollWidth>list.clientWidth){
    list.scrollLeft+=btn.getBoundingClientRect().left-list.getBoundingClientRect().left-12;
  }
}
function start(at) {
  film.controls=true;
  if(at!==undefined) film.currentTime=at;
  film.play().catch(()=>{film.controls=true;play.hidden=true});
}
play.hidden=false;
film.controls=false;
play.onclick=()=>start();
film.onplay=()=>{ play.hidden=true; film.controls=true };
film.onended=()=>{play.hidden=false;film.controls=false};
film.onerror=()=>{play.hidden=true;film.controls=true};
$('#watch').onclick=()=>start();
film.ontimeupdate=()=>highlight(Math.min(9,Math.floor(film.currentTime/20)));
highlight(0);
const layers=[...document.querySelectorAll('[data-mode]')];
let layer='joint',en=false;
function changeLayer(name){
  layer=name;
  for(const b of layers) b.setAttribute('aria-pressed',String(b.dataset.mode===name));
  $('#scan').src=name+'.webp?v=50';
  $('#scan').alt='nuScenes 0563 · '+layers.find(b=>b.dataset.mode===name).textContent;
}
for(const b of layers) b.onclick=()=>changeLayer(b.dataset.mode);
const copy=document.querySelectorAll('[data-en]');
for(const el of copy) el.dataset.zh=el.textContent;
function language(useEnglish) {
  en=useEnglish;
  const lng = en?'en':'zh';
  document.documentElement.lang = en?'en':'zh-CN';
  document.title='LitePT-DetSeg · '+(en?'Multi-frame LiDAR perception':'多帧激光雷达联合感知平台');
  $('#lang').textContent=en?'中文':'EN';
  for(const el of copy) el.textContent=el.dataset[lng];
  $('#compact').srcset='flow-'+lng+'-mobile.svg?v=2';
  $('#flow').src=$('#openSvg').href='flow-'+lng+'.svg?v=2';
  $('#flow').alt=en?'LiDAR frames, LitePT-S, point segmentation, BEV detection, tracking and ROS 2':'多帧输入、LitePT-S、点级分割与 BEV 检测、在线跟踪和 ROS 2 发布';
  changeLayer(layer);
  window.dispatchEvent(new Event('langchange'));
}
$('#lang').onclick=()=>{
  language(!en);
  try{localStorage.setItem('litept-language',en?'en':'zh')}catch{}
};
try{if(localStorage.getItem('litept-language')==='en') language(true)}catch{}
const topics=[...document.querySelectorAll('.method-tabs button')];
function showTopic(active){
  for(const topic of topics){
    topic.setAttribute('aria-pressed', String(topic===active));
    document.getElementById(topic.getAttribute('aria-controls')).hidden=topic!==active;
  }
}
for(const topic of topics) topic.onclick=()=>showTopic(topic);
showTopic(topics[0]);
