'use strict';
/* ARKON v0.5 — jogo +18 (nudez simples estilo Ark, censura opcional). Protótipo single-player (online depois).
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
let skyDome=null,sunBall=null,moonBall=null,stars=null,clouds=[];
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
const QUAL={baixa:{pr:1,fogNear:55,fogFar:230,view:115,grass:38,part:90,rain:260},
 media:{pr:1.5,fogNear:80,fogFar:340,view:165,grass:58,part:170,rain:500},
 alta:{pr:2,fogNear:105,fogFar:430,view:250,grass:78,part:260,rain:500}};
const WORLD_R=235;
function groundY(x,z){
 const d=Math.hypot(x,z);
 let h=3.2*Math.sin(x*0.018)*Math.cos(z*0.015)+2.0*Math.sin(x*0.045+2)*Math.sin(z*0.04);
 h+=14*Math.exp(-((x+120)**2+(z+110)**2)/2600);      // montanha do castelo
 h+=10*Math.exp(-((x-150)**2+(z+120)**2)/1800);      // vulcão
 h-=5*Math.exp(-((x-40)**2+(z-30)**2)/900);          // lago
 const edge=clamp((WORLD_R-d)/55,0,1);
 return -4+ (h+7)*edge*edge;
}
const _matCache={},_basicCache={},_geoCache={};
function mat(c){return _matCache[c]||(_matCache[c]=new THREE.MeshLambertMaterial({color:c}))}
function basicMat(c){return _basicCache[c]||(_basicCache[c]=new THREE.MeshBasicMaterial({color:c}))}
function geoBox(w,h,d){const k='b'+w+','+h+','+d;return _geoCache[k]||(_geoCache[k]=new THREE.BoxGeometry(w,h,d))}
function geoCone(r,h){const k='c'+r+','+h;return _geoCache[k]||(_geoCache[k]=new THREE.ConeGeometry(r,h,7))}
function geoSph(r){const k='s'+r;return _geoCache[k]||(_geoCache[k]=new THREE.SphereGeometry(r,10,8))}
function box(w,h,d,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoBox(w,h,d),mat(c));m.position.set(x,y,z);return m}
function cone(r,h,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoCone(r,h),mat(c));m.position.set(x,y,z);return m}
function sph(r,c,x=0,y=0,z=0){const m=new THREE.Mesh(geoSph(r),mat(c));m.position.set(x,y,z);return m}
/* Texturas opcionais do Adao: game/assets/texturas/<nome>.png
   Se o arquivo existir, o jogo usa; se nao, fica a cor atual (fallback).
   No .exe o preload le o arquivo; no navegador tenta carregar pela URL. */
const _texMats={},_texCache={};
function texMat(nome,cor,repeat=1,manterCor=false){
 const m=new THREE.MeshLambertMaterial({color:cor});
 (_texMats[nome]=_texMats[nome]||[]).push({m,repeat,manterCor});
 carregarTextura(nome);
 return m;
}
function aplicarTextura(nome,img){
 for(const reg of _texMats[nome]||[]){
  const tex=new THREE.Texture(img);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.repeat.set(reg.repeat,reg.repeat);
  tex.encoding=THREE.sRGBEncoding;
  tex.needsUpdate=true;
  reg.m.map=tex;
  if(!reg.manterCor)reg.m.color.setHex(0xffffff);
  reg.m.needsUpdate=true;
 }
}
function carregarTextura(nome){
 if(_texCache[nome])return;_texCache[nome]=true;
 const tentarUrl=url=>{
  if(typeof Image==='undefined')return;
  const img=new Image();
  img.onload=()=>aplicarTextura(nome,img);
  img.onerror=()=>{}; // sem arquivo: fallback pra cor, sem erro na tela
  img.src=url;
 };
 try{
  if(window.arkonAssets&&window.arkonAssets.textura){
   const dataUrl=window.arkonAssets.textura(nome);
   if(dataUrl)tentarUrl(dataUrl);
   return;
  }
 }catch(e){}
 tentarUrl('assets/texturas/'+nome+'.png');
}
function setInstance(mesh,i,x,y,z,ry,sx,sy,sz){
 const d=setInstance._d||(setInstance._d=new THREE.Object3D());
 d.position.set(x,y,z);d.rotation.set(0,ry||0,0);d.scale.set(sx,sy,sz);
 d.updateMatrix();mesh.setMatrixAt(i,d.matrix);mesh.instanceMatrix.needsUpdate=true;
}
function refreshNodeInstance(n,f){
 if(!n.inst)return;
 for(const part of n.inst.parts)
  setInstance(part.mesh,n.inst.index,n.pos.x,n.pos.y+part.dy*f,n.pos.z,n.inst.ry,
   part.sx*f,part.sy*f,part.sz*f);
}

