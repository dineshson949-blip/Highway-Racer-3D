import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.getElementById("game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.FogExp2(0x9bc9e8, 0.0032);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 420 );
camera.position.set(0, 6.2, 12.8);
camera.lookAt(0, 1, -14);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x53616c, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d5, 3.0);
sun.position.set(-24, 34, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -24; sun.shadow.camera.right = 24;
sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
scene.add(sun);

const mat = (color, roughness=0.55, metalness=0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const roadMat = mat(0x242a32, 0.92);
const laneMat = new THREE.MeshStandardMaterial({color:0xf4f0df, roughness:.5, emissive:0x202020});
const metalMat = mat(0x87939d,.3,.85);
const glassMat = new THREE.MeshPhysicalMaterial({color:0x102b40, roughness:.12, metalness:.35, transparent:true, opacity:.92});
const rubberMat = mat(0x111318,.94);
const rimMat = mat(0xc9d3db,.22,.92);

const road = new THREE.Mesh(new THREE.PlaneGeometry(15, 430), roadMat);
road.rotation.x = -Math.PI/2; road.position.set(0,-.12,-190); road.receiveShadow=true; scene.add(road);
const shoulderMat = mat(0xb6b8b5,.9);
for (const x of [-7.72,7.72]) {
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(.42,.12,430), shoulderMat);
  shoulder.position.set(x,-.03,-190); shoulder.receiveShadow=true; scene.add(shoulder);
}
const groundMat = mat(0x536c55,.98);
for (const x of [-38,38]) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60,430),groundMat);
  ground.rotation.x=-Math.PI/2; ground.position.set(x,-.2,-190); scene.add(ground);
}

const laneMarks=[];
for(let z=-410;z<20;z+=10) for(const x of [-2.5,2.5]) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(.14,.035,4.8),laneMat);
  dash.position.set(x,.005,z); scene.add(dash); laneMarks.push(dash);
}
const edgeLines=[];
for(const x of [-7.05,7.05]) {
  const line=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,430),laneMat);
  line.position.set(x,.005,-190);scene.add(line);edgeLines.push(line);
}

