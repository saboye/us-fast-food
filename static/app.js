const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-US'), fixed=n=>n.toFixed(1);
function esc(s){const node=document.createElement('span');node.textContent=s;return node.innerHTML}
const state=$('state'),brand=$('brand'),mode=$('mode'),colocMetric=$('coloc-metric');
const brandCodes=Object.keys(names);
const byName={},byCode={};
for(const s of states){
  state.add(new Option(s.name,s.state));byName[s.name]=byCode[s.state]=s;
  s.y=s.obesity_pct_20plus;s.pop=s.population_2007;
}
for(const [b,label] of Object.entries(names))brand.add(new Option(label,b));
const map=L.map('map',{zoomSnap:0.1,zoomDelta:1,minZoom:2,maxZoom:17,scrollWheelZoom:false,zoomAnimation:false});
map.attributionControl.addAttribution('Natural Earth');
const osmTiles=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'});
function osmLink(lat,lon,zoom=16){return '<br><a href="https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map='+zoom+'/'+lat+'/'+lon+'" target="_blank" rel="noopener">Open in OpenStreetMap ↗</a>'}
const polygons={},usa=[[24,-125],[50,-66]];
let filtered=[],visible=[],zipRows=[],sortKey='x',order=-1;
function focus(){
  const code=state.value;
  map.fitBounds(code==='AK'?[[54,-169],[72,-130]]:code==='HI'?[[18.8,-160.5],[22.6,-154.5]]:code?polygons[code].getBounds():usa,{padding:[10,10]});
}
function selectState(code){
  state.value=code;refresh();focus();
}
L.geoJSON(geo,{onEachFeature(f,l){
  const s=byName[f.properties.name];
  polygons[s.state]=l;
  l.bindTooltip(()=>'<strong>'+s.name+'</strong><br>'+fmt(s.n)+' listings · '+fixed(s.x)+' per 100k<br>'+fixed(s.y)+'% obesity (20+)',{sticky:true});
  l.on('click',()=>selectState(s.state));
}}).addTo(map);
const dots=L.layerGroup().addTo(map);
function drawPoints(){
  dots.clearLayers();
  if(mode.value!=='dots')return;
  const groups=new Map(),size=map.getZoom()>11?12:32, bounds=map.getBounds();
  for(const p of filtered){
    const loc=[p[1],p[2]];
    if(!bounds.contains(loc))continue;
    const pt=map.latLngToContainerPoint(loc),key=Math.floor(pt.x/size)+','+Math.floor(pt.y/size);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(p);
  }
  for(const group of groups.values()){
    const p=group[0],n=group.length,loc=[1,2].map(k=>group.reduce((sum,v)=>sum+v[k],0)/n);
    const mark=L.circleMarker(loc,{radius:4+Math.log(n)*1.8,weight:1,color:'#111111',fillColor:'#f2c14e',fillOpacity:.88}).addTo(dots);
    mark.bindTooltip(n>1?fmt(n)+' listings':names[p[0]]+' · '+esc(p[3]));
    if(n>1&&map.getZoom()<17)mark.on('click',()=>map.setView(loc,Math.min(17,map.getZoom()+2)));
    else mark.bindPopup(group.map(v=>names[v[0]]+' · '+esc(v[3])+', '+esc(v[4])+osmLink(v[1],v[2])).join('<br><br>'),{maxHeight:200});
  }
}
map.on('moveend',drawPoints);
function drawMap(){
  const k=mode.value, dot=k==='dots',colors=k==='y'?['#2b2118','#5c3b20','#945824','#cc7d29','#f5b041']:['#2a2417','#574721','#8c6f28','#c79a2e','#f5ce5c'];
  if(dot&&!map.hasLayer(osmTiles))osmTiles.addTo(map);
  else if(!dot&&map.hasLayer(osmTiles))map.removeLayer(osmTiles);
  const vals=states.map(s=>s[k]).sort((a,b)=>a-b);
  for(const s of states){
    const level=[10,20,30,40].filter(j=>s[k]>vals[j]).length;
    const active=s.state===state.value;
    polygons[s.state].setStyle({fillColor:dot?'transparent':colors[level],fillOpacity:dot?0:(active||!state.value?1:.55),weight:active?2.5:1,color:active?'#fff1b5':dot?'#c79a2e':'#111111'});
    if(active)polygons[s.state].bringToFront();
  }
  $('legend').innerHTML=dot?'Gold circles group nearby listings over OpenStreetMap streets':fixed(vals[0])+' '+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+' '+fixed(vals[50])+' · State quintiles';
  $('hint').textContent=dot?'Select a circle to zoom or see its address.':'Select a state to explore it. Darker shades indicate higher values. Ties share a shade.';
  drawPoints();
}
function bars(id,entries,act,highlight){
  const el=$(id);el.replaceChildren();
  for(const [label,n,key] of entries){
    const btn=document.createElement('button');btn.className='bar'+(key===highlight?' chosen':'');
    btn.innerHTML='<span>'+fmt(n)+'</span>'+esc(label)+'<div><i style="width:'+100*n/Math.max(entries[0][1],1)+'%"></i></div>';
    btn.onclick=()=>act(key);el.append(btn);
  }
  if(!entries.length)el.textContent='No matching listings.';
}
function scatter(){
  const sum=f=>states.reduce((a,s)=>a+f(s),0),mx=sum(s=>s.x)/51,my=sum(s=>s.y)/51;
  const xx=sum(s=>(s.x-mx)**2),yy=sum(s=>(s.y-my)**2),xy=sum(s=>(s.x-mx)*(s.y-my));
  const r=xy/Math.sqrt(xx*yy),slope=xy/xx;
  const lo=Math.floor(Math.min(...states.map(s=>s.x))),hi=Math.ceil(Math.max(...states.map(s=>s.x)));
  const X=x=>54+560*(x-lo)/(hi-lo),Y=y=>258-14*(y-18);
  let svg='<svg viewBox="0 0 640 310" font-size="12" fill="#c9bfa8" aria-label="Scatterplot of listings per 100,000 residents and adult obesity prevalence"><text x="12" y="15">Obesity · ages 20+</text>';
  for(let y=18;y<=34;y+=4)svg+='<path stroke="#2c2618" d="M54 '+Y(y)+'h560"/><text x="17" y="'+(Y(y)+4)+'">'+y+'%</text>';
  for(let i=0;i<=5;i++)svg+='<text text-anchor="middle" x="'+(54+i*112)+'" y="277">'+fixed(lo+i*(hi-lo)/5)+'</text>';
  svg+='<text x="334" y="302" text-anchor="middle">Listings per 100,000 residents</text><path stroke="#f5c84c" stroke-width="2.5" d="M54 '+Y(my+slope*(lo-mx))+'L614 '+Y(my+slope*(hi-mx))+'"/>';
  for(const s of [...states].sort((a,b)=>Number(a.state===state.value)-Number(b.state===state.value))){
    const active=s.state===state.value;
    svg+='<circle data-code="'+s.state+'" cx="'+X(s.x)+'" cy="'+Y(s.y)+'" r="'+(active?8:5.5)+'" stroke="'+(active?'#d4a738':'#151515')+'" fill="'+(active?'#fff0a6':'#d4a738')+'" opacity=".92"><title>'+s.name+' · '+fixed(s.x)+' per 100k · '+fixed(s.y)+'%</title></circle>';
    if(active)svg+='<text x="'+X(s.x)+'" y="'+(Y(s.y)-12)+'" text-anchor="middle" fill="#fff0a6">'+s.state+'</text>';
  }
  $('scatter').innerHTML=svg+'</svg>';
  $('scatter').querySelectorAll('circle').forEach(c=>c.onclick=()=>selectState(c.dataset.code));
  $('coef').textContent='Pearson r = '+r.toFixed(3);
  $('chartnote').textContent=(names[brand.value]||'All chains')+' · 50 states + DC · State selection highlights one point.';
  $('story').textContent=(Math.abs(r)<.1?'Little linear association':(r>0?'Positive':'Negative')+' linear association')+' across areas. The fitted line explains '+fixed(100*r*r)+'% of the variation in state estimates. This does not show that eating at these chains causes obesity.';
  return r;
}
function renderHotspots(){
  const code=state.value,b=brand.value,local=byCode[code];
  const byZip=new Map();
  for(const p of filtered){
    const key=p[6]+'|'+p[5];
    let z=byZip.get(key);
    if(!z){z={zip:p[6],state:p[5],listings:0,chains:{},cities:{},lat:0,lon:0};byZip.set(key,z)}
    z.listings++;z.lat+=p[1];z.lon+=p[2];
    z.chains[p[0]]=(z.chains[p[0]]||0)+1;
    const city=p[4].trim();
    z.cities[city]=(z.cities[city]||0)+1;
  }
  zipRows=[...byZip.values()].map(z=>{
    const chainList=Object.entries(z.chains).sort((a,c)=>c[1]-a[1]);
    const topCity=Object.entries(z.cities).sort((a,c)=>c[1]-a[1])[0][0];
    return {zip:z.zip,state:z.state,city:topCity,listings:z.listings,chainCount:chainList.length,chainList,lat:z.lat/z.listings,lon:z.lon/z.listings};
  }).sort((a,c)=>c.listings-a.listings||c.chainCount-a.chainCount||a.zip.localeCompare(c.zip));
  const totalZips=zipRows.length,multiZips=zipRows.filter(z=>z.chainCount>=2).length;
  const maxChainZip=zipRows.reduce((best,z)=>!best||z.chainCount>best.chainCount||(z.chainCount===best.chainCount&&z.listings>best.listings)?z:best,null);
  const avgListings=totalZips?filtered.length/totalZips:0;
  $('zip-note').textContent=(local?.name||'United States')+' · '+(names[b]||'All 10 chains')+' · '+fmt(totalZips)+' active ZIP codes.';
  $('zip-stats').innerHTML=[
    ['Covered ZIPs',fmt(totalZips),local?local.name:'Across 50 states + DC'],
    ['Multi-chain ZIPs',totalZips?fixed(100*multiZips/totalZips)+'%':'0.0%',fmt(multiZips)+' ZIPs with 2+ chains'],
    ['Avg. listings / ZIP',avgListings.toFixed(2),'Among covered ZIPs'],
    ['Most chains in 1 ZIP',maxChainZip?maxChainZip.chainCount+' chains':'0',maxChainZip?maxChainZip.zip+' · '+maxChainZip.city+', '+maxChainZip.state:'No matching ZIPs']
  ].map(([l,v,t])=>'<div class="mini-card"><small>'+l+'</small><b>'+v+'</b><p>'+esc(t)+'</p></div>').join('');
  $('zip-body').innerHTML=zipRows.length?zipRows.slice(0,20).map((z,i)=>{
    const mix=z.chainList.slice(0,3).map(([c,n])=>'<span class="pill" title="'+esc(names[c])+'">'+c+' '+n+'</span>').join('')+(z.chainCount>3?'<span class="pill">+'+(z.chainCount-3)+'</span>':'');
    return '<tr><td><button data-zip="'+z.zip+'">'+z.zip+'</button></td><td>'+esc(z.city)+', '+z.state+'</td><td>'+fmt(z.listings)+'</td><td>'+z.chainCount+'</td><td>'+mix+'</td><td><button data-zidx="'+i+'">Locate</button></td></tr>';
  }).join(''):'<tr><td colspan="6">No matching ZIP codes.</td></tr>';
  renderColocation();
}
function renderColocation(){
  const code=state.value,b=brand.value,metric=colocMetric.value,local=byCode[code];
  const stateZips=new Map();
  for(const p of points){
    if(code&&p[5]!==code)continue;
    const key=p[6]+'|'+p[5];
    let set=stateZips.get(key);
    if(!set){set=new Set();stateZips.set(key,set)}
    set.add(p[0]);
  }
  const totalZips=stateZips.size;
  const brandZips={};for(const c of brandCodes)brandZips[c]=0;
  const pairMap=new Map();
  for(const set of stateZips.values()){
    const list=[...set].sort();
    for(const c of list)brandZips[c]++;
    for(let i=0;i<list.length;i++){
      for(let j=i+1;j<list.length;j++){
        const k=list[i]+'|'+list[j];
        pairMap.set(k,(pairMap.get(k)||0)+1);
      }
    }
  }
  const pairs=[];
  const lookup={};
  for(let i=0;i<brandCodes.length;i++){
    for(let j=i+1;j<brandCodes.length;j++){
      const a=brandCodes[i],c=brandCodes[j];
      const k=a<c?a+'|'+c:c+'|'+a;
      const shared=pairMap.get(k)||0;
      const union=brandZips[a]+brandZips[c]-shared;
      const jaccard=union?100*shared/union:0;
      const expected=totalZips?(brandZips[a]*brandZips[c])/totalZips:0;
      const lift=expected?shared/expected:0;
      const item={a,b:c,shared,jaccard,lift};
      lookup[a+'|'+c]=lookup[c+'|'+a]=item;
      if(shared>0&&(!b||a===b||c===b))pairs.push(item);
    }
  }
  const metricLabel={shared:'shared ZIPs',jaccard:'Jaccard overlap (%)',lift:'co-location lift (×)'}[metric];
  const val=p=>metric==='shared'?p.shared:metric==='jaccard'?p.jaccard:p.lift;
  pairs.sort((x,y)=>val(y)-val(x)||y.shared-x.shared);
  const topPairs=pairs.slice(0,8),maxVal=topPairs.length?Math.max(val(topPairs[0]),0.01):1;
  $('coloc-note').textContent=(local?.name||'National')+(b?' · Filtered to '+names[b]:' · All 10 chains')+' · Ranked by '+metricLabel+'.';
  $('coloc-bars').innerHTML=topPairs.length?topPairs.map(p=>{
    const primary=metric==='shared'?fmt(p.shared)+' ZIPs':metric==='jaccard'?fixed(p.jaccard)+'%':p.lift.toFixed(2)+'×';
    const hi=b&&(p.a===b||p.b===b)?' hi':'';
    return '<div class="coloc-row'+hi+'"><div class="meta"><strong>'+esc(names[p.a])+' + '+esc(names[p.b])+'</strong><span>'+primary+'</span></div><div class="sub">'+fmt(p.shared)+' shared ZIPs · '+fixed(p.jaccard)+'% overlap · '+p.lift.toFixed(2)+'× lift</div><div class="track"><i style="width:'+Math.min(100,100*val(p)/maxVal)+'%"></i></div></div>';
  }).join(''):'<p>No co-located chain pairs in this selection.</p>';
  if(topPairs.length){
    const top=topPairs[0];
    $('coloc-story').textContent=names[top.a]+' and '+names[top.b]+' lead by '+metricLabel+' in '+(local?.name||'the US')+' with '+fmt(top.shared)+' shared ZIP codes ('+fixed(top.jaccard)+'% overlap, '+top.lift.toFixed(2)+'× expected co-occurrence).';
  }else{
    $('coloc-story').textContent='Select a broader geography or chain to compare ZIP-level co-location.';
  }
  const allVals=Object.values(lookup).map(val);
  const matMax=Math.max(...allVals,0.01);
  $('matrix-tag').textContent=metric==='shared'?'Shared ZIPs':metric==='jaccard'?'Overlap %':'Lift (×)';
  let html='<table class="matrix"><thead><tr><th>Chain</th>'+brandCodes.map(c=>'<th><button data-brand="'+c+'" title="'+esc(names[c])+'">'+c+'</button></th>').join('')+'</tr></thead><tbody>';
  for(const r of brandCodes){
    html+='<tr><th><button data-brand="'+r+'" title="'+esc(names[r])+'">'+r+'</button></th>';
    for(const c of brandCodes){
      if(r===c){
        html+='<td class="diag" title="'+esc(names[r])+': '+fmt(brandZips[r])+' ZIPs">'+fmt(brandZips[r])+'</td>';
      }else{
        const item=lookup[r+'|'+c];
        const v=val(item),ratio=v/matMax;
        const hi=b&&(r===b||c===b);
        const bg=v===0?'#191712':hi?'rgba(255,216,102,'+(0.16+ratio*0.78).toFixed(2)+')':'rgba(212,167,56,'+(0.12+ratio*0.78).toFixed(2)+')';
        const fg=v===0?'#6e6655':ratio>0.48?'#11100c':'#f3eee1';
        const txt=v===0?'—':metric==='shared'?fmt(item.shared):metric==='jaccard'?Math.round(item.jaccard)+'%':item.lift.toFixed(1)+'×';
        const tip=names[r]+' + '+names[c]+': '+fmt(item.shared)+' shared ZIPs · '+fixed(item.jaccard)+'% overlap · '+item.lift.toFixed(2)+'× lift';
        html+='<td style="background:'+bg+';color:'+fg+'" title="'+esc(tip)+'">'+txt+'</td>';
      }
    }
    html+='</tr>';
  }
  $('coloc-matrix').innerHTML=html+'</tbody></table>';
}
function refresh(){
  const code=state.value,b=brand.value,local=byCode[code];
  for(const s of states){s.n=b?s[b]:s.listings;s.x=s.n*1e5/s.pop}
  filtered=points.filter(p=>(!code||p[5]===code)&&(!b||p[0]===b));
  const count=filtered.length,pop=local?local.pop:states.reduce((a,s)=>a+s.pop,0),r=scatter();
  const med=states.map(s=>s.y).sort((a,b)=>a-b)[25];
  $('stats').innerHTML=[['Listings',fmt(count),names[b]||'All 10 chains'],['Per 100k',fixed(count*1e5/pop),local?.name||'US residents'],['Adult obesity',fixed(local?local.y:med)+'%',local?'Ages 20+ · '+code:'Median across 51 areas · 20+'],['Pearson r',r.toFixed(3),'Across all 51 areas']].map(([l,v,t])=>'<article><small>'+l+'</small><b>'+v+'</b><p>'+t+'</p></article>').join('');
  $('scope').textContent=(local?.name||'National')+' · Select a chain to filter.';
  const desc=(a,b)=>b[1]-a[1];
  bars('bars',brandCodes.map(k=>[names[k],local?local[k]:states.reduce((a,s)=>a+s[k],0),k]).sort(desc),key=>{brand.value=b===key?'':key;refresh()},b);
  const cities=new Map();
  for(const p of filtered){const key=p[4].trim().toUpperCase()+', '+p[5];cities.set(key,(cities.get(key)||0)+1)}
  bars('cities',[...cities].sort(desc).slice(0,8).map(([k,v])=>[k,v,k]),k=>{
    $('query').value=k;directory();$('query').scrollIntoView({block:'center'});
  },null);
  $('query').value='';directory();table();drawMap();renderHotspots();
}
function directory(){
  const term=$('query').value.trim().toLowerCase();
  visible=term?filtered.filter(p=>(p[3]+' '+p[4].trim()+', '+p[5]+' '+p[6]).toLowerCase().includes(term)):filtered;
  $('matches').textContent='Showing '+Math.min(100,visible.length)+' of '+fmt(visible.length)+' matches. CSV includes all matches.';
  $('directory').innerHTML=visible.slice(0,100).map(([b,y,x,a,c,s,z],i)=>'<tr><td>'+names[b]+'</td><td>'+esc(a)+'</td><td>'+esc(c)+'</td><td>'+s+'</td><td>'+esc(z)+'</td><td><button data-index="'+i+'">Locate</button></td></tr>').join('');
}
$('directory').onclick=e=>{
  if(!e.target.dataset.index)return;
  const [b,y,x,a,c]=visible[e.target.dataset.index];
  mode.value='dots';drawMap();map.setView([y,x],15);
  L.popup().setLatLng([y,x]).setContent('<strong>'+names[b]+'</strong><br>'+esc(a)+', '+esc(c)+osmLink(y,x,16)).openOn(map);
  $('map').scrollIntoView({block:'center'});
};
$('zip-body').onclick=e=>{
  if(e.target.dataset.zip){
    $('query').value=e.target.dataset.zip;directory();$('query').scrollIntoView({block:'center'});
  }else if(e.target.dataset.zidx!==undefined){
    const z=zipRows[Number(e.target.dataset.zidx)];
    if(!z)return;
    mode.value='dots';drawMap();map.setView([z.lat,z.lon],13);
    L.popup().setLatLng([z.lat,z.lon]).setContent('<strong>ZIP '+z.zip+'</strong><br>'+esc(z.city)+', '+z.state+'<br>'+fmt(z.listings)+' listings across '+z.chainCount+' chains'+osmLink(z.lat,z.lon,13)).openOn(map);
    $('map').scrollIntoView({block:'center'});
  }
};
$('coloc-matrix').onclick=e=>{
  const c=e.target.dataset.brand;
  if(!c)return;
  brand.value=brand.value===c?'':c;refresh();
};
const headers={name:'State',n:'Listings',pop:'Population',x:'Per 100k',y:'Obesity (20+)',ci_low:'95% CI low',ci_high:'95% CI high'};
function table(){
  $('head').innerHTML='<tr>'+Object.entries(headers).map(([k,v])=>'<th><button data-k="'+k+'">'+v+(sortKey===k?(order>0?' ↑':' ↓'):'')+'</button></th>').join('')+'</tr>';
  const sorted=[...states].sort((a,b)=>order*(sortKey==='name'?a.name.localeCompare(b.name):a[sortKey]-b[sortKey]));
  $('body').innerHTML=sorted.map(s=>'<tr><td><button data-s="'+s.state+'">'+s.name+'</button></td>'+[fmt(s.n),fmt(s.pop),s.x.toFixed(2),fixed(s.y)+'%',fixed(s.ci_low)+'%',fixed(s.ci_high)+'%'].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
}
$('head').onclick=e=>{const k=e.target.dataset.k;if(k){order=k===sortKey?-order:1;sortKey=k;table()}};
for(const id of ['places','body'])$(id).onclick=e=>{if('s' in e.target.dataset){selectState(e.target.dataset.s);$('map').scrollIntoView({block:'center'})}};
function download(file,rows){
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.download=file+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
$('export').onclick=()=>download('states',[['state','chain',...Object.values(headers)],...states.map(s=>[s.state,brand.value||'All',...Object.keys(headers).map(k=>s[k])])]);
$('export-zips').onclick=()=>download('zip-hotspots',[['zip','city','state','listings','distinct_chains','top_chains'],...zipRows.map(z=>[z.zip,z.city,z.state,z.listings,z.chainCount,z.chainList.map(([c,n])=>c+':'+n).join(' ')])]);
$('save').onclick=()=>download('listings',[['chain','latitude','longitude','address','city','state','zip'],...visible.map(([b,...fields])=>[names[b],...fields])]);
$('query').oninput=directory;
state.onchange=()=>selectState(state.value);brand.onchange=refresh;mode.onchange=drawMap;colocMetric.onchange=renderColocation;
$('reset').onclick=()=>{brand.value='';mode.value='x';colocMetric.value='shared';sortKey='x';order=-1;selectState('')};
focus();refresh();
