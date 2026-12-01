/* Kamieniarstwo Łask — choreografia przewijania.
   Te same zasady budowy co w poprzednim projekcie: sceny przypięte, element jednej sceny staje się
   elementem następnej (szare tło hero kurczy się do ramki zdjęcia), każda scena ma fazy
   wejście → postój → przejście → postój. Ruch spokojny i równy, tekst od razu cały. */
(function(){
var d=document, root=d.documentElement;
var $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};

var KINO=root.classList.contains('kino');
if(KINO && !(window.gsap && window.ScrollTrigger)){ root.classList.replace('kino','statyczna'); KINO=false; }
var BEZ_RUCHU=matchMedia('(prefers-reduced-motion: reduce)').matches;
var mq=matchMedia('(min-width:861px)');
(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){ if(!BEZ_RUCHU) location.reload(); });

/* ===== wspólne ===== */
var burger=$('#burger'), nav=$('#nav');
burger.addEventListener('click',function(){
  var o=!nav.classList.contains('otwarte'); nav.classList.toggle('otwarte',o); burger.setAttribute('aria-expanded',o);
});
$$('#nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('otwarte');burger.setAttribute('aria-expanded',false)})});

/* próbki kamienia: miniatury na tacy i duże zdjęcia z lewej budowane z jednej listy */
var tor=$('#kaTor'), duze=$('#kaDuze'), probki=$$('li',tor), opis=d.createElement('figcaption');
probki.forEach(function(li,i){
  var k=li.dataset.k, n=li.textContent;
  li.innerHTML='<img src="assets/img/k-'+k+'-320.webp" alt="" decoding="async"><span>'+n+'</span>';
  li.tabIndex=0; li.setAttribute('role','button'); li.setAttribute('aria-label','Pokaż kamień '+n);
  var im=d.createElement('img'); im.src='assets/img/k-'+k+'-550.webp'; im.alt='Próbka kamienia '+n; im.decoding='async';
  duze.appendChild(im);
  li.addEventListener('click',function(){ if(!zablokujKlik) sterKa.idz(i); });
  li.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); sterKa.idz(i); } });
});
duze.appendChild(opis);
$('#kaIle').textContent=('0'+probki.length).slice(-2);
var duzeImg=$$('img',duze), aktK=-1;
function pokazKamien(i){
  if(i===aktK) return; aktK=i;
  duzeImg.forEach(function(im,j){ im.classList.toggle('on',j===i); });
  probki.forEach(function(li,j){ li.classList.toggle('on',j===i); });
  opis.textContent=probki[i].textContent;
  $('#kaNr').textContent=('0'+(i+1)).slice(-2);
}
pokazKamien(0);

/* sterowanie tacą: strzałki, kliknięcie w próbkę, przeciąganie myszą.
   Bez kina taca przewija się sama w sobie; w kinie te same gesty przewijają stronę,
   bo to przewijanie strony przesuwa tacę (stan zawsze jeden). */
var taca=$('#kaTaca'), zablokujKlik=false;
function krok(){ return probki[1].offsetLeft-probki[0].offsetLeft; }
function ogranicz(i){ return Math.max(0,Math.min(probki.length-1,i)); }
var sterKa={
  poz:function(){ return taca.scrollLeft; },
  ustaw:function(x){ taca.scrollLeft=x; },
  idz:function(i){ i=ogranicz(i); pokazKamien(i); taca.scrollTo({left:i*krok(),behavior:'smooth'}); },
  przyciagnij:function(){ sterKa.idz(Math.round(taca.scrollLeft/krok())); }
};
taca.addEventListener('scroll',function(){ pokazKamien(ogranicz(Math.round(taca.scrollLeft/krok())));
  var m=taca.scrollWidth-taca.clientWidth; $('#kaPasek').style.transform='scaleX('+(m>0?taca.scrollLeft/m:0)+')'; },{passive:true});
$('#kaN').addEventListener('click',function(){ sterKa.idz(aktK+1); });
$('#kaP').addEventListener('click',function(){ sterKa.idz(aktK-1); });
var ciag=null;
taca.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse') return; ciag={x:e.clientX,start:sterKa.poz(),ruch:false}; e.preventDefault(); });
addEventListener('pointermove',function(e){ if(!ciag) return; var dx=e.clientX-ciag.x;
  if(!ciag.ruch && Math.abs(dx)>4){ ciag.ruch=true; taca.classList.add('ciagnie'); }
  if(ciag.ruch) sterKa.ustaw(ciag.start-dx); });
