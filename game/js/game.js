'use strict';
/* ARKON v0.12 — jogo +18 (nudez simples estilo Ark, censura opcional). Protótipo single-player (online depois).
   Ilha medieval com dinossauros, magia e alienígenas. Three.js, modelos low-poly por código. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const dist2=(a,b)=>{const dx=a.x-b.x,dz=a.z-b.z;return dx*dx+dz*dz};
function toast(msg,ms=2600){const t=$('toast');t.textContent=msg;t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity=0,ms)}

/* ---------- dados ---------- */
const CLASSES={
 guerreiro:{nome:'Guerreiro',desc:'Espada forte, muita vida',hp:150,mana:40,dano:1.35,poder:'fogo'},
 arqueiro:{nome:'Arqueiro',desc:'Arco rápido, dash longo',hp:110,mana:60,dano:1.1,poder:'raio'},
 mago:{nome:'Mago',desc:'Muita mana, poderes fortes',hp:95,mana:140,dano:1.0,poder:'gelo'},
 domador:{nome:'Domador',desc:'Doma 2x mais rápido',hp:115,mana:70,dano:1.0,poder:'cura'},
 necromante:{nome:'Necromante',desc:'Rouba vida ao bater',hp:105,mana:110,dano:1.05,poder:'sombra'}};
const ITEMS={
 madeira:['🪵','Madeira'],pedra:['🪨','Pedra'],fibra:['🌿','Fibra'],fruta:['🍎','Fruta'],
 carne:['🍖','Carne'],couro:['🟫','Couro'],metal:['⛏','Metal'],osso:['🦴','Osso'],
 cristal_fogo:['🔴','Cristal Fogo'],cristal_gelo:['🔵','Cristal Gelo'],cristal_raio:['🟡','Cristal Raio'],
 cristal_natureza:['🟢','Cristal Natureza'],cristal_cura:['🩷','Cristal Cura'],cristal_sombra:['⚫','Cristal Sombra'],
 flecha:['➶','Flecha'],flecha_fogo:['🔥','Flecha Fogo'],flecha_tranq:['💤','Flecha Tranq.'],
 pocao_vida:['🧪','Poção Vida'],comida:['🍗','Comida Assada'],sela:['🐎','Sela'],
 fundacao:['⬛','Fundação'],parede:['🧱','Parede'],porta:['🚪','Porta'],fogueira:['🔥','Fogueira'],bau:['📦','Baú'],flecha_veneno:['☠','Flecha Veneno'],racao:['🥩','Ração de Doma'],
 roupa_palha:['🌾','Roupa de Palha'],armadura_couro:['🥋','Armadura de Couro'],armadura_ferro:['⛓','Armadura de Ferro'],
 escudo_ferro:['🛡','Escudo de Ferro'],cristal_veneno:['🟣','Cristal Veneno'],cristal_terra:['🟠','Cristal Terra']};
const ITEM_DESC={madeira:'Recurso de construção e fabricação',pedra:'Recurso de construção e fabricação',
 fibra:'Recurso para arco, sela e armadura',fruta:'Comida e isca de doma (U come)',carne:'Comida de carnívoro e ração',
 couro:'Para sela e armaduras',metal:'Para armas e armadura de ferro',osso:'Drop de esqueleto',
 flecha:'Munição do arco e da besta',flecha_fogo:'Queima o alvo',flecha_tranq:'Derruba bicho pra domar',
 flecha_veneno:'Envenena o alvo aos poucos',pocao_vida:'U usa: cura 60 de vida',comida:'U come: fome cheia +15 vida',
 sela:'Necessária pra montar em bicho domado',fundacao:'Peça de base (H coloca)',parede:'Peça de base (H coloca)',
 porta:'Peça de base (H coloca)',fogueira:'Luz e calor na base (H coloca)',bau:'Guarda recursos (E perto dele)',
 racao:'Alimentar com ela doma muito mais rápido',roupa_palha:'Defesa: -10% de dano recebido. Clique pra vestir/tirar',
 armadura_couro:'Defesa: -25% de dano recebido',
 armadura_ferro:'Defesa: -45% de dano recebido',escudo_ferro:'Defesa extra: -15% de dano recebido'};
const ITEM_CAT={madeira:'recursos',pedra:'recursos',fibra:'recursos',couro:'recursos',metal:'recursos',osso:'recursos',
 fruta:'comida',carne:'comida',comida:'comida',pocao_vida:'comida',racao:'comida',
 flecha:'armas',flecha_fogo:'armas',flecha_tranq:'armas',flecha_veneno:'armas',
 roupa_palha:'armaduras',armadura_couro:'armaduras',armadura_ferro:'armaduras',escudo_ferro:'armaduras',sela:'armaduras',
 fundacao:'base',parede:'base',porta:'base',fogueira:'base',bau:'base'};
function itemCat(id){return id.startsWith('cristal_')?'cristais':(ITEM_CAT[id]||'recursos')}
function itemDesc(id){return id.startsWith('cristal_')?'Cristal de poder: libera poderes de magia':(ITEM_DESC[id]||'')}
const RECIPES=[
 {id:'machado',nome:'Machado de Pedra',custo:{madeira:2,pedra:2},desc:'Coleta madeira rápido'},
 {id:'picareta',nome:'Picareta de Pedra',custo:{madeira:2,pedra:3},desc:'Coleta pedra e metal'},
 {id:'espada',nome:'Espada de Ferro',custo:{madeira:1,metal:3},desc:'Dano corpo a corpo alto'},
 {id:'arco',nome:'Arco Simples',custo:{madeira:4,fibra:3},desc:'Atirar flechas'},
 {id:'cajado',nome:'Cajado de Cristal',custo:{madeira:2,cristal_raio:1},desc:'Poderes gastam menos mana'},
 {id:'flecha',nome:'Flechas x10',custo:{madeira:2,pedra:1},desc:'Munição do arco',qtd:10},
 {id:'flecha_fogo',nome:'Flechas de Fogo x5',custo:{flecha:5,cristal_fogo:1},desc:'Queima o alvo',qtd:5},
 {id:'flecha_tranq',nome:'Flechas Tranquilizantes x5',custo:{flecha:5,fruta:2},desc:'Derruba bicho pra domar',qtd:5},
 {id:'pocao_vida',nome:'Poção de Vida',custo:{fruta:3,cristal_cura:1},desc:'Usa com U, cura 60'},
 {id:'comida',nome:'Comida Assada',custo:{carne:1},desc:'Usa com U perto de fogueira ou direto'},
 {id:'sela',nome:'Sela',custo:{couro:6,fibra:4},desc:'Necessária pra montar'},
 {id:'fogueira',nome:'Fogueira',custo:{madeira:6,pedra:4},desc:'Colocar com H'},
 {id:'fundacao',nome:'Fundação',custo:{madeira:8},desc:'Base da casa, colocar com H'},
 {id:'parede',nome:'Parede',custo:{madeira:6},desc:'Colocar com H'},
 {id:'porta',nome:'Porta',custo:{madeira:5},desc:'Colocar com H'},
 {id:'bau',nome:'Baú',custo:{madeira:8},desc:'Guardar itens (E perto dele)'},
 {id:'espada_aco',nome:'Espada de Aço',custo:{madeira:1,metal:6,cristal_terra:1},desc:'Dano corpo a corpo muito alto'},
 {id:'besta',nome:'Besta',custo:{madeira:6,metal:3,fibra:4},desc:'Tiro rápido e forte, usa flechas'},
 {id:'flecha_veneno',nome:'Flechas de Veneno x5',custo:{flecha:5,cristal_veneno:1},desc:'Envenena o alvo',qtd:5},
 {id:'racao',nome:'Ração de Doma',custo:{carne:2,fruta:2},desc:'Doma muito mais rápido ao alimentar'},
 {id:'roupa_palha',nome:'Roupa de Palha',custo:{fibra:8},desc:'Primeira roupa: reduz dano em 10% e cobre o corpo'},
 {id:'armadura_couro',nome:'Armadura de Couro',custo:{couro:10,fibra:4},desc:'Reduz dano recebido em 25%'},
 {id:'armadura_ferro',nome:'Armadura de Ferro',custo:{metal:10,couro:4},desc:'Reduz dano recebido em 45%'},
 {id:'escudo_ferro',nome:'Escudo de Ferro',custo:{madeira:4,metal:5},desc:'Reduz mais 15% do dano'}];
const WEAPONS=[
 {id:'machado',nome:'Machado',ic:'🪓',dano:14,alcance:3.2},
 {id:'picareta',nome:'Picareta',ic:'⛏',dano:11,alcance:3.2},
 {id:'espada',nome:'Espada',ic:'⚔',dano:24,alcance:3.4},
 {id:'arco',nome:'Arco',ic:'🏹',dano:20,alcance:60},
 {id:'cajado',nome:'Cajado',ic:'🪄',dano:10,alcance:3.2},
 {id:'espada_aco',nome:'Espada Aço',ic:'🗡',dano:38,alcance:3.6},
 {id:'besta',nome:'Besta',ic:'🎯',dano:34,alcance:70}];
const POWERS={
 fogo:{nome:'Bola de Fogo',tecla:'Z',mana:14,cd:1.2,cor:0xff5522},
 gelo:{nome:'Congelar',tecla:'X',mana:16,cd:4,cor:0x66ccff},
 raio:{nome:'Raio em Cadeia',tecla:'B',mana:20,cd:5,cor:0xffdd33},
 cura:{nome:'Cura',tecla:'V',mana:18,cd:6,cor:0xff88bb},
 escudo:{nome:'Escudo Mágico',tecla:'G',mana:15,cd:10,cor:0x88aaff},
 sombra:{nome:'Roubar Vida',tecla:'Z',mana:12,cd:3,cor:0x8844cc},
 teleporte:{nome:'Teleporte',tecla:'N',mana:18,cd:5,cor:0xaa66ff,cristal:'sombra'},
 invisivel:{nome:'Invisível',tecla:'M',mana:20,cd:14,cor:0xccccff,cristal:'sombra'},
 invocar:{nome:'Invocar Aliado',tecla:'J',mana:30,cd:25,cor:0x66ff99,cristal:'natureza'},
 meteoros:{nome:'Chuva de Meteoros',tecla:'K',mana:38,cd:18,cor:0xff6622,cristal:'fogo'},
 lobisomem:{nome:'Virar Lobisomem',tecla:'L',mana:26,cd:30,cor:0x999999,cristal:'natureza'}};
function temPoder(id){
 const p=POWERS[id];
 return (P.inv['cristal_'+(p.cristal||id)]||0)>0||CLASSES[P.classe].poder===id||id==='escudo';
}

/* ---------- estado ---------- */
let scene,camera,renderer,sun,hemi,water;
let running=false,paused=false,lastT=0,dayT=0.35,day=1,fpsCount=0,fpsT=0;
let camYaw=0,camPitch=0.32,camDist=9,firstPerson=false,dragging=false,dragMoved=0;
const keys={};
let selClass='guerreiro',weaponIdx=0,arrowType='flecha';
const P={pos:null,velY:0,hp:120,maxhp:120,stam:100,fome:100,mana:60,maxmana:60,xp:0,nivel:1,
 nome:'Adão',classe:'guerreiro',inv:{madeira:0,pedra:0,fibra:0,fruta:5,carne:0,couro:0,metal:0},
 armas:{machado:true},shieldT:0,atkT:0,hurtT:0,mounted:null,group:null,legs:[],arms:[],invisT:0,loboT:0,
 combo:0,comboT:0,atkAnimT:0,atkDur:0.32,atkKind:'',drawT:0,pendingShot:null,eatT:0,castT:0,ultT:0,
 landT:0,fallV:0,jumpPrep:0,airT:0,crouch:false,swim:false,climb:false,rollT:0,rollDir:null,
 dashT:0,dashDir:null,ghostT:0,bendT:0,dead:false,deathT:0,idleT:0,animT:0,prevY:0,blockT:0,
 vestimenta:null}; // null = sem roupa (nasce assim, estilo Ark); 'palha'|'couro'|'ferro'
let creatures=[],nodes=[],projectiles=[],particles=[],structures=[],npcs=[],colliders=[];
let boss=null,saveTimer=0,rain=null,rainT=70,raining=false,grassTufts=[],grassData=[],grassMesh=null;
let birds=[],foamMesh=null,cloudMat=null,terrenoMat=null,wetF=0,pegadas=null,pegadaIdx=0,passoAcc=0;
let skyDome=null,sunBall=null,moonBall=null,stars=null,clouds=[];
let reflexoOn=true,borraoOn=true,aoMesh=null,raiosSol=null,raiosMat=null;
let folhasCaindo=null,vagaLumes=null,reflexoRT=null,reflexoCam=null,reflexoUni=null;
let pmrem=null,envRT=null,ultimoEnvT=-9,velocidadeAtual=0,borraoF=0;
const leafMats=[],_sunDir=new THREE.Vector3(0,1,0.41);
let quality='media',dynRatio=1,fpsLimit=0,showFps=true,debugOn=false,frameNo=0,lastRender=0;
let invFilter='todos',invSearch='';
let censura=false; // padrao desligada (como o Adao pediu); ligar cobre com folha/pano
let hitstopT=0,shakeT=0,shakeAmp=0,nightF=0,blocking=false;
const ghosts=[];
function sacudir(amp,dur){shakeAmp=Math.max(shakeAmp,amp);shakeT=Math.max(shakeT,dur)}
/* sons sintetizados curtinhos (sem arquivo de audio) */
let _ac=null;
function tom(f0,f1,dur,tipo='sine',vol=0.12,atraso=0){
 try{
  _ac=_ac||new (window.AudioContext||window.webkitAudioContext)();
  if(_ac.state==='suspended')_ac.resume();
  const t=_ac.currentTime+atraso,o=_ac.createOscillator(),g=_ac.createGain();
  o.type=tipo;o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(_ac.destination);o.start(t);o.stop(t+dur+0.02);
 }catch(e){}
}
function sfx(nome){
 if(nome==='comer'){for(let i=0;i<3;i++)tom(300-i*40,180,0.09,'square',0.05,i*0.16)}
 else if(nome==='rugido'){tom(85,38,1.1,'sawtooth',0.22);tom(128,55,1.0,'square',0.10)}
 else if(nome==='boss'){tom(65,32,1.5,'sawtooth',0.26);tom(196,98,1.2,'triangle',0.14,0.1)}
 else if(nome==='hit')tom(220,90,0.08,'square',0.07);
 else if(nome==='arco')tom(700,240,0.14,'triangle',0.08);
 else if(nome==='magia')tom(520,1180,0.32,'sine',0.10);
 else if(nome==='goblin'){for(let i=0;i<3;i++)tom(900-i*160,700-i*160,0.09,'square',0.06,i*0.11)}
 else if(nome==='pulo')tom(320,520,0.12,'sine',0.05);
 else if(nome==='escudo')tom(180,120,0.16,'square',0.12);
}
const particlePool=[];
const QUAL={baixa:{pr:1,fogNear:55,fogFar:230,view:88,grass:38,part:90,rain:260,grassN:0},
 media:{pr:1.5,fogNear:80,fogFar:340,view:122,grass:58,part:170,rain:500,grassN:300},
 alta:{pr:2,fogNear:105,fogFar:430,view:185,grass:78,part:260,rain:500,grassN:460}};
const WORLD_R=235;
function groundY(x,z){
 // Heightmap continuo: praia baixa, vales, morros, montanhas e picos de verdade.
 const d=Math.hypot(x,z);
 let h=3.4
  +2.3*Math.sin(x*0.016+1.3)*Math.cos(z*0.014-0.6)
  +1.5*Math.sin(x*0.038-2.0)*Math.sin(z*0.034+1.1)
  +0.7*Math.sin(x*0.09+z*0.05)*Math.cos(z*0.08-x*0.03);
 const morro=(cx,cz,alt,raio)=>{h+=alt*Math.exp(-((x-cx)**2+(z-cz)**2)/raio)};
 morro(-60,40,8,1900);morro(70,75,7,1500);morro(-155,85,11,2300);
 morro(125,25,9,2000);morro(-15,-55,6.5,1700);morro(-45,-150,10,2100);
 morro(60,-160,8,1900);morro(-180,-10,9,1800);
 // picos grandes
 morro(-120,-110,23,3400);          // montanha do castelo
 morro(-172,-42,29,1900);           // pico nevado
 morro(150,-120,34,2800);           // vulcao
 h-=8*Math.exp(-((x-150)**2+(z+120)**2)/240);   // cratera do vulcao
 h-=9*Math.exp(-((x-40)**2+(z-30)**2)/1150);    // lago em depressao
 h-=3.2*Math.exp(-((x+8)**2)/650)*Math.exp(-((z-20)**2)/9000); // vale do rio (norte-sul)
 h-=2.6*Math.exp(-((z-105)**2)/700)*Math.exp(-((x+40)**2)/8000); // vale leste-oeste
 // plato do castelo: topo achatado pra ruina e o boss ficarem bem
 const dc=Math.hypot(x+120,z+110);
 if(dc<34){const k=clamp((34-dc)/16,0,1);h=h*(1-k*0.85)+21.5*(k*0.85)}
 // praia do spawn: baixa e suave
 const ds=Math.hypot(x,z-175);
 if(ds<42){const k=clamp((42-ds)/24,0,1);h=h*(1-k)+1.7*k}
 const edge=clamp((WORLD_R+18-d)/62,0,1);
 return -5.5+(h+5.5)*Math.pow(edge,1.35);
}
function inclinacao(x,z){ // subida por metro na direcao mais ingreme (aprox)
 const e=1.6;
 return Math.hypot(groundY(x+e,z)-groundY(x-e,z),groundY(x,z+e)-groundY(x,z-e))/(2*e);
}
function podeAndar(x0,z0,x1,z1,maxSubida){
 // encosta muito ingreme nao sobe andando: bloqueia (jogador desliza pela lateral)
 return groundY(x1,z1)-groundY(x0,z0)<=maxSubida;
}
const _matCache={},_basicCache={},_geoCache={};
function mat(c){return _matCache[c]||(_matCache[c]=new THREE.MeshStandardMaterial({color:c,roughness:0.88,metalness:0.0,flatShading:true}))}
function matPBR(c,rough,metal){const k=c+'|'+rough+'|'+metal;return _matCache[k]||(_matCache[k]=new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,flatShading:true}))}
function basicMat(c){return _basicCache[c]||(_basicCache[c]=new THREE.MeshBasicMaterial({color:c}))}
function geoBox(w,h,d){const k='b'+w+','+h+','+d;return _geoCache[k]||(_geoCache[k]=new THREE.BoxGeometry(w,h,d))}
function geoCone(r,h){const k='c'+r+','+h;return _geoCache[k]||(_geoCache[k]=new THREE.ConeGeometry(r,h,7))}
function geoSph(r){const k='s'+r;return _geoCache[k]||(_geoCache[k]=new THREE.SphereGeometry(r,10,8))}
function box(w,h,d,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoBox(w,h,d),mat(c));m.position.set(x,y,z);return m}
function cone(r,h,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoCone(r,h),mat(c));m.position.set(x,y,z);return m}
function sph(r,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoSph(r),mat(c));m.position.set(x,y,z);return m}
function geoCyl(rt,rb,h,seg=9){const k='y'+rt+','+rb+','+h+','+seg;
 return _geoCache[k]||(_geoCache[k]=new THREE.CylinderGeometry(rt,rb,h,seg))}
function cyl(rt,rb,h,c,x=0,y=0,z=0,material){const m=new THREE.Mesh(geoCyl(rt,rb,h),material||mat(c));
 m.position.set(x,y,z);return m}
// elipsoide: esfera deformada = corpo/barriga/cabeca modelados, nada de caixa
function elip(rx,ry,rz,c,x=0,y=0,z=0,material){
 const m=new THREE.Mesh(geoSph(1),material||mat(c));
 m.scale.set(rx,ry,rz);m.position.set(x,y,z);return m}
// membro afunilando com articulacao: cilindro + esfera na junta
function elipLow(rx,ry,rz,c,x=0,y=0,z=0,material){
 const m=new THREE.Mesh(_geoCache.lowSph||(_geoCache.lowSph=new THREE.SphereGeometry(1,6,5)),
  material||mat(c));
 m.scale.set(rx,ry,rz);m.position.set(x,y,z);return m}
function membro(r1,r2,comp,c,material){
 const g=new THREE.Group();
 g.add(cyl(r2,r1,comp,c,0,-comp/2,0,material));
 g.add(elip(r1,r1*0.9,r1,c,0,0,0,material));
 return g}
/* Texturas: primeiro uma procedural gerada por codigo (canvas), pra nunca ficar
   cor chapada. Se o Adao colocar um arquivo em game/assets/texturas/<nome>.png,
   o arquivo dele tem prioridade e substitui a procedural. No .exe o preload le
   o arquivo; no navegador tenta carregar pela URL. */
const _texMats={},_texCache={},_procCanvas={},_texUniforms={},_texImgs={};
function _rng(seed){let a=seed>>>0;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
function _pintar(nome){
 if(_procCanvas[nome])return _procCanvas[nome];
 if(typeof document==='undefined')return null;
 const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;
 const x=cv.getContext('2d'),R=_rng(nome.split('').reduce((a,c)=>a*31+c.charCodeAt(0),7));
 const manchas=(n,rMin,rMax,cores,aMin=0.12,aMax=0.4)=>{
  for(let i=0;i<n;i++){x.globalAlpha=aMin+R()*(aMax-aMin);
   x.fillStyle=cores[(R()*cores.length)|0];
   const px=R()*S,py=R()*S,r=rMin+R()*(rMax-rMin);
   for(const ox of[-S,0,S])for(const oy of[-S,0,S]){
    x.beginPath();x.ellipse(px+ox,py+oy,r,r*(0.5+R()*0.8),R()*3.2,0,6.3);x.fill()}}
  x.globalAlpha=1};
 const riscos=(n,cores,vertical)=>{
  for(let i=0;i<n;i++){x.globalAlpha=0.15+R()*0.4;
   x.strokeStyle=cores[(R()*cores.length)|0];x.lineWidth=0.6+R()*2.2;
   const px=R()*S,py=R()*S,len=14+R()*70,ang=vertical?(R()-0.5)*0.35:R()*6.3;
   x.beginPath();x.moveTo(px,py);
   x.lineTo(px+Math.sin(ang)*len,py+Math.cos(ang)*len);x.stroke()}
  x.globalAlpha=1};
 if(nome==='grama'){ // clara e tingivel: quem manda na cor e o terreno
  x.fillStyle='#dfe8d2';x.fillRect(0,0,S,S);
  manchas(240,6,26,['#c4d8ae','#eef4e2','#b3cc96','#d8e6c2']);
  riscos(1700,['#bcd2a2','#eef4e2','#a9c48c','#d8e6c2'],true);
 }else if(nome==='terra'){
  x.fillStyle='#cbb49a';x.fillRect(0,0,S,S);
  manchas(200,5,22,['#b3946f','#dec7a8','#a37f58','#e8d6ba']);
  manchas(500,1,4,['#8a6b4a','#f0e2ca','#6f5439'],0.25,0.6);
 }else if(nome==='areia'){
  x.fillStyle='#f2e6c8';x.fillRect(0,0,S,S);
  manchas(160,8,30,['#e8d8ae','#faf2dc','#dfc998']);
  manchas(900,0.6,2.2,['#d9c28e','#fff8e6','#cbb27e'],0.2,0.5);
 }else if(nome==='pedra'||nome==='metal'){
  x.fillStyle=nome==='metal'?'#d8c8a8':'#cfcfcf';x.fillRect(0,0,S,S);
  manchas(170,8,34,nome==='metal'?['#b89a68','#e8dcbc','#9a7f52','#f4ecd2']:
   ['#a8a8a8','#e6e6e6','#909090','#bcbcbc']);
  riscos(90,['#6f6f6f','#555555','#e8e8e8'],false); // rachaduras
  if(nome==='metal')manchas(130,2,7,['#fff2c8','#c9a24f','#8a6a30'],0.35,0.8); // veios
 }else if(nome==='madeira'){ // casca: listras verticais
  x.fillStyle='#c8a87e';x.fillRect(0,0,S,S);
  for(let i=0;i<46;i++){x.globalAlpha=0.25+R()*0.45;
   x.fillStyle=['#8a6844','#e0c298','#75552f','#d2b184'][(R()*4)|0];
   const px=R()*S;x.fillRect(px,0,2+R()*7,S)}
  x.globalAlpha=1;riscos(220,['#6b4c2a','#e8d0a4'],true);
  manchas(26,3,9,['#7a5836','#a37f52'],0.3,0.6); // nos da madeira
 }else if(nome==='folha'){
  x.fillStyle='#cfe4c2';x.fillRect(0,0,S,S);
  manchas(420,4,15,['#a8cc92','#e6f2da','#8fbc76','#bcdca6'],0.2,0.55);
  for(let i=0;i<900;i++){x.globalAlpha=0.25+R()*0.5;
   x.fillStyle=['#7fae62','#f0f7e4','#97c47c'][(R()*3)|0];
   const px=R()*S,py=R()*S;
   x.beginPath();x.ellipse(px,py,2+R()*4,1+R()*2,R()*3.2,0,6.3);x.fill()}
  x.globalAlpha=1;
 }else if(nome==='castelo'){ // blocos de pedra medieval com junta escura
  x.fillStyle='#5f5a52';x.fillRect(0,0,S,S);
  const bh=42,bw=86;
  for(let row=0;row*bh<S+bh;row++)for(let col=-1;col*bw<S+bw;col++){
   const px=col*bw+(row%2?bw/2:0),py=row*bh,tom=185+((R()*45)|0);
   x.fillStyle=`rgb(${tom},${tom-6},${tom-18})`;
   x.fillRect(px+3,py+3,bw-6,bh-6);
   x.fillStyle='rgba(255,255,255,0.18)';x.fillRect(px+3,py+3,bw-6,5);
   x.fillStyle='rgba(0,0,0,0.22)';x.fillRect(px+3,py+bh-9,bw-6,6);
  }
  manchas(160,3,16,['#8a8478','#e8e2d4','#6e685c'],0.1,0.32);
  riscos(40,['#4a463f','#7d776b'],false);
 }else if(nome==='escamas'){ // escamas/couro tingivel pela cor da especie
  x.fillStyle='#e2e2e2';x.fillRect(0,0,S,S);
  const r=17;
  for(let row=0;row*r*0.62<S+r;row++)for(let col=-1;col*r*1.15<S+r;col++){
   const px=col*r*1.15+(row%2?r*0.57:0),py=row*r*0.62,tom=196+((R()*52)|0);
   x.fillStyle=`rgb(${tom},${tom},${tom})`;
   x.beginPath();x.arc(px,py,r,0.15*Math.PI,0.85*Math.PI);x.closePath();x.fill();
   x.strokeStyle='rgba(60,60,60,0.45)';x.lineWidth=2;x.stroke();
   x.fillStyle='rgba(255,255,255,0.28)';
   x.beginPath();x.arc(px-r*0.25,py+r*0.18,r*0.4,0.2*Math.PI,0.8*Math.PI);x.fill();
  }
  manchas(90,4,18,['#b8b8b8','#f4f4f4'],0.08,0.25);
 }else if(nome==='agua'){
  x.fillStyle='#e8f4fa';x.fillRect(0,0,S,S);
  manchas(120,10,40,['#cfeaf6','#ffffff','#b8def0'],0.15,0.4);
  riscos(240,['#ffffff','#a8d4ea'],false);
 }else if(nome==='cristal'){
  x.fillStyle='#f0f0f0';x.fillRect(0,0,S,S);
  for(let i=0;i<60;i++){x.globalAlpha=0.14+R()*0.3;
   x.fillStyle=['#c8c8c8','#ffffff','#a8a8a8'][(R()*3)|0];
   const px=R()*S,py=R()*S;
   x.beginPath();x.moveTo(px,py);x.lineTo(px+20+R()*60,py+8+R()*30);
   x.lineTo(px+6+R()*30,py+34+R()*60);x.closePath();x.fill()}
  x.globalAlpha=1;
 }else{ // couro e qualquer outra: manchado suave tingivel
  x.fillStyle='#e4d8c8';x.fillRect(0,0,S,S);
  manchas(220,5,24,['#cbb79c','#f2e8d8','#b39a78']);
  riscos(300,['#a88a64','#e8dcc4'],false);
 }
 return _procCanvas[nome]=cv;
}
function _novaTex(img,repeat){
 const tex=new THREE.Texture(img);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.repeat.set(repeat,repeat);
 tex.encoding=THREE.sRGBEncoding;
 tex.generateMipmaps=true;
 tex.minFilter=THREE.LinearMipmapLinearFilter; // mipmap certo: nada de textura preta
 tex.magFilter=THREE.LinearFilter;
 tex.anisotropy=4;
 tex.needsUpdate=true;
 return tex;
}
function _novaTexUniform(img){ // sampler proprio do shader: decode sRGB manual (vale no Three novo e no r149 do exe)
 const tex=_novaTex(img,1);
 if(THREE.NoColorSpace!==undefined)tex.colorSpace=THREE.NoColorSpace;
 if(THREE.LinearEncoding!==undefined)tex.encoding=THREE.LinearEncoding;
 return tex;
}
const _COM_NORMAL={grama:1,terra:1,areia:1,pedra:1,madeira:1,folha:1,castelo:1,escamas:1,cristal:1,metal:1,agua:1,couro:1,tabua:1};
const _RUGOSO={grama:0.96,terra:0.98,areia:0.94,pedra:0.92,madeira:0.9,folha:0.95,castelo:0.9,
 escamas:0.62,cristal:0.18,metal:0.42,agua:0.12,couro:0.78,tabua:0.85};
function _normalCanvas(img){ // normal map gerado da altura (luminancia) da textura
 try{
  const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;
  const x=cv.getContext('2d');x.drawImage(img,0,0,S,S);
  const src=x.getImageData(0,0,S,S).data,out=x.createImageData(S,S);
  const alt=(i,j)=>{i=(i+S)%S;j=(j+S)%S;const k=(j*S+i)*4;
   return (src[k]*0.3+src[k+1]*0.59+src[k+2]*0.11)/255};
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){
   const dx=(alt(i-1,j)-alt(i+1,j))*2.4,dy=(alt(i,j-1)-alt(i,j+1))*2.4;
   const inv=1/Math.hypot(dx,dy,1),k=(j*S+i)*4;
   out.data[k]=(dx*inv*0.5+0.5)*255;out.data[k+1]=(dy*inv*0.5+0.5)*255;
   out.data[k+2]=(inv*0.5+0.5)*255;out.data[k+3]=255}
  x.putImageData(out,0,0);return cv;
 }catch(e){return null}
}
function texMat(nome,cor,repeat=1,manterCor=false){
 const m=new THREE.MeshStandardMaterial({color:cor,flatShading:true,
  roughness:_RUGOSO[nome]!==undefined?_RUGOSO[nome]:0.88,
  metalness:nome==='metal'?0.55:(nome==='cristal'?0.15:0.0)});
 const proc=_pintar(nome);
 if(proc){m.map=_novaTex(proc,repeat); // procedural ja entra (tingida pela cor)
  if(_COM_NORMAL[nome]){const nc=_normalCanvas(proc);
   if(nc){m.normalMap=_novaTex(nc,repeat);m.normalMap.encoding=THREE.LinearEncoding;
    m.normalScale=new THREE.Vector2(0.75,0.75)}}}
 (_texMats[nome]=_texMats[nome]||[]).push({m,repeat,manterCor,nome});
 carregarTextura(nome); // arquivo do Adao, se existir, substitui a procedural
 if(nome==='folha'){m.emissive=new THREE.Color(0x2e7d32);m.emissiveIntensity=0.08;leafMats.push(m)}
 return m;
}
function aplicarTextura(nome,img,extra){
 _texImgs[nome]=img;
 for(const reg of _texMats[nome]||[]){
  reg.m.map=reg.semSRGB?_novaTexUniform(img):_novaTex(img,reg.repeat);
  if(_COM_NORMAL[nome]&&reg.m.normalMap!==undefined&&!reg.semSRGB){
   if(extra&&extra.normal){ // normal de verdade do pack do Adao (v0.12)
    reg.m.normalMap=_novaTex(extra.normal,reg.repeat);reg.m.normalMap.encoding=THREE.LinearEncoding;
    reg.m.normalScale=new THREE.Vector2(0.9,0.9);
   }else{
    const nc=_normalCanvas(img);
    if(nc){reg.m.normalMap=_novaTex(nc,reg.repeat);reg.m.normalMap.encoding=THREE.LinearEncoding}}
  }
  if(extra&&extra.rough&&!reg.semSRGB){ // rugosidade de verdade do pack do Adao
   reg.m.roughnessMap=_novaTex(extra.rough,reg.repeat);
   reg.m.roughnessMap.encoding=THREE.LinearEncoding;reg.m.roughness=1;
  }
  if(!reg.manterCor)reg.m.color.setHex(0xffffff);
  reg.m.needsUpdate=true;
 }
 for(const u of _texUniforms[nome]||[])u.value=_novaTexUniform(img); // ex.: areia/terra no shader do terreno
}
function carregarTextura(nome){
 if(_texCache[nome])return;_texCache[nome]=true;
 const tentarUrl=(url,extra)=>{
  if(typeof Image==='undefined')return;
  const img=new Image();
  img.onload=()=>aplicarTextura(nome,img,extra);
  img.onerror=()=>{}; // sem arquivo: fica a procedural, sem erro na tela
  img.src=url;
 };
 // prioridade: arquivo em assets/texturas/ > pack do Adao embutido (v0.12) > CC0 (v0.8) > procedural
 const packAdao=window.ARKON_TEX_ADAO&&window.ARKON_TEX_ADAO[nome];
 const embutida=window.ARKON_TEX_CC0&&window.ARKON_TEX_CC0[nome];
 const carregarPackAdao=()=>{
  if(typeof Image==='undefined')return;
  const imgs={},urls={cor:packAdao.cor,normal:packAdao.normal,rough:packAdao.rough};
  let faltam=Object.keys(urls).length;
  for(const k in urls){const im=new Image();
   im.onload=()=>{imgs[k]=im;if(--faltam===0)aplicarTextura(nome,imgs.cor,imgs)};
   im.onerror=()=>{if(--faltam===0&&imgs.cor)aplicarTextura(nome,imgs.cor,imgs)};
   im.src=urls[k]}
 };
 try{
  if(window.arkonAssets&&window.arkonAssets.textura){
   const dataUrl=window.arkonAssets.textura(nome);
   if(dataUrl){tentarUrl(dataUrl);return}
   if(packAdao)carregarPackAdao();else if(embutida)tentarUrl(embutida);
   return;
  }
 }catch(e){}
 if(packAdao)carregarPackAdao();else if(embutida)tentarUrl(embutida);
 tentarUrl('assets/texturas/'+nome+'.png'); // arquivo na pasta, se existir, substitui ao carregar
}
function setInstance(mesh,i,x,y,z,ry,sx,sy,sz,rx=0,rz=0){
 const d=setInstance._d||(setInstance._d=new THREE.Object3D());
 d.position.set(x,y,z);d.rotation.set(rx,ry||0,rz);d.scale.set(sx,sy,sz);
 d.updateMatrix();mesh.setMatrixAt(i,d.matrix);
}
function refreshNodeInstance(n,f){
 if(!n.inst)return;
 const cos=Math.cos(n.inst.ry),sin=Math.sin(n.inst.ry);
 for(const part of n.inst.parts){
  const dx=(part.dx||0)*f,dz=(part.dz||0)*f;
  setInstance(part.mesh,part.idx!==undefined?part.idx:n.inst.index,
   n.pos.x+dx*cos+dz*sin,n.pos.y+part.dy*f,n.pos.z-dx*sin+dz*cos,
   n.inst.ry+(part.dry||0),part.sx*f,part.sy*f,part.sz*f,part.rx||0,part.rz||0);
  part.mesh.instanceMatrix.needsUpdate=true;
 }
 if(aoMesh&&n.aoIdx!==undefined){ // sombra de contato encolhe junto ao colher
  const r=n.aoR*Math.max(f,0.001);
  setInstance(aoMesh,n.aoIdx,n.pos.x,groundY(n.pos.x,n.pos.z)+0.07,n.pos.z,0,r,r*0.85,1,-Math.PI/2);
  aoMesh.instanceMatrix.needsUpdate=true;
 }
}


