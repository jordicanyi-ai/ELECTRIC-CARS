(function () {
const cutouts = {"segway": "segway-e300se-miniatura.webp", "segwaye300se": "segway-e300se-miniatura.webp", "segwayescootere300se": "segway-e300se-miniatura.webp", "talariakomodo": "talaria-komodo-miniatura.webp", "silences01": "silence-s01-miniatura.webp", "supersococpx": "super-soco-cpx-miniatura.webp", "silences01plus": "silence-s01-plus-miniatura.webp", "vmotociti": "vmoto-citi-miniatura.webp", "seatmo125": "seat-mo-125-miniatura.webp", "niunqix500": "niu-nqix-500-miniatura.webp", "velcaeon": "velca-eon-miniatura.webp", "silences02": "silence-s02-miniatura.webp", "efunlion": "efun-lion-miniatura.webp", "efunpusa90": "efun-pusa90-miniatura.webp", "starkvarg": "stark-varg-miniatura.webp", "bmwce04": "bmw-ce04-miniatura.webp", "nervaspark": "nerva-spark-miniatura.webp", "nextv5": "next-v5-miniatura.webp", "niufqi500": "niu-fqi-500-miniatura.webp", "niurqisport": "niu-rqi-sport-miniatura.webp", "velcacalimas": "velca-calima-s-miniatura.webp", "velcaone": "velca-one-miniatura.webp", "silenceseatmoescooter125": "seat-mo-125-miniatura.webp"};
const sharedBrandLogos = {peugeot:'/img/brands/peugeot.png', citroen:'/img/brands/citroen.png'};
const brandAliases = {zeromotorcycles:'Zero', starkfuture:'Stark', vmotosoco:'Vmoto', nextelectricmotors:'Next', ultravioletteautomotivepriva:'Ultraviolette'};
const motorcycleBrandLogo = brand => {
  const key = normalize(brand);
  return sharedBrandLogos[key] || motoBrandLogo(brandAliases[key] || brand.trim().replace(/\s+/g,' '));
};
const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9+]/g,'');
const thumbnail = model => {
  const match = cutouts[normalize(model).replace('+','plus')];
  return match && '/img/ranking/motos/' + match;
};