addEventListener('pointerup',function(){ if(!ciag) return; var r=ciag.ruch; ciag=null; taca.classList.remove('ciagnie');
  if(r){ zablokujKlik=true; setTimeout(function(){zablokujKlik=false},0); sterKa.przyciagnij(); } });

/* wizualizacje 3D: miniatury przełączają ekran */
var ekran=$$('.pr-ekran img'), mini=$$('#prMin button'), aktP=0;
function pokazProjekt(i){
  if(i===aktP) return; aktP=i;
  ekran.forEach(function(im,j){ im.classList.toggle('on',j===i); });
  mini.forEach(function(b,j){ b.classList.toggle('on',j===i); b.setAttribute('aria-selected',j===i); });
}
mini.forEach(function(b,i){ b.addEventListener('click',function(){ pokazProjekt(i); }); });

/* pytania: otwarte tylko jedno naraz */
$$('.py-lista details').forEach(function(det,_,all){
  det.addEventListener('toggle',function(){ if(det.open) all.forEach(function(o){ if(o!==det) o.open=false; }); });
});

if(!KINO){ d.body.classList.remove('ciemne'); return; }

/* ===================== KINO ===================== */
gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ease:'sine.inOut'});
var lenis=null;
if(window.Lenis){
  lenis=new Lenis({lerp:.075,smoothWheel:true,wheelMultiplier:.9});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000)});
  gsap.ticker.lagSmoothing(0);
}else{
  addEventListener('scroll',function(){ScrollTrigger.update()},{passive:true});
}
/* teleport: kliknięcie w menu przenosi natychmiast, animacje sterowane przewijaniem od razu w stanie docelowym */
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
  var y=celKotwicy(a); if(y===null) return; e.preventDefault();
  if(d.activeElement) d.activeElement.blur();
  if(lenis) lenis.scrollTo(y,{immediate:true,force:true}); else scrollTo(0,y);
  ScrollTrigger.update();
  ScrollTrigger.getAll().forEach(function(t){ var tw=t.getTween&&t.getTween(); if(tw) tw.progress(1); });
})});
/* dokąd: zwykła sekcja — początek pod paskiem; scena przypięta — ułamek jej drogi (data-p, domyślnie gotowy układ) */
function celKotwicy(a){
  var el=$(a.getAttribute('href')); if(!el) return null;
  var top=el.getBoundingClientRect().top+scrollY;
  if(el.classList.contains('scena')) return top+(el.offsetHeight-innerHeight)*parseFloat(a.dataset.p||'.7');
  return Math.max(0,top-90);
}
function prost(el,kam){ var r=el.getBoundingClientRect(), k=kam.getBoundingClientRect();
  return {x:r.left-k.left, y:r.top-k.top, w:r.width, h:r.height}; }

/* kolor paska nad ciemnymi pasmami */
var ciemneSek={};
function ciemne(klucz,stan){ if(ciemneSek[klucz]===stan) return; ciemneSek[klucz]=stan;
  var c=false; for(var k in ciemneSek) c=c||ciemneSek[k]; d.body.classList.toggle('ciemne',c); }

/* ===== SCENA 1 — HERO (320vh) =====
   0.00–0.28  napis rozjeżdża się na boki poza ekran („Kamien” w lewo, „iarstwo” w prawo), „Łask” opada i gaśnie;
              podpis zakładu ucieka w lewo, karty usług w prawo
   0.08–0.48  szare tło razem z nagrobkiem kurczy się do ramki zdjęcia po prawej (zaokrąglenie 22 px)
   0.40–0.60  ciemnozielony blok wsuwa się z lewej krawędzi
   0.44–0.62  karta z cytatem Kraszewskiego wjeżdża od dołu
   0.50–0.64  szklana etykieta z linią pojawia się na zdjęciu
   0.64–1.00  postój — gotowy układ */
