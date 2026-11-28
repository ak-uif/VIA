'use strict';

const roles = {
  patient: { name: 'Pasiyent', icon: '♡', description: 'Planını izlə, gündəlik qeyd apar və petini inkişaf etdir.', person: 'Aylin', menus: ['home','plan','pet','visit','map','offers','notifications'] },
  doctor: { name: 'Həkim', icon: '✚', description: 'Pasiyent qeydlərinə bax, plan hazırla və AI xülasəsini yoxla.', person: 'Dr. Nigar', menus: ['home','people','ai','visit','map','notifications'] },
  pharmacy: { name: 'Aptek', icon: '▤', description: 'Məhsul stokunu və filial məlumatlarını idarə et.', person: 'VIA Aptek', menus: ['home','stock','customers','map','notifications'] }
};

const menus = {
  notifications:['','Bildirişlər'],
  customers:['','Müştərilər'],profile:['','Profil'], home:['⌂','İcmal'], plan:['✓','Müalicə planı'], pet:['','Mənim petim'], visit:['◷','Görüşlər'],
  map:['⌖','Xəritə'], offers:['☆','Mükafatlar'], people:['♙','Pasiyentlər'],
  ai:['','Qeydlərin xülasəsi'], stock:['▤','Məhsullar']
};



const replies = [
  { question:'Bugünkü planım nədir?', keys:['plan','məşq','tapşırıq'], answer:'Bugünkü tapşırıqların Müalicə planı bölməsindədir. Tamamladığın tapşırıqları orada işarələ.' },
  { question:'Petim necə inkişaf edir?', keys:['pet','xal','inkişaf'], answer:'Gündəlik vəziyyətini və tapşırıqlarını qeyd etdikcə xal toplayırsan. Səviyyəni pet kartından izləyə bilərsən.' },
  { question:'Həkimlə necə görüşüm?', keys:['həkim','görüş','zəng'], answer:'Görüşlər bölməsində üzbəüz və ya telefonla görüş növünü seçə bilərsən.' },
  { question:'Kuponları harada görüm?', keys:['kupon','mükafat','aksesuar'], answer:'Mükafatlar bölməsində sağlamlıq tərəfdaşlarının təklifləri və pet aksesuarları var.' }
];

const petExpressions = ['idle', 'happy', 'focused'];
const patientSamples = [
  {name:'Aylin Məmmədova', summary:'Son həftədə iki məşqdə çətinlik bildirilib. 7 gündən 5-də gündəlik qeyd var.', notes:['24 noyabr · Məşq tamamlandı', '25 noyabr · Məşq zamanı çətinlik', '27 noyabr · Məşq zamanı çətinlik']},
  {name:'Orxan Əliyev', summary:'Son 7 gündə 6 gündəlik qeyd var. Son iki qeyddə planın tamamlandığı bildirilib.', notes:['25 noyabr · Gündəlik qeyd əlavə edildi', '26 noyabr · Plan tamamlandı', '27 noyabr · Plan tamamlandı']}
];
patientSamples.push({name:'Səbinə Rzayeva',summary:'Son 7 gündə 4 qeyd əlavə olunub. İki gündə məşqin tamamlanması qeyd edilib.',notes:['23 noyabr · Gəzinti tamamlandı','25 noyabr · Məşq tamamlandı','27 noyabr · Vəziyyət orta']},{name:'Murad Hüseynov',summary:'Həftə üzrə 5 qeyd var. Son görüş üzbəüz keçirilib.',notes:['24 noyabr · Üzbəüz görüş','26 noyabr · Plan yoxlanıldı','27 noyabr · Gündəlik qeyd']});
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const notice = document.querySelector('#notice');
const state = {
  petExpression: 0,
  role:'', page:'home', name:'', patient:0, place:0, filter:'Hamısı', analysis:'idle',
  tasks:['Fizioterapiya məşqini qeyd et · 09:00','Dərman qəbulunu qeyd et · 13:00','Ağıllı saat qeydlərinə bax · 18:00','Gündəlik vəziyyəti qeyd et · 20:00'],
  done:[true,false,false,false], notes:['25 noyabr · Yaxşı · Gəzinti tamamlandı.','26 noyabr · Orta · Məşq zamanı fasilə verdim.','27 noyabr · Yaxşı · Tapşırıqlar tamamlandı.'], visit:[], chat:[[true,'Bugünkü planım nədir?'],[false,'Müalicə planında məşq, gündəlik qeyd və ağıllı saat göstəriciləri var.']], stock:[['Elastik məşq bandı',12],['Soyuq kompres paketi',8],['Bel dəstəyi',0],['Soyuq və isti gel paketi',17],['Rəqəmsal termometr',23],['Bilək dəstəyi',5],['Ortopedik içlik',9]], equipped:false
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
  return '<a class="brand via-brand" href="#" data-action="exit" aria-label="VIA Sağlamlıq — ana səhifə"><span class="via-wordmark"><img src="via-logo.jpg" alt=""></span><small>SAĞLAMLIQ</small></a>';
}

