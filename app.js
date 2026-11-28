'use strict';

const roles = {
  patient: { name: 'Pasiyent', icon: '♡', description: 'Planını izlə, gündəlik qeyd apar və petini inkişaf etdir.', person: 'Aylin', menus: ['home','plan','pet','visit','map','offers'] },
  doctor: { name: 'Həkim', icon: '✚', description: 'Pasiyent qeydlərinə bax, plan hazırla və AI xülasəsini yoxla.', person: 'Dr. Nigar', menus: ['home','people','ai','visit','map'] },
  pharmacy: { name: 'Aptek', icon: '▤', description: 'Məhsul stokunu və filial məlumatlarını idarə et.', person: 'VIA Aptek', menus: ['home','stock','map'] }
};

const menus = {
  home:['⌂','İcmal'], plan:['✓','Müalicə planı'], pet:['♡','Pet və çat'], visit:['◷','Görüşlər'],
  map:['⌖','Xəritə'], offers:['☆','Mükafatlar'], people:['♙','Pasiyentlər'],
  ai:['✦','AI xülasəsi'], stock:['▤','Məhsullar']
};

const places = [
  {name:'VIA Fizioterapiya', type:'Klinika', area:'Nəsimi, Bakı', lat:40.3803, lng:49.8382},
  {name:'VIA Aptek', type:'Aptek', area:'Sahil, Bakı', lat:40.3714, lng:49.8492},
  {name:'Hərəkət Mərkəzi', type:'Əməkdaş', area:'Xətai, Bakı', lat:40.3835, lng:49.8721}
];

const replies = [
  { question:'Bugünkü planım nədir?', keys:['plan','məşq','tapşırıq'], answer:'Bugünkü tapşırıqların Müalicə planı bölməsindədir. Tamamladığın tapşırıqları orada işarələ.' },
  { question:'Petim necə inkişaf edir?', keys:['pet','xal','inkişaf'], answer:'Gündəlik vəziyyətini və tapşırıqlarını qeyd etdikcə xal toplayırsan. Səviyyəni pet kartından izləyə bilərsən.' },
  { question:'Həkimlə necə görüşüm?', keys:['həkim','görüş','zəng'], answer:'Görüşlər bölməsində üzbəüz və ya telefonla görüş növünü seçə bilərsən.' },
  { question:'Kuponları harada görüm?', keys:['kupon','mükafat','aksesuar'], answer:'Mükafatlar bölməsində sağlamlıq tərəfdaşlarının təklifləri və pet aksesuarları var.' }
];

const assets = { logo: '', pet: '' };
const patientSamples = [
  {name:'Aylin Məmmədova', summary:'Son həftədə iki məşqdə çətinlik bildirilib. 7 gündən 5-də gündəlik qeyd var.', notes:['24 noyabr · Məşq tamamlandı', '25 noyabr · Məşq zamanı çətinlik', '27 noyabr · Məşq zamanı çətinlik']},
  {name:'Orxan Əliyev', summary:'Son 7 gündə 6 gündəlik qeyd var. Son iki qeyddə planın tamamlandığı bildirilib.', notes:['25 noyabr · Gündəlik qeyd əlavə edildi', '26 noyabr · Plan tamamlandı', '27 noyabr · Plan tamamlandı']}
];
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const notice = document.querySelector('#notice');
const state = {
  role:'', page:'home', name:'', patient:0, place:0, filter:'Hamısı', analysis:'idle',
  tasks:['Fizioterapiya məşqini qeyd et','Dərman qəbulunu qeyd et','Ağıllı saat qeydlərinə bax'],
  done:[false,false,false], notes:[], visit:[], chat:[], stock:[['Elastik məşq bandı',12],['Soyuq kompres paketi',8],['Bel dəstəyi',0]], equipped:false
};
let analysisTimer;
let noticeTimer;