var kam=$('#start .kamera'), pomnik=$('#pomnik'), slotB=$('#slotB');
function KW(){return kam.clientWidth} function KH(){return kam.clientHeight}
function rb(){ return prost(slotB,kam); }
gsap.set('#hBlok,#hCytat,#pEtykieta',{visibility:'visible',autoAlpha:0});
gsap.set('#hBlok',{x:-120}); gsap.set('#hCytat',{y:90}); gsap.set('#pEtykieta',{x:30});
gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#start',start:'top top',end:'bottom bottom',scrub:1.2,invalidateOnRefresh:true}})
  .to('#napis .w1',{x:function(){return -KW()*.7},duration:.28,ease:'sine.in'},0)
  .to('#napis .w2',{x:function(){return KW()*.7},duration:.28,ease:'sine.in'},0)
  .to('#napis .w3',{y:40,opacity:0,duration:.16},0)
  .to('#hRog',{x:function(){return -KW()*.3},opacity:0,duration:.2},0)
  .to('#hKarty',{x:function(){return KW()*.45},duration:.26,ease:'sine.in'},.02)
  .fromTo(pomnik,{left:0,top:0,width:KW,height:KH,borderRadius:0},
    {left:function(){return rb().x},top:function(){return rb().y},width:function(){return rb().w},height:function(){return rb().h},
     borderRadius:22,duration:.4},.08)
  .to('#hBlok',{autoAlpha:1,x:0,duration:.2,ease:'sine.out'},.4)
  .to('#hCytat',{autoAlpha:1,y:0,duration:.18,ease:'sine.out'},.44)
  .to('#pEtykieta',{autoAlpha:1,x:0,duration:.14,ease:'sine.out'},.5)
  .to({},{duration:.36},.64);

/* ===== KAMIEŃ: zwykła sekcja — tacę przesuwa się samemu (przeciąganie, strzałki, klik), nie przewijaniem strony ===== */
var sekKa=$('#kamienie');

/* ===== PROJEKTY 3D: zwykła sekcja — wizualizacje zmieniają tylko miniatury ===== */

/* pomocnicze: scena przypięta = oś czasu sterowana przewijaniem całej sekcji */
function scena(sel){
  return gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sel,start:'top top',end:'bottom bottom',scrub:1.2,invalidateOnRefresh:true}});
}
/* pasek ciemny, gdy pod nim leży ciemne tło sceny: od podanej fazy do końca sceny (łącznie z jej odjazdem) */
function pasekNad(sel,klucz,odFazy){
  var el=$(sel);
  ScrollTrigger.create({trigger:el,start:'top top',end:'bottom 46px',onUpdate:function(s){
    var y=s.scroll()-s.start, droga=el.offsetHeight-innerHeight; ciemne(klucz,s.isActive && y>droga*odFazy); },
    onToggle:function(s){ if(!s.isActive) ciemne(klucz,false); }});
}

/* ===== SCENA 2 — O FIRMIE (280vh) — łuk nagrobka =====
   0.00–0.06  postój: jasne tło, z dołu ramki widać wąski łuk
   0.06–0.40  okno w kształcie łuku nagrobka rośnie od dołu i rozszerza się do całej ramki zdjęcia
              (ramka zostaje w kształcie płyty z półokrągłym szczytem)
   0.32–0.52  jasna karta z historią wjeżdża od dołu i nachodzi na zdjęcie
   0.42–0.62  ciemna karta z zasadami wjeżdża od dołu i nachodzi na jasną
   0.62–1.00  postój — gotowy układ schodkowy */
var ofFoto=$('#ofFoto');
function luk(){ return ofFoto.clientWidth/2; }
gsap.set('#ofKarta,#ofZasady',{autoAlpha:0,y:function(){return innerHeight*.45}});
scena('#o-firmie')
  .fromTo(ofFoto,{clipPath:function(){var w=ofFoto.clientWidth,h=ofFoto.clientHeight,b=w*.3;return 'inset('+(h-w*.5)+'px '+b+'px 0px '+b+'px round '+(w*.2)+'px '+(w*.2)+'px 0px 0px)'}},
    {clipPath:function(){return 'inset(0px 0px 0px 0px round '+luk()+'px '+luk()+'px 22px 22px)'},duration:.34,ease:'sine.inOut'},.06)
  .to('#ofKarta',{autoAlpha:1,y:0,duration:.2,ease:'sine.out'},.32)
  .to('#ofZasady',{autoAlpha:1,y:0,duration:.2,ease:'sine.out'},.42)
  .to({},{duration:.38},.62);