function landing() {
  return `<header class="page top landing-top">${logo()}<nav aria-label="Ana səhifə"><a href="#roles">Panellər</a>${action('myGov-la giriş','demo','','ghost')}</nav></header>
  <main class="page home-page">
    <section class="home-intro" aria-labelledby="home-title">
      <div class="home-copy">
        <h1 id="home-title">Həkim tap,<br>görüş vaxtını seç</h1>
        <p>Klinikalara xəritədə bax, həkimlərin boş saatlarını müqayisə et və görüşünü rezerv et.</p>
        <div class="actions">${action('myGov-la giriş ' + icon('arrow'),'demo')}${action('Qeydiyyatdan keç','register','patient','ghost')}</div>
      </div>
      <section class="home-map" aria-labelledby="home-map-title">
        <div class="home-map-head"><span class="icon">${icon('map')}</span><div><h2 id="home-map-title">Bakı üzrə məntəqələr</h2><p>Klinika, aptek və sağlamlıq tərəfdaşları</p></div></div>
        <div class="home-map-art">
          ${mapArtwork()}
          ${[0,1,2].map(index=>{const clinic=clinicDirectory[index];return `<button class="map-pin" style="--x:${clinic.x}%;--y:${clinic.y}%" data-action="preview-map" data-value="${index}" aria-label="Xəritədə ${clinic.name}">${icon('doctor')}</button>`;}).join('')}
        </div>
        <div class="home-map-foot"><span><strong>9 məntəqə</strong> · Bakı</span>${action('Xəritəyə bax ' + icon('arrow'),'preview-map','0','soft')}</div>
      </section>
    </section>
    <section class="section roles-section" id="roles" aria-labelledby="roles-title">
      <h2 id="roles-title">Panellər</h2>
      <div class="cards">${Object.entries(roles).map(([key,role]) => `<article class="card role-card"><span class="icon">${icon(roleIcons[key])}</span><div><h3>${role.name}</h3><p>${role.description}</p>${action('Panelə keç ' + icon('arrow'),'login',key,'soft')}</div></article>`).join('')}</div>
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
  const title = state.page === 'home' ? `Salam, ${escapeHTML(profiles[state.role].name)}` : menus[state.page][1];
  return `<div class="shell"><aside class="side">${logo()}
    <nav aria-label="Panel menyusu">${role.menus.map(key => `<button class="nav" type="button" data-action="nav" data-value="${key}" ${key === state.page ? 'aria-current="page"' : ''}>${icon(key)}${menus[key][1]}${key === "notifications" ? unreadBadge(state.role) : ""}</button>`).join('')}</nav>
    <div class="side-account"><button class="nav profile-nav" data-action="nav" data-value="profile" ${state.page==="profile" ? 'aria-current="page"' : ""}>${icon("profile")} Profil</button></div></aside>
    <main class="workspace">
      <div class="panel-top"><p><strong>${role.name} paneli</strong> </p>
      <div class="actions">${action('Rolu dəyiş','demo','','ghost')}${action('Çıxış','exit','','ghost')}</div></div>
      <header class="banner"><h1>${title}</h1>${state.page === "home" ? "<p>" + role.description + "</p>" : ""}</header>
      ${panels[state.page]()}
    </main></div>`;
}

function overview() {
  if (state.role === 'patient') {
    return metrics([[state.done.filter(Boolean).length + ' / ' + state.tasks.length,'Bugünkü tapşırıq'],['72 bpm','Nəbz · saat demosu'],['7 s 20 dəq','Yuxu · saat demosu']])
      + `<div class="grid">${card('Bu günün planı',taskRows())}${card('Mənim petim', petFigure() + action('Petlə yazış','nav','pet','soft'))}</div>`;
  }
  if (state.role === 'doctor') {
    return metrics([[patientSamples.length,'Nümunə pasiyent'],[state.notes.length + 5,'Gündəlik qeyd'],[state.visit.length,'Demo görüş']])
      + `<div class="grid">${card('Pasiyentlər', peopleRows())}${card('AI xülasəsi','<p>Pasiyentin qeydlərinə aid hazır demo xülasəsini aç.</p>' + action('Xülasəyə bax','nav','ai','soft'))}</div>`;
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
  const expression=petExpressions[state.petExpression];
  return `<div class="pulsi-stage">
    <button type="button" class="pulsi-button" data-action="pet-expression" aria-label="Pulsinin ifadəsini dəyiş">
      <span class="pulsi-sprite ${expression}" aria-hidden="true"></span>
    </button>
    <strong>Pulsi</strong>
    ${state.equipped ? '<span class="badge">Dəniz ulduzu aktivdir</span>' : ''}
  </div>`;
}

function pet() {
  const points = state.done.filter(Boolean).length * 10 + state.notes.length * 5;
  return `<div class="grid">${card('Mənim petim',petFigure() + `<p>Səviyyə ${Math.floor(points/50)+1} · ${points} xal</p><progress class="progress" aria-label="Növbəti səviyyəyə irəliləyiş" value="${points%50}" max="50"></progress>`)}
    ${card('Petlə söhbət',`<div class="chat" aria-live="polite"><p class="bubble">Salam, mən Pulsi! Plan, görüş və mükafatlar barədə məndən soruşa bilərsən.</p>${state.chat.map(([mine,text]) => `<p class="bubble ${mine ? 'mine' : ''}">${escapeHTML(text)}</p>`).join('')}</div>
    <div class="actions">${replies.map((reply,index) => action(reply.question,'prompt',index,'soft')).join('')}</div>
    <form class="form booked" data-form="chat"><label>Mesaj<input name="text" maxlength="250" required placeholder="Sualını yaz"></label><button class="btn">Göndər</button></form>`)}</div>`;
}

function peopleRows() {
  return patientSamples.map((patient,index) => `<div class="row"><strong>${patient.name}</strong>${action('Qeydlərə bax','patient',index,'ghost')}</div>`).join('');
}

function people() {
  const person = patientSamples[state.patient];
  return `<div class="grid">${card('Pasiyent siyahısı',peopleRows())}
    ${card(person.name, person.notes.map(note => `<div class="row">${note}</div>`).join('') + (state.patient === 0 ? noteRows() : '') + action('Qısa xülasəyə bax','nav','ai','soft'))}
    ${state.patient === 0 ? card('Aylin üçün tapşırıq', '<form class="form" data-form="task"><label>Tapşırıq<input name="task" maxlength="100" required></label><button class="btn">Plana əlavə et</button></form>') : ''}</div>`;
}

function ai() {
  const person = patientSamples[state.patient];
  return card(person.name,`
    <p>Pasiyentin son 7 gün üzrə qeydləri</p>
    <div class="actions">
      <button class="btn" data-action="analyse" ${state.analysis === 'pending' ? 'disabled aria-busy="true"' : ''}>${state.analysis === 'pending' ? '<span class="spinner" aria-hidden="true"></span> Demo xülasəsi hazırlanır…' : 'AI ilə analiz et'}</button>
      ${action('Pasiyent qeydləri','nav','people','ghost')}
    </div><div role="status" aria-live="polite">${state.analysis === 'ready' ? `<div class="ai-box"><strong>Demo xülasəsi</strong><p>${person.summary}</p></div>` : ''}</div>`);
}

function visits() {
  const list = state.visit.length ? [...state.visit].sort((a,b)=>b.date.localeCompare(a.date)).map(item => `<div class="row"><div><strong>${escapeHTML(item.doctor || 'Yeni görüş')}</strong><small>${escapeHTML([item.clinic,item.kind,item.date.replace('T',' · ')].filter(Boolean).join(' · '))}</small>${item.patient ? `<small>Pasiyent: ${escapeHTML(item.patient)}</small>` : ''}</div><span class="badge">${item.status || 'Planlaşdırılıb'}</span></div>`).join('') : '<p>Hələ demo görüş yoxdur.</p>';
  return `<div class="grid">${card('Rezervasiyalar',list + action('Xəritədən saat seç','nav','map','soft'))}${card('Görüş yarat',`<form class="form" data-form="visit"><label>Görüş növü<select name="kind"><option>Üzbəüz</option><option>Telefon zəngi</option></select></label><label>Tarix və saat<input type="datetime-local" name="date" required></label><button class="btn">Görüşü əlavə et</button></form>`)}</div>`;
}



function offers() {
  return `<div class="cards">
    ${card('Tərəfdaş kuponu','<p>Hərəkət Mərkəzi · Məşq aksesuarlarına 10% endirim</p>' + action('Kuponu göstər','coupon','','soft'))}
    ${card('Pet aksesuarı','<p>Dəniz ulduzu · Kolleksiyanda hazırdır</p><div class="row"><span>Mavi şərf</span><span class="badge">50 xal</span></div><div class="row"><span>Yaşıl papaq</span><span class="badge">100 xal</span></div>' + action(state.equipped ? 'Aksesuarı çıxar' : 'Aksesuarı tax','equip','','soft'))}
    ${card('Premium ailə paketi','<p>Ailə profilləri, xüsusi petlər və əlavə aksesuarlar.</p><div class="row"><span>Ailə profilləri</span><strong>4 nəfərədək</strong></div><div class="row"><span>Pet kolleksiyası</span><strong>3 xüsusi seçim</strong></div>' + action('Paketə bax','premium','','soft'))}
  </div>`;
}

function stockRows() {
  return state.stock.map(([name,qty],index) => `<div class="row"><div><strong>${name}</strong><small>${qty} ədəd</small></div>${action('Stoku yenilə','stock',index,'ghost')}</div>`).join('');
}


const icons = {
  home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
  plan:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2m-6 8 2 2 4-4"/>',
  pet:'<path d="M5 12 3 5l7 4h4l7-4-2 7v4a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M9 14h.01M15 14h.01M11 17h2"/>',
  visit:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  map:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  offers:'<path d="M3 9h18v4H3zm2 4v8h14v-8m-7-4v12"/><path d="M12 9C6 9 5 6 7 4c2-2 5 2 5 5Zm0 0c6 0 7-3 5-5-2-2-5 2-5 5Z"/>',
  people:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v2"/>',
  ai:'<path d="M9 3H5v18h14V7l-4-4H9Zm6 0v5h4M8 12h8m-8 4h5"/>',
  stock:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-9 3v5m-2.5-2.5h5"/>',
  doctor:'<path d="M4 3v6a5 5 0 0 0 10 0V3m-10 0h2m6 0h2m-5 11v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="11" r="3"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
  customers:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-8h5m-2.5-2.5v5"/>',
  notifications:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 12a2 2 0 0 0 4 0"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>'
};
function icon(key) {
  return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key] || icons.profile}</svg>`;
}
const roleIcons = {patient:'profile',doctor:'doctor',pharmacy:'stock'};
const fieldsByRole = {
  patient:[['name','Ad və soyad'],['birth','Doğum tarixi','date'],['phone','Telefon','tel'],['email','E-poçt','email'],['area','Şəhər və rayon'],['clinic','Müalicə aldığın klinika'],['contact','Əlaqə seçimi','select',['Telefon','E-poçt']]],
  doctor:[['name','Ad və soyad'],['clinic','Klinikanın adı'],['specialty','İxtisas'],['license','Lisenziya / qeydiyyat nömrəsi'],['phone','İş telefonu','tel'],['email','İş e-poçtu','email'],['area','Şəhər və rayon'],['invite','Klinikanın verdiyi demo kodu']],
  pharmacy:[['name','Aptekin adı'],['manager','Məsul şəxsin adı və soyadı'],['branch','Filial adı'],['address','Filial ünvanı'],['phone','Filial telefonu','tel'],['email','İş e-poçtu','email'],['hours','İş saatları'],['license','Lisenziya / qeydiyyat nömrəsi']]
};
const sampleProfiles = {
  patient:{name:'Aylin Məmmədova',birth:'1997-04-18',phone:'+994 00 000 00 01',email:'aylin@example.com',area:'Bakı, Nəsimi',clinic:'VIA Fizioterapiya',contact:'Telefon'},
  doctor:{name:'Nigar Həsənova',clinic:'VIA Fizioterapiya',specialty:'Fizioterapevt',license:'DEMO-H042',phone:'+994 00 000 00 02',email:'nigar@example.com',area:'Bakı, Nəsimi',invite:'VIA2026'},
  pharmacy:{name:'VIA Aptek',manager:'Rəna Əliyeva',branch:'Sahil filialı',address:'Bakı, Səbail',phone:'+994 00 000 00 03',email:'aptek@example.com',hours:'09:00–21:00',license:'DEMO-A015'}
};
const profiles = Object.fromEntries(Object.keys(sampleProfiles).map(role => [role,{...sampleProfiles[role]}]));