// A detailed, original sports-car mesh built from shaped panels and metallic trim.
function makeCar(color=0xff302d, style="sport") {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color, roughness:.22, metalness:.72, clearcoat:1, clearcoatRoughness:.08
  });
  const darkPaint = mat(0x111923,.28,.65);
  const carbon = mat(0x171c22,.42,.55);
  const bodyLength = style==="super" ? 3.55 : style==="gt" ? 3.25 : 3.05;

  // Main sculpted body: tapered cross-section, rounded bevels.
  const cross = new THREE.Shape();
  const half = style==="super" ? .91 : .86;
  cross.moveTo(-half,.36); cross.lineTo(-.77,.78); cross.lineTo(-.57,.91);
  cross.lineTo(.57,.91); cross.lineTo(.77,.78); cross.lineTo(half,.36); cross.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(cross,{
    depth:bodyLength, bevelEnabled:true, bevelSegments:3,
    steps:1, bevelSize:.09, bevelThickness:.08, curveSegments:8
  });
  bodyGeo.translate(0,0,-bodyLength/2);
  const body = new THREE.Mesh(bodyGeo,paint);
  body.castShadow=true;body.receiveShadow=true;car.add(body);

  // Low aerodynamic cabin with windshield and rear glass.
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-.64,0); cabinShape.lineTo(-.49,.55);
  cabinShape.quadraticCurveTo(-.42,.68,-.25,.69);
  cabinShape.lineTo(.25,.69); cabinShape.quadraticCurveTo(.42,.68,.49,.55);
  cabinShape.lineTo(.64,0); cabinShape.closePath();
  const cabinGeo=new THREE.ExtrudeGeometry(cabinShape,{depth:1.55,bevelEnabled:true,bevelSegments:2,bevelSize:.035,bevelThickness:.04});
  cabinGeo.translate(0,0,-.72);
  const cabin=new THREE.Mesh(cabinGeo,glassMat);
  cabin.position.y=.84;cabin.castShadow=true;car.add(cabin);

  // Front and rear bumpers, splitter, diffuser.
  const front = new THREE.Mesh(new THREE.BoxGeometry(1.58,.16,.22),carbon);
  front.position.set(0,.39,bodyLength/2+.05);car.add(front);
  const rear = new THREE.Mesh(new THREE.BoxGeometry(1.58,.18,.22),carbon);
  rear.position.set(0,.39,-bodyLength/2-.05);car.add(rear);
  const splitter=new THREE.Mesh(new THREE.BoxGeometry(1.78,.055,.42),carbon);
  splitter.position.set(0,.29,bodyLength/2+.13);car.add(splitter);

  // Hood center crease and side air intakes.
  const hoodLine=new THREE.Mesh(new THREE.BoxGeometry(.035,.018,1.05),mat(0xffffff,.3,.35));
  hoodLine.position.set(0,.925,.82);car.add(hoodLine);
  for(const side of [-1,1]){
    const intake=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.38),carbon);
    intake.position.set(side*.67,.52,.95);car.add(intake);
    const mirror=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.27),paint);
    mirror.position.set(side*.91,.88,.22);car.add(mirror);
    const sideSkirt=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,1.75),carbon);
    sideSkirt.position.set(side*.82,.35,0);car.add(sideSkirt);
  }

  // Wheels, brake discs and machined alloy rims.
  for(const x of [-.91,.91]) for(const z of [-.98,.98]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,24),rubberMat);
    wheel.rotation.z=Math.PI/2;wheel.position.set(x,.38,z);wheel.castShadow=true;car.add(wheel);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.235,16),rimMat);
    rim.rotation.z=Math.PI/2;rim.position.set(x*1.015,.38,z);car.add(rim);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.245,12),darkPaint);
    hub.rotation.z=Math.PI/2;hub.position.set(x*1.02,.38,z);car.add(hub);
    for(let k=0;k<5;k++){
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,.34,.045),rimMat);
      spoke.position.set(x*1.025,.38,z);spoke.rotation.x=k*Math.PI/5;car.add(spoke);
    }
  }

  // Headlamps, tail lamps and racing details.
  const headMat=new THREE.MeshBasicMaterial({color:0xfff1c8});
  const tailMat=new THREE.MeshBasicMaterial({color:0xff1028});
  for(const x of [-.57,.57]){
    const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.105,.055),headMat);
    head.position.set(x,.77,bodyLength/2+.085);car.add(head);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(.42,.1,.055),tailMat);
    tail.position.set(x,.75,-bodyLength/2-.085);car.add(tail);
  }
  if(style==="super" || style==="gt"){
    const wingBar=new THREE.Mesh(new THREE.BoxGeometry(1.65,.075,.24),carbon);
    wingBar.position.set(0,1.14,-bodyLength/2-.48);car.add(wingBar);
    for(const x of [-.58,.58]){
      const support=new THREE.Mesh(new THREE.BoxGeometry(.07,.28,.08),metalMat);
      support.position.set(x,1.02,-bodyLength/2-.48);car.add(support);
    }
  }
  if(style==="gt"){
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(.2,.018,2.45),mat(0xe9f2ff,.25,.35));
    stripe.position.set(0,.925,-.05);car.add(stripe);
  }
  return car;
}

const garageCars = {
  sport:{name:"Apex Sport",color:0xf02d35,style:"sport"},
  super:{name:"Vortex Super",color:0xffc52e,style:"super"},
  gt:{name:"Thunder GT",color:0x168cff,style:"gt"}
};
let selectedCar=garageCars.sport;
const player=makeCar(selectedCar.color,selectedCar.style);
player.position.set(0,0,4);scene.add(player);
window.selectGarageCar=(name,color,style)=>{
  if(started)return;
  selectedCar={name,color,style};
  const replacement=makeCar(color,style);
  replacement.position.copy(player.position);
  player.clear();
  replacement.children.forEach(child=>player.add(child));
  const label=document.getElementById("selectedCarName");
  if(label)label.textContent=name+" selected";
};

