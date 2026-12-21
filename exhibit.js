(()=>{
const {base,best,pr,bands}=resultsData;
const tr=(a,b)=>en?b:a, pct=x=>(x*100).toFixed(2);
// Display targets live in the hero. Only metrics.js supplies measured values.
const targets=[...document.querySelectorAll('#glance [data-key]')].map(el=>({
  key:el.dataset.key, value:el.querySelector('b').textContent
}));
const samples={mIoU:['0563','seg'],mAP:['0276','det'],NDS:['0781','det'],AMOTA:['0519','joint']};
const categories={car:'汽车',truck:'卡车',bus:'公交车',trailer:'拖车',construction_vehicle:'工程车',pedestrian:'行人',motorcycle:'摩托车',bicycle:'自行车',traffic_cone:'交通锥',barrier:'护栏',driveable_surface:'可行驶区域',other_flat:'其他平面',sidewalk:'人行道',terrain:'地形',manmade:'人造结构',vegetation:'植被'};
const name=k=>tr(categories[k],k.replaceAll('_',' '));
const val=x=>x.toLocaleString('en-US');
let scene=0,mode='compare',kind='ap',expanded=false;
const dialog=$('#inspector');
function choose(el,i){
  [...el.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
}
function gallery(){
  $('#plates').innerHTML=galleryFrames.map(([id,i,city],n)=>`<button class="tile" data-i="${n}" ${n>=6&&!expanded?'hidden':''}><img loading="lazy" src="scenes/${id}.webp" width="640" height="360" alt=""><span><b>${scenes[n][+en]}</b><small>${city.startsWith('boston')?'BOS':'SGP'} / ${id}</small></span></button>`).join('');
  $('#more').textContent=expanded?tr('收起图集 −','Show fewer −'):tr('查看全部 10 个场景 ＋','View all 10 scenes ＋');
  $('#more').setAttribute('aria-expanded',String(expanded));
}
$('#more').onclick=()=>{expanded=!expanded; gallery()};
$('#plates').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  openFrame(+b.dataset.i,'compare');
};
function openFrame(i,layer){
  scene=i; mode=layer; film.pause(); showFrame(); dialog.showModal();
}
function showFrame(){
  const [id,i,city,points,count,det,tracks]=galleryFrames[scene];
  $('#frameName').textContent='E50  /  '+scenes[scene][+en]+'  /  '+id+'  ·  '+String(i+1).padStart(2,'0')+' / 40';
  $('#overlay').hidden=mode!=='compare';
  $('#nowImg').src='scenes/'+id+'-'+(mode==='compare'?'joint':mode)+'.webp';
  $('#nowImg').alt=tr('场景 ','Scene ')+id+' · '+mode;
  $('#thenImg').src='scenes/'+id+'-single.webp';
  $('#frameData').textContent=tr('当前帧 '+val(points)+' 个点　·　'+count+' 帧输入　·　'+det+' 个高分框　·　'+tracks+' 条已确认轨迹',val(points)+' points  ·  '+count+' scans  ·  '+det+' strong boxes  ·  '+tracks+' confirmed tracks');
  $('#frameInfo').textContent=({raw:tr('当前帧激光雷达扫描','Current LiDAR scan'),seg:tr('16 类逐点语义预测','16-class semantic predictions'),det:tr('显示分数 ≥ 0.45 的框，标签为类别和分数','Boxes ≥ 0.45 · class and score'),joint:tr('已确认目标 · ID 与速度（m/s）','Confirmed tracks · ID and speed (m/s)'),compare:tr('拖动对比两版 E50 的已确认轨迹','Drag to compare confirmed E50 tracks')})[mode];
  for(const b of $('#frameModes').children)b.setAttribute('aria-pressed',String(b.dataset.layer===mode));
}
$('#frameModes').onclick=e=>{if(e.target.dataset.layer){mode=e.target.dataset.layer;showFrame()}};
$('#swipe').oninput=e=>$('#split').style.setProperty('--position',e.target.value+'%');
function move(d){scene=(scene+d+10)%10;showFrame()}
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
$('#closeFrame').onclick=()=>dialog.close();
dialog.onkeydown=e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()};
function scores(){
 const titles=tr(['语义分割','三维检测','检测综合评分','在线跟踪'],
                 ['Segmentation','3D detection','Detection score','Online tracking']);
 $('#objectives').innerHTML=targets.map(({key,value},i)=>{
   const [id,layer]=samples[key], n=galleryFrames.findIndex(f=>f[0]===id);
   const caption=tr('E50 样例','E50 sample')+' · '+id;
   return `<div class="objective"><div>${titles[i]} · ${key}</div>
     <p><span>${tr('目标','Target')}</span><b>${value}<small>%</small></b></p>
     <button class="tile" data-frame="${n}" data-mode-key="${layer}" aria-haspopup="dialog">
       <img src="scenes/${id}-${layer}.webp" width="1600" height="900" loading="lazy" alt="${scenes[n][+en]}">
       <span>${caption}<small aria-hidden="true">↗</small></span>
     </button></div>`;
 }).join('');
 const rows=best.main.map((v,i)=>{
   const a=base.main[i];
   return [targets[i].key,titles[i],pct(a)+'%',pct(v)+'%',(v>a?'+':'')+pct(v-a)+' pp'];
 });
 // TP error order in the public metrics export is mATE, mASE, mAOE, mAVE, mAAE.
 const single=base.errors[3],multi=best.errors[3];
 const velocity=v=>v.toFixed(3)+' m/s';
 const drop=((1-multi/single)*100).toFixed(1)+'%';
 rows.push(['mAVE',tr('速度误差','Velocity error'),velocity(single),velocity(multi),'−'+drop]);
 $('#scores tbody').innerHTML=rows.map(([key,label,a,b,delta])=>
   `<tr><th scope="row">${key} <span>${label}</span></th><td>${a}</td>
     <td><strong>${b}</strong></td><td>${delta}</td></tr>`
 ).join('');
 $('#velocityDrop').textContent=drop;
 $('#velocityBars').innerHTML=[single,multi].map((v,i)=>
   `<div><span>${tr(['单帧','多帧'],['Single','Multi'])[i]} E50</span><b>${velocity(v)}</b>
     <i aria-hidden="true" style="width:${100*v/single}%"></i></div>`
 ).join('');
 const reduction=velocity(single-multi);
 $('#velocityNote').textContent=tr('平均速度误差减少 '+reduction,'Mean velocity error fell by '+reduction);
}
$('#objectives').onclick=e=>{
  const b=e.target.closest('button[data-frame]');
  if(b)openFrame(+b.dataset.frame,b.dataset.modeKey);
};
function compare(){
 choose($('#classModes'),['ap','iou','amota'].indexOf(kind));
 $('#byClass').innerHTML=Object.keys(best[kind]).sort((a,b)=>best[kind][b]-best[kind][a]).map(k=>{
  const a=base[kind][k],b=best[kind][k];
  return `<div class="pair"><b>${name(k)}</b><div><i style="width:${100*a}%"></i><i style="width:${100*b}%"></i></div><small>${pct(a)}</small><strong>${pct(b)}</strong><em class="${b<a?'down':''}">${b>a?'+':''}${pct(b-a)}</em></div>`;
 }).join('');
}
$('#classModes').onclick=e=>{if(e.target.dataset.type){kind=e.target.dataset.type;compare()}};
function precision(){
 const el=$('#pr'), data=pr[$('#category').value+':'+$('#distance').value.split(' ')[0]];
 const W=Math.max(210,el.clientWidth),H=235,left=45,end=W-19,bot=H-35;
 const x=i=>left+i*(end-left)/(data.length-1),y=v=>bot-v*(bot-23);
 const pts=data.map((v,i)=>x(i)+','+y(v)).join(' ');
 let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr('E50 精确率与召回率','E50 precision and recall')}"><defs><linearGradient id="prFill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#007e70" stop-opacity=".22"/><stop offset="1" stop-color="#007e70" stop-opacity="0"/></linearGradient></defs>`;
 for(let i=0;i<=100;i+=25){
   svg+=`<path d="M${left} ${y(i/100)}H${end}" stroke="currentColor" opacity=".23" stroke-dasharray="3 4"/><text x="${left-7}" y="${y(i/100)+4}" text-anchor="end">${i}%</text><text x="${x(i)}" y="${bot+24}" text-anchor="middle">${i}%</text>`;
 }
 svg+=`<polygon points="${left},${bot} ${pts} ${end},${bot}" fill="url(#prFill)"/><polyline points="${pts}" fill="none" stroke="#007e70" stroke-width="2.5" stroke-linejoin="round"/>`;
 el.innerHTML=svg+'</svg><div class="probe"></div>';
 const probe=el.lastChild;
 el.onpointermove=el.onpointerdown=e=>{
   const i=Math.max(0,Math.min(data.length-1,Math.round((e.clientX-el.getBoundingClientRect().left-left)/(end-left)*(data.length-1))));
   probe.style.left=x(i)+'px';probe.style.top=y(data[i])+'px';probe.dataset.side=x(i)>W*.57?'left':'right';
   probe.textContent='R '+i+'% · P '+pct(data[i])+'%';
   probe.style.display='block';
 };
 el.onpointerleave=()=>probe.style.display='none';
}
$('#category').onchange=$('#distance').onchange=precision;
function detail(){
 const c=$('#category'),k=c.value||'car';
 c.innerHTML=Object.keys(best.ap).map(key=>`<option value="${key}">${name(key)}</option>`).join('');c.value=k;
 $('#rangePlot').innerHTML=bands.map((v,i)=>`<div><strong>${pct(v)}%</strong><i style="height:${v*100}%"></i><span>${['0–20 m','20–40 m','≥ 40 m'][i]}</span></div>`).join('');
 for(const [target,key,names] of [['#errorPlot','errors',['mATE · m','mASE','mAOE · rad','mAVE · m/s','mAAE']],['#trackPlot','track',['AMOTP · m','ID Switch',tr('误检 FP','False positives'),tr('漏检 FN','False negatives')]]]){
    $(target).innerHTML=names.map((label,i)=>{
      let a=base[key][i],b=best[key][i],d=(b/a-1)*100;
      const fmt=v=>v>=1.5?val(v):v.toFixed(3);
      return `<div class="err"><b>${label}</b><span>${fmt(a)} → ${fmt(b)}</span><em class="${d>0?'down':''}">${d>0?'+':''}${d.toFixed(1)}%</em><div><i style="width:${100*a/Math.max(a,b)}%"></i><i style="width:${100*b/Math.max(a,b)}%"></i></div></div>`
    }).join('');
 }
 precision();
}
function update(){buildMatrix();gallery();scores();compare();detail();if(dialog.open)showFrame()}
let row=1,col=1;
const classes=Object.keys(best.iou);
function buildMatrix(){
 const options=classes.map((k,i)=>'<option value="'+i+'">'+name(k)+'</option>');
 $('#truth').innerHTML=options.join('');
 $('#matrix').innerHTML='<i></i>'+classes.map((_,j)=>'<small>'+(j+1)+'</small>').join('')+confusion.map((r,i)=>{
  const sum=r.reduce((a,b)=>a+b,0);
  return '<small>'+name(classes[i])+'</small>'+r.map((v,j)=>{
    const p=v/sum;
    return '<button data-row="'+i+'" data-col="'+j+'" aria-label="'+name(classes[i])+' → '+name(classes[j])+' '+pct(p)+'%" style="background:rgba(0,113,96,'+(0.04+0.96*p)+')"></button>'
  }).join('')
 }).join('');
 inspectCell(row,col)
}
function inspectCell(i,j){
 row=i;col=j;$('#truth').value=i;
 const r=confusion[i],sum=r.reduce((a,b)=>a+b,0);
 for(const b of $('#matrix').querySelectorAll('button'))b.tabIndex=-1;
 const active=$('#matrix button[data-row="'+i+'"][data-col="'+j+'"]');
 active.tabIndex=0;
 $('#focusCell').innerHTML='<strong>'+name(classes[i])+' → '+name(classes[j])+'</strong><b>'+pct(r[j]/sum)+'%</b><small>'+val(r[j])+' / '+val(sum)+tr(' 个点',' points')+'</small>';
 $('#confused').innerHTML='<small>'+tr('该类别最常见的三种误分','Top three errors for this class')+'</small>'+r.map((v,k)=>[v,k]).filter(x=>x[1]!==i).sort((a,b)=>b[0]-a[0]).slice(0,3).map(([v,k])=>'<button data-c="'+k+'">'+name(classes[k])+'<span>'+pct(v/sum)+'%</span></button>').join('');
}
$('#matrix').onclick=e=>{if(e.target.dataset.row)inspectCell(+e.target.dataset.row,+e.target.dataset.col)};
$('#matrix').onkeydown=e=>{
 const v={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
 if(v){e.preventDefault();inspectCell((row+v[0]+16)%16,(col+v[1]+16)%16);$('#matrix [tabindex="0"]').focus()}
};
$('#truth').onchange=e=>inspectCell(+e.target.value,+e.target.value);
$('#confused').onclick=e=>{let b=e.target.closest('button');if(b)inspectCell(row,+b.dataset.c)};
$('#mobileNav').onclick=()=>$('#mobileNav').setAttribute('aria-expanded',String($('nav').classList.toggle('show')));
$('nav').onclick=()=>{$('nav').classList.remove('show');$('#mobileNav').setAttribute('aria-expanded','false')};
window.addEventListener('langchange',update);
new ResizeObserver(precision).observe($('#pr'));
update();
})();