function profileFields(role, values) {
  return fieldsByRole[role].map(([key,label,type='text',options]) => {
    const current = escapeHTML(values[key] || '');
    const control = type === 'select'
      ? `<select name="${key}" required>${options.map(value => `<option ${value === values[key] ? 'selected' : ''}>${value}</option>`).join('')}</select>`
      : `<input name="${key}" type="${type}" ${type === 'date' ? '' : 'maxlength="100"'} value="${current}" required>`;
    return `<label>${label}${control}</label>`;
  }).join('');
}

function customers() {
  const records=[['Sifariş #1042','Aylin M. · Elastik məşq bandı','Götürülüb'],['Sifariş #1051','Orxan Ə. · Soyuq kompres paketi','Hazırdır'],['Sifariş #1058','Murad H. · Bilək dəstəyi','Gözləyir'],['Sifariş #1060','Səbinə R. · Ortopedik içlik','Hazırdır']];
  return card('Filial sifarişləri',records.map(([title,detail,status])=>`<div class="row"><div><strong>${title}</strong><small>${detail}</small></div><span class="badge">${status}</span></div>`).join(''));
}

function profile() {
  return card('Hesab məlumatları', `<form class="form profile-form" data-form="profile" data-role="${state.role}">
    ${profileFields(state.role, profiles[state.role])}<button class="btn">Dəyişiklikləri saxla</button><p role="status"></p>
  </form>`);
}

