const sceneContainer = document.getElementById('three-scene');

function buildScene() {
  if (!sceneContainer || !window.THREE || !window.THREE.OrbitControls) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, sceneContainer.clientWidth / sceneContainer.clientHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
  renderer.setClearColor(0x130b16, 0);
  sceneContainer.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
  const keyLight = new THREE.DirectionalLight(0xffc62d, 1.6);
  keyLight.position.set(3, 5, 4);
  const rimLight = new THREE.DirectionalLight(0x22b8c8, 1.2);
  rimLight.position.set(-4, 2, 5);
  scene.add(ambientLight, keyLight, rimLight);

  const group = new THREE.Group();
  const plum = new THREE.MeshStandardMaterial({
    color: 0x981d87,
    roughness: 0.26,
    metalness: 0.55,
    emissive: 0x280025,
    emissiveIntensity: 0.2,
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: 0xffc62d,
    roughness: 0.34,
    metalness: 0.28,
    emissive: 0x442800,
    emissiveIntensity: 0.18,
  });
  const teal = new THREE.MeshStandardMaterial({
    color: 0x22b8c8,
    roughness: 0.22,
    metalness: 0.46,
    emissive: 0x00373d,
    emissiveIntensity: 0.16,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.16, 28, 120), yellow);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), plum);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.86, 48, 48), teal);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.54, 0.12, 110, 14), yellow);

  ring.rotation.x = Math.PI / 2;
  box.position.set(-1.25, -0.08, 0.08);
  box.rotation.set(0.4, 0.24, -0.18);
  sphere.position.set(1.2, 0.12, 0);
  knot.position.set(0, 1.12, 0.12);

  group.add(ring, box, sphere, knot);
  scene.add(group);

  camera.position.set(0, 0.25, 6.5);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4.6;
  controls.maxDistance = 9;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.15;

  function resizeScene() {
    if (!sceneContainer.clientWidth || !sceneContainer.clientHeight) {
      return;
    }
    camera.aspect = sceneContainer.clientWidth / sceneContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
  }

  window.addEventListener('resize', resizeScene);

  function animate() {
    requestAnimationFrame(animate);
    group.rotation.y += 0.006;
    group.rotation.x += 0.0015;
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

window.addEventListener('load', buildScene);

const uploadForm = document.getElementById('uploadForm');
const uploadMessage = document.getElementById('uploadMessage');

if (uploadForm && uploadMessage) {
  const uploadButton = uploadForm.querySelector('button[type="submit"]');

  uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    uploadButton.disabled = true;
    uploadButton.textContent = 'Uploading...';
    uploadMessage.textContent = 'Uploading your portfolio...';
    uploadMessage.style.color = '#981d87';

    try {
      const response = await fetch('/upload', {
        method: 'POST',
        body: new FormData(uploadForm),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Upload failed. Try again.');
      }

      uploadMessage.textContent = 'Portfolio uploaded successfully.';
      uploadMessage.style.color = '#147b48';
      uploadButton.textContent = 'Uploaded';
      uploadForm.reset();
    } catch (error) {
      uploadMessage.textContent = error.message || 'Upload failed. Please try again later.';
      uploadMessage.style.color = '#b21e35';
      uploadButton.textContent = 'Upload PDF';
    } finally {
      uploadButton.disabled = false;
    }
  });
}
