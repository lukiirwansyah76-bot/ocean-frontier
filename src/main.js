import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x79c9df);
scene.fog = new THREE.FogExp2(0x27849b,0.00065);

const camera = new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,2500);
camera.position.set(0,35,65);

const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9efff,0x31515c,2));
const sun=new THREE.DirectionalLight(0xffe5b5,3);
sun.position.set(-100,150,80);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const oceanGeo=new THREE.PlaneGeometry(2200,2200,150,150);
const oceanMat=new THREE.MeshStandardMaterial({
 color:0x087c9b,roughness:.27,metalness:.18,
 wireframe:false
});
const ocean=new THREE.Mesh(oceanGeo,oceanMat);
ocean.rotation.x=-Math.PI/2;
ocean.position.y=-1;
ocean.receiveShadow=true;
scene.add(ocean);
const positions=oceanGeo.attributes.position;
const base=positions.array.slice();

const mat=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});

function box(w,h,d,color,x,y,z,parent=scene){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
 parent.add(m);return m;
}


function makeBoat(color=0x87452c){
 const g=new THREE.Group();

 const hull=new THREE.Mesh(
  new THREE.CapsuleGeometry(1.8,7,5,10),mat(color)
 );
 hull.rotation.x=Math.PI/2;
 hull.position.y=.65;
 hull.name='frontierHull';
 hull.castShadow=true;
 g.add(hull);

 box(3.8,.4,7.8,0xc6a477,0,1.45,0,g);

 // Pagar dek
 for(const side of [-1,1]){
  box(.13,.16,7.5,0x553522,side*1.85,2,-.1,g);
  for(let i=0;i<6;i++){
   box(.12,.85,.12,0x795331,side*1.85,1.85,-3+i*1.15,g);
  }
 }

 // Kabin dan jendela
 box(2,1.8,2.7,0xe8dfc6,0,2.45,-1.2,g);
 box(2.2,.2,2.9,0x263d50,0,3.45,-1.2,g);
 for(const side of [-1,1]){
  box(.12,.48,.55,0x193b4b,side*1.02,2.65,-1.3,g);
 }

 // Dua tiang kapal dan layar
 const sailColors=[0xf5eee0,0x43c8d8,0xc95745,0xe5b94f,0x9b77e8];
 const sailColor=sailColors[0];

 function addSail(z,height,width){
  const mast=new THREE.Mesh(
   new THREE.CylinderGeometry(.13,.18,height,8),
   mat(0x684326)
  );
  mast.position.set(0,1.5+height/2,z);
  mast.castShadow=true;
  g.add(mast);

  const shape=new THREE.Shape();
  shape.moveTo(-width/2,-height*.36);
  shape.lineTo(width/2,-height*.36);
  shape.lineTo(0,height*.38);
  shape.closePath();

  const sail=new THREE.Mesh(
   new THREE.ShapeGeometry(shape),
   new THREE.MeshStandardMaterial({
    color:sailColor,side:THREE.DoubleSide,roughness:.85
   })
  );
  sail.name='frontierSail';
  sail.position.set(0,1.5+height*.57,z);
  sail.castShadow=true;
  g.add(sail);

  box(width,.12,.12,0x684326,0,1.5+height*.15,z,g);
 }

 addSail(-1.7,7,4.3);
 addSail(2,5.2,3.2);

 // Bendera
 const flag=new THREE.Mesh(
  new THREE.ConeGeometry(.55,.9,3),
  mat(0x13a9c8)
 );
 flag.position.set(0,8.7,-1.7);
 flag.rotation.z=-Math.PI/2;
 g.add(flag);

 box(.8,.3,1,0x252c34,0,2.4,3.3,g);
 return g;
}


const player=makeBoat();

function applyBoatLevel(){
 const colors=[0xf5eee0,0x43c8d8,0xc95745,0xe5b94f,0x9b77e8];
 const color=colors[Math.min(boatLevel-1,colors.length-1)];
 player.traverse(obj=>{
  if(obj.name==='frontierSail')obj.material.color.setHex(color);
  if(obj.name==='frontierHull'&&boatLevel>=3){
   obj.material.color.setHex(boatLevel>=5?0x9b7136:0x684b36);
  }
 });
 player.scale.setScalar(1+(boatLevel-1)*.035);
}
applyBoatLevel();