/* ---------- v0.11: tecnicas da lista do Adao ---------- */
function _texGradienteRadial(){ // mancha suave pra oclusao de ambiente (AO)
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);
 g.addColorStop(0,'rgba(0,0,0,0.85)');g.addColorStop(0.55,'rgba(0,0,0,0.45)');
 g.addColorStop(1,'rgba(0,0,0,0)');
 x.fillStyle=g;x.fillRect(0,0,128,128);
 const t=new THREE.CanvasTexture(cv);return t;
}
function _texPontoSuave(){ // ponto macio pra folhas/vaga-lumes
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.5,'rgba(255,255,255,0.55)');
 g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(cv);
}
function construirAO(){ // item 4: sombra de contato sob arvores/pedras/arbustos/castelo
 const alvos=nodes.filter(n=>['arvore','pedra','metal','arbusto'].includes(n.tipo));
 const extras=[[-120,-110,30],[95,-45,13],[150,-120,20]]; // castelo, cristal alien, vulcao
 aoMesh=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20),
  new THREE.MeshBasicMaterial({map:_texGradienteRadial(),transparent:true,opacity:0.62,
   depthWrite:false}),alvos.length+extras.length);
 aoMesh.frustumCulled=false;aoMesh.renderOrder=1;scene.add(aoMesh);
 alvos.forEach((n,i)=>{
  n.aoIdx=i;
  const r=n.tipo==='arvore'?3.1*n.ls:(n.tipo==='arbusto'?1.5*n.ls:1.9*n.ls);
  n.aoR=r;
  setInstance(aoMesh,i,n.pos.x,groundY(n.pos.x,n.pos.z)+0.07,n.pos.z,0,r,r*0.85,1,-Math.PI/2);
 });
 extras.forEach((e,j)=>{
  const i=alvos.length+j;
  setInstance(aoMesh,i,e[0],groundY(e[0],e[1])+0.09,e[1],0,e[2],e[2]*0.85,1,-Math.PI/2);
 });
 aoMesh.instanceMatrix.needsUpdate=true;
}
function aoEstrutura(x,z,r){ // AO de construcao do jogador (disco proprio, barato)
 const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),
  new THREE.MeshBasicMaterial({map:_texGradienteRadial(),transparent:true,opacity:0.55,
   depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.set(x,groundY(x,z)+0.07,z);m.renderOrder=1;
 scene.add(m);return m;
}
function criarRaiosSol(){ // item 10: luz volumetrica fake (planos aditivos na floresta)
 const cv=document.createElement('canvas');cv.width=64;cv.height=256;
 const x=cv.getContext('2d');
 const gh=x.createLinearGradient(0,0,64,0);
 gh.addColorStop(0,'rgba(255,240,200,0)');gh.addColorStop(0.5,'rgba(255,240,200,0.85)');
 gh.addColorStop(1,'rgba(255,240,200,0)');
 x.fillStyle=gh;x.fillRect(0,0,64,256);
 const gv=x.createLinearGradient(0,0,0,256);
 gv.addColorStop(0,'rgba(0,0,0,0)');gv.addColorStop(1,'rgba(0,0,0,1)');
 x.globalCompositeOperation='destination-out';x.fillStyle=gv;x.fillRect(0,0,64,256);
 const geo=new THREE.PlaneGeometry(1,1);geo.translate(0,-0.5,0); // topo na origem
 raiosMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,
  opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 raiosSol=new THREE.InstancedMesh(geo,raiosMat,42);
 raiosSol.frustumCulled=false;raiosSol.renderOrder=3;raiosSol.visible=false;
 scene.add(raiosSol);
}
const _hash2=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function atualizarRaiosSol(alt,porF){
 if(!raiosSol)return;
 const forca=(quality==='baixa'||raining)?0:
  clamp(1-Math.abs(alt-0.22)/0.3,0,1)*(0.35+porF*0.65);
 raiosMat.opacity=forca*0.34;
 raiosSol.visible=forca>0.03;
 if(!raiosSol.visible)return;
 const d=new THREE.Object3D(),dir=_sunDir.clone().negate();
 const qBase=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);
 const passo=15,cx=Math.round(P.pos.x/passo),cz=Math.round(P.pos.z/passo);
 let n=0;
 for(let i=-3;i<=3&&n<42;i++)for(let j=-3;j<=3&&n<42;j++){
  const gx=cx+i,gz=cz+j;
  if(_hash2(gx,gz)<0.42)continue;
  const x=gx*passo+(_hash2(gx*3,gz)-0.5)*9,z=gz*passo+(_hash2(gx,gz*3)-0.5)*9;
  const y=groundY(x,z);
  if(y<1.6||y>15.5)continue; // so na mata baixa/media
  d.position.set(x,y+12.5,z);
  d.quaternion.copy(qBase);
  d.rotateY(_hash2(gx*7,gz*7)*Math.PI);
  d.scale.set(1.3+_hash2(gx,gz*9)*1.7,17,1);
  d.updateMatrix();raiosSol.setMatrixAt(n++,d.matrix);
 }
 raiosSol.count=n;raiosSol.instanceMatrix.needsUpdate=true;
}
function criarParticulasAmbiente(){ // item 9: folhas caindo + vaga-lumes
 const mk=(n,size,cor,aditivo)=>{
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const mat=new THREE.PointsMaterial({size,map:_texPontoSuave(),transparent:true,
   opacity:0.85,depthWrite:false,color:cor,
   blending:aditivo?THREE.AdditiveBlending:THREE.NormalBlending});
  const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;scene.add(pts);
  pts.userData.base=[];
  for(let i=0;i<n;i++)pts.userData.base.push(
   {x:rand(-38,38),y:rand(0,16),z:rand(-38,38),f:rand(0,6.3),v:rand(0.5,1.3)});
  return pts;
 };
 folhasCaindo=mk(200,0.3,0x9ccc65,false);
 folhasCaindo.material.vertexColors=true;
 {const cores=new Float32Array(200*3),c=new THREE.Color();
  for(let i=0;i<200;i++){c.setHSL(0.22+Math.random()*0.14,0.65,0.4+Math.random()*0.25);
   cores.set([c.r,c.g,c.b],i*3)}
  folhasCaindo.geometry.setAttribute('color',new THREE.BufferAttribute(cores,3));}
 vagaLumes=mk(130,0.55,0xd8ff7a,true);
 vagaLumes.material.opacity=0;
}
function atualizarParticulasAmbiente(dt,alt){
 const t=performance.now()/1000;
 if(folhasCaindo){
  folhasCaindo.visible=quality!=='baixa'&&alt>-0.05&&!raining&&
   groundY(P.pos.x,P.pos.z)>1.8; // so na mata, nao na praia
  folhasCaindo.material.opacity=0.7;
  if(folhasCaindo.visible){
   const pos=folhasCaindo.geometry.attributes.position;
   folhasCaindo.userData.base.forEach((b,i)=>{
    b.y-=dt*b.v*0.85;if(b.y<0)b.y=rand(11,17);
    const x=P.pos.x+b.x+Math.sin(t*0.9+b.f)*1.6,z=P.pos.z+b.z+Math.cos(t*0.7+b.f)*1.6;
    pos.setXYZ(i,x,groundY(x,z)+0.4+b.y,z);
   });
   pos.needsUpdate=true;
  }
 }
 if(vagaLumes){
  const noite=clamp(-alt*2.2,0,1);
  vagaLumes.visible=quality!=='baixa'&&noite>0.05;
  if(vagaLumes.visible){
   vagaLumes.material.opacity=noite*(0.55+0.45*Math.sin(t*2.6));
   const pos=vagaLumes.geometry.attributes.position;
   vagaLumes.userData.base.forEach((b,i)=>{
    const x=P.pos.x+b.x+Math.sin(t*0.35+b.f)*4,z=P.pos.z+b.z+Math.cos(t*0.3+b.f*1.7)*4;
    pos.setXYZ(i,x,groundY(x,z)+1+((b.y%3)+Math.sin(t*1.4+b.f)*0.5),z);
   });
   pos.needsUpdate=true;
  }
 }
}
function gerarAmbienteCeu(top,bot,sunCor,forca){ // item 5: ceu HDRI procedural (PMREM)
 if(quality==='baixa'){scene.environment=null;return}
 try{
  if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);
  const cena=new THREE.Scene();
  const dome=new THREE.Mesh(new THREE.SphereGeometry(50,16,12),new THREE.ShaderMaterial({
   side:THREE.BackSide,depthWrite:false,
   uniforms:{top:{value:top.clone()},bot:{value:bot.clone()},
    sunDir:{value:_sunDir.clone()},sunCor:{value:sunCor.clone()},
    sunForca:{value:forca}},
   vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCor;'+
    'uniform float sunForca;varying vec3 vP;'+
    'void main(){vec3 d=normalize(vP);float h=clamp(d.y*1.6+0.28,0.0,1.0);'+
    'vec3 cor=mix(bot,top,pow(h,0.8));'+
    'if(d.y<0.0)cor=mix(cor,vec3(0.16,0.24,0.13),clamp(-d.y*2.4,0.0,0.85));'+ // chao verde embaixo
    'float s=max(dot(d,normalize(sunDir)),0.0);'+
    'cor+=sunCor*(pow(s,180.0)*2.4+pow(s,10.0)*0.35)*sunForca;'+
    'gl_FragColor=vec4(cor,1.0);}'}));
  cena.add(dome);
  const rt=pmrem.fromScene(cena,0.05);
  if(envRT)envRT.dispose();
  envRT=rt;scene.environment=rt.texture;
 }catch(e){/* sem PMREM: segue com luz direta */}
}
function prepararReflexoAgua(aguaMat){ // item 7: reflexo planar no lago/mar
 reflexoUni={uReflexo:{value:null},uTexMatrix:{value:new THREE.Matrix4()},
  uReflexoForca:{value:0}};
 aguaMat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,reflexoUni);
  sh.vertexShader='uniform mat4 uTexMatrix;varying vec4 vReflUv;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvReflUv=uTexMatrix*vec4(position,1.0);');
  sh.fragmentShader='uniform sampler2D uReflexo;uniform float uReflexoForca;varying vec4 vReflUv;\n'
   +sh.fragmentShader.replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
    if(uReflexoForca>0.001&&vReflUv.w>0.0){
     vec2 ruv=vReflUv.xy/vReflUv.w+normal.xy*0.055; // ondinha distorce o espelho
     vec3 refl=texture2D(uReflexo,clamp(ruv,0.001,0.999)).rgb;
     float fres=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.0),2.0)*0.75+0.25;
     totalEmissiveRadiance+=refl*uReflexoForca*fres;
    }`);
 };
}
function renderReflexo(){ // renderiza a cena espelhada no plano da agua
 if(!water||!reflexoUni)return;
 const ligado=reflexoOn&&quality!=='baixa'&&camera.position.y>water.position.y+0.35;
 if(!ligado){reflexoUni.uReflexoForca.value=0;return}
 const tam=quality==='alta'?1024:512;
 if(!reflexoRT||reflexoRT.width!==tam){
  if(reflexoRT)reflexoRT.dispose();
  reflexoRT=new THREE.WebGLRenderTarget(tam,tam);
 }
 if(!reflexoCam)reflexoCam=new THREE.PerspectiveCamera();
 const wy=water.position.y;
 reflexoCam.fov=camera.fov;reflexoCam.aspect=camera.aspect;
 reflexoCam.near=camera.near;reflexoCam.far=camera.far;
 reflexoCam.position.set(camera.position.x,2*wy-camera.position.y,camera.position.z);
 const dir=new THREE.Vector3();camera.getWorldDirection(dir);
 const alvo=camera.position.clone().addScaledVector(dir,30);
 alvo.y=2*wy-alvo.y;
 reflexoCam.up.set(0,-1,0);
 reflexoCam.lookAt(alvo);
 reflexoCam.updateProjectionMatrix();reflexoCam.updateMatrixWorld();
 water.updateMatrixWorld();
 reflexoUni.uTexMatrix.value.set(
  0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1)
  .multiply(reflexoCam.projectionMatrix)
  .multiply(reflexoCam.matrixWorldInverse)
  .multiply(water.matrixWorld);
 reflexoUni.uReflexo.value=reflexoRT.texture;
 reflexoUni.uReflexoForca.value=quality==='alta'?0.55:0.4;
 const renderizar=quality==='alta'||frameNo%2===0; // media: metade das vezes
 if(!renderizar)return;
 const visAgua=water.visible,visRaios=raiosSol?raiosSol.visible:false;
 water.visible=false;if(raiosSol)raiosSol.visible=false;
 const clipAntigo=renderer.clippingPlanes;
 renderer.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,1,0),-(wy-0.04))];
 renderer.setRenderTarget(reflexoRT);
 renderer.render(scene,reflexoCam);
 renderer.setRenderTarget(null);
 renderer.clippingPlanes=clipAntigo;
 water.visible=visAgua;if(raiosSol)raiosSol.visible=visRaios;
 renderer.info.reset(); // draw calls do F3 = render principal
}

/* ---------- mundo ---------- */
function buildWorld(){
 scene=new THREE.Scene();
 scene.fog=new THREE.Fog(0xa8c8e0,90,340);
 camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.1,900);
 renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
 renderer.setSize(innerWidth,innerHeight);
 applyQuality($('quality').value);
 hemi=new THREE.HemisphereLight(0xd8f0ff,0x4a6a3a,1.0);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xfff2cc,1.35);scene.add(sun);scene.add(sun.target);
 sun.castShadow=false; // liga so na qualidade alta (applyQuality)
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:10,far:460});
 sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.6;sun.shadow.radius=4;
 // ceu com gradiente (shader leve, 1 objeto)
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(760,18,12),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x3d7dc4)},bot:{value:new THREE.Color(0xa8d4f0)},
   sunDir:{value:new THREE.Vector3(0,1,0)},sunCor:{value:new THREE.Color(0xfff2cc)},
   sunForca:{value:1}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCor;'+
   'uniform float sunForca;varying vec3 vP;'+
   'void main(){vec3 d=normalize(vP);float h=clamp(d.y*1.6+0.28,0.0,1.0);'+
   'vec3 cor=mix(bot,top,pow(h,0.8));'+
   'float s=max(dot(d,normalize(sunDir)),0.0);'+
   'cor+=sunCor*(pow(s,350.0)*1.6+pow(s,24.0)*0.38+pow(s,4.0)*0.13)*sunForca;'+ // disco + halo do sol
   'gl_FragColor=vec4(cor,1.0);}'}));
 scene.add(skyDome);
 sunBall=new THREE.Mesh(geoSph(26),basicMat(0xffdf7a));scene.add(sunBall);
 moonBall=new THREE.Mesh(geoSph(17),basicMat(0xe8eef7));scene.add(moonBall);
 {const sg=new THREE.BufferGeometry(),sp=new Float32Array(420*3);
  for(let i=0;i<420;i++){const a=rand(0,6.283),e=rand(0.08,1.4),r=720;
   sp[i*3]=Math.cos(a)*Math.cos(e)*r;sp[i*3+1]=Math.sin(e)*r;sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,
   transparent:true,opacity:0,fog:false}));
  scene.add(stars)}
 for(let i=0;i<20;i++){ // nuvens baixas e leves
  const g=new THREE.Group();
  if(!cloudMat)cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,
   opacity:0.92,flatShading:false,roughness:1,emissive:0x8899aa,emissiveIntensity:0.25});
  const n=5+(Math.random()*4|0);
  for(let j=0;j<n;j++){const b=new THREE.Mesh(geoSph(rand(3.5,8)),cloudMat);
   b.position.set(j*rand(3.5,6)-n*2.6,rand(-1.2,1.6),rand(-3.5,3.5));
   b.scale.set(1.25,0.45,1);g.add(b)}
  g.position.set(rand(-320,320),rand(72,105),rand(-320,320));
  scene.add(g);clouds.push(g);
 }
 // terreno modelado: heightmap continuo, cor por altura, inclinacao e bioma
 const seg=168,size=WORLD_R*2+170;
 const geo=new THREE.PlaneGeometry(size,size,seg,seg);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,colors=[],misturas=[];
 const cAreia=new THREE.Color(0xe8d49c),cGrama=new THREE.Color(0x63b455),
       cGramaEsc=new THREE.Color(0x3f7d40),cTerra=new THREE.Color(0x7d5a38),
       cPedra=new THREE.Color(0x8d877b),cPedraEsc=new THREE.Color(0x655f55),
       cNeve=new THREE.Color(0xf4f8ff),cVulcao=new THREE.Color(0x4a3a36),
       cFundo=new THREE.Color(0xcbb98a),cGramaSeca=new THREE.Color(0x9aa84e),
       cMata=new THREE.Color(0x2e6b34),cCaminho=new THREE.Color(0xa9825a),
       cAreiaMolhada=new THREE.Color(0xc9b183),_c=new THREE.Color();
 const trilha=[[0,175],[-18,120],[-40,60],[-72,5],[-98,-45],[-116,-88]]; // praia -> castelo
 const distTrilha=(x,z)=>{let d=1e9;
  for(let i=0;i<trilha.length-1;i++){
   const [ax,az]=trilha[i],[bx,bz]=trilha[i+1];
   const vx=bx-ax,vz=bz-az,t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);
   d=Math.min(d,Math.hypot(x-(ax+vx*t),z-(az+vz*t)))}
  return d};
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=groundY(x,z);pos.setY(i,y);
  const incl=inclinacao(x,z);
  const ruido=0.5+0.5*Math.sin(x*0.55+z*0.31)*Math.cos(z*0.47-x*0.23);
  const mancha=0.5+0.5*Math.sin(x*0.045+2.1)*Math.cos(z*0.052-1.2)
   *Math.sin((x+z)*0.021+0.7); // manchas grandes de bioma, sem faixa dura
  if(y<0.2)_c.copy(cFundo);
  else if(y<2.3)_c.copy(cAreia).lerp(cGrama,clamp((y-1.5)/1.1,0,1)*0.8);
  else{_c.copy(cGrama).lerp(cGramaEsc,ruido*0.75);
   _c.lerp(cGramaSeca,clamp(mancha-0.55,0,1)*0.85);      // capim seco
   _c.lerp(cMata,clamp(0.45-mancha,0,1)*0.9)}            // mata fechada escura
  if(y>7)_c.lerp(cTerra,clamp((y-7)/9,0,0.55));            // alto: terra/pedra
  if(incl>0.55)_c.lerp(cPedra,clamp((incl-0.55)*1.5,0,0.9)); // encosta ingreme = pedra
  if(incl>1.15)_c.lerp(cPedraEsc,clamp((incl-1.15)*1.2,0,0.8));
  if(y>21&&incl<1.0)_c.lerp(cNeve,clamp((y-21)/6,0,1));    // neve nos picos
  const dv=Math.hypot(x-150,z+120);
  if(dv<52&&y>9)_c.lerp(cVulcao,clamp((52-dv)/30,0,0.92)); // encosta do vulcao
  const dl=Math.hypot(x-40,z-30);
  if(dl<34&&y<2.2)_c.lerp(cAreia,0.7);                     // margem do lago
  if(y>0.2&&y<1.15)_c.lerp(cAreiaMolhada,0.75);            // areia molhada na beira da agua
  let mAreia=0,mTerra=0; // mistura de textura: areia na praia, terra no caminho
  if(y<0.2)mAreia=1;else if(y<2.3)mAreia=clamp((2.3-y)/1.3,0,1);
  if(dl<34&&y<2.2)mAreia=Math.max(mAreia,0.85);
  if(y>7&&incl<0.55)mTerra=clamp((y-7)/9,0,0.5);
  if(y>21)mTerra*=clamp(1-(y-21)/6,0,1); // neve por cima
  if(incl>0.55)mTerra*=0.2; // encosta ingreme continua pedra
  if(y>1.2&&y<17&&incl<0.75){const dt=distTrilha(x,z);    // caminho de terra ate o castelo
   if(dt<4.6){_c.lerp(cCaminho,clamp((4.6-dt)/2.6,0,1)*0.9);
    mTerra=Math.max(mTerra,clamp((3.4-dt)/2.0,0,1)*0.85);mAreia*=0.25}}
  let mPedra=incl>0.55?clamp((incl-0.55)*1.4,0,0.92):0;
  if(y>21&&incl<1.0)mPedra*=clamp(1-(y-21)/6,0,1);
  colors.push(_c.r,_c.g,_c.b);misturas.push(mAreia,mTerra,mPedra);
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.setAttribute('aMistura',new THREE.Float32BufferAttribute(misturas,3));
 geo.computeVertexNormals();
 terrenoMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.97,metalness:0,
  flatShading:false,map:_novaTexUniform(_pintar('grama'))});
 (_texMats.grama=_texMats.grama||[]).push({m:terrenoMat,repeat:170,manterCor:true,semSRGB:true});
 carregarTextura('grama');
 // areia.png/terra.png misturadas no mesmo terreno (procedural se o arquivo faltar)
 terrenoMat.onBeforeCompile=sh=>{
  sh.uniforms.mapAreia={value:_novaTexUniform(_texImgs.areia||_pintar('areia'))};
  sh.uniforms.mapTerra={value:_novaTexUniform(_texImgs.terra||_pintar('terra'))};
  sh.uniforms.mapPedra={value:_novaTexUniform(_texImgs.pedra||_pintar('pedra'))};
  (_texUniforms.areia=_texUniforms.areia||[]).push(sh.uniforms.mapAreia);
  (_texUniforms.terra=_texUniforms.terra||[]).push(sh.uniforms.mapTerra);
  (_texUniforms.pedra=_texUniforms.pedra||[]).push(sh.uniforms.mapPedra);
  sh.vertexShader='attribute vec3 aMistura;varying vec3 vMistura;varying vec2 vTexUv;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',
    `#include <begin_vertex>\nvMistura=aMistura;vTexUv=(position.xz/${size.toFixed(1)}+0.5)*170.0;`);
  sh.fragmentShader='uniform sampler2D mapAreia;uniform sampler2D mapTerra;uniform sampler2D mapPedra;varying vec3 vMistura;varying vec2 vTexUv;\n'
   +'vec4 texLin(sampler2D t,vec2 uv){vec4 c=texture2D(t,uv);c.rgb=pow(c.rgb,vec3(2.2));return c;}\n'
   +sh.fragmentShader.replace('#include <map_fragment>',
   `#ifdef USE_MAP
     vec4 sampledDiffuseColor=texLin(map,vTexUv);
     sampledDiffuseColor=mix(sampledDiffuseColor,texLin(mapAreia,vTexUv),vMistura.x);
     sampledDiffuseColor=mix(sampledDiffuseColor,texLin(mapTerra,vTexUv),vMistura.y);
     sampledDiffuseColor=mix(sampledDiffuseColor,texLin(mapPedra,vTexUv),vMistura.z);
     diffuseColor*=sampledDiffuseColor*1.75; // textura real e mais escura que a procedural clara
    #endif`);
  carregarTextura('areia');carregarTextura('terra');carregarTextura('pedra');
 };
 const terreno=new THREE.Mesh(geo,terrenoMat);terreno.receiveShadow=true;
 scene.add(terreno);
 const aguaMat=new THREE.MeshStandardMaterial({color:0x1f7fc4,transparent:true,opacity:0.7,
  roughness:0.08,metalness:0.25,map:_novaTex(_pintar('agua'),26)});
 {const nc=_normalCanvas(_pintar('agua'));
  if(nc){aguaMat.normalMap=_novaTex(nc,26);aguaMat.normalMap.encoding=THREE.LinearEncoding;
   aguaMat.normalScale=new THREE.Vector2(0.55,0.55)}}
 (_texMats.agua=_texMats.agua||[]).push({m:aguaMat,repeat:26,manterCor:true});
 carregarTextura('agua');
 water=new THREE.Mesh(new THREE.PlaneGeometry(size,size),aguaMat);
 water.rotation.x=-Math.PI/2;water.position.y=0.55;scene.add(water);
 prepararReflexoAgua(aguaMat);
 scatterNature();buildCastle();buildAlienCrystal();buildVolcano();
 // grama instanciada (1 draw call) e só perto do jogador
 grassData=[];
 for(let i=0;i<900;i++){
  const a=rand(0,6.3),r=rand(8,WORLD_R-14),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.3||y>17||inclinacao(x,z)>0.8)continue;
  grassData.push({x,y,z,s:rand(0.8,1.7),ry:rand(0,6.3)});
 }
 grassMesh=new THREE.InstancedMesh(geoCone(0.26,0.85),
  new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:0.95}),460);
 grassMesh.frustumCulled=false;scene.add(grassMesh);
 {const gc=new THREE.Color(); // variacao de cor por tufinho
  for(let i=0;i<460;i++){gc.setHSL(0.29+Math.random()*0.06,0.55,0.3+Math.random()*0.2);
   grassMesh.setColorAt(i,gc)}
  if(grassMesh.instanceColor)grassMesh.instanceColor.needsUpdate=true}
 updateGrass();
 scatterDetalhes();
 // chuva com poucas partículas (500 pontos, reaproveitados)
 const rg=new THREE.BufferGeometry(),rp=new Float32Array(500*3);
 for(let i=0;i<500;i++){rp[i*3]=rand(-45,45);rp[i*3+1]=rand(0,35);rp[i*3+2]=rand(-45,45)}
 rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
 rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xaaccff,size:0.22,transparent:true,opacity:0.75}));
 rain.visible=false;scene.add(rain);
 construirAO();criarRaiosSol();criarParticulasAmbiente();
 makePlayer();spawnCreatures();spawnNPCs();
}
function updateGrass(){
 if(!grassMesh||!P.pos)return;
 const lim=QUAL[quality].grass,lim2=lim*lim,teto=QUAL[quality].grassN||0;
 const t=performance.now()/1000;let n=0;
 for(const g of grassData){
  if(n>=teto)break;
  const dx=g.x-P.pos.x,dz=g.z-P.pos.z;
  if(dx*dx+dz*dz>lim2)continue;
  const balanco=Math.sin(t*2.1+g.x*0.7+g.z*0.5)*0.14; // vento na grama
  setInstance(grassMesh,n++,g.x,g.y+0.42*g.s,g.z,g.ry,g.s,g.s,g.s,balanco,balanco*0.6);
 }
 grassMesh.count=n;grassMesh.instanceMatrix.needsUpdate=true;
}
/* Detalhes do chao instanciados (poucos draw calls): flores coloridas, cogumelos,
   pedrinhas, troncos caidos e espuma na margem da agua. */
