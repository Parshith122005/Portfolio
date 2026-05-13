

// 1. Scene Setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050505, 0.03);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

const renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true,
    powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
// Optimize for mobile by limiting pixel ratio
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
document.body.appendChild(renderer.domElement);

// 2. Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const light1 = new THREE.PointLight(0x00f0ff, 1.5, 50);
light1.position.set(10, 10, 10);
scene.add(light1);

const light2 = new THREE.PointLight(0xff0055, 1.5, 50);
light2.position.set(-10, -10, 10);
scene.add(light2);

const light3 = new THREE.PointLight(0x5500ff, 1, 50);
light3.position.set(0, -20, 0);
scene.add(light3);

// 3. Floating Objects (Reduced count for performance)
const objects = [];
const material = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    metalness: 0.9,
    roughness: 0.2,
    side: THREE.DoubleSide
});

const geometries = [
    new THREE.IcosahedronGeometry(1.5, 0),
    new THREE.TorusGeometry(1.2, 0.4, 8, 48), // Reduced segments
    new THREE.OctahedronGeometry(1.5, 0),
    new THREE.TetrahedronGeometry(1.5, 0)
];

for(let i=0; i<15; i++) { // Reduced count to 15
    const geo = geometries[Math.floor(Math.random() * geometries.length)];
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
    );
    const scale = 0.5 + Math.random() * 1.5;
    mesh.scale.set(scale, scale, scale);
    
    mesh.userData = {
        baseX: mesh.position.x,
        baseY: mesh.position.y,
        baseZ: mesh.position.z,
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        phaseZ: Math.random() * Math.PI * 2,
        speed: 0.0005 + Math.random() * 0.001,
        rotSpeedX: (Math.random() - 0.5) * 0.01,
        rotSpeedY: (Math.random() - 0.5) * 0.01,
        rotSpeedZ: (Math.random() - 0.5) * 0.01,
        repelOffset: new THREE.Vector3(0, 0, 0)
    };
    
    scene.add(mesh);
    objects.push(mesh);
}

// 4. Interaction
const mouse = new THREE.Vector2(-9999, -9999);
const raycaster = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const pointer3D = new THREE.Vector3();

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    
    // Move cursor glow
    gsap.to('#mouse-glow', {
        left: e.clientX,
        top: e.clientY,
        duration: 0.6,
        ease: 'power2.out'
    });
});

// 5. Entrance Animation
const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.2 } });

tl.from('.title', { opacity: 0, y: 30, delay: 0.5 })
  .from('.hero-line', { opacity: 0, y: 30 }, "-=0.8")
  .from('.subtitle', { opacity: 0, y: 30 }, "-=0.8")
  .from('.hero-btns', { opacity: 0, y: 30 }, "-=0.8");

// 6. Optimized Animation Loop
const clock = new THREE.Clock();
const _objPos = new THREE.Vector3();
const _ptrAtZ = new THREE.Vector3();
const _repelDir = new THREE.Vector3();
const _targetRepel = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime() * 1000;
    
    // Update raycaster only if mouse is on screen
    if (mouse.x !== -9999) {
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(plane, pointer3D);
    }

    for (let i = 0; i < objects.length; i++) {
        const mesh = objects[i];
        const data = mesh.userData;
        
        // Drift logic (Reduced for stillness)
        const driftX = Math.sin(time * data.speed + data.phaseX) * 1.5;
        const driftY = Math.cos(time * data.speed + data.phaseY) * 1.5;
        const driftZ = Math.sin(time * data.speed + data.phaseZ) * 1.5;
        
        // Repel logic (Reduced force)
        if (mouse.x !== -9999) {
            _objPos.set(mesh.position.x, mesh.position.y, mesh.position.z);
            _ptrAtZ.copy(pointer3D);
            _ptrAtZ.z = mesh.position.z;
            
            const dist = _objPos.distanceTo(_ptrAtZ);
            const repelRadius = 6;
            
            if (dist < repelRadius) {
                const force = Math.pow((repelRadius - dist) / repelRadius, 1.5);
                _repelDir.subVectors(_objPos, _ptrAtZ).normalize();
                _targetRepel.copy(_repelDir).multiplyScalar(force * 2.5);
                data.repelOffset.lerp(_targetRepel, 0.1);
            } else {
                data.repelOffset.lerp(new THREE.Vector3(0, 0, 0), 0.05);
            }
        }
        
        mesh.position.x = data.baseX + driftX + data.repelOffset.x;
        mesh.position.y = data.baseY + driftY + data.repelOffset.y;
        mesh.position.z = data.baseZ + driftZ + data.repelOffset.z;
        
        mesh.rotation.x += data.rotSpeedX;
        mesh.rotation.y += data.rotSpeedY;
        mesh.rotation.z += data.rotSpeedZ;
    }
    
    // Subtle mouse parallax (Reduced intensity)
    if (mouse.x !== -9999) {
        scene.rotation.x += (mouse.y * 0.025 - scene.rotation.x) * 0.05;
        scene.rotation.y += (mouse.x * 0.025 - scene.rotation.y) * 0.05;
    }
    
    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 7. Sliding Navigation Logic
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav a');
const indicator = document.querySelector('.nav-indicator');
const sections = document.querySelectorAll('section[id]');

function moveIndicator(link) {
    const rect = link.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const left = rect.left - navRect.left + rect.width / 2;
    
    gsap.to(indicator, {
        left: left,
        opacity: 1,
        duration: 0.6,
        ease: "power4.out"
    });
}

// Initialize indicator position
window.addEventListener('load', () => moveIndicator(navLinks[0]));

const observerOptions = {
    root: null,
    rootMargin: '-30% 0px -60% 0px',
    threshold: 0
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                if (link.getAttribute('href') === `#${id}`) {
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                    moveIndicator(link);
                }
            });
        }
    });
}, observerOptions);

sections.forEach(section => observer.observe(section));

// Hero Scroll Case
window.addEventListener('scroll', () => {
    if (window.scrollY < 100) {
        navLinks.forEach(link => link.classList.remove('active'));
        navLinks[0].classList.add('active');
        moveIndicator(navLinks[0]);
    }
});
