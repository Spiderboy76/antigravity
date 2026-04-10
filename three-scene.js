import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// 1. Setup Scene, Camera, Renderer
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

// We made the fog lighter and more atmospheric so the building pops out
scene.fog = new THREE.FogExp2(0x060812, 0.008);
scene.background = new THREE.Color(0x060812);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true,
  alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Enable physically correct lighting mapping
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// 2. Twin Tower Architecture Structure (Inspired by Intempo Building)
const buildingGroup = new THREE.Group();

// Lighter concrete material to make the building significantly more visible
const towerMaterial = new THREE.MeshStandardMaterial({
  color: 0x333540, 
  roughness: 0.7,
  metalness: 0.3,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffb84d, // Vibrant Gold/bronze
  metalness: 1.0,
  roughness: 0.1,
  transparent: true,
  opacity: 0.85,
  envMapIntensity: 2.0,
});

// Dimensions
const buildingHeight = 400; // Massively tall
const towerWidth = 12;
const towerDepth = 15;
const gap = 14; 
const topY = 25; // Top anchor point

// Left Tower
const leftTowerGeo = new THREE.BoxGeometry(towerWidth, buildingHeight, towerDepth);
const leftTower = new THREE.Mesh(leftTowerGeo, towerMaterial);
leftTower.position.set(-gap, topY - (buildingHeight/2), 0); 
buildingGroup.add(leftTower);

// Right Tower
const rightTowerGeo = new THREE.BoxGeometry(towerWidth, buildingHeight, towerDepth);
const rightTower = new THREE.Mesh(rightTowerGeo, towerMaterial);
rightTower.position.set(gap, topY - (buildingHeight/2), 0);
buildingGroup.add(rightTower);

// Top Diamond Connection
const coneGeo = new THREE.ConeGeometry(gap + towerWidth/1.5, 25, 4);
const diamond = new THREE.Mesh(coneGeo, glassMaterial);
diamond.rotation.y = Math.PI / 4; 
diamond.rotation.x = Math.PI; // Inverted cone to match the picture
diamond.position.set(0, topY - 10, 0); 
buildingGroup.add(diamond);

// Gold structural floors passing down the tower for detail
for(let i=0; i < 200; i++) {
   const floorGeo = new THREE.BoxGeometry(towerWidth + 0.6, 0.4, towerDepth + 0.6);
   const yPos = topY - (i * 2);
   
   const floorL = new THREE.Mesh(floorGeo, glassMaterial);
   floorL.position.set(-gap, yPos, 0);
   buildingGroup.add(floorL);

   const floorR = new THREE.Mesh(floorGeo, glassMaterial);
   floorR.position.set(gap, yPos, 0);
   buildingGroup.add(floorR);
}

// ---> NEW 3D ELEMENTS: Abstract glowing rings & geometry <---
const ringsGroup = new THREE.Group();

const ringGeo = new THREE.TorusGeometry(35, 0.2, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.6 });
const ring1 = new THREE.Mesh(ringGeo, ringMat);
const ring2 = new THREE.Mesh(ringGeo, ringMat);

ring1.rotation.x = Math.PI / 2;
ring2.rotation.x = Math.PI / 2.5;
ring2.rotation.y = Math.PI / 6;

ringsGroup.add(ring1);
ringsGroup.add(ring2);
ringsGroup.position.set(0, topY, -10);
buildingGroup.add(ringsGroup);

const coreGeo = new THREE.IcosahedronGeometry(8, 1);
const coreMat = new THREE.MeshStandardMaterial({ 
  color: 0xffffff, 
  wireframe: true, 
  transparent: true,
  opacity: 0.3
});
const abstractCore = new THREE.Mesh(coreGeo, coreMat);
abstractCore.position.set(0, topY - 50, 0); // Sits deep in the gap
buildingGroup.add(abstractCore);
// -----------------------------------------------------------

scene.add(buildingGroup);

