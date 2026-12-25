/* Nuova grafica 2026 (beta refactor).
   Aggiunte che lavorano solo sulla pagina già disegnata da app.js:
   filtri, etichette nell'elenco, struttura del canto.
   Non tocca dati, login, preferiti, setlist né la cache offline. */
(function(){
  if(!document.documentElement.classList.contains('rd'))return;

  const GROUPS=[
    ['Messa',['Ingresso','Atto penitenziale','Gloria','Vangelo','Offertorio','Santo','Padre nostro','Pace','Agnello di Dio','Comunione','Finale']],
    ['Tempi liturgici',['Avvento','Natale','Quaresima','Pasqua']],
    ['Temi',['Lode','Meditazione','Maria','Spirito Santo']],
    ['Sacramenti',['Battesimo','Cresima']],
    ['Altro',['Altri canti']]
  ];
  const TAG_ORDER=GROUPS.flatMap(group=>group[1]);

  const tileList=document.getElementById('tileList');
  const main=document.getElementById('main');
  const search=document.getElementById('search');
  const searchField=search&&search.closest('.search-field');
  if(!tileList||!main||!search||!searchField)return;

  const norm=value=>String(value||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
  const allSongs=()=>(typeof songs!=='undefined'&&Array.isArray(songs))?songs:[];
  const allTags=()=>(typeof songsTags!=='undefined'&&songsTags)?songsTags:{};
  const tagsOf=id=>(allTags()[id]&&allTags()[id].tags)||[];
  const mainTag=id=>{
    const tags=tagsOf(id).filter(tag=>tag!=='Altri canti');
    return tags.sort((a,b)=>TAG_ORDER.indexOf(a)-TAG_ORDER.indexOf(b))[0]||'';
  };
  const isNarrow=()=>window.matchMedia('(max-width:820px)').matches;

  function searchFor(text){
    const all=document.getElementById('filterAll');
    if(all&&!all.classList.contains('active'))all.click();
    search.value=text;
    search.dispatchEvent(new Event('input',{bubbles:true}));
  }

  /* ---------- Tema: automatico / chiaro / scuro ---------- */
  const THEME_KEY='rdTheme';
  const THEMES=[['auto','Automatico'],['light','Chiaro'],['dark','Scuro']];
  // Su iPad, finché non si sceglie dal menu, si parte in scuro: in chiesa la luce dà
  // meno fastidio. Stessa regola nello script in testa a index.html.
  const isIpad=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const DEFAULT_THEME=isIpad?'dark':'auto';
  const savedTheme=()=>{try{return localStorage.getItem(THEME_KEY)||DEFAULT_THEME;}catch(error){return DEFAULT_THEME;}};
  function applyTheme(theme){
    if(theme==='light'||theme==='dark')document.documentElement.dataset.theme=theme;
    else delete document.documentElement.dataset.theme;
    const dark=theme==='dark'||(theme!=='light'&&window.matchMedia('(prefers-color-scheme:dark)').matches);
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=dark?'#0f1a30':'#16233d';
    document.documentElement.classList.toggle('rd-dark',dark);
  }
  applyTheme(savedTheme());
  const menuDivider=document.querySelector('#sectionMenu .section-menu-divider');
  if(menuDivider){
    const item=document.createElement('button');
    item.type='button';
    item.className='section-menu-item section-menu-secondary rd-theme-item';
    item.setAttribute('role','menuitem');
    const label=document.createElement('span');
    label.textContent='Tema';
    const value=document.createElement('em');
    item.append(label,value);
    const show=()=>{value.textContent=THEMES.find(entry=>entry[0]===savedTheme())[1];};
    item.addEventListener('click',event=>{
      event.stopPropagation();
      const index=THEMES.findIndex(entry=>entry[0]===savedTheme());
      const next=THEMES[(index+1)%THEMES.length][0];
      try{localStorage.setItem(THEME_KEY,next);}catch(error){/* resta valido fino alla chiusura */}
      applyTheme(next);
      show();
    });
    show();
    menuDivider.insertAdjacentElement('afterend',item);
  }

  /* ---------- Filtri ---------- */
  const filters=document.createElement('div');
  filters.className='rd-filters';
  filters.innerHTML=`<button class="rd-filters-toggle" type="button" aria-expanded="false" aria-controls="rdFiltersPanel">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"></path></svg><span>Filtra</span>
    </button>
    <div class="rd-filters-panel" id="rdFiltersPanel" hidden></div>`;
  searchField.insertAdjacentElement('afterend',filters);
  const filtersToggle=filters.querySelector('.rd-filters-toggle');
  const filtersPanel=filters.querySelector('.rd-filters-panel');

  function buildFilters(){
    const counts={};
    Object.values(allTags()).forEach(entry=>(entry.tags||[]).forEach(tag=>{counts[tag]=(counts[tag]||0)+1;}));
    const current=norm(search.value);
    filtersPanel.replaceChildren();
    GROUPS.forEach(([name,tags])=>{
      const present=tags.filter(tag=>counts[tag]);
      if(!present.length)return;
      const label=document.createElement('div');
      label.className='rd-filters-group';
      label.textContent=name;
      const chips=document.createElement('div');
      chips.className='rd-chips';
      present.forEach(tag=>{
        const chip=document.createElement('button');
        chip.type='button';
        chip.className='rd-chip'+(norm(tag)===current?' active':'');
        chip.append(tag);
        const count=document.createElement('em');
        count.textContent=counts[tag];
        chip.append(count);
        chip.addEventListener('click',()=>{
          const active=norm(search.value)===norm(tag);
          searchFor(active?'':tag);
          setFiltersOpen(false);
        });
        chips.append(chip);
      });
      filtersPanel.append(label,chips);
    });
  }
  function setFiltersOpen(open){
    if(open)buildFilters();
    filtersPanel.hidden=!open;
    filtersToggle.setAttribute('aria-expanded',String(open));
  }
  filtersToggle.addEventListener('click',()=>setFiltersOpen(filtersPanel.hidden));

  /* ---------- Elenco: momento accanto all'autore ---------- */
  function decorateTiles(){
    const list=allSongs();
    if(!list.length)return;
    const byKey=new Map();
    list.forEach(song=>byKey.set(song.title+'\n'+(song.sub||''),song));
    tileList.querySelectorAll('.tile-title:not([data-rd])').forEach(title=>{
      title.dataset.rd='1';
      const small=title.querySelector('small');
      const name=(title.firstChild&&title.firstChild.nodeType===3?title.firstChild.textContent:'').trim();
      const song=byKey.get(name+'\n'+(small?small.textContent:''));
      const tag=song&&mainTag(song.id);
      if(!tag)return;
      if(small)small.append(' · '+tag);
      else{
        const added=document.createElement('small');
        added.textContent=tag;
        title.insertBefore(added,title.querySelector('.tile-book-num'));
      }
    });
  }

  /* ---------- Canto: etichette ---------- */
  function currentSongId(){
    const match=location.hash.match(/^#canto\/(.+)$/);
    const fromHash=match?decodeURIComponent(match[1]):null;
    if(fromHash&&allTags()[fromHash])return fromHash;
    // Senza indirizzo del canto (o con un alias) si risale dal titolo mostrato.
    const title=(main.querySelector('.song-title')||{}).textContent||'';
    const sub=(main.querySelector('.song-sub')||{}).textContent||'';
    const same=allSongs().filter(song=>song.title===title.trim());
    if(same.length<=1)return same[0]?same[0].id:fromHash;
    const exact=same.find(song=>song.sub&&sub.trim().startsWith(song.sub.replace(/\s*·\s*Capo.*$/i,'')));
    return (exact||same[0]).id;
  }
  function decorateSong(){
    const head=main.querySelector('.song-heading-text');
    const sheet=main.querySelector('.sheet');
    if(!head||!sheet)return;

    if(!head.querySelector('.rd-tags')){
      const id=currentSongId();
      const tags=id?tagsOf(id).filter(tag=>tag!=='Altri canti'):[];
      const box=document.createElement('div');
      box.className='rd-tags';
      tags.forEach(tag=>{
        const pill=document.createElement('button');
        pill.type='button';
        pill.className='rd-tag';
        pill.textContent=tag;
        pill.title=`Mostra i canti per: ${tag}`;
        pill.addEventListener('click',()=>{
          searchFor(tag);
          if(isNarrow()){
            const back=document.getElementById('backList');
            if(back)back.click();
          }
        });
        box.append(pill);
      });
      box.hidden=!tags.length;
      head.append(box);
    }

    if(!main.querySelector('.rd-ev-next')){
      const next=renderEventNext();
      if(next)sheet.insertAdjacentElement('afterend',next);
    }
  }

  /* ---------- Home: "Che cosa cantiamo oggi?" ---------- */
  const RECENT_KEY='rdRecentSongs';
  const MASS_MOMENTS=GROUPS[0][1];
  const app=document.querySelector('.app');
  const home=document.createElement('section');
  home.id='rdHome';
  home.setAttribute('aria-label','Oggi');
  if(app)app.append(home);

  const readJson=(key,fallback)=>{
    try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback;}
    catch(error){return fallback;}
  };
  const songById=id=>allSongs().find(song=>song.id===id);
  function openSong(id){
    location.hash='#canto/'+encodeURIComponent(id);
  }
  function showListView(buttonId){
    document.body.classList.remove('rd-at-home');
    const button=document.getElementById(buttonId);
    if(button&&!button.classList.contains('active'))button.click();
    updateTabbar();
    window.scrollTo({top:0,behavior:'auto'});
  }
  // Uso personale dei canti, solo su questo dispositivo: {id:{n:aperture,t:ultima}}.
  const USE_KEY='rdSongUse';
  let countedId='';
  function rememberSong(){
    if(!document.body.classList.contains('song-open')){countedId='';return;}
    const id=currentSongId();
    if(!id||!songById(id))return;
    const recent=readJson(RECENT_KEY,[]).filter(item=>item!==id);
    recent.unshift(id);
    try{localStorage.setItem(RECENT_KEY,JSON.stringify(recent.slice(0,24)));}catch(error){/* spazio pieno: pazienza */}
    // Lo stesso canto rimasto aperto non si conta due volte.
    if(id===countedId)return;
    countedId=id;
    const use=readJson(USE_KEY,{});
    const entry=use[id]||{n:0,t:0};
    use[id]={n:entry.n+1,t:Date.now()};
    try{localStorage.setItem(USE_KEY,JSON.stringify(use));}catch(error){/* spazio pieno: pazienza */}
  }
  // "Più usati": contano le aperture, ma quelle vecchie pesano meno
  // (dimezzano ogni ~3 mesi), così sale in cima il repertorio del periodo.
  function mostUsedIds(){
    const use=readJson(USE_KEY,{});
    const now=Date.now();
    return Object.entries(use)
      .filter(([id,entry])=>songById(id)&&entry.n>=2)
      .map(([id,entry])=>[id,entry.n*Math.pow(.5,(now-entry.t)/(90*864e5))])
      .sort((a,b)=>b[1]-a[1])
      .map(([id])=>id);
  }
  // Più aperti da tutti (Firestore songStats), letti una volta per visita.
  let globalTop=null;
  let globalLoading=false;
  function loadGlobalTop(){
    if(globalTop||globalLoading||!window.firebase?.firestore)return;
    globalLoading=true;
    firebase.firestore().collection('songStats').orderBy('openCount','desc').limit(80).get()
      .then(snapshot=>{
        globalTop=snapshot.docs.map(doc=>doc.id).filter(id=>songById(id));
        if(document.body.classList.contains('rd-at-home'))renderHome();
      })
      .catch(error=>console.warn('Classifica canti non disponibile.',error))
      .finally(()=>{globalLoading=false;});
  }
  // "Aperti di frequente": per ogni momento della Messa il canto più fatto.
  // Prima contano le aperture su questo dispositivo, poi la classifica generale.
  function bySection(){
    const tags=allTags();
    const ranking=[...new Set([...mostUsedIds(),...(globalTop||[])])];
    const picked=new Set();
    return MASS_MOMENTS.map(tag=>{
      const id=ranking.find(item=>!picked.has(item)&&(tags[item]?.tags||[]).includes(tag));
      if(!id)return null;
      picked.add(id);
      return [id,tag];
    }).filter(Boolean);
  }
  const SHELF_KEY='rdHomeShelf';
  const TOP_SIZE=10;

  function el(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  const svg=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const ICON_LIST=svg('<path d="M4 6h10M4 12h7M4 18h8M18 8v6M15 11h6"></path>');
  const ICON_NEXT=svg('<path d="m9 18 6-6-6-6"></path>');
  const ICON_PREV=svg('<path d="m15 18-6-6 6-6"></path>');
  const ICON_PLAY=svg('<path d="M7 4v16l13-8z"></path>');
  const ICON_SEARCH=svg('<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>');

  /* Scalette della parrocchia (Castelmonte, Natale, Pasqua…): archivio nella
     sezione Scalette, la più recente in alto. Per aggiungerne una basta un
     nuovo elemento in cima. "home":{from,until} la mette anche in cima alla
     home in quei giorni. id:null = canto non ancora nel canzoniere. */
  const SCALETTE=[
    {
      id:'natale-2026',
      title:'Messa di Natale',
      when:'Venerdì 25 dicembre 2026, mattina',
      home:{from:'2026-12-23T00:00:00',until:'2026-12-25T23:59:59'},
      songs:[
        ['Ingresso','cantate-al-signore-ricci'],
        ['Atto penitenziale','signore-pieta-buttazzo'],
        ['Gloria','gloria-gen-verde'],
        ['Vangelo','jesus-christ-you-are-my-life'],
        ['Offertorio','venimus-adorare-eum-emmanuel-inno-gmg-2005'],
        ['Santo','santo-gen-messa-come-fuoco-vivo'],
        ['Agnello di Dio','agnello-di-dio'],
        ['Comunione','emmanuel'],
        ['Comunione','adesso-e-la-pienezza'],
        ['Finale','tu-sei-bambino-capo-2-3-4']
      ]
    },
    {
      id:'vigilia-2026',
      title:'Messa della Vigilia di Natale',
      when:'Giovedì 24 dicembre 2026',
      home:{from:'2026-12-23T00:00:00',until:'2026-12-25T03:00:00'},
      songs:[
        ['Ingresso','in-notte-placida'],
        ['Atto penitenziale','signore-pieta-buttazzo'],
        ['Gloria','gloria-gen-verde'],
        ['Vangelo','jesus-christ-you-are-my-life'],
        ['Offertorio','tu-scendi-dalle-stelle'],
        ['Santo','santo-e-il-signore-la-tua-dimora'],
        ['Agnello di Dio','agnello-di-dio'],
        ['Comunione','adesso-e-la-pienezza'],
        ['Finale','tu-sei-bambino-capo-2-3-4']
      ]
    },
    {
      id:'castelmonte-2026',
      title:'Pellegrinaggio a Castelmonte',
      when:'Domenica 11 ottobre 2026',
      songs:[
        ['Ingresso','ave-maria'],
        ['Atto penitenziale','signore-pieta-versione-2'],
        ['Gloria','gloria-gen-verde'],
        ['Vangelo','alleluia-buttazzo'],
        ['Offertorio','benedizione-a-frate-leone'],
        ['Santo','santo-gen-messa-come-fuoco-vivo'],
        ['Comunione','re-dei-re-capo-1'],
        ['Finale','salve-regina']
      ]
    }
  ];
  const ACTIVE_KEY='rdScalettaAttiva';
  const scalettaById=id=>SCALETTE.find(item=>item.id===id);
  // In ordine di data: SCALETTE ha la più recente in alto, la home il contrario.
  const scaletteOnHome=()=>SCALETTE.filter(item=>{
    const now=Date.now();
    return item.home&&now>=Date.parse(item.home.from)&&now<=Date.parse(item.home.until);
  }).reverse();
  // Si ricorda quale scaletta si sta seguendo, per "Precedente" e "Prossimo" in fondo ai canti.
  function followScaletta(item,songId){
    try{sessionStorage.setItem(ACTIVE_KEY,item.id);}catch(error){/* niente "Prossimo" */}
    openSong(songId);
  }
  function renderScaletta(item){
    const card=el('section','rd-ev');
    const head=el('div','rd-ev-head');
    head.append(el('h3','',item.title),el('p','',item.when));
    const firstId=item.songs.map(entry=>entry[1]).find(id=>id&&songById(id));
    if(firstId){
      const go=el('button','rd-sl-go');
      go.type='button';
      go.innerHTML=ICON_PLAY+'<span>Inizia</span>';
      go.addEventListener('click',()=>followScaletta(item,firstId));
      head.append(go);
    }
    const list=el('ol','rd-ev-list');
    item.songs.forEach(([moment,id,fallback])=>{
      const song=id&&songById(id);
      const row=el(song?'button':'div','rd-ev-row'+(song?'':' is-missing'));
      if(song){
        row.type='button';
        row.addEventListener('click',()=>followScaletta(item,song.id));
      }
      const text=el('span','rd-ev-text');
      text.append(el('small','',moment),el('b','',song?song.title:fallback));
      const note=song?(song.sub||''):'Non ancora nel canzoniere';
      if(note)text.append(el('em','',note));
      row.append(text);
      if(song)row.insertAdjacentHTML('beforeend',ICON_NEXT);
      const li=el('li');
      li.append(row);
      list.append(li);
    });
    card.append(head,list);
    return card;
  }

  // Una riga per scaletta, si apre al tocco.
  function scalettaRow(item){
    const details=el('details','rd-arch-item');
    details.dataset.scaletta=item.id;
    const summary=el('summary');
    const text=el('span','rd-arch-text');
    text.append(el('b','',item.title),el('small','',item.when));
    summary.append(text);
    summary.insertAdjacentHTML('beforeend',ICON_NEXT);
    details.append(summary,renderScaletta(item).querySelector('.rd-ev-list'));
    return details;
  }

  // Sulla home: una sola scaletta è già aperta, più scalette sono righe.
  const openOnHome=new Set();
  function renderHomeScalette(){
    const items=scaletteOnHome();
    if(items.length<2)return items.map(renderScaletta);
    const box=el('section','rd-home-scalette');
    box.append(el('h3','','Scalette della Messa'));
    items.forEach(item=>{
      const row=scalettaRow(item);
      // La home si ridisegna quando arriva la classifica: resta aperto ciò che lo era.
      row.open=openOnHome.has(item.id);
      row.addEventListener('toggle',()=>{
        if(row.open)openOnHome.add(item.id);
        else if(row.isConnected)openOnHome.delete(item.id);
      });
      box.append(row);
    });
    return [box];
  }

  // Archivio nella sezione Scalette.
  function renderArchive(){
    const library=document.getElementById('setlistLibrary');
    const grid=document.getElementById('cloudSetlistsList');
    if(!library||!grid||library.querySelector('.rd-arch')||!allSongs().length)return;
    const box=el('div','rd-arch');
    box.append(el('h3','rd-arch-title','Scalette della parrocchia'));
    SCALETTE.forEach(item=>box.append(scalettaRow(item)));
    box.append(el('h3','rd-arch-title','Le tue scalette'));
    library.querySelector('.setlist-library-heading').after(box);
  }

  // Apre la sezione Scalette con la scaletta indicata già aperta.
  function openScaletta(id){
    if(document.body.classList.contains('song-open')){
      // Con lo stato "list" il pulsante chiude il canto senza history.back(),
      // che da un link diretto uscirebbe dal sito.
      history.replaceState({view:'list'},'',location.pathname+location.search);
      document.getElementById('backList')?.click();
    }
    showListView('filterSetlist');
    renderArchive();
    const target=document.querySelector(`.rd-arch .rd-arch-item[data-scaletta="${id}"]`);
    if(!target)return;
    document.querySelectorAll('.rd-arch .rd-arch-item').forEach(item=>{item.open=item===target;});
    requestAnimationFrame(()=>{
      target.scrollIntoView({block:'center'});
      target.querySelector('summary').focus({preventScroll:true});
    });
  }

  // La scaletta personale aperta, nello stesso formato di quelle della parrocchia:
  // al posto del momento della Messa c'è la posizione («2 di 5»).
  const PERSONAL_KEY='personale';
  function personalScaletta(){
    const ids=(window.personalSetlistIds?.()||[]).filter(songById);
    return {id:PERSONAL_KEY,songs:ids.map((id,index)=>[`${index+1} di ${ids.length}`,id])};
  }
  // Un canto aperto dalla propria scaletta segue quella, anche se è pure in una della parrocchia.
  tileList.addEventListener('click',event=>{
    if(!tileList.classList.contains('setlist-song-list')||!event.target.closest('.tile'))return;
    try{sessionStorage.setItem(ACTIVE_KEY,PERSONAL_KEY);}catch(error){/* resta quella di prima */}
  },true);

  // In fondo a un canto della scaletta: il canto precedente e il successivo, senza tornare alla home.
  function renderEventNext(){
    const id=currentSongId();
    const has=item=>Boolean(item)&&item.songs.some(entry=>entry[1]===id);
    let followed='';
    try{followed=sessionStorage.getItem(ACTIVE_KEY)||'';}catch(error){/* nessuna */}
    const personal=personalScaletta();
    // Prima quella che si sta seguendo, poi quella di oggi, poi la propria.
    const active=[followed===PERSONAL_KEY?personal:scalettaById(followed),...scaletteOnHome(),personal].find(has);
    if(!active)return null;
    const steps=active.songs.filter(item=>item[1]&&songById(item[1]));
    const index=steps.findIndex(item=>item[1]===id);
    if(index<0)return null;
    const box=el('nav','rd-ev-next'+(active===personal?' is-personal':''));
    box.setAttribute('aria-label','Scaletta');
    const link=(step,label,className,icon,iconPlace)=>{
      const go=el('button','rd-ev-next-go '+className);
      go.type='button';
      const text=el('span','rd-ev-text');
      const kicker=el('small','',label);
      kicker.append(el('span','rd-ev-moment',' · '+step[0]));
      text.append(kicker,el('b','',songById(step[1]).title));
      go.append(text);
      go.insertAdjacentHTML(iconPlace,icon);
      go.addEventListener('click',()=>{openSong(step[1]);window.scrollTo({top:0,behavior:'auto'});});
      return go;
    };
    const previous=steps[index-1];
    const following=steps[index+1];
    if(previous)box.append(link(previous,'Precedente','is-prev',ICON_PREV,'afterbegin'));
    box.append(following
      ?link(following,'Prossimo','is-next',ICON_NEXT,'beforeend')
      :el('p','rd-ev-next-end','Ultimo canto della scaletta'));
    return box;
  }

  // Una riga della home: momento (o posizione) a sinistra, canto a destra.
  function orderButton(label,title,sub,onClick,isEmpty){
    const button=el('button','rd-order-song'+(isEmpty?' is-empty':''));
    button.type='button';
    const text=el('span');
    text.append(el('b','',title));
    if(sub)text.append(el('em','',sub));
    button.append(el('small','',label),text);
    button.addEventListener('click',onClick);
    return button;
  }

  function renderHome(){
    if(!allSongs().length)return;
    const box=el('div','rd-home');

    const fakeSearch=el('button','rd-home-search');
    fakeSearch.type='button';
    fakeSearch.innerHTML=ICON_SEARCH+'<span>Cerca titolo, parole o numero…</span>';
    fakeSearch.addEventListener('click',()=>{showListView('filterAll');search.focus();});

    box.append(fakeSearch);
    if(isNatale())box.append(nataleBanner());
    box.append(...renderHomeScalette());

    // La Messa in ordine: per ogni momento il canto aperto più spesso e, a destra,
    // tutti i canti di quel momento. Accanto, la top ten.
    loadGlobalTop();
    const counts={};
    Object.values(allTags()).forEach(entry=>(entry.tags||[]).forEach(tag=>{counts[tag]=(counts[tag]||0)+1;}));
    const showMoment=tag=>{
      document.body.classList.remove('rd-at-home');
      searchFor(tag);
      updateTabbar();
      window.scrollTo({top:0,behavior:'auto'});
    };
    const usual=new Map(bySection().map(([id,tag])=>[tag,id]));
    const massRows=()=>MASS_MOMENTS.filter(tag=>counts[tag]).map(tag=>{
      const row=el('li','rd-order-row');
      const song=songById(usual.get(tag));
      const all=el('button','rd-order-all',counts[tag]===1?'1 canto':`${counts[tag]} canti`);
      all.type='button';
      all.setAttribute('aria-label',`${tag}: ${all.textContent}`);
      all.insertAdjacentHTML('beforeend',ICON_NEXT);
      all.addEventListener('click',()=>showMoment(tag));
      row.append(orderButton(tag,song?song.title:'Scegli un canto',song?song.sub:'',()=>song?openSong(song.id):showMoment(tag),!song),all);
      return row;
    });
    const topRows=()=>(globalTop||[]).filter(id=>songById(id)).slice(0,TOP_SIZE).map((id,index)=>{
      const row=el('li','rd-order-row is-ranked');
      const song=songById(id);
      row.append(orderButton(String(index+1),song.title,song.sub,()=>openSong(id)));
      return row;
    });
    const shelves=[
      ['tuoi','Momenti della Messa',massRows(),'Per ogni momento, il canto aperto più spesso. A destra, tutti gli altri.'],
      ['tutti','Top ten',topRows(),'I dieci canti più aperti da tutti.']
    ].filter(([,,rows])=>rows.length);
    if(shelves.length){
      let current=null;
      try{current=localStorage.getItem(SHELF_KEY);}catch(error){/* niente */}
      if(!shelves.some(([key])=>key===current))current=shelves[0][0];
      const tabs=el('div','rd-order-tabs');
      const note=el('p','rd-order-note');
      const list=el('ol','rd-order');
      const show=key=>{
        tabs.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.key===key)));
        const shelf=shelves.find(([name])=>name===key);
        note.textContent=shelf[3];
        list.replaceChildren(...shelf[2]);
      };
      shelves.forEach(([key,label])=>{
        const tab=el('button','',label);
        tab.type='button';
        tab.dataset.key=key;
        tab.addEventListener('click',()=>{
          try{localStorage.setItem(SHELF_KEY,key);}catch(error){/* niente */}
          show(key);
        });
        tabs.append(tab);
      });
      show(current);
      box.append(tabs,note,list);
    }

    home.replaceChildren(box);
  }

  /* Barra in basso (telefono e iPad verticale) */
  const tabbar=el('nav','rd-tabbar');
  tabbar.setAttribute('aria-label','Sezioni');
  const TABS=[
    ['home','Oggi',svg('<path d="m3 11 9-7 9 7v9H3z"></path><path d="M10 20v-6h4v6"></path>')],
    ['filterAll','Canti',svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"></path><path d="M4 19V5"></path>')],
    ['filterFavorites','Preferiti',svg('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"></path>')],
    ['filterSetlist','Scalette',ICON_LIST]
  ];
  TABS.forEach(([target,label,icon])=>{
    const button=el('button');
    button.type='button';
    button.dataset.target=target;
    button.innerHTML=icon+`<span>${label}</span>`;
    button.addEventListener('click',()=>{
      if(target==='home'){
        document.body.classList.add('rd-at-home');
        renderHome();
        updateTabbar();
        window.scrollTo({top:0,behavior:'auto'});
      }else showListView(target);
    });
    tabbar.append(button);
  });
  document.body.append(tabbar);
  function updateTabbar(){
    const onHome=document.body.classList.contains('rd-at-home');
    tabbar.querySelectorAll('button').forEach(button=>{
      const target=button.dataset.target;
      const active=target==='home'?onHome:(!onHome&&document.getElementById(target)?.classList.contains('active'));
      button.classList.toggle('active',Boolean(active));
    });
  }

  // Tocco sull'intestazione: si torna alla home.
  const header=document.querySelector('body > header');
  const brand=header&&header.querySelector('h1');
  if(brand){
    brand.setAttribute('aria-label','Canzoniere San Marco, Udine: torna a Oggi');
    brand.innerHTML='<span class="rd-brand-name">Canzoniere</span><span class="rd-brand-place">Parrocchia San Marco, Udine</span>';
  }
  if(header)header.addEventListener('click',()=>{
    document.body.classList.add('rd-at-home');
    if(document.body.classList.contains('song-open')){
      const back=document.getElementById('backList');
      if(back)back.click();
    }
    renderHome();
    updateTabbar();
    window.scrollTo({top:0,behavior:'auto'});
  });

  /* ---------- Natale 2026: cielo di Betlemme nell'intestazione ----------
     Si accende e si spegne da solo secondo NATALE.from/until (ora del
     dispositivo). Easter egg: un tocco sulla stella apre gli auguri. */
  const NATALE={
    from:'2026-12-23T00:00:00',until:'2027-01-06T23:59:59',
    scalette:[['vigilia-2026','Messa della Vigilia'],['natale-2026','Messa del 25']]
  };
  // Auguri del periodo: vale l'ultima riga già cominciata.
  const AUGURI=[
    [NATALE.from,'Buon Natale','Gloria a Dio nel più alto dei cieli e sulla terra pace agli uomini, che egli ama.','Lc 2,14'],
    ['2026-12-31T00:00:00','Buon anno','Ti benedica il Signore e ti custodisca.','Nm 6,24'],
    ['2027-01-02T00:00:00','Buona Epifania','Abbiamo visto spuntare la sua stella e siamo venuti ad adorarlo.','Mt 2,2']
  ];
  const STAR='M0-10 2.1-2.1 10 0 2.1 2.1 0 10-2.1 2.1-10 0-2.1-2.1z';
  const BETHLEHEM='M0 60V44q40-9 78-5V29h15v-6h13v14h12V26q9-10 18 0v11h15v-9h20v9h13V24h10V13l5-6 5 6v11h10v14h16v-8h17v8h12V27q8-9 16 0v12q58-6 115 5v16z';
  const isNatale=()=>{
    const now=Date.now();
    return now>=Date.parse(NATALE.from)&&now<=Date.parse(NATALE.until);
  };
  const calmMotion=()=>window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Neve su canvas: gira solo finché il riquadro è in vista.
  function startSnow(canvas,count=Math.min(130,Math.round(canvas.clientWidth/6)+40)){
    const context=canvas.getContext('2d');
    if(!context)return ()=>{};
    let width=0,height=0,frame=0,last=0;
    const resize=()=>{
      const ratio=Math.min(window.devicePixelRatio||1,2);
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      canvas.width=width*ratio;
      canvas.height=height*ratio;
      context.setTransform(ratio,0,0,ratio,0,0);
    };
    resize();
    const flakes=Array.from({length:count},()=>({
      x:Math.random()*width,y:Math.random()*height,r:.7+Math.random()*2.1,phase:Math.random()*6.28
    }));
    const draw=time=>{
      const step=Math.min(50,time-(last||time))/1000;
      last=time;
      context.clearRect(0,0,width,height);
      context.fillStyle='#fff';
      flakes.forEach(flake=>{
        flake.y+=(14+flake.r*17)*step;
        flake.x+=Math.sin(time/1600+flake.phase)*9*step;
        if(flake.y>height+4){flake.y=-4;flake.x=Math.random()*width;}
        context.globalAlpha=.25+flake.r*.22;
        context.beginPath();
        context.arc(flake.x,flake.y,flake.r,0,6.283);
        context.fill();
      });
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    window.addEventListener('resize',resize);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);};
  }

  const augurioDiOggi=()=>AUGURI.filter(([from])=>Date.now()>=Date.parse(from)).pop()||AUGURI[0];
  const twinkle=(stars,size)=>stars.map(([x,y,scale],index)=>
    `<svg viewBox="-10 -10 20 20" style="left:${x}%;top:${y}%;width:${size*scale}px;animation-delay:${-index*.9}s"><path d="${STAR}"/></svg>`).join('');
  const WINDOWS=[[84,36],[98,28],[98,35],[112,35],[125,33],[143,33],[158,34],[166,34],[189,31],[199,33],[199,25],[221,35],[237,33],[251,34],[266,34]];

  // Riquadro in cima alla home. È sempre lo stesso nodo, così la neve non
  // riparte ogni volta che la home si ridisegna.
  let banner=null;
  function nataleBanner(){
    const [,title,verse]=augurioDiOggi();
    if(!banner){
      banner=el('button','rd-natale-banner');
      banner.type='button';
      banner.innerHTML=`<span class="rd-natale-banner-sky" aria-hidden="true">${twinkle([[5,11,.8],[20,14,.5],[33,8,.6],[45,15,.9],[53,30,.5],[59,46,.6],[64,12,.8],[91,20,.7],[95,48,.5]],15)}<svg class="rd-natale-banner-comet" viewBox="-12 -12 124 74"><defs><linearGradient id="rdBannerTail" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#e0bc6a" stop-opacity=".75"/><stop offset="1" stop-color="#e0bc6a" stop-opacity="0"/></linearGradient></defs><path d="M-1 5 110 58 5-1z" fill="url(#rdBannerTail)"/><path d="${STAR}" fill="#f6dc9c"/></svg><i class="rd-natale-banner-ground"></i><svg class="rd-natale-banner-town" viewBox="74 8 204 52"><path d="${BETHLEHEM}"/>${WINDOWS.map(([x,y])=>`<rect x="${x}" y="${y}" width="2" height="3" rx=".6"/>`).join('')}</svg><canvas></canvas></span><span class="rd-natale-banner-text"><b></b><small></small></span>`;
      banner.addEventListener('click',openAuguri);
      let stopSnow=null;
      if(!calmMotion()&&'IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting&&!stopSnow){
          const canvas=banner.querySelector('canvas');
          stopSnow=startSnow(canvas,Math.round(canvas.clientWidth/16)+14);
        }else if(!entry.isIntersecting&&stopSnow){stopSnow();stopSnow=null;}
      }).observe(banner);
    }
    banner.querySelector('b').textContent=title;
    banner.querySelector('small').textContent=verse;
    return banner;
  }

  function openAuguri(){
    if(document.querySelector('.rd-natale'))return;
    const [,title,verse,source]=augurioDiOggi();
    const dialog=el('dialog','rd-natale');
    dialog.setAttribute('aria-labelledby','rdNataleTitle');
    dialog.innerHTML=`<canvas aria-hidden="true"></canvas>
      <svg class="rd-natale-comet" viewBox="-12 -12 124 74" aria-hidden="true"><defs><linearGradient id="rdNataleTail" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#e0bc6a" stop-opacity=".75"/><stop offset="1" stop-color="#e0bc6a" stop-opacity="0"/></linearGradient></defs><path d="M-1 5 110 58 5-1z" fill="url(#rdNataleTail)"/><path d="${STAR}" fill="#f6dc9c"/></svg>
      <svg class="rd-natale-town" viewBox="0 0 390 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${BETHLEHEM}"/></svg>`;
    const card=el('div','rd-natale-card');
    const heading=el('h2','',title);
    heading.id='rdNataleTitle';
    const quote=el('p','',`«${verse}»`);
    quote.append(el('small','',source));
    const actions=el('div','rd-natale-actions');
    const close=el('button','rd-natale-close','Chiudi');
    close.type='button';
    const masses=el('div','rd-natale-masses');
    // Passata la Messa, il suo pulsante non compare più.
    NATALE.scalette.filter(([id])=>scaletteOnHome().some(item=>item.id===id)).forEach(([id,label])=>{
      const go=el('button','rd-natale-go',label);
      go.type='button';
      go.addEventListener('click',()=>{dialog.close();openScaletta(id);});
      masses.append(go);
    });
    if(masses.childElementCount)actions.append(masses);
    actions.append(close);
    card.append(heading,quote,actions);
    dialog.append(card);
    document.body.append(dialog);

    let stopSnow=()=>{};
    dialog.addEventListener('close',()=>{stopSnow();dialog.remove();});
    close.addEventListener('click',()=>dialog.close());
    dialog.showModal();
    if(!calmMotion())stopSnow=startSnow(dialog.querySelector('canvas'));
  }

  function syncNatale(){
    if(!header)return;
    const sky=header.querySelector('.rd-natale-sky');
    document.documentElement.classList.toggle('rd-natale-on',isNatale());
    if(!isNatale()){
      banner?.remove();
      sky?.remove();
      header.querySelector('.rd-natale-star')?.remove();
      return;
    }
    if(sky||typeof HTMLDialogElement==='undefined')return;
    const scene=el('div','rd-natale-sky');
    scene.setAttribute('aria-hidden','true');
    scene.innerHTML=`<i class="rd-natale-ground"></i>${twinkle([[22,24,.7],[30,52,.5],[38,18,.8],[45,42,.6],[52,14,.6],[59,34,.9],[66,12,.6],[73,26,.7],[80,8,.6],[88,16,.8]],9)}<svg class="rd-natale-town-small" viewBox="74 8 204 52"><path d="${BETHLEHEM}"/>${WINDOWS.map(([x,y])=>`<rect x="${x}" y="${y}" width="2" height="3" rx=".6"/>`).join('')}</svg>`;
    const star=el('button','rd-natale-star');
    star.type='button';
    star.setAttribute('aria-label','Auguri di Natale');
    star.innerHTML=`<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="${STAR}"/></svg>`;
    star.addEventListener('click',event=>{event.stopPropagation();openAuguri();});
    header.append(scene,star);
  }
  syncNatale();
  // App lasciata aperta per giorni: si ricontrolla la data quando si torna.
  document.addEventListener('visibilitychange',syncNatale);

  // All'avvio senza un canto nell'indirizzo si parte dalla home.
  if(!/^#canto[/-]/.test(location.hash))document.body.classList.add('rd-at-home');
  // Canto inesistente nell'indirizzo (link vecchio o sbagliato): app.js toglie l'hash e mostra l'elenco, si torna alla home.
  else{
    const startup=new MutationObserver(()=>{
      startup.disconnect();
      if(location.hash||document.body.classList.contains('song-open'))return;
      document.body.classList.add('rd-at-home');
      renderHome();
      updateTabbar();
    });
    startup.observe(tileList,{childList:true});
  }
  let wasSongOpen=document.body.classList.contains('song-open');
  new MutationObserver(()=>{
    const open=document.body.classList.contains('song-open');
    if(open===wasSongOpen)return;
    wasSongOpen=open;
    if(open){
      rememberSong();
      // Se l'elenco scorre per conto suo, porta in vista il canto aperto.
      const board=document.querySelector('.board');
      const active=tileList.querySelector('.tile.active');
      if(board&&active&&getComputedStyle(board).overflowY==='auto'){
        const box=board.getBoundingClientRect();
        const row=active.getBoundingClientRect();
        const visibleBottom=Math.min(box.bottom,window.innerHeight);
        if(row.top<box.top+70||row.bottom>visibleBottom-10){
          board.scrollTop+=row.top-box.top-(visibleBottom-box.top)/2+row.height/2;
        }
      }
    }
    else{renderHome();updateTabbar();}
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.getElementById('sectionMenu')?.addEventListener('click',()=>setTimeout(updateTabbar,0));

  new MutationObserver(()=>{decorateSong();rememberSong();}).observe(main,{childList:true});
  new MutationObserver(()=>{decorateTiles();if(!home.firstChild)renderHome();renderArchive();}).observe(tileList,{childList:true});
  decorateTiles();
  decorateSong();
  renderHome();
  renderArchive();
  updateTabbar();

  /* ---------- Versione nuova pubblicata: avviso "Aggiorna" ----------
     Nell'app installata non c'è il "tira per aggiornare": quando si torna
     nel canzoniere si confrontano i file ?v= della pagina con quelli
     pubblicati e, se sono cambiati, basta un tocco per ricaricare. */
  const versioned=root=>[...root.querySelectorAll('script[src],link[rel="stylesheet"][href]')]
    .map(node=>node.getAttribute('src')||node.getAttribute('href'))
    .filter(url=>/\?v=/.test(url)).sort().join(' ');
  const loadedVersion=versioned(document);
  let updateBanner=null;
  async function checkForUpdate(){
    if(updateBanner||navigator.onLine===false||document.visibilityState!=='visible')return;
    try{
      const response=await fetch('/index.html',{cache:'no-store'});
      if(!response.ok)return;
      const page=new DOMParser().parseFromString(await response.text(),'text/html');
      const published=versioned(page);
      if(!published||published===loadedVersion)return;
      updateBanner=el('div','rd-update');
      updateBanner.setAttribute('role','status');
      const reload=el('button','rd-sl-go','Aggiorna');
      reload.type='button';
      reload.addEventListener('click',()=>location.reload());
      updateBanner.append(el('span','','Nuova versione del canzoniere'),reload);
      document.body.append(updateBanner);
      // Anche in fondo, accanto al bollino offline.
      const offlineLine=document.getElementById('offlineStatus');
      if(offlineLine){
        const refresh=el('button','rd-refresh','Aggiorna');
        refresh.type='button';
        refresh.addEventListener('click',()=>location.reload());
        offlineLine.append(refresh);
      }
    }catch(error){/* offline o rete lenta: si riprova al prossimo ritorno */}
  }
  // L'elenco scende fin sotto al piede della pagina: serve sapere dove
  // finisce l'elenco e quanto è alto il piede, che cambiano con lo schermo.
  const board=document.querySelector('.board');
  const pageFoot=document.querySelector('body > footer');
  if(board && pageFoot && 'ResizeObserver' in window){
    const rootStyle=document.documentElement.style;
    const syncBoardEdge=()=>{
      const right=board.offsetParent ? Math.round(board.getBoundingClientRect().right) : 0;
      rootStyle.setProperty('--rd-board-edge',right+'px');
      rootStyle.setProperty('--rd-foot-h',pageFoot.offsetHeight+'px');
    };
    const observer=new ResizeObserver(syncBoardEdge);
    observer.observe(board);
    observer.observe(pageFoot);
    window.addEventListener('resize',syncBoardEdge);
    syncBoardEdge();
  }
  document.addEventListener('visibilitychange',checkForUpdate);
  window.addEventListener('online',checkForUpdate);
  setTimeout(checkForUpdate,4000);
})();