function renderModels(item, fmt) {
  const rows = item?.models?.slice(0,15) || [];
  const leader = rows[0];
  const leaderImage = document.getElementById('leader-photo');
  const leaderSource = thumbnail(leader?.model);
  leaderImage.hidden = !leaderSource;
  if (leaderSource) leaderImage.src = leaderSource;
  leaderImage.alt = normalize(leader?.model) === 'segway' ? 'Segway E300SE · imagen ilustrativa' : '';
  document.getElementById('leader').textContent = leader?.model || '—';
  document.getElementById('leader-units').textContent = leader ? fmt.format(leader.units) + ' matriculaciones' : '—';
  document.getElementById('period-label').textContent = item?.label || '';
  document.getElementById('top-note').textContent = rows.length ? rows.length + ' modelos más matriculados · Fuente DGT' : 'Sin matriculaciones de motos eléctricas para esta selección.';
  document.getElementById('source').textContent = 'Fuente: DGT · Microdatos de matriculaciones';
  const root = document.getElementById('chart');
  root.replaceChildren();
  rows.forEach((row,index) => {
    const moto = motorcycles.find(entry => normalize(entry.rankingName || entry.brand+' '+entry.model) === normalize(row.model));
    const line = document.createElement(moto ? 'a' : 'div');
    line.className = 'market-bar-row';
    if (moto) {
      line.classList.add('market-car-link');
      line.href = '/motos/comparador/?modelo=' + encodeURIComponent(moto.brand+'|'+moto.model);
      line.addEventListener('click', () => {
        for (const [key,id] of [['Month','dgt-month'],['Period','period'],['Territory','territory']]) {
          sessionStorage.setItem('motoMarket'+key,document.getElementById(id).value);
        }
      });
    }
    const rank = document.createElement('strong');
    rank.className = 'spain-rank';
    rank.textContent = index + 1;
    const photo = document.createElement('span');
    photo.className = 'market-bar-photo';
    const src = thumbnail(row.model);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = normalize(row.model) === 'segway' ? 'Segway E300SE · imagen ilustrativa' : '';
      if (img.alt) img.title = img.alt;
      img.loading = 'lazy';
      photo.append(img);
    } else photo.classList.add('no-photo');
    const info = document.createElement('div');
    info.className = 'spain-rank-info';
    const name = document.createElement('span');
    name.className = 'market-bar-name';
    name.textContent = row.model;
    const track = document.createElement('div');
    track.className = 'market-bar-track';
    const bar = document.createElement('div');
    bar.className = 'market-bar-fill';
    bar.style.width = 100 * row.units / leader.units + '%';
    track.append(bar);
    info.append(name, track);
    const value = document.createElement('strong');
    value.className = 'market-bar-value';
    value.textContent = fmt.format(row.units);
    line.append(rank,photo,info,value);
    root.append(line);
  });
  const donut = document.getElementById('donut');
  const legend = document.getElementById('legend');
  legend.replaceChildren();
  const colors = ['#2456cd','#8b49e8','#0eaf8b','#f08a27','#df4b84'];
  const top = rows.slice(0,5);
  const total = top.reduce((sum,row) => sum + row.units,0);
  let cursor = 0;
  const segments = top.map((row,index) => {
    const start = cursor;
    const share = row.units / total;
    cursor += share * 100;
    const entry = document.createElement('div');
    entry.className = 'legend-line';
    const name = document.createElement('span');
    const dot = document.createElement('i');
    dot.className = 'dot';
    dot.style.backgroundColor = colors[index];
    name.append(dot,document.createTextNode(row.model));
    const pct = document.createElement('b');
    pct.textContent = share.toLocaleString('es-ES',{style:'percent',maximumFractionDigits:1});
    entry.append(name,pct);
    legend.append(entry);
    return colors[index]+' '+start+'% '+cursor+'%';
  });
  donut.style.background = segments.length ? 'conic-gradient('+segments.join(',')+')' : '#e9effb';
}
(async function(){
  try {
    const response=await fetch('/data/market/dgt-motorcycles-series.json',{cache:'no-store'});
    if(!response.ok) throw new Error('DGT HTTP '+response.status);
    const data=await response.json();
    const months=Object.entries(data.months||{}).sort(([a],[b])=>a.localeCompare(b));
    if(!months.length)throw new Error('Serie DGT vacía');
    const latest=data.latest_period;
    const provisionalNotice=document.createElement('p');provisionalNotice.className='secondary';provisionalNotice.id='dgt-provisional-note';document.querySelector('.controls')?.after(provisionalNotice);
    const showProvisional=()=>{const d=data.months[monthSelect.value];provisionalNotice.textContent=d?.provisional?'Datos provisionales DGT · Archivos diarios publicados' + (d.source_through ? ' hasta el ' + d.source_through.split('-').reverse().join('/') : '') + '. Pendientes de consolidación mensual.':'';provisionalNotice.hidden=!d?.provisional;};
    const monthSelect=document.getElementById("dgt-month");
    const sales={monthly:{},yearly:{}};
    const nf=new Intl.NumberFormat("es-ES");
    const monthNames=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
    const monthLabel=p=>monthNames[Number(p.slice(5))-1]+" de "+p.slice(0,4);
    monthSelect.replaceChildren();
    months.slice().reverse().forEach(([p])=>{const opt=document.createElement("option");opt.value=p;opt.textContent=monthLabel(p);monthSelect.append(opt)});
    const savedMonth=sessionStorage.getItem('motoMarketMonth');
    monthSelect.value=savedMonth&&data.months[savedMonth]?savedMonth:latest;
    const bottomMonthSelect=document.getElementById('dgt-month-bottom');
    bottomMonthSelect.replaceChildren();
    for(const option of monthSelect.options)bottomMonthSelect.add(new Option(option.textContent,option.value));
    bottomMonthSelect.value=monthSelect.value;
    bottomMonthSelect.addEventListener('change',()=>{monthSelect.value=bottomMonthSelect.value;monthSelect.dispatchEvent(new Event('change',{bubbles:true}))});
    monthSelect.addEventListener('change',()=>{bottomMonthSelect.value=monthSelect.value});
    const bottomTerritorySelect=document.getElementById('territory-bottom');
    const topTerritorySelect=document.getElementById('territory');
    const bottomTerritoryWrap=document.getElementById('territory-wrap-bottom');
    const topTerritoryWrap=document.getElementById('territory-wrap');
    const bottomPeriodSelect=document.getElementById('period-bottom');
    const topPeriodSelect=document.getElementById('period');
    const syncSelect=(from,to)=>{to.replaceChildren(...Array.from(from.options,option=>new Option(option.textContent,option.value)));to.value=from.value};
    const syncBottomControls=()=>{syncSelect(topTerritorySelect,bottomTerritorySelect);bottomTerritoryWrap.hidden=topTerritoryWrap.hidden;syncSelect(topPeriodSelect,bottomPeriodSelect)};
    bottomTerritorySelect.addEventListener('change',()=>{topTerritorySelect.value=bottomTerritorySelect.value;topTerritorySelect.dispatchEvent(new Event('change',{bubbles:true}))});
    bottomPeriodSelect.addEventListener('change',()=>{topPeriodSelect.value=bottomPeriodSelect.value;topPeriodSelect.dispatchEvent(new Event('change',{bubbles:true}))});
    topTerritorySelect.addEventListener('change',syncBottomControls);
    topPeriodSelect.addEventListener('change',syncBottomControls);
    new MutationObserver(syncBottomControls).observe(topTerritoryWrap,{attributes:true,attributeFilter:['hidden']});
    syncBottomControls();

    // Keep chart-local filter triplets in lockstep with the primary controls.
    for(const suffix of ['volume','trend','tech']){
      const localMonth=document.getElementById('dgt-month-'+suffix);
      const localTerritory=document.getElementById('territory-'+suffix);
      const localTerritoryWrap=document.getElementById('territory-wrap-'+suffix);
      const localPeriod=document.getElementById('period-'+suffix);
      const syncLocal=()=>{
        syncSelect(monthSelect,localMonth);
        syncSelect(topTerritorySelect,localTerritory);
        syncSelect(topPeriodSelect,localPeriod);
        localTerritoryWrap.hidden=topTerritoryWrap.hidden;
      };
      localMonth.addEventListener('change',()=>{monthSelect.value=localMonth.value;monthSelect.dispatchEvent(new Event('change',{bubbles:true}))});
      localTerritory.addEventListener('change',()=>{topTerritorySelect.value=localTerritory.value;topTerritorySelect.dispatchEvent(new Event('change',{bubbles:true}))});
      localPeriod.addEventListener('change',()=>{topPeriodSelect.value=localPeriod.value;topPeriodSelect.dispatchEvent(new Event('change',{bubbles:true}))});
      monthSelect.addEventListener('change',syncLocal);
      topTerritorySelect.addEventListener('change',syncLocal);
      topPeriodSelect.addEventListener('change',syncLocal);
      new MutationObserver(syncLocal).observe(topTerritoryWrap,{attributes:true,attributeFilter:['hidden']});
      syncLocal();
    }

    const finalMonthSelect=document.getElementById('dgt-month-final');
    const finalTerritorySelect=document.getElementById('territory-final');
    const finalTerritoryWrap=document.getElementById('territory-wrap-final');
    const finalPeriodSelect=document.getElementById('period-final');
    syncSelect(monthSelect,finalMonthSelect);
    const syncFinalControls=()=>{syncSelect(topTerritorySelect,finalTerritorySelect);finalTerritoryWrap.hidden=topTerritoryWrap.hidden;syncSelect(topPeriodSelect,finalPeriodSelect)};
    finalMonthSelect.addEventListener('change',()=>{monthSelect.value=finalMonthSelect.value;monthSelect.dispatchEvent(new Event('change',{bubbles:true}))});
    monthSelect.addEventListener('change',()=>{finalMonthSelect.value=monthSelect.value});
    finalTerritorySelect.addEventListener('change',()=>{topTerritorySelect.value=finalTerritorySelect.value;topTerritorySelect.dispatchEvent(new Event('change',{bubbles:true}))});
    finalPeriodSelect.addEventListener('change',()=>{topPeriodSelect.value=finalPeriodSelect.value;topPeriodSelect.dispatchEvent(new Event('change',{bubbles:true}))});
    topTerritorySelect.addEventListener('change',syncFinalControls);
    topPeriodSelect.addEventListener('change',syncFinalControls);
    new MutationObserver(syncFinalControls).observe(topTerritoryWrap,{attributes:true,attributeFilter:['hidden']});
    syncFinalControls();


    const periodSelect=document.getElementById('period');
    const savedPeriod=sessionStorage.getItem('motoMarketPeriod');
    if(savedPeriod==='monthly'||savedPeriod==='yearly')periodSelect.value=savedPeriod;
    sessionStorage.removeItem('motoMarketMonth');sessionStorage.removeItem('motoMarketPeriod');
    const territory=document.getElementById('territory');
    const territoryWrap=document.getElementById('territory-wrap');
    const regionNames=[...new Set(months.flatMap(([,d])=>Object.keys(d.regions||{})))].sort((a,b)=>a.localeCompare(b,'es'));
    if(regionNames.length){territoryWrap.hidden=false;regionNames.forEach(name=>{const option=document.createElement('option');option.value=name;option.textContent=name;territory.append(option)});}
    const scoped=d=>territory.value==='es'?d:(d?.regions?.[territory.value]||{total:0,all_new_motorcycles:0,models:[],brands:[]});
    const savedTerritory=sessionStorage.getItem('motoMarketTerritory');
    if(regionNames.includes(savedTerritory))territory.value=savedTerritory;
    sessionStorage.removeItem('motoMarketTerritory');
    const territoryLabel=()=>territory.value==='es'?'España':territory.value;
    const trendSVG=document.getElementById('bev-trend-svg'),trendLegend=document.getElementById('bev-trend-legend'),trendNote=document.getElementById('bev-trend-note');
    const trendNS='http://www.w3.org/2000/svg';
    const trendEl=(tag,attrs={},label)=>{const el=document.createElementNS(trendNS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));if(label!==undefined)el.textContent=label;return el};
    const trendColors=['#8B70CF','#C77BB8','#58B7DC','#4C8BD8','#174EA6','#3989D5'];
    const trendMonths=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    function updateBevTrend(){
      const years=[...new Set(months.map(([p])=>p.slice(0,4)))].sort();
      const selectedYear=monthSelect.value.slice(0,4);
      const selectedMonth=Number(monthSelect.value.slice(5));
      const plotted=years.filter(y=>Number(y)<=Number(selectedYear)).slice(-4);
      const pointsByYear=plotted.map((year,i)=>({year,color:trendColors[(Number(year)-2024+trendColors.length*10)%trendColors.length],points:months.filter(([p])=>p.startsWith(year+'-')&&(year!==selectedYear||Number(p.slice(5))<=selectedMonth)).map(([p,d])=>{
        const scopedMonth=territory.value==='es'?d:d.regions?.[territory.value];
        if(!scopedMonth||!Number(scopedMonth.all_new_motorcycles))return null;
        return {month:Number(p.slice(5)),share:100*Number(scopedMonth.total||0)/Number(scopedMonth.all_new_motorcycles)};
      }).filter(Boolean)})).filter(y=>y.points.length);
      trendSVG.replaceChildren();trendLegend.replaceChildren();
      if(!pointsByYear.length){trendNote.textContent='No hay datos regionales verificados para representar esta evolución.';return}
      const maxY=Math.max(5,Math.ceil(Math.max(...pointsByYear.flatMap(z=>z.points.map(p=>p.share)))/5)*5);
      const x=m=>65+(m-1)*82,y=v=>355-v/maxY*310;
      for(let tick=0;tick<=maxY;tick+=5){const yy=y(tick);trendSVG.append(trendEl('line',{x1:65,y1:yy,x2:967,y2:yy,stroke:'#e4eaf1','stroke-width':1}));trendSVG.append(trendEl('text',{x:54,y:yy+4,'text-anchor':'end',fill:'#6c7b8d','font-size':13},tick+' %'))}
      trendMonths.forEach((label,i)=>trendSVG.append(trendEl('text',{x:x(i+1),y:384,'text-anchor':'middle',fill:'#657589','font-size':13},label)));
      pointsByYear.forEach(({year,color,points})=>{
        const leg=document.createElement('span');const line=document.createElement('i');line.style.background=color;leg.append(line,document.createTextNode(year));trendLegend.append(leg);
        const runs=[];let run=[];points.forEach((p,i)=>{if(i&&p.month!==points[i-1].month+1){if(run.length)runs.push(run);run=[]}run.push(p)});if(run.length)runs.push(run);
        runs.forEach(group=>{if(group.length>1)trendSVG.append(trendEl('polyline',{points:group.map(p=>x(p.month)+','+y(p.share)).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}))});
        points.forEach(p=>{trendSVG.append(trendEl('circle',{cx:x(p.month),cy:y(p.share),r:5,fill:color,stroke:'white','stroke-width':1.5}));if(year===selectedYear){trendSVG.append(trendEl('text',{x:x(p.month),y:y(p.share)-13,'text-anchor':'middle',fill:'#243447','font-size':12,'font-weight':700},p.share.toLocaleString('es-ES',{maximumFractionDigits:1})+' %'))}});
      });
      trendNote.textContent='Fuente: DGT · '+territoryLabel()+' · Cuota mensual BEV sobre motocicletas nuevas. '+(territory.value==='es'?'':'Solo se muestran meses con datos autonómicos disponibles. ')+'El año seleccionado se muestra hasta el mes elegido.';
    }
    monthSelect.addEventListener('change',updateBevTrend);territory.addEventListener('change',updateBevTrend);updateBevTrend();

    const volumeSVG=document.getElementById('bev-volume-svg'),volumeLegend=document.getElementById('bev-volume-legend'),volumeNote=document.getElementById('bev-volume-note');
    function updateBevVolume(){
      const years=[...new Set(months.map(([p])=>p.slice(0,4)))].sort();
      const selectedYear=monthSelect.value.slice(0,4),selectedMonth=Number(monthSelect.value.slice(5));
      const series=years.filter(y=>Number(y)<=Number(selectedYear)).slice(-4).map(year=>({
        year,color:trendColors[(Number(year)-2024+trendColors.length*10)%trendColors.length],
        points:months.filter(([p])=>p.startsWith(year+'-')&&(year!==selectedYear||Number(p.slice(5))<=selectedMonth)).map(([p,d])=>{
          const selected=territory.value==='es'?d:d.regions?.[territory.value];
          return selected?{month:Number(p.slice(5)),value:Number(selected.total||0)}:null;
        }).filter(Boolean)
      })).filter(y=>y.points.length);
      volumeSVG.replaceChildren();volumeLegend.replaceChildren();
      if(!series.length){volumeNote.textContent='No hay datos de matriculaciones para la comunidad y el periodo seleccionados.';return}
      const maximum=Math.max(1,...series.flatMap(y=>y.points.map(p=>p.value)));
      const step=Math.max(100,Math.ceil(maximum/5/100)*100),maxY=Math.ceil(maximum/step)*step;
      const x=m=>65+(m-1)*82,y=v=>355-v/maxY*310;
      for(let tick=0;tick<=maxY;tick+=step){
        const yy=y(tick);volumeSVG.append(trendEl('line',{x1:65,y1:yy,x2:967,y2:yy,stroke:'#e4eaf1','stroke-width':1}));
        volumeSVG.append(trendEl('text',{x:54,y:yy+4,'text-anchor':'end',fill:'#6c7b8d','font-size':13},nf.format(tick)));
      }
      trendMonths.forEach((label,i)=>volumeSVG.append(trendEl('text',{x:x(i+1),y:384,'text-anchor':'middle',fill:'#657589','font-size':13},label)));
      const groupWidth=60,barWidth=groupWidth/Math.max(1,series.length)-3;
      series.forEach(({year,color,points},index)=>{
        const legendItem=document.createElement('span'),swatch=document.createElement('i');swatch.style.background=color;legendItem.append(swatch,document.createTextNode(year));volumeLegend.append(legendItem);
        points.forEach(({month,value})=>{
          const bx=x(month)-groupWidth/2+index*(groupWidth/series.length)+2,by=y(value);
          volumeSVG.append(trendEl('rect',{x:bx,y:by,width:barWidth,height:Math.max(0,355-by),fill:color,rx:2}));
          if(year===selectedYear&&value>0)volumeSVG.append(trendEl('text',{x:bx+barWidth/2,y:by-9,'text-anchor':'middle',fill:'#243447','font-size':12,'font-weight':700},nf.format(value)));
        });
      });
      volumeNote.textContent='Fuente: DGT · '+territoryLabel()+' · Matriculaciones mensuales de motocicletas nuevas BEV. El año seleccionado se muestra hasta el mes elegido.';
    }
    monthSelect.addEventListener('change',updateBevVolume);territory.addEventListener('change',updateBevVolume);updateBevVolume();


    const combined=entries=>{const models=new Map();entries.forEach(([,d])=>(scoped(d).models||[]).forEach(r=>{const name=(r.model.startsWith(r.brand+" ")?r.model:r.brand+" "+r.model).trim();models.set(name,(models.get(name)||0)+r.count)}));return [...models].sort((a,b)=>b[1]-a[1]).slice(0,15).map(([model,units])=>({model,units}))};
    const refresh=()=>{const selected=monthSelect.value;const yr=selected.slice(0,4);const matching=months.filter(([p])=>p>=yr+"-01"&&p<=selected);sales.monthly.models=combined(months.filter(([p])=>p===selected));sales.monthly.label=monthLabel(selected)+" · "+territoryLabel()+" · DGT · Motocicletas BEV nuevas";sales.yearly.models=combined(matching);sales.yearly.label="Enero–"+monthLabel(selected)+" · "+territoryLabel()+" · DGT · Motocicletas BEV nuevas";periodSelect.dispatchEvent(new Event("change"));};
    monthSelect.addEventListener("change",refresh);monthSelect.addEventListener("change",showProvisional);showProvisional();

    
    const first=periodSelect.options[0],second=periodSelect.options[1];
    if(first)first.textContent='Mes seleccionado';
    if(second)second.textContent='Acumulado del año';
    const cards=document.querySelectorAll('.stat');
    if(cards[0]){
      const small=cards[0].querySelector('small');
      if(small)small.textContent='Motocicletas eléctricos BEV matriculadas';
      const foot=cards[0].querySelectorAll('small')[1];
      if(foot)foot.textContent='Fuente: DGT · Provincia de domicilio';
      const count=()=>{const period=periodSelect.value;if(period==='monthly')return scoped(data.months[monthSelect.value])?.total||0;return months.filter(([p])=>p.startsWith(monthSelect.value.slice(0,4))&&p<=monthSelect.value).reduce((n,[,d])=>n+Number(scoped(d).total||0),0)};
      const update=()=>{const b=cards[0].querySelector('b');if(b)b.textContent=new Intl.NumberFormat('es-ES').format(count())};
      periodSelect.addEventListener('change',update);monthSelect.addEventListener('change',update);update();
    }
    const updateShare=()=>{const selected=monthSelect.value;const included=periodSelect.value==='monthly'?[data.months[selected]]:months.filter(([p])=>p.startsWith(selected.slice(0,4))&&p<=selected).map(([,d])=>d);const all=included.reduce((sum,d)=>sum+Number(scoped(d).all_new_motorcycles||0),0);const bev=included.reduce((sum,d)=>sum+Number(scoped(d).total||0),0);const share=document.getElementById('bev-share'),note=document.getElementById('bev-share-note');if(share)share.textContent=all?(100*bev/all).toLocaleString('es-ES',{maximumFractionDigits:2})+' %':'—';if(note)note.textContent=all?'Sobre '+new Intl.NumberFormat('es-ES').format(all)+' motocicletas nuevas · DGT':'Pendiente de actualización del total DGT';};
    periodSelect.addEventListener('change',updateShare);monthSelect.addEventListener('change',updateShare);updateShare();
    const techPanel=document.getElementById('tech-market');
    const techColors={BEV:'#087CFF',PHEV:'#00A6A6',HEV:'#8BC34A',GASOLINA:'#E84C3D',DIESEL:'#4B5563',GAS:'#E9A23B',OTROS:'#CBD5E1'};
    const techLabels={BEV:'Eléctrico',PHEV:'Híbrido enchufable',HEV:'Híbrido',GASOLINA:'Gasolina',DIESEL:'Diésel',GAS:'Gas',OTROS:'Otros'};
    function updateTechnologies(){
      const included=periodSelect.value==='monthly'?[data.months[monthSelect.value]]:months.filter(([p])=>p.startsWith(monthSelect.value.slice(0,4))&&p<=monthSelect.value).map(([,d])=>d);
      const selectedTerritory=territory.value;
      const regionalData=included.map(d=>d?.regions?.[selectedTerritory]);
      const regionalReady=selectedTerritory!=='es'&&regionalData.length>0&&regionalData.every(d=>d?.technologies);
      const selectedData=regionalReady?regionalData:included;
      if(!selectedData.length||selectedData.some(d=>!d?.technologies)){
        techPanel.hidden=false;
        document.getElementById('tech-market-ring').style.background='conic-gradient(#e5eaf2 0% 100%)';
        document.getElementById('tech-market-ring').replaceChildren();
        document.getElementById('tech-market-body').replaceChildren();
        document.getElementById('tech-market-note').textContent='Desglose por tecnología pendiente de validación con los microdatos de la DGT.';
        return;
      }
      const counts=Object.fromEntries(Object.keys(techLabels).map(k=>[k,selectedData.reduce((sum,d)=>sum+Number(d.technologies[k]||0),0)]));
      const total=Object.values(counts).reduce((a,b)=>a+b,0);
      if(!total){techPanel.hidden=true;return}
      techPanel.hidden=false;
      let cursor=0;const segments=[];const body=document.getElementById('tech-market-body');body.replaceChildren();
      Object.entries(counts).forEach(([key,count])=>{
        const end=cursor+count/total*100;segments.push(techColors[key]+' '+cursor+'% '+end+'%');cursor=end;
        
      });
      Object.entries(counts).filter(([,count])=>count>0).sort((a,b)=>b[1]-a[1]).forEach(([key,count])=>{const tr=document.createElement('tr');const name=document.createElement('td');const dot=document.createElement('span');dot.className='tech-market-dot';dot.style.background=techColors[key];name.append(dot,document.createTextNode(techLabels[key]));const value=document.createElement('td');value.textContent=nf.format(count);const share=document.createElement('td');share.textContent=(count/total*100).toLocaleString('es-ES',{maximumFractionDigits:1})+' %';tr.append(name,value,share);body.append(tr)});
      const ring=document.getElementById('tech-market-ring');ring.style.background='conic-gradient('+segments.join(',')+')';
      ring.replaceChildren();let angle=0;
      Object.entries(counts).forEach(([key,count])=>{
        const portion=count/total;if(portion<0.035){angle+=portion*Math.PI*2;return;}
        const midpoint=angle+portion*Math.PI;const label=document.createElement('span');label.className='tech-market-ring-label'+(['HEV','GASOLINA','OTROS'].includes(key)?' dark':'');
        const radius=38;label.style.left=(50+radius*Math.sin(midpoint))+'%';label.style.top=(50-radius*Math.cos(midpoint))+'%';
        label.textContent=(portion*100).toLocaleString('es-ES',{maximumFractionDigits:1})+' %';ring.append(label);
        angle+=portion*Math.PI*2;
      });
      document.getElementById('tech-market-note').textContent='Total: '+nf.format(total)+' motocicletas · '+(included.some(d=>d.provisional)?'Datos provisionales DGT':'Datos DGT')+' · Todas las tecnologías · '+(regionalReady?selectedTerritory:'España')+(selectedTerritory!=='es'&&!regionalReady?' · Desglose autonómico pendiente; se muestran datos de España.':'');
    }
    periodSelect.addEventListener('change',()=>renderModels(sales[periodSelect.value], nf));
    periodSelect.addEventListener('change',updateTechnologies);monthSelect.addEventListener('change',updateTechnologies);territory.addEventListener('change',updateTechnologies);updateTechnologies();
    const brandsPanel=document.querySelector('.placeholder-grid .panel');
    if(brandsPanel){
      brandsPanel.querySelector('.chip').textContent='MARCAS · DGT';
      brandsPanel.querySelector('h2').textContent='Marcas con más matriculaciones BEV';
      const oldText=brandsPanel.querySelector('p');if(oldText)oldText.remove();
      const notice=brandsPanel.querySelector('.notice');if(notice)notice.remove();
      const brandRows=document.createElement('div');brandRows.className='brand-ranking';
      brandsPanel.append(brandRows);
      function updateBrands(){
        const current=periodSelect.value==='monthly'?[data.months[monthSelect.value]]:months.filter(([p])=>p.startsWith(monthSelect.value.slice(0,4))&&p<=monthSelect.value).map(([,v])=>v);
        const totals=new Map();
        current.forEach(m=>(scoped(m).brands||[]).forEach(b=>totals.set(b.brand,(totals.get(b.brand)||0)+b.count)));
        brandRows.replaceChildren();
        const ranked=[...totals].sort((a,b)=>b[1]-a[1]).slice(0,20);
        const maxCount=ranked[0]?.[1]||1;
        ranked.forEach(([brand,count],i)=>{
          const line=document.createElement('div');line.className='brand-rank-row';
          const name=document.createElement('span');name.className='brand-rank-name';name.textContent=brand;
          const logo=document.createElement('span');logo.className='brand-rank-logo';logo.dataset.brand=brand.toUpperCase();
          const img=document.createElement('img');
          img.alt='';
          img.loading='lazy';
          img.onerror=()=>{
            img.remove();
            logo.classList.add('brand-wordmark');
            logo.textContent=brand;
          };
          img.src=motorcycleBrandLogo(brand);
          logo.append(img);
          const track=document.createElement('span');track.className='brand-rank-track';
          const fill=document.createElement('span');fill.className='brand-rank-fill';fill.style.width=(count/maxCount*100)+'%';track.append(fill);
          const value=document.createElement('strong');value.className='brand-rank-value';value.textContent=new Intl.NumberFormat('es-ES').format(count);
          line.append(name,logo,track,value);brandRows.append(line);
        });
      }
      periodSelect.addEventListener('change',updateBrands);monthSelect.addEventListener('change',updateBrands);territory.addEventListener('change',updateBrands);updateBrands();
    }
    territory.addEventListener('change',()=>{refresh();const b=cards[0]?.querySelector('b');if(b)b.textContent=nf.format(periodSelect.value==='monthly'?Number(scoped(data.months[monthSelect.value]).total||0):months.filter(([p])=>p.startsWith(monthSelect.value.slice(0,4))&&p<=monthSelect.value).reduce((sum,[,d])=>sum+Number(scoped(d).total||0),0));updateShare();});
    refresh();
    
    const footer=[...document.querySelectorAll('main > p.secondary')].find(p=>p.textContent.includes('provisional'));if(footer)footer.textContent='Fuente: Dirección General de Tráfico (DGT). Matriculaciones de motocicletas nuevas; no equivalen necesariamente a ventas a particulares.';

  }catch(e){document.getElementById('top-note').textContent='No se han podido cargar los datos de matriculaciones.';console.warn('DGT historical data unavailable',e)}
})();

})();