function scatterDetalhes(){
 const lugar=(yMin,yMax,inclMax)=>{for(let i=0;i<60;i++){
   const a=rand(0,6.3),r=rand(8,WORLD_R-14),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
   if(y>=yMin&&y<=yMax&&inclinacao(x,z)<=inclMax)return{x,y,z}}return null};
 const inst=(geo,material,n)=>{const m=new THREE.InstancedMesh(geo,material,n);
  m.frustumCulled=false;scene.add(m);return m};
 // flores: cabeca colorida + caule
 const NF=240,florCab=inst(new THREE.SphereGeometry(0.17,8,6),
   new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:0.95}),NF);
 const florCaule=inst(new THREE.CylinderGeometry(0.03,0.045,0.55,5),mat(0x3d7d33),NF);
 const coresFlor=[0xff5a7a,0xffd23f,0xffffff,0xb388ff,0xff8a3d,0xff4d4d];
 {const c=new THREE.Color();let n=0;
  for(let i=0;i<NF;i++){const l=lugar(1.6,15,0.7);if(!l)continue;
   const s=rand(0.8,1.5);
   setInstance(florCaule,n,l.x,l.y+0.27*s,l.z,0,s,s,s);
   setInstance(florCab,n,l.x,l.y+0.58*s,l.z,rand(0,6.3),s,s*0.75,s);
   florCab.setColorAt(n,c.setHex(coresFlor[(Math.random()*coresFlor.length)|0]));n++}
  florCab.count=florCaule.count=n;
  if(florCab.instanceColor)florCab.instanceColor.needsUpdate=true}
 // cogumelos na mata
 const NM=90,cogCaule=inst(new THREE.CylinderGeometry(0.09,0.14,0.4,7),mat(0xf0e6d2),NM);
 const cogChapeu=inst(new THREE.SphereGeometry(0.32,9,6),
   new THREE.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:0.95}),NM);
 {const c=new THREE.Color();let n=0;
  for(let i=0;i<NM;i++){const l=lugar(1.8,14,0.8);if(!l)continue;
   const s=rand(0.7,1.8);
   setInstance(cogCaule,n,l.x,l.y+0.2*s,l.z,0,s,s,s);
   setInstance(cogChapeu,n,l.x,l.y+0.42*s,l.z,rand(0,6.3),s,s*0.55,s);
   cogChapeu.setColorAt(n,c.setHex(Math.random()<0.6?0xc0392b:0x8a6a4a));n++}
  cogCaule.count=cogChapeu.count=n;
  if(cogChapeu.instanceColor)cogChapeu.instanceColor.needsUpdate=true}
 // pedrinhas espalhadas
 const NP=260,pedrinhas=inst(new THREE.DodecahedronGeometry(0.32,0),texMat('pedra',0x9a958a,1),NP);
 {let n=0;for(let i=0;i<NP;i++){const l=lugar(0.9,24,1.3);if(!l)continue;
   const s=rand(0.5,1.7);
   setInstance(pedrinhas,n++,l.x,l.y+0.1*s,l.z,rand(0,6.3),s,s*0.7,s)}pedrinhas.count=n}
 // troncos caidos
 const NT=46,troncos=inst(new THREE.CylinderGeometry(0.3,0.42,3.4,8),texMat('madeira',0x7a5a38,2),NT);
 {let n=0;for(let i=0;i<NT;i++){const l=lugar(1.7,13,0.6);if(!l)continue;
   const s=rand(0.8,1.4);
   setInstance(troncos,n++,l.x,l.y+0.32*s,l.z,rand(0,6.3),s,s,s,0,Math.PI/2)}troncos.count=n}
 // espuma onde a agua encontra a areia (altura do terreno perto do nivel da agua)
 const NE=340;
 foamMesh=inst(new THREE.CircleGeometry(1.5,10),
   new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.4,depthWrite:false}),NE);
 {let n=0,tries=0;
  while(n<NE&&tries<9000){tries++;
   const a=rand(0,6.3),r=rand(20,WORLD_R+30),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
   if(y<0.1||y>1.15)continue;
   const s=rand(0.8,2.4);
   setInstance(foamMesh,n++,x,0.6,z,rand(0,6.3),s,s*0.55,1,-Math.PI/2)}
  foamMesh.count=n}
 for(const m of[florCab,florCaule,cogCaule,cogChapeu,pedrinhas,troncos,foamMesh])
  m.instanceMatrix.needsUpdate=true;
 // pegadas: marcas escuras que ficam no chao por um tempo (1 draw call)
 pegadas=inst(new THREE.CircleGeometry(0.16,9),
  new THREE.MeshBasicMaterial({color:0x3a2c1c,transparent:true,opacity:0.4,depthWrite:false}),90);
 for(let i=0;i<90;i++)setInstance(pegadas,i,0,-50,0,0,1,1.5,1,-Math.PI/2);
 pegadas.instanceMatrix.needsUpdate=true;
 // passaros ao longe voando em circulo
 birds=[];
 for(let i=0;i<11;i++){
  const g=new THREE.Group(),bm=basicMat(0x2e3a44);
  for(const sd of[-1,1]){const asa=new THREE.Mesh(geoBox(1.15,0.05,0.34),bm);
   asa.position.x=0.55*sd;asa.rotation.z=0.4*sd;g.add(asa);g.userData['asa'+sd]=asa}
  g.userData={raio:rand(60,170),alt:rand(34,58),vel:rand(0.02,0.045)*(Math.random()<0.5?1:-1),
   fase:rand(0,6.3),cx:rand(-70,70),cz:rand(-60,80),
   asaL:g.userData['asa-1'],asaR:g.userData['asa1']};
  scene.add(g);birds.push(g);
 }
}
function scatterNature(){
 // Natureza modelada e instanciada: troncos afunilando, copas de esferas,
 // palmeiras na praia, pinheiros no alto, pedras irregulares. Poucos draw calls.
 const arvores=[],palmeiras=[],pinheiros=[],pedras=[],metais=[],arbustos=[];
 let placed=0,tries=0;
 while(placed<300&&tries<5000){
  tries++;const a=rand(0,Math.PI*2),r=rand(14,WORLD_R-12),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.15||y>20||inclinacao(x,z)>0.95)continue;
  if(Math.hypot(x,z-175)<10)continue; // praia do spawn livre
  const n={tipo:'arvore',pos:new THREE.Vector3(x,y,z),hp:60,restante:5,ry:rand(0,6.3),ls:rand(0.85,1.6)};
  nodes.push(n);colliders.push({x,z,r:0.85});placed++;
  if(y<2.7)palmeiras.push(n);else if(y>10.5)pinheiros.push(n);else arvores.push(n);
 }
 for(let i=0;i<105;i++){
  const a=rand(0,Math.PI*2),r=rand(12,WORLD_R-10),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<0.7)continue;
  const metal=Math.random()<0.3||y>13;
  const n={tipo:metal?'metal':'pedra',pos:new THREE.Vector3(x,y,z),hp:70,restante:5,
   ry:rand(0,6.3),ls:rand(0.7,2.0)};
  nodes.push(n);(metal?metais:pedras).push(n);colliders.push({x,z,r:1.05*n.ls});
 }
 for(let i=0;i<130;i++){
  const a=rand(0,Math.PI*2),r=rand(10,WORLD_R-14),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.25||y>16||inclinacao(x,z)>0.9)continue;
  const n={tipo:'arbusto',pos:new THREE.Vector3(x,y,z),hp:20,restante:4,ry:rand(0,6.3),ls:rand(0.55,1.05)};
  nodes.push(n);arbustos.push(n);
 }
 const mk=(geo,material,list)=>{
  if(!list.length)return null;
  const mesh=new THREE.InstancedMesh(geo,material,list.length);
  mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh);return mesh;
 };
 const troncoGeo=new THREE.CylinderGeometry(0.24,0.5,3.0,8);
 const copaGeo=new THREE.SphereGeometry(1,10,8);
 // arvore frondosa: tronco + galhos + copa de 4 esferas achatadas
 const trunkMesh=mk(troncoGeo,texMat('madeira',0x6b4423,2),arvores);
 const branchMesh=mk(new THREE.CylinderGeometry(0.09,0.2,1.9,6),texMat('madeira',0x5d3a1f,2),
   arvores.flatMap(n=>[n,n]));
 const leafMesh=mk(copaGeo,texMat('folha',0x5da85f,6,true),arvores.flatMap(n=>[n,n,n,n]));
 arvores.forEach((n,i)=>{
  const L=n.ls;
  n.inst={index:i,ry:n.ry,parts:[
   {mesh:trunkMesh,dy:1.5,sx:L,sy:L,sz:L},
   {mesh:branchMesh,idx:i*2,dy:3.1*L,dx:0.55*L,sx:L,sy:L,sz:L,rz:-0.85},
   {mesh:branchMesh,idx:i*2+1,dy:3.3*L,dx:-0.55*L,sx:L,sy:L,sz:L,rz:0.85},
   {mesh:leafMesh,idx:i*4,dy:4.5*L,sx:2.1*L,sy:1.55*L,sz:2.1*L},
   {mesh:leafMesh,idx:i*4+1,dy:3.9*L,dx:1.25*L,dz:0.4*L,sx:1.45*L,sy:1.1*L,sz:1.45*L},
   {mesh:leafMesh,idx:i*4+2,dy:4.0*L,dx:-1.2*L,dz:-0.5*L,sx:1.4*L,sy:1.05*L,sz:1.4*L},
   {mesh:leafMesh,idx:i*4+3,dy:5.5*L,sx:1.35*L,sy:1.05*L,sz:1.35*L}]};
  refreshNodeInstance(n,1);
 });
 // pinheiro de montanha: tronco alto + 3 cones empilhados
 const pineTrunk=mk(new THREE.CylinderGeometry(0.2,0.42,2.6,8),texMat('madeira',0x4e342e,2),pinheiros);
 const pineLeaf=mk(new THREE.ConeGeometry(1,1,9),texMat('folha',0x3f8a52,5,true),
   pinheiros.flatMap(n=>[n,n,n]));
 pinheiros.forEach((n,i)=>{
  const L=n.ls;
  n.inst={index:i,ry:n.ry,parts:[
   {mesh:pineTrunk,dy:1.3,sx:L,sy:L,sz:L},
   {mesh:pineLeaf,idx:i*3,dy:3.4*L,sx:1.9*L,sy:3.0*L,sz:1.9*L},
   {mesh:pineLeaf,idx:i*3+1,dy:5.0*L,sx:1.45*L,sy:2.6*L,sz:1.45*L},
   {mesh:pineLeaf,idx:i*3+2,dy:6.5*L,sx:0.95*L,sy:2.2*L,sz:0.95*L}]};
  refreshNodeInstance(n,1);
 });
 // palmeira: tronco curvado (inclinado) + folhas compridas caindo + cocos
 const palmTrunk=mk(new THREE.CylinderGeometry(0.2,0.38,4.6,8),texMat('madeira',0x8a6a44,2),palmeiras);
 const palmLeaf=mk(copaGeo,texMat('folha',0x66bb6a,3,true),
   palmeiras.flatMap(n=>[n,n,n,n,n,n]));
 const cocoMesh=mk(new THREE.SphereGeometry(0.3,8,7),mat(0x6d4c2f),
   palmeiras.flatMap(n=>[n,n,n]));
 palmeiras.forEach((n,i)=>{
  const L=n.ls,parts=[
   {mesh:palmTrunk,dy:2.2*L,dx:0.45*L,sx:L,sy:L,sz:L,rz:-0.24},
   {mesh:cocoMesh,idx:i*3,dy:4.45*L,dx:0.95*L,dz:0.3*L,sx:L,sy:L,sz:L},
   {mesh:cocoMesh,idx:i*3+1,dy:4.4*L,dx:0.7*L,dz:-0.35*L,sx:L,sy:L,sz:L},
   {mesh:cocoMesh,idx:i*3+2,dy:4.55*L,dx:1.15*L,sx:L*0.85,sy:L*0.85,sz:L*0.85}];
  for(let j=0;j<6;j++){
   const a=j/6*Math.PI*2;
   parts.push({mesh:palmLeaf,idx:i*6+j,dy:4.8*L,
    dx:(0.95+Math.cos(a)*1.35)*L,dz:Math.sin(a)*1.35*L,
    sx:0.42*L,sy:0.1*L,sz:1.85*L,rx:Math.sin(a)*0.55,rz:-Math.cos(a)*0.55,dry:-a+Math.PI/2});
  }
  n.inst={index:i,ry:n.ry,parts};refreshNodeInstance(n,1);
 });
 // pedra irregular: geometria deformada, achatada, com pedra menor encostada
 const rockGeo=new THREE.DodecahedronGeometry(1,0);
 {const rp=rockGeo.attributes.position;
  for(let i=0;i<rp.count;i++){
   const k=1+0.24*Math.sin(rp.getX(i)*7.3+rp.getY(i)*5.1)*Math.cos(rp.getZ(i)*6.2);
   rp.setXYZ(i,rp.getX(i)*k,rp.getY(i)*k*0.78,rp.getZ(i)*k);
  }
  rockGeo.computeVertexNormals();}
 const pedraMesh=mk(rockGeo,texMat('pedra',0x8d8d8d,2),pedras.flatMap(n=>[n,n]));
 const metalMesh=mk(rockGeo,texMat('metal',0x9a7b4f,2),metais.flatMap(n=>[n,n]));
 const pedraParts=(mesh,i,n)=>[
  {mesh,idx:i*2,dy:0.42*n.ls,sx:n.ls,sy:n.ls*0.9,sz:n.ls*0.85},
  {mesh,idx:i*2+1,dy:0.2*n.ls,dx:0.95*n.ls,dz:0.4*n.ls,
   sx:n.ls*0.5,sy:n.ls*0.42,sz:n.ls*0.5,dry:1.7}];
 pedras.forEach((n,i)=>{n.inst={index:i,ry:n.ry,parts:pedraParts(pedraMesh,i,n)};refreshNodeInstance(n,1)});
 metais.forEach((n,i)=>{n.inst={index:i,ry:n.ry,parts:pedraParts(metalMesh,i,n)};refreshNodeInstance(n,1)});
 // arbusto: 3 esferas juntas (com frutinhas vermelhas numa delas)
 const bushMesh=mk(copaGeo,texMat('folha',0x7cb87f,4,true),arbustos.flatMap(n=>[n,n,n]));
 if(bushMesh){const bc=new THREE.Color(); // cada arbusto com seu tom de verde
  for(let i=0;i<arbustos.length*3;i++){
   bc.setHSL(0.27+Math.random()*0.07,0.45,0.45+Math.random()*0.2);bushMesh.setColorAt(i,bc)}
  if(bushMesh.instanceColor)bushMesh.instanceColor.needsUpdate=true}
 arbustos.forEach((n,i)=>{
  const L=n.ls;
  n.inst={index:i,ry:n.ry,parts:[
   {mesh:bushMesh,idx:i*3,dy:0.62*L,sx:1.05*L,sy:0.8*L,sz:1.05*L},
   {mesh:bushMesh,idx:i*3+1,dy:0.45*L,dx:0.7*L,dz:0.3*L,sx:0.7*L,sy:0.55*L,sz:0.7*L},
   {mesh:bushMesh,idx:i*3+2,dy:0.5*L,dx:-0.65*L,dz:-0.35*L,sx:0.75*L,sy:0.6*L,sz:0.75*L}]};
  refreshNodeInstance(n,1);
 });
 const crys=[['cristal_fogo',0xff4422,150,-120],['cristal_gelo',0x55bbff,-120,-110],
  ['cristal_raio',0xffdd33,120,90],['cristal_natureza',0x33cc66,-60,80],
  ['cristal_cura',0xff88bb,30,-60],['cristal_sombra',0x7733bb,-150,40],
  ['cristal_veneno',0xaa44cc,30,80],['cristal_terra',0xff8833,-95,-85]];
 for(const [id,cor,cx,cz] of crys)for(let i=0;i<7;i++){
  const x=cx+rand(-26,26),z=cz+rand(-26,26),y=Math.max(groundY(x,z),0.8);
  // cristal facetado brilhando, com lascas menores na base
  const g=new THREE.Group();
  const crysMat=texMat('cristal',cor,1,true); // cristal.png do pack substitui a procedural
  crysMat.emissive=new THREE.Color(cor);crysMat.emissiveIntensity=0.38;
  crysMat.roughness=0.12;crysMat.metalness=0.2;crysMat.transparent=true;crysMat.opacity=0.94;
  const main=new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.55,1.05)),crysMat);
  main.scale.y=1.7;g.add(main);
  for(let j=0;j<3;j++){
   const lasca=new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.22,0.42)),
     main.material);
   const a=rand(0,6.3);
   lasca.position.set(Math.cos(a)*0.75,-0.75,Math.sin(a)*0.75);
   lasca.scale.y=1.8;lasca.rotation.set(rand(-0.5,0.5),rand(0,3),rand(-0.5,0.5));
   g.add(lasca);
  }
  g.position.set(x,y+1.15,z);g.rotation.y=rand(0,3);scene.add(g);
  nodes.push({tipo:id,pos:g.position,group:g,hp:40,restante:3,spin:true});
 }
}
function buildCastle(){ // ruína medieval na montanha
 const cx=-120,cz=-110,cy=groundY(cx,cz),g=new THREE.Group();
 const stone=0x9a958a,stoneMat=texMat('castelo',stone,4);
 for(const [x,z] of [[-14,-14],[14,-14],[-14,14],[14,14]]){
  const t=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.8,17,9),stoneMat);
  t.position.set(x,8.5,z);g.add(t);g.add(cone(4.2,5,0x5d4037,x,19.5,z));
  colliders.push({x:cx+x,z:cz+z,r:3.8});
 }
 for(let i=0;i<4;i++){
  const w=new THREE.Mesh(geoBox(28,8,1.6),stoneMat);w.position.set(0,4,0);
  const a=i*Math.PI/2;w.position.set(Math.sin(a)*14,4,Math.cos(a)*14);w.rotation.y=a;
  if(i===0)w.scale.x=0.62; // parede quebrada / entrada
  g.add(w);
 }
 const keep=new THREE.Mesh(new THREE.CylinderGeometry(5.2,6.2,13,12),stoneMat);keep.position.set(0,6.5,0);g.add(keep);g.add(cone(6.6,7.5,0x37474f,0,16.7,0));
 colliders.push({x:cx,z:cz,r:7});
 const banner=elip(0.1,3,1.6,0xb71c1c,0,10,5.2);g.add(banner);
 for(let i=0;i<4;i++){ // ameias no topo das muralhas
  const a=i*Math.PI/2;
  for(let j=-5;j<=5;j++){
   if(i===0&&Math.abs(j)<2)continue; // entrada
   const am=new THREE.Mesh(geoBox(1.5,1.3,1.7),stoneMat);
   am.position.set(Math.sin(a)*14+Math.cos(a)*j*2.5,8.6,Math.cos(a)*14-Math.sin(a)*j*2.5);
   am.rotation.y=a;g.add(am);
  }
 }
 const arco=new THREE.Mesh(new THREE.TorusGeometry(3.2,0.55,8,18,Math.PI),stoneMat);
 arco.position.set(0,4.6,14);g.add(arco); // portao em arco
 for(const [wx,wy,wz] of [[-14,12,17.6],[14,10,17.6],[0,9,5.1],[-17.6,11,-14],[17.6,13,14]]){
  const jan=new THREE.Mesh(geoBox(0.9,1.5,0.15),
    new THREE.MeshBasicMaterial({color:0xffc46b}));
  jan.position.set(wx,wy,wz);jan.lookAt(wx*2,wy,wz*2);g.add(jan);
 }
 for(let i=0;i<10;i++){ // pedras da ruina espalhadas
  const a=rand(0,6.3),r=rand(17,27);
  const pedra=elip(rand(0.6,1.6),rand(0.4,0.9),rand(0.6,1.4),stone,Math.cos(a)*r,0.3,Math.sin(a)*r,stoneMat);
  pedra.rotation.y=rand(0,3);g.add(pedra);
 }
 g.position.set(cx,cy,cz);scene.add(g);
}
function buildAlienCrystal(){ // cristal alienígena caído
 const cx=95,cz=-45,cy=groundY(cx,cz),g=new THREE.Group();
 const big=new THREE.Mesh(new THREE.OctahedronGeometry(9),
   new THREE.MeshBasicMaterial({color:0x33ffcc,transparent:true,opacity:0.85}));
 big.position.y=8;big.rotation.z=0.5;g.add(big);g.userData.spin=big;
 for(let i=0;i<9;i++){
  const s=new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.8,2.4)),
    new THREE.MeshBasicMaterial({color:0x66ffe0}));
  const a=rand(0,6.3),r=rand(8,20);s.position.set(Math.cos(a)*r,rand(0.5,3),Math.sin(a)*r);g.add(s);
 }
 const ring=new THREE.Mesh(new THREE.TorusGeometry(15,0.35,8,40),
   new THREE.MeshBasicMaterial({color:0x222233}));
 ring.rotation.x=Math.PI/2;ring.position.y=0.4;g.add(ring);
 g.position.set(cx,cy,cz);scene.add(g);colliders.push({x:cx,z:cz,r:7});
 window.__alien=g;
}
function buildVolcano(){
 const cx=150,cz=-120,cy=groundY(cx,cz);
 const lava=new THREE.Mesh(new THREE.CircleGeometry(7,20),
   new THREE.MeshBasicMaterial({color:0xff5500}));
 lava.rotation.x=-Math.PI/2;lava.position.set(cx,cy+0.4,cz);scene.add(lava);
}

/* ---------- modelos low-poly ---------- */
function humanoid(corpo,pele,extra){
 // corpo humano modelado: tronco afunilando, ombros, cabeca redonda, membros com junta
 const g=new THREE.Group();
 const torso=new THREE.Group();torso.position.y=1.18;g.add(torso);
 const peito=cyl(0.3,0.24,0.78,corpo,0,0.12,0);peito.scale.z=0.72;torso.add(peito);
 const ombros=elip(0.46,0.2,0.26,corpo,0,0.46,0);torso.add(ombros);
 const barriga=elip(0.27,0.3,0.21,corpo,0,-0.28,0.02);torso.add(barriga);
 const quadril=elip(0.31,0.22,0.24,corpo,0,0.82,0);g.add(quadril);
 const pescoco=cyl(0.11,0.13,0.24,pele,0,1.78,0);g.add(pescoco);
 const head=new THREE.Group();head.position.set(0,2.02,0);
 const cranio=elip(0.27,0.31,0.28,pele,0,0.02,0);head.add(cranio);
 const queixo=elip(0.19,0.16,0.2,pele,0,-0.2,0.05);head.add(queixo);
 const nariz=cone(0.055,0.16,pele,0,-0.05,0.3);nariz.rotation.x=1.35;head.add(nariz);
 for(const sd of[-1,1])head.add(elip(0.06,0.1,0.05,pele,0.27*sd,0,0)); // orelhas
 const olhos=new THREE.Group();
 for(const sd of[-1,1]){
  olhos.add(elip(0.045,0.055,0.03,0xffffff,0.11*sd,0.06,0.255));
  olhos.add(elip(0.026,0.034,0.02,0x181818,0.11*sd,0.06,0.28));
  const brilho=elipLow(0.011,0.011,0.011,0xffffff,0.122*sd,0.085,0.3);
  brilho.material=basicMat(0xffffff);olhos.add(brilho);
  head.add(elip(0.055,0.035,0.02,0xd98a6a,0.17*sd,-0.06,0.235)); // bochecha
 }
 head.add(olhos);
 const mouth=elip(0.085,0.028,0.025,0x7a3b2a,0,-0.17,0.245);head.add(mouth);
 const browL=box(0.13,0.035,0.03,0x2a2a2a,-0.11,0.17,0.26);browL.rotation.z=0.3;head.add(browL);
 const browR=box(0.13,0.035,0.03,0x2a2a2a,0.11,0.17,0.26);browR.rotation.z=-0.3;head.add(browR);
 g.add(head);
 const legs=[],arms=[];
 for(const sd of[-1,1]){
  const leg=new THREE.Group();leg.position.set(0.17*sd,0.84,0);
  leg.add(membro(0.16,0.11,0.44,corpo));                    // coxa
  const canela=membro(0.105,0.075,0.4,pele);canela.position.y=-0.44;leg.add(canela);
  const pe=elip(0.1,0.06,0.19,pele,0,-0.82,0.07);leg.add(pe);
  g.add(leg);legs.push(leg);
  const arm=new THREE.Group();arm.position.set(0.46*sd,1.6,0);
  arm.add(membro(0.125,0.09,0.4,corpo));                    // braco
  const ante=membro(0.085,0.065,0.38,pele);ante.position.y=-0.4;arm.add(ante);
  arm.add(elip(0.075,0.11,0.05,pele,0,-0.84,0.01));         // mao
  g.add(arm);arms.push(arm);
 }
 g.userData.legs=legs;g.userData.arms=arms;g.userData.head=head;g.userData.eyes=olhos;
 g.userData.mouth=mouth;g.userData.torso=torso;g.userData.quadril=quadril;
 if(extra)extra(g);
 return g;
}
let _escamasAtual=false;
function quadruped(o){
 // bicho modelado: corpo arredondado, pescoco, focinho, cauda afunilando em segmentos,
 // pernas com coxa/canela/pata. Nada de caixa.
 o.escamas=o.escamas||_escamasAtual;
 const g=new THREE.Group(),L=o.compr||2.2,H=o.altura||1.1,W=o.larg||1;
 const matCorpo=o.escamas?texMat('escamas',o.cor,2,true):mat(o.cor);
 const matCor2=o.escamas?texMat('escamas',o.cor2||o.cor,2,true):mat(o.cor2||o.cor);
 const matClaro=mat(o.corBarriga||0xe8dcc4);
 // corpo: tronco elipsoide + peito + garupa + barriga clara
 const corpoMesh=elip(0.46*W,H*0.5,L*0.5,0,0,H,0,matCorpo);g.add(corpoMesh);
 g.add(elip(0.44*W,H*0.52,L*0.3,0,0,H+0.03,L*0.3,matCorpo));      // peito
 g.add(elip(0.45*W,H*0.5,L*0.28,0,0,H+0.05,-L*0.32,matCorpo));    // garupa
 g.add(elip(0.38*W,H*0.38,L*0.42,0,0,H-H*0.3,0,matClaro));        // barriga
 if(o.casco){ // tartaruga: casco em domo com borda
  const casco=elip(0.62*W,H*0.62,L*0.52,0,0,H+0.22,0,matCor2);g.add(casco);
  const borda=new THREE.Mesh(new THREE.TorusGeometry(1,0.09,7,22),matCor2);
  borda.scale.set(0.6*W,L*0.5,1);borda.rotation.x=Math.PI/2;
  borda.position.y=H+0.1;g.add(borda);
 }
 // pescoco inclinado ligando corpo e cabeca
 const pescoco=cyl(0.2*W,0.34*W,L*0.42,0,0,H+0.28,L*0.52,matCorpo);
 pescoco.rotation.x=1.05;g.add(pescoco);
 const head=new THREE.Group();head.position.set(0,H+0.42,L*0.66);
 const cranio=elip(0.3*W,0.3,0.42,0,0,0,0,matCor2);head.add(cranio);
 // focinho afunilando + nariz
 const focinho=cyl(0.13*W,0.24*W,0.62,0,0,-0.1,0.5,matCor2);
 focinho.rotation.x=Math.PI/2-0.12;head.add(focinho);
 head.add(elip(0.13*W,0.1,0.1,o.nariz||0x2b2b2b,0,-0.05,0.8));
 if(o.bico){
  const bico=cone(0.17,0.95,o.bicoCor||0xf2a541,0,-0.08,1.05);
  bico.rotation.x=Math.PI/2+0.18;bico.scale.x=0.62;head.add(bico);
 }
 if(o.crista){const c=elip(0.09,0.55,0.34,o.crista,0,0.55,-0.28);c.rotation.x=-0.55;head.add(c)}
 if(o.folho){const f=elip(0.85*W,0.95,0.14,0,0,0.28,-0.42,matCor2);f.rotation.x=-0.25;head.add(f)}
 if(o.chifres){
  for(const sd of[-1,1]){
   const ch=cone(0.09,1.05,0xf5eeda,0.34*W*sd,0.28,0.42);
   ch.rotation.x=1.15;ch.rotation.z=-0.25*sd;head.add(ch);
  }
  const chN=cone(0.1,0.75,0xf5eeda,0,0.32,0.72);chN.rotation.x=0.7;head.add(chN);
 }
 if(o.orelhas)for(const sd of[-1,1]){
  const orelha=cone(0.13,0.45,0,0.24*W*sd,0.42,-0.05,matCor2);
  orelha.rotation.z=-0.25*sd;head.add(orelha);
 }
 if(o.juba){const j=elip(0.55*W,0.62,0.4,0x5d4037,0,0.05,-0.38);head.add(j)}
 if(o.crina){for(let i=0;i<6;i++){ // crina do cavalo ao longo do pescoco
   const m=elip(0.07,0.3,0.16,0x3e2723,0,H+0.62-i*0.11,L*0.62-i*L*0.07);
   m.rotation.x=0.7;g.add(m)}}
 // olhos dos dois lados, com brilho
 const olhos=new THREE.Group();
 for(const sd of[-1,1]){
  olhos.add(elip(0.075,0.085,0.075,0xffffff,0.27*W*sd,0.14,0.3));
  olhos.add(elip(0.045,0.055,0.045,0x141414,0.31*W*sd,0.14,0.35));
  const brilho=elipLow(0.018,0.018,0.018,0xffffff,0.335*W*sd,0.185,0.38);
  brilho.material=basicMat(0xffffff);olhos.add(brilho);
 }
 head.add(olhos);
 // listra dorsal + manchas nas laterais (padrao por especie, sem caixa)
 if(!o.casco&&o.escamas){
  const listra=elip(0.16*W,H*0.16,L*0.44,0,0,H+H*0.44,-L*0.02,matCor2);g.add(listra);
 }
 if(o.manchas!==false){
  const matMancha=mat(o.corMancha||o.cor2||o.cor);
  const Rm=_rng(((o.cor||0)^0x9e37)>>>0);
  for(let i=0;i<5;i++){const sd=i%2?1:-1;
   const mz=(Rm()-0.5)*L*0.72,my=H+(Rm()-0.35)*H*0.55;
   const mancha=elipLow(0.05,H*(0.12+Rm()*0.16),L*(0.06+Rm()*0.1),0,
     sd*0.44*W,my,mz,matMancha);
   mancha.rotation.x=(Rm()-0.5)*0.7;g.add(mancha);
  }
 }
 // mandibula + dentes/presas
 const jaw=new THREE.Group();jaw.position.set(0,-0.24,0.05);
 const jawMesh=elip(0.2*W,0.11,0.42,0,0,-0.05,0.38,matCor2);jaw.add(jawMesh);
 if(o.presas)for(const sd of[-1,1]){
  const dente=cone(0.045,0.3,0xffffff,0.13*W*sd,0.02,0.68);
  dente.rotation.x=Math.PI;jaw.add(dente);
  const dente2=cone(0.04,0.24,0xffffff,0.15*W*sd,-0.22,0.66);
  head.add(dente2);
 }
 head.add(jaw);g.add(head);
 // cauda afunilando em 3 segmentos (balanca pelo grupo)
 const tail=new THREE.Group();tail.position.set(0,H+0.18,-L*0.5);
 let tz=0,ty=0.05,tr=0.24*W;
 for(let i=0;i<3;i++){
  const segLen=L*0.34;
  const seg=cyl(tr*0.55,tr,segLen,0,0,ty,tz-segLen/2,matCorpo);
  seg.rotation.x=Math.PI/2+(i===0?0.18:-0.1);
  tail.add(seg);
  tz-=segLen*0.94;ty+=i===0?-0.1:0.06;tr*=0.58;
 }
 if(o.clava)tail.add(elip(0.34,0.3,0.4,0,0,ty+0.05,tz-0.15,matCor2)); // clava do anquilossauro
 if(o.ferrao){const f=cone(0.14,0.6,0x3a3a3a,0,ty+0.1,tz-0.25);f.rotation.x=-1.9;tail.add(f)}
 g.add(tail);
 // pernas: coxa grossa, canela, pata; pivô no quadril/ombro
 const legs=[];
 for(const sx of[-1,1])for(const sz of[-1,1]){
  const leg=new THREE.Group();
  leg.position.set(0.34*W*sx,H-0.05,sz*L*0.33);
  const coxa=membro(0.21*W,0.13*W,H*0.52,0,matCor2);leg.add(coxa);
  const canela=membro(0.115*W,0.08*W,H*0.46,0,matCor2);
  canela.position.y=-H*0.52;canela.position.z=sz>0?0.03:-0.03;leg.add(canela);
  leg.add(elip(0.13*W,0.09,0.2,0,0,-H+0.02,0.07,matCor2)); // pata
  if(o.presas&&sz>0)for(const gx of[-0.07,0,0.07]){ // garras nas patas da frente
   const garra=cone(0.032,0.2,0xf5eeda,gx*W,-H+0.03,0.26);
   garra.rotation.x=1.9;leg.add(garra)}
  g.add(leg);legs.push(leg);
 }
 // placas/espinhos nas costas
 if(o.placas)for(let i=0;i<5;i++){
  const p=elip(0.1,0.5,0.42,0x9c7a5a,0,H+H*0.52,-L*0.38+i*L*0.19);
  p.rotation.x=-0.25;g.add(p);
 }
 if(o.espinhos)for(let i=0;i<7;i++){
  const e=cone(0.11,0.55,o.espinhos,0,H+H*0.55,-L*0.42+i*L*0.14);
  e.rotation.x=-0.4;g.add(e);
 }
 if(o.asa){
  const wings=[];
  for(const sd of[-1,1]){
   const w=new THREE.Group();w.position.set(0.32*W*sd,H+0.42,L*0.08);
   // asa modelada: membrana achatada + ossos/dedos
   const membrana=elip(2.0,0.06,0.95,0,1.95*sd,0,-0.25,matCor2);
   w.add(membrana);
   const ponta=elip(1.15,0.045,0.6,0,3.6*sd,-0.06,-0.55,matCor2);
   ponta.rotation.y=0.35*sd;w.add(ponta);
   const braco=cyl(0.07,0.11,2.1,0,1.0*sd,0.06,0.28,matCorpo);
   braco.rotation.z=Math.PI/2*sd;w.add(braco);
   for(let j=0;j<3;j++){
    const dedo=cyl(0.025,0.04,1.7-j*0.35,0,(1.7+j*0.75)*sd,0.02,-0.35-j*0.28,matCorpo);
    dedo.rotation.z=Math.PI/2*sd;dedo.rotation.y=(0.5+j*0.22)*sd;w.add(dedo);
   }
   g.add(w);wings.push(w);
  }
  g.userData.wings=wings;
 }
 g.userData.legs=legs;g.userData.head=head;g.userData.tail=tail;g.userData.jaw=jaw;
 g.userData.eyes=olhos;g.userData.headY=H+0.42;g.userData.headZ=L*0.66;
 return g;
}

