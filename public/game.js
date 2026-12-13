import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.getElementById("game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc5e8);
scene.fog = new THREE.Fog(0x8bc5e8, 35, 180);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 300);
camera.position.set(0, 5.6, 10.5);
camera.lookAt(0, 0, -10);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x4c6477, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2.1);
sun.position.set(-8, 16, 8); sun.castShadow = true; scene.add(sun);

const mat = (color, roughness=.7) => new THREE.MeshStandardMaterial({color, roughness});
const roadMat = mat(0x303944), grassMat = mat(0x367a46), lineMat = mat(0xffffff);
const road = new THREE.Mesh(new THREE.PlaneGeometry(13, 260), roadMat);
road.rotation.x = -Math.PI/2; road.position.set(0, -.06, -100); road.receiveShadow=true; scene.add(road);
for (const x of [-7.5,7.5]) { const verge = new THREE.Mesh(new THREE.PlaneGeometry(80,260),grassMat); verge.rotation.x=-Math.PI/2; verge.position.set(x,-.12,-100); scene.add(verge); }
const laneMarks=[];
for(let z=-220;z<15;z+=9) for(const x of [-2.15,2.15]) {
  const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,4),lineMat);m.position.set(x,.01,z);scene.add(m);laneMarks.push(m);
}
const roadside=[];
for(let z=-220;z<20;z+=16) for(const x of [-9,9]) {
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,6),mat(0x62432a));trunk.position.set(x,1,z);scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.25,3.2,7),mat(0x176b42));crown.position.set(x,3.3,z);scene.add(crown);
  roadside.push(trunk,crown);
}
function makeCar(color=0xff3328, style="sport") {
  const g=new THREE.Group();
  const bodyShape = style==="super" ? [1.72,.48,3.15] : style==="gt" ? [1.62,.62,2.95] : [1.55,.55,2.8];
  const body=new THREE.Mesh(new THREE.BoxGeometry(...bodyShape),mat(color,.32));body.position.y=.65;body.castShadow=true;g.add(body);
  const cabinShape = style==="super" ? [1.2,.48,1.22] : style==="gt" ? [1.25,.66,1.55] : [1.18,.62,1.35];
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(...cabinShape),mat(0x182b3d,.2));cabin.position.set(0,1.12,-.18);cabin.castShadow=true;g.add(cabin);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(1.05,.4,.08),mat(0x83c9e8,.2));glass.position.set(0,1.18,.5);g.add(glass);
  for(const x of [-.88,.88]) for(const z of [-.98,.98]) {const w=new THREE.Mesh(new THREE.CylinderGeometry(style==="super"?.3:.28,style==="super"?.3:.28,.18,12),mat(0x101318));w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w);}
  const lampMat=new THREE.MeshBasicMaterial({color:0xfff1bd});
  for(const x of [-.52,.52]){const l=new THREE.Mesh(new THREE.BoxGeometry(.25,.13,.05),lampMat);l.position.set(x,.72,1.5);g.add(l);}
  if(style==="super"){const wing=new THREE.Mesh(new THREE.BoxGeometry(1.5,.09,.35),mat(0x171b22));wing.position.set(0,1.05,-1.48);g.add(wing);}
  if(style==="gt"){const hood=new THREE.Mesh(new THREE.BoxGeometry(.55,.07,.8),mat(0xdce8f5));hood.position.set(0,.94,.9);g.add(hood);}
  return g;
}
let selectedCar={name:"Street Sport",color:0xff3b30,style:"sport"};
const player=makeCar(selectedCar.color,selectedCar.style);player.position.set(0,0,3);scene.add(player);
window.selectGarageCar=(name,color,style)=>{
  if(started)return;
  selectedCar={name,color,style};
  scene.remove(player);
  const replacement=makeCar(color,style);
  replacement.position.set(0,0,3);
  player.children.forEach(child=>replacement.add(child.clone()));
  // Keep the existing player object so movement/network code remains unchanged.
  player.clear();
  replacement.children.forEach(child=>player.add(child));
  player.position.set(0,0,3);
  scene.add(player);
  const label=document.getElementById("selectedCarName");
  if(label)label.textContent=name+" selected";
};
const traffic=[];
for(let i=0;i<9;i++){const c=makeCar([0x0a84ff,0xffcc00,0x34c759,0xeeeeee][i%4]);c.scale.setScalar(.92);c.position.set([-4,0,4][i%3],0,-25-i*23);scene.add(c);traffic.push(c);}
const socket=io();
let myId=null, started=false, speed=0, distance=0, lane=1, targetX=0;
const remoteCars=new Map();
const names=new Map();
socket.on("welcome", data=>{myId=data.id;data.players.forEach(p=>{if(p.id!==myId)addRemote(p);});refreshPlayers();});
socket.on("playerJoined", p=>{addRemote(p);toast(`${p.name} joined the race`);refreshPlayers();});
socket.on("playerMoved", p=>{if(p.id===myId)return;if(!remoteCars.has(p.id))addRemote(p);const r=remoteCars.get(p.id);r.position.x=p.x;r.position.z=THREE.MathUtils.clamp((p.z-distance)*.08,-32,12);names.set(p.id,p.name);refreshPlayers();});
socket.on("playerLeft", id=>{if(remoteCars.has(id)){scene.remove(remoteCars.get(id));remoteCars.delete(id);}refreshPlayers();});
function addRemote(p){const c=makeCar(p.color||0x0a84ff);c.scale.setScalar(.9);c.position.set(p.x,0,-8);scene.add(c);remoteCars.set(p.id,c);names.set(p.id,p.name||"Racer");}
function refreshPlayers(){const el=document.getElementById("racerList");el.innerHTML="";const entries=[["You",true],...Array.from(names.entries()).map(([id,n])=>[n,false])];entries.slice(0,6).forEach(([n,me])=>{const d=document.createElement("div");d.className="racer";d.textContent=(me?"🏎 ":"🚗 ")+n;el.appendChild(d);});document.getElementById("onlineCount").textContent=entries.length;}
function toast(t){const e=document.getElementById("toast");e.textContent=t;e.style.opacity=1;setTimeout(()=>e.style.opacity=0,1800);}
document.getElementById("startBtn").onclick=()=>{const n=document.getElementById("playerName").value.trim()||"Racer";socket.emit("setName",n);document.getElementById("startScreen").style.display="none";started=true;toast("Race started!");};
const keys={};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["arrowleft","arrowright","arrowup","arrowdown"," "].includes(e.key.toLowerCase()))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function bindHold(id,key){const el=document.getElementById(id);el.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;});["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,()=>keys[key]=false));}
bindHold("leftBtn","arrowleft");bindHold("rightBtn","arrowright");bindHold("gasBtn","arrowup");
let lastSend=0;
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(started){
  if(keys["arrowup"]||keys["w"])speed=Math.min(220,speed+100*dt);else speed=Math.max(85,speed-18*dt);
  if(keys["arrowdown"]||keys["s"])speed=Math.max(0,speed-180*dt);
  if(keys["arrowleft"]||keys["a"])targetX=Math.max(-4.3,targetX-7*dt);
  if(keys["arrowright"]||keys["d"])targetX=Math.min(4.3,targetX+7*dt);
  player.position.x=THREE.MathUtils.lerp(player.position.x,targetX,dt*7);
  distance+=speed*dt/3.6;
  const move=speed*dt*.11;
  laneMarks.forEach(m=>{m.position.z+=move;if(m.position.z>12)m.position.z-=234;});
  roadside.forEach(o=>{o.position.z+=move;if(o.position.z>15)o.position.z-=240;});
  traffic.forEach((c,i)=>{c.position.z+=move*(.55+(i%3)*.12);if(c.position.z>13){c.position.z=-180-Math.random()*70;c.position.x=[-4,0,4][Math.floor(Math.random()*3)];}});
  document.getElementById("speed").textContent=Math.round(speed);
  document.getElementById("distance").textContent=Math.floor(distance);
  document.getElementById("best").textContent=Math.floor(distance)+" m";
  const now=performance.now();if(now-lastSend>100){socket.emit("move",{x:player.position.x,z:distance,lane});lastSend=now;}
 }
 camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.25,.04);
 camera.lookAt(player.position.x*.15,0,-12);
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
