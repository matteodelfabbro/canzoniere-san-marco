let songs = [];
let songsTags = {};
let searchSuggestionConfig = {};

const LEGACY_BOOK_NUMBERS=Object.freeze({
  'accogli-i-nostri-doni':1,
  'acqua-siamo-noi':2,
  'adesso-e-la-pienezza':3,
  'adeste-fideles':4,
  'alleluia-ed-oggi-ancora':6,
  'alleluia-canto-per-cristo':7,
  'alleluia-la-nostra-festa':8,
  'alleluia-passeranno-i-cieli':9,
  'amo':12,
  'andate-per-le-strade':13,
  'antica-eterna-danza':15,
  'astro-del-ciel':17,
  'ave-maria':20,
  'ave-o-vergjne':22,
  'beati-voi':24,
  'benedizione-a-frate-leone':25,
  'benedici-o-signore':26,
  'bisognerebbe':27,
  'camminero-in-re':28,
  'camminiamo-incontro-al-signore':29,
  'cantate-al-signore-ricci':32,
  'cantiamo-te':33,
  'chi-ci-separera':36,
  'chi':37,
  'come-fuoco-vivo':43,
  'come-maria':44,
  'con-voce-di-giubilo':46,
  'cristo-e-risorto-veramente':48,
  'dall-aurora-al-tramonto':51,
  'davanti-a-questo-amore':53,
  'del-tuo-spirito-signore':54,
  'devo-dire-che':55,
  'dolce-sentire':57,
  'dove-troveremo-tutto-il-pane':59,
  'e-bello-lodarti':60,
  'ecco-il-nostro-si':62,
  'eccomi-salmo-39':64,
  'ecco-quel-che-abbiamo':65,
  'emmanuel':67,
  'e-sono-solo-un-uomo-symbolum-79':68,
  'fammi-conoscere':69,
  'giovane-donna':71,
  'giovanni':72,
  'gloria-giombini':73,
  'grandi-cose':76,
  'ho-abbandonato':80,
  'il-canto-dei-3-giovani':81,
  'il-canto-dell-amore':82,
  'il-canto-del-mare':83,
  'il-disegno':84,
  'il-giovane-ricco':85,
  'il-pane-che-ci-hai-dato':86,
  'il-signore-e-la-luce':89,
  'il-vascello-dell-amore':92,
  'jesus-christ-you-are-my-life':102,
  'la-canzone-dell-amicizia':103,
  'la-gioia':104,
  'la-mia-anima-canta':106,
  'la-preghiera-di-gesu-e-la-nostra':108,
  'laudato-sii-o-mi-signore':109,
  'laudato-sii-signore-mio':110,
  'le-tue-mani':112,
  'le-tue-meraviglie':113,
  'lode-a-te-o-cristo':118,
  'luce-di-verita':120,
  'mani':122,
  'maria-porta-dell-avvento':124,
  'musica-di-festa':130,
  'nel-tuo-silenzio':131,
  'non-avere-paura':136,
  'non-vivere-di-corsa':137,
  'oggi-e-un-giorno-di-festa':140,
  'ogni-mia-parola':141,
  'ora-e-tempo-di-gioia':142,
  'osanna-al-figlio-di-david':145,
  'padre-nostro-s-andrea':147,
  'pane-del-cielo':149,
  'pane-vivo-sei':150,
  'pietro-vai':154,
  'popoli-tutti':156,
  'quale-gioia-salmo-121':161,
  'qui-con-te':165,
  'regno-nuovo':167,
  'resta-accanto-a-me':168,
  'resta-qui-con-noi':170,
  'resurrezione':171,
  'salve-regina':174,
  'san-francesco':176,
  'santa-maria-del-cammino':177,
  'santo-gen-messa-come-fuoco-vivo':178,
  'santo':179,
  'santo-gen-verde':180,
  'santo-zairese':181,
  'scusa-signore':183,
  'segni-del-tuo-amore':184,
  'segni-nuovi':185,
  'se-m-accogli':186,
  'servo-per-amore':187,
  'se-tu-vedrai':188,
  'signore-pieta-buttazzo':190,
  'spirito-di-dio':193,
  'su-ali-d-aquila':196,
  'symbolum-80-oltre-le-memorie':198,
  'te-al-centro-del-mio-cuore':200,
  'ti-ringrazio-mio-signore':205,
  'ti-seguiro':208,
  'tu-sei':211,
  'symbolum-77-tu-sei-la-mia-vita':212,
  'venimus-adorare-eum-emmanuel-inno-gmg-2005':218,
  'venite-applaudiamo-al-signore':220,
  'verbum-panis':221,
  'vieni-e-seguimi':224,
  'vivere-la-vita':228,
  'vocazione':229,
  'voi-siete-di-dio':230,
});

function legacyBookNumber(song){
  return song&&LEGACY_BOOK_NUMBERS[song.id]||null;
}

function capoText(song){
  const capo=song&&song.capo;
  if(Array.isArray(capo) && capo.length){
    return song.capoOptional
      ? `Volendo capo ${capo.join(' / ')}`
      : `Capo: ${capo.join(' / ')}`;
  }
  if(Number.isInteger(capo) && capo>0){
    return song.capoOptional
      ? `Capo ${capo} (facoltativo)`
      : `Capo consigliato: ${capo}`;
  }
  return '';
}

function capoTransposeStart(song){
  if(song&&song.capoOptional)return 0;
  const capo=Array.isArray(song&&song.capo)?song.capo[0]:song&&song.capo;
  return Number.isInteger(capo) && capo>0?-capo:0;
}

function songSubtitleWithoutCapo(song){
  return String(song&&song.sub||'')
    .replace(/\s*(?:[-·]\s*)?capo\s+\d+(?:\s*\/\s*\d+)*(?:\s*)$/i,'')
    .replace(/[,.\s]+$/,'')
    .trim();
}


const SONG_DATA_VERSION='20261224-notte-placida-2';
const songLoadPromises=new Map();
const SONG_ID_ALIASES={
  'agnello-di-dio-versione-2-capo-3':'agnello-di-dio',
  'dove-due-o-tre':'la-preghiera-di-gesu-e-la-nostra'
};

function canonicalSongId(id){
  return SONG_ID_ALIASES[id]||id;
}

async function loadSongDetail(index){
  const song=songs[index];
  if(!song)throw new Error('Canto non disponibile.');
  if(Array.isArray(song.lines))return song;
  if(songLoadPromises.has(index))return songLoadPromises.get(index);

  const promise=(async()=>{
    const response=await fetch(`./${song.file}?v=${SONG_DATA_VERSION}`);
    if(!response.ok)throw new Error(`${song.title}: file non disponibile (${response.status})`);
    const detail=await response.json();
    songs[index]={...song,...detail,file:song.file};
    return songs[index];
  })().finally(()=>songLoadPromises.delete(index));

  songLoadPromises.set(index,promise);
  return promise;
}

async function loadSongs() {
  const response = await fetch(`./data/songs-index.json?v=${SONG_DATA_VERSION}`);
  if (!response.ok) throw new Error('Impossibile caricare l’indice dei canti.');
  const songIndex = await response.json();
  songs=songIndex.map(item=>({...item}));

  if (!songs.length) {
    throw new Error('Nessun canto è stato caricato correttamente.');
  }

  try{
    const [tagsResponse,suggestionsResponse]=await Promise.all([
      fetch(`./data/songs-tags.json?v=${SONG_DATA_VERSION}`),
      fetch(`./data/search-suggestions.json?v=${SONG_DATA_VERSION}`)
    ]);
    if(tagsResponse.ok)songsTags=await tagsResponse.json();
    if(suggestionsResponse.ok)searchSuggestionConfig=await suggestionsResponse.json();
  }catch(error){
    console.warn('Suggerimenti tematici non disponibili.',error);
    songsTags={};
    searchSuggestionConfig={};
  }
}

async function init() {
  await loadSongs();
document.documentElement.classList.toggle(
  'iphone-standalone-app',
  isIphoneDevice() && isStandaloneApp()
);
const tileList=document.getElementById('tileList');
const tileListHome=document.getElementById('tileListHome');
const main=document.getElementById('main');
const search=document.getElementById('search');
const searchField=search.closest('.search-field');
const searchClear=document.getElementById('searchClear');
const tagSuggestions=document.getElementById('tagSuggestions');
const filterAll=document.getElementById('filterAll');
const filterFavorites=document.getElementById('filterFavorites');
const filterSetlist=document.getElementById('filterSetlist');
const sectionCurrent=document.getElementById('sectionCurrent');
const sectionMenuToggle=document.getElementById('sectionMenuToggle');
const sectionMenu=document.getElementById('sectionMenu');
const sectionSwitcher=document.getElementById('sectionSwitcher');
const menuInstall=document.getElementById('menuInstall');
const menuFeedback=document.getElementById('menuFeedback');
const menuLogin=document.getElementById('menuLogin');
const menuLogout=document.getElementById('menuLogout');
const menuGreeting=document.getElementById('menuGreeting');
const setlistLibrary=document.getElementById('setlistLibrary');
const setlistLibraryTitle=document.getElementById('setlistLibraryTitle');
const setlistBackButton=document.getElementById('setlistBackButton');
const cloudSetlistsList=document.getElementById('cloudSetlistsList');
const cloudSetlistsStatus=document.getElementById('cloudSetlistsStatus');
const newSetlistButton=document.getElementById('newSetlistButton');
const feedbackModal=document.getElementById('feedbackModal');
const feedbackForm=document.getElementById('feedbackForm');
const feedbackClose=document.getElementById('feedbackClose');
const feedbackIntro=document.getElementById('feedbackIntro');
const feedbackSong=document.getElementById('feedbackSong');
const feedbackSongId=document.getElementById('feedbackSongId');
const feedbackPage=document.getElementById('feedbackPage');
const feedbackDevice=document.getElementById('feedbackDevice');
const feedbackStatus=document.getElementById('feedbackStatus');
const offlineStatus=document.getElementById('offlineStatus');
const offlineStatusText=document.getElementById('offlineStatusText');
const installBanner=document.getElementById('installBanner');
const installBannerAction=document.getElementById('installBannerAction');
const installBannerClose=document.getElementById('installBannerClose');
const installBannerIos=document.getElementById('installBannerIos');
let deferredInstallPrompt=null;
let activeIndex=0;
let listMode='all';
let currentUser=null;

// Aperture per utente (per ora solo per gli account in USER_OPENS_ACCOUNTS,
// confrontati come SHA-256 dell'email per non scriverla nel codice).
// Ogni apertura va prima in localStorage ("da inviare"), poi, quando c'è
// connessione e login, viene sommata a userPreferences/{uid}.songOpens con
// increment e tolta dalla coda: offline non si perde e non si conta due volte.
const USER_OPENS_ACCOUNTS=new Set([
  '0507a523cf84b8570a022c79cf5872a1b54d96ee248d50eafac26776189e09fc'
]);
let userOpensEnabled=false;
let userSongOpens={};
let userOpensFlushing=false;
const userOpensKey=uid=>`songOpensCloud:${uid}`;
const userOpensPendingKey=uid=>`songOpensPending:${uid}`;
const userOpensSeededKey=uid=>`songOpensSeeded:${uid}`;
function readJsonStorage(key,fallback){
  try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}
  catch(error){return fallback;}
}
function writeJsonStorage(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));}catch(error){/* spazio pieno */}
}
async function sha256Hex(text){
  if(!window.crypto?.subtle)return '';
  const data=new TextEncoder().encode(String(text||'').trim().toLowerCase());
  const digest=await crypto.subtle.digest('SHA-256',data);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function setupUserOpens(user){
  userOpensEnabled=false;
  userSongOpens={};
  if(!user?.email)return;
  let hash='';
  try{hash=await sha256Hex(user.email);}catch(error){return;}
  if(currentUser?.uid!==user.uid||!USER_OPENS_ACCOUNTS.has(hash))return;
  userOpensEnabled=true;
  userSongOpens=readJsonStorage(userOpensKey(user.uid),{});
  // Una volta per dispositivo: le aperture già contate qui entrano nel conto.
  if(!localStorage.getItem(userOpensSeededKey(user.uid))){
    const pending=readJsonStorage(userOpensPendingKey(user.uid),{});
    Object.entries(localSongUse()).forEach(([id,entry])=>{
      const n=Number(entry?.n)||0;
      if(n>0&&songIndexFromId(id)>=0)pending[id]=(pending[id]||0)+n;
    });
    writeJsonStorage(userOpensPendingKey(user.uid),pending);
    try{localStorage.setItem(userOpensSeededKey(user.uid),'1');}catch(error){/* pazienza */}
  }
  await refreshUserOpens();
  void flushUserOpens();
}
function queueUserSongOpen(id){
  if(!userOpensEnabled||!currentUser||!id)return;
  const key=userOpensPendingKey(currentUser.uid);
  const pending=readJsonStorage(key,{});
  pending[id]=(pending[id]||0)+1;
  writeJsonStorage(key,pending);
  void flushUserOpens();
}
async function flushUserOpens(){
  if(!userOpensEnabled||!currentUser||!db||userOpensFlushing)return;
  if(navigator.onLine===false)return;
  const uid=currentUser.uid;
  const key=userOpensPendingKey(uid);
  const sending=readJsonStorage(key,{});
  const ids=Object.keys(sending).filter(id=>sending[id]>0);
  if(!ids.length)return;
  userOpensFlushing=true;
  try{
    const songOpens={};
    ids.forEach(id=>{songOpens[id]=firebase.firestore.FieldValue.increment(sending[id]);});
    await db.collection('userPreferences').doc(uid).set({
      songOpens,
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    },{merge:true});
    // Toglie dalla coda solo quanto inviato (nel frattempo possono essercene altre).
    const now=readJsonStorage(key,{});
    ids.forEach(id=>{
      now[id]=(now[id]||0)-sending[id];
      if(now[id]<=0)delete now[id];
    });
    writeJsonStorage(key,now);
    await refreshUserOpens();
  }catch(error){
    console.warn('Invio aperture utente rimandato.',error);
  }finally{
    userOpensFlushing=false;
  }
}
async function refreshUserOpens(){
  if(!userOpensEnabled||!currentUser||!db)return;
  try{
    const snapshot=await db.collection('userPreferences').doc(currentUser.uid).get();
    if(snapshot.exists)receiveUserOpens(snapshot.data());
  }catch(error){/* offline: resta la copia locale */}
}
function receiveUserOpens(data){
  if(!userOpensEnabled||!currentUser||!data?.songOpens)return;
  const counts={};
  Object.entries(data.songOpens).forEach(([id,n])=>{if(Number(n)>0)counts[id]=Number(n);});
  userSongOpens=counts;
  writeJsonStorage(userOpensKey(currentUser.uid),counts);
}
// Aperture personali per la ricerca: account (inviate + in coda) se attivo,
// altrimenti quelle di questo dispositivo.
function personalSongUse(){
  if(userOpensEnabled&&currentUser){
    const pending=readJsonStorage(userOpensPendingKey(currentUser.uid),{});
    const total={...userSongOpens};
    Object.entries(pending).forEach(([id,n])=>{total[id]=(Number(total[id])||0)+n;});
    return total;
  }
  const use={};
  Object.entries(localSongUse()).forEach(([id,entry])=>{use[id]=Number(entry?.n)||0;});
  return use;
}
window.addEventListener('online',()=>{void flushUserOpens();});

let auth=null;
let googleProvider=null;
let db=null;
let activeCloudSetlistId=null;
let activeLocalSetlistId=localStorage.getItem('activeLocalSetlistId')||null;
let cloudSyncTimer=null;
let favoriteCloudUnsubscribe=null;
let screenWakeLock=null;
let screenWakeLockRequestPending=false;
let lecternMode=false;
let lecternControlsTimer=null;
let newSetlistBusy=false;
const LOCAL_SETLISTS_KEY='localSetlistsV1';
const LOCAL_SETLISTS_BACKUP_KEY='localSetlistsBeforeSingleSetlistV2';
const GUEST_FAVORITES_KEY='favoriteSongs';

function firstNameFromUser(user){
  const fullName=String(user?.displayName||'').trim();
  if(fullName)return fullName.split(/\s+/)[0];
  const emailName=String(user?.email||'').split('@')[0].trim();
  return emailName||'utente';
}

async function renderAuthMenu(user){
  if(favoriteCloudUnsubscribe){
    favoriteCloudUnsubscribe();
    favoriteCloudUnsubscribe=null;
  }
  currentUser=user||null;
  const loggedIn=Boolean(currentUser);
  menuGreeting.hidden=!loggedIn;
  menuLogout.hidden=!loggedIn;
  menuLogin.hidden=loggedIn;
  if(loggedIn){
    const firstName=firstNameFromUser(currentUser);
    menuGreeting.textContent=`Ciao ${firstName}!`;
    activeCloudSetlistId=localStorage.getItem(`activeCloudSetlistId:${currentUser.uid}`)||null;
    await loadCloudFavorites();
    await setupUserOpens(currentUser);
    await maybeMigrateLocalSetlists();
  }else{
    activeCloudSetlistId=null;
    userOpensEnabled=false;
    userSongOpens={};
    favorites=new Set(readStoredFavorites(GUEST_FAVORITES_KEY));
    ensureActiveLocalSetlist();
  }
  if(listMode==='setlist')updateSetlistSectionTitle();
  updateSetlistLibraryVisibility();
}

function initFirebaseAuth(){
  if(!window.firebase?.auth){
    console.warn('Firebase Authentication non disponibile in questo ambiente.');
    renderAuthMenu(null);
    return;
  }
  auth=firebase.auth();
  if(window.firebase?.firestore)db=firebase.firestore();
  googleProvider=new firebase.auth.GoogleAuthProvider();
  auth.languageCode='it';
  auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error=>{
    console.warn('Persistenza login non impostata.',error);
  });
  auth.onAuthStateChanged(user=>{renderAuthMenu(user).catch(error=>console.error('Aggiornamento account non riuscito.',error));});
  auth.getRedirectResult().catch(error=>{
    console.error('Errore nel rientro dal login Google.',error);
    if(error?.code!=='auth/no-auth-event')alert('Non è stato possibile completare l’accesso con Google.');
  });
}

