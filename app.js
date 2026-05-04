const metricPool = ['Pace','Acceleration','Shooting','Finishing','Passing','Vision','Dribbling','Ball Control','Defending','Interceptions','Physical','Stamina','xG','xA','Progressive Passes','Duels Won'];
const presets = {
  balanced: ['Pace','Shooting','Passing','Dribbling','Defending','Physical','xG','xA','Progressive Passes','Duels Won'],
  winger: ['Pace','Acceleration','Dribbling','Ball Control','Shooting','Finishing','xG','xA','Progressive Passes','Vision'],
  midfielder: ['Passing','Vision','Ball Control','Dribbling','Defending','Interceptions','Stamina','xA','Progressive Passes','Duels Won']
};
const i18n = { es:{subtitle:'Análisis profesional de futbolistas',langLabel:'Idioma',portfolioTitle:'Cartera de jugadores',portfolioDesc:'Guarda y prioriza tus jugadores objetivo.',radarTitle:'Radar editable (10 métricas)',radarDesc:'Ajusta las métricas para comparar rendimiento.',uploadTitle:'Carga de archivos',uploadDesc:'Sube archivos .csv o .xlsx para importar métricas.',uploadBox:'Haz clic o arrastra un archivo aquí',add:'Agregar',namePlaceholder:'Nombre del jugador',watchlist:'En observación',priority:'Prioridad alta',target:'Objetivo de fichaje',loaded:'Archivo cargado correctamente',error:'Error al procesar el archivo',search:'Buscar en tabla',balanced:'Balanceado',winger:'Extremo',midfielder:'Mediocampista',playerA:'Jugador A',playerB:'Jugador B',simulateB:'Simular Jugador B'}, en:{subtitle:'Professional football player analytics',langLabel:'Language',portfolioTitle:'Player portfolio',portfolioDesc:'Save and prioritize your target players.',radarTitle:'Editable radar (10 metrics)',radarDesc:'Adjust metrics to compare performance.',uploadTitle:'File upload',uploadDesc:'Upload .csv or .xlsx files to import metrics.',uploadBox:'Click or drag a file here',add:'Add',namePlaceholder:'Player name',watchlist:'Watchlist',priority:'High priority',target:'Transfer target',loaded:'File loaded successfully',error:'Error processing file',search:'Search table',balanced:'Balanced',winger:'Winger',midfielder:'Midfielder',playerA:'Player A',playerB:'Player B',simulateB:'Simulate Player B'} };

let metricNames = [...presets.balanced];
const metricValues = Array(10).fill(60);
const metricValuesB = Array(10).fill(50);
const radar = new Chart(document.getElementById('radarChart'), {type:'radar',data:{labels:metricNames,datasets:[{label:'Player A',data:metricValues,borderColor:'#22c55e',backgroundColor:'rgba(34,197,94,.2)'},{label:'Player B',data:metricValuesB,borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,.2)'}]},options:{responsive:true,scales:{r:{min:0,max:100,ticks:{stepSize:20,color:'#9ca3af'},grid:{color:'#334155'},angleLines:{color:'#334155'},pointLabels:{color:'#e5e7eb'}}},plugins:{legend:{labels:{color:'#fff'}}}}});

function renderMetricControls(){
  const container = document.getElementById('metricsContainer'); container.innerHTML='';
  metricNames.forEach((name, i) => {
    const row = document.createElement('div'); row.className='metric-item';
    row.innerHTML = `<select data-role="metric" data-index="${i}">${metricPool.map(m=>`<option ${m===name?'selected':''}>${m}</option>`).join('')}</select><input type="range" min="0" max="100" value="${metricValues[i]}" data-index="${i}"/><span>${metricValues[i]}</span>`;
    row.querySelector('select').addEventListener('change', (e)=>{ metricNames[i]=e.target.value; radar.data.labels=metricNames; radar.update(); });
    row.querySelector('input').addEventListener('input', (e)=>{ metricValues[i]=Number(e.target.value); row.querySelector('span').textContent=e.target.value; radar.update(); });
    container.appendChild(row);
  });
}

function applyLanguage(lang){
  const t=i18n[lang]; document.documentElement.lang=lang;
  ['subtitle','langLabel','portfolioTitle','portfolioDesc','radarTitle','radarDesc','uploadTitle','uploadDesc','uploadBox'].forEach(id=>document.getElementById(id).textContent=t[id]);
  document.getElementById('addPlayer').textContent=t.add; document.getElementById('playerName').placeholder=t.namePlaceholder;
  tableSearch.placeholder=t.search;
  document.getElementById('playerStatus').innerHTML = `<option value="watchlist">${t.watchlist}</option><option value="priority">${t.priority}</option><option value="target">${t.target}</option>`;
  document.getElementById('presetSelect').innerHTML = `<option value="balanced">${t.balanced}</option><option value="winger">${t.winger}</option><option value="midfielder">${t.midfielder}</option>`;
  playerAName.placeholder=t.playerA; playerBName.placeholder=t.playerB; randomizeB.textContent=t.simulateB;
}

document.getElementById('language').addEventListener('change', e => applyLanguage(e.target.value));
document.getElementById('presetSelect').addEventListener('change', e => { metricNames=[...presets[e.target.value]]; radar.data.labels=metricNames; renderMetricControls(); radar.update(); });
document.getElementById('addPlayer').addEventListener('click', ()=>{ const name=playerName.value.trim(); if(!name)return; const li=document.createElement('li'); li.innerHTML=`<strong>${name}</strong><span>${playerStatus.selectedOptions[0].textContent}</span>`; portfolioList.prepend(li); playerName.value='';});

let tableRef = null;
function renderTable(rows){
  if(!rows.length) return;
  const cols = Object.keys(rows[0]).map(key => ({title:key, field:key, headerFilter:true}));
  tableRef = new Tabulator('#dataTable', {
    data: rows,
    columns: cols,
    layout: 'fitDataStretch',
    pagination: true,
    paginationSize: 10,
    movableColumns: true,
    height: '340px'
  });
}

tableSearch.addEventListener('input', ()=>{
  if(!tableRef) return;
  const value = tableSearch.value.toLowerCase();
  if(!value){ tableRef.clearFilter(true); return; }
  tableRef.setFilter((data)=> Object.values(data).some(v => String(v ?? '').toLowerCase().includes(value)));
});

fileInput.addEventListener('change', async (e)=>{ const file=e.target.files[0]; if(!file)return; const lang=language.value; try{ if(file.name.endsWith('.csv')) Papa.parse(file,{header:true,complete:r=>{renderTable(r.data.filter(Boolean));uploadStatus.textContent=i18n[lang].loaded;}}); else { const wb=XLSX.read(await file.arrayBuffer()); renderTable(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])); uploadStatus.textContent=i18n[lang].loaded; }} catch {uploadStatus.textContent=i18n[lang].error;} });

renderMetricControls();
applyLanguage('es');

if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
  try { const source = new EventSource('/__reload'); source.onmessage = (event) => { if (event.data === 'reload') location.reload(); }; } catch (_) {}
}


playerAName.addEventListener('input',()=>{ radar.data.datasets[0].label=playerAName.value.trim()||i18n[language.value].playerA; radar.update();});
playerBName.addEventListener('input',()=>{ radar.data.datasets[1].label=playerBName.value.trim()||i18n[language.value].playerB; radar.update();});
randomizeB.addEventListener('click',()=>{ for(let i=0;i<metricValuesB.length;i++){metricValuesB[i]=Math.floor(Math.random()*101);} radar.update();});