const clinicDirectory = [
  {name:'VIA Fizioterapiya',type:'Klinika',area:'Nəsimi',x:34,y:33,doctors:['Nigar Həsənova|Fizioterapevt','Rəşad Məmmədov|Reabilitoloq']},
  {name:'Sahil Tibb Mərkəzi',type:'Klinika',area:'Səbail',x:45,y:65,doctors:['Ləman Quliyeva|Ailə həkimi','Kamran Əliyev|Nevroloq']},
  {name:'Xətai Reabilitasiya',type:'Klinika',area:'Xətai',x:77,y:41,doctors:['Aysel İsmayılova|Fizioterapevt','Tural Məlikov|Ortoped']},
  {name:'VIA Aptek',type:'Aptek',area:'Sahil',x:61,y:57,detail:'Sahil filialı · Hər gün 09:00–21:00'},
{name:'Hərəkət Mərkəzi',type:'Əməkdaş',area:'Nərimanov',x:62,y:20,detail:'Reabilitasiya aksesuarları · 10:00–19:00'},
  {name:'Şəfa Aptek',type:'Aptek',area:'Nəsimi',x:16,y:42,detail:'28 May filialı · Hər gün 08:00–22:00'},
  {name:'Xətai Aptek',type:'Aptek',area:'Xətai',x:88,y:23,detail:'Xətai filialı · Hər gün 09:00–23:00'},
  {name:'Sağlam Addım',type:'Əməkdaş',area:'Yasamal',x:22,y:61,detail:'Ortopedik məhsullar · Bazar ertəsi–şənbə 10:00–19:00'},
  {name:'Aktiv Həyat Mərkəzi',type:'Əməkdaş',area:'Nəsimi',x:42,y:17,detail:'Məşq avadanlığı · Hər gün 09:00–20:00'}
];
const hours = ['09:30','11:00','14:30'];
state.visit.push({kind:'Üzbəüz',date:nextDate(4)+'T10:30',clinic:'VIA Fizioterapiya',doctor:'Nigar Həsənova',status:'Təsdiqlənib'},{kind:'Telefon zəngi',date:nextDate(-5)+'T14:00',clinic:'Sahil Tibb Mərkəzi',doctor:'Ləman Quliyeva',status:'Keçirilib'},{kind:'Üzbəüz',date:nextDate(-12)+'T11:00',clinic:'Xətai Reabilitasiya',doctor:'Aysel İsmayılova',status:'Keçirilib'});
function nextDate(offset) {
  const now = new Date();
  now.setDate(now.getDate() + offset);
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}