async function loginWithGoogle(){
  if(!auth||!googleProvider){
    alert('Il login Google è disponibile nella versione pubblicata su Firebase Hosting.');
    return;
  }
  try{
    const isInstalledIosApp=(navigator.standalone===true)||window.matchMedia('(display-mode: standalone)').matches;
    const isIpadOrIphone=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(isInstalledIosApp&&isIpadOrIphone){
      await auth.signInWithRedirect(googleProvider);
      return;
    }
    await auth.signInWithPopup(googleProvider);
  }catch(error){
    if(error?.code==='auth/popup-blocked'){
      await auth.signInWithRedirect(googleProvider);
      return;
    }
    if(error?.code==='auth/popup-closed-by-user'||error?.code==='auth/cancelled-popup-request')return;
    console.error('Errore durante il login Google.',error);
    alert('Non è stato possibile accedere con Google. Riprova.');
  }
}

async function logoutFromGoogle(){
  if(!auth)return;
  try{
    await auth.signOut();
  }catch(error){
    console.error('Errore durante la disconnessione.',error);
    alert('Non è stato possibile uscire dall’account. Riprova.');
  }
}

function migrateStoredSongRefs(raw){
  const refs=Array.isArray(raw)?raw:[];
  const ids=[];
  refs.forEach(ref=>{
    const canonicalRef=typeof ref==='string'?canonicalSongId(ref):ref;
    if(typeof canonicalRef==='string' && songs.some(song=>song.id===canonicalRef)){
      ids.push(canonicalRef);
    }else if(Number.isInteger(ref) && songs[ref]){
      ids.push(songs[ref].id);
    }
  });
  return [...new Set(ids)];
}
function readStoredFavorites(key){
  try{return migrateStoredSongRefs(JSON.parse(localStorage.getItem(key)||'[]'));}
  catch(error){return [];}
}
function currentFavoritesStorageKey(){
  return currentUser?`favoriteSongs:${currentUser.uid}`:GUEST_FAVORITES_KEY;
}
let favorites=new Set(readStoredFavorites(GUEST_FAVORITES_KEY));
// I nomi dati in automatico quando si chiamavano «setlist» si leggono «scaletta»;
// quelli scelti da chi le ha create restano com'erano.
function setlistDisplayName(name,fallback='Scaletta'){
  return String(name||fallback).replace(/^La mia Setlist$/i,'La mia scaletta').replace(/^Nuova setlist(?= \d+$|$)/i,'Nuova scaletta');
}
function makeLocalSetlistId(){return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;}
function readLocalSetlists(){
  try{
    const parsed=JSON.parse(localStorage.getItem(LOCAL_SETLISTS_KEY)||'[]');
    if(Array.isArray(parsed)&&parsed.length){
      if(parsed.length>1&&!localStorage.getItem(LOCAL_SETLISTS_BACKUP_KEY)){
        localStorage.setItem(LOCAL_SETLISTS_BACKUP_KEY,JSON.stringify(parsed));
      }
      const seenIds=new Set();
      const records=parsed
        .filter(item=>item&&typeof item==='object')
        .map(item=>({
          id:String(item.id||makeLocalSetlistId()),
          name:setlistDisplayName(item.name,'La mia scaletta').slice(0,40),
          songs:migrateStoredSongRefs(item.songs||[]),
          updatedAt:Number(item.updatedAt)||Date.now()
        }))
        .filter(item=>{
          if(seenIds.has(item.id))return false;
          seenIds.add(item.id);
          return true;
        });
      if(records.length)return records;
    }
  }catch(error){console.warn('Setlist locali non leggibili.',error);}
  let legacySongs=[];
  try{legacySongs=migrateStoredSongRefs(JSON.parse(localStorage.getItem('personalSetlist')||'[]'));}
  catch(error){console.warn('Setlist precedente non leggibile.',error);}
  const legacyName=setlistDisplayName(localStorage.getItem('personalSetlistName'),'La mia scaletta');
  return [{id:makeLocalSetlistId(),name:legacyName.slice(0,40),songs:legacySongs,updatedAt:Date.now()}];
}
let localSetlists=readLocalSetlists();
function writeLocalSetlists(){localStorage.setItem(LOCAL_SETLISTS_KEY,JSON.stringify(localSetlists));}
function ensureActiveLocalSetlist(){
  if(!localSetlists.length)localSetlists=[{id:makeLocalSetlistId(),name:'La mia scaletta',songs:[],updatedAt:Date.now()}];
  let active=localSetlists.find(item=>item.id===activeLocalSetlistId)||localSetlists[0];
  activeLocalSetlistId=active.id;
  localStorage.setItem('activeLocalSetlistId',activeLocalSetlistId);
  personalSetlist=active.songs.slice();
  personalSetlistName=active.name;
  writeLocalSetlists();
}
let personalSetlist=[];
let personalSetlistName='La mia scaletta';
ensureActiveLocalSetlist();
localStorage.setItem(GUEST_FAVORITES_KEY,JSON.stringify([...favorites]));
localStorage.setItem('personalSetlist',JSON.stringify(personalSetlist));
localStorage.setItem('personalSetlistName',personalSetlistName);
renderAuthMenu(null).catch(console.error);
initFirebaseAuth();

function showCreatedCloudSetlist(item){
  if(!item?.id)return;
  activeCloudSetlistId=item.id;
  if(currentUser)localStorage.setItem(`activeCloudSetlistId:${currentUser.uid}`,item.id);
  personalSetlistName=(item.name||'Nuova scaletta').slice(0,40);
  personalSetlist=[];
  localStorage.setItem('personalSetlistName',personalSetlistName);
  localStorage.setItem('personalSetlist','[]');
  renderCloudSetlistRow({id:item.id,name:personalSetlistName,songs:[],local:false});
  openCloudSetlist({id:item.id,name:personalSetlistName,songs:[],local:false},{rerender:false});
}
function nextSetlistName(items){
  const names=new Set(items.map(item=>setlistDisplayName(item.name,'').toLowerCase()));
  if(!names.has('nuova scaletta'))return 'Nuova scaletta';
  let number=2;
  while(names.has(`nuova scaletta ${number}`))number+=1;
  return `Nuova scaletta ${number}`;
}
async function createNewSetlist(){
  if(newSetlistBusy)return;
  newSetlistBusy=true;
  newSetlistButton.disabled=true;
  const originalLabel=newSetlistButton.textContent;
  newSetlistButton.textContent='Creazione…';
  try{
    if(!currentUser||!db){
      alert('Accedi con Google per creare più scalette.');
      return;
    }
    const visibleItems=[...cloudSetlistsList.querySelectorAll('.setlist-library-card')]
      .map(card=>card._setlistItem||{});
    const name=nextSetlistName(visibleItems);
    const ref=await db.collection('setlists').add({
      ownerUid:currentUser.uid,
      ownerName:firstNameFromUser(currentUser),
      name,
      songs:[],
      visibility:'link',
      createdAt:firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    });
    showCreatedCloudSetlist({id:ref.id,name,songs:[]});
  }catch(error){
    console.error('Creazione setlist non riuscita.',error);
    alert('Creazione della scaletta non riuscita. Riprova tra poco.');
  }finally{
    newSetlistBusy=false;
    newSetlistButton.disabled=false;
    newSetlistButton.textContent=originalLabel;
  }
}
let listScrollY=0;
const shiftState={};
const ipadPortraitView=window.matchMedia('(orientation:portrait) and (min-width:700px) and (max-width:1100px)');
const savedSongFontSize=Number(localStorage.getItem('songFontSize'))||0;
const upgradeIpadFont=ipadPortraitView.matches
  && savedSongFontSize===16
  && localStorage.getItem('ipadPortraitFontV1')!=='done';
let songFontSize=Math.min(24,Math.max(12,upgradeIpadFont?18:(savedSongFontSize||(ipadPortraitView.matches?18:16))));
if(upgradeIpadFont){
  localStorage.setItem('songFontSize',String(songFontSize));
  localStorage.setItem('ipadPortraitFontV1','done');
}
let lyricsOnly=localStorage.getItem('lyricsOnlyMode')==='true';
function pad(n){return String(n+1).padStart(2,'0')}
function normalizeSearch(value){
  return String(value||'')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g,' ')
    .trim();
}
function textTokens(value){
  return normalizeSearch(value).split(/\s+/).filter(Boolean);
}

function tokenMatches(queryToken,targetToken){
  if(!queryToken||!targetToken)return false;
  if(targetToken.startsWith(queryToken))return true;
  return queryToken.length>=4 && targetToken.includes(queryToken);
}

function allQueryTokensMatch(query,text){
  const queryTokens=textTokens(query);
  if(!queryTokens.length)return true;
  const targetTokens=textTokens(text);
  return queryTokens.every(queryToken=>
    targetTokens.some(targetToken=>tokenMatches(queryToken,targetToken))
  );
}

// "187", "n 187", "n. 187", "numero 187": ricerca per numero del libretto.
function bookNumberQuery(query){
  const match=normalizeSearch(query).match(/^(?:n|nr|num|numero)?\s*(\d{1,3})$/);
  return match?String(Number(match[1])):null;
}
function bookNumberScore(song,query){
  const wanted=bookNumberQuery(query);
  const number=legacyBookNumber(song);
  if(!wanted||!number)return 0;
  if(String(number)===wanted)return 50000;
  return String(number).startsWith(wanted)?30000:0;
}

