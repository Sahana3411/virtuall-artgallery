// Add this at the very top of script.js
if (!window.WebGLRenderingContext) {
    alert("Your browser does not support WebGL. Please enable Hardware Acceleration in settings.");
}

try {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    // ... rest of your code
} catch (e) {
    document.getElementById('instructions').innerHTML = "<h1>Graphics Error</h1><p>Please enable Hardware Acceleration in your browser settings to view this gallery.</p>";
}

import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- SCENE & RENDERER ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f0f0); // Bright light grey background

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.8, 8);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    precision: "highp" // Forces high precision calculation
});
renderer.setPixelRatio(window.devicePixelRatio); // FIXES BLUR ON MAC/IPHONE/MODERN SCREENS
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
// --- BRIGHT LIGHTING (SWITCHED ON) ---
// High-intensity hemisphere light for global brightness
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.2);
scene.add(hemiLight);

// Powerful overhead point light (White)
const mainLight = new THREE.PointLight(0xffffff, 2.5);
mainLight.position.set(0, 4.5, 0);
mainLight.castShadow = true;
scene.add(mainLight);

// Extra Ambient light to kill any dark shadows
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambient);

// --- REFINED LIGHT ARCHITECTURE ---
const loader = new THREE.TextureLoader();

// 1. LIGHT TILE FLOORING
const tileTexture = loader.load('https://threejs.org/examples/textures/floors/FloorsCheckerboard_S_Diffuse.jpg');
tileTexture.wrapS = tileTexture.wrapT = THREE.RepeatWrapping;
tileTexture.repeat.set(6, 6);

const floorMat = new THREE.MeshStandardMaterial({
    map: tileTexture,
    roughness: 0.1,
    metalness: 0.05,
    color: 0xffffff // Pure white tile
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// 2. CEILING (Pure White)
const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0xf870fd })
);
ceiling.position.y = 5;
ceiling.rotation.x = Math.PI / 2;
scene.add(ceiling);

// 3. LIGHT AESTHETIC WALLS WITH BORDERS
function createLuxWall(w, h, x, y, z, rotY, wallColor) {
    const group = new THREE.Group();

    // Wall Surface
    const wall = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 0.1),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.8 })
    );
    group.add(wall);

    // Light Trim (Baseboard)
    const baseboard = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.4, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xf9fcc1 })
    );
    baseboard.position.y = -h / 2 + 0.1;
    group.add(baseboard);

    // Top Trim (Crown)
    const crown = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.4, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xf9fcc1 })
    );
    crown.position.y = h / 2 - 0.05;
    group.add(crown);

    group.position.set(x, y, z);
    group.rotation.y = rotY;
    scene.add(group);
}

// Aesthetic Light Colors: Off-White, Soft Mint, Pale Rose, Sky Blue
createLuxWall(20, 5, 0, 2.5, -10, 0, 0xfaf4ec);           // Back (Off-White)
createLuxWall(20, 5, -10, 2.5, 0, Math.PI / 2, 0xe0f2f1); // Left (Soft Mint)
createLuxWall(20, 5, 10, 2.5, 0, -Math.PI / 2, 0xfce4ec); // Right (Pale Rose)
createLuxWall(8, 5, -6, 2.5, 10, 0, 0xe3f2fd);            // Front Left (Sky Blue)
createLuxWall(8, 5, 6, 2.5, 10, 0, 0xe3f2fd);             // Front Right

// --- GOLD-FRAMED ARTWORK SYSTEM ---
function addArt(url, x, y, z, rotY, w = 2.4, h = 3.2) {
    const group = new THREE.Group();

    // Load the texture
    const artTexture = loader.load(url, (tex) => {
        // --- THE BLUR FIX CORE ---
        // 1. Anisotropy: Keeps images sharp when viewed from the side
        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
        tex.anisotropy = maxAnisotropy;

        // 2. Filtering: Prevents the "muddy" look
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;

        // 3. Color Space: Makes colors pop and stay crisp
        tex.colorSpace = THREE.SRGBColorSpace;

        tex.needsUpdate = true;
    });

    // Luxury Frame
    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xffcd04, roughness: 0.3, metalness: 0.7 })
    );

    // Artwork Canvas
    const canvas = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({
            map: artTexture,
            transparent: false,
            side: THREE.FrontSide
        })
    );
    canvas.position.z = 0.09;

    group.add(frame, canvas);
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    scene.add(group);
}

// PLACING THE COLLECTION
addArt('assets/art1.jpg', -6, 2.6, -9.9, 0);
addArt('assets/art2.jpg', 0, 2.6, -9.9, 0);
addArt('assets/art3.jpg', 6, 2.6, -9.9, 0);
addArt('assets/art4.jpg', -9.9, 2.6, -5, Math.PI / 2);
addArt('assets/art5.jpg', -9.9, 2.6, 0, Math.PI / 2);
addArt('assets/art6.jpg', -9.9, 2.6, 5, Math.PI / 2);
addArt('assets/art7.jpg', 9.9, 2.6, -5, -Math.PI / 2);
addArt('assets/art8.jpg', 9.9, 2.6, 0, -Math.PI / 2);
addArt('assets/art9.jpg', 9.9, 2.6, 5, -Math.PI / 2);
addArt('assets/art10.jpg', -6, 2.6, 9.9, Math.PI);
addArt('assets/art11.jpg', 6, 2.6, 9.9, Math.PI);

// --- CONTROLS & UI ---
const controls = new PointerLockControls(camera, document.body);
const enterBtn = document.getElementById('enter-btn');
const instructions = document.getElementById('instructions');

enterBtn.addEventListener('click', () => controls.lock());
controls.addEventListener('lock', () => instructions.style.display = 'none');
controls.addEventListener('unlock', () => instructions.style.display = 'flex');

const keys = {};
document.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
document.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

function animate() {
    requestAnimationFrame(animate);
    if (controls.isLocked) {
        const speed = 0.15;
        if (keys['w']) controls.moveForward(speed);
        if (keys['s']) controls.moveForward(-speed);
        if (keys['a']) controls.moveRight(-speed);
        if (keys['d']) controls.moveRight(speed);
    }
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});