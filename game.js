import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { VRButton } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/webxr/VRButton.js';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87939a);
scene.fog = new THREE.Fog(0x87939a, 35, 155);

const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, .1, 240);
camera.position.set(0,1.65,0);
const rig = new THREE.Group();
rig.position.set(0,0,5);
rig.add(camera);
scene.add(rig);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.xr.enabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9e2ff,0x343b2d,2.0));
const sun = new THREE.DirectionalLight(0xffe2b5,2.1);
sun.position.set(-25,45,20); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
scene.add(sun);

const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({color,roughness});
const concrete=mat(0x626b70), dark=mat(0x202a2e), floorMat=mat(0x4b5650), metal=mat(0x303a40), lightMat=mat(0xd6dfbd);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(x,y,z,sx,sy,sz,m, parent=scene){
 const o=new THREE.Mesh(boxGeo,m); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function floor(x,z,sx,sz,m=floorMat){box(x,-.25,z,sx,.5,sz,m)}
function wall(x,y,z,sx,sy,sz,m=concrete){box(x,y,z,sx,sy,sz,m)}
// Main outdoor compound, enclosed by high perimeter walls.
floor(0,0,120,120);
wall(0,5,-60,120,10,2); wall(0,5,60,120,10,2);
wall(-60,5,0,2,10,120); wall(60,5,0,2,10,120);
// Spawn room at south end. Front opening is the exit door into the compound.
floor(0,4,16,16,mat(0x39434a));
wall(-8,2,4,1,4,16); wall(8,2,4,1,4,16); wall(0,4,-4,16,8,1);
wall(-5,4,12,6,8,1); wall(5,4,12,6,8,1);
const door=box(0,3.4,12,4,6.8,.45,metal);
box(0,6.9,11.8,4.5,.25,.8,lightMat);
for(let x=-6;x<=6;x+=3) box(x,7.5,3.8,.15,.15,15,metal);
// Facility buildings / lanes / cover. Gaps form a walkable maze.
const buildings=[
 [-28,0,-24,22,9,18], [0,0,-28,20,12,16], [29,0,-22,18,8,24],
 [-31,0,10,18,11,22], [0,0,15,22,8,18], [31,0,14,20,13,18],
 [-17,0,42,18,7,12], [18,0,43,20,10,14]
];
for(const [x,y,z,sx,sy,sz] of buildings){
 wall(x,sy/2,z,sx,sy,sz,dark);
 // luminous industrial window strips
 for(let k=-1;k<=1;k+=2) box(x+k*sx*.28,sy*.55,z-sz/2-.03,sx*.22,.18,.08,lightMat);
}
// Interior openings and corridors are represented by gaps between blocks.
// Yard props: crates, pipes, lamps, barriers.
for(let i=0;i<24;i++){
 const x=((i*17)%92)-46, z=((i*29)%96)-48;
 if(Math.abs(x)<11 && z> -8 && z<22) continue;
 box(x,.9,z,2.2,1.8,2.2, i%3?metal:concrete);
}
for(let x=-48;x<=48;x+=16){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,7,8),metal);
 pole.position.set(x,3.5,0);pole.castShadow=true;scene.add(pole);
 const lamp=new THREE.PointLight(0xc7e4ff,22,20);lamp.position.set(x,6.6,0);scene.add(lamp);
}
// Sign over entrance
const sign=box(0,8.5,3.5,12,.5,.35,metal);
const exitGlow=new THREE.PointLight(0xc9ff80,12,18);exitGlow.position.set(0,7,10);scene.add(exitGlow);

// Simple stylized creatures; each has a distinct color and patrol route.
const monsters=[];
const monsterColors=[0x9a3939,0x526d9a,0x8b6b32,0x694b82,0x3d7770];
function makeMonster(index,x,z){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.65,1.2,4,8),mat(monsterColors[index]));
 body.position.y=1.35;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.62,12,10),mat(monsterColors[index]));
 head.position.y=2.35;head.castShadow=true;g.add(head);
 const eyeMat=new THREE.MeshBasicMaterial({color:0xffe7b0});
 for(const ex of [-.23,.23]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),eyeMat);eye.position.set(ex,2.42,-.53);g.add(eye);}
 const armMat=mat(monsterColors[index]);
 for(const ax of [-.82,.82]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.8,3,6),armMat);arm.position.set(ax,1.35,0);arm.rotation.z=ax<0?-.25:.25;g.add(arm);}
 monsters.push({g,home:new THREE.Vector3(x,0,z),phase:index*1.7,speed:1.2+index*.16,alert:false});
}
makeMonster(0,-38,-40);makeMonster(1,34,-39);makeMonster(2,-42,28);makeMonster(3,42,35);makeMonster(4,0,-5);