function songScore(song,query){
  const q=normalizeSearch(query);
  if(!q)return 0;
  const numberScore=bookNumberScore(song,query);
  if(numberScore)return numberScore;

  const title=normalizeSearch(song.title||'');
  const subtitle=normalizeSearch(song.sub||'');
  const content=normalizeSearch(song.search||'');
  const titleTokens=textTokens(title);
  const subtitleTokens=textTokens(subtitle);
  const queryTokens=textTokens(q);
  let score=0;

  if(title===q)score+=20000;
  if(title.startsWith(q))score+=12000;
  if(title.includes(q))score+=7000;
  if(subtitle.startsWith(q))score+=3500;
  if(subtitle.includes(q))score+=2200;
  if(content.includes(q))score+=queryTokens.length>1?4000:250;

  queryTokens.forEach(token=>{
    if(titleTokens.includes(token))score+=2500;
    else if(titleTokens.some(word=>word.startsWith(token)))score+=1800;
    else if(token.length>=4&&titleTokens.some(word=>word.includes(token)))score+=900;

    if(subtitleTokens.includes(token))score+=700;
    else if(subtitleTokens.some(word=>word.startsWith(token)))score+=450;
    else if(token.length>=4&&subtitleTokens.some(word=>word.includes(token)))score+=200;
  });

  if(allQueryTokensMatch(q,title))score+=3000;
  else if(allQueryTokensMatch(q,[title,subtitle].filter(Boolean).join(' ')))score+=1200;
  else if(allQueryTokensMatch(q,content))score+=100;

  return score;
}

// Gruppi di pertinenza per l'ordine dei risultati: 3 = il titolo comincia
// con la ricerca, 2 = la ricerca sta tutta nel titolo, 1 = titolo +
// sottotitolo (autore), 0 = solo nel testo.
function searchTier(song,query){
  const q=normalizeSearch(query);
  if(q&&normalizeSearch(song.title).startsWith(q))return 3;
  if(allQueryTokensMatch(q,song.title||''))return 2;
  if(allQueryTokensMatch(q,[song.title,song.sub].filter(Boolean).join(' ')))return 1;
  return 0;
}

// Popolarità dei canti (aperture di tutti, Firestore songStats), usata per
// ordinare i risultati dentro ogni gruppo. Copia in localStorage per l'offline.
const SONG_POPULARITY_KEY='songPopularityV1';
let songPopularity=(()=>{
  try{return JSON.parse(localStorage.getItem(SONG_POPULARITY_KEY)||'{}')||{};}
  catch(error){return {};}
})();
let songPopularityRequested=false;
function loadSongPopularity(){
  if(songPopularityRequested||!db)return;
  songPopularityRequested=true;
  db.collection('songStats').get()
    .then(snapshot=>{
      const counts={};
      snapshot.forEach(doc=>{
        const n=Number(doc.data()?.openCount)||0;
        if(n>0)counts[doc.id]=n;
      });
      songPopularity=counts;
      try{localStorage.setItem(SONG_POPULARITY_KEY,JSON.stringify(counts));}catch(error){/* spazio pieno */}
      if(search&&search.value.trim()&&listMode!=='setlist')renderTiles();
    })
    .catch(error=>{
      songPopularityRequested=false;
      console.warn('Popolarità canti non disponibile.',error);
    });
}
function localSongUse(){
  try{return JSON.parse(localStorage.getItem('rdSongUse')||'{}')||{};}
  catch(error){return {};}
}
// Ordine dei risultati: prima la pertinenza (titolo > autore > testo), poi la
// popolarità: aperture di tutti + aperture personali (account o dispositivo, peso maggiore).
// La ricerca per numero del libretto resta ordinata per numero.
const LOCAL_USE_WEIGHT=5;

function searchResultComparator(query){
  const use=personalSongUse();
  const cache=new Map();
  const info=song=>{
    if(!cache.has(song)){
      cache.set(song,{
        score:songScore(song,query),
        tier:searchTier(song,query),
        // Ogni apertura personale vale come 5 di tutti.
        popularity:(Number(songPopularity[song.id])||0)+LOCAL_USE_WEIGHT*(Number(use[song.id])||0)
      });
    }
    return cache.get(song);
  };
  if(bookNumberQuery(query)){
    return (a,b)=>info(b.song).score-info(a.song).score||compareSongTitles(a,b);
  }
  return (a,b)=>{
    const x=info(a.song),y=info(b.song);
    return y.tier-x.tier
      || y.popularity-x.popularity
      || y.score-x.score
      || compareSongTitles(a,b);
  };
}

function songMatches(song,query){
  const q=normalizeSearch(query);
  if(!q)return true;
  if(bookNumberScore(song,query))return true;
  return allQueryTokensMatch(q,[song.title,song.sub,song.search].filter(Boolean).join(' '));
}