player.position.set(0,0,0);
scene.add(player);

function island(x,z,r){
 const g=new THREE.Group();
 const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.2,8,32),mat(0x786f4c));
 base.position.y=2;g.add(base);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(r*.95,r,3,32),mat(0x4c8b53));
 top.position.y=7;g.add(top);
 for(let i=0;i<8;i++){
  const palm=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,4,7),mat(0x725032));
  trunk.position.y=2; palm.add(trunk);
  for(let j=0;j<5;j++){
   const leaf=new THREE.Mesh(new THREE.ConeGeometry(.45,4,5),mat(0x246a43));
   leaf.rotation.z=Math.PI/2;
   leaf.rotation.y=j*1.25;
   leaf.position.set(Math.cos(j*1.25)*1.4,4.3,Math.sin(j*1.25)*1.4);
   palm.add(leaf);
  }
  palm.position.set(Math.sin(i*7)*r*.55,8,Math.cos(i*7)*r*.55);
  g.add(palm);
 }
 g.position.set(x,0,z);scene.add(g);
}

const objects=[];
function addObject(type,x,z){
 let mesh;
 if(type==='crate'){
  mesh=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),mat(0x9c6335));
 }else if(type==='fish'){
  mesh=new THREE.Mesh(new THREE.SphereGeometry(.75,12,10),mat(0x9deaff));
  mesh.scale.set(1.7,.6,.7);
 }else{
  mesh=makeBoat(0x773c35);
  mesh.scale.set(.55,.55,.55);
 }
 mesh.position.set(x,type==='enemy'?0:1,z);
 mesh.castShadow=true;
 scene.add(mesh);
 objects.push({type,mesh,hp:3});
}

for(let i=0;i<8;i++) island((Math.random()-.5)*850,(Math.random()-.5)*850,25+Math.random()*35);
for(let i=0;i<25;i++)addObject('crate',(Math.random()-.5)*650,(Math.random()-.5)*650);
for(let i=0;i<30;i++)addObject('fish',(Math.random()-.5)*700,(Math.random()-.5)*700);
for(let i=0;i<8;i++)addObject('enemy',(Math.random()-.5)*600,(Math.random()-.5)*600);

const bullets=[];
function shoot(){
 const b=new THREE.Mesh(new THREE.SphereGeometry(.35,8,8),mat(0xffd36a));
 b.position.copy(player.position);
 b.position.y+=2;
 const dir=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));
 scene.add(b);bullets.push({mesh:b,dir,life:2});
}