// VR controllers and hand-push locomotion.
const controllers=[];
for(let i=0;i<2;i++){
 const c=renderer.xr.getController(i);scene.add(c);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),mat(0xe0d6bd));c.add(hand);
 controllers.push({c,prev:new THREE.Vector3(),ready:false});
}
function gripDown(c){
 const s=c.userData.gamepad || c.gamepad;
 if(!s) return false;
 return !!(s.buttons?.[1]?.pressed || s.buttons?.[2]?.pressed);
}
const clock=new THREE.Clock();
let started=false, desktopYaw=0, desktopPitch=0, keys={};
const velocity=new THREE.Vector3();
const forward=new THREE.Vector3(), right=new THREE.Vector3();
const tmp=new THREE.Vector3();
function onStart(){
 $('overlay').style.display='none';started=true;
 if(!renderer.xr.isPresenting) renderer.domElement.requestPointerLock?.();
}
$('start').addEventListener('click',onStart);
const vrButton=VRButton.createButton(renderer);
vrButton.style.position='fixed';vrButton.style.bottom='70px';vrButton.style.left='50%';vrButton.style.transform='translateX(-50%)';
document.body.appendChild(vrButton);
document.addEventListener('keydown',e=>keys[e.code]=true);
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement){desktopYaw-=e.movementX*.002;desktopPitch=Math.max(-1.3,Math.min(1.3,desktopPitch-e.movementY*.002));camera.rotation.set(desktopPitch,desktopYaw,0,'YXZ');}});
function update(dt,t){
 const vr=renderer.xr.isPresenting;
 if(vr){
   for(const item of controllers){
     const p=new THREE.Vector3();item.c.getWorldPosition(p);
     if(item.ready && gripDown(item.c)){
       const delta=p.clone().sub(item.prev);
       // Push opposite to hand movement; this approximates arm-swing / wall-push locomotion.
       if(delta.length()<.35) rig.position.addScaledVector(delta,-2.5);
     }
     item.prev.copy(p);item.ready=true;
   }
 } else if(started){
   camera.rotation.set(desktopPitch,desktopYaw,0,'YXZ');
   forward.set(-Math.sin(desktopYaw),0,-Math.cos(desktopYaw));
   right.set(Math.cos(desktopYaw),0,-Math.sin(desktopYaw));
   const move=new THREE.Vector3();
   if(keys.KeyW||keys.ArrowUp)move.add(forward);
   if(keys.KeyS||keys.ArrowDown)move.sub(forward);
   if(keys.KeyD||keys.ArrowRight)move.add(right);
   if(keys.KeyA||keys.ArrowLeft)move.sub(right);
   if(move.lengthSq())rig.position.addScaledVector(move.normalize(),dt*8);
 }
 // Keep player inside the compound and above the ground.
 rig.position.x=THREE.MathUtils.clamp(rig.position.x,-57,57);
 rig.position.z=THREE.MathUtils.clamp(rig.position.z,-57,57);
 rig.position.y=Math.max(0,rig.position.y);
 // Door opens as the player approaches it from spawn.
 const nearDoor=Math.abs(rig.position.x)<4 && rig.position.z>5 && rig.position.z<17;
 door.position.y=THREE.MathUtils.lerp(door.position.y,nearDoor?7.2:3.4,dt*2.5);
 // Monster wandering and simple player-seeking behavior.
 const player=new THREE.Vector3(rig.position.x,0,rig.position.z);
 let remaining=0, closest=999;
 for(const m of monsters){
   const d=m.g.position.distanceTo(player); closest=Math.min(closest,d);
   m.alert=d<22;
   if(m.alert){
     tmp.copy(player).sub(m.g.position);tmp.y=0;
     if(tmp.lengthSq()>1)m.g.position.addScaledVector(tmp.normalize(),dt*m.speed*1.55);
   }else{
     const a=t*.22+m.phase;
     m.g.position.x=m.home.x+Math.sin(a)*5;
     m.g.position.z=m.home.z+Math.cos(a*1.3)*5;
   }
   const look=player.clone().sub(m.g.position);look.y=0;
   if(look.lengthSq()>.01)m.g.rotation.y=Math.atan2(look.x,look.z);
   m.g.position.x=THREE.MathUtils.clamp(m.g.position.x,-55,55);
   m.g.position.z=THREE.MathUtils.clamp(m.g.position.z,-55,55);
   if(d<2.1){
     $('message').textContent='A monster found you! Keep moving — you are being sent back to the entrance.';
     rig.position.set(0,0,5);velocity.set(0,0,0);
   }
   if(d>2.1)remaining++;
 }
 $('beasts').textContent='MONSTERS: '+remaining;
 if(closest<12 && closest>2.1)$('message').textContent='Something is close. MOVE!';
 else if(nearDoor)$('message').textContent='The entrance is opening...';
 else $('message').textContent='Explore the compound. Avoid all five monsters.';
}
renderer.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(started)update(dt,t);
 renderer.render(scene,camera);
});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