/* ---------- mundo ---------- */
function buildWorld(){
 scene=new THREE.Scene();
 scene.fog=new THREE.Fog(0xa8c8e0,90,340);
 camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.1,900);
 renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
 renderer.setSize(innerWidth,innerHeight);
 applyQuality($('quality').value);
 hemi=new THREE.HemisphereLight(0xcfe8ff,0x3a5a34,0.95);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xfff2cc,1.25);scene.add(sun);
 // ceu com gradiente (shader leve, 1 objeto)
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(760,18,12),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x3d7dc4)},bot:{value:new THREE.Color(0xa8d4f0)}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;'+
   'void main(){float h=clamp(normalize(vP).y*1.6+0.28,0.0,1.0);gl_FragColor=vec4(mix(bot,top,h),1.0);}'}));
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
  const g=new THREE.Group(),cm=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0.82});
  const n=3+(Math.random()*3|0);
  for(let j=0;j<n;j++){const b=new THREE.Mesh(geoSph(rand(4,8)),cm);
   b.position.set(j*rand(4,7)-n*3,rand(-1,1),rand(-3,3));b.scale.y=0.42;g.add(b)}
  g.position.set(rand(-320,320),rand(72,105),rand(-320,320));
  scene.add(g);clouds.push(g);
 }
 // terreno com cor por altura
 const seg=110,size=WORLD_R*2+160;
 const geo=new THREE.PlaneGeometry(size,size,seg,seg);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,colors=[];
 const cSand=new THREE.Color(0xe6d29a),cGrass=new THREE.Color(0x4f9e46),cDark=new THREE.Color(0x2f7038),
       cRock=new THREE.Color(0x8a8578),cSnow=new THREE.Color(0xf4f8ff),cLava=new THREE.Color(0x554444);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=groundY(x,z);pos.setY(i,y);
  let c=cGrass.clone();
  if(y<1.1)c=cSand.clone();else if(y>11)c=cRock.clone();else if(y>16)c=cSnow.clone();
  else if(Math.sin(x*0.11)*Math.cos(z*0.09)>0.55)c=cDark.clone();
  if(Math.hypot(x-150,z+120)<26&&y>8)c=cLava.clone();
  colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const terrenoMat=new THREE.MeshLambertMaterial({vertexColors:true});
 (_texMats.grama=_texMats.grama||[]).push({m:terrenoMat,repeat:90,manterCor:true});
 carregarTextura('grama');
 scene.add(new THREE.Mesh(geo,terrenoMat));
 const aguaMat=new THREE.MeshLambertMaterial({color:0x2277bb,transparent:true,opacity:0.72});
 (_texMats.agua=_texMats.agua||[]).push({m:aguaMat,repeat:26,manterCor:true});
 carregarTextura('agua');
 water=new THREE.Mesh(new THREE.PlaneGeometry(size,size),aguaMat);
 water.rotation.x=-Math.PI/2;water.position.y=0.55;scene.add(water);
 scatterNature();buildCastle();buildAlienCrystal();buildVolcano();
 // grama instanciada (1 draw call) e só perto do jogador
 grassData=[];
 for(let i=0;i<900;i++){
  const a=rand(0,6.3),r=rand(8,WORLD_R-14),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.3||y>12)continue;
  grassData.push({x,y,z,s:rand(0.8,1.7),ry:rand(0,6.3)});
 }
 grassMesh=new THREE.InstancedMesh(geoCone(0.34,0.9),mat(0x4da84b),420);
 grassMesh.frustumCulled=false;scene.add(grassMesh);
 updateGrass();
 // chuva com poucas partículas (500 pontos, reaproveitados)
 const rg=new THREE.BufferGeometry(),rp=new Float32Array(500*3);
 for(let i=0;i<500;i++){rp[i*3]=rand(-45,45);rp[i*3+1]=rand(0,35);rp[i*3+2]=rand(-45,45)}
 rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
 rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xaaccff,size:0.22,transparent:true,opacity:0.75}));
 rain.visible=false;scene.add(rain);
 makePlayer();spawnCreatures();spawnNPCs();
}
function updateGrass(){
 if(!grassMesh||!P.pos)return;
 const lim=QUAL[quality].grass,lim2=lim*lim;let n=0;
 for(const g of grassData){
  if(n>=420)break;
  const dx=g.x-P.pos.x,dz=g.z-P.pos.z;
  if(dx*dx+dz*dz>lim2)continue;
  setInstance(grassMesh,n++,g.x,g.y+0.42*g.s,g.z,g.ry,g.s,g.s,g.s);
 }
 grassMesh.count=n;
}
function scatterNature(){
 // arvores/pedras/arbustos instanciados: centenas de objetos viram poucos draw calls.
 // O node continua existindo (coleta/doma nao mudam); so a parte visual e instanciada.
 const arvores=[],pedras=[],metais=[],arbustos=[];
 let placed=0,tries=0;
 while(placed<240&&tries<3000){
  tries++;const a=rand(0,Math.PI*2),r=rand(18,WORLD_R-14),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.4||y>13)continue;
  const n={tipo:'arvore',pos:new THREE.Vector3(x,y,z),hp:60,restante:5,ry:rand(0,6.3),ls:rand(0.8,1.5)};
  nodes.push(n);arvores.push(n);colliders.push({x,z,r:0.8});placed++;
 }
 for(let i=0;i<90;i++){
  const a=rand(0,Math.PI*2),r=rand(15,WORLD_R-12),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<0.9)continue;
  const metal=Math.random()<0.3;
  const n={tipo:metal?'metal':'pedra',pos:new THREE.Vector3(x,y,z),hp:70,restante:5,
   ry:rand(0,6.3),ls:rand(0.8,1.7)};
  nodes.push(n);(metal?metais:pedras).push(n);colliders.push({x,z,r:1.1});
 }
 for(let i=0;i<110;i++){
  const a=rand(0,Math.PI*2),r=rand(12,WORLD_R-16),x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundY(x,z);
  if(y<1.3||y>12)continue;
  const n={tipo:'arbusto',pos:new THREE.Vector3(x,y,z),hp:20,restante:4,ry:rand(0,6.3),ls:rand(0.55,0.95)};
  nodes.push(n);arbustos.push(n);
 }
 const mk=(geo,material,list,parts)=>{
  if(!list.length)return null;
  const mesh=new THREE.InstancedMesh(geo,material,list.length);
  mesh.frustumCulled=false;scene.add(mesh);return mesh;
 };
 const trunkMesh=mk(new THREE.CylinderGeometry(0.28,0.42,2.6,6),texMat('madeira',0x6b4423,2),arvores);
 const leafMesh=mk(new THREE.ConeGeometry(1.9,4.6,7),texMat('folha',0x2e7d32,3),arvores);
 arvores.forEach((n,i)=>{
  n.inst={index:i,ry:n.ry,parts:[
   {mesh:trunkMesh,dy:1.3,sx:1,sy:1,sz:1},
   {mesh:leafMesh,dy:4.4,sx:n.ls,sy:n.ls,sz:n.ls}]};
  refreshNodeInstance(n,1);
 });
 const rockGeo=new THREE.DodecahedronGeometry(1);
 const pedraMesh=mk(rockGeo,texMat('pedra',0x8d8d8d,2),pedras);
 const metalMesh=mk(rockGeo,texMat('metal',0x9a7b4f,2),metais);
 pedras.forEach((n,i)=>{n.inst={index:i,ry:n.ry,parts:[{mesh:pedraMesh,dy:0.5,sx:n.ls,sy:n.ls,sz:n.ls}]};refreshNodeInstance(n,1)});
 metais.forEach((n,i)=>{n.inst={index:i,ry:n.ry,parts:[{mesh:metalMesh,dy:0.5,sx:n.ls,sy:n.ls,sz:n.ls}]};refreshNodeInstance(n,1)});
 const bushMesh=mk(geoSph(1),texMat('folha',0x558b2f,2,true),arbustos);
 arbustos.forEach((n,i)=>{n.inst={index:i,ry:n.ry,parts:[{mesh:bushMesh,dy:0.55,sx:n.ls,sy:n.ls*0.85,sz:n.ls}]};refreshNodeInstance(n,1)});
 const crys=[['cristal_fogo',0xff4422,150,-120],['cristal_gelo',0x55bbff,-120,-110],
  ['cristal_raio',0xffdd33,120,90],['cristal_natureza',0x33cc66,-60,80],
  ['cristal_cura',0xff88bb,30,-60],['cristal_sombra',0x7733bb,-150,40],
  ['cristal_veneno',0xaa44cc,30,80],['cristal_terra',0xff8833,-95,-85]];
 for(const [id,cor,cx,cz] of crys)for(let i=0;i<7;i++){
  const x=cx+rand(-26,26),z=cz+rand(-26,26),y=Math.max(groundY(x,z),0.8);
  const m=new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.5,1.0)),
    texMat('cristal',cor,1,true));
  m.position.set(x,y+1,z);m.rotation.y=rand(0,3);scene.add(m);
  nodes.push({tipo:id,pos:m.position,group:m,hp:40,restante:3,spin:true});
 }
}
function buildCastle(){ // ruína medieval na montanha
 const cx=-120,cz=-110,cy=groundY(cx,cz),g=new THREE.Group();
 const stone=0x9a958a,stoneMat=texMat('castelo',stone,3);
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
 const keep=new THREE.Mesh(geoBox(10,12,10),stoneMat);keep.position.set(0,6,0);g.add(keep);g.add(cone(7.5,7,0x37474f,0,15.5,0));
 colliders.push({x:cx,z:cz,r:7});
 const banner=box(0.15,6,3,0xb71c1c,0,10,5.2);g.add(banner);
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
 const g=new THREE.Group();
 const torso=box(0.72,0.95,0.4,corpo,0,1.25,0);g.add(torso);
 const head=new THREE.Group();head.position.set(0,2.0,0);
 head.add(box(0.52,0.52,0.52,pele,0,0,0));
 const eyes=box(0.34,0.07,0.03,0x181818,0,0.06,0.27);head.add(eyes);
 const mouth=box(0.2,0.05,0.03,0x5d2f22,0,-0.16,0.27);head.add(mouth);
 const browL=box(0.16,0.045,0.03,0x2a2a2a,-0.11,0.17,0.27);browL.rotation.z=0.35;head.add(browL);
 const browR=box(0.16,0.045,0.03,0x2a2a2a,0.11,0.17,0.27);browR.rotation.z=-0.35;head.add(browR);
 g.add(head);
 const legs=[],arms=[];
 for(const s of[-1,1]){
  const leg=new THREE.Group();leg.position.set(0.2*s,0.82,0);
  leg.add(box(0.3,0.82,0.34,0x4a3a28,0,-0.41,0));g.add(leg);legs.push(leg);
  const arm=new THREE.Group();arm.position.set(0.5*s,1.66,0);
  arm.add(box(0.26,0.85,0.3,corpo,0,-0.4,0));g.add(arm);arms.push(arm);
 }
 g.userData.legs=legs;g.userData.arms=arms;g.userData.head=head;g.userData.eyes=eyes;
 g.userData.mouth=mouth;g.userData.torso=torso;
 if(extra)extra(g);
 return g;
}
let _escamasAtual=false;
function quadruped(o){
 o.escamas=o.escamas||_escamasAtual;
 const g=new THREE.Group(),L=o.compr||2.2,H=o.altura||1.1;
 const matCorpo=o.escamas?texMat('escamas',o.cor,2,true):mat(o.cor);
 const matCor2=o.escamas?texMat('escamas',o.cor2||o.cor,2,true):mat(o.cor2||o.cor);
 const corpoMesh=new THREE.Mesh(geoBox(0.85*o.larg,H*0.72,L),matCorpo);
 corpoMesh.position.set(0,H,0);g.add(corpoMesh);
 const head=new THREE.Group();head.position.set(0,H+0.25,L/2);
 const headMesh=new THREE.Mesh(geoBox(0.55*o.larg,0.55,0.95),matCor2);
 headMesh.position.set(0,0,0.4);head.add(headMesh);
 if(o.bico)head.add(cone(0.22,0.9,0xf2a541,0,-0.05,1.15)).children;
 if(o.crista){const c=cone(0.5,1.1,o.crista,0,0.65,-0.15);c.rotation.x=-0.5;head.add(c)}
 if(o.chifres){for(const s of[-1,1]){const ch=cone(0.13,1.0,0xf5eeda,0.42*s,0.25,0.75);ch.rotation.x=1.25;head.add(ch)}
  head.add(cone(0.12,0.7,0xf5eeda,0,0.35,0.9))}
 if(o.orelhas)for(const s of[-1,1])head.add(cone(0.14,0.42,o.cor,0.26*s,0.48,0));
 if(o.juba)head.add(sph(0.62,0x5d4037,0,0.05,-0.25));
 const eyes=box(0.4*o.larg,0.09,0.03,0x181818,0,0.14,0.89);head.add(eyes);
 const jaw=new THREE.Group();jaw.position.set(0,-0.2,0.1);
 const jawMesh=new THREE.Mesh(geoBox(0.44*o.larg,0.15,0.85),matCor2);
 jawMesh.position.set(0,-0.06,0.38);jaw.add(jawMesh);head.add(jaw);
 g.add(head);
 const tail=new THREE.Group();tail.position.set(0,H+0.08,-L/2+0.1);
 const tailMesh=new THREE.Mesh(geoCone(0.3*o.larg,L*0.85),matCorpo);
 tailMesh.position.set(0,0.12,-L*0.4);tailMesh.rotation.x=-1.85;
 tail.add(tailMesh);g.add(tail);
 const legs=[];
 for(const sx of[-1,1])for(const sz of[-1,1]){
  const leg=new THREE.Group();leg.position.set(0.34*o.larg*sx,H-0.15,sz*(L/2-0.35));
  const legMesh=new THREE.Mesh(geoBox(0.3*o.larg,H,0.34*o.larg),matCor2);
  legMesh.position.set(0,-H/2,0);leg.add(legMesh);g.add(leg);legs.push(leg);
 }
 if(o.placas)for(let i=0;i<5;i++){const p=cone(0.55,0.9,0x8d6e63,0,H+0.75,-L/2+0.4+i*(L-0.8)/4);p.scale.z=0.35;g.add(p)}
 if(o.asa){
  const wings=[];
  for(const s of[-1,1]){const w=new THREE.Group();w.position.set(0.3*s,H+0.3,0);
   const m=box(3.4,0.08,1.5,o.cor2||o.cor,1.7*s,0,0);w.add(m);g.add(w);wings.push(w)}
  g.userData.wings=wings;
 }
 g.userData.legs=legs;g.userData.head=head;g.userData.tail=tail;g.userData.jaw=jaw;g.userData.eyes=eyes;
 g.userData.headY=H+0.25;g.userData.headZ=L/2;return g;
}
const SPECIES={
 dodo:{nome:'Dodô',hp:35,vel:2.2,dano:0,xp:8,domavel:true,passivo:true,escala:0.55,
   modelo:()=>quadruped({cor:0x8d9db6,cor2:0x6b7c99,compr:1.0,altura:0.75,larg:0.8,bico:true}),
   drops:{carne:2,fruta:1},comida:'fruta'},
 parassauro:{escamas:true,nome:'Parassaurolofo',hp:180,vel:4.2,dano:6,xp:35,domavel:true,passivo:true,escala:1.25,
   modelo:()=>quadruped({cor:0x7a9e43,cor2:0x5d7d33,compr:3.4,altura:1.7,larg:1.1,crista:0xd84315}),
   drops:{carne:6,couro:4},comida:'fruta'},
 raptor:{escamas:true,nome:'Velociraptor',hp:150,vel:8.5,dano:16,xp:55,domavel:true,escala:0.95,montavel:true,
   modelo:()=>quadruped({cor:0xa9713c,cor2:0x8a5a2b,compr:2.6,altura:1.25,larg:0.8,crista:0x5d4037}),
   drops:{carne:5,couro:3},comida:'carne'},
 triceratops:{escamas:true,nome:'Triceratops',hp:420,vel:4.6,dano:24,xp:90,domavel:true,escala:1.5,
   modelo:()=>quadruped({cor:0x6d8a5a,cor2:0x55703f,compr:3.8,altura:1.8,larg:1.5,chifres:true}),
   drops:{carne:10,couro:8},comida:'fruta'},
 pteranodonte:{escamas:true,nome:'Pteranodonte',hp:120,vel:11,dano:10,xp:60,domavel:true,escala:0.9,voa:true,montavel:true,
   modelo:()=>quadruped({cor:0xb08968,cor2:0x8a6a4a,compr:1.8,altura:0.9,larg:0.7,bico:true,asa:true,crista:0xd84315}),
   drops:{carne:4,couro:2},comida:'carne'},
 trex:{escamas:true,nome:'T-Rex',hp:950,vel:6.4,dano:45,xp:300,escala:2.5,
   modelo:()=>quadruped({cor:0x5d6e46,cor2:0x46543a,compr:5.2,altura:2.6,larg:1.5}),
   drops:{carne:20,couro:12,osso:4}},
 lobo:{nome:'Lobo',hp:90,vel:7.5,dano:13,xp:35,domavel:true,escala:0.8,
   modelo:()=>quadruped({cor:0x9e9e9e,cor2:0x757575,compr:1.7,altura:0.95,larg:0.75,orelhas:true}),
   drops:{carne:3,couro:2},comida:'carne'},
 cavalo:{nome:'Cavalo',hp:170,vel:9.5,dano:0,xp:40,domavel:true,passivo:true,escala:1.1,montavel:true,
   modelo:()=>quadruped({cor:0x795548,cor2:0x5d4037,compr:2.4,altura:1.55,larg:0.9,juba:true,orelhas:true}),
   drops:{carne:6,couro:5},comida:'fruta'},
 goblin:{nome:'Goblin',hp:70,vel:5.4,dano:10,xp:30,escala:0.8,
   modelo:()=>humanoid(0x558b2f,0x7cb342,g=>{g.add(cone(0.16,0.6,0x7cb342,-0.42,2.05,0));g.add(cone(0.16,0.6,0x7cb342,0.42,2.05,0))}),
   drops:{madeira:4,fruta:2}},
 esqueleto:{nome:'Esqueleto Arqueiro',hp:95,vel:4.4,dano:14,xp:45,escala:1,atira:true,
   modelo:()=>humanoid(0xe8e4d8,0xf5f1e0),drops:{osso:3,flecha:6}},
 zumbi:{nome:'Zumbi',hp:130,vel:3.4,dano:15,xp:40,escala:1,
   modelo:()=>humanoid(0x33691e,0x8bc34a),drops:{carne:2,osso:1}},
 bruxa:{nome:'Bruxa',hp:120,vel:4.2,dano:18,xp:70,escala:1,atira:true,magia:0xaa33ff,
   modelo:()=>humanoid(0x4a148c,0xd7a98c,g=>{g.add(cone(0.55,0.9,0x311b5e,0,2.65,0))}),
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
   modelo:()=>quadruped({cor:0x8a7a5a,cor2:0x6e6046,compr:3.6,altura:1.5,larg:1.7,placas:true}),
   drops:{carne:12,couro:10,metal:2},comida:'fruta'},
 dilofossauro:{escamas:true,nome:'Dilofossauro',hp:110,vel:6.2,dano:12,xp:55,domavel:true,escala:0.85,atira:true,magia:0x66ff33,
   modelo:()=>quadruped({cor:0x9e7b4f,cor2:0x7a5c36,compr:2.2,altura:1.15,larg:0.75,crista:0x66bb33}),
   drops:{carne:4,couro:3,cristal_veneno:1},comida:'carne'},
 argentavis:{escamas:true,nome:'Argentavis',hp:220,vel:13,dano:16,xp:95,domavel:true,escala:1.25,voa:true,montavel:true,
   modelo:()=>quadruped({cor:0x6d5a4a,cor2:0xf0e6d2,compr:2.2,altura:1.1,larg:0.85,bico:true,asa:true,orelhas:true}),
   drops:{carne:6,couro:3},comida:'carne'},
 tartaruga:{escamas:true,nome:'Tartaruga Gigante',hp:480,vel:2.4,dano:8,xp:80,domavel:true,passivo:true,escala:1.5,montavel:true,
   modelo:()=>quadruped({cor:0x4e7a52,cor2:0x3a5f3e,compr:3.0,altura:1.15,larg:1.9,placas:true}),
   drops:{carne:8,couro:6},comida:'fruta'},
 urso:{nome:'Urso',hp:340,vel:6.6,dano:26,xp:100,escala:1.3,
   modelo:()=>quadruped({cor:0x5d4037,cor2:0x4a322a,compr:2.8,altura:1.6,larg:1.25,orelhas:true,juba:true}),
   drops:{carne:10,couro:8}},
 orc:{nome:'Orc',hp:190,vel:5.0,dano:20,xp:75,escala:1.18,
   modelo:()=>humanoid(0x4e5d3a,0x6b8e4e,g=>{g.add(box(0.9,0.5,0.5,0x37474f,0,1.55,0))}),
   drops:{metal:3,carne:3}},
 troll:{nome:'Troll',hp:560,vel:3.9,dano:34,xp:180,escala:1.9,
   modelo:()=>humanoid(0x546e7a,0x78909c,g=>{g.add(sph(0.5,0x78909c,0,2.05,0))}),
   drops:{pedra:8,metal:4,cristal_terra:1}},
 robo:{nome:'Robô Sentinela',hp:300,vel:4.6,dano:24,xp:150,escala:1.25,atira:true,magia:0xff3344,
   modelo:()=>humanoid(0x455a64,0x90a4ae,g=>{g.add(sph(0.2,0xff2244,0,2.05,0.3));
     g.add(box(0.95,0.7,0.55,0x607d8b,0,1.35,0))}),
   drops:{metal:8,cristal_raio:2}},
 dragao_fogo:{escamas:true,nome:'Dragão de Fogo',hp:780,vel:10.5,dano:36,xp:420,escala:2.1,voa:true,atira:true,magia:0xff5522,
   modelo:()=>quadruped({cor:0xb03a2e,cor2:0x7e241a,compr:4.6,altura:1.9,larg:1.25,asa:true,chifres:true,crista:0xff9800}),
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
       gg.add(box(1.15,1.45,0.1,0x7f0000,0,1.2,-0.34));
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
     g.add(box(1.1,1.3,0.12,0x6a1b9a,0,1.25,-0.32))}),
   drops:{osso:10,cristal_sombra:2,metal:8,pocao_vida:2}}};
