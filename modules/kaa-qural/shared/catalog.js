(()=>{const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),read=(k,d)=>{try{return window.MathKAAStorage.readJSON(k,v=>Array.isArray(d)?Array.isArray(v)&&v.every(id=>typeof id==="string"):typeof v===typeof d)??d}catch{return d}},save=(k,v)=>{try{window.MathKAAStorage.setItem(k,JSON.stringify(v))}catch{}};let lang=q.get('lang')||read('kaaqural-lang','kaa'),dark=q.get('theme')?q.get('theme')==='dark':read('kaaqural-dark',false),fav=read('kaaqural-favorites',[]),only=false; if(!['kaa','uz','ru'].includes(lang))lang='kaa';const tr=(a,b,c)=>[a,b,c][['kaa','uz','ru'].indexOf(lang)];
const search = window.KAAQuralSearch;
const cats = search.categories.map(category => Object.values(category.labels));
const paths={timer:'<circle cx="24" cy="25" r="16"/><path d="M24 25V15M24 25l8 4M19 4h10"/>',shuffle:'<path d="M5 12h8c12 0 10 24 22 24h7m-7-7 7 7-7 7M5 36h8c5 0 8-5 11-12M28 15c2-2 4-3 7-3h7m-7-7 7 7-7 7"/>',users:'<circle cx="16" cy="15" r="7"/><circle cx="34" cy="18" r="6"/><path d="M4 40v-5q12-18 24 0v5M29 29q12-5 15 11"/>',trophy:'<path d="M13 7h22v13q-11 18-22 0zM13 10H5q0 14 10 14M35 10h8q0 14-10 14M24 30v11m-10 0h20"/>',audio:'<path d="M5 24h5l4-10 5 20 5-28 5 36 5-26 5 8h4"/>',list:'<path d="M15 10h28M15 24h28M15 38h28M5 10h2M5 24h2M5 38h2"/>',grid:'<rect x="5" y="5" width="38" height="38" rx="5"/><path d="M5 18h38M5 31h38M18 5v38M31 5v38"/>',calculator:'<rect x="9" y="4" width="30" height="40" rx="5"/><path d="M15 10h18v9H15zM15 26h3m6 0h3m6 0h1M15 34h3m6 0h3m6 0h1"/>',formula:'<path d="M8 8h32M8 8l15 16L8 40h32"/>',chart:'<path d="M6 6v36h36M10 33l10-12 8 7L42 9"/><circle cx="28" cy="28" r="3"/>',ruler:'<path d="M6 34 34 6l9 9-28 28zM14 27l5 5m2-12 5 5m2-12 5 5"/>',pie:'<circle cx="24" cy="24" r="18"/><path d="M24 6v18h18M24 24 11 37"/>',compass:'<circle cx="24" cy="9" r="5"/><path d="M21 14 7 43m20-29 14 29M14 30h20"/>',triangle:'<path d="M24 5 44 42H4zM24 5v37"/>',cube:'<path d="m24 4 20 11v20L24 46 4 35V15zM4 15l20 11 20-11M24 26v20"/>',traffic:'<rect x="15" y="3" width="18" height="42" rx="8"/><circle cx="24" cy="12" r="4" fill="#dc2626"/><circle cx="24" cy="24" r="4" fill="#d97706"/><circle cx="24" cy="36" r="4" fill="#0d9488"/>',question:'<circle cx="24" cy="24" r="19"/><path d="M17 16q7-11 14 0 4 7-7 12v3m0 6h.1"/>',check:'<rect x="5" y="5" width="38" height="38" rx="8"/><path d="m13 24 8 8 15-17"/>',cloud:'<path d="M12 37q-13 0-7-13 4-6 10-5 3-20 20-11 6 4 5 12 11 4 4 14-3 3-8 3z"/>',focus:'<path d="M5 17V5h12m14 0h12v12m0 14v12H31m-14 0H5V31"/><circle cx="24" cy="24" r="10"/>'};const colors=['#2563eb','#0d9488','#d97706','#7c3aed','#db2777','#0891b2'];function icon(x){let c=colors[x.category];return `<svg viewBox="0 0 48 48" fill="${c}18" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${search.toolPaths[x.icon]||paths[x.icon]||paths.grid}</svg>`}function options(e,items,selected){e.replaceChildren();items.forEach(([v,t])=>{let o=document.createElement('option');o.value=v;o.textContent=t;e.append(o)});e.value=selected||'all'}function url(tool) {
  const params = new URLSearchParams({ lang, theme: dark ? 'dark' : 'light' });
  if (tool.initialMode) params.set('mode', tool.initialMode);
  return tool.file + '?' + params;
}
function open(x){$('current').textContent=x.name;$('separate').href=url(x);$('frame').src=url(x);$('viewer').showModal()}function resetFilters() {
  $('search').value = "";
  $('category').value = "all";
  $('status').value = "all";
  only = false;
  render();
  $('search').focus();
}

function render() {
  document.body.classList.toggle('dark', dark);
  document.documentElement.lang = lang;
  $('lang').value = lang;
  $('subtitle').textContent = tr('Muǵallimniń cifrlı járdemshisi', 'O‘qituvchining raqamli yordamchisi', 'Цифровой помощник учителя');
  const input = $('search');
  input.placeholder = tr('Qural atı yamasa ID boyınsha izlew…', 'Vosita nomi yoki ID bo‘yicha izlash…', 'Поиск по названию или ID…');
  input.setAttribute('aria-label', input.placeholder);
  $('clear').hidden = !input.value;
  $('clear').setAttribute('aria-label', search.labels[lang].clear);
  const resetLabel = tr('Filtrlerdi tazalaw', 'Filtrlarni tozalash', 'Сбросить фильтры');
  $('reset').textContent = resetLabel;
  $('status').setAttribute('aria-label', search.labels[lang].status);
  const c = $('category').value || 'all';
  const status = $('status').value || 'all';
  const allLabel = tr('Barlıq baǵdarlar', 'Barcha yo‘nalishlar', 'Все категории');
  const categoryOptions = [['all', allLabel], ...search.categories.map(cat => [String(cat.id), cat.labels[lang]])];
  options($('category'), categoryOptions, c);
  options($('status'), [['all', tr('Barlıǵı', 'Barchasi', 'Все')], ['active', tr('Tayar', 'Tayyor', 'Готово')], ['coming-soon', tr('Tez arada', 'Tez orada', 'Скоро')]], status);
  $('fav').textContent = (only ? '★ ' : '☆ ') + tr('Súyikliler', 'Sevimlilar', 'Избранное');
  $('fav').setAttribute('aria-pressed', only);

  // Keep the category buttons stable while the user types or changes filters.
  if (!$('categoryChips').children.length) {
    for (const [value] of categoryOptions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kq-filter-pill';
      button.dataset.category = value;
      button.innerHTML = (value === 'all' ? search.icon('all') : icon({category: Number(value), icon: search.categories[Number(value)].icon})) + '<span></span>';
      button.onclick = () => {
        $('category').value = value;
        render();
      };
      $('categoryChips').append(button);
    }
  }
  for (const [index, [value, label]] of categoryOptions.entries()) {
    const chip = $('categoryChips').children[index];
    chip.setAttribute('aria-pressed', value === c);
    chip.lastElementChild.textContent = label;
    if (value !== 'all') chip.style.setProperty('--kq-accent', search.colors[Number(value)]);
  }

  const ready = KAA_TOOLS.filter(tool => tool.status === 'active').length;
  const stats = [[KAA_TOOLS.length, tr('Qural','Vosita','Инструментов')], [ready, tr('Tayar','Tayyor','Готово')],
    [KAA_TOOLS.length-ready, tr('Tez arada','Tez orada','Скоро')]];
  $('stats').innerHTML = stats.map(([value, label]) => '<div><strong>' + value + '</strong><small>' + label + '</small></div>').join('');
  const list = search.filter(KAA_TOOLS, { search: input.value, category: c, status, favOnly: only, favorites: fav });
  $('resultCount').textContent = search.labels[lang].count + ' · ' + list.length;
  $('catalog').replaceChildren();cats.forEach((a,i)=>{let items=list.filter(x=>x.category===i).sort((a,b)=>a.number-b.number);if(!items.length)return;let h=document.createElement('h2');h.textContent=String(i+1).padStart(2,'0')+' · '+a[['kaa','uz','ru'].indexOf(lang)];$('catalog').append(h);let grid=document.createElement('section');grid.className='grid';grid.style.marginBottom='24px';$('catalog').append(grid);items.forEach(x=>{let tile=document.createElement('article');tile.className='tile';tile.dataset.toolId=x.id;tile.innerHTML=icon(x)+`<span class="kq-card-numbers">${x.status==='active'?'<span class="kq-display-number">'+search.displayNumber(x.id)+'</span>':''}<small class="kq-id-badge">${x.id}</small></span><strong>${x.name}</strong><small>${x.title[lang]}</small><button id="favorite-${x.id}" class="star" aria-pressed="${fav.includes(search.favoriteKey(x))}" aria-label="${tr('Súyikliler','Sevimlilar','Избранное')}">${fav.includes(search.favoriteKey(x))?'★':'☆'}</button>`;tile.querySelector('.star').onclick=()=>{fav=fav.includes(search.favoriteKey(x))?fav.filter(y=>y!==search.favoriteKey(x)):[...fav,search.favoriteKey(x)];save('kaaqural-favorites',fav);render();(document.getElementById('favorite-'+x.id)||$('fav')).focus()};if(x.status==='active'){let b=document.createElement('button');b.className='primary';b.textContent=tr('Ashıw','Ochish','Открыть');b.onclick=()=>open(x);tile.append(b)}else{let p=document.createElement('span');p.className='status';p.textContent='◷ '+tr('Tez arada','Tez orada','Скоро');tile.append(p)}grid.append(tile)})});if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'kq-empty-state';
    empty.innerHTML = '<div class="kq-empty-icon">' + search.icon('search') + '</div>';
    const title = document.createElement('h2');
    title.textContent = tr('Qural tabılmadı', 'Vosita topilmadi', 'Ничего не найдено');
    const hint = document.createElement('p');
    hint.textContent = tr('Izlew sózin yamasa filtrlerdi ózgertiń.', 'Qidiruv yoki filtrlarni o‘zgartiring.', 'Измените запрос или фильтры.');
    const reset = document.createElement('button');
    reset.className = 'primary';
    reset.textContent = resetLabel;
    reset.onclick = resetFilters;
    empty.append(title, hint, reset);
    $('catalog').append(empty);
  }
  if (only && !input.value.trim() && c==='all' && status==='all') {
    const historical=search.historicalFavorites(fav);
    if(historical.length){
      const section=document.createElement('section');
      const heading=document.createElement('h2');
      heading.textContent=search.labels[lang].history;
      section.append(heading);
      for(const tool of historical){
        const link=document.createElement('a');
        link.href=url(tool);
        link.textContent=tool.name;
        section.append(link,' ');
      }
      $('catalog').prepend(section);
    }
  }
}