/* T-Rex modelado a partir do codigo que o Adao mandou (referencia em
   modelos/t-rex-codigo.html), adaptado ao sistema de criaturas/animacoes:
   torso/peito/barriga/quadril em elipsoides, pescoco, cabeca com focinho,
   mandibula, olhos com pupila, dentes em cones, cauda em 7 segmentos
   afunilando, bracinhos de dois dedos, pernas com coxa/canela/pe de 3 dedos
   com garras e espinhos nas costas. Geometrias/materiais compartilhados. */
function modeloTrex(){
 const g=new THREE.Group();
 const matCorpo=texMat('escamas',0x5d6e46,2,true);
 const matCor2=texMat('escamas',0x46543a,2,true);
 const matClaro=mat(0xd8c9a3);
 // quadril, torso inclinado pra frente, peito e barriga clara
 const quadril=elip(0.78,0.82,1.05,0,0,2.18,-0.35,matCorpo);g.add(quadril);
 const torso=new THREE.Group();torso.position.set(0,2.42,0.25);torso.rotation.x=0.42;g.add(torso);
 torso.add(elip(0.72,0.78,1.15,0,0,0.1,0.35,matCorpo));            // torso
 torso.add(elip(0.66,0.7,0.72,0,0,0.28,1.05,matCorpo));            // peito
 torso.add(elip(0.56,0.6,0.95,0,0,-0.42,0.62,matClaro));           // barriga
 const listra=elip(0.2,0.24,1.35,0,0,0.72,0.3,matCor2);torso.add(listra); // listra dorsal
 // manchas nas laterais do torso
 const Rm=_rng(0x7e57);
 for(let i=0;i<6;i++){const sd=i%2?1:-1;
  const m=elipLow(0.06,0.2+Rm()*0.22,0.3+Rm()*0.4,0,sd*0.7,(Rm()-0.3)*0.7,Rm()*1.3-0.2,matCor2);
  torso.add(m)}
 // espinhos nas costas, do pescoco ate a cauda
 for(let i=0;i<7;i++){
  const e=cone(0.13,0.52-i*0.03,0x3c4a30,0,3.28-i*0.17,1.15-i*0.52);
  e.rotation.x=-0.45;g.add(e);
 }
 // pescoco grosso ligando peito e cabeca
 const pescoco=cyl(0.42,0.62,1.25,0,0,3.02,1.55,matCorpo);
 pescoco.rotation.x=1.02;g.add(pescoco);
 g.add(elip(0.44,0.4,0.55,0,0,2.78,1.28,matClaro));                // garganta clara
 // cabeca grande com focinho, sobrancelha, olhos com pupila e dentes
 const head=new THREE.Group();head.position.set(0,3.32,2.18);
 head.add(elip(0.52,0.55,0.78,0,0,0.08,-0.18,matCorpo));           // cranio
 const focinho=cyl(0.3,0.5,1.35,0,0,-0.08,0.62,matCor2);
 focinho.rotation.x=Math.PI/2-0.06;focinho.scale.x=0.82;head.add(focinho);
 head.add(elip(0.3,0.24,0.34,0,0,-0.02,1.28,matCor2));            // ponta do focinho
 for(const sd of[-1,1]){
  head.add(elipLow(0.07,0.05,0.1,0x2b2b2b,0.17*sd,0.16,1.34));    // narina
  const sobr=elip(0.2,0.13,0.34,0,0.4*sd,0.42,0.22,matCor2);      // sobrancelha ossea
  sobr.rotation.z=-0.25*sd;head.add(sobr);
 }
 const olhos=new THREE.Group();
 for(const sd of[-1,1]){
  olhos.add(elip(0.13,0.14,0.13,0xd8a028,0.46*sd,0.24,0.3));      // iris ambar
  olhos.add(elipLow(0.055,0.1,0.055,0x101010,0.55*sd,0.24,0.36)); // pupila
  const brilho=elipLow(0.03,0.03,0.03,0xffffff,0.56*sd,0.32,0.42);
  brilho.material=basicMat(0xffffff);olhos.add(brilho);
 }
 head.add(olhos);
 // dentes superiores em cones, dos dois lados
 for(let i=0;i<8;i++)for(const sd of[-1,1]){
  const d=cone(0.05,0.3-(i>5?0.1:0),0xf5eeda,0.3*sd,-0.42,1.32-i*0.21);
  d.rotation.x=Math.PI;head.add(d);
 }
 // mandibula com dentes pra cima (abre no rugido/mordida)
 const jaw=new THREE.Group();jaw.position.set(0,-0.38,-0.3);
 jaw.add(elip(0.36,0.2,0.95,0,0,-0.1,0.72,matCor2));
 jaw.add(elip(0.28,0.13,0.7,0,0,0.02,0.78,mat(0x9e4a3a)));         // lingua/boca
 for(let i=0;i<7;i++)for(const sd of[-1,1])
  jaw.add(cone(0.042,0.22,0xf5eeda,0.26*sd,0.08,1.42-i*0.2));
 head.add(jaw);g.add(head);
 // bracinhos curtos de dois dedos, pendurados no peito
 const arms=[];
 for(const sd of[-1,1]){
  const arm=new THREE.Group();arm.position.set(0.58*sd,2.62,1.18);
  arm.add(membro(0.14,0.1,0.42,0,matCor2));                        // braco
  const ante=membro(0.09,0.065,0.36,0,matCor2);
  ante.position.set(0,-0.42,0.1);ante.rotation.x=-0.7;arm.add(ante);
  for(const dd of[-1,1]){                                          // dois dedos com garra
   const dedo=cone(0.045,0.24,0x3a352c,0.07*dd,-0.68,0.34);
   dedo.rotation.x=2.4;arm.add(dedo);
  }
  arm.rotation.x=-0.35;g.add(arm);arms.push(arm);
 }
 // pernas fortes: coxa, canela e pe de 3 dedos com garras (pivo no quadril)
 const legs=[];
 for(const sd of[-1,1]){
  const leg=new THREE.Group();leg.position.set(0.56*sd,2.05,-0.3);
  leg.add(membro(0.42,0.26,1.05,0,matCorpo));                      // coxa
  const canela=membro(0.24,0.15,0.95,0,matCor2);
  canela.position.set(0,-1.05,0.06);leg.add(canela);
  leg.add(elip(0.24,0.14,0.42,0,0,-2.0,0.18,matCor2));            // pe
  for(const dd of[-1,0,1]){                                        // 3 dedos com garra
   const dedo=cyl(0.07,0.1,0.44,0,0.2*dd,-2.04,0.52,matCor2);
   dedo.rotation.x=Math.PI/2;dedo.rotation.y=0.4*dd;leg.add(dedo);
   const garra=cone(0.06,0.3,0x3a352c,0.32*dd,-2.06,0.82);
   garra.rotation.x=1.85;garra.rotation.y=0.4*dd;leg.add(garra);
  }
  g.add(leg);legs.push(leg);
 }
 // cauda em 7 segmentos afunilando, equilibrando o corpo
 const tail=new THREE.Group();tail.position.set(0,2.3,-1.15);
 let tz=0,ty=0,tr=0.52;
 for(let i=0;i<7;i++){
  const segLen=0.78-i*0.055;
  const seg=cyl(tr*0.72,tr,segLen,0,0,ty,tz-segLen/2,i%2?matCor2:matCorpo);
  seg.rotation.x=Math.PI/2+(i<2?0.16:-0.05);
  tail.add(seg);
  if(i<4){const e=cone(0.1,0.34,0x3c4a30,0,ty+tr+0.08,tz-segLen/2);
   e.rotation.x=-0.5;tail.add(e)}
  tz-=segLen*0.95;ty+=i<2?-0.1:0.045;tr*=0.76;
 }
 g.add(tail);
 g.userData.legs=legs;g.userData.arms=arms;g.userData.head=head;
 g.userData.tail=tail;g.userData.jaw=jaw;g.userData.eyes=olhos;
 g.userData.torso=torso;g.userData.headY=3.32;g.userData.headZ=2.18;
 return g;
}

/* Giganotossauro: modelo .glb enviado pelo Adao (modelos/giganotosaurus.glb),
   embutido em base64 em js/giganotosaurus.js para o .exe funcionar offline.
   O arquivo e uma malha unica texturizada (15 mil vertices, texturas diffuse/
   ORM/normal embutidas), SEM animacoes e sem ossos: a animacao e por codigo
   (balanco do corpo, respiracao, rugido e avanco da mordida). Se algo falhar
   ao carregar, cai para o modelo por codigo e o jogo nunca quebra. */
let _gigaCache=null;
function carregarGiganotosauro(){
 if(_gigaCache)return _gigaCache;
 const b64=window.GIGANOTOSAURUS_GLB_B64;
 if(!b64)throw new Error('modelo embutido ausente');
 const bin=atob(b64),buf=new ArrayBuffer(bin.length),u8=new Uint8Array(buf);
 for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const dv=new DataView(buf);
 if(dv.getUint32(0,true)!==0x46546C67)throw new Error('glb invalido');
 const jlen=dv.getUint32(12,true);
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jlen)));
 const boff=20+jlen+8; // inicio do chunk BIN
 const acc=i=>{const a=gltf.accessors[i],bv=gltf.bufferViews[a.bufferView];
   const comp={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType];
   const ncomp={SCALAR:1,VEC2:2,VEC3:3}[a.type];
   return new comp(buf,boff+(bv.byteOffset||0)+(a.byteOffset||0),a.count*ncomp)};
 const prim=gltf.meshes[0].primitives[0];
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(acc(prim.attributes.POSITION),3));
 if(prim.attributes.NORMAL!==undefined)
  geo.setAttribute('normal',new THREE.BufferAttribute(acc(prim.attributes.NORMAL),3));
 if(prim.attributes.TEXCOORD_0!==undefined)
  geo.setAttribute('uv',new THREE.BufferAttribute(acc(prim.attributes.TEXCOORD_0),2));
 if(prim.indices!==undefined)geo.setIndex(new THREE.BufferAttribute(acc(prim.indices),1));
 geo.computeBoundingBox();
 const tex=i=>{const img=gltf.images[gltf.textures[i].source],bv=gltf.bufferViews[img.bufferView];
   const blob=new Blob([new Uint8Array(buf,boff+(bv.byteOffset||0),bv.byteLength)],
     {type:img.mimeType||'image/jpeg'});
   const t=new THREE.TextureLoader().load(URL.createObjectURL(blob));
   t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 const matGiga=new THREE.MeshStandardMaterial({map:tex(0),normalMap:tex(2),
   roughnessMap:tex(1),roughness:1,metalness:0}); // metalness 0: sem envmap nao fica preto
 if(matGiga.map.colorSpace!==undefined)matGiga.map.colorSpace=THREE.SRGBColorSpace;
 else if(matGiga.map.encoding!==undefined)matGiga.map.encoding=THREE.sRGBEncoding;
 _gigaCache={geo,mat:matGiga};
 return _gigaCache;
}
function modeloGiganotosauro(){
 try{
  const {geo,mat:matGiga}=carregarGiganotosauro();
  const g=new THREE.Group();
  const corpo=new THREE.Group(); // animacao por codigo mexe aqui
  const mesh=new THREE.Mesh(geo,matGiga);
  mesh.castShadow=true;mesh.receiveShadow=true;
  // modelo original: 1,90 de comprimento, 1,23 de altura, pes em y=-0,62, cabeca em +Z
  mesh.scale.setScalar(3.0);mesh.position.y=0.62*3.0;
  corpo.add(mesh);g.add(corpo);
  g.userData.gigaBody=corpo;g.userData.legs=[];g.userData.headY=3.55;g.userData.headZ=2.6;
  return g;
 }catch(e){console.warn('Giganotossauro .glb falhou, usando modelo por codigo:',e);
  return modeloTrex()}
}
const SPECIES={
 dodo:{nome:'Dodô',hp:35,vel:2.2,dano:0,xp:8,domavel:true,passivo:true,escala:0.55,
   modelo:()=>quadruped({cor:0x8d9db6,cor2:0x6b7c99,compr:1.0,altura:0.75,larg:0.8,bico:true}),
   drops:{carne:2,fruta:1},comida:'fruta'},
 parassauro:{escamas:true,nome:'Parassaurolofo',hp:180,vel:4.2,dano:6,xp:35,domavel:true,passivo:true,escala:1.25,
   modelo:()=>quadruped({cor:0x7a9e43,cor2:0x5d7d33,compr:3.4,altura:1.7,larg:1.1,crista:0xd84315}),
   drops:{carne:6,couro:4},comida:'fruta'},
 raptor:{escamas:true,nome:'Velociraptor',hp:150,vel:8.5,dano:16,xp:55,domavel:true,escala:0.95,montavel:true,
   modelo:()=>quadruped({cor:0xa9713c,cor2:0x8a5a2b,compr:2.6,altura:1.25,larg:0.8,crista:0x5d4037,presas:true,espinhos:0x5d4037}),
   drops:{carne:5,couro:3},comida:'carne'},
 triceratops:{escamas:true,nome:'Triceratops',hp:420,vel:4.6,dano:24,xp:90,domavel:true,escala:1.5,
   modelo:()=>quadruped({cor:0x6d8a5a,cor2:0x55703f,compr:3.8,altura:1.8,larg:1.5,chifres:true,folho:true}),
   drops:{carne:10,couro:8},comida:'fruta'},
 pteranodonte:{escamas:true,nome:'Pteranodonte',hp:120,vel:11,dano:10,xp:60,domavel:true,escala:0.9,voa:true,montavel:true,
   modelo:()=>quadruped({cor:0xb08968,cor2:0x8a6a4a,compr:1.8,altura:0.9,larg:0.7,bico:true,asa:true,crista:0xd84315}),
   drops:{carne:4,couro:2},comida:'carne'},
 trex:{escamas:true,nome:'T-Rex',hp:950,vel:6.4,dano:45,xp:300,escala:2.5,
   modelo:()=>modeloTrex(), // modelo do codigo que o Adao mandou, adaptado
   drops:{carne:20,couro:12,osso:4}},
 giganotossauro:{nome:'Giganotossauro',hp:1450,vel:5.7,dano:58,xp:460,escala:2.85,barY:3.95,
   modelo:()=>modeloGiganotosauro(), // .glb enviado pelo Adao, maior que o T-Rex
   drops:{carne:26,couro:16,osso:6}},
 lobo:{nome:'Lobo',hp:90,vel:7.5,dano:13,xp:35,domavel:true,escala:0.8,
   modelo:()=>quadruped({cor:0x9e9e9e,cor2:0x757575,compr:1.7,altura:0.95,larg:0.75,orelhas:true,presas:true}),
   drops:{carne:3,couro:2},comida:'carne'},
 cavalo:{nome:'Cavalo',hp:170,vel:9.5,dano:0,xp:40,domavel:true,passivo:true,escala:1.1,montavel:true,
   modelo:()=>quadruped({cor:0x795548,cor2:0x5d4037,compr:2.4,altura:1.55,larg:0.9,crina:true,orelhas:true}),
   drops:{carne:6,couro:5},comida:'fruta'},
 goblin:{nome:'Goblin',hp:70,vel:5.4,dano:10,xp:30,escala:0.8,
   modelo:()=>humanoid(0x558b2f,0x7cb342,g=>{for(const sd of[-1,1]){const o=cone(0.11,0.62,0x7cb342,0.4*sd,2.1,0);o.rotation.z=-1.15*sd;g.add(o)}}),
   drops:{madeira:4,fruta:2}},
 esqueleto:{nome:'Esqueleto Arqueiro',hp:95,vel:4.4,dano:14,xp:45,escala:1,atira:true,
   modelo:()=>humanoid(0xe8e4d8,0xf5f1e0),drops:{osso:3,flecha:6}},
 zumbi:{nome:'Zumbi',hp:130,vel:3.4,dano:15,xp:40,escala:1,
   modelo:()=>humanoid(0x33691e,0x8bc34a),drops:{carne:2,osso:1}},
 bruxa:{nome:'Bruxa',hp:120,vel:4.2,dano:18,xp:70,escala:1,atira:true,magia:0xaa33ff,
   modelo:()=>humanoid(0x4a148c,0xd7a98c,g=>{const aba=cyl(0.62,0.66,0.07,0x311b5e,0,2.32,0);g.add(aba);const chapeu=cone(0.42,1.0,0x311b5e,0,2.82,0);chapeu.rotation.z=0.16;g.add(chapeu)}),
   drops:{cristal_sombra:1,pocao_vida:1}},
 alien:{nome:'Alien Caçador',hp:210,vel:6.8,dano:22,xp:110,escala:1.12,atira:true,magia:0x33ffcc,
   modelo:()=>humanoid(0x263238,0x69f0ae,g=>{const h=sph(0.42,0x69f0ae,0,2.12,0);h.scale.y=1.35;g.add(h)}),
   drops:{metal:4,cristal_raio:1}},
 drone:{nome:'Drone Alien',hp:80,vel:7.5,dano:12,xp:65,escala:0.7,voa:true,atira:true,magia:0x33ccff,
   modelo:()=>{const g=new THREE.Group();g.add(sph(0.55,0x37474f,0,1,0));
     g.add(sph(0.24,0xff2244,0,1,0.45));
     const r=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.09,8,24),mat(0x90a4ae));
     r.rotation.x=Math.PI/2;r.position.y=1;g.add(r);g.userData.wings=[r];return g},
   drops:{metal:3,cristal_raio:1}},
 estegossauro:{escamas:true,nome:'Estegossauro',hp:520,vel:3.8,dano:20,xp:110,domavel:true,passivo:true,escala:1.55,
   modelo:()=>quadruped({cor:0x7d8c5c,cor2:0x5f6e44,compr:4.0,altura:1.9,larg:1.4,placas:true}),
   drops:{carne:12,couro:9},comida:'fruta'},
 anquilossauro:{escamas:true,nome:'Anquilossauro',hp:650,vel:3.4,dano:28,xp:130,domavel:true,passivo:true,escala:1.45,
   modelo:()=>quadruped({cor:0x8a7a5a,cor2:0x6e6046,compr:3.6,altura:1.5,larg:1.7,placas:true,clava:true}),
   drops:{carne:12,couro:10,metal:2},comida:'fruta'},
 dilofossauro:{escamas:true,nome:'Dilofossauro',hp:110,vel:6.2,dano:12,xp:55,domavel:true,escala:0.85,atira:true,magia:0x66ff33,
   modelo:()=>quadruped({cor:0x9e7b4f,cor2:0x7a5c36,compr:2.2,altura:1.15,larg:0.75,crista:0x66bb33}),
   drops:{carne:4,couro:3,cristal_veneno:1},comida:'carne'},
 argentavis:{escamas:true,nome:'Argentavis',hp:220,vel:13,dano:16,xp:95,domavel:true,escala:1.25,voa:true,montavel:true,
   modelo:()=>quadruped({cor:0x6d5a4a,cor2:0xf0e6d2,compr:2.2,altura:1.1,larg:0.85,bico:true,asa:true,orelhas:true}),
   drops:{carne:6,couro:3},comida:'carne'},
 tartaruga:{escamas:true,nome:'Tartaruga Gigante',hp:480,vel:2.4,dano:8,xp:80,domavel:true,passivo:true,escala:1.5,montavel:true,
   modelo:()=>quadruped({cor:0x4e7a52,cor2:0x3a5f3e,compr:3.0,altura:1.15,larg:1.9,casco:true}),
   drops:{carne:8,couro:6},comida:'fruta'},
 urso:{nome:'Urso',hp:340,vel:6.6,dano:26,xp:100,escala:1.3,
   modelo:()=>quadruped({cor:0x5d4037,cor2:0x4a322a,compr:2.8,altura:1.6,larg:1.25,orelhas:true,presas:true}),
   drops:{carne:10,couro:8}},
 orc:{nome:'Orc',hp:190,vel:5.0,dano:20,xp:75,escala:1.18,
   modelo:()=>humanoid(0x4e5d3a,0x6b8e4e,g=>{g.add(elip(0.5,0.34,0.34,0x37474f,0,1.52,0));for(const sd of[-1,1]){const pr=cone(0.05,0.3,0xf5eeda,0.13*sd,1.82,0.26);g.add(pr)}}),
   drops:{metal:3,carne:3}},
 troll:{nome:'Troll',hp:560,vel:3.9,dano:34,xp:180,escala:1.9,
   modelo:()=>humanoid(0x546e7a,0x78909c,g=>{g.add(sph(0.5,0x78909c,0,2.05,0))}),
   drops:{pedra:8,metal:4,cristal_terra:1}},
 robo:{nome:'Robô Sentinela',hp:300,vel:4.6,dano:24,xp:150,escala:1.25,atira:true,magia:0xff3344,
   modelo:()=>humanoid(0x455a64,0x90a4ae,g=>{const olho=elip(0.13,0.13,0.08,0xff2244,0,2.06,0.27);olho.material=new THREE.MeshBasicMaterial({color:0xff2244});g.add(olho);g.add(elip(0.52,0.42,0.36,0x607d8b,0,1.34,0));g.add(cyl(0.02,0.02,0.55,0x90a4ae,0.2,2.55,0));g.add(elip(0.06,0.06,0.06,0xff2244,0.2,2.85,0))}),
   drops:{metal:8,cristal_raio:2}},
 dragao_fogo:{escamas:true,nome:'Dragão de Fogo',hp:780,vel:10.5,dano:36,xp:420,escala:2.1,voa:true,atira:true,magia:0xff5522,
   modelo:()=>quadruped({cor:0xb03a2e,cor2:0x7e241a,compr:4.6,altura:1.9,larg:1.25,asa:true,chifres:true,crista:0xff9800,presas:true,espinhos:0xff9800,ferrao:true}),
   drops:{carne:14,couro:10,cristal_fogo:3}},
 golem:{nome:'Golem de Pedra',hp:720,vel:3.1,dano:36,xp:240,escala:1.75,
   modelo:()=>humanoid(0x757575,0x9e9e9e,g=>{
     g.add(sph(0.55,0x616161,-0.62,1.78,0));g.add(sph(0.55,0x616161,0.62,1.78,0));
     g.add(sph(0.16,0xffcc33,0,2.0,0.3))}),
   drops:{pedra:14,metal:5,cristal_terra:1}},
 slime:{nome:'Slime',hp:85,vel:4.6,dano:11,xp:38,escala:0.9,
   modelo:()=>{const g=new THREE.Group();
     const corpo=sph(0.85,0x4caf50,0,0.72,0);corpo.scale.y=0.82;g.add(corpo);
     const eyes=box(0.42,0.1,0.04,0x123312,0,0.92,0.8);g.add(eyes);
     g.add(box(0.24,0.06,0.04,0x1b5e20,0,0.62,0.84));
     g.userData.slimeBody=corpo;g.userData.eyes=eyes;g.userData.legs=[];return g},
   drops:{fruta:3,cristal_natureza:1}},
 vampiro:{nome:'Vampiro',hp:260,vel:5.8,dano:24,xp:170,escala:1.08,
   modelo:()=>{const g=new THREE.Group();
     const hum=humanoid(0x212121,0xf3e5d8,gg=>{
       const capa=elip(0.58,0.85,0.09,0x7f0000,0,1.15,-0.36);gg.add(capa);
       gg.add(cone(0.07,0.3,0xffffff,-0.1,1.72,0.3));gg.add(cone(0.07,0.3,0xffffff,0.1,1.72,0.3))});
     const bat=new THREE.Group();bat.position.y=1.7;bat.visible=false;
     bat.add(sph(0.34,0x2b2b3a,0,0,0));bat.add(sph(0.24,0x3a3a4d,0,0.12,0.3));
     const wings=[];
     for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(0.22*sd,0.12,0);
       w.add(box(1.35,0.05,0.62,0x23232f,0.68*sd,0,-0.08));bat.add(w);wings.push(w)}
     g.add(hum,bat);
     g.userData.legs=hum.userData.legs;g.userData.arms=hum.userData.arms;
     g.userData.head=hum.userData.head;g.userData.eyes=hum.userData.eyes;
     g.userData.mouth=hum.userData.mouth;g.userData.wings=wings;
     g.userData.morphHum=hum;g.userData.morphBat=bat;return g},
   drops:{cristal_sombra:1,pocao_vida:1,osso:2}},
 rei_esqueleto:{nome:'👑 Rei Esqueleto',hp:850,vel:4.8,dano:32,xp:500,escala:1.65,boss:true,atira:true,magia:0xbb66ff,
   modelo:()=>humanoid(0x263238,0xf5f1e0,g=>{g.add(cone(0.42,0.55,0xffc107,0,2.55,0));
     g.add(elip(0.56,0.78,0.09,0x6a1b9a,0,1.2,-0.34))}),
   drops:{osso:10,cristal_sombra:2,metal:8,pocao_vida:2}}};
function spawnCreature(tipo,x,z,opts={}){
 const s=SPECIES[tipo];
 _escamasAtual=!!s.escamas;
 const g=s.modelo();_escamasAtual=false;
 g.scale.setScalar(s.escala*(opts.escalaMul||1)*rand(0.92,1.09)); // cada individuo com seu tamanho
 const y=s.voa?groundY(x,z)+rand(7,13):groundY(x,z);
 g.position.set(x,y,z);g.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(g);
 // barra de vida
 const bg=new THREE.Mesh(geoBox(1.6,0.2,0.02),basicMat(0x222222));
 const fg=new THREE.Mesh(geoBox(1.54,0.14,0.03),new THREE.MeshBasicMaterial({color:0x44dd55}));
 const barY=s.barY||2.9;bg.position.y=barY;fg.position.set(0,barY,0.01);g.add(bg,fg);
 const sombra=new THREE.Mesh(spawnCreature._shadowGeo||
   (spawnCreature._shadowGeo=new THREE.CircleGeometry(1.15,18)),
   spawnCreature._shadowMat||(spawnCreature._shadowMat=
   new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false})));
 sombra.rotation.x=-Math.PI/2;sombra.position.y=0.06;g.add(sombra);
 const c={tipo,s,group:g,pos:g.position,hp:s.hp*(opts.hpMul||1),maxhp:s.hp*(opts.hpMul||1),
   yaw:rand(0,6.3),state:'vagar',t:rand(0,3),atkT:0,torpor:0,torporMax:s.hp*0.9,
   desmaiado:false,domado:false,doma:0,nome:s.nome,seguir:true,freezeT:0,burnT:0,bar:fg,barBg:bg,
   home:{x,z},voaY:y,animT:rand(0,9),sombra,poisonT:0,aliado:false,
   bebe:!!opts.bebe,mae:null,dying:false,deathT:0,dropped:false,biteT:0,roarT:0,roarCd:rand(2,7),
   hurtT:0,grazeT:rand(1,5),sleepT:0,happyT:rand(1,3),fleeT:0,fleeFrom:null,chargeT:0,stepPh:0,
   stepSin:0,animAcc:rand(0,0.1),prevY:y,vy:0,morphT:rand(4,8),bat:false,fadeT:rand(2,5),hopT:rand(0,6.3),
   bossShown:false,aggro:false,moving:false,tx:undefined,tz:undefined};
 if(tipo==='alien'){c.mats=[];g.traverse(m=>{if(m.material){m.material=m.material.clone();
   m.material.transparent=true;c.mats.push(m.material)}})}
 creatures.push(c);if(s.boss)boss=c;return c;
}
function scatterSpawn(tipo,n,centro,raio){
 for(let i=0;i<n;i++){
  let x,z,y,tries=0;
  do{const a=rand(0,6.3),r=rand(6,raio);
     x=(centro?centro[0]:0)+Math.cos(a)*r;z=(centro?centro[1]:0)+Math.sin(a)*r;
     y=groundY(x,z);tries++}while((y<1.2)&&tries<40);
  spawnCreature(tipo,x,z);
 }
}
function spawnCreatures(){
 scatterSpawn('dodo',10,[0,150],55);
 scatterSpawn('parassauro',7,[-40,60],80);
 scatterSpawn('cavalo',5,[-70,110],50);
 scatterSpawn('raptor',6,[50,40],80);
 scatterSpawn('triceratops',4,[-90,-20],60);
 scatterSpawn('pteranodonte',5,[80,120],70);
 scatterSpawn('lobo',6,[-30,-60],70);
 spawnCreature('trex',40,-80);
 spawnCreature('giganotossauro',62,-118); // predador gigante, longe da praia inicial
 scatterSpawn('goblin',7,[-100,-70],55);
 scatterSpawn('esqueleto',5,[-115,-95],45);
 scatterSpawn('zumbi',6,[20,-40],80);
 scatterSpawn('bruxa',2,[-140,30],40);
 scatterSpawn('alien',5,[95,-45],42);
 scatterSpawn('drone',4,[95,-45],50);
 scatterSpawn('estegossauro',4,[-60,20],70);
 scatterSpawn('anquilossauro',3,[70,-10],60);
 scatterSpawn('dilofossauro',5,[30,80],65);
 scatterSpawn('argentavis',3,[-90,140],60);
 scatterSpawn('tartaruga',3,[45,-15],35);
 scatterSpawn('urso',3,[-110,60],50);
 scatterSpawn('orc',5,[-85,-45],50);
 spawnCreature('troll',-95,-85);
 scatterSpawn('robo',3,[110,-30],40);
 spawnCreature('dragao_fogo',150,-95);
 spawnCreature('rei_esqueleto',-120,-96);
 scatterSpawn('golem',2,[-105,-80],42);
 scatterSpawn('slime',6,[42,48],34);
 scatterSpawn('vampiro',2,[-130,-70],38);
 // bebes seguindo a mae (tropecando atras dela)
 for(const [tipo,n] of [['dodo',3],['parassauro',2],['cavalo',1]]){
  const adultos=creatures.filter(c=>c.tipo===tipo&&!c.bebe);
  for(let i=0;i<n&&adultos.length;i++){
   const mae=adultos[i%adultos.length];
   const b=spawnCreature(tipo,mae.pos.x+rand(-3,3),mae.pos.z+rand(-3,3),
     {bebe:true,escalaMul:0.45,hpMul:0.35});
   b.mae=mae;b.nome='Bebê '+SPECIES[tipo].nome;b.home={x:mae.pos.x,z:mae.pos.z};
  }
 }
}
function spawnNPCs(){
 const nomes=['Luna Caçadora','Bruno Ferreiro','Sofia Maga','Kai Domador','Rex Explorador'];
 const cores=[0x7b1fa2,0x5d4037,0x1565c0,0x2e7d32,0xad1457];
 nomes.forEach((n,i)=>{
  const cabelos=[0x241812,0x6d4c41,0xd7a94a,0x1a1a1a,0x8d3b1f];
  const g=humanoid(cores[i],0xe0ac84,gg=>{
   const cab=elip(0.3,0.26,0.31,cabelos[i],0,0.15,-0.05);gg.userData.head.add(cab);
   if(i%2===0)gg.userData.head.add(elip(0.28,0.42,0.12,cabelos[i],0,-0.22,-0.24)); // cabelo comprido
  });
  const x=rand(-30,30),z=rand(110,160);g.position.set(x,groundY(x,z),z);scene.add(g);
  npcs.push({nome:n,group:g,pos:g.position,yaw:rand(0,6.3),t:rand(0,4),animT:rand(0,9)});
 });
}
const VESTIMENTAS={palha:{item:'roupa_palha',nome:'Roupa de Palha',defesa:10,cor:0xc9a44c,cor2:0xa9822f},
 couro:{item:'armadura_couro',nome:'Armadura de Couro',defesa:25,cor:0x7a4a26,cor2:0x5d3719},
 ferro:{item:'armadura_ferro',nome:'Armadura de Ferro',defesa:45,cor:0x9fb4c0,cor2:0x607d8b}};