function spawnCreature(tipo,x,z,opts={}){
 const s=SPECIES[tipo];
 _escamasAtual=!!s.escamas;
 const g=s.modelo();_escamasAtual=false;g.scale.setScalar(s.escala*(opts.escalaMul||1));
 const y=s.voa?groundY(x,z)+rand(7,13):groundY(x,z);
 g.position.set(x,y,z);scene.add(g);
 // barra de vida
 const bg=new THREE.Mesh(geoBox(1.6,0.2,0.02),basicMat(0x222222));
 const fg=new THREE.Mesh(geoBox(1.54,0.14,0.03),new THREE.MeshBasicMaterial({color:0x44dd55}));
 bg.position.y=2.9;fg.position.set(0,2.9,0.01);g.add(bg,fg);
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
  const g=humanoid(cores[i],0xe0ac84);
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
  for(const m of r.pecas)m.material=mat(v.cor);
  for(const m of r.pecas2)m.material=mat(v.cor2);
  r.capacete.visible=tipo==='ferro';
 }
 // censura: folha/pano so aparece sem roupa e com a opcao ligada
 if(g.userData.censura)g.userData.censura.visible=censura&&!tipo;
 if(g.userData.intimas)g.userData.intimas.visible=!tipo;
}
function makePlayer(){
 const pele=0xc98a5e,peleEscura=0xa96f45;
 const g=humanoid(pele,pele,gg=>{
  // nasce sem vestimenta, estilo Ark: corpo nu adulto simples (low-poly, sem detalhe pornografico)
  gg.userData.torso.material=mat(pele);
  for(const leg of gg.userData.legs)leg.children[0].material=mat(pele);
  for(const arm of gg.userData.arms)arm.children[0].material=mat(pele);
  // cabelo curto
  gg.userData.head.add(box(0.56,0.16,0.56,0x241812,0,0.3,-0.02));
  // peito/ombros simples
  gg.add(box(0.78,0.22,0.44,pele,0,1.66,0));
  // quadril nu
  gg.add(box(0.62,0.34,0.4,pele,0,0.82,0));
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
  cen.add(box(0.56,0.42,0.08,0x6d4c41,0,0.8,-0.25));
  cen.visible=false;gg.add(cen);gg.userData.censura=cen;
  // roupa/armadura por cima (some quando tira)
  const roupa=new THREE.Group(),pecas=[],pecas2=[];
  const peitoral=box(0.82,1.02,0.5,0xc9a44c,0,1.26,0);roupa.add(peitoral);pecas.push(peitoral);
  const cinto=box(0.7,0.2,0.46,0xa9822f,0,0.78,0);roupa.add(cinto);pecas2.push(cinto);
  const saia=box(0.68,0.42,0.46,0xc9a44c,0,0.58,0);roupa.add(saia);pecas.push(saia);
  for(const leg of gg.userData.legs){
   const calca=box(0.36,0.86,0.4,0xa9822f,0,-0.4,0);leg.add(calca);pecas2.push(calca);
  }
  for(const arm of gg.userData.arms){
   const manga=box(0.32,0.5,0.36,0xc9a44c,0,-0.22,0);arm.add(manga);pecas.push(manga);
  }
  const capacete=box(0.6,0.34,0.6,0x9fb4c0,0,0.24,0);capacete.visible=false;
  gg.userData.head.add(capacete);
  roupa.visible=false;gg.add(roupa);
  gg.userData.roupa={grupo:roupa,pecas,pecas2,capacete};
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
 const escudo=box(0.72,0.95,0.1,0x607d8b,0,-0.55,0.3);
 escudo.visible=false;g.userData.arms[0].add(escudo);g.userData.escudoMesh=escudo;
 // bolha do escudo magico (G)
 const bolha=new THREE.Mesh(geoSph(1.45),
   new THREE.MeshBasicMaterial({color:0x88aaff,transparent:true,opacity:0.2,depthWrite:false}));
 bolha.position.y=1.25;bolha.visible=false;g.add(bolha);g.userData.bolha=bolha;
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
 if(id==='fundacao'){const f=new THREE.Mesh(geoBox(5,0.5,5),texMat('terra',0x8d6e63,3));f.position.y=0.25;g.add(f)}
 else if(id==='parede'){const pd=new THREE.Mesh(geoBox(5,3.4,0.4),texMat('madeira',0xa1887f,2));pd.position.y=1.7;g.add(pd);colliders.push({x,z,r:1.6})}
 else if(id==='porta'){g.add(box(1.6,3,0.25,0x6d4c41,0,1.5,0));g.add(sph(0.12,0xffc107,0.55,1.5,0.25))}
 else if(id==='fogueira'){
  for(let i=0;i<6;i++){const a=i/6*6.28;g.add(sph(0.32,0x777777,Math.cos(a)*0.9,0.2,Math.sin(a)*0.9))}
  g.add(cone(0.55,1.3,0xff7722,0,0.85,0));
  const luz=new THREE.PointLight(0xff8844,1.6,18);luz.position.y=1.6;g.add(luz);
 }else if(id==='bau'){g.add(box(1.5,1,1,0x795548,0,0.5,0));g.add(box(1.55,0.35,1.05,0x5d4037,0,1.15,0))}
 g.position.set(x,y,z);g.rotation.y=camYaw;scene.add(g);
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
 if(nx*nx+nz*nz<WORLD_R*WORLD_R&&!colliders.some(k=>{const dx=nx-k.x,dz=nz-k.z,r=k.r+0.4;return dx*dx+dz*dz<r*r})){
  c.pos.x=nx;c.pos.z=nz;
 }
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
  if((c.tipo==='trex'||c.tipo==='dragao_fogo'||c.s.boss)&&!c.domado&&!c.desmaiado&&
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
   const pesado=['trex','golem','troll','triceratops','estegossauro','anquilossauro'].includes(c.tipo);
   if(pesado&&dP<60){
    burst(new THREE.Vector3(c.pos.x,groundY(c.pos.x,c.pos.z)+0.3,c.pos.z),
      c.tipo==='golem'?0x666666:0xcbb98a,c.tipo==='trex'?10:7,2.2);
    if(dP<26&&(c.tipo==='trex'||c.tipo==='golem'||c.tipo==='troll'))sacudir(0.07,0.16);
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
  const torso=new THREE.Mesh(geoBox(0.72,0.95,0.4),m);torso.position.y=1.25;g.add(torso);
  const head=new THREE.Mesh(geoBox(0.52,0.52,0.52),m);head.position.y=2.0;g.add(head);
  const legL=new THREE.Mesh(geoBox(0.3,0.82,0.34),m);legL.position.set(-0.2,0.41,0);g.add(legL);
  const legR=legL.clone();legR.position.x=0.2;g.add(legR);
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
  const bloqueado=colliders.some(k=>{const ddx=nx-k.x,ddz=nz-k.z,r=k.r+0.5;
    return ddx*ddx+ddz*ddz<r*r});
  if(nx*nx+nz*nz<WORLD_R*WORLD_R&&(!bloqueado||P.climb)){
   alvo.pos.x=nx;alvo.pos.z=nz;
  }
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
 animarJogador(dt,agora,mx,mz,correndo);
 posicionarCamera(dt);
 if(P.shieldT>0&&Math.random()<dt*20)burst(P.pos.clone().add(new THREE.Vector3(0,1.3,0)),0x88aaff,2,1.5);
 if(frameNo%9===0)$('prompt').textContent=promptText();
}
function posicionarCamera(dt){
 const alvo=new THREE.Vector3(P.pos.x,P.pos.y+2.1,P.pos.z);
 if(firstPerson)camera.position.copy(alvo);
 else camera.position.set(
  P.pos.x-Math.sin(camYaw)*Math.cos(camPitch)*camDist,
  P.pos.y+2.1+Math.sin(camPitch)*camDist,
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
function updateSky(dt){
 dayT+=dt/420; // dia completo em 7 minutos
 if(dayT>=1){dayT-=1;day++}
 const ang=dayT*Math.PI*2-Math.PI/2;
 const alt=Math.sin(ang);
 sun.position.set(Math.cos(ang)*220,alt*220+30,90);
 sun.intensity=clamp(alt*1.5,0.05,1.3);
 hemi.intensity=0.32+clamp(alt,0,1)*0.65;
 const diaF=clamp(alt*1.6+0.25,0,1);nightF=1-diaF;
 _skyCor.copy(_skyNoite).lerp(_skyDia,diaF);
 if(Math.abs(alt)<0.22)_skyCor.lerp(_skyPor,0.55);
 scene.background=_skyCor;scene.fog.color.copy(_skyCor);
 if(skyDome){
  skyDome.material.uniforms.bot.value.copy(_skyCor);
  skyDome.material.uniforms.top.value.copy(_skyTopNoite).lerp(_skyTopDia,diaF);
  skyDome.position.copy(camera.position);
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
 if(frameNo%30===0)updateGrass(); // grama so perto, atualizado 2x/s
 if(frameNo%2===0)for(const n of nodes)if(n.spin&&dist2(P.pos,n.pos)<8100){
  n.group.rotation.y+=dt*2.8;
  n.group.position.y=groundY(n.pos.x,n.pos.z)+1+Math.sin(performance.now()/500+n.pos.x)*0.18}
}
function drawMinimap(){
 const cv=$('minimap'),ctx=cv.getContext('2d'),S=cv.width,esc=S/(WORLD_R*2);
 ctx.fillStyle='#1d5c8a';ctx.fillRect(0,0,S,S);
 ctx.fillStyle='#3d8b4f';ctx.beginPath();ctx.arc(S/2,S/2,WORLD_R*esc,0,6.3);ctx.fill();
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
 renderer.toneMappingExposure=1.06;
 if(scene){scene.fog.near=cfg.fogNear;scene.fog.far=cfg.fogFar}
 for(const cl of clouds)cl.visible=quality!=='baixa';
 const vg=$('vignette');
 if(vg)vg.style.display=($('vignette-on')&&$('vignette-on').checked&&quality!=='baixa')?'block':'none';
 updateGrass();
}
function saveSettings(){
 try{localStorage.setItem('arkon-settings',JSON.stringify({
  quality,fov:$('fov').value,fpsLimit,showFps,
  vignette:$('vignette-on')?$('vignette-on').checked:true,censura,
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
   $('debug').innerHTML=`ARKON v0.5 · ${fps} FPS (limite ${fpsLimit||'sem'})<br>`+
    `Qualidade ${quality} · resolução x${dynRatio.toFixed(2)}<br>`+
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