// City boulevard scenery: towers, shopfronts, glass facades, palms and streetlights.
const scenery=[];
const buildingColors=[0x687d91,0x9cabb7,0x43576d,0xb7a99a,0x526c78,0x8b99a6];
function makeBuilding(x,z,side,index){
  const h=12+Math.random()*27,w=5+Math.random()*5,d=7+Math.random()*8;
  const group=new THREE.Group();
  const baseMat=mat(buildingColors[index%buildingColors.length],.78,.18);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),baseMat);
  b.position.y=h/2; b.castShadow=true;b.receiveShadow=true;group.add(b);
  const glass=mat(0x263f55,.22,.5);
  const rows=Math.max(3,Math.floor(h/2.4));
  for(let row=1;row<rows;row++){
    for(let col=-1;col<=1;col++){
      const win=new THREE.Mesh(new THREE.BoxGeometry(.72,1.05,.035),glass);
      win.position.set(col*w*.27,row*2.25,d/2+.025);group.add(win);
    }
  }
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.25,.22,d+.25),metalMat);
  roof.position.y=h+.1;group.add(roof);
  group.position.set(x,0,z);scene.add(group);scenery.push({group,kind:"building",side});
}
for(let z=-390,i=0;z<10;z+=30,i++){
  makeBuilding(-16-Math.random()*5,z,-1,i);
  makeBuilding(16+Math.random()*5,z,1,i+2);
}

const lamps=[];
for(let z=-390;z<20;z+=30) for(const side of [-1,1]){
  const g=new THREE.Group();
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,8),metalMat);
  pole.position.y=3.5;g.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,2.2),metalMat);
  arm.position.set(0,6.7,side*.9);g.add(arm);
  const bulb=new THREE.Mesh(new THREE.BoxGeometry(.5,.16,.65),new THREE.MeshBasicMaterial({color:0xffe4a4}));
  bulb.position.set(0,6.55,side*1.8);g.add(bulb);
  g.position.set(side*9.2,0,z);scene.add(g);lamps.push(g);
}

// Decorative palms on the outer verge.
const palms=[];
for(let z=-370;z<20;z+=42) for(const side of [-1,1]){
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,4.6,8),mat(0x77543a));
  trunk.position.y=2.3;g.add(trunk);
  for(let k=0;k<6;k++){
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(.22,3.0,6),mat(0x28734b));
    leaf.position.set(Math.cos(k*Math.PI/3)*1.05,4.3,Math.sin(k*Math.PI/3)*1.05);
    leaf.rotation.z=-Math.PI/2+Math.cos(k*Math.PI/3)*.3;
    leaf.rotation.x=Math.sin(k*Math.PI/3)*.3;g.add(leaf);
  }
  g.position.set(side*12,0,z);scene.add(g);palms.push(g);
}

// Traffic uses the same upgraded car models.
const traffic=[];
const trafficColors=[0x0a84ff,0xffc52e,0x32b879,0xe9edf2,0x7b59d1,0x111820];
for(let i=0;i<8;i++){
  const style=i%3===0?"super":i%3===1?"sport":"gt";
  const c=makeCar(trafficColors[i%trafficColors.length],style);
  c.scale.setScalar(.86);
  c.position.set([-4.8,0,4.8][i%3],0,-28-i*35);
  scene.add(c);traffic.push(c);
}