function songTitleMatches(song,query){
  return songMatches(song,query);
}
function compareSongTitles(a,b){
  return a.song.title.localeCompare(b.song.title,'it',{sensitivity:'base'})
    || (a.song.sub||'').localeCompare(b.song.sub||'','it',{sensitivity:'base'});
}
function saveFavoritesLocally(){
  localStorage.setItem(currentFavoritesStorageKey(),JSON.stringify([...favorites]));
}
function favoriteIds(){return [...favorites].slice(0,500);}
async function syncCloudFavorite(id,enabled){
  if(!currentUser||!db)return;
  try{
    const operation=enabled
      ?firebase.firestore.FieldValue.arrayUnion(id)
      :firebase.firestore.FieldValue.arrayRemove(id);
    await db.collection('userPreferences').doc(currentUser.uid).set({
      favoriteSongIds:operation,
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    },{merge:true});
  }catch(error){
    console.warn('Sincronizzazione preferito non riuscita.',error);
  }
}
function startCloudFavoritesListener(userId){
  if(!db||!userId)return;
  favoriteCloudUnsubscribe=db.collection('userPreferences').doc(userId).onSnapshot(snapshot=>{
    if(currentUser?.uid!==userId||!snapshot.exists)return;
    favorites=new Set(migrateStoredSongRefs(snapshot.data()?.favoriteSongIds||[]));
    receiveUserOpens(snapshot.data());
    saveFavoritesLocally();
    renderTiles();
    if(document.body.classList.contains('song-open'))renderSong(activeIndex);
  },error=>{
    console.warn('Aggiornamento preferiti in tempo reale non riuscito.',error);
  });
}
async function loadCloudFavorites(){
  if(!currentUser||!db)return;
  const userId=currentUser.uid;
  const guestIds=readStoredFavorites(GUEST_FAVORITES_KEY);
  const cachedIds=readStoredFavorites(`favoriteSongs:${currentUser.uid}`);
  const migrationIds=guestIds;
  try{
    const ref=db.collection('userPreferences').doc(userId);
    const snapshot=await ref.get();
    const cloudIds=snapshot.exists?migrateStoredSongRefs(snapshot.data()?.favoriteSongIds||[]):[];
    const guestIdsToMerge=migrationIds
      .filter(id=>!cloudIds.includes(id))
      .slice(0,Math.max(0,500-cloudIds.length));
    const initialIds=snapshot.exists
      ?[...cloudIds,...guestIdsToMerge]
      :[...new Set([...cachedIds,...migrationIds])].slice(0,500);
    favorites=new Set(initialIds);
    saveFavoritesLocally();
    if(!snapshot.exists){
      await ref.set({
        favoriteSongIds:favoriteIds().length
          ?firebase.firestore.FieldValue.arrayUnion(...favoriteIds())
          :[],
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      },{merge:true});
    }else if(guestIdsToMerge.length){
      await ref.set({
        favoriteSongIds:firebase.firestore.FieldValue.arrayUnion(...guestIdsToMerge),
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      },{merge:true});
    }
    localStorage.setItem(GUEST_FAVORITES_KEY,'[]');
    startCloudFavoritesListener(userId);
    renderTiles();
    if(document.body.classList.contains('song-open'))renderSong(activeIndex);
  }catch(error){
    console.warn('Caricamento preferiti online non riuscito.',error);
  }
}
function songId(index){
  return songs[index]?.id;
}
function isFavorite(index){
  return favorites.has(songId(index));
}
function toggleFavorite(index){
  const id=songId(index);
  if(!id)return;
  const enabled=!favorites.has(id);
  if(enabled&&favorites.size>=500){
    alert('Hai raggiunto il limite massimo di 500 preferiti.');
    return;
  }
  if(enabled)favorites.add(id);
  else favorites.delete(id);
  saveFavoritesLocally();
  void syncCloudFavorite(id,enabled);
  renderTiles();
  if(document.body.classList.contains('song-open')&&activeIndex===index)renderSong(index);
}
function closeSectionMenu(){
  sectionMenu.hidden=true;
  sectionMenuToggle.setAttribute('aria-expanded','false');
}
function toggleSectionMenu(){
  const willOpen=sectionMenu.hidden;
  sectionMenu.hidden=!willOpen;
  sectionMenuToggle.setAttribute('aria-expanded',String(willOpen));
  if(willOpen){
    const activeItem=sectionMenu.querySelector('.section-menu-item.active');
    if(activeItem)activeItem.focus();
  }
}
function updateSetlistSectionTitle(){
  const loggedName=currentUser?firstNameFromUser(currentUser):'';
  const label=loggedName?`Scalette di ${esc(loggedName)}`:'Scalette';
  sectionCurrent.innerHTML=`${label} <svg class="section-menu-setlist-icon setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 6h10M4 12h7M4 18h8"></path>
    <path d="M18 8v6M15 11h6"></path>
  </svg>`;
}
function setListMode(mode){
  listMode=mode;
  filterAll.classList.toggle('active',mode==='all');
  filterFavorites.classList.toggle('active',mode==='favorites');
  filterSetlist.classList.toggle('active',mode==='setlist');
  if(mode==='favorites')sectionCurrent.innerHTML='Preferiti ★';
  else if(mode==='setlist')updateSetlistSectionTitle();
  else sectionCurrent.innerHTML='Tutti i canti';
  const isSetlistMode=mode==='setlist';
  if(!isSetlistMode)placeTileListInDefaultPosition();
  searchField.hidden=isSetlistMode;
  tagSuggestions.hidden=isSetlistMode;
  updateSetlistLibraryVisibility();
  closeSectionMenu();
  renderTiles();
}
function placeTileListInDefaultPosition(){
  if(tileListHome)tileListHome.after(tileList);
  tileList.classList.remove('setlist-song-list');
}
function placeTileListUnderSetlist(card){
  card.after(tileList);
  tileList.classList.add('setlist-song-list');
}
function saveSetlist(){
  localStorage.setItem('personalSetlist',JSON.stringify(personalSetlist));
  localStorage.setItem('personalSetlistName',personalSetlistName);
  if(currentUser){
    updateActiveSetlistCard();
    scheduleCloudSetlistSync();
  }else{
    const index=localSetlists.findIndex(item=>item.id===activeLocalSetlistId);
    const record={id:activeLocalSetlistId||makeLocalSetlistId(),name:personalSetlistName.slice(0,40),songs:personalSetlist.slice(0,250),updatedAt:Date.now()};
    if(index>=0)localSetlists[index]=record;else localSetlists.unshift(record);
    activeLocalSetlistId=record.id;
    localStorage.setItem('activeLocalSetlistId',record.id);
    writeLocalSetlists();
    if(listMode==='setlist')loadCloudSetlists();
  }
}
function cloudSetlistPayload(){
  return {
    ownerUid:currentUser.uid,
    ownerName:firstNameFromUser(currentUser),
    name:personalSetlistName.slice(0,40),
    songs:personalSetlist.slice(0,250),
    visibility:'link',
    updatedAt:firebase.firestore.FieldValue.serverTimestamp()
  };
}
function scheduleCloudSetlistSync(){
  if(!activeCloudSetlistId||!currentUser||!db)return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer=setTimeout(async()=>{
    try{
      await db.collection('setlists').doc(activeCloudSetlistId).update(cloudSetlistPayload());
    }catch(error){
      console.warn('Sincronizzazione setlist non riuscita.',error);
    }
  },500);
}
function buildCloudSetlistShareUrl(id){
  const url=new URL(window.location.href);
  url.search='';
  url.hash='';
  url.searchParams.set('setlist',id);
  return url.toString();
}
async function shareUrl(title,url){
  const data={title,text:`Scaletta: ${title}`,url};
  if(navigator.share){
    try{await navigator.share(data);return;}catch(error){if(error?.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(url);alert('Link della scaletta copiato.');}
  catch{prompt('Copia questo link:',url);}
}
function updateSetlistLibraryVisibility(){
  if(!setlistLibrary)return;
  const show=listMode==='setlist';
  setlistLibrary.hidden=!show;
  if(!show)placeTileListInDefaultPosition();
  newSetlistButton.hidden=!(currentUser&&db);
  setlistLibraryTitle.textContent=currentUser?'Scalette personali online':'Scalette salvate su questo dispositivo';
  if(show)loadCloudSetlists();
}
function setCloudStatus(message){cloudSetlistsStatus.textContent=message||'';}
async function loadCloudSetlists(){
  cloudSetlistsList.innerHTML='';
  setCloudStatus('');
  if(!currentUser||!db){
    ensureActiveLocalSetlist();
    localSetlists
      .slice()
      .sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))
      .forEach(item=>renderCloudSetlistRow({...item,local:true}));
    return;
  }
  setCloudStatus('Caricamento…');
  try{
    const snapshot=await db.collection('setlists').where('ownerUid','==',currentUser.uid).get();
    const docs=snapshot.docs.map(doc=>({id:doc.id,...doc.data(),local:false}));
    docs.sort((a,b)=>{
      const at=a.updatedAt?.toMillis?.()||0, bt=b.updatedAt?.toMillis?.()||0;
      return bt-at;
    });
    if(!activeCloudSetlistId&&docs.length){
      activeCloudSetlistId=docs[0].id;
      localStorage.setItem(`activeCloudSetlistId:${currentUser.uid}`,activeCloudSetlistId);
      openCloudSetlist(docs[0],{rerender:false});
    }
    setCloudStatus(docs.length?'':'Non hai ancora scalette.');
    docs.forEach(item=>renderCloudSetlistRow(item));
  }catch(error){
    console.error('Lettura setlist online non riuscita.',error);
    setCloudStatus('Non è stato possibile caricare le scalette.');
  }
}
async function maybeMigrateLocalSetlists(){
  if(!currentUser||!db||!localSetlists.length)return;
  const importable=localSetlists.filter(item=>migrateStoredSongRefs(item.songs||[]).length);
  if(!importable.length)return;
  const legacyKey=`setlistsMigrated:${currentUser.uid}`;
  const markerKey=`setlistsMigrationHandled:${currentUser.uid}`;
  const signature=JSON.stringify(importable.map(item=>({
    id:item.id,
    name:item.name,
    songs:migrateStoredSongRefs(item.songs||[]),
    updatedAt:item.updatedAt
  })));
  if(localStorage.getItem(markerKey)===signature)return;
  if(localStorage.getItem(legacyKey)==='done'){
    localStorage.setItem(markerKey,signature);
    return;
  }
  const count=importable.length;
  const accepted=confirm(`Ho trovato ${count} ${count===1?'scaletta salvata':'scalette salvate'} su questo dispositivo. Vuoi aggiunger${count===1?'la':'le'} alle scalette di ${firstNameFromUser(currentUser)}?`);
  if(!accepted){
    localStorage.setItem(markerKey,signature);
    return;
  }
  try{
    for(const item of importable){
      const safeId=`import-${currentUser.uid}-${item.id}`.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,1400);
      await db.collection('setlists').doc(safeId).set({
        ownerUid:currentUser.uid,
        ownerName:firstNameFromUser(currentUser),
        name:item.name.slice(0,40),
        songs:item.songs.slice(0,250),
        visibility:'link',
        createdAt:firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      },{merge:true});
    }
    localStorage.setItem(legacyKey,'done');
    localStorage.setItem(markerKey,signature);
    activeCloudSetlistId=`import-${currentUser.uid}-${importable[0].id}`.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,1400);
    localStorage.setItem(`activeCloudSetlistId:${currentUser.uid}`,activeCloudSetlistId);
  }catch(error){
    console.error('Importazione setlist locali non riuscita.',error);
    alert('Non è stato possibile importare le scalette locali. Riprova più tardi.');
  }
}
function renderCloudSetlistRow(item){
  const card=document.createElement('article');
  card.className='setlist-library-card';
  card.dataset.setlistId=item.id;
  card._setlistItem=item;
  if((item.local&&activeLocalSetlistId===item.id)||(!item.local&&activeCloudSetlistId===item.id))card.classList.add('active');
  card.tabIndex=0;
  card.setAttribute('role','button');
  card.setAttribute('aria-label',`Apri ${setlistDisplayName(item.name,'Scaletta senza nome')}`);

  const info=document.createElement('div');
  info.className='setlist-library-info';
  const title=document.createElement('strong');
  title.textContent=setlistDisplayName(item.name,'Scaletta senza nome');
  const count=document.createElement('span');
  const n=Array.isArray(item.songs)?item.songs.length:0;
  count.textContent=n===1?'1 canto':`${n} canti`;
  info.append(title,count);

  const actions=document.createElement('div');
  actions.className='setlist-card-icon-actions';
  const icons={
    share:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>',
    rename:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
    duplicate:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    delete:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/></svg>'
  };
  const makeIconButton=(label,icon,handler,kind='')=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='setlist-card-icon-button';
    if(kind)button.classList.add(kind);
    button.setAttribute('aria-label',label);
    button.title=label;
    button.innerHTML=icons[icon];
    button.addEventListener('click',event=>{
      event.stopPropagation();
      handler();
    });
    return button;
  };
  actions.append(
    makeIconButton('Condividi','share',()=>item.local?shareLocalSetlist(item):shareUrl(setlistDisplayName(item.name),buildCloudSetlistShareUrl(item.id))),
    makeIconButton('Rinomina','rename',()=>item.local?renameLocalSetlist(item):renameCloudSetlist(item))
  );
  if(!item.local){
    actions.append(
      makeIconButton('Duplica','duplicate',()=>duplicateCloudSetlist(item)),
      makeIconButton('Elimina','delete',()=>deleteCloudSetlist(item),'danger')
    );
  }
  actions.addEventListener('click',event=>event.stopPropagation());

  const open=()=>openCloudSetlist(item);
  card.addEventListener('click',open);
  card.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
  });
  card.append(info,actions);
  cloudSetlistsList.append(card);
  if(card.classList.contains('active'))placeTileListUnderSetlist(card);
}
function showActiveSetlistCard(id){
  const cards=[...cloudSetlistsList.querySelectorAll('.setlist-library-card')];
  const activeCard=cards.find(card=>card.dataset.setlistId===id);
  cards.forEach(card=>card.classList.toggle('active',card===activeCard));
  if(activeCard)placeTileListUnderSetlist(activeCard);
}
function updateSetlistCardName(id,name){
  const card=cloudSetlistsList.querySelector(`.setlist-library-card[data-setlist-id="${id}"]`);
  if(!card)return;
  const title=card.querySelector('.setlist-library-info strong');
  if(title)title.textContent=name;
  card.setAttribute('aria-label',`Apri ${name}`);
}
function updateActiveSetlistCard(){
  const id=currentUser?activeCloudSetlistId:activeLocalSetlistId;
  if(!id)return;
  const card=cloudSetlistsList.querySelector(`.setlist-library-card[data-setlist-id="${id}"]`);
  if(!card)return;
  const count=card.querySelector('.setlist-library-info span');
  if(count)count.textContent=personalSetlist.length===1?'1 canto':`${personalSetlist.length} canti`;
  if(card._setlistItem)card._setlistItem.songs=personalSetlist.slice();
}
function openCloudSetlist(item,{rerender=true}={}){
  const ids=migrateStoredSongRefs(item.songs||[]);
  personalSetlist=ids;
  personalSetlistName=setlistDisplayName(item.name).slice(0,40);
  if(item.local){
    activeLocalSetlistId=item.id;
    localStorage.setItem('activeLocalSetlistId',activeLocalSetlistId);
  }else{
    activeCloudSetlistId=item.id;
    if(currentUser)localStorage.setItem(`activeCloudSetlistId:${currentUser.uid}`,activeCloudSetlistId);
  }
  localStorage.setItem('personalSetlistName',personalSetlistName);
  localStorage.setItem('personalSetlist',JSON.stringify(personalSetlist));
  showActiveSetlistCard(item.id);
  renderTiles();
  // Le setlist sono gia' sullo schermo: non ricreare l'elenco ad ogni tocco.
  // Evita il breve vuoto visibile mentre Firestore risponde.
  if(rerender&&listMode!=='setlist')loadCloudSetlists();
}
function renameLocalSetlist(item){
  const name=prompt('Nuovo nome:',setlistDisplayName(item.name,''));
  if(name===null)return;
  const clean=name.trim().replace(/\s+/g,' ').slice(0,40);
  if(!clean)return;
  const target=localSetlists.find(entry=>entry.id===item.id);if(!target)return;
  target.name=clean;target.updatedAt=Date.now();
  if(activeLocalSetlistId===item.id){personalSetlistName=clean;localStorage.setItem('personalSetlistName',clean);}
  writeLocalSetlists();loadCloudSetlists();
}
async function shareLocalSetlist(item){
  const url=new URL(window.location.href);url.search='';url.hash='';
  url.searchParams.set('scaletta',migrateStoredSongRefs(item.songs||[]).join(','));
  url.searchParams.set('nome',setlistDisplayName(item.name));
  await shareUrl(setlistDisplayName(item.name),url.toString());
}
async function renameCloudSetlist(item){
  const name=prompt('Nuovo nome:',setlistDisplayName(item.name,''));
  if(name===null)return;
  const clean=name.trim().replace(/\s+/g,' ').slice(0,40);
  if(!clean)return;
  try{
    await db.collection('setlists').doc(item.id).update({name:clean,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
    item.name=clean;
    if(activeCloudSetlistId===item.id){personalSetlistName=clean;localStorage.setItem('personalSetlistName',clean);}
    updateSetlistCardName(item.id,clean);
  }catch(error){console.error(error);alert('Rinomina non riuscita.');}
}
async function duplicateCloudSetlist(item){
  try{
    await db.collection('setlists').add({
      ownerUid:currentUser.uid,
      ownerName:firstNameFromUser(currentUser),
      name:`Copia di ${setlistDisplayName(item.name)}`.slice(0,40),
      songs:migrateStoredSongRefs(item.songs||[]).slice(0,250),
      visibility:'link',
      createdAt:firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    });
    loadCloudSetlists();
  }catch(error){console.error(error);alert('Duplicazione non riuscita.');}
}
async function deleteCloudSetlist(item){
  if(!confirm(`Eliminare “${setlistDisplayName(item.name,'questa scaletta')}”?`))return;
  const cards=[...cloudSetlistsList.querySelectorAll('.setlist-library-card')];
  const card=cards.find(entry=>entry.dataset.setlistId===item.id);
  const index=cards.indexOf(card);
  const nextCard=cards[index+1]||cards[index-1]||null;
  const nextItem=nextCard?nextCard._setlistItem:null;
  try{
    await db.collection('setlists').doc(item.id).delete();
    if(card)card.remove();
    if(activeCloudSetlistId!==item.id)return;
    if(nextItem){
      openCloudSetlist(nextItem,{rerender:false});
      return;
    }
    activeCloudSetlistId=null;
    if(currentUser)localStorage.removeItem(`activeCloudSetlistId:${currentUser.uid}`);
    personalSetlist=[];
    personalSetlistName='La mia scaletta';
    localStorage.setItem('personalSetlist','[]');
    localStorage.setItem('personalSetlistName',personalSetlistName);
    placeTileListInDefaultPosition();
    renderTiles();
    setCloudStatus('Non hai ancora scalette.');
  }catch(error){console.error(error);alert('Eliminazione non riuscita.');}
}
async function importCloudSetlistFromUrl(){
  const params=new URLSearchParams(window.location.search);
  const id=params.get('setlist');
  if(!id||!db)return;
  try{
    const doc=await db.collection('setlists').doc(id).get();
    if(!doc.exists){alert('La scaletta condivisa non esiste più.');return;}
    const item={id:doc.id,...doc.data()};
    const ids=migrateStoredSongRefs(item.songs||[]);
    if(!ids.length)return;
    if(confirm(`Aprire la scaletta “${setlistDisplayName(item.name,'condivisa')}” con ${ids.length} canti?`)){
      personalSetlist=ids;
      personalSetlistName=setlistDisplayName(item.name,'Scaletta condivisa').slice(0,40);
      localStorage.setItem('personalSetlist',JSON.stringify(personalSetlist));
      localStorage.setItem('personalSetlistName',personalSetlistName);
      if(currentUser?.uid===item.ownerUid){
        activeCloudSetlistId=id;
        localStorage.setItem(`activeCloudSetlistId:${currentUser.uid}`,id);
      }else{
        activeCloudSetlistId=null;
        if(!currentUser){
          const localCopy={
            id:makeLocalSetlistId(),
            name:personalSetlistName,
            songs:personalSetlist.slice(0,250),
            updatedAt:Date.now()
          };
          localSetlists.unshift(localCopy);
          activeLocalSetlistId=localCopy.id;
          localStorage.setItem('activeLocalSetlistId',activeLocalSetlistId);
          writeLocalSetlists();
        }
      }
      setListMode('setlist');
    }
  }catch(error){console.error('Apertura setlist condivisa non riuscita.',error);alert('Non è stato possibile aprire la scaletta condivisa.');}
  finally{
    const clean=new URL(window.location.href);clean.searchParams.delete('setlist');
    history.replaceState({},'',clean.pathname+clean.search+clean.hash);
  }
}
function importSetlistFromUrl(){
  const params=new URLSearchParams(window.location.search);
  if(!params.has('scaletta'))return;
  const imported=params.get('scaletta')
    .split(',')
    .map(value=>decodeURIComponent(value.trim()))
    .filter(id=>songs.some(song=>song.id===id));
  const unique=[...new Set(imported)];
  if(!unique.length)return;

  const importedName=setlistDisplayName(params.get('nome'),'Scaletta condivisa').trim().slice(0,40);
  const accept=confirm(`Importare la scaletta "${importedName}" con ${unique.length} canti?`);
  if(accept){
    personalSetlist=unique;
    personalSetlistName=importedName||'Scaletta condivisa';
    saveSetlist();
    localStorage.setItem('personalSetlistName',personalSetlistName);
    setListMode('setlist');
  }

  // Clean the URL after handling so reloading does not ask again.
  const cleanUrl=new URL(window.location.href);
  cleanUrl.searchParams.delete('scaletta');
  cleanUrl.searchParams.delete('nome');
  history.replaceState({},'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash);
}
// redesign.js la legge per la riga «Precedente | Prossimo».
window.personalSetlistIds=()=>personalSetlist.slice();
function isInSetlist(index){
  return personalSetlist.includes(songId(index));
}
function toggleSetlist(index){
  const id=songId(index);
  if(!id)return;
  if(isInSetlist(index))personalSetlist=personalSetlist.filter(item=>item!==id);
  else personalSetlist.push(id);
  saveSetlist();
  renderTiles();
  if(document.body.classList.contains('song-open')&&activeIndex===index)renderSong(index);
}
function moveSetlistItem(index,direction){
  const pos=personalSetlist.indexOf(songId(index));
  const target=pos+direction;
  if(pos<0||target<0||target>=personalSetlist.length)return;
  [personalSetlist[pos],personalSetlist[target]]=[personalSetlist[target],personalSetlist[pos]];
  saveSetlist();
  renderTiles();
}
function setlistPosition(index){
  return personalSetlist.indexOf(songId(index));
}
function songIndexFromId(id){
  const canonicalId=canonicalSongId(id);
  return songs.findIndex(song=>song.id===canonicalId);
}
function openFeedback(index=null){
  feedbackForm.reset();
  feedbackStatus.textContent='';
  const song=Number.isInteger(index)?songs[index]:null;
  feedbackSong.value=song?song.title+(song.sub?` — ${song.sub}`:''):'Segnalazione generale';
  feedbackSongId.value=song?song.id:'';
  feedbackPage.value=window.location.href;
  feedbackDevice.value=navigator.userAgent;
  feedbackIntro.textContent=song
    ?`Segnalazione relativa a “${song.title}${song.sub?` — ${song.sub}`:''}”.`
    :'Segnala un problema generale o proponi un miglioramento.';
  feedbackModal.hidden=false;
  document.body.style.overflow='hidden';
  setTimeout(()=>feedbackForm.querySelector('select')?.focus(),0);
}
function closeFeedback(){
  feedbackModal.hidden=true;
  document.body.style.overflow='';
}
async function submitFeedback(event){
  event.preventDefault();
  const submitButton=feedbackForm.querySelector('[type="submit"]');
  submitButton.disabled=true;
  feedbackStatus.textContent='Invio in corso…';

  try{
    if(typeof firebase==='undefined'||!firebase.firestore){
      throw new Error('Firebase non disponibile');
    }

    const formData=new FormData(feedbackForm);
    const payload={
      tipo:String(formData.get('tipo')||'').trim(),
      descrizione:String(formData.get('descrizione')||'').trim(),
      canto:String(formData.get('canto')||'').trim(),
      canto_id:String(formData.get('canto_id')||'').trim(),
      pagina:String(formData.get('pagina')||'').slice(0,500),
      dispositivo:String(formData.get('dispositivo')||'').slice(0,500),
      contatto:String(formData.get('contatto')||'').trim(),
      stato:'nuova',
      createdAt:firebase.firestore.FieldValue.serverTimestamp()
    };

    if(!payload.tipo||!payload.descrizione){
      throw new Error('Campi obbligatori mancanti');
    }

    await firebase.firestore().collection('segnalazioni').add(payload);
    feedbackStatus.textContent='Grazie! La segnalazione è stata inviata.';
    feedbackForm.reset();
    setTimeout(closeFeedback,1200);
  }catch(error){
    console.error('Errore invio segnalazione:',error);
    feedbackStatus.textContent='Non sono riuscita a inviare. Controlla la connessione e riprova.';
  }finally{
    submitButton.disabled=false;
  }
}
const NOTES=['DO','DO#','RE','RE#','MI','FA','FA#','SOL','SOL#','LA','LA#','SI'];
const NOTE_INDEX={'DO':0,'DO#':1,'REB':1,'RE':2,'RE#':3,'MIB':3,'MI':4,'FAB':4,'FA':5,'FA#':6,'SOLB':6,'SOL':7,'SOL#':8,'LAB':8,'LA':9,'LA#':10,'SIB':10,'SI':11,'DOB':11};
const ROOT_RE=/^([([{]*)(DO|RE|MI|FA|SOL|LA|SI)(#|[Bb])?([A-Za-z0-9+\-#°]*)([)\]}]*)$/;
function transposeSingle(tok,shift){const m=tok.match(ROOT_RE);if(!m)return tok;const[,pre,root,acc,suffix,post]=m;const idx=NOTE_INDEX[root+(acc?acc.toUpperCase():'')];if(idx===undefined)return tok;return pre+NOTES[((idx+shift)%12+12)%12]+suffix+post}
function transposeToken(tok,shift){return tok.includes('/')?tok.split('/').map(p=>transposeSingle(p,shift)).join('/'):transposeSingle(tok,shift)}
function transposeLine(text,shift){
  if(!shift)return text;
  return text.replace(/(\S+)(\s*)/g,(full,tok,gap)=>{
    const moved=transposeToken(tok,shift);
    if(!gap)return moved;
    const gapLength=Math.max(1,gap.length+tok.length-moved.length);
    return moved+' '.repeat(gapLength);
  });
}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function renderChordText(text){return esc(text).replace(/\|/g,'<span class="measure-bar">|</span>')}
function songHash(index){
  const id=songId(index);
  return id?`#canto/${encodeURIComponent(id)}`:'';
}
function songIndexFromHash(){
  const idMatch=location.hash.match(/^#canto\/([^/?#]+)$/);
  if(idMatch){
    const id=decodeURIComponent(idMatch[1]);
    const index=songIndexFromId(id);
    return index>=0?index:null;
  }

  // Compatibilità con i vecchi collegamenti numerici, per esempio #canto-23.
  const legacyMatch=location.hash.match(/^#canto-(\d+)$/);
  if(!legacyMatch)return null;
  const legacyIndex=Number(legacyMatch[1])-1;
  return legacyIndex>=0&&legacyIndex<songs.length?legacyIndex:null;
}
async function requestScreenWakeLock(){
  if(!document.body.classList.contains('song-open')||document.visibilityState!=='visible')return;
  if(!navigator.wakeLock?.request)return;
  if(screenWakeLockRequestPending)return;
  if(screenWakeLock&&!screenWakeLock.released){
    return;
  }
  screenWakeLockRequestPending=true;
  try{
    const lock=await navigator.wakeLock.request('screen');
    if(!document.body.classList.contains('song-open')||document.visibilityState!=='visible'){
      await lock.release();
      return;
    }
    screenWakeLock=lock;
    lock.addEventListener('release',()=>{
      if(screenWakeLock===lock)screenWakeLock=null;
    });
  }catch(error){
    screenWakeLock=null;
    console.warn('Schermo sempre acceso non disponibile.',error);
  }finally{
    screenWakeLockRequestPending=false;
  }
}
async function releaseScreenWakeLock(){
  const lock=screenWakeLock;
  screenWakeLock=null;
  if(lock&&!lock.released){
    try{await lock.release();}
    catch(error){console.warn('Rilascio blocco schermo non riuscito.',error);}
  }
}
function setLecternControlsVisible(visible,{autoHide=true}={}){
  clearTimeout(lecternControlsTimer);
  document.body.classList.toggle('lectern-controls-visible',lecternMode&&visible);
  if(lecternMode&&visible&&autoHide){
    lecternControlsTimer=setTimeout(()=>{
      document.body.classList.remove('lectern-controls-visible');
    },1500);
  }
}
function setLecternMode(enabled){
  lecternMode=Boolean(enabled);
  document.body.classList.toggle('lectern-mode',lecternMode);
  if(lecternMode){
    setLecternControlsVisible(true);
    window.scrollTo({top:0,behavior:'auto'});
  }else{
    setLecternControlsVisible(false,{autoHide:false});
  }
  scheduleSongFit();
  const button=document.getElementById('lecternToggle');
  if(button){
    button.classList.toggle('active',lecternMode);
    button.setAttribute('aria-pressed',String(lecternMode));
    const label=lecternMode?'Esci da Leggio':'Leggio';
    button.setAttribute('aria-label',label);
    button.setAttribute('title',label);
    const iconPath=button.querySelector('path');
    if(iconPath)iconPath.setAttribute('d',lecternMode
      ?'M4 8h4V4M20 8h-4V4M20 16h-4v4M4 16h4v4'
      :'M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4');
  }
}
// Conta solo le aperture vere, perché ordinano i risultati della ricerca:
// - solo sul sito pubblicato (non in locale né nelle anteprime delle PR);
// - non nei browser guidati da script (navigator.webdriver);
// - solo se il canto resta aperto qualche secondo (niente raffiche o tocchi per sbaglio).
const SONG_OPEN_COUNT_HOSTS=new Set([
  'canzoniere.matteodelfabbro.it',
  'canzoniere-san-marco-6130a.web.app',
  'canzoniere-san-marco-6130a.firebaseapp.com'
]);
const SONG_OPEN_COUNT_DELAY=5000;
let songOpenCountTimer=0;
function cancelSongOpenCount(){
  clearTimeout(songOpenCountTimer);
  songOpenCountTimer=0;
}
function scheduleSongOpenCount(id){
  cancelSongOpenCount();
  if(navigator.webdriver||!SONG_OPEN_COUNT_HOSTS.has(location.hostname))return;
  songOpenCountTimer=setTimeout(()=>{
    songOpenCountTimer=0;
    void trackSongOpen(id);
  },SONG_OPEN_COUNT_DELAY);
}
async function trackSongOpen(id){
  if(!db||!id||!window.firebase?.firestore)return;
  const ref=db.collection('songStats').doc(id);
  try{
    await db.runTransaction(async transaction=>{
      const snapshot=await transaction.get(ref);
      const timestamp=firebase.firestore.FieldValue.serverTimestamp();
      if(snapshot.exists){
        const currentCount=Number(snapshot.data()?.openCount)||0;
        transaction.update(ref,{
          openCount:currentCount+1,
          lastOpenedAt:timestamp
        });
      }else{
        transaction.set(ref,{
          songId:id,
          openCount:1,
          createdAt:timestamp,
          lastOpenedAt:timestamp
        });
      }
    });
  }catch(error){
    console.warn('Conteggio apertura canto non riuscito.',error);
  }
}
async function showSong(i,updateHistory=true){
  if(!songs[i])return;
  try{
    await loadSongDetail(i);
  }catch(error){
    console.error('Caricamento canto non riuscito.',error);
    main.innerHTML='<p class="song-loading-error" role="alert">Non è stato possibile caricare questo canto. Riprova.</p>';
    return;
  }
  const wasOpen=document.body.classList.contains('song-open');
  const previousSongId=wasOpen?songId(activeIndex):null;
  const openedSongId=songId(i);
  if(!wasOpen)listScrollY=window.scrollY;
  activeIndex=i;
  renderTiles();
  renderSong(i);
  document.body.classList.add('song-open');
  void requestScreenWakeLock();
  if(!wasOpen||previousSongId!==openedSongId){
    scheduleSongOpenCount(openedSongId);
    queueUserSongOpen(openedSongId);
  }
  if(updateHistory){
    const method=wasOpen?'replaceState':'pushState';
    history[method]({view:'song',songId:songId(i)},'',songHash(i));
  }
  window.scrollTo({top:0,behavior:'auto'});
}
function showList(){
  cancelSongOpenCount();
  setLecternMode(false);
  document.body.classList.remove('song-open');
  void releaseScreenWakeLock();
  renderTiles();
  requestAnimationFrame(()=>window.scrollTo({top:listScrollY,behavior:'auto'}));
}
function backToList(){if(history.state&&history.state.view==='song')history.back();else{history.replaceState({view:'list'},'',location.pathname+location.search);showList()}}

const CATEGORY_ALIASES={
  'Ingresso':['ingresso','canto d ingresso','canti d ingresso'],
  'Atto penitenziale':['atto penitenziale','penitenziale'],
  'Gloria':['gloria'],
  'Vangelo':['vangelo','canto al vangelo','canti al vangelo','alleluia'],
  'Offertorio':['offertorio','offerta','presentazione dei doni'],
  'Santo':['santo'],
  'Padre nostro':['padre nostro'],
  'Agnello di Dio':['agnello di dio'],
  'Comunione':['comunione','eucaristia','eucaristico','eucaristici'],
  'Finale':['finale','canto finale','canti finali'],
  'Avvento':['avvento','tempo di avvento'],
  'Natale':['natale','natalizio','periodo natalizio','tempo di natale'],
  'Quaresima':['quaresima','quaresimale','tempo di quaresima'],
  'Pasqua':['pasqua','pasquale','tempo di pasqua','risurrezione'],
  'Spirito Santo':['spirito santo','spirito','pentecoste'],
  'Cresima':['cresima','cresime'],
  'Maria':['maria','mariano','mariani','canti mariani'],
  'Lode':['lode','canti di lode'],
  'Meditazione':['meditazione','meditativo','meditativi','canti di meditazione'],
  'Battesimo':['battesimo','battesimi'],
  'Altri canti':['altri canti']
};

function categoryTagFromQuery(query){
  const normalized=normalizeSearch(query);
  if(!normalized)return null;

  const simplified=normalized
    .split(/\s+/)
    .filter(word=>!['canto','canti','per','il','lo','la','i','gli','le','di','del','della','tempo','periodo'].includes(word))
    .join(' ')
    .trim();

  if(simplified.length<3)return null;

  const matches=[];

  for(const [tag,aliases] of Object.entries(CATEGORY_ALIASES)){
    const normalizedAliases=aliases.map(normalizeSearch);
    const exact=normalizedAliases.some(alias=>alias===simplified);
    const prefix=normalizedAliases.some(alias=>
      alias.startsWith(simplified) ||
      alias.split(/\s+/).some(word=>word.startsWith(simplified))
    );

    if(exact)matches.push({tag,score:10000});
    else if(prefix)matches.push({
      tag,
      score:Math.max(...normalizedAliases.map(alias=>
        alias.startsWith(simplified)?5000-simplified.length:
        alias.split(/\s+/).some(word=>word.startsWith(simplified))?3000-simplified.length:0
      ))
    });
  }

  matches.sort((a,b)=>b.score-a.score||a.tag.localeCompare(b.tag,'it'));
  return matches[0]?.tag||null;
}

function renderCategorySuggestions(query){
  tagSuggestions.replaceChildren();

  if(listMode!=='all')return false;

  const tag=categoryTagFromQuery(query);
  if(!tag)return false;

  const configEntry=Object.entries(searchSuggestionConfig)
    .find(([,item])=>normalizeSearch(item.tag)===normalizeSearch(tag));

  const title=configEntry?.[0]||`Canti per ${tag}`;
  const description=configEntry?.[1]?.description||'Suggerimenti dal canzoniere';

  const taggedIds=new Set(
    Object.entries(songsTags)
      .filter(([,entry])=>(entry.tags||[]).some(value=>normalizeSearch(value)===normalizeSearch(tag)))
      .map(([id])=>id)
  );

  const matches=songs
    .map((song,index)=>({song,index}))
    .filter(({song})=>taggedIds.has(song.id))
    .sort(compareSongTitles);

  if(!matches.length)return false;

  const section=document.createElement('section');
  section.className='category-suggestions';
  section.setAttribute('aria-label',title);

  const heading=document.createElement('h2');
  heading.className='category-suggestions-title';
  heading.textContent=title;

  const note=document.createElement('p');
  note.className='category-suggestions-description';
  note.textContent=description;

  const list=document.createElement('div');
  list.className='category-suggestions-list';

  matches.forEach(({song,index})=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='category-suggestion-song';
    if(index===activeIndex)button.classList.add('active');

    button.innerHTML=`
  <span class="tile-title">
    ${esc(song.title)}
    ${song.sub ? `<small>${esc(song.sub)}</small>` : ''}
  </span>
`;

    button.addEventListener('click',()=>showSong(index));
    list.appendChild(button);
  });

  section.append(heading,note,list);
  tagSuggestions.appendChild(section);
  return true;
}

const EASTER_EGG_SEARCHES=new Set([
  'il canto piu bello',
  'chiara braidotti',
  'don christian'
].map(normalizeSearch));

function easterEggSongId(query){
  return EASTER_EGG_SEARCHES.has(normalizeSearch(query))
    ? 'verbum-panis'
    : null;
}

function renderTiles(filter=search.value){
  tileList.hidden=false;
  tileList.innerHTML='';
  let any=false;
  const query=listMode==='setlist'?'':(typeof filter==='string'?filter:search.value);
  const easterSongId=easterEggSongId(query);
  const easterEggActive=Boolean(easterSongId);
  const hasCategorySuggestions=easterEggActive
    ? false
    : renderCategorySuggestions(query);

  let ordered;
  if(easterEggActive){
    ordered=songs
      .map((song,i)=>({song,i}))
      .filter(({song})=>song.id===easterSongId);
  }else if(listMode==='setlist'){
    ordered=personalSetlist.map(id=>{
      const i=songIndexFromId(id);
      return {song:songs[i],i};
    }).filter(item=>item.song&&item.i>=0);
  }else{
    ordered=songs.map((song,i)=>({song,i})).sort(compareSongTitles);
  }

  if(query && listMode!=='setlist' && !easterEggActive){
    loadSongPopularity();
    ordered.sort(searchResultComparator(query));
  }

  ordered.forEach(({song,i})=>{
    if(!easterEggActive && listMode==='favorites'&&!isFavorite(i))return;
    if(!easterEggActive && !songTitleMatches(song,query))return;
    any=true;

    const li=document.createElement('li');
    li.className='tile-row';

    const btn=document.createElement('button');
    btn.className='tile'+(i===activeIndex?' active':'');
    const bookNumber=bookNumberQuery(query)&&legacyBookNumber(song);
    btn.innerHTML=`<span class="num" aria-hidden="true"></span><span class="tile-title">${esc(song.title)}${song.sub?`<small>${esc(song.sub)}</small>`:''}${bookNumber?`<span class="tile-book-num">n. ${bookNumber}</span>`:''}</span>`;
    btn.addEventListener('click',()=>showSong(i));

    const actions=document.createElement('div');
    actions.className='tile-actions';

    if(listMode==='setlist'){
      const pos=setlistPosition(i);

      const up=document.createElement('button');
      up.type='button';
      up.className='setlist-order';
      up.textContent='↑';
      up.title='Sposta su';
      up.disabled=pos<=0;
      up.addEventListener('click',event=>{
        event.stopPropagation();
        moveSetlistItem(i,-1);
      });

      const down=document.createElement('button');
      down.type='button';
      down.className='setlist-order';
      down.textContent='↓';
      down.title='Sposta giù';
      down.disabled=pos===personalSetlist.length-1;
      down.addEventListener('click',event=>{
        event.stopPropagation();
        moveSetlistItem(i,1);
      });

      const remove=document.createElement('button');
      remove.type='button';
      remove.className='setlist-add active';
      remove.innerHTML=`<svg class="setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6h10M4 12h7M4 18h8"></path>
        <path d="m15 15 2 2 4-5"></path>
      </svg>`;
      remove.title='Rimuovi dalla scaletta';
      remove.setAttribute('aria-label',remove.title);
      remove.addEventListener('click',event=>{
        event.stopPropagation();
        toggleSetlist(i);
      });

      actions.append(up,down,remove);
    }else{
      const add=document.createElement('button');
      add.type='button';
      add.className='setlist-add'+(isInSetlist(i)?' active':'');
      add.innerHTML=isInSetlist(i)
        ? `<svg class="setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M4 6h10M4 12h7M4 18h8"></path>
             <path d="m15 15 2 2 4-5"></path>
           </svg>`
        : `<svg class="setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M4 6h10M4 12h7M4 18h8"></path>
             <path d="M18 8v6M15 11h6"></path>
           </svg>`;
      add.title=isInSetlist(i)?'Rimuovi dalla scaletta':'Aggiungi alla scaletta';
      add.setAttribute('aria-label',add.title);
      add.setAttribute('aria-pressed',String(isInSetlist(i)));
      add.addEventListener('click',event=>{
        event.stopPropagation();
        toggleSetlist(i);
      });

      const fav=document.createElement('button');
      fav.type='button';
      fav.className='favorite-btn'+(isFavorite(i)?' active':'');
      fav.setAttribute('aria-label',isFavorite(i)?'Rimuovi dai preferiti':'Aggiungi ai preferiti');
      fav.setAttribute('aria-pressed',String(isFavorite(i)));
      fav.textContent=isFavorite(i)?'★':'☆';
      fav.addEventListener('click',event=>{
        event.stopPropagation();
        toggleFavorite(i);
      });

      actions.append(add,fav);
    }

    li.append(btn,actions);
    tileList.appendChild(li);
  });

  if(!any){
    if(hasCategorySuggestions && listMode==='all'){
      tileList.innerHTML='';
      return;
    }
    const message=listMode==='favorites'
      ?'Nessun canto preferito. Tocca la stella accanto a un canto per ritrovarlo qui.'
      :listMode==='setlist'
        ?'La scaletta è vuota. Aggiungi i canti con il pulsante ≡+ accanto a ogni titolo.'
        :'Nessun canto trovato.';
    tileList.innerHTML=`<p class="empty-note">${message}</p>`;
  }
}

function splitLongSegment(chordPart,lyricPart,maxChars=28){
  const width=Math.max(chordPart.length,lyricPart.length);
  if(width<=maxChars)return [{chord:chordPart,lyric:lyricPart,cols:Math.max(1,width)}];

  const chunks=[];
  let remaining=lyricPart;
  let first=true;

  while(remaining.length>maxChars){
    let cut=remaining.lastIndexOf(' ',maxChars);
    if(cut<8)cut=maxChars;
    const piece=remaining.slice(0,cut).replace(/\s+$/,'');
    chunks.push({
      chord:first?chordPart:'',
      lyric:piece,
      cols:Math.max(1,(first?chordPart.length:0),piece.length)
    });
    remaining=remaining.slice(cut).replace(/^\s+/,'');
    first=false;
  }

  chunks.push({
    chord:first?chordPart:'',
    lyric:remaining,
    cols:Math.max(1,(first?chordPart.length:0),remaining.length)
  });
  return chunks;
}

function renderChordLyricPair(chordText,lyricText,shift,explicitAnchors=null,anchorLayout='precise',flowSegments=null){
  const rawChord=chordText||'';
  const rawLyric=lyricText||'';

  // Rimuove soltanto il rientro comune alle due righe.
  // In questo modo resta intatto lo scarto relativo: se il primo accordo
  // deve iniziare sopra una parola interna, non viene spostato a inizio riga.
  const chordIndent=(rawChord.match(/^\s*/)||[''])[0].length;
  const lyricIndent=(rawLyric.match(/^\s*/)||[''])[0].length;
  const commonIndent=Math.min(chordIndent,lyricIndent);

  const chord=transposeLine(rawChord.slice(commonIndent),shift);
  const lyric=rawLyric.slice(commonIndent);
  const chordMatches=[...chord.matchAll(/\S+/g)];
  const lyricWords=[...lyric.matchAll(/\S+/g)];

  if(Array.isArray(flowSegments) && flowSegments.length){
    const renderSegment=segment=>
      `<div class="music-segment"><div class="segment-chord">${renderChordText(transposeLine(String(segment.chord||''),shift))}</div><div class="segment-lyric">${esc(String(segment.lyric||''))}</div></div>`;

    const renderedSegments=flowSegments.map(segment=>{
      if(Array.isArray(segment.parts) && segment.parts.length){
        return `<div class="music-segment-group">${segment.parts.map(renderSegment).join('')}</div>`;
      }
      return renderSegment(segment);
    }).join('');

    return `<div class="music-row word-anchored collision-safe syllable-aware">${renderedSegments}</div><div class="lyrics-only-line">${esc(lyric)}</div>`;
  }

  if(Array.isArray(explicitAnchors) && explicitAnchors.length){
    const words=[...lyric.matchAll(/\S+/g)].map(match=>match[0]);
    const anchorsByWord=new Map();

    explicitAnchors.forEach(anchor=>{
      const wordIndex=Number(anchor.word);
      if(!Number.isInteger(wordIndex) || wordIndex<0 || wordIndex>=words.length)return;

      const entry={
        chord:transposeLine(String(anchor.chord||''),shift),
        offset:Math.max(0,Math.min(1,Number(anchor.offset)||0)),
        align:['left','center','right'].includes(anchor.align)?anchor.align:null
      };

      if(!anchorsByWord.has(wordIndex))anchorsByWord.set(wordIndex,[]);
      anchorsByWord.get(wordIndex).push(entry);
    });

    if(anchorLayout==='flow'){
      const anchorIndexes=[...anchorsByWord.keys()].sort((a,b)=>a-b);
      if(!anchorIndexes.length)return `<div class="lyricline">${esc(lyric)}</div>`;
      if(anchorIndexes[0]>0)anchorIndexes.unshift(0);

      const pieces=anchorIndexes.map((wordIndex,index)=>{
        const nextWordIndex=index+1<anchorIndexes.length
          ?anchorIndexes[index+1]
          :words.length;
        const entries=anchorsByWord.get(wordIndex)||[];

        return {
          chord:entries.map(entry=>entry.chord).join(' '),
          lyric:words.slice(wordIndex,nextWordIndex).join(' ')
        };
      }).filter(piece=>piece.lyric||piece.chord);

      return `<div class="music-row word-anchored collision-safe">${pieces.map(piece=>
        `<div class="music-segment"><div class="segment-chord">${renderChordText(piece.chord)}</div><div class="segment-lyric">${esc(piece.lyric)}</div></div>`
      ).join('')}</div><div class="lyrics-only-line">${esc(lyric)}</div>`;
    }

    const renderedWords=words.map((word,index)=>{
      const anchors=anchorsByWord.get(index)||[];
      const chordHtml=anchors.map(anchor=>{
        const pct=anchor.offset*100;
        const align=anchor.align||(
          anchor.offset===0?'left':
          anchor.offset===1?'right':
          'center'
        );
        const translate=align==='center'?-50:(align==='right'?-100:0);
        return `<span class="explicit-chord explicit-chord-${align}" style="left:${pct}%;transform:translateX(${translate}%);">${renderChordText(anchor.chord)}</span>`;
      }).join('');

      // Una parola corta (es. «E») non deve essere più stretta del suo accordo,
      // altrimenti l'accordo della parola seguente ci finisce sopra.
      const spacer=anchors.length
        ?`<span class="explicit-chord-spacer" aria-hidden="true">${esc(anchors.map(anchor=>anchor.chord).join(' '))}</span>`
        :'';
      return `<span class="explicit-word">${chordHtml}${spacer}<span class="explicit-lyric">${esc(word)}</span></span>`;
    }).join(' ');

    return `<div class="explicit-music-row">${renderedWords}</div><div class="lyrics-only-line">${esc(lyric)}</div>`;
  }

  if(!chordMatches.length){
    return `<div class="lyricline">${esc(lyric)}</div>`;
  }

  if(!lyricWords.length){
    return `<div class="chordline">${renderChordText(chord)}</div>`;
  }

  // Aggancia ogni accordo all'inizio della parola più vicina.
  // In questo modo un font proporzionale non spezza più parole come
  // "tuoi", "eternità", "anima" o "nostro".
  const anchors=[];
  chordMatches.forEach(match=>{
    let nearestWord=0;
    let bestDistance=Infinity;

    lyricWords.forEach((word,index)=>{
      const distance=Math.abs(word.index-match.index);
      if(distance<bestDistance){
        bestDistance=distance;
        nearestWord=index;
      }
    });

    const existing=anchors.find(anchor=>anchor.wordIndex===nearestWord);
    if(existing){
      existing.chord+=` ${match[0]}`;
    }else{
      anchors.push({
        wordIndex:nearestWord,
        chord:match[0]
      });
    }
  });

  anchors.sort((a,b)=>a.wordIndex-b.wordIndex);

  // Se il primo accordo non cade sulla prima parola, crea comunque
  // un segmento iniziale senza accordo.
  if(anchors[0].wordIndex>0){
    anchors.unshift({wordIndex:0,chord:''});
  }

  const pieces=anchors.map((anchor,index)=>{
    const nextWordIndex=index+1<anchors.length
      ?anchors[index+1].wordIndex
      :lyricWords.length;

    const words=lyricWords
      .slice(anchor.wordIndex,nextWordIndex)
      .map(word=>word[0]);

    return {
      chord:anchor.chord,
      lyric:words.join(' ')
    };
  }).filter(piece=>piece.lyric||piece.chord);

  return `<div class="music-row word-anchored">${pieces.map(piece=>
    `<div class="music-segment"><div class="segment-chord">${renderChordText(piece.chord)}</div><div class="segment-lyric">${esc(piece.lyric)}</div></div>`
  ).join('')}</div><div class="lyrics-only-line">${esc(lyric)}</div>`;
}


/* iPad: ogni canto cerca di stare in una sola schermata.
   In orizzontale la pagina classica tiene l'elenco a fianco; il canto prende
   tutto lo schermo con il Leggio, seguendo una scaletta e in verticale.
   Si provano, dalla più leggibile alla più fitta, le combinazioni di carattere,
   colonne, interlinea e strofe divise fra due colonne; vince la prima che sta
   nell'altezza dello schermo. A− / A+ fissano la dimensione di quel canto. */
const SONG_FIT_MIN_FONT=15;
const SONG_FIT_DEFAULT_FONT=18;
const SONG_FIT_BOTTOM=16;
const SONG_FONT_MANUAL_KEY='songFontManual';
let songFitFrame=0;

function isTabletSongView(){
  const touch=window.matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
  return ipadPortraitView.matches||(touch
    && window.matchMedia('(min-width:700px) and (max-width:1400px) and (min-height:500px)').matches);
}
function manualSongFonts(){
  try{return JSON.parse(localStorage.getItem(SONG_FONT_MANUAL_KEY))||{}}catch(error){return {}}
}
function setManualSongFont(id,size){
  const sizes=manualSongFonts();
  if(size)sizes[id]=size;else delete sizes[id];
  localStorage.setItem(SONG_FONT_MANUAL_KEY,JSON.stringify(sizes));
}
function songFitCandidates(manualFont,classic){
  const max=manualFont||Math.max(SONG_FIT_DEFAULT_FONT,songFontSize);
  // Chi ha scelto un carattere grande non se lo ritrova al minimo.
  const min=manualFont||Math.max(SONG_FIT_MIN_FONT,max-3);
  const list=[];
  for(let font=max;font>=min;font--){
    for(const dense of [false,true]){
      for(const split of [false,true]){
        list.push({font,dense,split,score:font-(dense?1:0)-(split?1.5:0)});
      }
    }
  }
  list.sort((a,b)=>b.score-a.score);
  // Ultima spiaggia per i pochissimi canti che altrimenti sforano di poche righe.
  // Nella pagina classica si preferisce scorrere un po' che rimpicciolire ancora.
  if(!manualFont&&!classic&&min===SONG_FIT_MIN_FONT)list.push({font:min-1,dense:true,split:false},{font:min-1,dense:true,split:true});
  return list;
}
function applySongFit(sheet,{font,dense,split},columns){
  sheet.style.setProperty('--song-font-size',font+'px');
  sheet.style.setProperty('--fit-columns',columns);
  sheet.classList.toggle('fit-columns',columns>1);
  sheet.classList.toggle('fit-dense',dense);
  sheet.classList.toggle('fit-split',split&&columns>1);
}
function songSheetBottom(sheet){
  let bottom=0;
  sheet.querySelectorAll('.song-section').forEach(section=>{
    for(const rect of section.getClientRects())bottom=Math.max(bottom,rect.bottom);
  });
  return bottom+window.scrollY;
}
// Una riga più larga della colonna finirebbe sopra quella accanto.
function songColumnsOverflow(sheet){
  return [...sheet.querySelectorAll('.music-row,.explicit-music-row,.chordline,.lyricline')]
    .some(row=>row.scrollWidth>row.clientWidth+2);
}
function fitSongToScreen(){
  const sheet=main.querySelector('.sheet');
  if(!sheet)return;
  const tablet=isTabletSongView();
  document.documentElement.classList.toggle('tablet-song',tablet);
  const value=document.getElementById('fontValue');
  if(!tablet){
    document.documentElement.classList.remove('tablet-full');
    sheet.classList.remove('fit-columns','fit-dense','fit-split');
    sheet.style.setProperty('--song-font-size',songFontSize+'px');
    if(value)value.textContent=songFontSize+'px';
    return;
  }
  const steps=main.querySelector('.rd-ev-next');
  const classic=!lecternMode&&(!steps||steps.classList.contains('is-personal'))&&window.matchMedia('(orientation:landscape) and (min-width:1000px)').matches;
  document.documentElement.classList.toggle('tablet-full',tablet&&!classic);
  if(!document.body.classList.contains('song-open'))return;

  // La riga «Precedente | Prossimo» della scaletta deve restare nella stessa schermata.
  // Nella pagina classica l'intestazione del sito scorre via: si conta dall'inizio del canto.
  // A tutto schermo la barra bassa resta fissa e occupa spazio: si conta dall'alto.
  const start=main.getBoundingClientRect().top+window.scrollY;
  const limit=(classic?start:0)+document.documentElement.clientHeight-SONG_FIT_BOTTOM-(steps?steps.offsetHeight:0);
  const width=sheet.clientWidth-14;
  const search=manualFont=>{
    let closest=null;
    for(const option of songFitCandidates(manualFont,classic)){
      const maxColumns=Math.min(3,Math.max(1,Math.floor((width+28)/(option.font*19+28))));
      for(let columns=option.split?2:1;columns<=maxColumns;columns++){
        applySongFit(sheet,option,columns);
        if(columns>1&&songColumnsOverflow(sheet))continue;
        const bottom=songSheetBottom(sheet);
        if(bottom<=limit)return {...option,columns,fits:true};
        if(!closest||bottom<closest.bottom)closest={...option,columns,bottom};
      }
    }
    // Se bisogna comunque scorrere parecchio, meglio una colonna sola: con più
    // colonne si dovrebbe scendere, risalire e scendere di nuovo.
    if(closest.bottom-limit>(limit-start)*(classic?.6:.08)){
      return {font:manualFont||Math.max(SONG_FIT_DEFAULT_FONT,songFontSize),dense:false,split:false,columns:1};
    }
    return closest;
  };

  const id=songId(activeIndex);
  const manualFont=manualSongFonts()[id]||0;
  const choice=search(manualFont);
  applySongFit(sheet,choice,choice.columns);
  sheet.dataset.fit=choice.fits?'page':'scroll';
  if(value){
    value.textContent=choice.font+'px';
    value.classList.toggle('is-manual',Boolean(manualFont));
    value.title=manualFont?'Tocca per tornare alla dimensione automatica':'Dimensione automatica';
  }
}
function scheduleSongFit(){
  cancelAnimationFrame(songFitFrame);
  songFitFrame=requestAnimationFrame(fitSongToScreen);
}

function compactRepeatedSongSections(song){
  if(!song?.compactRepeats)return;
  const sections=[...main.querySelectorAll('.song-section')];
  const firstByContent=new Map();

  sections.forEach(section=>{
    const headingElement=section.querySelector('.headline');
    const heading=headingElement?.textContent.trim();
    if(!heading||!/(ritornello|refrain)/i.test(heading))return;

    const signature=[...section.children]
      .filter(element=>!element.classList.contains('headline'))
      .map(element=>element.textContent)
      .join(' ')
      .replace(/\s+/g,' ')
      .trim()
      .toLowerCase();

    if(!signature)return;
    if(!firstByContent.has(signature)){
      firstByContent.set(signature,section);
      return;
    }

    const content=document.createElement('div');
    content.className='repeat-section-content';
    content.hidden=true;
    headingElement.remove();
    while(section.firstChild)content.appendChild(section.firstChild);

    const toggle=document.createElement('button');
    toggle.className='repeat-section-toggle';
    toggle.type='button';
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML=`<span class="repeat-section-title">${esc(heading)}</span><span class="repeat-section-action">— Mostra</span>`;
    toggle.addEventListener('click',()=>{
      const expanded=toggle.getAttribute('aria-expanded')==='true';
      toggle.setAttribute('aria-expanded',String(!expanded));
      content.hidden=expanded;
      section.classList.toggle('repeat-open',!expanded);
      toggle.querySelector('.repeat-section-action').textContent=expanded?'— Mostra':'— Nascondi';
      scheduleSongFit();
    });

    section.classList.add('repeat-section-collapsible');
    section.append(toggle,content);
  });
}

// In «Solo testo» una parte di soli accordi (intro, interludio) resterebbe un titolo vuoto.
// Restano le indicazioni che servono a chi canta («Ripetere il ritornello», «Vocalizzo»).
function markChordOnlySections(){
  main.querySelectorAll('.song-section').forEach(section=>{
    if(/ritornello|refrain|ripet|vocalizz/i.test(section.querySelector('.headline')?.textContent||''))return;
    const hasLyrics=[...section.querySelectorAll('.lyrics-only-line,.lyricline')].some(line=>line.textContent.trim());
    section.classList.toggle('chords-only',!hasLyrics&&Boolean(section.querySelector('.chordline,.music-row,.explicit-music-row')));
  });
}

function renderSong(i){
  const song=songs[i];
  const initialShift=capoTransposeStart(song);
  const shift=shiftState[i]??initialShift;
  const chordShift=shift-initialShift;
  const displaySub=songSubtitleWithoutCapo(song);
  const displayCapo=capoText(song);
  let html=`<div class="song-nav">
    <div class="song-nav-main">
      <button class="back-list icon-only" id="backList" type="button" aria-label="Torna all'elenco dei canti" title="Elenco canti">
        <svg class="song-view-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6"></path>
        </svg>
      </button>
      <button class="lectern-toggle song-view-toggle icon-only${lecternMode?' active':''}" id="lecternToggle" type="button" aria-pressed="${lecternMode}" aria-label="${lecternMode?'Esci da Leggio':'Leggio'}" title="${lecternMode?'Esci da Leggio':'Leggio'}">
        <svg class="song-view-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="${lecternMode?'M4 8h4V4M20 8h-4V4M20 16h-4v4M4 16h4v4':'M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4'}"></path>
        </svg>
      </button>
      <button class="lyrics-only-toggle song-view-toggle${lyricsOnly?' active':''}" id="lyricsOnlyToggle" type="button" aria-pressed="${lyricsOnly}">
        <svg class="song-view-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 5h12M6 10h12M6 15h8M6 20h8"></path>
          ${lyricsOnly?'<path d="m16 17 2 2 3-4"></path>':''}
        </svg>
        <span>${lyricsOnly?'Accordi':'Solo testo'}</span>
      </button>
    </div>
    <div class="toolbar-controls" aria-label="Comandi canto">
      <div class="transpose-controls" aria-label="Tonalità">
        <button class="transpose-btn" id="tDown" type="button" aria-label="Abbassa tonalità">−</button>
        <span class="transpose-value${shift===0?' is-original':''}" aria-label="${shift===0?'Tonalità originale':`${shift>0?'Alzata':'Abbassata'} di ${Math.abs(shift)} semitoni`}">${shift===0?'Tonalità':(shift>0?'+':'')+shift}</span>
        <button class="transpose-btn" id="tUp" type="button" aria-label="Alza tonalità">+</button>
      </div>
      <div class="text-controls" aria-label="Dimensione del testo">
        <button class="command-btn font-control-btn" id="fontDown" type="button" aria-label="Riduci testo"><span class="font-control-a">A</span><span class="font-control-sign">−</span></button>
        <span class="text-size-value" id="fontValue">${songFontSize}px</span>
        <button class="command-btn font-control-btn" id="fontUp" type="button" aria-label="Ingrandisci testo"><span class="font-control-a">A</span><span class="font-control-sign">+</span></button>
      </div>
    </div>
  </div>
  <button class="lectern-controls-handle" id="lecternControlsToggle" type="button" aria-label="Mostra i comandi del canto">•••</button>
  <div class="song-head">
    <div class="song-heading-text">
      <h2 class="song-title">${esc(song.title)}</h2>
      ${(displaySub||legacyBookNumber(song))?`<div class="song-sub">${displaySub?esc(displaySub):''}${displaySub&&legacyBookNumber(song)?' · ':''}${legacyBookNumber(song)?`n. ${legacyBookNumber(song)}`:''}</div>`:''}
      ${displayCapo?`<div class="song-capo">${esc(displayCapo)}</div>`:''}
    </div>
    <div class="song-title-actions" aria-label="Azioni sul canto">
      <button class="song-favorite${isFavorite(i)?' active':''}" id="songFavorite" type="button" aria-label="${isFavorite(i)?'Rimuovi dai preferiti':'Aggiungi ai preferiti'}" aria-pressed="${isFavorite(i)}">${isFavorite(i)?'★':'☆'}</button>
      <button class="song-setlist${isInSetlist(i)?' active':''}" id="songSetlist" type="button" aria-label="${isInSetlist(i)?'Rimuovi dalla scaletta':'Aggiungi alla scaletta'}">
        ${isInSetlist(i)
          ? `<svg class="setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
               <path d="M4 6h10M4 12h7M4 18h8"></path>
               <path d="m15 15 2 2 4-5"></path>
             </svg>`
          : `<svg class="setlist-icon" viewBox="0 0 24 24" aria-hidden="true">
               <path d="M4 6h10M4 12h7M4 18h8"></path>
               <path d="M18 8v6M15 11h6"></path>
             </svg>`}
      </button>
    </div>
  </div>
  <div class="sheet${lyricsOnly?' lyrics-only':''}${song.spaciousChords?' spacious-chords':''}" style="--song-font-size:${songFontSize}px">`;

  let songSectionOpen=false;

  const openSongSection=(heading='')=>{
    if(songSectionOpen)html+='</section>';
    const isRefrain=/(ritornello|refrain)/i.test(heading);
    html+=`<section class="song-section${isRefrain?' refrain-section':''}">`;
    songSectionOpen=true;
  };

  for(let lineIndex=0;lineIndex<song.lines.length;lineIndex++){
    const line=song.lines[lineIndex];
    const next=song.lines[lineIndex+1];

    if(line.t==='h'){
      const cleanText=(line.v||'').trimStart();
      openSongSection(cleanText);
      html+=`<div class="headline">${esc(cleanText)}</div>`;
      continue;
    }

    if(!songSectionOpen){
      html+='<section class="song-section">';
      songSectionOpen=true;
    }

    if(line.t==='c' && next && next.t==='l'){
      html+=renderChordLyricPair(
        line.v,
        next.v,
        chordShift,
        line.anchors||null,
        line.anchorLayout||song.anchorLayout||'precise',
        line.flowSegments||null
      );
      lineIndex++;
      continue;
    }

    const cleanText=(line.v||'').trimStart();
    if(line.t==='c'){
      const chordHtml=renderChordText(transposeLine(cleanText,chordShift));
      html+=`<div class="chordline standalone-chord">${chordHtml}</div>`;
    }
    else if(line.t==='l')html+=`<div class="lyricline lyrics-only-plain">${esc(cleanText)}</div>`;
    else html+='<div class="spacer"></div>';
  }

  if(songSectionOpen)html+='</section>';

  main.innerHTML=html+`</div>
  <div class="song-feedback-footer">
    <button class="feedback-trigger" id="songFeedback" type="button">Segnala un errore</button>
  </div>`;

  document.getElementById('backList').addEventListener('click',backToList);
  document.getElementById('songFavorite').addEventListener('click',()=>toggleFavorite(i));
  document.getElementById('songSetlist').addEventListener('click',()=>toggleSetlist(i));
  markChordOnlySections();
  compactRepeatedSongSections(song);
  scheduleSongFit();
  document.getElementById('songFeedback').addEventListener('click',()=>openFeedback(i));
  document.getElementById('lyricsOnlyToggle').addEventListener('click',()=>{
    lyricsOnly=!lyricsOnly;
    localStorage.setItem('lyricsOnlyMode',String(lyricsOnly));
    renderSong(i);
  });
  document.getElementById('lecternToggle').addEventListener('click',event=>{
    event.stopPropagation();
    setLecternMode(!lecternMode);
  });
  document.getElementById('lecternControlsToggle').addEventListener('click',event=>{
    event.stopPropagation();
    setLecternControlsVisible(!document.body.classList.contains('lectern-controls-visible'));
  });
  const songNav=main.querySelector('.song-nav');
  if(songNav)songNav.addEventListener('pointerdown',()=>{
    if(lecternMode)setLecternControlsVisible(true);
  });
  const sheet=main.querySelector('.sheet');
  if(sheet)sheet.addEventListener('click',()=>{
    if(lecternMode){
      setLecternControlsVisible(!document.body.classList.contains('lectern-controls-visible'));
    }
  });
  document.getElementById('tUp').addEventListener('click',()=>{shiftState[i]=shift+1;renderSong(i)});
  document.getElementById('tDown').addEventListener('click',()=>{shiftState[i]=shift-1;renderSong(i)});

  const changeFontSize=delta=>{
    if(isTabletSongView()){
      const id=songId(i);
      const current=parseFloat(main.querySelector('.sheet').style.getPropertyValue('--song-font-size'))||songFontSize;
      setManualSongFont(id,Math.min(30,Math.max(12,current+delta)));
      scheduleSongFit();
      return;
    }
    songFontSize=Math.min(24,Math.max(12,songFontSize+delta));
    localStorage.setItem('songFontSize',songFontSize);
    const sheet=main.querySelector('.sheet');
    if(sheet)sheet.style.setProperty('--song-font-size',songFontSize+'px');
    const value=document.getElementById('fontValue');
    if(value)value.textContent=songFontSize+'px';
    scheduleSongFit();
  };
  document.getElementById('fontDown').addEventListener('click',()=>changeFontSize(-1));
  document.getElementById('fontUp').addEventListener('click',()=>changeFontSize(1));
  document.getElementById('fontValue').addEventListener('click',()=>{
    if(!isTabletSongView())return;
    setManualSongFont(songId(i),0);
    scheduleSongFit();
  });
}
window.addEventListener('resize',scheduleSongFit);
document.fonts?.ready.then(scheduleSongFit);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&document.body.classList.contains('song-open')){
    void requestScreenWakeLock();
  }
});
document.addEventListener('pointerdown',()=>{
  if(document.body.classList.contains('song-open')&&(!screenWakeLock||screenWakeLock.released)){
    void requestScreenWakeLock();
  }
},{passive:true});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&lecternMode)setLecternMode(false);
});
function updateSearchClear(){searchClear.hidden=!search.value}
search.addEventListener('input',()=>{updateSearchClear();renderTiles()});
search.addEventListener('search',()=>{updateSearchClear();renderTiles()});
searchClear.addEventListener('click',()=>{
  search.value='';
  updateSearchClear();
  renderTiles();
  search.focus();
});
updateSearchClear();
filterAll.addEventListener('click',()=>setListMode('all'));
filterFavorites.addEventListener('click',()=>setListMode('favorites'));
filterSetlist.addEventListener('click',()=>setListMode('setlist'));
setlistBackButton.addEventListener('click',()=>{
  setListMode('all');
  window.scrollTo({top:0,behavior:'auto'});
});
newSetlistButton.addEventListener('click',createNewSetlist);
sectionMenuToggle.addEventListener('click',toggleSectionMenu);
sectionMenu.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    closeSectionMenu();
    sectionMenuToggle.focus();
  }
});
document.addEventListener('click',event=>{
  if(!sectionSwitcher.contains(event.target))closeSectionMenu();
});
menuFeedback.addEventListener('click',()=>{
  closeSectionMenu();
  openFeedback();
});
menuLogin.addEventListener('click',async()=>{
  closeSectionMenu();
  await loginWithGoogle();
});
menuLogout.addEventListener('click',async()=>{
  closeSectionMenu();
  await logoutFromGoogle();
});
menuInstall.addEventListener('click',()=>{
  closeSectionMenu();
  if(installBannerAction && !installBannerAction.hidden){
    installBannerAction.click();
  }else if(installBanner && !installBanner.hidden){
    installBanner.scrollIntoView({behavior:'smooth',block:'nearest'});
  }else{
    alert('Il Canzoniere è già installato oppure l’installazione non è disponibile da questo dispositivo.');
  }
});
function isStandaloneApp(){
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true;
}
function isMobileOrTablet(){
  return window.matchMedia('(max-width: 1100px)').matches && window.matchMedia('(pointer: coarse)').matches;
}
function isIosDevice(){
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
}
function isIphoneDevice(){
  return /iphone|ipod/i.test(navigator.userAgent);
}
function installBannerDismissedRecently(){
  const dismissedAt=Number(localStorage.getItem('installBannerDismissedAt')||0);
  return dismissedAt && Date.now()-dismissedAt < 7*24*60*60*1000;
}
function canShowInstallBanner(){
  return isMobileOrTablet() && !isStandaloneApp() && !installBannerDismissedRecently();
}
function showInstallBanner(){
  if(canShowInstallBanner()) installBanner.hidden=false;
}
function hideInstallBanner(){
  installBanner.hidden=true;
}