function mapArtwork() {
  return `<svg class="map-art" viewBox="0 0 700 400" preserveAspectRatio="none" aria-hidden="true">
  <defs><pattern id="block-grid" width="27" height="27" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 0h27v27" fill="none" stroke="#d5e3e0" stroke-width="1.1"/></pattern></defs>
  <rect width="700" height="400" fill="#eaf0ec"/><rect width="700" height="400" fill="url(#block-grid)"/>
  <path d="M29 35 144 16l53 81-99 50ZM306 100l54-43 48 35-39 70ZM489 43l119-27 23 66-97 34ZM104 242l68-37 50 68-66 44Z" fill="#d4e6d6"/>
  <path d="M700 218c-150-27-111 68-264 81S284 359 252 400h448Z" fill="#bfdee8"/>
  <g fill="none" stroke="#fff" stroke-width="6"><path d="M0 94c154 41 275-16 421-44S582 37 700 80"/><path d="M0 205c182 6 223-85 350-62s240 32 350 5"/><path d="M0 300c115 13 258-92 374-84s236 30 326-55"/><path d="M50 0c53 134 175 167 219 400M229 0c23 119 109 199 144 326M376 0c4 85 78 158 116 285M535 0c-21 83 29 140 76 234"/></g>
  <g fill="#526f70" font-size="13" font-family="system-ui" font-weight="650"><text x="76" y="112">NƏSİMİ</text><text x="51" y="302">YASAMAL</text><text x="408" y="51">NƏRİMANOV</text><text x="560" y="134">XƏTAİ</text><text x="222" y="321">SƏBAİL</text><text x="547" y="354" fill="#37677c">XƏZƏR DƏNİZİ</text></g></svg>`;
}
function directoryMap() {
  const place = clinicDirectory[state.place];
  const matches = item => state.filter === 'Hamısı' || item.type === state.filter;
  return `<div class="directory">
    ${card('Bakı xəritəsi',`<div class="actions map-filters">${['Hamısı','Klinika','Aptek','Əməkdaş'].map(label => action(label,'filter',label,state.filter === label ? 'soft':'ghost')).join('')}</div>
    <div class="map-board">${mapArtwork()}${clinicDirectory.map((item,index) => matches(item) ? `<button type="button" class="map-pin ${state.place === index ? 'selected' : ''}" style="--x:${item.x}%;--y:${item.y}%" data-action="place" data-value="${index}" aria-label="${item.name}" aria-pressed="${state.place === index}">${icon(item.type === 'Klinika' ? 'doctor' : item.type === 'Aptek' ? 'stock' : 'offers')}<small>${index+1}</small></button>` : '').join('')}<span class="map-caption">Bakı · Sxematik demo xəritəsi</span></div>
    <div class="location-list">${clinicDirectory.map((item,index) => matches(item) ? `<button type="button" class="place-link ${state.place === index ? 'active' : ''}" data-action="place" data-value="${index}" aria-pressed="${state.place === index}"><span class="location-number">${index+1}</span><span><strong>${item.name}</strong><small>${item.type} · ${item.area}</small></span></button>` : '').join('')}</div>`)}
    ${card(place.name,`<p>${place.type} · Bakı, ${place.area}</p>${place.doctors ? place.doctors.map((entry,i) => {
      const [name,specialty]=entry.split('|');
      const date=nextDate(i+1);
      return `<div class="doctor-slot"><div class="slot-heading"><span class="icon">${icon('doctor')}</span><div><strong>${name}</strong><small>${specialty} · ${date}</small></div></div><div class="actions">${hours.map((hour,j) => {
        const value=[state.place,i,j].join('-');
        const booked=state.visit.some(item=>item.clinic===place.name && item.doctor===name && item.date===date+'T'+hour);
        return booked ? `<button class="btn ghost taken" type="button" disabled>${hour} · tutulub</button>` : action(hour,'book',value,'soft');
      }).join('')}</div></div>`;
    }).join('') : `<div class="row">${place.detail}</div>`}`)}
  </div>`;
}
function bookSlot(value) {
  const [clinicIndex,doctorIndex,hourIndex] = value.split('-').map(Number);
  const place=clinicDirectory[clinicIndex];
  const doctor=place.doctors[doctorIndex].split('|')[0];
  const date=nextDate(doctorIndex+1)+'T'+hours[hourIndex];
  if (state.visit.some(item=>item.clinic===place.name && item.doctor===doctor && item.date===date)) return;
  showModal('Görüşü təsdiqlə',`<p>${place.name} · ${doctor} · ${date.replace('T',' / ')}</p>
  <form class="form" data-form="booking" data-slot="${value}">
  <label>Pasiyentin adı<input name="patient" value="${state.role==='patient' ? escapeHTML(profiles.patient.name) : ''}" maxlength="100" required></label>
  <label>Telefon<input name="phone" type="tel" value="${state.role==='patient' ? escapeHTML(profiles.patient.phone) : ''}" maxlength="30" required></label>
  <label>Görüş növü<select name="kind"><option>Üzbəüz</option><option>Telefon zəngi</option></select></label>
  <button class="btn">Rezervasiyanı saxla</button></form>`);
}