const socket=io();
let myId=null, started=false, speed=0, distance=0, targetX=0;
const remoteCars=new Map(), names=new Map();
socket.on("welcome",data=>{myId=data.id;data.players.forEach(p=>{if(p.id!==myId)addRemote(p);});refreshPlayers();});
socket.on("playerJoined",p=>{addRemote(p);toast(`${p.name} joined the race`);refreshPlayers();});
socket.on("playerMoved",p=>{
  if(p.id===myId)return;
  if(!remoteCars.has(p.id))addRemote(p);
  const r=remoteCars.get(p.id);
  r.position.x=p.x;
  r.position.z=THREE.MathUtils.clamp((p.z-distance)*.08,-32,12);
  names.set(p.id,p.name);refreshPlayers();
});
socket.on("playerLeft",id=>{
  if(remoteCars.has(id)){scene.remove(remoteCars.get(id));remoteCars.delete(id);}
  names.delete(id);refreshPlayers();
});
function addRemote(p){
  const c=makeCar(p.color||0x168cff,"super");
  c.scale.setScalar(.9);c.position.set(p.x,0,-8);scene.add(c);
  remoteCars.set(p.id,c);names.set(p.id,p.name||"Racer");
}
function refreshPlayers(){
  const el=document.getElementById("racerList");el.innerHTML="";
  const entries=[["You",true],...Array.from(names.entries()).map(([id,n])=>[n,false])];
  entries.slice(0,6).forEach(([n,me])=>{
    const d=document.createElement("div");d.className="racer";
    d.textContent=(me?"🏎 ":"🚗 ")+n;el.appendChild(d);
  });
  document.getElementById("onlineCount").textContent=entries.length;
}
function toast(t){
  const e=document.getElementById("toast");e.textContent=t;e.style.opacity=1;
  setTimeout(()=>e.style.opacity=0,1800);
}
document.getElementById("startBtn").onclick=()=>{
  const n=document.getElementById("playerName").value.trim()||"Racer";
  socket.emit("setName",n);
  document.getElementById("startScreen").style.display="none";
  started=true;toast("Race started!");
};
const keys={};
addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;
  if(["arrowleft","arrowright","arrowup","arrowdown"," "].includes(e.key.toLowerCase()))e.preventDefault();
});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function bindHold(id,key){
  const el=document.getElementById(id);
  el.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,()=>keys[key]=false));
}
bindHold("leftBtn","arrowleft");bindHold("rightBtn","arrowright");bindHold("gasBtn","arrowup");

let lastSend=0;
const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  if(started){
    if(keys["arrowup"]||keys["w"])speed=Math.min(260,speed+110*dt);
    else speed=Math.max(90,speed-15*dt);
    if(keys["arrowdown"]||keys["s"])speed=Math.max(0,speed-190*dt);
    if(keys["arrowleft"]||keys["a"])targetX=Math.max(-5.1,targetX-8*dt);
    if(keys["arrowright"]||keys["d"])targetX=Math.min(5.1,targetX+8*dt);
    player.position.x=THREE.MathUtils.lerp(player.position.x,targetX,dt*6);
    distance+=speed*dt/3.6;
    const move=speed*dt*.115;
    laneMarks.forEach(m=>{m.position.z+=move;if(m.position.z>15)m.position.z-=430;});
    scenery.forEach(s=>{s.group.position.z+=move;if(s.group.position.z>25)s.group.position.z-=420;});
    lamps.forEach(g=>{g.position.z+=move;if(g.position.z>25)g.position.z-=420;});
    palms.forEach(g=>{g.position.z+=move;if(g.position.z>25)g.position.z-=420;});
    traffic.forEach((c,i)=>{
      c.position.z+=move*(.55+(i%3)*.13);
      if(c.position.z>16){
        c.position.z=-230-Math.random()*110;
        c.position.x=[-4.8,0,4.8][Math.floor(Math.random()*3)];
      }
    });
    document.getElementById("speed").textContent=Math.round(speed);
    document.getElementById("distance").textContent=Math.floor(distance);
    document.getElementById("best").textContent=Math.floor(distance)+" m";
    const now=performance.now();
    if(now-lastSend>100){socket.emit("move",{x:player.position.x,z:distance,lane:1});lastSend=now;}
  }
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.23,.045);
  camera.lookAt(player.position.x*.13,.55,-15);
  renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