function escapeHTML(value) {
  const characters = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  return String(value).replace(/[&<>"']/g, character => characters[character]);
}

function action(label, name, value = '', style = '') {
  return `<button type="button" class="btn ${style}" data-action="${name}" data-value="${value}">${label}</button>`;
}

function logo() {
  const mark = assets.logo ? `<img src="${assets.logo}" alt="">` : '<b aria-hidden="true">✚</b>';
  return `<a class="brand" href="#" data-action="exit">${mark}<span>VIA<small>SAĞLAMLIQ</small></span></a>`;
}

function chart() {
  return `<div class="chart" role="img" aria-label="Nümunə aktivlik qrafiki">${[38,62,46,83,63,92,74].map(value => `<span style="--v:${value}%"></span>`).join('')}</div>`;
}

function landing() {
  return `<header class="page top">${logo()}${action('Qeydiyyat','register','patient','ghost')}</header>
  <main class="page">
    <section class="hero">
      <div><span class="eyebrow">Sağlamlıq platforması · Demo</span>
        <h1>Müalicən <em>izləmədə qalsın.</em></h1>
        <p>Həkimin verdiyi plan, gündəlik qeydlərin və növbəti görüşün bir yerdə.</p>
        <div class="demo-stack">${action('Demo ilə daxil ol →','demo','','inverse')}<button class="text-button" data-action="register" data-value="patient">Qeydiyyatdan keç</button></div>
      </div>
      <div class="preview">
        <span class="badge">Nümunə panel</span><p>Şəxsi sağlamlıq paneli</p>
        <h2>Həftəlik aktivlik</h2>${chart()}
        <div class="preview-footer"><strong>5 / 7 gün qeyd</strong><span>Son 7 gün</span></div>
      </div>
    </section>
    <section class="section" aria-labelledby="roles">
      <h2 id="roles">Rolunu seç</h2>
      <p>Hər rol üçün ayrıca iş sahəsi.</p>
      <div class="cards">${Object.entries(roles).map(([key,role]) => `<article class="card"><span class="icon" aria-hidden="true">${role.icon}</span><h3>${role.name}</h3><p>${role.description}</p><div class="actions">${action('Demo','enter',key,'soft')}${action('Qeydiyyat','register',key,'ghost')}</div></article>`).join('')}</div>
    </section>
    <footer class="foot">VIA · Sağlamlıq prototipi · Nümunə məlumatlar</footer>
  </main>`;
}

function card(title, contents) {
  return `<section class="card"><h2>${title}</h2>${contents}</section>`;
}

function metrics(entries) {
  return `<div class="metrics">${entries.map(([value, label]) => `<div class="card metric"><strong>${value}</strong><p>${label}</p></div>`).join('')}</div>`;
}

function dashboard() {
  const role = roles[state.role];
  const title = state.page === 'home' ? `Salam, ${escapeHTML(state.name || role.person)}` : menus[state.page][1];
  return `<div class="shell"><aside class="side">${logo()}
    <nav aria-label="Panel menyusu">${role.menus.map(key => `<button class="nav" type="button" data-action="nav" data-value="${key}" ${key === state.page ? 'aria-current="page"' : ''}><span aria-hidden="true">${menus[key][0]}</span>${menus[key][1]}</button>`).join('')}</nav>
    ${action('Ana səhifə','exit','','ghost')}</aside>
    <main class="workspace">
      <div class="panel-top"><p><strong>${role.name} paneli</strong> <span class="badge">Demo</span></p>
      <div class="actions">${action('Rolu dəyiş','demo','','ghost')}${action('Çıxış','exit','','ghost')}</div></div>
      <header class="banner"><span class="eyebrow">VIA / ${role.name}</span><h1>${title}</h1><p>${state.page === 'home' ? role.description : 'VIA sağlamlıq platforması'}</p></header>
      ${panels[state.page]()}
    </main></div>`;
}

function overview() {
  if (state.role === 'patient') {
    return metrics([[state.done.filter(Boolean).length + ' / ' + state.tasks.length,'Bugünkü tapşırıq'],['72 bpm','Nəbz · saat demosu'],['7 s 20 dəq','Yuxu · saat demosu']])
      + `<div class="grid">${card('Bu günün planı',taskRows())}${card('Virtual pet', petFigure() + action('Petlə yazış','nav','pet','soft'))}</div>`;
  }
  if (state.role === 'doctor') {
    return metrics([[patientSamples.length,'Nümunə pasiyent'],[state.notes.length + 5,'Gündəlik qeyd'],[state.visit.length,'Demo görüş']])
      + `<div class="grid">${card('Pasiyentlər', peopleRows())}${card('AI xülasəsi','<p>Pasiyentin qeydlərinə aid hazır demo xülasəsini aç.</p>' + action('Xülasəni aç','nav','ai','soft'))}</div>`;
  }
  return metrics([[state.stock.length,'Məhsul'],[state.stock.filter(item => item[1] > 0).length,'Stokda'],['1','Filial']])
    + `<div class="grid">${card('Stok icmalı',stockRows())}${card('Filial','<p>VIA Aptek · Sahil, Bakı</p>' + action('Xəritədə göstər','map-pharmacy','','soft'))}</div>`;
}

function taskRows() {
  return state.tasks.map((task,index) => `<div class="row"><strong>${escapeHTML(task)}</strong>${action(state.done[index] ? 'Tamamlandı ✓' : 'İşarələ','task',index,state.done[index] ? 'soft' : 'ghost')}</div>`).join('');
}

function noteRows() {
  return state.notes.length ? state.notes.map(note => `<div class="row"><span>${escapeHTML(note)}</span></div>`).join('') : '<p>Bu sessiyada hələ qeyd əlavə edilməyib.</p>';
}

function plan() {
  return `<div class="grid">${card('Gündəlik tapşırıqlar',taskRows())}${card('Bu gün özünü necə hiss edirsən?',`
    <form class="form" data-form="note">
      <label>Vəziyyət<select name="mood"><option>Yaxşı</option><option>Orta</option><option>Çətinlik yaşadım</option></select></label>
      <label>Qeyd<textarea name="note" maxlength="250" placeholder="Günün barədə qısa qeyd"></textarea></label>
      <button class="btn">Qeydi saxla</button>
    </form>`)}${card('Bu sessiyanın qeydləri',noteRows())}</div>`;
}

function petFigure() {
  const picture = assets.pet ? `<img src="${assets.pet}" alt="VIA pet">` : '<span aria-hidden="true">•ᴗ•</span>';
  return `<div class="pet ${assets.pet ? 'custom' : ''}">${picture}</div>${state.equipped ? '<p><span class="badge">☆ Dəniz ulduzu aktivdir</span></p>' : ''}`;
}

function pet() {
  const points = state.done.filter(Boolean).length * 10 + state.notes.length * 5;
  return `<div class="grid">${card('Virtual pet',petFigure() + `<p>Səviyyə ${Math.floor(points/50)+1} · ${points} xal</p><progress class="progress" aria-label="Növbəti səviyyəyə irəliləyiş" value="${points%50}" max="50"></progress>`)}
    ${card('Petlə söhbət',`<div class="chat" aria-live="polite"><p class="bubble">Salam! Plan, görüş və mükafatlar barədə məndən soruşa bilərsən.</p>${state.chat.map(([mine,text]) => `<p class="bubble ${mine ? 'mine' : ''}">${escapeHTML(text)}</p>`).join('')}</div>
    <div class="actions">${replies.map((reply,index) => action(reply.question,'prompt',index,'soft')).join('')}</div>
    <form class="form booked" data-form="chat"><label>Mesaj<input name="text" maxlength="250" required placeholder="Sualını yaz"></label><button class="btn">Göndər</button></form>`)}</div>`;
}

function peopleRows() {
  return patientSamples.map((patient,index) => `<div class="row"><strong>${patient.name}</strong>${action('Qeydlərə bax','patient',index,'ghost')}</div>`).join('');
}

function people() {
  const person = patientSamples[state.patient];
  return `<div class="grid">${card('Pasiyent siyahısı',peopleRows())}
    ${card(person.name, person.notes.map(note => `<div class="row">${note}</div>`).join('') + (state.patient === 0 ? noteRows() : '') + action('AI xülasəsinə keç','nav','ai','soft'))}
    ${state.patient === 0 ? card('Aylin üçün tapşırıq', '<form class="form" data-form="task"><label>Tapşırıq<input name="task" maxlength="100" required></label><button class="btn">Plana əlavə et</button></form>') : ''}</div>`;
}

function ai() {
  const person = patientSamples[state.patient];
  return card('✦ ' + person.name,`
    <p>Hazır demo nəticəsi · Həkimin baxışı üçün</p>
    <div class="actions">
      <button class="btn" data-action="analyse" ${state.analysis === 'pending' ? 'disabled aria-busy="true"' : ''}>${state.analysis === 'pending' ? '<span class="spinner" aria-hidden="true"></span> Demo xülasəsi hazırlanır…' : 'AI ilə analiz et'}</button>
      ${action('Pasiyent qeydləri','nav','people','ghost')}
    </div><div role="status" aria-live="polite">${state.analysis === 'ready' ? `<div class="ai-box"><strong>Demo xülasəsi</strong><p>${person.summary}</p></div>` : ''}</div>`);
}

function visits() {
  const list = state.visit.length ? state.visit.map(item => `<div class="row"><div><strong>${escapeHTML(item.kind)}</strong><small>${escapeHTML(item.date.replace('T',' · '))}</small></div><span class="badge">Demo görüş</span></div>`).join('') : '<p>Hələ demo görüş yoxdur.</p>';
  return `<div class="grid">${card('Görüşlər',list)}${card('Görüş yarat',`<form class="form" data-form="visit"><label>Görüş növü<select name="kind"><option>Üzbəüz</option><option>Telefon zəngi</option></select></label><label>Tarix və saat<input type="datetime-local" name="date" required></label><button class="btn">Görüşü əlavə et</button></form>`)}</div>`;
}

function map() {
  const place = places[state.place];
  const bbox = [place.lng-.018,place.lat-.012,place.lng+.018,place.lat+.012].join('%2C');
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&amp;layer=mapnik&amp;marker=${place.lat}%2C${place.lng}`;
  return `<div class="grid">${card('Bakı xəritəsi',`<iframe class="map" title="Bakı xəritəsi · ${place.name}" src="${src}" loading="lazy" referrerpolicy="no-referrer"></iframe>
  <a href="https://www.openstreetmap.org/?mlat=${place.lat}&amp;mlon=${place.lng}#map=15/${place.lat}/${place.lng}" target="_blank" rel="noopener noreferrer">OpenStreetMap-də aç ↗</a>`)}
  ${card('Məntəqələr',`<p>Xəritədəki məntəqələr demo üçündür.</p><div class="actions">${['Hamısı','Klinika','Aptek','Əməkdaş'].map(label => action(label,'filter',label,state.filter === label ? 'soft':'ghost')).join('')}</div>${places.map((item,index) => state.filter === 'Hamısı' || state.filter === item.type ? `<div class="row"><div><strong>${item.name}</strong><small>${item.type} · ${item.area}</small></div>${action(state.place === index ? 'Seçilib' : 'Göstər','place',index,'ghost')}</div>` : '').join('')}`)}</div>`;
}

function offers() {
  return `<div class="cards">
    ${card('Tərəfdaş kuponu','<p>Hərəkət Mərkəzi · Demo təklifi</p>' + action('Kuponu göstər','coupon','','soft'))}
    ${card('Pet aksesuarı','<p>Petin üçün Dəniz ulduzu.</p>' + action(state.equipped ? 'Aksesuarı çıxar' : 'Aksesuarı tax','equip','','soft'))}
    ${card('Premium ailə paketi','<p>Ailə profilləri, xüsusi petlər və əlavə aksesuarlar.</p>' + action('Paketə bax','premium','','soft'))}
  </div>`;
}

function stockRows() {
  return state.stock.map(([name,qty],index) => `<div class="row"><div><strong>${name}</strong><small>${qty} ədəd</small></div>${action('Stoku yenilə','stock',index,'ghost')}</div>`).join('');
}

const panels = {home:overview,plan,pet,visit:visits,map,offers,people,ai,stock:() => card('Məhsul siyahısı',stockRows())};

function render(focus = false) {
  app.innerHTML = state.role ? dashboard() : landing();
  const chat = app.querySelector('.chat');
  if (chat) chat.scrollTop = chat.scrollHeight;
  if (focus) {
    const heading = app.querySelector('main h1');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function showModal(title, contents) {
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2><button type="button" class="close" aria-label="Bağla" data-action="close">×</button></div>${contents}`;
  if (!modal.open) modal.showModal();
  else modal.querySelector('.close').focus();
}

function selectRoles(kind) {
  return `<div class="select-role">${Object.entries(roles).map(([key, item]) => action(item.icon + ' ' + item.name + ' <span>→</span>',kind,key,'ghost')).join('')}</div>`;
}

function register(role) {
  const roleName = roles[role].name;
  const details = {
    doctor:'<label>Klinikanın adı<input name="clinic" placeholder="VIA Fizioterapiya" required></label><label>Klinikanın verdiyi demo kodu<input name="invite" placeholder="VIA2026" required></label>',
    patient:'<label>Demo e-poçt<input name="email" type="email" placeholder="pasiyent@example.com" required></label>',
    pharmacy:'<label>Filial ünvanı<input name="address" placeholder="Sahil, Bakı" required></label>'
  };
  showModal('Qeydiyyat',`<p>Demo üçün bir rol seç və nümunə məlumat daxil et.</p>
    <div class="actions">${Object.entries(roles).map(([key,item]) => action(item.name,'register',key,key === role ? 'soft' : 'ghost')).join('')}</div>
    <form class="form booked" data-form="register" data-role="${role}">
      <label>${role === 'pharmacy' ? 'Aptekin adı' : 'Ad və soyad'}<input name="name" maxlength="60" required></label>
      ${details[role]}<button class="btn">${roleName} panelinə keç</button><p role="status"></p>
    </form>`);
}

function notify(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2800);
}

function resetAnalysis() {
  clearTimeout(analysisTimer);
  state.analysis = 'idle';
}

function enter(role, name = '') {
  resetAnalysis();
  if (modal.open) modal.close();
  Object.assign(state,{role,name,page:'home',filter:'Hamısı',place:role === 'pharmacy' ? 1 : 0});
  render(true);
}

function sendChat(text) {
  const normalized = text.toLocaleLowerCase('az');
  const reply = replies.find(entry => entry.keys.some(key => normalized.includes(key)));
  state.chat.push([true,text],[false,reply?.answer || 'Bu sual üçün hazır cavabım yoxdur. Plan, pet, görüş və ya kuponlar barədə soruş.']);
  render();
  app.querySelector('[name="text"]').focus();
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  event.preventDefault();
  const {action: command,value} = button.dataset;
  const index = Number(value);
  switch (command) {
    case 'exit': enter(''); break;
    case 'close': modal.close(); break;
    case 'demo': showModal('Demo ilə daxil ol','<p>Paneli seç və hazır ssenarini sına.</p>' + selectRoles('enter')); break;
    case 'register': register(value); break;
    case 'enter': enter(value); break;
    case 'nav': state.page = value; render(true); break;
    case 'task': state.done[index] = !state.done[index]; render(); break;
    case 'prompt': sendChat(replies[index].question); break;
    case 'patient': resetAnalysis(); state.patient = index; render(); break;
    case 'analyse':
      if (state.analysis === 'pending') break;
      state.analysis = 'pending';
      render();
      analysisTimer = setTimeout(() => {
        state.analysis = 'ready';
        if (state.role === 'doctor' && state.page === 'ai') render();
      }, 5000);
      break;
    case 'map-pharmacy': Object.assign(state,{page:'map',filter:'Aptek',place:1}); render(true); break;
    case 'place': state.place = index; render(); break;
    case 'filter':
      state.filter = value;
      if (value !== 'Hamısı') state.place = places.findIndex(item => item.type === value);
      render();
      break;
    case 'coupon': showModal('Tərəfdaş kuponu','<p>Hərəkət Mərkəzi · Fizioterapiya aksesuarları üçün nümunə kupon.</p><strong>VIA-DEMO10</strong>'); break;
    case 'equip': state.equipped = !state.equipped; render(); break;
    case 'premium': showModal('Premium ailə paketi','<p>Bir paneldə ailə profilləri, xüsusi petlər və əlavə aksesuarlar.</p><span class="badge">Paket nümayişi</span>'); break;
    case 'stock': showModal('Stoku yenilə',`<form class="form" data-form="stock" data-index="${index}"><label>${state.stock[index][0]}<input name="qty" type="number" required min="0" max="9999" value="${state.stock[index][1]}"></label><button class="btn">Saxla</button></form>`); break;
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  const type = form.dataset.form;
  if (!type) return;
  event.preventDefault();
  const fields = new FormData(form);
  const get = key => String(fields.get(key) || '').trim();
  switch (type) {
    case 'register':
      if (!get('name')) { form.querySelector('[role="status"]').textContent = 'Adı daxil et.'; return; }
      if (form.dataset.role === 'doctor' && (!get('clinic') || get('invite').toUpperCase() !== 'VIA2026')) {
        form.querySelector('[role="status"]').textContent = 'Klinikanın adını və VIA2026 demo kodunu daxil et.';
        return;
      }
      enter(form.dataset.role,get('name'));
      notify('Demo panel açıldı.');
      break;
    case 'note': state.notes.push(get('mood') + (get('note') ? ' · ' + get('note') : '')); render(); notify('Qeyd əlavə olundu.'); break;
    case 'chat': if (get('text')) sendChat(get('text')); break;
    case 'visit': state.visit.push({kind:get('kind'),date:get('date')}); render(); notify('Demo görüş əlavə olundu.'); break;
    case 'task': if (!get('task')) return; state.tasks.push(get('task')); state.done.push(false); render(); notify('Tapşırıq plana əlavə olundu.'); break;
    case 'stock': state.stock[Number(form.dataset.index)][1] = Number(get('qty')); modal.close(); render(); notify('Stok yeniləndi.'); break;
  }
});

render();