const roleNotices = {
  patient:[
    {title:'Yaxınlaşan görüş',detail:'Nigar Həsənova · VIA Fizioterapiya · 10:30',target:'visit',time:'Bu gün'},
    {title:'Gündəlik plan yenilənib',detail:'Axşam vəziyyətini 20:00-da qeyd et.',target:'plan',time:'Bu gün'},
    {title:'Tərəfdaş kuponu açılıb',detail:'Hərəkət Mərkəzində seçilmiş aksesuarlar üçün 10% endirim.',target:'offers',time:'Dünən',read:true}
  ],
  doctor:[
    {title:'Gündəlik qeyd daxil olub',detail:'Aylin Məmmədova son məşq nəticəsini qeyd edib.',target:'people',time:'Bu gün'},
    {title:'Üzbəüz görüş təsdiqlənib',detail:'VIA Fizioterapiya · 10:30',target:'visit',time:'Bu gün'},
    {title:'Həftəlik qeydlər hazırdır',detail:'Pasiyentin son yeddi gündəki qeydlərinə bax.',target:'ai',time:'Dünən',read:true}
  ],
  pharmacy:[
    {title:'Stok bitib',detail:'Sahil filialı · Bel dəstəyi · 0 ədəd',target:'stock',time:'Bu gün'},
    {title:'Sifariş hazırdır',detail:'Sifariş #1051 · Soyuq kompres paketi',target:'customers',time:'Bu gün'},
    {title:'Sifariş təhvil verilib',detail:'Sifariş #1042 · Elastik məşq bandı',target:'customers',time:'Dünən',read:true}
  ]
};