/* ===== SCENA 3 — KAMIEŃ (320vh, ostatnie 100vh przykrywa nasuwająca się płyta Projektów) — próbki układają się =====
   sekcja stoi od razu cała (ciemne tło, zdjęcie, tytuł, opis); pusta taca zapełnia się:
   karty próbek wsuwają się w nią od dołu po kolei, jedna po drugiej, sterowane przewijaniem
   0.04–0.46  szesnaście kart, każda wsuwa się przez 0.12, kolejna startuje 0.02 później
   0.46–1.00  postój — taca do przesuwania; od ok. 0.55 od dołu nasuwa się płyta Projektów 3D */
var tlKa=scena('#kamienie');
probki.forEach(function(li,i){
  tlKa.fromTo(li,{y:170,autoAlpha:0},{y:0,autoAlpha:1,duration:.12,ease:'sine.out'},.04+i*.02);
});
tlKa.to({},{duration:.54},.46);
pasekNad('#kamienie','kamienie',0);

/* ===== PROJEKTY 3D — jasna płyta (szarość kamienia z hero) nasuwa się od dołu na ciemną scenę kamieni, ekran nabiera ostrości =====
   sekcja zaczyna się 100vh wcześniej i przykrywa przypiętą scenę kamieni jak kamienna płyta;
   w czasie nasuwania wizualizacja przechodzi z rozmycia i przyciemnienia do ostrości,
   biała karta odsłania się od góry do dołu (maska), równo z wyostrzaniem ekranu */
gsap.fromTo('#prEkran',{filter:'blur(14px)'},{filter:'blur(0px)',ease:'none',
  scrollTrigger:{trigger:'#projekty',start:'top 85%',end:'top 15%',scrub:1.2}});
/* karta stoi w miejscu i odsłania się od góry do dołu jak odkrywana tablica — bez wjeżdżania */
gsap.fromTo('#projekty .pr-szklo',{clipPath:'inset(0% 0% 100% 0% round 22px)'},{clipPath:'inset(0% 0% 0% 0% round 22px)',ease:'sine.inOut',
  scrollTrigger:{trigger:'#projekty',start:'top 85%',end:'top 15%',scrub:1.2,invalidateOnRefresh:true}});

/* ===== PRZEJŚCIA MIĘDZY SEKCJAMI (zasada z Mebli: ciemne otoczenie i karta zmieniają się płynnie, sterowane przewijaniem).
   Tylko w pionie i rozszerzanie — bez ruchu w lewo i prawo. Ciemne pasmo wjeżdża jako zaokrąglona karta
   z marginesami i rozszerza się do pełnej szerokości; jego zawartość podnosi się o kilkadziesiąt pikseli. ===== */
function otworz(sel,od,do_,tresc){
  gsap.fromTo(sel,{clipPath:od},{clipPath:do_,ease:'none',scrollTrigger:{trigger:sel,start:'top bottom',end:'top 12%',scrub:1.2}});
  if(tresc) gsap.fromTo(tresc,{y:70},{y:0,ease:'none',scrollTrigger:{trigger:sel,start:'top bottom',end:'top 12%',scrub:1.2}});
}
otworz('.kt-cta','inset(0% 6% 0% 6% round 40px)','inset(0% 0% 0% 0% round 22px)');

/* ===== STOPKA odsłaniana spod strony ===== */
var stopka=$('.stopka');
function miejsceNaStopke(){ d.body.style.paddingBottom=stopka.offsetHeight+'px'; }
miejsceNaStopke(); ScrollTrigger.addEventListener('refreshInit',miejsceNaStopke);

function odswiez(){ ScrollTrigger.refresh(); }
addEventListener('load',function(){ odswiez(); setTimeout(odswiez,600); });
if(d.fonts&&d.fonts.ready) d.fonts.ready.then(odswiez);
var rT; addEventListener('resize',function(){ clearTimeout(rT); rT=setTimeout(odswiez,200); });
})();