function vestimentaAtual(){
 if(P.vestimenta&&VESTIMENTAS[P.vestimenta]&&(P.inv[VESTIMENTAS[P.vestimenta].item]||0)>0)return P.vestimenta;
 return null;
}
function equiparVestimenta(tipo){
 P.vestimenta=(P.vestimenta===tipo)?null:tipo;
 atualizarRoupaJogador();updateHUD();
 toast(P.vestimenta?('Vestiu: '+VESTIMENTAS[P.vestimenta].nome):'Tirou a roupa/armadura.');
}
function atualizarRoupaJogador(){
 const g=P.group;if(!g||!g.userData.roupa)return;
 const tipo=vestimentaAtual(),r=g.userData.roupa;
 r.grupo.visible=!!tipo;
 if(tipo){
  const v=VESTIMENTAS[tipo];
  const metal=tipo==='ferro';
  if(tipo==='couro'){ // textura de couro enviada pelo Adao (v0.12), material em cache
   if(!atualizarRoupaJogador._couro){
    atualizarRoupaJogador._couro=texMat('couro',0xcfa87f,2,true);
    atualizarRoupaJogador._couro2=texMat('couro',0x8a6a4d,2,true); // pecas secundarias tingidas
   }
   for(const m of r.pecas)m.material=atualizarRoupaJogador._couro;
   for(const m of r.pecas2)m.material=atualizarRoupaJogador._couro2;
  }else{
   for(const m of r.pecas)m.material=matPBR(v.cor,metal?0.32:0.82,metal?0.85:0);
   for(const m of r.pecas2)m.material=matPBR(v.cor2,metal?0.38:0.88,metal?0.8:0);
  }
  r.capacete.visible=tipo==='ferro';
 }
 if(r.membros)for(const m of r.membros)m.visible=!!tipo;
 if(!tipo&&r.capacete)r.capacete.visible=false;
 // censura: folha/pano so aparece sem roupa e com a opcao ligada
 if(g.userData.censura)g.userData.censura.visible=censura&&!tipo;
 if(g.userData.intimas)g.userData.intimas.visible=!tipo;
}
function makePlayer(){
 const pele=0xc98a5e,peleEscura=0xa96f45;
 const g=humanoid(pele,pele,gg=>{
  // nasce sem vestimenta, estilo Ark: corpo nu adulto simples (low-poly, sem detalhe pornografico)
  gg.userData.torso.traverse(m=>{if(m.material)m.material=matPBR(pele,0.55,0)}); // pele com leve brilho
  if(gg.userData.quadril)gg.userData.quadril.material=mat(pele);
  for(const leg of gg.userData.legs)leg.traverse(m=>{if(m.material)m.material=mat(pele)});
  for(const arm of gg.userData.arms)arm.traverse(m=>{if(m.material)m.material=mat(pele)});
  // cabelo curto modelado
  const cabelo=elip(0.29,0.24,0.3,0x241812,0,0.16,-0.05);gg.userData.head.add(cabelo);
  const intimas=new THREE.Group();
  // partes intimas masculinas simples: volume pequeno na frente do quadril
  const membro=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.34,7),mat(peleEscura));
  membro.position.set(0,0.66,0.27);membro.rotation.x=0.45;intimas.add(membro);
  intimas.add(sph(0.1,peleEscura,-0.1,0.72,0.23));
  intimas.add(sph(0.1,peleEscura,0.1,0.72,0.23));
  // bumbum simples atras
  intimas.add(sph(0.19,pele,-0.17,0.82,-0.2));
  intimas.add(sph(0.19,pele,0.17,0.82,-0.2));
  gg.add(intimas);gg.userData.intimas=intimas;
  // censura opcional: folha na frente e pano atras
  const cen=new THREE.Group();
  const folha=cone(0.34,0.62,0x2e7d32,0,0.66,0.3);folha.rotation.x=Math.PI;folha.scale.z=0.35;cen.add(folha);
  cen.add(elip(0.38,0.34,0.12,0x6d4c41,0,0.78,-0.34));
  cen.visible=false;gg.add(cen);gg.userData.censura=cen;
  // roupa/armadura por cima (some quando tira)
  const roupa=new THREE.Group(),pecas=[],pecas2=[],membros=[];
  const peitoral=cyl(0.37,0.3,0.92,0xc9a44c,0,1.28,0);peitoral.scale.z=0.74;
  roupa.add(peitoral);pecas.push(peitoral);
  const ombreiras=elip(0.52,0.22,0.3,0xc9a44c,0,1.68,0);roupa.add(ombreiras);pecas.push(ombreiras);
  const cinto=cyl(0.35,0.37,0.2,0xa9822f,0,0.82,0);cinto.scale.z=0.78;roupa.add(cinto);pecas2.push(cinto);
  const saia=cyl(0.34,0.46,0.46,0xc9a44c,0,0.56,0);saia.scale.z=0.8;roupa.add(saia);pecas.push(saia);
  for(const leg of gg.userData.legs){
   const calca=cyl(0.19,0.13,0.86,0xa9822f,0,-0.42,0);calca.visible=false;
   leg.add(calca);pecas2.push(calca);membros.push(calca);
  }
  for(const arm of gg.userData.arms){
   const manga=cyl(0.17,0.13,0.52,0xc9a44c,0,-0.24,0);manga.visible=false;
   arm.add(manga);pecas.push(manga);membros.push(manga);
  }
  const capacete=elip(0.33,0.3,0.34,0x9fb4c0,0,0.14,0);capacete.visible=false;
  gg.userData.head.add(capacete);
  roupa.visible=false;gg.add(roupa);
  gg.userData.roupa={grupo:roupa,pecas,pecas2,capacete,membros};
 });
 g.rotation.order='YXZ';
 // arma visivel na mao direita (troca conforme a hotbar)
 const arma=new THREE.Group();arma.position.set(0,-0.82,0.1);
 const cabo=box(0.09,0.55,0.09,0x6d4c41,0,-0.1,0);arma.add(cabo);
 const lamina=box(0.07,0.95,0.2,0xcfd8dc,0,-0.72,0);arma.add(lamina);
 const cabeca=box(0.34,0.3,0.12,0x8d8d8d,0,-0.42,0);arma.add(cabeca);
 const cristal=sph(0.17,0x66ccff,0,-0.55,0);
 cristal.material=new THREE.MeshBasicMaterial({color:0x66ccff});arma.add(cristal);
 const arcoM=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.045,6,14,Math.PI),mat(0x6d4c41));
 arcoM.position.set(0,-0.45,0.12);arcoM.rotation.z=Math.PI/2;arma.add(arcoM);
 arma.rotation.x=2.6;
 g.userData.arms[1].add(arma);
 g.userData.arma=arma;g.userData.armaPartes={cabo,lamina,cabeca,cristal,arcoM};
 // escudo no braco esquerdo
 const escudo=elip(0.4,0.55,0.09,0x607d8b,0,-0.55,0.3);
 escudo.visible=false;g.userData.arms[0].add(escudo);g.userData.escudoMesh=escudo;
 // bolha do escudo magico (G)
 const bolha=new THREE.Mesh(geoSph(1.45),
   new THREE.MeshBasicMaterial({color:0x88aaff,transparent:true,opacity:0.2,depthWrite:false}));
 bolha.position.y=1.25;bolha.visible=false;g.add(bolha);g.userData.bolha=bolha;
 g.traverse(m=>{if(m.isMesh)m.castShadow=true});
 P.group=g;P.pos=g.position;P.pos.set(0,groundY(0,175),175);
 scene.add(g);atualizarRoupaJogador();
}
function updateWeaponVisual(){
 if(!P.group)return;
 const w=WEAPONS[weaponIdx],pt=P.group.userData.armaPartes;if(!pt)return;
 const tem=P.armas[w.id];
 pt.lamina.visible=tem&&(w.id==='espada'||w.id==='espada_aco');
 pt.lamina.material=mat(w.id==='espada_aco'?0xe8f4ff:0xcfd8dc);
 pt.lamina.scale.y=w.id==='espada_aco'?1.2:1;
 pt.cabeca.visible=tem&&(w.id==='machado'||w.id==='picareta'||w.id==='besta');
 pt.cristal.visible=tem&&w.id==='cajado';
 pt.arcoM.visible=tem&&(w.id==='arco'||w.id==='besta');
 pt.cabo.visible=tem;
 P.group.userData.escudoMesh.visible=(P.inv.escudo_ferro||0)>0;
}

/* ---------- inventário / crafting / construção ---------- */
function addItem(id,q=1){P.inv[id]=(P.inv[id]||0)+q;updateHUD()}
function temCusto(c){return Object.entries(c).every(([k,v])=>(P.inv[k]||0)>=v)}
function pagaCusto(c){for(const[k,v]of Object.entries(c))P.inv[k]-=v}
function craft(r){
 if(!temCusto(r.custo))return;
 pagaCusto(r.custo);
 if(WEAPONS.some(w=>w.id===r.id)){P.armas[r.id]=true;toast('Fabricou: '+r.nome)}
 else{addItem(r.id,r.qtd||1);toast('Fabricou: '+r.nome);
  const vt=Object.keys(VESTIMENTAS).find(t=>VESTIMENTAS[t].item===r.id);
  if(vt){P.vestimenta=vt;atualizarRoupaJogador();toast('Fabricou e vestiu: '+r.nome+' (clique nela no inventário pra tirar)')}}
 openPanel('inv');updateHUD();
}
function custoTxt(c){return Object.entries(c).map(([k,v])=>`${ITEMS[k]?ITEMS[k][1]:k} x${v}`).join(', ')}
function comerAnim(){P.eatT=1.0;sfx('comer');
 burst(P.pos.clone().add(new THREE.Vector3(0,1.9,0)),0xffcc88,7,1.6)}
function useItem(id){
 if(id==='pocao_vida'&&(P.inv[id]||0)>0&&P.hp<P.maxhp){P.inv[id]--;
  P.hp=Math.min(P.maxhp,P.hp+60);toast('🧪 +60 de vida')}
 else if(id==='comida'&&(P.inv[id]||0)>0){P.inv[id]--;P.fome=100;
  P.hp=Math.min(P.maxhp,P.hp+15);toast('🍗 Comeu! Fome cheia.')}
 else if(id==='fruta'&&(P.inv[id]||0)>0){P.inv[id]--;P.fome=Math.min(100,P.fome+35);
  toast('🍎 Comeu uma fruta.')}
 else return;
 comerAnim();updateHUD();openPanel('inv');
}
function openPanel(kind){
 const p=$('panel');p.classList.remove('hidden');paused=true;
 if(kind==='inv'){
  const cats=[['todos','Todos'],['recursos','Recursos'],['armas','Armas e flechas'],
   ['armaduras','Armaduras'],['comida','Comida'],['cristais','Cristais'],['base','Base']];
  const busca=invSearch.trim().toLowerCase();
  const itens=Object.entries(P.inv).filter(([k,v])=>v>0&&ITEMS[k])
   .filter(([k])=>invFilter==='todos'||itemCat(k)===invFilter)
   .filter(([k])=>!busca||ITEMS[k][1].toLowerCase().includes(busca))
   .sort((a,b)=>ITEMS[a[0]][1].localeCompare(ITEMS[b[0]][1]));
  const armasTem=WEAPONS.filter(w=>P.armas[w.id]);
  const receitas=RECIPES.map((r,i)=>[r,i])
   .filter(([r])=>!busca||r.nome.toLowerCase().includes(busca));
  p.innerHTML=`<button class="panel-x" id="panel-close" title="Fechar (Esc)">✕</button>
   <h2>🎒 Inventário — ${P.nome} (${CLASSES[P.classe].nome}, nível ${P.nivel})</h2>
   <div class="invtop">
    <div class="equip">🛡 Defesa atual: <b>-${defesaAtual()}% de dano</b><br>
     <small>${vestimentaAtual()?'👕 Vestindo: '+VESTIMENTAS[vestimentaAtual()].nome:'Sem roupa (clique numa roupa/armadura pra vestir)'}${(P.inv.escudo_ferro||0)>0?' + 🛡 Escudo de Ferro':''}</small></div>
    <input id="inv-search" type="search" placeholder="🔎 Buscar item ou receita..." value="${invSearch.replace(/"/g,'&quot;')}">
   </div>
   <div class="invfilters">${cats.map(([id,nome])=>
     `<button data-filter="${id}" class="${invFilter===id?'sel':''}">${nome}</button>`).join('')}</div>
   <div class="invgrid">${itens.length?itens.map(([k,v])=>{
     const usavel=['pocao_vida','comida','fruta'].includes(k);
     const vt=Object.keys(VESTIMENTAS).find(t=>VESTIMENTAS[t].item===k);
     const vestida=vt&&vestimentaAtual()===vt;
     return `<div class="inv ${usavel||vt?'usavel':''}" ${usavel?`data-use="${k}"`:''} ${vt?`data-vestir="${vt}"`:''}
      title="${ITEMS[k][1]} — ${itemDesc(k)}${usavel?' (clique pra usar)':vt?(vestida?' (clique pra tirar)':' (clique pra vestir)'):''}">
      <div class="ic">${ITEMS[k][0]}</div>${ITEMS[k][1]}${vestida?' ✅':''}<br><b>x${v}</b>
      <small>${itemDesc(k)}${vt?(vestida?' · vestida (clique pra tirar)':' · clique pra vestir'):''}</small></div>`}).join('')
     :'<p>Nada aqui. Colete com E perto de árvore, pedra e arbusto, ou limpe a busca/filtro.</p>'}</div>
   <h3>⚔ Armas na hotbar <small>(clique pra equipar)</small></h3>
   <div class="invfilters">${armasTem.map(w=>
     `<button data-equip="${WEAPONS.indexOf(w)}" class="${WEAPONS[weaponIdx]===w?'sel':''}">${w.ic} ${w.nome} · dano ${w.dano}</button>`).join('')}</div>
   <h2 style="margin-top:16px">🔨 Fabricação</h2>
   <div class="recipes">${receitas.length?receitas.map(([r,i])=>
     `<div class="recipe"><button data-craft="${i}" ${temCusto(r.custo)?'':'disabled'}>Fazer</button>
      <b>${r.nome}</b><br><small>${r.desc}<br>Custo: ${custoTxt(r.custo)}</small></div>`).join('')
     :'<p>Nenhuma receita com esse nome.</p>'}</div>
   <p><small>Tab/I/Esc fecha · clique em comida/poção pra usar · U usa rápido · H construir</small></p>`;
  $('panel-close').onclick=closePanel;
  p.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>craft(RECIPES[+b.dataset.craft]));
  p.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{invFilter=b.dataset.filter;openPanel('inv')});
  p.querySelectorAll('[data-use]').forEach(el=>el.onclick=()=>useItem(el.dataset.use));
  p.querySelectorAll('[data-vestir]').forEach(el=>el.onclick=()=>{equiparVestimenta(el.dataset.vestir);openPanel('inv')});
  p.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{weaponIdx=+b.dataset.equip;updateHUD();openPanel('inv')});
  const si=$('inv-search');
  si.oninput=()=>{invSearch=si.value;const pos=si.selectionStart;openPanel('inv');
   const n=$('inv-search');n.focus();n.setSelectionRange(pos,pos)};
 }else if(kind==='build'){
  const pecas=['fundacao','parede','porta','fogueira','bau'];
  p.innerHTML=`<button class="panel-x" id="panel-close" title="Fechar (Esc)">✕</button>
   <h2>🏠 Construir</h2><p>Escolha a peça; ela é colocada na sua frente.</p>
   <div class="recipes">${pecas.map(id=>
     `<div class="recipe"><button data-build="${id}" ${(P.inv[id]||0)>0?'':'disabled'}>Colocar</button>
      <b>${ITEMS[id][0]} ${ITEMS[id][1]}</b> x${P.inv[id]||0}<br><small>${itemDesc(id)}</small></div>`).join('')}</div>
   <p><small>Fabrique peças no inventário (Tab). H/Esc fecha.</small></p>`;
  $('panel-close').onclick=closePanel;
  p.querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>placeStructure(b.dataset.build));
 }
}
function closePanel(){$('panel').classList.add('hidden');paused=false}
function placeStructure(id){
 if((P.inv[id]||0)<=0)return;
 P.inv[id]--;
 const dir=new THREE.Vector3(Math.sin(camYaw),0,Math.cos(camYaw));
 const x=P.pos.x+dir.x*4,z=P.pos.z+dir.z*4,y=groundY(x,z);
 const g=new THREE.Group();
 // tabua = parede/chao de madeira enviado pelo Adao (v0.12); tronco de arvore continua casca
 if(!placeStructure._tabua){placeStructure._tabua=texMat('tabua',0xffffff,1);
  placeStructure._tabua2=texMat('tabua',0xb08a68,1,true)}
 if(id==='fundacao'){for(let i=0;i<5;i++){const tabua=new THREE.Mesh(geoBox(5,0.42,0.92),
    i%2?placeStructure._tabua:placeStructure._tabua2);tabua.position.set(0,0.24,-2+i);g.add(tabua)}}
 else if(id==='parede'){for(let i=0;i<6;i++){const prancha=new THREE.Mesh(geoBox(0.82,3.6,0.22),
    i%2?placeStructure._tabua:placeStructure._tabua2);prancha.position.set(-2.1+i*0.84,1.8,0);g.add(prancha)}
  const viga=cyl(0.16,0.16,5.2,0x6d4c41,0,3.1,0.3);viga.rotation.z=Math.PI/2;g.add(viga);
  colliders.push({x,z,r:1.6})}
 else if(id==='porta'){const folhaPorta=new THREE.Mesh(geoBox(1.7,3.1,0.2),placeStructure._tabua);
  folhaPorta.position.set(0,1.55,0);g.add(folhaPorta);
  const topo=cyl(0.95,0.95,0.3,0x5d4037,0,3.1,0);topo.rotation.x=Math.PI/2;g.add(topo);
  g.add(sph(0.12,0xffc107,0.55,1.5,0.3))}
 else if(id==='fogueira'){
  for(let i=0;i<7;i++){const a=i/7*6.28;
   g.add(elip(0.36,0.26,0.3,0x777777,Math.cos(a)*0.95,0.18,Math.sin(a)*0.95))}
  for(let i=0;i<4;i++){const a=i/4*6.28+0.4;
   const lenha=cyl(0.11,0.14,1.5,0x5d4037,Math.cos(a)*0.3,0.32,Math.sin(a)*0.3);
   lenha.rotation.set(Math.sin(a)*1.1,0,Math.cos(a)*1.1);g.add(lenha)}
  const chama=cone(0.52,1.45,0xff7722,0,0.95,0);
  chama.material=new THREE.MeshBasicMaterial({color:0xff7722,transparent:true,opacity:0.9});
  g.add(chama);
  const chama2=cone(0.3,1.0,0xffcc44,0.12,0.85,0.08);
  chama2.material=new THREE.MeshBasicMaterial({color:0xffcc44,transparent:true,opacity:0.95});
  g.add(chama2);
  const luz=new THREE.PointLight(0xff8844,1.6,18);luz.position.y=1.6;g.add(luz);
 }else if(id==='bau'){const corpoBau=new THREE.Mesh(geoBox(1.5,0.95,1),placeStructure._tabua2);
  corpoBau.position.set(0,0.48,0);g.add(corpoBau);
  const tampa=cyl(0.52,0.52,1.52,0x5d4037,0,0.95,0);tampa.rotation.z=Math.PI/2;g.add(tampa);
  g.add(elip(0.14,0.18,0.07,0xffc107,0,0.85,0.52))}
 g.position.set(x,y,z);g.rotation.y=camYaw;scene.add(g);
 aoEstrutura(x,z,id==='fundacao'?3.6:2.0);
 structures.push({id,pos:g.position,group:g,rot:camYaw});
 toast('Colocou: '+ITEMS[id][1]);closePanel();updateHUD();
}

/* ---------- HUD ---------- */
function defesaAtual(){
 let d=0;const vt=vestimentaAtual();
 if(vt)d+=VESTIMENTAS[vt].defesa;
 if((P.inv.escudo_ferro||0)>0)d+=15;
 return Math.min(60,d);
}
function updateHUD(){
 $('pname').textContent=P.nome;$('pclass').textContent=CLASSES[P.classe].nome;
 $('plevel').textContent=P.nivel;
 $('hpfill').style.width=clamp(P.hp/P.maxhp*100,0,100)+'%';
 $('hpnum').textContent=Math.ceil(P.hp)+'/'+P.maxhp;
 $('stfill').style.width=P.stam+'%';$('stnum').textContent=Math.round(P.stam);
 $('fofill').style.width=P.fome+'%';$('fonum').textContent=Math.round(P.fome);
 $('mafill').style.width=clamp(P.mana/P.maxmana*100,0,100)+'%';
 $('manum').textContent=Math.floor(P.mana)+'/'+P.maxmana;
 $('xpfill').style.width=clamp(P.xp/(P.nivel*100)*100,0,100)+'%';
 $('xpnum').textContent=Math.floor(P.xp)+'/'+(P.nivel*100);
 // hotbar/poderes so remontam quando algo muda (menos custo por segundo)
 const now=performance.now()/1000;
 const sig=weaponIdx+'|'+arrowType+'|'+(P.inv[arrowType]||0)+'|'+
  WEAPONS.map(w=>P.armas[w.id]?1:0).join('')+'|'+
  Object.entries(POWERS).map(([id,pw])=>temPoder(id)?Math.ceil(Math.max(0,(pw._cdEnd||0)-now)*2):'x').join(',');
 if(updateHUD._sig!==sig){
  updateHUD._sig=sig;
  $('hotbar').innerHTML=WEAPONS.map((w,i)=>{
   const tem=P.armas[w.id];
   let extra='';
   if(w.id==='arco'||w.id==='besta')extra=`<div class="n">${P.inv[arrowType]||0}</div>`;
   return `<div class="slot ${i===weaponIdx?'sel':''}" data-slot="${i}" title="${w.nome} — dano ${w.dano}"
    style="${tem?'':'opacity:.35'}"><span class="k">${i+1}</span><div class="ic">${w.ic}</div>${tem?w.nome:'—'}${extra}</div>`}).join('');
  document.querySelectorAll('[data-slot]').forEach(el=>el.onclick=()=>{
   weaponIdx=+el.dataset.slot;updateHUD()});
  const pw=Object.entries(POWERS).filter(([id])=>id!=='sombra'||P.classe==='necromante');
  $('powers').innerHTML=pw.map(([id,pw2])=>{
   const tem=temPoder(id);
   const cd=Math.max(0,(pw2._cdEnd||0)-now);
   const pct=cd>0?clamp(cd/pw2.cd*100,0,100):0;
   return `<div class="pw ${tem&&cd<=0?'ready':''}" style="${tem?'':'opacity:.4'}" title="${pw2.nome}">
    <b>${pw2.tecla}</b> ${pw2.nome} <small>${cd>0?cd.toFixed(1)+'s':pw2.mana+' mana'}</small>
    <div class="cdbar"><div style="width:${pct}%"></div></div></div>`}).join('')
   +`<div class="pw"><b>Q</b> Flecha: ${ITEMS[arrowType][1]} <small>x${P.inv[arrowType]||0}</small></div>`;
 }
 const mi=$('mountinfo');
 if(P.mounted){mi.classList.remove('hidden');
  mi.textContent=`🐎 Montado em ${P.mounted.nome} · F desmontar · Shift correr${P.mounted.s.voa?' · Espaço subir / Ctrl descer':''}`}
 else mi.classList.add('hidden');
}
function dmgNum(txt,cor='#ffe27a'){
 const d=document.createElement('div');d.className='dmg';d.textContent=txt;d.style.color=cor;
 d.style.left=(46+Math.random()*8)+'%';d.style.top=(42+Math.random()*8)+'%';
 $('dmgnums').appendChild(d);setTimeout(()=>d.remove(),1000);
}
function gainXP(q){
 P.xp+=q;
 while(P.xp>=P.nivel*100){P.xp-=P.nivel*100;P.nivel++;P.maxhp+=12;P.hp=P.maxhp;
  P.maxmana+=8;toast('⭐ Nível '+P.nivel+'! Vida e mana aumentaram.')}
 updateHUD();
}

/* ---------- combate e poderes ---------- */
function burst(pos,cor,n=16,vel=4){
 const max=QUAL[quality].part;
 if(particles.length>=max)return;
 n=Math.min(n,max-particles.length);
 for(let i=0;i<n;i++){
  let m=particlePool.pop();
  if(!m)m=new THREE.Mesh(geoBox(0.14,0.14,0.14),basicMat(cor));
  else m.material=basicMat(cor);
  m.position.copy(pos);m.visible=true;scene.add(m);
  particles.push({m,vx:rand(-vel,vel),vy:rand(1,vel+2),vz:rand(-vel,vel),t:0.7});
 }
}
function nearestCreature(maxD,soHostil=false){
 let best=null,bd=maxD*maxD;
 for(const c of creatures){
  if(c.hp<=0||c.domado)continue;
  if(soHostil&&c.s.passivo&&!c.aggro)continue;
  const d=dist2(P.pos,c.pos);if(d<bd){bd=d;best=c}
 }
 return best;
}
function hurtCreature(c,dano,opts={}){
 if(c.hp<=0||c.dying)return;
 c.hp-=dano;c.aggro=true;c.hurtT=0.35;c.sleepT=0;
 dmgNum('-'+Math.round(dano),opts.cor||'#ffe27a');
 burst(new THREE.Vector3(c.pos.x,c.pos.y+1.4*c.s.escala,c.pos.z),
   opts.particula||0xcc2222,opts.particula?14:8,3.4);
 if(opts.hitstop){hitstopT=0.05;sacudir(0.05,0.1);sfx('hit')} // peso do golpe
 if(c.s.passivo&&!c.domado){c.fleeT=3.5;c.fleeFrom={x:P.pos.x,z:P.pos.z}}
 // knockback com colisão simples: empurra sem entrar em colisor (golpe forte voa mais)
 const dx=c.pos.x-P.pos.x,dz=c.pos.z-P.pos.z,L=Math.hypot(dx,dz)||1;
 const kb=opts.kb||0.7;
 const nx=c.pos.x+dx/L*kb,nz=c.pos.z+dz/L*kb;
 if(!colliders.some(k=>{const dx=nx-k.x,dz=nz-k.z;return dx*dx+dz*dz<k.r*k.r})){c.pos.x=nx;c.pos.z=nz}
 if(opts.torpor){c.torpor+=opts.torpor;
  if(c.torpor>=c.torporMax&&c.s.domavel&&!c.desmaiado){
   c.desmaiado=true;c.state='desmaiado';toast(c.s.nome+' desmaiou! Chegue perto e aperte E pra alimentar.');}}
 if(P.classe==='necromante'&&opts.rouba)P.hp=Math.min(P.maxhp,P.hp+dano*0.25);
 if(c.hp<=0)killCreature(c);
 updateHUD();
}
function killCreature(c){
 if(c.dying)return;
 c.hp=0;c.dying=true;c.deathT=0;c.dropped=false;
 burst(c.pos.clone().add(new THREE.Vector3(0,1,0)),0xffffff,20,5);
 if(P.mounted===c)P.mounted=null;
 if(c.s.boss)sacudir(0.35,0.7);
}
function finalizeDeath(c){
 const drops=Object.entries(c.s.drops||{}).map(([k,v])=>{addItem(k,v);return ITEMS[k][1]+' x'+v}).join(', ');
 toast(c.s.nome+' derrotado! +'+c.s.xp+' XP'+(drops?' · Drop: '+drops:''),3400);
 gainXP(c.s.xp);
 if(c.s.boss)toast('👑 Você derrotou o Rei Esqueleto! A ilha está mais segura.',5000);
}
function attack(){
 if(P.atkT>0||P.drawT>0||paused||!running||P.dead)return;
 const w=WEAPONS[weaponIdx];
 if(!P.armas[w.id]){toast('Você ainda não fabricou: '+w.nome+' (Tab)');return}
 const dir=new THREE.Vector3(Math.sin(camYaw),0,Math.cos(camYaw));
 if(w.id==='arco'||w.id==='besta'){
  if((P.inv[arrowType]||0)<=0){toast('Sem '+ITEMS[arrowType][1]+'. Fabrique no Tab.');return}
  // puxa a corda (treme mirando) e so depois solta a flecha
  P.drawT=w.id==='besta'?0.3:0.48;P.atkKind='arco';
  P.pendingShot={w,arrowType,dir};
  P.atkT=P.drawT+0.22;
 }else{
  P.atkT=w.id==='cajado'?0.5:0.36;
  P.atkDur=P.atkT;P.atkAnimT=P.atkT;
  // combo: 1 direita, 2 esquerda, 3 de cima pra baixo (mais forte)
  if(P.comboT>0)P.combo=(P.combo+1)%3;else P.combo=0;
  P.comboT=1.25;
  P.atkKind=w.id==='cajado'?'cajado':(w.id==='machado'||w.id==='picareta')?'ferramenta':'espada';
  const c=nearestCreature(w.alcance+1.2);
  const node=nearestNode(3.6);
  if(node&&(!c||dist2(P.pos,node.pos)<dist2(P.pos,c.pos)))gatherNode(node,w);
  else if(c){
   const mult=[1,1.12,1.45][P.combo];
   hurtCreature(c,w.dano*CLASSES[P.classe].dano*(P.loboT>0?1.6:1)*mult*rand(0.85,1.2),
     {rouba:true,hitstop:true,kb:P.combo===2?1.9:0.8,
      particula:w.id==='cajado'?0x66ccff:0xffd54f});
   if(P.combo===2)dmgNum('💥 Combo final!','#ffd75e');
  }
 }
 updateHUD();
}
function soltarFlecha(shot){
 const {w,dir}=shot;
 if((P.inv[shot.arrowType]||0)<=0)return;
 P.inv[shot.arrowType]--;sfx('arco');
 const m=box(0.07,0.07,1.1,shot.arrowType==='flecha_fogo'?0xff7722:0xd7ccc8);
 m.position.set(P.pos.x,P.pos.y+1.7,P.pos.z);m.lookAt(m.position.clone().add(dir));scene.add(m);
 projectiles.push({m,vx:dir.x*(w.id==='besta'?58:46),vy:2.5,vz:dir.z*(w.id==='besta'?58:46),
   tipo:shot.arrowType,dano:w.dano*CLASSES[P.classe].dano,meu:true,t:2.2});
 updateHUD();
}
function nearestNode(maxD){
 let best=null,bd=maxD*maxD;
 for(const n of nodes){const d=dist2(P.pos,n.pos);if(d<bd){bd=d;best=n}}
 return best;
}
function gatherNode(n,w){
 P.bendT=Math.max(P.bendT,0.35);
 const bonus=(n.tipo==='arvore'&&w.id==='machado')||((n.tipo==='pedra'||n.tipo==='metal')&&w.id==='picareta')?2:1;
 n.hp-=18*bonus;
 burst(n.pos.clone().add(new THREE.Vector3(0,1,0)),0x9ccc65,6,2.5);
 const ganho={arvore:['madeira',2*bonus],pedra:['pedra',2*bonus],metal:['metal',1*bonus],
  arbusto:[Math.random()<0.5?'fibra':'fruta',2]}[n.tipo]||[n.tipo,1];
 addItem(ganho[0],ganho[1]);
 dmgNum('+'+ganho[1]+' '+ITEMS[ganho[0]][1],'#b9f6ca');
 if(n.hp<=0){
  n.restante--;n.hp=n.tipo==='arbusto'?20:60;
  if(n.inst)refreshNodeInstance(n,n.restante<=0?0.001:0.55+0.15*n.restante);
  else if(n.group)n.group.scale.setScalar(0.55+0.15*n.restante);
  if(n.restante<=0){if(n.group)scene.remove(n.group);nodes=nodes.filter(x=>x!==n)}
 }
}
function castPower(id){
 const p=POWERS[id],now=performance.now()/1000;
 const tem=temPoder(id);
 if(!tem){toast('Colete um cristal de '+p.nome.split(' ').pop()+' pra usar esse poder.');return}
 if(now<(p._cdEnd||0))return;
 const custo=P.armas.cajado?Math.round(p.mana*0.7):p.mana;
 if(P.mana<custo){toast('Mana insuficiente.');return}
 P.mana-=custo;p._cdEnd=now+p.cd;
 P.castT=0.55;sfx('magia');
 burst(P.pos.clone().add(new THREE.Vector3(0,2.1,0)),p.cor,12,2.2);
 const dir=new THREE.Vector3(Math.sin(camYaw),0,Math.cos(camYaw));
 if(id==='cura'){P.hp=Math.min(P.maxhp,P.hp+45);burst(P.pos.clone().add(new THREE.Vector3(0,1.4,0)),p.cor,24,3);
  dmgNum('+45 vida','#ff9ecb')}
 else if(id==='escudo'){P.shieldT=6;toast('🛡 Escudo mágico ativo por 6s')}
 else if(id==='teleporte'){
  burst(P.pos.clone().add(new THREE.Vector3(0,1.2,0)),p.cor,22,4);
  const alvo=P.mounted||P;
  alvo.pos.x=clamp(alvo.pos.x+dir.x*14,-WORLD_R,WORLD_R);
  alvo.pos.z=clamp(alvo.pos.z+dir.z*14,-WORLD_R,WORLD_R);
  if(P.mounted){P.pos.x=alvo.pos.x;P.pos.z=alvo.pos.z}
  burst(P.pos.clone().add(new THREE.Vector3(0,1.2,0)),p.cor,22,4);toast('🌀 Teleporte!')}
 else if(id==='invisivel'){P.invisT=8;toast('👻 Invisível por 8s — os monstros perdem você de vista')}
 else if(id==='invocar'){
  const tipo=P.classe==='necromante'?'esqueleto':'lobo';
  const c=spawnCreature(tipo,P.pos.x+dir.x*3,P.pos.z+dir.z*3);
  c.domado=true;c.aliado=true;c.seguir=true;c.nome=(tipo==='lobo'?'Lobo':'Esqueleto')+' invocado';
  burst(c.pos.clone().add(new THREE.Vector3(0,1.2,0)),p.cor,26,4);
  toast('✨ Você invocou um aliado que luta com você!');gainXP(10)}
 else if(id==='meteoros'){
  P.ultT=1.0;sacudir(0.4,0.9);sfx('boss'); // ultimate: animacao especial + camera tremendo
  burst(P.pos.clone().add(new THREE.Vector3(0,1.6,0)),0xff8844,34,6);
  const cx=P.pos.x+dir.x*18,cz=P.pos.z+dir.z*18;
  for(let i=0;i<8;i++){
   const m=sph(0.55,0xff6622);m.material=new THREE.MeshBasicMaterial({color:0xff6622});
   m.position.set(cx+rand(-9,9),groundY(cx,cz)+26+rand(0,8),cz+rand(-9,9));scene.add(m);
   projectiles.push({m,vx:rand(-2,2),vy:-16,vz:rand(-2,2),tipo:'meteoro',dano:55,meu:true,t:3});
  }
  toast('☄ Chuva de meteoros!')}
 else if(id==='lobisomem'){P.loboT=20;toast('🐺 Você virou lobisomem por 20s: mais dano e velocidade!')}
 else if(id==='raio'){
  let alvo=nearestCreature(26,true),n=0,origem=P.pos.clone().add(new THREE.Vector3(0,1.8,0));
  while(alvo&&n<4){
   burst(alvo.pos.clone().add(new THREE.Vector3(0,1.4,0)),p.cor,18,4);
   hurtCreature(alvo,34);origem=alvo.pos.clone();
   alvo=creatures.filter(c=>c.hp>0&&!c.domado&&c!==alvo&&dist2(origem,c.pos)<144)
     .sort((a,b)=>dist2(origem,a.pos)-dist2(origem,b.pos))[0];n++;
  }
  if(!n)toast('Nenhum inimigo perto pro raio.');
 }else{
  const m=sph(0.34,p.cor);m.material=new THREE.MeshBasicMaterial({color:p.cor});
  m.position.set(P.pos.x,P.pos.y+1.7,P.pos.z);scene.add(m);
  projectiles.push({m,vx:dir.x*30,vy:1.5,vz:dir.z*30,tipo:'poder_'+id,
    dano:id==='fogo'?42:id==='gelo'?18:30,meu:true,t:2});
 }
 updateHUD();
}