let mode='explore',running=false,paused=false;
const SAVE_KEY='ocean_frontier_save_v02';
const today=new Date().toLocaleDateString('en-CA');
let saved={};
try{saved=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')||{};}catch(e){}
let hp=saved.hp??100,coins=saved.coins??0,fish=saved.fish??0,parts=saved.parts??0;
let boatLevel=saved.boatLevel??1;
let daily=saved.dailyDate===today?(saved.daily||{}):{};
daily={crates:daily.crates||0,fish:daily.fish||0,enemies:daily.enemies||0,loginClaimed:daily.loginClaimed||false,questClaimed:daily.questClaimed||false};
let speed=0;

document.querySelector('#game').insertAdjacentHTML('beforeend',`
<div id="ecoPanel">
 <div class="ecoTitle">🪙 OCEAN FRONTIER REWARDS</div>
 <div class="ecoCoins">Saldo: <b id="ecoCoins">0</b> koin</div>
 <div class="ecoQuest">🎁 Bonus harian: +25 koin</div>
 <button id="dailyClaim">AMBIL BONUS HARIAN</button>
 <div class="ecoQuest">📦 Peti: <b id="qCrates">0</b>/5</div>
 <div class="ecoQuest">🐟 Ikan: <b id="qFish">0</b>/5</div>
 <div class="ecoQuest">⚔️ Musuh: <b id="qEnemies">0</b>/1</div>
 <button id="questClaim">HADIAH MISI +100 KOIN</button>
 <div class="ecoQuest">🚢 Level kapal: <b id="boatLevel">1</b></div>
 <button id="upgradeBoat">UPGRADE KAPAL — 100 KOIN</button>
</div>`);

function saveGame(){
 localStorage.setItem(SAVE_KEY,JSON.stringify({
  hp,coins,fish,parts,boatLevel,daily,dailyDate:today
 }));
}
function refreshEconomy(){
 document.querySelector('#ecoCoins').textContent=coins;
 document.querySelector('#qCrates').textContent=daily.crates;
 document.querySelector('#qFish').textContent=daily.fish;
 document.querySelector('#qEnemies').textContent=daily.enemies;
 document.querySelector('#boatLevel').textContent=boatLevel;
 document.querySelector('#dailyClaim').textContent=daily.loginClaimed?'BONUS HARIAN SUDAH DIAMBIL':'AMBIL BONUS HARIAN +25';
 document.querySelector('#dailyClaim').disabled=daily.loginClaimed;
 const ready=daily.crates>=5&&daily.fish>=5&&daily.enemies>=1;
 document.querySelector('#questClaim').textContent=daily.questClaimed?'HADIAH MISI SUDAH DIAMBIL':ready?'KLAIM HADIAH +100 KOIN':'SELESAIKAN SEMUA MISI';
 document.querySelector('#questClaim').disabled=!ready||daily.questClaimed;
 document.querySelector('#upgradeBoat').textContent='UPGRADE KAPAL — 100 KOIN';
}
function updateQuest(type){
 daily[type]=(daily[type]||0)+1;
 saveGame();
 refreshEconomy();
}
const keys={};

function message(t){
 const el=document.querySelector('#message');
 el.textContent=t;el.style.opacity=1;
 clearTimeout(message.timer);
 message.timer=setTimeout(()=>el.style.opacity=0,1700);
}
function hud(){
 document.querySelector('#hp').textContent=Math.max(0,hp);
 document.querySelector('#coins').textContent=coins;
 document.querySelector('#fish').textContent=fish;
 document.querySelector('#parts').textContent=parts;
 refreshEconomy();
 saveGame();
}
function mission(){
 const text={
 explore:'EKSPEDISI: Cari peti harta karun di lautan.',
 battle:'PERANG: Kalahkan kapal musuh menggunakan meriam.',
 fishing:'MEMANCING: Dekati ikan dan tekan AKSI.',
 survival:'SURVIVAL: Kumpulkan suplai dan jaga kesehatan kapal.'
 };
 document.querySelector('#mission').textContent=text[mode];
}
function start(){
 running=true;paused=false;
 document.querySelector('#menu').style.display='none';
 document.querySelector('#controls').style.display='flex';
 document.querySelector('#pause').style.display='block';
 mission();message('Pelayaran dimulai!'); 
}
document.querySelectorAll('[data-mode]').forEach(b=>{
 b.onclick=()=>{
  mode=b.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach(x=>x.style.borderColor='#347b96');
  b.style.borderColor='#65eaff';
 };
});
document.querySelector('#start').onclick=start;
document.querySelector('#pause').onclick=()=>{
 paused=!paused;
 document.querySelector('#pause').textContent=paused?'▶':'Ⅱ';
};
document.querySelector('#fire').onclick=shoot;

function action(){
 let nearest=null,dist=20;
 for(const o of objects){
  const d=player.position.distanceTo(o.mesh.position);
  if(d<dist){nearest=o;dist=d;}
 }
 if(!nearest){message('Dekati objek terlebih dahulu.');return;}
 if(nearest.type==='crate'){
  coins+=10;parts++;updateQuest('crates');message('Peti ditemukan! +10 koin');
 }else if(nearest.type==='fish'){
  fish++;coins+=2;updateQuest('fish');message('Ikan berhasil ditangkap! +2 koin');
 }else{
  message('Kapal musuh! Gunakan meriam.');
 }
 scene.remove(nearest.mesh);
 objects.splice(objects.indexOf(nearest),1);
 hud();
}
document.querySelector('#action').onclick=action;
document.querySelector('#dailyClaim').onclick=()=>{
 if(daily.loginClaimed)return;
 daily.loginClaimed=true;coins+=25;hud();
 message('Bonus harian diterima! +25 koin');
};
document.querySelector('#questClaim').onclick=()=>{
 if(daily.questClaimed||daily.crates<5||daily.fish<5||daily.enemies<1)return;
 daily.questClaimed=true;coins+=100;hud();
 message('Misi harian selesai! +100 koin');
};
document.querySelector('#upgradeBoat').onclick=()=>{
 if(coins<100){message('Koin belum cukup! Butuh 100 koin.');return;}
 coins-=100;boatLevel++;
 applyBoatLevel();
 hud();message('Kapal berhasil di-upgrade!');
};


document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));
});
addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(e.code==='Space'){shoot();e.preventDefault();}
 if(e.key.toLowerCase()==='e')action();
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

let clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 const t=clock.elapsedTime;
 if(running&&!paused){
  const forward=(keys.w?1:0)-(keys.s?1:0);
  const turn=(keys.a?1:0)-(keys.d?1:0);
  speed=THREE.MathUtils.damp(speed,forward*(19+boatLevel*2),2.2,dt);
  player.rotation.y+=turn*1.5*dt*(.4+Math.abs(speed)/15);
  player.position.x+=Math.sin(player.rotation.y)*speed*dt;
  player.position.z+=Math.cos(player.rotation.y)*speed*dt;
  player.position.y=Math.sin(t*2)*.12;
  if(mode==='survival'&&Math.floor(t)%30===0&&Math.random()<dt*.2){hp--;hud();}
  for(const b of bullets){
   b.mesh.position.addScaledVector(b.dir,45*dt);
   b.life-=dt;
   for(const o of objects){
    if(o.type==='enemy'&&b.mesh.position.distanceTo(o.mesh.position)<4){
     o.hp--;b.life=0;
     if(o.hp<=0){
      scene.remove(o.mesh);
      objects.splice(objects.indexOf(o),1);
      coins+=25;parts++;updateQuest('enemies');hud();message('Musuh dikalahkan! +25 koin');
     }
     break;
    }
   }
  }
  for(let i=bullets.length-1;i>=0;i--){
   if(bullets[i].life<=0){
    scene.remove(bullets[i].mesh);bullets.splice(i,1);
   }
  }
  for(const o of objects){
   if(o.type==='enemy'){
    const dx=player.position.x-o.mesh.position.x;
    const dz=player.position.z-o.mesh.position.z;
    const d=Math.hypot(dx,dz);
    if(d<100){
     o.mesh.position.x+=dx/d*4*dt;
     o.mesh.position.z+=dz/d*4*dt;
     if(d<7&&Math.random()<dt*.2){hp-=3;hud();}
    }
   }
   if(o.type==='fish')o.mesh.position.y=1+Math.sin(t*3+o.mesh.position.x)*.4;
  }
  if(hp<=0){
   running=false;
   document.querySelector('#menu').style.display='grid';
   document.querySelector('#controls').style.display='none';
   document.querySelector('#pause').style.display='none';
   message('Kapal tenggelam! Mulai lagi.');
  }
 }
 for(let i=0;i<positions.count;i++){
  const x=base[i*3],y=base[i*3+1];
  positions.array[i*3+2]=Math.sin(x*.035+t*1.2)*.65+Math.cos(y*.04+t)*.4;
 }
 positions.needsUpdate=true;
 oceanGeo.computeVertexNormals();
 const target=new THREE.Vector3(
  player.position.x-Math.sin(player.rotation.y)*28,
  24,
  player.position.z-Math.cos(player.rotation.y)*28
 );
 camera.position.lerp(target,.055);
 camera.lookAt(player.position.x,0,player.position.z+12);
 renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
hud();