$('searchIcon').innerHTML = search.icon('search');
$('clear').innerHTML = search.icon('clear');
$('clear').onclick = () => {
  $('search').value = "";
  $('search').focus();
  render();
};
$('reset').onclick = resetFilters;
$('lang').onchange=()=>{lang=$('lang').value;save('kaaqural-lang',lang);render()};$('theme').onclick=()=>{dark=!dark;save('kaaqural-dark',dark);render()};$('fav').onclick=()=>{only=!only;render()};$('search').oninput=$('category').onchange=$('status').onchange=render;$('close').onclick=()=>$('viewer').close();$('viewer').addEventListener('close',()=>$('frame').removeAttribute('src'));let hostActive=true;
function syncToolActivity(){
  const frame=$('frame');
  if(frame.hasAttribute('src')){
    const target=location.origin==='null'?'*':location.origin;
    frame.contentWindow?.postMessage({type:'KAAQURAL_ACTIVE',active:hostActive},target);
  }
}
$('frame').addEventListener('load',syncToolActivity);
let relay;
$('frame').addEventListener('load',()=>{relay=undefined});
window.addEventListener('message',e=>{const d=e&&e.data;
if(d?.type==='KAAQURAL_EXPORT_TO_BOARD'||d?.type==='KAAQURAL_RELAY_ACK'){
  if(location.origin==='null'||e.origin!==location.origin)return;
  const frame=$('frame'), child=frame.contentWindow;
  if(d.type==='KAAQURAL_EXPORT_TO_BOARD'){
    if(e.source!==child||!$('viewer').open)return;
    if(parent===window){
      child.postMessage({type:'KAAQURAL_EXPORT_ACK',requestId:d.requestId,ok:false},location.origin);
      return;
    }
    relay={requestId:d.requestId,doc:frame.contentDocument};
    parent.postMessage({type:'KAAQURAL_RELAY_TO_BOARD',request:d},location.origin);
  }else if(e.source===parent&&relay&&d.requestId===relay.requestId&&frame.contentDocument===relay.doc){
    child.postMessage({type:'KAAQURAL_EXPORT_ACK',requestId:d.requestId,ok:d.ok===true},location.origin);
    relay=undefined;
  }
  return;
}
if(d?.type==='KAAQURAL_ACTIVE'){
  if(e.source===parent&&parent!==window&&(location.origin==='null'||e.origin===location.origin)&&typeof d.active==='boolean'){
    hostActive=d.active;
    syncToolActivity();
  }
  return;
}if(!d||typeof d!=='object')return;if(d.type==='KAAQURAL_THEME'){dark=d.theme==='dark';save('kaaqural-dark',dark);render();}else if(d.type==='KAAQURAL_SET_LANG'&&['kaa','uz','ru'].includes(d.lang)){lang=d.lang;save('kaaqural-lang',lang);render();}});render();const requestedId=q.get('tool');
const current=KAA_TOOLS.find(tool=>tool.id===requestedId&&tool.status==='active');
const previous=current && q.get('edition')!=='professional' && window.KAAQuralLegacyTools?.[current.id];
if(current)open(previous || current);})();