function addNotice(role,title,detail,target) {
  roleNotices[role].unshift({title,detail,target,time:'İndicə'});
}

function unreadBadge(role) {
  const count=roleNotices[role].filter(item=>!item.read).length;
  return count ? `<span class="nav-count" aria-label="${count} oxunmamış">${count}</span>` : '';
}

function notifications() {
  const list=roleNotices[state.role];
  return card('Son bildirişlər',`
    <div class="notice-toolbar"><p>${list.filter(item=>!item.read).length} oxunmamış</p>
    ${list.some(item=>!item.read) ? action('Hamısını oxunmuş et','read-all','','ghost') : ''}</div>
    ${list.map((item,index)=>`<article class="row notice-item ${item.read ? '' : 'unread'}">
      <span class="icon">${icon(item.target)}</span><div class="notice-message"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.detail)}</small><small>${item.time}</small></div>
      <div class="actions">${action('Bax','open-notice',index,'soft')}${item.read ? '' : action('Oxunmuş et','read-notice',index,'ghost')}</div>
    </article>`).join('')}`);
}

const panels = {home:overview,plan,pet,visit:visits,map:directoryMap,profile,customers,notifications,offers,people,ai,stock:() => card('Məhsul siyahısı',stockRows())};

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
  return `<div class="select-role">${Object.entries(roles).map(([key, item]) => action(icon(roleIcons[key]) + ' ' + item.name + icon('arrow'),kind,key,'ghost')).join('')}</div>`;
}

function register(role, login = false) {
  showModal(login ? 'myGov-la giriş' : 'Qeydiyyat', `<p>${login ? 'Nümayiş formasıdır. myGov hesab məlumatlarını daxil etmə.' : 'Roluna uyğun nümunə məlumatlardan istifadə et.'}</p><div class="actions">${Object.entries(roles).map(([key,item]) => action(icon(roleIcons[key]) + item.name,login ? 'login' : 'register',key,key === role ? 'soft' : 'ghost')).join('')}</div><form class="form profile-form booked" data-form="register" data-role="${role}">${profileFields(role,profiles[role])}<button class="btn">${login ? 'Panelə keç' : 'Qeydiyyatı tamamla'}</button><p role="status"></p></form>`);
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
  Object.assign(state,{role,name,page:'home',filter:'Hamısı',place:role === 'pharmacy' ? 3 : 0});
  render(true);
}