/* ---------- interação, doma e montaria ---------- */
function promptText(){
 const c=creatures.filter(x=>dist2(P.pos,x.pos)<16).sort((a,b)=>dist2(P.pos,a.pos)-dist2(P.pos,b.pos))[0];
 if(c){
  if(c.desmaiado&&!c.domado)return `E — Alimentar ${c.s.nome} com ${(P.inv.racao||0)>0?'Ração de Doma (rápido!)':ITEMS[c.s.comida][1]} · Doma ${Math.round(c.doma)}%`;
  if(c.domado)return `F — Montar em ${c.nome} · T — ${c.seguir?'mandar parar':'mandar seguir'}`;
  return `${c.s.nome} · Vida ${Math.ceil(c.hp)}/${c.maxhp}${c.s.domavel?' · flecha tranquilizante pra domar':''}`;
 }
 const n=nearestNode(4);
 if(n)return 'E / clique — Coletar '+({arvore:'madeira',pedra:'pedra',metal:'metal',arbusto:'fibra/fruta'}[n.tipo]||ITEMS[n.tipo][1]);
 const bau=structures.find(s=>s.id==='bau'&&dist2(P.pos,s.pos)<12);
 if(bau)return 'E — Baú (guarda 10 de cada recurso)';
 const npc=npcs.find(x=>dist2(P.pos,x.pos)<12);
 if(npc)return npc.nome+': "Cuidado com o T-Rex e com os aliens do cristal!"';
 return '';
}
function interact(){
 P.bendT=0.55;
 const c=creatures.filter(x=>x.desmaiado&&!x.domado&&dist2(P.pos,x.pos)<20)
   .sort((a,b)=>dist2(P.pos,a.pos)-dist2(P.pos,b.pos))[0];
 if(c){
  const comida=c.s.comida;
  if((P.inv.racao||0)>0){P.inv.racao--;c.doma+=(P.classe==='domador'?75:55);
   toast('🥩 Ração de doma! Doma subiu rápido.')}
  else{
   if((P.inv[comida]||0)<=0){toast('Precisa de '+ITEMS[comida][1]+' ou Ração de Doma pra domar o '+c.s.nome);return}
   P.inv[comida]--;
   c.doma+= (P.classe==='domador'?34:18);
  }
  burst(c.pos.clone().add(new THREE.Vector3(0,1.6,0)),0xff88bb,14,2.5);
  if(c.doma>=100){
   c.domado=true;c.desmaiado=false;c.torpor=0;c.hp=Math.max(c.hp,c.maxhp*0.6);
   c.nome=c.s.nome+' do '+P.nome;c.state='seguir';
   toast('❤ Você domou o '+c.s.nome+'! '+(c.s.montavel?'Aperte F pra montar (precisa de sela).':'Ele vai te seguir.'),4200);
   gainXP(60);
  }else toast('Doma do '+c.s.nome+': '+Math.round(c.doma)+'% — continue alimentando.');
  updateHUD();return;
 }
 const bau=structures.find(s=>s.id==='bau'&&dist2(P.pos,s.pos)<14);
 if(bau){
  bau.guardado=bau.guardado||{};
  for(const k of['madeira','pedra','fibra','metal','couro']){
   const q=Math.min(10,P.inv[k]||0);P.inv[k]-=q;bau.guardado[k]=(bau.guardado[k]||0)+q;
  }
  toast('Guardou recursos no baú.');updateHUD();return;
 }
 const n=nearestNode(4.2);
 if(n)gatherNode(n,WEAPONS[weaponIdx]);
}
function toggleMount(){
 if(P.mounted){P.mounted=null;P.pos.y=groundY(P.pos.x,P.pos.z);updateHUD();return}
 const c=creatures.filter(x=>x.domado&&x.s.montavel&&dist2(P.pos,x.pos)<22)
   .sort((a,b)=>dist2(P.pos,a.pos)-dist2(P.pos,b.pos))[0];
 if(!c){toast('Nenhum bicho domado montável por perto (raptor, cavalo ou pteranodonte).');return}
 if((P.inv.sela||0)<=0&&!c.selado){toast('Precisa fabricar uma Sela (Tab: couro + fibra).');return}
 if(!c.selado){P.inv.sela--;c.selado=true}
 P.mounted=c;toast('Montado em '+c.nome+'!');updateHUD();
}

/* ---------- IA das criaturas ---------- */
function moveCreature(c,tx,tz,vel,dt){
 if(c.hp<c.maxhp*0.35&&!c.domado)vel*=0.62; // machucado mancando
 if(c.bebe)vel*=1.25;
 if(c.bat)vel*=1.7;
 const dx=tx-c.pos.x,dz=tz-c.pos.z,L=Math.hypot(dx,dz);
 if(L<0.4)return true;
 const alvo=Math.atan2(dx,dz);
 let dif=alvo-c.yaw;while(dif>Math.PI)dif-=6.283;while(dif<-Math.PI)dif+=6.283;
 c.yaw+=clamp(dif,-2.6*dt,2.6*dt);
 const nx=c.pos.x+Math.sin(c.yaw)*vel*dt,nz=c.pos.z+Math.cos(c.yaw)*vel*dt;
 const livre=(px,pz)=>px*px+pz*pz<WORLD_R*WORLD_R&&
  !colliders.some(k=>{const dx=px-k.x,dz=pz-k.z,r=k.r+0.4;return dx*dx+dz*dz<r*r})&&
  (c.s.voa||c.bat||podeAndar(c.pos.x,c.pos.z,px,pz,vel*dt*1.15+0.12));
 if(livre(nx,nz)){c.pos.x=nx;c.pos.z=nz}
 else if(livre(nx,c.pos.z))c.pos.x=nx;      // desliza pela encosta
 else if(livre(c.pos.x,nz))c.pos.z=nz;
 c.moving=true;return L<1.6;
}
const HERBIVOROS=['dodo','parassauro','triceratops','cavalo','estegossauro','anquilossauro','tartaruga'];
function rugir(c){
 c.roarT=1.25;c.roarCd=18;sfx(c.s.boss?'boss':'rugido');
 const dP=Math.sqrt(dist2(P.pos,c.pos));
 if(dP<55)sacudir(c.s.boss?0.4:0.28,0.8);
 for(const o of creatures) // animais perto fogem do rugido
  if(o!==c&&o.s.passivo&&!o.domado&&!o.dying&&dist2(c.pos,o.pos)<2200){
   o.fleeT=4;o.fleeFrom={x:c.pos.x,z:c.pos.z};o.sleepT=0}
}
function updateCreatures(dt){
 const agora=performance.now()/1000;
 for(const c of [...creatures]){
  c.moving=false;
  const dP=Math.sqrt(dist2(P.pos,c.pos));
  // morte: cai de lado, perna mexe, rola morro abaixo, vira drop (nao some do nada)
  if(c.dying){
   c.deathT+=dt;c.bar.visible=c.barBg.visible=false;
   const k=Math.min(1,c.deathT*2.2);
   c.group.rotation.z=k*1.5;
   c.group.rotation.x=Math.sin(c.deathT*3)*0.12*(1-k);
   const legs=c.group.userData.legs||[];
   legs.forEach((l,i)=>l.rotation.x=Math.sin(c.deathT*16+i*2)*0.7*Math.max(0,1-c.deathT*0.8));
   // rola pra parte baixa do terreno (ragdoll simples)
   const gx=groundY(c.pos.x+2,c.pos.z)-groundY(c.pos.x-2,c.pos.z);
   const gz=groundY(c.pos.x,c.pos.z+2)-groundY(c.pos.x,c.pos.z-2);
   if(Math.hypot(gx,gz)>0.7&&c.deathT<2){
    c.pos.x-=gx*dt*1.4;c.pos.z-=gz*dt*1.4;c.group.rotation.y+=dt*1.5;
   }
   c.pos.y=groundY(c.pos.x,c.pos.z)+0.15;
   if(!c.dropped&&c.deathT>0.9){c.dropped=true;finalizeDeath(c)}
   if(c.deathT>2.7){scene.remove(c.group);creatures=creatures.filter(x=>x!==c)}
   continue;
  }
  const view=QUAL[quality].view;
  c.group.visible=c.domado||c.s.boss||dP<view; // LOD/distancia de visao
  if(dP>135&&!c.domado&&!c.s.boss){c.bar.visible=c.barBg.visible=false;continue}
  c.hurtT=Math.max(0,c.hurtT-dt);c.biteT=Math.max(0,c.biteT-dt);
  c.roarCd-=dt;
  const dormindo=c.sleepT>1;
  // rugido: T-Rex, dragao e boss ao perceber o jogador
  if((c.tipo==='trex'||c.tipo==='giganotossauro'||c.tipo==='dragao_fogo'||c.s.boss)&&!c.domado&&!c.desmaiado&&
     c.roarCd<=0&&(c.aggro||dP<38)&&dP<70)rugir(c);
  if(c.freezeT>0){c.freezeT-=dt}
  else if(c.desmaiado){c.group.rotation.z=1.35;c.torpor-=dt*1.2;
   if(c.torpor<=0){c.desmaiado=false;c.doma=Math.max(0,c.doma-25);c.group.rotation.z=0;
    toast('O '+c.s.nome+' acordou!')}}
  else if(c.roarT>0){c.roarT-=dt;c.yaw=Math.atan2(P.pos.x-c.pos.x,P.pos.z-c.pos.z)}
  else{
   if(P.mounted===c){/* controlado pelo jogador */}
   else if(c.bebe&&c.mae&&!c.mae.dying&&!c.domado){
    const dM=Math.sqrt(dist2(c.pos,c.mae.pos));
    if(dM>3.2)moveCreature(c,c.mae.pos.x,c.mae.pos.z,c.s.vel,dt);
    if(dM>15&&Math.random()<dt*0.7){ // chora pedindo comida / chamando a mae
     burst(c.pos.clone().add(new THREE.Vector3(0,0.9,0)),0xaaddff,4,1.4);tom(880,660,0.16,'sine',0.05)}
   }
   else if(c.domado){
    const inimigo=c.aliado?creatures.filter(x=>x.hp>0&&!x.domado&&!x.s.passivo&&dist2(P.pos,x.pos)<900)
      .sort((a,b)=>dist2(c.pos,a.pos)-dist2(c.pos,b.pos))[0]:null;
    if(inimigo){
     const dI=Math.sqrt(dist2(c.pos,inimigo.pos));
     if(dI>2.2*c.s.escala)moveCreature(c,inimigo.pos.x,inimigo.pos.z,c.s.vel,dt);
     else{c.atkT-=dt;if(c.atkT<=0){c.atkT=1.1;c.biteT=0.45;hurtCreature(inimigo,c.s.dano||12)}}
    }
    else if(c.seguir&&dP>5&&!dormindo)moveCreature(c,P.pos.x,P.pos.z,c.s.vel*(dP>22?1.7:1),dt);
    else if(dP<3)c.yaw=Math.atan2(P.pos.x-c.pos.x,P.pos.z-c.pos.z);
   }
   else if(c.fleeT>0&&c.fleeFrom){
    c.fleeT-=dt;
    moveCreature(c,c.pos.x+(c.pos.x-c.fleeFrom.x),c.pos.z+(c.pos.z-c.fleeFrom.z),c.s.vel*1.35,dt);
   }
   else if(c.bat){ // vampiro morcego: voa em volta e foge
    const a=agora*0.9+c.animT;
    moveCreature(c,P.pos.x+Math.cos(a)*16,P.pos.z+Math.sin(a)*16,c.s.vel,dt);
   }
   else if(!c.s.passivo&&P.invisT<=0&&(dP<(c.s.boss?55:30)||c.aggro)&&dP<90){
    c.aggro=true;
    const alcance=c.s.atira?20:2.4*c.s.escala;
    if(dP>alcance)moveCreature(c,P.pos.x,P.pos.z,c.s.vel,dt);
    else{
     c.yaw=Math.atan2(P.pos.x-c.pos.x,P.pos.z-c.pos.z);
     c.atkT-=dt;
     if(c.s.atira){
      // preparo do tiro: pescoço/cabeça pra tras, olho/cristal carregando brilhando
      if(c.chargeT>0){
       c.chargeT-=dt;
       if(c.chargeT<=0){
        const dir=new THREE.Vector3(P.pos.x-c.pos.x,0,P.pos.z-c.pos.z).normalize();
        const m=sph(0.22,c.s.magia||0xdddddd);
        m.material=new THREE.MeshBasicMaterial({color:c.s.magia||0xdddddd});
        m.position.set(c.pos.x,c.pos.y+1.8*c.s.escala,c.pos.z);scene.add(m);
        projectiles.push({m,vx:dir.x*24,vy:1,vz:dir.z*24,tipo:'inimigo',dano:c.s.dano,meu:false,t:2.4});
        if(c.tipo==='dragao_fogo') // sopro de fogo
         for(let i=0;i<16;i++)burst(new THREE.Vector3(
           c.pos.x+dir.x*i*0.7,c.pos.y+2.6*c.s.escala,c.pos.z+dir.z*i*0.7),0xff6622,2,2);
       }
      }else if(c.atkT<=0){c.atkT=1.8;
       c.chargeT=c.tipo==='dragao_fogo'?0.8:c.tipo==='robo'?0.7:0.5}
     }
     else if(c.atkT<=0){c.atkT=1.1;c.biteT=0.45;hurtPlayer(c.s.dano,c.s.nome,c)}
    }
   }
   else if(c.aggro&&c.s.passivo&&dP<16){
    moveCreature(c,c.pos.x+(c.pos.x-P.pos.x),c.pos.z+(c.pos.z-P.pos.z),c.s.vel*1.25,dt);
   }
   else if(!dormindo){
    c.t-=dt;
    if(c.t<=0){c.t=rand(2.5,6);c.tx=c.home.x+rand(-26,26);c.tz=c.home.z+rand(-26,26)}
    if(c.tx!==undefined)moveCreature(c,c.tx,c.tz,c.s.vel*0.35,dt);
   }
  }
  // vampiro vira morcego com fumaca preta (e volta)
  if(c.tipo==='vampiro'&&!c.desmaiado){
   c.morphT-=dt;
   if(c.morphT<=0||(c.hp<c.maxhp*0.4&&!c.bat)){
    c.bat=!c.bat;c.morphT=c.bat?5:8;
    c.group.userData.morphHum.visible=!c.bat;
    c.group.userData.morphBat.visible=c.bat;
    burst(c.pos.clone().add(new THREE.Vector3(0,1.5,0)),0x222233,24,3.5);
    if(c.bat)c.fleeT=2.5,c.fleeFrom={x:P.pos.x,z:P.pos.z};
   }
  }
  // alien cacador desvanecendo (invisivel por momentos)
  if(c.tipo==='alien'&&c.mats){
   c.fadeT-=dt;if(c.fadeT<-2.2)c.fadeT=rand(3,6);
   const alvo=(c.aggro&&c.fadeT<0)?0.13:1;
   for(const m of c.mats)m.opacity+=(alvo-m.opacity)*Math.min(1,dt*4);
  }
  // dormir a noite: deita, respira, Zzz (acorda se chegar perto)
  const podeDormir=(c.s.passivo||c.domado)&&!c.aggro&&!c.desmaiado&&P.mounted!==c;
  if(podeDormir&&nightF>0.55&&dP>11)c.sleepT=Math.min(2,c.sleepT+dt);
  else c.sleepT=Math.max(0,c.sleepT-dt*2);
  if(c.poisonT>0){c.poisonT-=dt;c.hp-=6*dt;
   if(Math.random()<dt*6)burst(c.pos.clone().add(new THREE.Vector3(0,1,0)),0x66ff33,3,2);
   if(c.hp<=0){killCreature(c);continue}}
  if(c.burnT>0){c.burnT-=dt;c.hp-=7*dt;if(Math.random()<dt*8)burst(c.pos.clone().add(new THREE.Vector3(0,1,0)),0xff7722,3,2);
   if(c.hp<=0){killCreature(c);continue}}
  // altura / voo / nado / pulinhos
  const gy=groundY(c.pos.x,c.pos.z);
  let yOff=0;
  if(c.bat)c.pos.y=gy+3.4+Math.sin(agora*5+c.animT)*0.5;
  else if(c.s.voa&&!c.desmaiado&&P.mounted!==c){
   const alvoY=c.aggro?Math.max(gy+3.2,P.pos.y+2.2):gy+8+Math.sin(agora*0.9+c.animT)*1.4;
   c.pos.y+=(alvoY-c.pos.y)*Math.min(1,dt*1.6);
  }else if(P.mounted!==c){
   if(c.tipo==='tartaruga'&&gy<0.35){c.pos.y=0.5+Math.sin(agora*2+c.animT)*0.12;c.nadando=true}
   else{c.pos.y=gy;c.nadando=false}
  }
  if(c.tipo==='slime'){c.hopT+=dt*(c.moving?7.5:3);yOff=Math.abs(Math.sin(c.hopT))*0.55}
  else if(c.tipo==='goblin'&&c.moving)yOff=Math.abs(Math.sin(c.animT*1.5))*0.34;
  else if(c.bebe&&c.moving)yOff=Math.abs(Math.sin(c.animT*1.9))*0.22; // tropecando
  else if(c.domado&&dP<7&&!c.moving){ // domesticado feliz: pulinho ao ver o dono
   c.happyT-=dt;
   if(c.happyT<=0){c.happyT=rand(2,4.5);
    burst(c.pos.clone().add(new THREE.Vector3(0,1.6*c.s.escala,0)),0xff88bb,7,1.8)}
   yOff=Math.max(0,Math.sin(agora*6+c.animT))*0.16;
  }
  c.vy=dt>0?(c.pos.y-c.prevY)/dt:0;c.prevY=c.pos.y;
  if(P.mounted!==c)c.group.position.y=c.pos.y+yOff-(dormindo?0.32*c.s.escala:0);
  c.group.rotation.y=c.yaw;
  if(c.sombra)c.sombra.position.y=(gy-c.pos.y)/c.s.escala+0.06;
  // animacao longe a taxa menor (perto 60fps, longe ~10fps)
  c.animAcc+=dt;
  const limiar=dP>45?0.1:0;
  if(c.animAcc<limiar&&dP<=85){/* espera acumular */}
  else{
   const adt=c.animAcc;c.animAcc=0;
   c.animT+=adt*(c.moving?c.s.vel*1.5:2);
   if(dP<=85||c.domado)animarCriatura(c,adt,dP,agora,dormindo);
  }
  const show=c.hp<c.maxhp||c.s.boss;
  c.bar.visible=c.barBg.visible=show&&dP<=85;
  if(show&&dP<=85){c.bar.scale.x=clamp(c.hp/c.maxhp,0,1);
   c.bar.position.x=-(1-c.bar.scale.x)*0.77;
   c.bar.material.color.setHex(c.domado?0x44dd55:c.s.boss?0xcc44ff:0xee4444);
   c.barBg.lookAt(camera.position);c.bar.lookAt(camera.position)}
 }
 if(boss&&creatures.includes(boss)&&boss.hp>0&&Math.sqrt(dist2(P.pos,boss.pos))<70){
  $('bossbar').classList.remove('hidden');$('bossname').textContent=boss.s.nome;
  $('bossfill').style.width=clamp(boss.hp/boss.maxhp*100,0,100)+'%';
  if(!boss.bossShown){boss.bossShown=true;apresentarBoss(boss)}
 }else $('bossbar').classList.add('hidden');
}
function apresentarBoss(c){
 const el=$('bossintro');
 if(el){el.innerHTML='⚔ '+c.s.nome.replace('👑 ','')+' ⚔';
  el.classList.remove('hidden');el.classList.remove('show');void el.offsetWidth;
  el.classList.add('show');setTimeout(()=>el.classList.add('hidden'),3400)}
 rugir(c);sacudir(0.4,0.9);
}
function animarCriatura(c,dt,dP,agora,dormindo){
 const g=c.group,ud=g.userData,t=c.animT;
 const machucado=c.hp<c.maxhp*0.35;
 const legs=ud.legs||[],arms=ud.arms||[];
 const amp=c.moving?(machucado?0.38:0.65):0;
 legs.forEach((l,i)=>{
  let v=c.moving?Math.sin(t+(i%2?Math.PI:0))*amp:0;
  if(c.tipo==='zumbi'&&i===1)v*=0.25;            // arrasta uma perna
  if(c.tipo==='robo')v=Math.sign(v)*Math.min(0.5,Math.abs(v)*1.6); // passo duro
  if(c.nadando)v=Math.sin(t*1.6+i*1.7)*0.8;      // remando na agua
  if(dormindo)v=0.25;
  l.rotation.x=v;
 });
 arms.forEach((a,i)=>{
  let v=c.moving?Math.sin(t+(i?0:Math.PI))*0.55:-0.15+Math.sin(agora*1.7+c.animT)*0.05;
  if(c.tipo==='zumbi')v=-1.38+Math.sin(t*0.8+i)*0.1;      // braco pra frente
  else if(c.tipo==='esqueleto')v*=1.7;                    // osso balancando
  else if(c.tipo==='goblin')v=c.moving?-2.4+Math.sin(t*2+i*3)*0.5:v; // pulando animado
  else if(c.tipo==='alien')v=-0.95;                       // agachado, garra aberta
  else if(c.tipo==='robo')v*=0.35;                        // duro
  else if(c.tipo==='troll'||c.tipo==='golem')v*=1.25;     // bracos pesados
  if(c.chargeT>0)v=i===1?-2.5:-0.6;                      // preparando tiro/magia
  if(c.roarT>0)v=-2.7;                                    // bracos pra cima no rugido
  if(dormindo)v=0.15;
  a.rotation.x=v;
 });
 // cauda sempre viva (balanca parado, equilibra correndo)
 if(ud.tail){
  const wag=c.domado&&dP<8?7.5:c.moving?3.4:1.7;
  const forca=c.domado&&dP<8?0.75:c.moving?0.4:0.3;
  ud.tail.rotation.y=Math.sin(agora*wag+c.animT*2)*forca;
  ud.tail.rotation.x=c.tipo==='raptor'&&c.aggro?-0.25:Math.sin(agora*1.3+c.animT)*0.12;
  if(c.tipo==='dragao_fogo'){ // cauda bate no chao quando o jogador chega perto
   c.slamT=(c.slamT||0)-dt;
   if(dP<11&&c.slamT<=0){c.slamT=4.5;
    burst(c.pos.clone().add(new THREE.Vector3(0,0.4,0)),0xaa7755,20,5);sacudir(0.22,0.4);
    if(dP<6.5)hurtPlayer(12,'cauda do dragão',c)}
   ud.tail.rotation.x+=Math.max(0,Math.sin(agora*2.2))*0.35;
  }
 }
 // cabeca: olha pra presa, pasta/bebe, rugido, mordida
 const head=ud.head;
 if(head){
  let pitch=0,yawRel=0;
  if(c.aggro||dP<18){
   let dif=Math.atan2(P.pos.x-c.pos.x,P.pos.z-c.pos.z)-c.yaw;
   while(dif>Math.PI)dif-=6.283;while(dif<-Math.PI)dif+=6.283;
   yawRel=clamp(dif,-0.85,0.85);
  }else yawRel=Math.sin(agora*0.6+c.animT)*0.3;
  if(c.tipo==='robo'&&!c.aggro)yawRel=Math.sin(agora*1.9+c.animT)*1.5; // cabeca girando / escaneando
  const herbivoro=HERBIVOROS.includes(c.tipo);
  if(herbivoro&&!c.moving&&!c.aggro&&!dormindo){
   c.grazeT-=dt;if(c.grazeT<-3.2)c.grazeT=rand(2,6);
   if(c.grazeT<0)pitch=0.85; // abaixa o pescoco pra comer/beber
  }
  if(c.tipo==='raptor'&&c.aggro)pitch=0.42;          // cabeca baixa de predador
  if(c.chargeT>0)pitch=-0.55;                        // pescoco pra tras antes do fogo/tiro
  if(c.roarT>0)pitch=-0.75;                          // cabeca levantada rugindo
  if(c.biteT>0)pitch+=Math.sin((0.45-c.biteT)/0.45*Math.PI)*0.55; // avanca a cabeca
  if(dormindo)pitch=0.5;
  head.rotation.y+=(yawRel-head.rotation.y)*Math.min(1,dt*6);
  head.rotation.x+=(pitch-head.rotation.x)*Math.min(1,dt*6);
  if(ud.headY!==undefined){ // quadrupede: cabeca avanca na mordida, abaixa pastando
   const avanco=c.biteT>0?Math.sin((0.45-c.biteT)/0.45*Math.PI)*0.55:0;
   head.position.z=ud.headZ+avanco;
   head.position.y=ud.headY-(pitch>0.6?0.55:0)+(c.roarT>0?0.35:0);
  }
  if(ud.jaw)ud.jaw.rotation.x=(c.roarT>0?0.85:c.biteT>0?
    Math.sin((0.45-c.biteT)/0.45*Math.PI)*0.8:
    (herbivoro&&pitch>0.6?0.18+Math.sin(agora*7)*0.1:0.05)); // mastigando / boca aberta
  if(ud.mouth)ud.mouth.scale.y=c.roarT>0||c.biteT>0?3.2:1;
 }
 // piscar olhos
 if(ud.eyes){
  const piscando=dormindo||((agora+c.animT*1.7)%3.9)<0.12;
  ud.eyes.scale.y=piscando?0.12:1;
 }
 // giganotossauro (.glb sem ossos): balanco, respiracao, rugido e mordida por codigo
 if(ud.gigaBody){
  const gb=ud.gigaBody;
  const passo=c.moving?Math.sin(t*1.35):0;
  gb.rotation.z=passo*0.045;                       // balanca o corpo a cada passo
  gb.rotation.y=c.moving?Math.sin(t*0.675)*0.05:Math.sin(agora*0.7+c.animT)*0.03;
  gb.position.y=c.moving?Math.abs(Math.cos(t*1.35))*0.09:Math.sin(agora*1.8+c.animT)*0.02;
  let pitchG=c.moving?Math.sin(t*1.35)*0.02:0;
  if(c.roarT>0)pitchG=-0.32;                       // levanta a cabeca rugindo
  if(c.biteT>0)pitchG+=Math.sin((0.45-c.biteT)/0.45*Math.PI)*0.3; // avanca pra morder
  gb.rotation.x+=(pitchG-gb.rotation.x)*Math.min(1,dt*7);
  gb.position.z=c.biteT>0?Math.sin((0.45-c.biteT)/0.45*Math.PI)*0.55:0;
  const resp=1+Math.sin(agora*1.8+c.animT)*0.012;  // respiracao
  gb.scale.set(resp,1,resp);
 }
 // respirar parado / dormindo
 if(ud.torso){const r=1+Math.sin(agora*(dormindo?1.1:2.1)+c.animT)*(dormindo?0.045:0.025);
  ud.torso.scale.set(r,1,r)}
 if(dormindo&&Math.random()<dt*0.8)
  burst(c.pos.clone().add(new THREE.Vector3(0,2.1*c.s.escala,0)),0xffffff,2,0.5); // Zzz
 // asas: bate pra subir, plana descendo, mergulha pra atacar
 (ud.wings||[]).forEach((w,i)=>{
  if(c.bat)w.rotation.z=Math.sin(agora*17)*(i?0.75:-0.75);
  else if(c.s.voa){
   const subindo=c.vy>0.6,mergulho=c.vy<-2.5;
   const freq=subindo?15:mergulho?3:8,ampl=subindo?0.72:mergulho?0.12:0.45;
   w.rotation.z=Math.sin(agora*freq+c.animT)*ampl*(i?1:-1)+(mergulho?(i?-0.35:0.35):0);
  }
 });
 if(c.s.voa||c.bat)g.rotation.x=clamp(-c.vy*0.045,-0.5,0.62); // mergulho / subida
 else if(c.tipo==='alien')g.rotation.x=0.34;                  // agachado
 else if(c.tipo==='zumbi')g.rotation.x=0.16;
 else{
  // pe no terreno (IK simples): corpo acompanha a inclinacao do morro
  const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);
  const gf=groundY(c.pos.x+fx*1.4,c.pos.z+fz*1.4),gb=groundY(c.pos.x-fx*1.4,c.pos.z-fz*1.4);
  g.rotation.x=clamp((gb-gf)/2.8,-0.4,0.4)*0.75;
 }
 g.rotation.z=c.desmaiado?1.35:dormindo?0.42:machucado&&c.moving?0.09:0;
 if(c.hurtT>0)g.rotation.z+=Math.sin(agora*55)*0.07*c.hurtT*3; // treme ao apanhar
 if(c.tipo==='esqueleto')g.rotation.z+=Math.sin(agora*13+c.animT)*0.045; // osso balancando
 if(c.tipo==='slime'&&ud.slimeBody){ // gelatina: amassa e estica
  const k=Math.sin(c.hopT);
  ud.slimeBody.scale.set(1+Math.max(0,-k)*0.28,0.82-Math.max(0,-k)*0.3+Math.max(0,k)*0.22,
    1+Math.max(0,-k)*0.28);
 }
 // passos pesados: poeira (e tremida leve no T-Rex/golem/troll)
 if(c.moving&&!c.s.voa&&!c.bat){
  c.stepPh+=dt*c.s.vel*1.5;
  const sn=Math.sin(c.stepPh);
  if(c.stepSin<=0&&sn>0){
   const pesado=['trex','giganotossauro','golem','troll','triceratops','estegossauro','anquilossauro'].includes(c.tipo);
   if(pesado&&dP<60){
    burst(new THREE.Vector3(c.pos.x,groundY(c.pos.x,c.pos.z)+0.3,c.pos.z),
      c.tipo==='golem'?0x666666:0xcbb98a,(c.tipo==='trex'||c.tipo==='giganotossauro')?10:7,2.2);
    if(dP<26&&(c.tipo==='trex'||c.tipo==='giganotossauro'||c.tipo==='golem'||c.tipo==='troll'))sacudir(0.07,0.16);
   }
  }
  c.stepSin=sn;
 }
}
function hurtPlayer(dano,fonte,origem){
 if(P.dead)return;
 let defesa=0;
 {const vt=vestimentaAtual();if(vt)defesa+=VESTIMENTAS[vt].defesa/100;}
 if((P.inv.escudo_ferro||0)>0)defesa+=0.15;
 dano*=1-Math.min(0.6,defesa);
 if(blocking&&(P.inv.escudo_ferro||0)>0&&P.stam>2){
  dano*=0.35;P.stam=Math.max(0,P.stam-9);P.blockT=0.35;sfx('escudo');
  dmgNum('🛡 bloqueado!','#9fd0ff');
  burst(P.pos.clone().add(new THREE.Vector3(0,1.4,0)),0xffd54f,10,3); // faisca no escudo
  if(origem){ // impacto empurra voce pra tras
   const dx=P.pos.x-origem.pos.x,dz=P.pos.z-origem.pos.z,L=Math.hypot(dx,dz)||1;
   P.pos.x+=dx/L*1.1;P.pos.z+=dz/L*1.1;
  }
 }
 if(P.shieldT>0){dano*=0.25;dmgNum('🛡 bloqueado','#9fd0ff')}
 P.hp-=dano;P.hurtT=0.4;dmgNum('-'+Math.round(dano)+' vida','#ff6666');
 sacudir(0.14,0.22);
 const flash=$('hurtflash');
 if(flash){flash.style.opacity=0.55;setTimeout(()=>flash.style.opacity=0,140)}
 if(origem&&origem.tipo==='goblin'&&Math.random()<0.35){ // goblin rouba item e foge rindo
  const roubaveis=['fruta','madeira','fibra','carne'].filter(k=>(P.inv[k]||0)>0);
  if(roubaveis.length){
   const k=roubaveis[Math.random()*roubaveis.length|0];P.inv[k]--;
   toast('😈 O goblin roubou 1 '+ITEMS[k][1]+' e saiu correndo!');
   sfx('goblin');origem.fleeT=5;origem.fleeFrom={x:P.pos.x,z:P.pos.z};origem.aggro=false;
  }
 }
 if(P.hp<=0){P.hp=0;P.dead=true;P.deathT=0;P.mounted=null;
  $('deathmsg').textContent='Você foi derrotado por '+fonte+'. Seu bicho domado e itens continuam com você.'}
 updateHUD();
}
function updateProjectiles(dt){
 for(const pr of[...projectiles]){
  pr.t-=dt;pr.vy-=9*dt;
  pr.m.position.x+=pr.vx*dt;pr.m.position.y+=pr.vy*dt;pr.m.position.z+=pr.vz*dt;
  const p=pr.m.position;let morreu=pr.t<=0||p.y<groundY(p.x,p.z);
  if(!morreu&&pr.meu){
   const c=creatures.find(x=>x.hp>0&&!x.domado&&
     Math.hypot(p.x-x.pos.x,p.z-x.pos.z)<1.5*x.s.escala&&
     p.y>x.pos.y&&p.y<x.pos.y+3*x.s.escala);
   if(c){
    if(pr.tipo==='flecha_tranq')hurtCreature(c,4,{torpor:55});
    else if(pr.tipo==='flecha_fogo'){hurtCreature(c,pr.dano);c.burnT=4}
    else if(pr.tipo==='flecha_veneno'){hurtCreature(c,pr.dano*0.8);c.poisonT=6}
    else if(pr.tipo==='poder_fogo'){hurtCreature(c,pr.dano);c.burnT=3;
      burst(p,0xff5522,22,5)}
    else if(pr.tipo==='poder_gelo'){hurtCreature(c,pr.dano);c.freezeT=3.5;
      burst(p,0x66ccff,18,4)}
    else if(pr.tipo==='poder_sombra')hurtCreature(c,pr.dano,{rouba:true,cor:'#cc99ff'});
    else hurtCreature(c,pr.dano);
    morreu=true;
   }
  }
  if(!morreu&&!pr.meu&&Math.hypot(p.x-P.pos.x,p.z-P.pos.z)<1.1&&
     p.y>P.pos.y&&p.y<P.pos.y+2.4){hurtPlayer(pr.dano,'projétil');morreu=true}
  if(morreu&&pr.tipo==='meteoro'){
   burst(p,0xff6622,26,6);
   for(const c of[...creatures])if(c.hp>0&&!c.domado&&Math.hypot(p.x-c.pos.x,p.z-c.pos.z)<6)
    hurtCreature(c,pr.dano);
  }
  if(morreu){scene.remove(pr.m);projectiles=projectiles.filter(x=>x!==pr)}
 }
 for(const pt of[...particles]){
  pt.t-=dt;pt.vy-=7*dt;
  pt.m.position.x+=pt.vx*dt;pt.m.position.y+=pt.vy*dt;pt.m.position.z+=pt.vz*dt;
  if(pt.t<=0){scene.remove(pt.m);if(particlePool.length<300)particlePool.push(pt.m);particles=particles.filter(x=>x!==pt)}
 }
}

