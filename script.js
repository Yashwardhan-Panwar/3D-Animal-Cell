import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// --- Scene, Camera, Renderer ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas:document.querySelector('#cellCanvas')});
renderer.setClearColor(0x101010);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(10,10,10);
scene.add(ambientLight, pointLight);

// --- Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDampiing = true;

// --- Cell Membrane (outer sphere) ---
const cellGeometry = new THREE.SphereGeometry(3,64,64);
const cellMaterial = new THREE.MeshPhongMaterial({ color: 0x1e90ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, depthTest: false });
const cellMembrane = new THREE.Mesh(cellGeometry, cellMaterial);
scene.add(cellMembrane);

// --- Nucleus ---
const nucleusGeometry = new THREE.SphereGeometry(1,32,32);
const nucleusMaterial = new THREE.MeshPhongMaterial({ color: 0xff69b4, emissive: 0x550044});
const nucleus = new THREE.Mesh(nucleusGeometry, nucleusMaterial);
nucleus.position.set(0.5,0.5,0);
scene.add(nucleus);

// --- Mitochondria ---
const mitochondriaGeometry = new THREE.SphereGeometry(0.4,16,16);
const mitochoondriaMaterial = new THREE.MeshPhongMaterial({color: 0xff4500});
const mitochondria = new THREE.Mesh(mitochondriaGeometry,mitochoondriaMaterial);
mitochondria.position.set(-1.5,1,1);
scene.add(mitochondria);

// --- Ribosomes (tiny shperes) ---
const ribosomes = [];
const ribosomeGeometry = new THREE.SphereGeometry(0.1,8,8);
const ribosomeMaterial = new THREE.MeshBasicMaterial({color: 0xffff00});

for (let i = 0; i <20 ; i++) {
    const r = new THREE.Mesh(ribosomeGeometry,ribosomeMaterial);
    const radius = 3 * Math.cbrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);

    r.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
    );
    scene.add(r);
    ribosomes.push(r);
}

const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);

// --- Camera Position ---
camera.position.z = 8;
//const clickableObjects = [cellMembrane, nucleus, mitochondria, ...ribosomes];

// --- Raycaster (for clicking objects) ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onMouseClick(event){
    const canvasBounds = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clintX - canvasBounds.left ) / canvasBounds.Width) * 2 - 1;
    mouse.y = -((event.clientY - canvasBounds.top )/ canvasBounds.Height) * 2 + 1;
    
    raycaster.setFromCamera(mouse,camera);
   const clickableObjects = [cellMembrane, nucleus, mitochondria, ...ribosomes].filter(Boolean);
   const intersects = raycaster.intersectObjects(clickableObjects);

    
    if (intersects.length > 0){
        const clicked = intersects[0].intersectObject;
        showInfo(clicked);
    }
}

renderer.domElement.addEventListener('click', onMouseClick);

// --- Info display ---

function showInfo(object){
    const title = document.getElementById('title');
    const desc = document.getElementById('description');

    if (object === nucleus){
        title.textContent = 'Nucleus';
        desc.textContent = 'Controls cell activity and contains DNA.';
    } else if (object === mitochondria){
        title.textContent = 'Mitochondria'
        desc.textContent = 'It is the Power House of the cell, it is responsible for the production of energy through cellular respiration.';
    } else if (ribosomes.includes(object)){
        title.textContent = 'Ribosome';
        desc.textContent = 'Synthesizes Protiens for Cell Fuction.';
    } else if (object === cellMembrane) {
        title.textContent = 'Cell Membrane';
        desc.textContent = 'Regualates what enters and the leaves the cell';
    }
}

// --- Animate ---
function animate () {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();

// --- Responsive resize ---
window.addEventListener('resize', () =>{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