window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredInstallPrompt=event;
  showInstallBanner();
});
window.addEventListener('appinstalled',()=>{
  deferredInstallPrompt=null;
  localStorage.removeItem('installBannerDismissedAt');
  hideInstallBanner();
});

installBannerClose.addEventListener('click',()=>{
  localStorage.setItem('installBannerDismissedAt',String(Date.now()));
  hideInstallBanner();
});
installBannerAction.addEventListener('click',async()=>{
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt=null;
    return;
  }
  if(isIosDevice()){
    installBannerIos.hidden=false;
    installBannerAction.hidden=true;
  }
});

if(isIosDevice()) showInstallBanner();

feedbackClose.addEventListener('click',closeFeedback);
feedbackModal.querySelectorAll('[data-close-feedback]').forEach(element=>element.addEventListener('click',closeFeedback));
feedbackForm.addEventListener('submit',submitFeedback);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!feedbackModal.hidden)closeFeedback();
});

function setOfflineStatus(state,text){
  if(!offlineStatus||!offlineStatusText)return;
  offlineStatus.dataset.state=state;
  offlineStatusText.textContent=text;
}

if ('serviceWorker' in navigator) {
  if (
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1'
  ) {
    setOfflineStatus('attention','Offline non disponibile in anteprima');
    navigator.serviceWorker.getRegistrations().then(registrations => {
      registrations.forEach(registration => registration.unregister());
    });
  } else {
    setOfflineStatus('updating','Verifica aggiornamento offline…');
    let hasActiveServiceWorker=Boolean(navigator.serviceWorker.controller);
    let reloadingForUpdate=false;
    let offlineCheckPending=false;

    const checkOfflineContents=async registration=>{
      if(offlineCheckPending)return;
      const worker=navigator.serviceWorker.controller||registration.active;
      if(!worker){
        setOfflineStatus('updating','Preparazione offline in corso…');
        return;
      }
      offlineCheckPending=true;
      setOfflineStatus('updating',navigator.onLine?'Verifica e preparazione offline…':'Verifica disponibilità offline…');
      try{
        const result=await new Promise((resolve,reject)=>{
          const channel=new MessageChannel();
          const timeout=window.setTimeout(()=>reject(new Error('Verifica offline scaduta')),45000);
          channel.port1.onmessage=event=>{
            window.clearTimeout(timeout);
            resolve(event.data);
          };
          worker.postMessage({type:'CHECK_OFFLINE_READY',version:SONG_DATA_VERSION},[channel.port2]);
        });
        if(result?.ready){
          setOfflineStatus('ready','Canti disponibili offline');
        }else{
          setOfflineStatus('attention',navigator.onLine?'Preparazione offline non completata':'Canti non disponibili offline');
        }
      }catch(error){
        console.warn('Verifica contenuti offline non riuscita.',error);
        setOfflineStatus('attention','Offline non verificato');
      }finally{
        offlineCheckPending=false;
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!hasActiveServiceWorker){
        hasActiveServiceWorker=true;
        return;
      }
      if(reloadingForUpdate)return;
      reloadingForUpdate=true;
      location.reload();
    });

    navigator.serviceWorker.register('/service-worker.js',{updateViaCache:'none'})
      .then(registration=>{
        const refreshOfflineStatus=()=>{
          if(registration.installing){
            setOfflineStatus('updating','Aggiornamento offline in corso…');
          }else if(registration.waiting){
            setOfflineStatus('attention','Aggiornamento offline disponibile');
          }else if(registration.active&&navigator.serviceWorker.controller){
            void checkOfflineContents(registration);
          }else{
            setOfflineStatus('updating','Preparazione offline in corso…');
          }
        };

        refreshOfflineStatus();
        registration.addEventListener('updatefound',()=>{
          refreshOfflineStatus();
          registration.installing?.addEventListener('statechange',refreshOfflineStatus);
        });

        let updatePending=false;
        const checkForAppUpdate=async()=>{
          if(updatePending||!navigator.onLine)return;
          updatePending=true;
          try{
            await registration.update();
          }catch(error){
            console.warn('Controllo aggiornamenti PWA non riuscito.',error);
            if(!registration.active){
              setOfflineStatus('attention','Non ancora disponibile offline');
              return;
            }
          }finally{
            updatePending=false;
          }
          refreshOfflineStatus();
        };

        void checkForAppUpdate();
        window.addEventListener('online',async()=>{
          await checkForAppUpdate();
          await checkOfflineContents(registration);
        });
        document.addEventListener('visibilitychange',()=>{
          if(document.visibilityState==='visible')void checkForAppUpdate();
        });
        window.setInterval(checkForAppUpdate,60*60*1000);
      })
      .catch(error=>{
        console.warn('Registrazione PWA non riuscita.',error);
        setOfflineStatus('attention','Non ancora disponibile offline');
      });
  }
}else{
  setOfflineStatus('attention','Offline non disponibile');
}

window.addEventListener('popstate',()=>{const index=songIndexFromHash();if(index===null)showList();else void showSong(index,false)});
const initialSong=songIndexFromHash();
if(initialSong===null){
  history.replaceState({view:'list'},'',location.pathname+location.search);
  renderTiles();
  void loadSongDetail(0).then(()=>{
    if(songIndexFromHash()===null&&!document.body.classList.contains('song-open')){
      renderSong(0);
    }
  }).catch(error=>console.warn('Anteprima iniziale non disponibile.',error));
}else{
  const openedFromLegacyHash=/^#canto-\d+$/.test(location.hash);
  history.replaceState({view:'song',songId:songId(initialSong)},'',songHash(initialSong));
  await showSong(initialSong,false);
  if(openedFromLegacyHash){
    history.replaceState({view:'song',songId:songId(initialSong)},'',songHash(initialSong));
  }
}
importSetlistFromUrl();
setTimeout(importCloudSetlistFromUrl,0);
}

init().catch(error => {
  console.error(error);
  const main = document.getElementById('main');
  if (main) main.innerHTML = `<p role="alert">Errore nel caricamento del canzoniere. Ricarica la pagina.</p>`;
});