/* ---------- jogador ---------- */
function spawnGhost(){
 // rastro fantasma do dash: silhueta translucida que desvanece
 let gh=ghosts.find(x=>x.t<=0);
 if(!gh){
  if(ghosts.length>=10)return;
  const g=new THREE.Group();
  const m=new THREE.MeshBasicMaterial({color:0x7ee0ff,transparent:true,opacity:0.4,depthWrite:false});
  const torso=new THREE.Mesh(geoSph(1),m);torso.scale.set(0.36,0.55,0.24);torso.position.y=1.25;g.add(torso);
  const head=new THREE.Mesh(geoSph(0.28),m);head.position.y=2.02;g.add(head);
  const legL=new THREE.Mesh(geoCyl(0.1,0.15,0.84),m);legL.position.set(-0.17,0.42,0);g.add(legL);
  const legR=legL.clone();legR.position.x=0.17;g.add(legR);
  gh={g,m,t:0};ghosts.push(gh);scene.add(g);
 }
 gh.g.position.copy(P.pos);gh.g.rotation.y=P.group.rotation.y;
 gh.g.visible=true;gh.t=0.32;gh.m.opacity=0.42;
}
function updatePlayer(dt){
 const agora=performance.now()/1000;
 P.atkT-=dt;P.shieldT-=dt;P.invisT-=dt;P.loboT-=dt;P.hurtT-=dt;
 P.comboT-=dt;P.eatT-=dt;P.castT-=dt;P.ultT-=dt;P.landT-=dt;P.bendT-=dt;P.blockT-=dt;
 if(P.atkAnimT>0)P.atkAnimT-=dt;
 // arco: segurando a corda tremendo, depois solta
 if(P.drawT>0){
  P.drawT-=dt;
  if(P.drawT<=0&&P.pendingShot){soltarFlecha(P.pendingShot);P.pendingShot=null;
   P.atkAnimT=0.22;P.atkDur=0.22;P.atkKind='soltou'}
 }
 // morte: cai no chao antes da tela (nao some do nada)
 if(P.dead){
  P.deathT+=dt;
  const k=Math.min(1,P.deathT*1.8);
  P.group.rotation.x=-k*1.5;
  if(P.deathY===undefined)P.deathY=P.pos.y;
  P.group.position.y=P.deathY+Math.sin(k*Math.PI)*0.25;
  if(P.deathT>1.15&&$('death').classList.contains('hidden'))
   $('death').classList.remove('hidden');
  posicionarCamera(dt);return;
 }
 let mx=0,mz=0;
 if(keys.KeyW)mz+=1;if(keys.KeyS)mz-=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1;
 const gy0=groundY(P.pos.x,P.pos.z);
 P.swim=!P.mounted&&gy0<0.35&&P.pos.y<1.0;
 P.crouch=!P.mounted&&!P.swim&&(keys.ControlLeft||keys.ControlRight);
 const correndo=(keys.ShiftLeft||keys.ShiftRight)&&P.stam>1&&mz!==0&&!P.crouch&&!blocking;
 let vel=(P.mounted?P.mounted.s.vel*(correndo?1.55:0.95):(correndo?9.2:5.6))*(P.loboT>0?1.35:1);
 if(P.crouch)vel*=0.45;                 // agachado/rastejando devagar
 if(P.swim)vel*=0.55;
 if(blocking)vel*=0.4;
 if(correndo&&!P.mounted)P.stam=Math.max(0,P.stam-16*dt);
 else P.stam=Math.min(100,P.stam+11*dt);
 P.fome=Math.max(0,P.fome-dt*0.55);
 P.mana=Math.min(P.maxmana,P.mana+dt*4.5);
 if(P.fome<=0){P.hp-=dt*1.6;if(P.hp<=0)hurtPlayer(999,'fome')}
 else if(P.fome>55&&P.hp<P.maxhp)P.hp=Math.min(P.maxhp,P.hp+dt*1.1);
 // direcao do movimento (rolamento e dash tem direcao propria)
 let dx=0,dz=0;
 const sin=Math.sin(camYaw),cos=Math.cos(camYaw);
 if(mx||mz){dx=(sin*mz+cos*mx);dz=(cos*mz-sin*mx);
  const L=Math.hypot(dx,dz);dx/=L;dz/=L}
 if(P.rollT>0){P.rollT-=dt;dx=P.rollDir.x;dz=P.rollDir.z;vel=11.5;
  if(Math.random()<dt*30)burst(P.pos.clone().add(new THREE.Vector3(0,0.3,0)),0xcbb98a,2,1.6)}
 else if(P.dashT>0){P.dashT-=dt;dx=P.dashDir.x;dz=P.dashDir.z;vel=21;
  P.ghostT-=dt;if(P.ghostT<=0){P.ghostT=0.045;spawnGhost()}}
 if(dx||dz){
  const alvo=P.mounted||P;
  const nx=alvo.pos.x+dx*vel*dt,nz=alvo.pos.z+dz*vel*dt;
  const livre=(px,pz)=>{
   if(px*px+pz*pz>=WORLD_R*WORLD_R)return false;
   if(!P.climb&&colliders.some(k=>{const ddx=px-k.x,ddz=pz-k.z,r=k.r+0.5;
     return ddx*ddx+ddz*ddz<r*r}))return false;
   const voando=P.mounted&&P.mounted.s.voa&&alvo.pos.y>groundY(alvo.pos.x,alvo.pos.z)+1.2;
   const noAr=!P.mounted&&P.pos.y>groundY(P.pos.x,P.pos.z)+0.35;
   if(voando||noAr||P.climb||P.swim)return true;
   return podeAndar(alvo.pos.x,alvo.pos.z,px,pz,vel*dt*1.2+0.14);
  };
  if(livre(nx,nz)){alvo.pos.x=nx;alvo.pos.z=nz}
  else if(livre(nx,alvo.pos.z))alvo.pos.x=nx;   // desliza pela encosta ingreme
  else if(livre(alvo.pos.x,nz))alvo.pos.z=nz;
  alvo.yaw=Math.atan2(dx,dz);
  if(P.mounted){P.mounted.moving=true;P.pos.x=P.mounted.pos.x;P.pos.z=P.mounted.pos.z}
 }
 if(P.mounted){
  const c=P.mounted,gy=groundY(c.pos.x,c.pos.z);
  if(c.s.voa){
   if(keys.Space)c.pos.y=Math.min(gy+42,c.pos.y+13*dt);
   else if(keys.ControlLeft)c.pos.y=Math.max(gy,c.pos.y-13*dt);
   else c.pos.y=Math.max(gy+2.5,c.pos.y-2.2*dt);
  }else c.pos.y=gy;
  // balanca junto com o passo do dino, segurando na sela
  const passo=c.moving?Math.abs(Math.sin(c.animT))*0.17*c.s.escala:0;
  P.pos.y=c.pos.y+1.7*c.s.escala+passo;
  P.group.rotation.y=c.yaw;
  P.group.rotation.x=c.moving?Math.sin(c.animT*2)*0.05:0;
 }else{
  const gy=groundY(P.pos.x,P.pos.z);
  // escalar: encostado em arvore/pedra/parede e segurando Espaco
  const pertoColisor=colliders.some(k=>{
    const ddx=P.pos.x-k.x,ddz=P.pos.z-k.z,r=k.r+1.0;
    return ddx*ddx+ddz*ddz<r*r});
  P.climb=pertoColisor&&keys.Space&&P.pos.y<gy+4.4&&!P.swim;
  if(P.climb){
   P.pos.y+=2.3*dt;P.velY=0;
  }else if(P.swim){
   // nadar: bracada na superficie, Ctrl mergulha, Espaco sobe
   const fundo=Math.max(gy+0.45,-1.6);
   if(keys.ControlLeft)P.pos.y=Math.max(fundo,P.pos.y-2.4*dt);
   else if(keys.Space)P.pos.y=Math.min(0.72,P.pos.y+2.6*dt);
   else P.pos.y+=(0.68-P.pos.y)*Math.min(1,dt*3);
   P.velY=0;
   if(Math.random()<dt*7)burst(P.pos.clone().add(new THREE.Vector3(0,0.85,0)),0xbfe8ff,2,1.2);
  }else{
   // pulo em 3 partes: agacha rapidinho, sobe, cai
   if(keys.Space&&P.pos.y<=gy+0.05&&P.stam>4&&P.jumpPrep<=0&&P.velY<=0){
    P.jumpPrep=0.09;P.stam-=4;
   }
   if(P.jumpPrep>0){
    P.jumpPrep-=dt;
    if(P.jumpPrep<=0){P.velY=8.4;sfx('pulo');
     burst(P.pos.clone().add(new THREE.Vector3(0,0.15,0)),0xcbb98a,7,1.8)}
   }
   const noAr=P.pos.y>gy+0.05;
   if(noAr)P.airT+=dt;else P.airT=0;
   P.fallV=P.velY;
   P.velY-=24*dt;P.pos.y+=P.velY*dt;
   if(P.pos.y<gy){
    // pouso: impacto + poeira (mais forte caindo de altura)
    if(P.fallV<-6){
     P.landT=0.32;
     burst(P.pos.clone().add(new THREE.Vector3(0,0.2,0)),0xcbb98a,
       P.fallV<-13?22:12,2.6);
     if(P.fallV<-13){sacudir(0.18,0.3);P.stam=Math.max(0,P.stam-14)}
    }
    P.pos.y=gy;P.velY=0;
   }
   if(P.pos.y<0.7&&gy<0.35)P.pos.y=Math.max(P.pos.y,Math.min(0.7,gy+0.45));
  }
  P.group.rotation.y=(mx||mz||P.rollT>0)?Math.atan2(dx,dz):camYaw;
 }
 P.movendo=!!(dx||dz);
 velocidadeAtual=P.movendo?vel:0;
 if(P.movendo&&P.swim&&Math.random()<dt*20) // esteira/respingo nadando
  burst(new THREE.Vector3(P.pos.x-dx*0.7,0.72,P.pos.z-dz*0.7),0xd8f2ff,3,1.5);
 if(P.movendo&&P.mounted&&groundY(P.mounted.pos.x,P.mounted.pos.z)<0.35&&
    Math.random()<dt*16) // esteira da montaria na agua
  burst(new THREE.Vector3(P.mounted.pos.x-dx*2.2,0.72,P.mounted.pos.z-dz*2.2),0xd8f2ff,5,2.0);
 if(P.movendo&&!P.mounted&&P.pos.y<=groundY(P.pos.x,P.pos.z)+0.12){
  passoAcc+=vel*dt;
  if(passoAcc>2.1){passoAcc=0; // cada passo: pegada + poeira ou respingo
   const gyP=groundY(P.pos.x,P.pos.z);
   if(gyP<0.9){burst(new THREE.Vector3(P.pos.x,0.75,P.pos.z),0xbfe8ff,correndo?7:4,1.7)}
   else{
    if(pegadas&&quality!=='baixa'){
     const lado=(pegadaIdx%2?0.22:-0.22);
     setInstance(pegadas,pegadaIdx%90,
      P.pos.x+Math.cos(P.group.rotation.y)*lado,gyP+0.04,
      P.pos.z-Math.sin(P.group.rotation.y)*lado,
      P.group.rotation.y,1,1.6,1,-Math.PI/2);
     pegadas.instanceMatrix.needsUpdate=true;pegadaIdx++}
    if(correndo)burst(new THREE.Vector3(P.pos.x,gyP+0.18,P.pos.z),0xcbb98a,3,1.4);
   }}}
 animarJogador(dt,agora,mx,mz,correndo);
 posicionarCamera(dt);
 if(P.shieldT>0&&Math.random()<dt*20)burst(P.pos.clone().add(new THREE.Vector3(0,1.3,0)),0x88aaff,2,1.5);
 if(frameNo%9===0)$('prompt').textContent=promptText();
}
function posicionarCamera(dt){
 // balanco leve ao andar/correr + FOV abrindo ao correr (sensacao de velocidade)
 const correndoCam=(keys.ShiftLeft||keys.ShiftRight)&&(keys.KeyW||keys.KeyS)&&!P.mounted&&!P.swim;
 const fovAlvo=(+$('fov').value)+(correndoCam?7:0)+
  (borraoOn?clamp((velocidadeAtual-10)*0.45,0,6):0); // item 11: FOV de velocidade
 if(Math.abs(camera.fov-fovAlvo)>0.05){camera.fov+=(fovAlvo-camera.fov)*Math.min(1,dt*5);
  camera.updateProjectionMatrix()}
 const bob=(P.movendo&&!P.mounted&&!P.swim)?Math.sin(P.animT*2)*0.055:0;
 const alvo=new THREE.Vector3(P.pos.x,P.pos.y+2.1+bob,P.pos.z);
 if(firstPerson)camera.position.copy(alvo);
 else camera.position.set(
  P.pos.x-Math.sin(camYaw)*Math.cos(camPitch)*camDist,
  P.pos.y+2.1+bob+Math.sin(camPitch)*camDist,
  P.pos.z-Math.cos(camYaw)*Math.cos(camPitch)*camDist);
 if(shakeT>0){ // tremida de camera (rugido, ultimate, impacto)
  shakeT-=dt;
  camera.position.x+=rand(-1,1)*shakeAmp;camera.position.y+=rand(-1,1)*shakeAmp*0.7;
  if(shakeT<=0)shakeAmp=0;
 }
 camera.lookAt(alvo.x+Math.sin(camYaw)*8,alvo.y-Math.sin(camPitch)*4,alvo.z+Math.cos(camYaw)*8);
}
function animarJogador(dt,agora,mx,mz,correndo){
 const g=P.group,ud=g.userData;
 const andando=(mx||mz)&&!P.mounted;
 const parado=!andando&&!P.mounted&&P.rollT<=0;
 if(parado)P.idleT+=dt;else P.idleT=0;
 P.animT+=dt*(andando?(correndo?13.5:9):2);
 const legs=ud.legs,arms=ud.arms,head=ud.head;
 const gy=groundY(P.pos.x,P.pos.z);
 const noAr=!P.mounted&&!P.swim&&P.pos.y>gy+0.12;
 // pernas: andar/correr, pulo, nado, escalar, agachar, montaria
 legs.forEach((l,i)=>{
  let v=0;
  if(P.mounted)v=-0.95;
  else if(P.rollT>0)v=i?-1.9:-0.7;
  else if(P.swim)v=Math.sin(agora*9+i*Math.PI)*0.75;          // pernada
  else if(P.climb)v=Math.sin(agora*7+i*Math.PI)*0.9;          // pe alternando
  else if(noAr)v=P.velY>0?(i?-0.85:-0.35):(i?0.45:-0.25);     // sobe dobrado, cai esticando
  else if(P.crouch)v=i?0.95:0.55;
  else if(andando)v=Math.sin(P.animT+(i?Math.PI:0))*(correndo?0.95:0.7);
  l.rotation.x=v;
 });
 // bracos base (andar/correr/idle) — ataque entra por cima sem travar as pernas (blend)
 arms.forEach((a,i)=>{
  let v=0;
  if(P.mounted)v=-0.75;                                        // segurando na sela
  else if(P.swim)v=Math.sin(agora*6.4+i*Math.PI)*2.4-1.2;      // bracada
  else if(P.climb)v=Math.sin(agora*7+(i?0:Math.PI))*1.5-1.6;   // mao alternando
  else if(noAr)v=i?-2.5:-1.9;                                  // bracos pra cima no pulo
  else if(andando)v=Math.sin(P.animT+(i?0:Math.PI))*(correndo?0.95:0.6);
  else v=Math.sin(agora*1.8+i*2)*0.07;                         // idle respirando
  a.rotation.x=v;a.rotation.z=i?0.08:-0.08;
 });
 // inclinacao do corpo: correr pra frente, agachar, nadar, coletar, pouso, dano
 let pitch=0,squash=1;
 if(correndo&&andando)pitch=0.24;
 else if(andando)pitch=0.07;
 if(P.crouch){pitch=0.5;squash=0.76}
 if(P.swim)pitch=P.pos.y<0.45?1.25:1.02;
 if(P.bendT>0)pitch+=Math.sin(Math.min(1,P.bendT/0.55)*Math.PI)*0.55; // abaixar pra pegar
 if(P.jumpPrep>0)squash=0.82;                                  // agacha pra pular
 if(P.landT>0)squash=1-Math.sin(Math.min(1,P.landT/0.32)*Math.PI)*0.24; // joelho dobrando
 if(P.ultT>0)pitch=-0.18;
 if(P.rollT>0){
  const p=1-Math.max(0,P.rollT)/0.42;
  g.rotation.x=p*Math.PI*2;                                    // rolamento completo
 }else g.rotation.x=pitch;
 g.scale.set(P.loboT>0?1.28:1,(P.loboT>0?1.28:1)*squash,P.loboT>0?1.28:1);
 if(P.hurtT>0)g.rotation.z=Math.sin(agora*55)*0.09;else g.rotation.z=0;
 // cabeca: idle olhando pro lado, piscar, boca comendo
 if(head){
  head.rotation.y=parado?Math.sin(agora*0.55)*0.55:0;
  head.rotation.x=P.eatT>0?Math.sin(agora*10)*0.14-0.1:0;
 }
 if(ud.eyes)ud.eyes.scale.y=((agora%3.7)<0.12)?0.12:1;
 if(ud.mouth)ud.mouth.scale.y=P.eatT>0?2.6:1;
 if(ud.torso){const r=1+Math.sin(agora*2.1)*(parado?0.035:0.015);ud.torso.scale.set(r,1,r)}
 // comer/beber: leva a mao na boca
 if(P.eatT>0){
  arms[1].rotation.x=-2.35+Math.sin(agora*10)*0.22;
  arms[1].rotation.z=-0.35;
 }
 // escudo levantado (botao direito) + impacto
 if(blocking||P.blockT>0){
  arms[0].rotation.x=-1.45-(P.blockT>0?Math.sin(P.blockT/0.35*Math.PI)*0.3:0);
  arms[0].rotation.z=0.25;
 }
 // arco puxando a corda tremendo / recuo ao soltar
 if(P.drawT>0){
  arms[0].rotation.x=-1.5;                                     // braco do arco esticado
  arms[1].rotation.x=-1.15+Math.sin(agora*47)*0.035;           // puxando e tremendo
  arms[1].rotation.z=-0.55;
 }else if(P.atkKind==='soltou'&&P.atkAnimT>0){
  arms[1].rotation.x=-0.4;arms[0].rotation.x=-1.35;            // recuo
 }
 // ataque corpo a corpo / ferramenta / cajado (combo de espada)
 if(P.atkAnimT>0&&P.atkKind!=='soltou'){
  const p=1-Math.max(0,P.atkAnimT)/P.atkDur;                  // 0..1 do golpe
  const swing=Math.sin(Math.min(1,p)*Math.PI);
  if(P.atkKind==='cajado'){
   arms[1].rotation.x=-2.2+swing*1.4;
   arms[1].rotation.z=Math.sin(p*Math.PI*2)*0.9;               // gira o cajado
  }else if(P.atkKind==='ferramenta'){
   arms[1].rotation.x=-2.7+swing*2.1;                          // machadada / picaretada
   arms[0].rotation.x=-1.4+swing*0.8;
  }else if(P.combo===0){                                       // golpe 1: direita
   arms[1].rotation.x=-0.5-swing*1.7;arms[1].rotation.z=-0.9+swing*1.5;
  }else if(P.combo===1){                                       // golpe 2: esquerda
   arms[1].rotation.x=-0.7-swing*1.5;arms[1].rotation.z=0.9-swing*1.6;
  }else{                                                       // golpe 3: de cima pra baixo
   arms[1].rotation.x=-2.9+swing*2.5;arms[0].rotation.x=-2.2+swing*1.6;
   g.rotation.x+=swing*0.22;
  }
 }
 // magia / ultimate: bracos pra cima, cristal brilhando
 if(P.castT>0||P.ultT>0){
  const k=P.ultT>0?1:Math.sin(Math.min(1,P.castT/0.55)*Math.PI);
  arms[1].rotation.x=-2.85*k;arms[0].rotation.x=-2.5*k;
  arms[1].rotation.z=Math.sin(agora*14)*0.4*k;
 }
 const cristal=ud.armaPartes&&ud.armaPartes.cristal;
 if(cristal){
  const brilho=P.castT>0||P.ultT>0?1.9:1+Math.sin(agora*4)*0.18;
  cristal.scale.setScalar(brilho);
 }
 if(ud.bolha){ud.bolha.visible=P.shieldT>0;
  if(P.shieldT>0)ud.bolha.scale.setScalar(1+Math.sin(agora*7)*0.05)}
 updateWeaponVisual();
 g.visible=!firstPerson&&P.invisT<=0;
}
function updateNPCs(dt){
 for(const n of npcs){
  n.group.visible=dist2(P.pos,n.pos)<QUAL[quality].view*QUAL[quality].view;
  if(!n.group.visible)continue;
  n.t-=dt;
  if(n.t<=0){n.t=rand(3,7);n.tx=n.pos.x+rand(-24,24);n.tz=n.pos.z+rand(-24,24)}
  if(n.tx!==undefined){
   const dx=n.tx-n.pos.x,dz=n.tz-n.pos.z,L=Math.hypot(dx,dz);
   if(L>1){n.yaw=Math.atan2(dx,dz);n.pos.x+=dx/L*2.6*dt;n.pos.z+=dz/L*2.6*dt;n.moving=true}
   else n.moving=false;
  }
  n.pos.y=groundY(n.pos.x,n.pos.z);n.group.rotation.y=n.yaw;
  n.animT+=dt*(n.moving?8:2);
  n.group.userData.legs.forEach((l,i)=>l.rotation.x=n.moving?Math.sin(n.animT+(i?Math.PI:0))*0.6:0);
  n.group.userData.arms.forEach((a,i)=>a.rotation.x=n.moving?Math.sin(n.animT+(i?0:Math.PI))*0.5
    :Math.sin(performance.now()/900+i*2+n.animT)*0.08);
  const nh=n.group.userData.head;
  if(nh)nh.rotation.y=n.moving?0:Math.sin(performance.now()/1600+n.animT)*0.5;
  const ne=n.group.userData.eyes;
  if(ne)ne.scale.y=((performance.now()/1000+n.animT)%4.1)<0.12?0.12:1;
 }
}
const _skyNoite=new THREE.Color(0x0d1830),_skyDia=new THREE.Color(0xa8d4f0),
 _skyPor=new THREE.Color(0xf2a65e),_skyTopDia=new THREE.Color(0x3d7dc4),
 _skyTopNoite=new THREE.Color(0x060d24),_skyCor=new THREE.Color();
const _solDia=new THREE.Color(0xfff2cc),_solPor=new THREE.Color(0xff8a3d),
 _ceuLuzDia=new THREE.Color(0xd8f0ff),_ceuLuzNoite=new THREE.Color(0x5a6f9e),
 _chaoDia=new THREE.Color(0x4a6a3a),_chaoNoite=new THREE.Color(0x24301f),
 _nuvemDia=new THREE.Color(0xffffff),_nuvemNoite=new THREE.Color(0x3c465e),
 _nuvemPor=new THREE.Color(0xffb37a);