// Ambient Particles (Dust/Lights from afar)
const particlesGeo = new THREE.BufferGeometry();
const particlesCount = 1500;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
  posArray[i] = (Math.random() - 0.5) * 150; // Spread x
  if(i % 3 === 1) posArray[i] = topY - (Math.random() * buildingHeight); // Spread Y
  if(i % 3 === 2) posArray[i] = (Math.random() - 0.5) * 80; // Spread z
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMaterial = new THREE.PointsMaterial({
  size: 0.2,
  color: 0xffb84d,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeo, particlesMaterial);
scene.add(particlesMesh);

// 3. Lighting (Boosted for more visibility)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); // Higher base ambient
scene.add(ambientLight);

// Powerful rim light from the back to separate the building from the dark background
const backRimLight = new THREE.DirectionalLight(0xaaccff, 3.0);
backRimLight.position.set(0, topY, -50);
backRimLight.lookAt(0, topY-100, 0);
scene.add(backRimLight);

// Spotlight on the diamond
const diamondLight = new THREE.PointLight(0xffcc55, 15, 200); 
diamondLight.position.set(0, topY + 10, 30);
scene.add(diamondLight);

// A light that travels down with the camera to illuminate the gap specifically
const travelLight = new THREE.PointLight(0xffffff, 8, 150);
scene.add(travelLight);

// Cool daylight from the front diagonal
const dirLight = new THREE.DirectionalLight(0x6699ff, 1.8); 
dirLight.position.set(-60, 80, 50);
scene.add(dirLight);

// 4. Scroll Animation System using GSAP
// Initial Camera setup - looking at the diamond connection
camera.position.set(0, topY + 10, 90);

let scrollPercent = 0;
const maxScrollDepth = buildingHeight * 0.80; 

document.body.onscroll = () => {
    scrollPercent =
        (document.documentElement.scrollTop || document.body.scrollTop) /
        ((document.documentElement.scrollHeight || document.body.scrollHeight) -
        document.documentElement.clientHeight);
        
    // Camera descends from the top diamond all the way down the huge gap
    // Push camera closer at the midpoint
    gsap.to(camera.position, {
        y: (topY + 10) - (scrollPercent * maxScrollDepth),
        z: 90 - (Math.sin(scrollPercent * Math.PI) * 35),
        ease: "power2.out",
        duration: 0.5
    });
    
    // Tilt look slightly up as we get lower
    gsap.to(camera.rotation, {
        x: scrollPercent * 0.20,
        ease: "power2.out",
        duration: 0.5
    });
    
    // The light chases the camera
    gsap.to(travelLight.position, {
        y: (topY + 5) - (scrollPercent * maxScrollDepth),
        z: 30,
        ease: "power1.out",
        duration: 0.2
    });
}

// 5. Mouse Parallax Effect for depth
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX - windowHalfX);
  mouseY = (event.clientY - windowHalfY);
});

// 6. Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// 7. Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  // Subtle breathing animation for particles
  particlesMesh.rotation.y = elapsedTime * 0.01;
  particlesMesh.position.y = Math.sin(elapsedTime * 0.2) * 1.5;

  // New Abstract Elements Animation
  ring1.rotation.z = elapsedTime * 0.1;
  ring2.rotation.x = (Math.PI / 2.5) + Math.cos(elapsedTime * 0.5) * 0.1;
  ring2.rotation.z = -elapsedTime * 0.08;
  abstractCore.rotation.y = elapsedTime * 0.2;
  abstractCore.rotation.x = elapsedTime * 0.1;

  // Smooth mouse parallax easing (gentle building sway)
  targetX = mouseX * 0.001;
  targetY = mouseY * 0.001;
  
  buildingGroup.rotation.x += 0.03 * (targetY - buildingGroup.rotation.x);
  buildingGroup.rotation.y += 0.03 * (targetX - buildingGroup.rotation.y);

  renderer.render(scene, camera);
}

animate();