function sendChat(text) {
  state.petExpression = 1;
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
    case 'demo': showModal('myGov-la giriş','<p>Davam etmək üçün rolunu seç.</p>' + selectRoles('login')); break;
    case 'preview-map': enter('patient'); Object.assign(state,{page:'map',place:index}); render(true); break;
    case 'read-all': roleNotices[state.role].forEach(item => {item.read=true;}); render(true); break;
    case 'open-notice': { const item=roleNotices[state.role][index]; item.read=true; state.page=item.target; render(true); break; }
    case 'read-notice': roleNotices[state.role][index].read=true; render(true); break;
    case 'login': register(value,true); break;
    case 'register': register(value); break;
    case 'enter': enter(value); break;
    case 'nav': if (!roles[state.role]?.menus.includes(value) && value !== 'profile') break; state.page = value; render(true); break;
    case 'task': state.done[index] = !state.done[index]; render(); break;
    case 'prompt': sendChat(replies[index].question); break;
    case 'patient': resetAnalysis(); state.patient = index; state.page = 'people'; render(true); break;
    case 'analyse':
      if (state.analysis === 'pending') break;
      state.analysis = 'pending';
      render();
      analysisTimer = setTimeout(() => {
        state.analysis = 'ready';
        if (state.role === 'doctor' && state.page === 'ai') render();
      }, 5000);
      break;
    case 'map-pharmacy': Object.assign(state,{page:'map',filter:'Aptek',place:3}); render(true); break;
    case 'book': bookSlot(value); break;
    case 'place': state.place = index; render(); break;
    case 'filter':
      state.filter = value;
      if (value !== 'Hamısı') state.place = clinicDirectory.findIndex(item => item.type === value);
      render();
      break;
    case 'coupon': showModal('Tərəfdaş kuponu','<p>Hərəkət Mərkəzi · Fizioterapiya aksesuarları üçün nümunə kupon.</p><strong>VIA-DEMO10</strong>'); break;
    case 'pet-expression':
      state.petExpression = (state.petExpression + 1) % petExpressions.length;
      render();
      app.querySelector('[data-action="pet-expression"]').focus({preventScroll:true});
      break;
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
    case 'profile':
    case 'register':
      if (fieldsByRole[form.dataset.role].some(([key]) => !get(key))) { form.querySelector('[role="status"]').textContent = 'Bütün xanaları doldur.'; return; }
      if (type === 'register' && form.dataset.role === 'doctor' && (!get('clinic') || get('invite').toUpperCase() !== 'VIA2026')) {
        form.querySelector('[role="status"]').textContent = 'Klinikanın adını və VIA2026 demo kodunu daxil et.';
        return;
      }
      profiles[form.dataset.role] = Object.fromEntries(fieldsByRole[form.dataset.role].map(([key]) => [key,get(key)]));
      if (type === 'register') enter(form.dataset.role);
      else render();
      notify(type === 'profile' ? 'Profil saxlanıldı.' : 'Panel açıldı.');
      break;
    case 'booking': {
      if (!get('patient') || !get('phone')) return;
      const [placeIndex,doctorIndex,hourIndex] = form.dataset.slot.split('-').map(Number);
      const clinic=clinicDirectory[placeIndex];
      const doctor=clinic.doctors[doctorIndex].split('|')[0];
      const date=nextDate(doctorIndex+1)+'T'+hours[hourIndex];
      if (state.visit.some(item=>item.clinic===clinic.name && item.doctor===doctor && item.date===date)) return;
      state.visit.push({kind:get('kind'),date,clinic:clinic.name,doctor,patient:get('patient'),phone:get('phone'),status:'Təsdiqlənib'});
      addNotice('patient','Görüş təsdiqləndi',clinic.name + ' · ' + doctor + ' · ' + date.replace('T',' / '),'visit');
      addNotice('doctor','Yeni görüş rezervasiyası',get('patient') + ' · ' + clinic.name + ' · ' + date.replace('T',' / '),'visit');
      modal.close(); render(); notify('Rezervasiya Görüşlər bölməsinə əlavə edildi.');
      break;
    }
    case 'note': state.petExpression = get('mood') === 'Çətinlik yaşadım' ? 2 : 1; state.notes.push(get('mood') + (get('note') ? ' · ' + get('note') : '')); render(); notify('Qeyd əlavə olundu.'); break;
    case 'chat': if (get('text')) sendChat(get('text')); break;
    case 'visit': state.visit.push({kind:get('kind'),date:get('date')}); render(); notify('Demo görüş əlavə olundu.'); break;
    case 'task': if (!get('task')) return; state.tasks.push(get('task')); state.done.push(false); render(); notify('Tapşırıq plana əlavə olundu.'); break;
    case 'stock': state.stock[Number(form.dataset.index)][1] = Number(get('qty')); modal.close(); render(); notify('Stok yeniləndi.'); break;
  }
});

render();