function updateSky(dt){
 dayT+=dt/420; // dia completo em 7 minutos
 if(dayT>=1){dayT-=1;day++}
 const ang=dayT*Math.PI*2-Math.PI/2;
 const alt=Math.sin(ang);
 // sol baixo no por do sol = sombras longas; a noite vira luar fraco azulado
 const altSol=Math.max(alt,0.045);
 sun.position.set(P.pos.x+Math.cos(ang)*190,altSol*190+14,P.pos.z+78);
 sun.target.position.set(P.pos.x,P.pos.y,P.pos.z);
 sun.intensity=alt>0?clamp(alt*1.9,0.12,1.85):0.16;
 hemi.intensity=0.54+clamp(alt,0,1)*0.68; // noite nunca fica preta
 const porF=clamp(1-Math.abs(alt)*3.2,0,1); // perto do horizonte = por do sol
 sun.color.copy(_solDia).lerp(_solPor,porF);
 hemi.color.copy(_ceuLuzNoite).lerp(_ceuLuzDia,clamp(alt*1.6+0.25,0,1)).lerp(_solPor,porF*0.35);
 hemi.groundColor.copy(_chaoNoite).lerp(_chaoDia,clamp(alt*1.6+0.25,0,1));
 if(cloudMat){cloudMat.color.copy(_nuvemNoite).lerp(_nuvemDia,clamp(alt*1.6+0.3,0,1))
   .lerp(_nuvemPor,porF*0.7);
  cloudMat.emissive.copy(cloudMat.color).multiplyScalar(0.35)}
 const diaF=clamp(alt*1.6+0.25,0,1);nightF=1-diaF;
 _sunDir.set(Math.cos(ang),alt,0.41).normalize();
 // item 8: luz atravessando a folha (copa acende contra o sol, mais no fim de tarde)
 for(const lm of leafMats){
  lm.emissive.setHex(0x2e7d32).lerp(new THREE.Color(0x9a7b1e),porF*0.65);
  lm.emissiveIntensity=quality==='baixa'?0.05:0.1+diaF*0.22+porF*0.5;
 }
 if(frameNo%3===0)atualizarRaiosSol(alt,porF);
 atualizarParticulasAmbiente(dt,alt);
 // item 5: ambiente HDRI do ceu, regenerado quando a hora muda de verdade
 if(running&&(Math.abs(dayT-ultimoEnvT)>0.05||ultimoEnvT<0)&&!gerarAmbienteCeu._agendado){
  ultimoEnvT=dayT;gerarAmbienteCeu._agendado=true;
  const top=_skyTopNoite.clone().lerp(_skyTopDia,diaF),bot=_skyCor.clone(),
   cor=sun.color.clone(),forca=clamp(alt*2.2+0.2,0,1.2);
  setTimeout(()=>{gerarAmbienteCeu._agendado=false;
   gerarAmbienteCeu(top,bot,cor,forca)},1200); // fora do caminho do carregamento
 }
 // item 12: correcao de cor de cinema (grade quente/fria + exposicao por hora)
 if(frameNo%10===0){
  const gr=$('grade');
  if(gr)gr.style.opacity=quality==='baixa'?0.25:(0.4+porF*0.55);
  if(quality!=='baixa')renderer.toneMappingExposure=1.04+porF*0.14-nightF*0.06;
 }
 if(frameNo%14===0&&quality!=='baixa') // faisca nos cristais perto
  for(const n of nodes)if(n.spin&&dist2(P.pos,n.pos)<1600&&Math.random()<0.5)
   burst(n.pos.clone().add(new THREE.Vector3(rand(-0.5,0.5),rand(0.4,1.2),rand(-0.5,0.5))),0xffffff,2,0.7);
 _skyCor.copy(_skyNoite).lerp(_skyDia,diaF);
 if(Math.abs(alt)<0.22)_skyCor.lerp(_skyPor,0.55);
 scene.background=_skyCor;scene.fog.color.copy(_skyCor);
 if(skyDome){
  skyDome.material.uniforms.bot.value.copy(_skyCor);
  skyDome.material.uniforms.top.value.copy(_skyTopNoite).lerp(_skyTopDia,diaF);
  skyDome.position.copy(camera.position);
  skyDome.material.uniforms.sunDir.value.set(Math.cos(ang),alt,0.41).normalize();
  skyDome.material.uniforms.sunCor.value.copy(sun.color);
  skyDome.material.uniforms.sunForca.value=clamp(alt*2.2+0.25,0,1.15);
  sunBall.position.set(camera.position.x+Math.cos(ang)*650,alt*650+40,camera.position.z+260);
  sunBall.visible=alt>-0.12;
  moonBall.position.set(camera.position.x-Math.cos(ang)*650,-alt*650+40,camera.position.z-260);
  moonBall.visible=alt<0.12;
  stars.position.copy(camera.position);
  stars.material.opacity=clamp(-alt*1.8,0,0.95);
 }
 for(const cl of clouds){cl.position.x+=dt*1.6;if(cl.position.x>340)cl.position.x=-340}
 water.material.opacity=0.6+clamp(alt,0,1)*0.15;
 water.position.y=0.55+Math.sin(performance.now()/1400)*0.07; // onda simples
 {const tAgua=performance.now()/1000; // agua viva: textura deslizando = correnteza/brilho
  if(water.material.map){water.material.map.offset.set(tAgua*0.008,tAgua*0.005)}
  if(water.material.normalMap){water.material.normalMap.offset.set(-tAgua*0.011,tAgua*0.007)}
  water.material.color.setHex(0x0d3a5c).lerp(new THREE.Color(0x1f7fc4),clamp(alt*1.7+0.3,0,1))
   .lerp(new THREE.Color(0xd97a3a),clamp(1-Math.abs(alt)*3.2,0,1)*0.35)} // dourada no por do sol
 // chao molhado na chuva: escurece e brilha; seca devagar depois
 wetF=clamp(wetF+(raining?dt*0.08:-dt*0.02),0,1);
 if(terrenoMat){terrenoMat.roughness=0.97-wetF*0.45;
  terrenoMat.color.setScalar(1-wetF*0.28)}
 scene.fog.far=QUAL[quality].fogFar*(raining?0.55:1); // neblina fecha na chuva
 scene.fog.near=QUAL[quality].fogNear*(raining?0.6:1);
 const hh=Math.floor(dayT*24),mm=Math.floor((dayT*24-hh)*60);
 const clockTxt=`${alt>0?'☀':'🌙'} Dia ${day} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
 if(updateSky._clock!==clockTxt){updateSky._clock=clockTxt;$('clock').textContent=clockTxt}
 if(window.__alien)window.__alien.userData.spin.rotation.y+=dt*0.35;
 rainT-=dt;
 if(rainT<=0){raining=!raining;rainT=raining?rand(25,45):rand(70,150);
  if(running)toast(raining?'🌧 Começou a chover...':'☀ A chuva parou.')}
 if(rain){rain.visible=raining;
  if(raining){rain.position.set(P.pos.x,P.pos.y,P.pos.z);
   const rp=rain.geometry.attributes.position,lim=Math.min(rp.count,QUAL[quality].rain);
   rain.geometry.setDrawRange(0,lim);
   for(let i=0;i<lim;i++){let y=rp.getY(i)-28*dt;if(y<0)y=35;rp.setY(i,y)}
   rp.needsUpdate=true}}
 frameNo++;
 if(frameNo%3===0)updateGrass(); // grama perto do jogador, balancando no vento
 if(foamMesh)foamMesh.material.opacity=0.3+0.16*Math.sin(performance.now()/900);
 for(const b of birds){const u=b.userData,a=u.fase+performance.now()/1000*u.vel;
  b.position.set(u.cx+Math.cos(a)*u.raio,u.alt+Math.sin(performance.now()/700+u.fase)*2.2,
   u.cz+Math.sin(a)*u.raio);
  b.rotation.y=-a+(u.vel>0?Math.PI:0);
  const bat=Math.sin(performance.now()/130+u.fase*4)*0.55;
  if(u.asaL)u.asaL.rotation.z=-0.25-bat;
  if(u.asaR)u.asaR.rotation.z=0.25+bat}
 if(frameNo%2===0)for(const n of nodes)if(n.spin&&dist2(P.pos,n.pos)<8100){
  n.group.rotation.y+=dt*2.8;
  n.group.position.y=groundY(n.pos.x,n.pos.z)+1+Math.sin(performance.now()/500+n.pos.x)*0.18}
}
let _minimapBase=null;
function drawMinimap(){
 const cv=$('minimap'),ctx=cv.getContext('2d'),S=cv.width,esc=S/(WORLD_R*2);
 if(!_minimapBase){ // relevo de verdade: cor por altura, sombreado pela inclinacao
  _minimapBase=document.createElement('canvas');_minimapBase.width=_minimapBase.height=S;
  const b=_minimapBase.getContext('2d'),N=110,cel=S/N;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x=(i/N-0.5)*WORLD_R*2,z=(j/N-0.5)*WORLD_R*2,y=groundY(x,z);
   let cor;
   if(y<0.55)cor='#1d5c8a';
   else if(y<1.6)cor='#e0cd96';
   else if(y<7)cor='#3d8b4f';
   else if(y<13)cor='#5d8a4a';
   else if(y<20)cor='#8a8272';
   else cor='#eef4fb';
   if(Math.hypot(x-150,z+120)<34&&y>10)cor='#6e4a3a';
   b.fillStyle=cor;b.fillRect(i*cel,j*cel,cel+1,cel+1);
   const sombra=clamp((groundY(x+4,z)-y)*0.09,-0.28,0.28);
   b.fillStyle=sombra>0?'rgba(255,255,255,'+sombra+')':'rgba(0,0,0,'+(-sombra)+')';
   b.fillRect(i*cel,j*cel,cel+1,cel+1);
  }
 }
 ctx.drawImage(_minimapBase,0,0);
 const pt=(x,z,cor,r=3)=>{ctx.fillStyle=cor;ctx.beginPath();
  ctx.arc(S/2+x*esc,S/2+z*esc,r,0,6.3);ctx.fill()};
 pt(-120,-110,'#ddd',5);pt(95,-45,'#3fc',5);pt(150,-120,'#f60',5);
 for(const c of creatures)if(c.domado)pt(c.pos.x,c.pos.z,'#ff8',3);
 for(const n of npcs)pt(n.pos.x,n.pos.z,'#8cf',2.5);
 pt(P.pos.x,P.pos.z,'#fff',4);
 ctx.strokeStyle='#000';ctx.beginPath();
 ctx.moveTo(S/2+P.pos.x*esc,S/2+P.pos.z*esc);
 ctx.lineTo(S/2+(P.pos.x+Math.sin(camYaw)*22)*esc,S/2+(P.pos.z+Math.cos(camYaw)*22)*esc);ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.fillText('N',S/2-4,15);
}

/* ---------- salvar / carregar ---------- */
function saveGame(silencioso){
 const dados={nome:P.nome,classe:P.classe,nivel:P.nivel,xp:P.xp,hp:P.hp,maxhp:P.maxhp,
  maxmana:P.maxmana,inv:P.inv,armas:P.armas,vestimenta:P.vestimenta,pos:[P.pos.x,P.pos.z],dia:day,dayT,
  estruturas:structures.map(s=>({id:s.id,x:s.pos.x,z:s.pos.z,rot:s.rot,guardado:s.guardado})),
  domados:creatures.filter(c=>c.domado).map(c=>({tipo:c.tipo,nome:c.nome,x:c.pos.x,z:c.pos.z,selado:!!c.selado}))};
 try{localStorage.setItem('arkon-save',JSON.stringify(dados));
  if(!silencioso)toast('💾 Mundo salvo!')}catch(e){if(!silencioso)toast('Não consegui salvar neste navegador.')}
}
function loadGame(){
 try{
  const d=JSON.parse(localStorage.getItem('arkon-save'));
  if(!d)return false;
  startGame(d.classe,d.nome,true);
  Object.assign(P,{nivel:d.nivel,xp:d.xp,hp:d.hp,maxhp:d.maxhp,maxmana:d.maxmana,
    inv:d.inv,armas:d.armas});
  P.vestimenta=d.vestimenta!==undefined?d.vestimenta:
   ((P.inv.armadura_ferro||0)>0?'ferro':(P.inv.armadura_couro||0)>0?'couro':
    (P.inv.roupa_palha||0)>0?'palha':null);
  atualizarRoupaJogador();
  P.pos.x=d.pos[0];P.pos.z=d.pos[1];P.pos.y=groundY(P.pos.x,P.pos.z);
  day=d.dia||1;dayT=d.dayT||0.35;
  for(const s of d.estruturas||[]){
   const saveInv=P.inv[s.id]||0;P.inv[s.id]=saveInv+1;
   const px=P.pos.x,pz=P.pos.z,cy=camYaw;
   P.pos.x=s.x-Math.sin(s.rot)*4;P.pos.z=s.z-Math.cos(s.rot)*4;camYaw=s.rot;
   placeStructure(s.id);
   const st=structures[structures.length-1];if(st)st.guardado=s.guardado;
   P.pos.x=px;P.pos.z=pz;camYaw=cy;
  }
  for(const t of d.domados||[]){
   const c=spawnCreature(t.tipo,t.x,t.z);
   c.domado=true;c.nome=t.nome;c.selado=t.selado;c.state='seguir';
  }
  toast('Mundo carregado. Bom jogo, '+P.nome+'!');
  updateHUD();return true;
 }catch(e){return false}
}

/* ---------- início / menu ---------- */
function applyQuality(q){
 quality=QUAL[q]?q:'media';
 const cfg=QUAL[quality];
 dynRatio=Math.min(dynRatio||cfg.pr,cfg.pr);
 if(!renderer)return;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,cfg.pr,dynRatio));
 if(THREE.sRGBEncoding!==undefined)renderer.outputEncoding=THREE.sRGBEncoding;
 renderer.toneMapping=quality==='baixa'?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.08;
 if(scene){scene.fog.near=cfg.fogNear;scene.fog.far=cfg.fogFar}
 const sombras=quality!=='baixa'; // baixa leve sem sombra real; media 1024, alta 2048
 renderer.shadowMap.enabled=sombras;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 if(sun){sun.castShadow=sombras;
  const tam=quality==='alta'?2048:1024;
  if(sun.shadow.mapSize.x!==tam){sun.shadow.mapSize.set(tam,tam);
   if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
 const sombraMudou=applyQuality._sombras!==undefined&&applyQuality._sombras!==sombras;
 applyQuality._sombras=sombras;
 if(scene)scene.traverse(o=>{if(o.material){
  if(sombraMudou)o.material.needsUpdate=true;
  if(o.material.isMeshStandardMaterial)
   o.material.envMapIntensity=quality==='baixa'?0:0.38}});
 if(quality==='baixa'&&scene)scene.environment=null;
 if(aoMesh)aoMesh.visible=quality!=='baixa';
 for(const cl of clouds)cl.visible=quality!=='baixa';
 const vg=$('vignette');
 if(vg)vg.style.display=($('vignette-on')&&$('vignette-on').checked&&quality!=='baixa')?'block':'none';
 updateGrass();
}
function saveSettings(){
 try{localStorage.setItem('arkon-settings',JSON.stringify({
  quality,fov:$('fov').value,fpsLimit,showFps,
  vignette:$('vignette-on')?$('vignette-on').checked:true,censura,reflexo:reflexoOn,borrao:borraoOn,
  adulto:$('adulto-confirm')?$('adulto-confirm').checked:false}))}catch(e){}
}
function loadSettings(){
 try{const d=JSON.parse(localStorage.getItem('arkon-settings'));if(!d)return;
  if(d.quality){$('quality').value=d.quality;$('quality2').value=d.quality}
  if(d.fov){$('fov').value=d.fov;$('fov2').value=d.fov;$('fovv').textContent=d.fov+'°'}
  fpsLimit=d.fpsLimit||0;
  if($('fpslimit'))$('fpslimit').value=String(fpsLimit);
  if($('fpslimit2'))$('fpslimit2').value=String(fpsLimit);
  showFps=d.showFps!==false;
  if($('showfps'))$('showfps').checked=showFps;
  if($('vignette-on'))$('vignette-on').checked=d.vignette!==false;
  reflexoOn=d.reflexo!==false;borraoOn=d.borrao!==false;
  if($('reflexo-on'))$('reflexo-on').checked=reflexoOn;
  if($('reflexo-on2'))$('reflexo-on2').checked=reflexoOn;
  if($('borrao-on'))$('borrao-on').checked=borraoOn;
  if($('borrao-on2'))$('borrao-on2').checked=borraoOn;
  censura=!!d.censura;
  if($('censura-on'))$('censura-on').checked=censura;
  if($('censura-on2'))$('censura-on2').checked=censura;
  if($('adulto-confirm'))$('adulto-confirm').checked=!!d.adulto;
 }catch(e){}
}
function startGame(classe,nome,continuando){
 if(!scene)buildWorld();
 P.classe=classe;P.nome=nome||'Aventureiro';
 const c=CLASSES[classe];
 if(!continuando){
  P.maxhp=c.hp;P.hp=c.hp;P.maxmana=c.mana;P.mana=c.mana;P.nivel=1;P.xp=0;
  P.inv={madeira:0,pedra:0,fibra:0,fruta:6,carne:0,couro:0,metal:0,flecha:12,flecha_tranq:4};
  P.armas={machado:true,picareta:true};
  P.vestimenta=null; // acorda sem nenhuma vestimenta, estilo Ark
  if(classe==='arqueiro')P.armas.arco=true;
  if(classe==='mago'||classe==='necromante')P.armas.cajado=true;
  if(classe==='guerreiro')P.armas.espada=true;
  P.pos.set(0,groundY(0,175),175);day=1;dayT=0.35;
 }
 $('menu').classList.add('hidden');$('help').classList.add('hidden');
 $('hud').classList.remove('hidden');
 running=true;paused=false;lastT=performance.now();
 P.dead=false;P.deathT=0;P.deathY=undefined;P.rollT=0;P.dashT=0;P.drawT=0;P.pendingShot=null;
 if(P.group)P.group.rotation.set(0,0,0);
 camera.fov=+$('fov').value;camera.updateProjectionMatrix();
 $('fps').style.display=showFps?'':'none';applyQuality($('quality').value);atualizarRoupaJogador();
 updateHUD();
 if(!continuando)toast('Você acordou sem roupa na praia, '+P.nome+'! Colete fibra (E) e fabrique a Roupa de Palha no Tab, se quiser se vestir.',6200);
}
const CLASS_ICON={guerreiro:'⚔',arqueiro:'🏹',mago:'🔮',domador:'🐾',necromante:'💀'};
function buildClassMenu(){
 $('classes').innerHTML=Object.entries(CLASSES).map(([id,c])=>
  `<button class="cls ${id===selClass?'sel':''}" data-cls="${id}">
   <span class="cls-ic">${CLASS_ICON[id]}</span><b>${c.nome}</b><small>${c.desc}</small>
   <small class="cls-stats">❤ ${c.hp} · 🔵 ${c.mana} mana<br>Poder: ${POWERS[c.poder].nome}</small></button>`).join('');
 document.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{
  selClass=b.dataset.cls;buildClassMenu()});
}
function confirmaAdulto(){
 if($('adulto-confirm')&&!$('adulto-confirm').checked){
  toast('Arkon é para maiores de 18 anos (contém nudez). Confirme sua idade no menu pra jogar.',4200);
  return false;
 }
 return true;
}
$('btn-new').onclick=()=>{if(confirmaAdulto())startGame(selClass,$('namein').value.trim())};
$('btn-cont').onclick=()=>{if(!confirmaAdulto())return;
 if(!loadGame())toast('Nenhum mundo salvo ainda. Comece um novo jogo.')};
if($('adulto-confirm'))$('adulto-confirm').onchange=saveSettings;
function ligaCensura(on){
 censura=!!on;
 if($('censura-on'))$('censura-on').checked=censura;
 if($('censura-on2'))$('censura-on2').checked=censura;
 atualizarRoupaJogador();saveSettings();
}
if($('censura-on'))$('censura-on').onchange=e=>ligaCensura(e.target.checked);
if($('censura-on2'))$('censura-on2').onchange=e=>ligaCensura(e.target.checked);
$('btn-help').onclick=()=>$('help').classList.remove('hidden');
$('btn-help-close').onclick=()=>$('help').classList.add('hidden');
$('fov').oninput=e=>{$('fovv').textContent=e.target.value+'°';$('fov2').value=e.target.value;saveSettings()};
$('quality').onchange=e=>{$('quality2').value=e.target.value;dynRatio=QUAL[e.target.value].pr;
 applyQuality(e.target.value);saveSettings()};
$('fpslimit').onchange=e=>{fpsLimit=+e.target.value;$('fpslimit2').value=e.target.value;saveSettings()};
$('showfps').onchange=e=>{showFps=e.target.checked;$('fps').style.display=showFps?'':'none';saveSettings()};
$('vignette-on').onchange=()=>{applyQuality(quality);saveSettings()};
function ligaReflexo(on){reflexoOn=!!on;
 if($('reflexo-on'))$('reflexo-on').checked=reflexoOn;
 if($('reflexo-on2'))$('reflexo-on2').checked=reflexoOn;saveSettings()}
function ligaBorrao(on){borraoOn=!!on;
 if($('borrao-on'))$('borrao-on').checked=borraoOn;
 if($('borrao-on2'))$('borrao-on2').checked=borraoOn;saveSettings()}
if($('reflexo-on'))$('reflexo-on').onchange=e=>ligaReflexo(e.target.checked);
if($('reflexo-on2'))$('reflexo-on2').onchange=e=>ligaReflexo(e.target.checked);
if($('borrao-on'))$('borrao-on').onchange=e=>ligaBorrao(e.target.checked);
if($('borrao-on2'))$('borrao-on2').onchange=e=>ligaBorrao(e.target.checked);
$('btn-resume').onclick=()=>{$('pause').classList.add('hidden');paused=false};
$('btn-save').onclick=()=>saveGame(false);
$('btn-menu').onclick=()=>{saveGame(true);location.reload()};
$('btn-respawn').onclick=()=>{
 $('death').classList.add('hidden');P.hp=P.maxhp;P.fome=80;P.mounted=null;
 P.dead=false;P.deathT=0;P.deathY=undefined;P.group.rotation.x=0;P.group.rotation.z=0;
 P.pos.set(0,groundY(0,175),175);running=true;lastT=performance.now();updateHUD();
};
$('quality2').onchange=e=>{$('quality').value=e.target.value;dynRatio=QUAL[e.target.value].pr;
 applyQuality(e.target.value);saveSettings()};
$('fpslimit2').onchange=e=>{fpsLimit=+e.target.value;$('fpslimit').value=e.target.value;saveSettings()};
$('fov2').oninput=e=>{$('fov').value=e.target.value;$('fovv').textContent=e.target.value+'°';
 if(camera){camera.fov=+e.target.value;camera.updateProjectionMatrix()}saveSettings()};
loadSettings();buildClassMenu();
if(!localStorage.getItem('arkon-save'))$('btn-cont').style.opacity=0.45;

/* ---------- controles ---------- */
function rolar(){
 if(!running||paused||P.dead||P.mounted||P.rollT>0||P.stam<12)return;
 let mx=0,mz=0;
 if(keys.KeyW)mz+=1;if(keys.KeyS)mz-=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1;
 if(!mx&&!mz)mz=1;
 const sin=Math.sin(camYaw),cos=Math.cos(camYaw);
 let dx=sin*mz+cos*mx,dz=cos*mz-sin*mx;
 const L=Math.hypot(dx,dz);dx/=L;dz/=L;
 P.rollDir={x:dx,z:dz};P.rollT=0.42;P.stam-=12;
 burst(P.pos.clone().add(new THREE.Vector3(0,0.3,0)),0xcbb98a,10,2);
}
const _ultimoToque={};
addEventListener('keydown',e=>{
 if(e.code==='Tab'||e.code==='F3')e.preventDefault();
 if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)&&!e.repeat){
  const agora=performance.now();
  if(agora-(_ultimoToque[e.code]||0)<300)rolar(); // toque duplo = esquiva rolando
  _ultimoToque[e.code]=agora;
 }
 if(e.code==='F3'){debugOn=!debugOn;$('debug').classList.toggle('hidden',!debugOn);return}
 keys[e.code]=true;
 if(!running)return;
 if(e.code==='Escape'){
  if(!$('panel').classList.contains('hidden'))closePanel();
  else if(paused){$('pause').classList.add('hidden');paused=false}
  else{paused=true;$('quality2').value=$('quality').value;
   $('fov2').value=camera.fov;$('pause').classList.remove('hidden')}
  return;
 }
 if(paused&&e.code!=='Tab'&&e.code!=='KeyI'&&e.code!=='KeyH')return;
 if(e.code.startsWith('Digit')){
  const i=+e.code.slice(5)-1;
  if(i>=0&&i<WEAPONS.length){weaponIdx=i;updateHUD()}
 }
 else if(e.code==='KeyE')interact();
 else if(e.code==='KeyF')toggleMount();
 else if(e.code==='KeyT'){
  const c=creatures.filter(x=>x.domado).sort((a,b)=>dist2(P.pos,a.pos)-dist2(P.pos,b.pos))[0];
  if(c){c.seguir=!c.seguir;toast(c.nome+(c.seguir?' vai te seguir.':' vai ficar parado.'))}
 }
 else if(e.code==='KeyQ'){
  const tipos=['flecha','flecha_fogo','flecha_tranq','flecha_veneno'];
  arrowType=tipos[(tipos.indexOf(arrowType)+1)%tipos.length];
  toast('Flecha: '+ITEMS[arrowType][1]);updateHUD();
 }
 else if(e.code==='KeyC'){firstPerson=!firstPerson;toast(firstPerson?'Primeira pessoa':'Terceira pessoa')}
 else if(e.code==='KeyR'){ // dash com rastro fantasma
  if(P.stam>=18&&P.dashT<=0){P.stam-=18;P.dashT=0.2;P.ghostT=0;
   P.dashDir={x:Math.sin(camYaw),z:Math.cos(camYaw)};
   P.group.rotation.x=0.3;
   burst(P.pos.clone().add(new THREE.Vector3(0,1,0)),0xaaddff,12,3)}
 }
 else if(e.code==='AltLeft'||e.code==='AltRight'){e.preventDefault();rolar()}
 else if(e.code==='KeyU'){
  if((P.inv.pocao_vida||0)>0&&P.hp<P.maxhp){P.inv.pocao_vida--;
   P.hp=Math.min(P.maxhp,P.hp+60);toast('🧪 +60 de vida');comerAnim()}
  else if((P.inv.comida||0)>0){P.inv.comida--;P.fome=100;P.hp=Math.min(P.maxhp,P.hp+15);
   toast('🍗 Comeu! Fome cheia.');comerAnim()}
  else if((P.inv.fruta||0)>0){P.inv.fruta--;P.fome=Math.min(100,P.fome+35);
   toast('🍎 Comeu uma fruta.');comerAnim()}
  else toast('Sem poção nem comida. Fabrique no Tab.');
  updateHUD();
 }
 else if(e.code==='Tab'||e.code==='KeyI'){
  if($('panel').classList.contains('hidden'))openPanel('inv');else closePanel();
 }
 else if(e.code==='KeyH'){
  if($('panel').classList.contains('hidden'))openPanel('build');else closePanel();
 }
 else if(e.code==='KeyZ')castPower(P.classe==='necromante'?'sombra':'fogo');
 else if(e.code==='KeyX')castPower('gelo');
 else if(e.code==='KeyC2')castPower('raio');
 else if(e.code==='KeyV')castPower('cura');
 else if(e.code==='KeyG')castPower('escudo');
 else if(e.code==='KeyN')castPower('teleporte');
 else if(e.code==='KeyM')castPower('invisivel');
 else if(e.code==='KeyJ')castPower('invocar');
 else if(e.code==='KeyK')castPower('meteoros');
 else if(e.code==='KeyL')castPower('lobisomem');
});
addEventListener('keyup',e=>keys[e.code]=false);
// tecla C é câmera; raio fica no botão de poder clicável e na tecla B
addEventListener('keydown',e=>{if(running&&!paused&&e.code==='KeyB')castPower('raio')});
const cv=$('c');
addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousedown',e=>{
 if(e.button===2){blocking=true;
  if(running&&(P.inv.escudo_ferro||0)<=0)toast('Fabrique um Escudo de Ferro (Tab) pra bloquear com o botão direito.');
  return}
 dragging=true;dragMoved=0;cv._x=e.clientX;cv._y=e.clientY});
addEventListener('mousemove',e=>{
 if(!dragging)return;
 const dx=e.clientX-cv._x,dy=e.clientY-cv._y;
 dragMoved+=Math.abs(dx)+Math.abs(dy);
 camYaw-=dx*0.005;camPitch=clamp(camPitch+dy*0.004,-0.15,1.1);
 cv._x=e.clientX;cv._y=e.clientY;
});
addEventListener('mouseup',e=>{
 if(e.button===2){blocking=false;return}
 if(dragging&&dragMoved<6)attack();dragging=false});
addEventListener('wheel',e=>{camDist=clamp(camDist+e.deltaY*0.02,4,16)});
addEventListener('resize',()=>{
 if(!renderer)return;
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);applyQuality(quality);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)saveGame(true)});

/* ---------- loop ---------- */
function loop(now){
 requestAnimationFrame(loop);
 if(!scene||!running)return; // no menu quem desenha e o menuCam (sem render duplo)
 if(fpsLimit&&now-lastRender<1000/fpsLimit-1)return;
 lastRender=now;
 let dt=Math.min(0.05,(now-lastT)/1000||0.016);lastT=now;
 if(hitstopT>0){hitstopT-=dt;dt*=0.07} // hitstop: peso no impacto
 for(const gh of ghosts)if(gh.t>0){gh.t-=dt;gh.m.opacity=Math.max(0,gh.t)*1.3;
  if(gh.t<=0)gh.g.visible=false}
 fpsCount++;fpsT+=dt;
 if(fpsT>=0.5){
  const fps=Math.round(fpsCount/fpsT);
  $('fps').textContent=fps+' FPS';
  // resolucao dinamica: cai se o FPS estiver baixo, volta se sobrar
  const cap=QUAL[quality].pr;
  if(fps<42&&dynRatio>0.6){dynRatio=Math.max(0.6,dynRatio-0.25);applyQuality(quality)}
  else if(fps>57&&dynRatio<cap){dynRatio=Math.min(cap,dynRatio+0.25);applyQuality(quality)}
  if(debugOn){
   const info=renderer.info.render;
   const ativos=creatures.filter(c=>c.group.visible).length;
   $('debug').innerHTML=`ARKON v0.12 · ${fps} FPS (limite ${fpsLimit||'sem'})<br>`+
    `Qualidade ${quality} · resolução x${dynRatio.toFixed(2)} · reflexo ${reflexoOn&&quality!=='baixa'?'ligado':'desligado'}<br>`+
    `Draw calls ${info.calls} · triângulos ${Math.round(info.triangles/1000)}k<br>`+
    `Criaturas visíveis ${ativos}/${creatures.length} · partículas ${particles.length}<br>`+
    `Posição ${Math.round(P.pos.x)}, ${Math.round(P.pos.z)} · Dia ${day}`;
  }
  fpsCount=0;fpsT=0;
 }
 if(!paused){
  updatePlayer(dt);updateCreatures(dt);updateNPCs(dt);
  updateProjectiles(dt);updateSky(dt);
  if(frameNo%6===0)drawMinimap(); // minimapa leve: ~10x/s
  saveTimer+=dt;if(saveTimer>25){saveTimer=0;saveGame(true)}
  if(Math.floor(now/500)!==loop._hud){loop._hud=Math.floor(now/500);updateHUD()}
 }
 // item 11: borrao de movimento nas bordas ao correr/montaria/dash
 const borraoAlvo=(borraoOn&&quality!=='baixa')?
  clamp((velocidadeAtual-6.5)/7,0,0.85):0; // correr a pe ja acende leve
 borraoF+=(borraoAlvo-borraoF)*Math.min(1,dt*6);
 const sb=$('speedblur');
 if(sb){sb.style.opacity=borraoF.toFixed(3);
  sb.style.display=borraoF>0.02?'block':'none'} // sem custo parado
 renderReflexo();
 renderer.render(scene,camera);
}
// cena de fundo do menu
buildWorld();
camYaw=2.6;P.pos.set(0,groundY(0,175),175);
(function menuCam(){
 if(running)return;
 const t=performance.now()/9000;
 camera.position.set(Math.sin(t)*55,26,150+Math.cos(t)*30);
 camera.lookAt(0,6,40);
 updateSky(0.016);
 renderer.render(scene,camera);
 requestAnimationFrame(menuCam);
})();
requestAnimationFrame(loop);
