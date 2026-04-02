/* ═══════════════════════════════════════
   AURA — AR Shopping App
   app.js — Frontend Logic + Three.js AR
═══════════════════════════════════════ */

const API_BASE = 'http://localhost:3001';
const USER_ID = 'demo_user_' + Math.random().toString(36).slice(2, 8);

// ═══════════════ STATE ═══════════════
const state = {
  products: [],
  filteredProducts: [],
  selectedProduct: null,
  placedObjects: [],
  cart: [],
  cameraActive: false,
  currentFilter: 'all',
};

// ═══════════════ THREE.JS SETUP ═══════════════
let scene, camera, renderer, raycaster, mouse;
let placementPlane, selectedMesh = null;
let isDragging = false, dragOffset = new THREE.Vector3();
let initialPinchDist = null, initialScale = 1;

function initThree() {
  const canvas = document.getElementById('threeCanvas');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 1.6, 3);

  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(3, 5, 3);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 0.1;
  dirLight.shadow.camera.far = 20;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xa78bfa, 0.2);
  fillLight.position.set(-3, 2, -3);
  scene.add(fillLight);

  // Invisible placement plane
  const planeGeo = new THREE.PlaneGeometry(20, 20);
  const planeMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  placementPlane = new THREE.Mesh(planeGeo, planeMat);
  placementPlane.rotation.x = -Math.PI / 2;
  placementPlane.position.y = 0;
  scene.add(placementPlane);

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  // Events
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);

  window.addEventListener('resize', onResize);
  animate();
}

function animate() {
  requestAnimationFrame(animate);
  // Gentle floating animation for placed objects
  const t = Date.now() * 0.001;
  state.placedObjects.forEach((obj, i) => {
    if (!isDragging || obj !== selectedMesh) {
      obj.position.y = obj.userData.baseY + Math.sin(t + i * 1.3) * 0.01;
    }
  });
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ═══════════════ 3D OBJECT CREATION ═══════════════
const FURNITURE_BUILDERS = {
  chair: buildChair,
  sofa: buildSofa,
  table: buildTable,
  lamp: buildLamp,
  default: buildBox,
};

function buildChair() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.8, metalness: 0.1 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.9 });

  // Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), cushionMat);
  seat.position.y = 0.45; seat.castShadow = true;
  g.add(seat);

  // Backrest
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.06), cushionMat);
  back.position.set(0, 0.73, -0.22); back.castShadow = true;
  g.add(back);

  // Legs
  [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]].forEach(([x,z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.45,8), mat);
    leg.position.set(x, 0.225, z); leg.castShadow = true;
    g.add(leg);
  });

  return g;
}

function buildSofa() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5c6bc0, roughness: 0.85, metalness: 0.0 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3949ab, roughness: 0.9 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 0.55), bodyMat);
  base.position.y = 0.175; base.castShadow = true; g.add(base);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.12), bodyMat);
  back.position.set(0, 0.6, -0.215); back.castShadow = true; g.add(back);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.55), trimMat);
  armL.position.set(-0.54, 0.4, 0); armL.castShadow = true; g.add(armL);

  const armR = armL.clone();
  armR.position.x = 0.54; g.add(armR);

  // Cushions
  const cushMat = new THREE.MeshStandardMaterial({ color: 0x7986cb, roughness: 0.8 });
  [-0.3, 0.3].forEach(x => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.48), cushMat);
    c.position.set(x, 0.42, 0.02); c.castShadow = true; g.add(c);
  });

  return g;
}

function buildTable() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xd4a76a, roughness: 0.6, metalness: 0.05 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0xa0785a, roughness: 0.7 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.5), mat);
  top.position.y = 0.725; top.castShadow = true; top.receiveShadow = true;
  g.add(top);

  [[-0.38,-0.2],[0.38,-0.2],[-0.38,0.2],[0.38,0.2]].forEach(([x,z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.7, 0.045), legMat);
    leg.position.set(x, 0.35, z); leg.castShadow = true;
    g.add(leg);
  });

  return g;
}

function buildLamp() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.3, metalness: 0.8 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e1, roughness: 0.5,
    transparent: true, opacity: 0.85,
    side: THREE.DoubleSide
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 16), poleMat);
  base.position.y = 0.025; g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), poleMat);
  pole.position.y = 0.8; g.add(pole);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 16, 1, true), shadeMat);
  shade.rotation.x = Math.PI; shade.position.y = 1.65; g.add(shade);

  // Point light inside
  const pointLight = new THREE.PointLight(0xfff8e1, 0.8, 3);
  pointLight.position.y = 1.5; g.add(pointLight);

  return g;
}

function buildBox(color = 0xa78bfa) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), mat);
  mesh.position.y = 0.25; mesh.castShadow = true;
  g.add(mesh);
  return g;
}

function placeProduct(product) {
  const type = product.category || 'default';
  const builder = FURNITURE_BUILDERS[type] || FURNITURE_BUILDERS.default;
  const obj = builder(product.color);

  const x = (Math.random() - 0.5) * 2;
  const z = (Math.random() - 0.5) * 2;
  obj.position.set(x, 0, z);
  obj.userData.baseY = 0;
  obj.userData.productId = product.id;
  obj.userData.product = product;

  scene.add(obj);
  state.placedObjects.push(obj);

  // Entrance animation
  obj.scale.set(0.01, 0.01, 0.01);
  const startTime = Date.now();
  const scaleUp = () => {
    const elapsed = (Date.now() - startTime) / 300;
    const t = Math.min(elapsed, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const s = 0.01 + ease * 0.99;
    obj.scale.set(s, s, s);
    if (t < 1) requestAnimationFrame(scaleUp);
  };
  scaleUp();

  showGestureHint();
}

// ═══════════════ POINTER / TOUCH EVENTS ═══════════════
function getIntersect(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const meshes = [];
  state.placedObjects.forEach(obj => obj.traverse(c => { if (c.isMesh) meshes.push(c); }));
  const hits = raycaster.intersectObjects(meshes, false);
  if (hits.length) return { type: 'object', obj: hits[0].object.parent || hits[0].object, point: hits[0].point };

  const planeHits = raycaster.intersectObject(placementPlane);
  if (planeHits.length) return { type: 'plane', point: planeHits[0].point };

  return null;
}

function onPointerDown(e) {
  if (e.touches) return;
  const hit = getIntersect(e.clientX, e.clientY);
  if (hit && hit.type === 'object') {
    selectedMesh = hit.obj;
    isDragging = true;
    dragOffset.copy(hit.obj.position).sub(hit.point);
  }
}

function onPointerMove(e) {
  if (!isDragging || !selectedMesh) return;
  const hit = getIntersect(e.clientX, e.clientY);
  if (hit && hit.type === 'plane') {
    selectedMesh.position.x = hit.point.x + dragOffset.x;
    selectedMesh.position.z = hit.point.z + dragOffset.z;
  }
}

function onPointerUp() {
  isDragging = false;
  if (selectedMesh) {
    selectedMesh.userData.baseY = selectedMesh.position.y;
    selectedMesh = null;
  }
}

// Touch: single touch = drag, two touch = pinch scale
function onTouchStart(e) {
  e.preventDefault();
  if (e.touches.length === 1) {
    const t = e.touches[0];
    const hit = getIntersect(t.clientX, t.clientY);
    if (hit && hit.type === 'object') {
      selectedMesh = hit.obj;
      isDragging = true;
      dragOffset.copy(hit.obj.position).sub(hit.point);
    }
  } else if (e.touches.length === 2 && selectedMesh) {
    initialPinchDist = getPinchDist(e.touches);
    initialScale = selectedMesh.scale.x;
  }
}

function onTouchMove(e) {
  e.preventDefault();
  if (e.touches.length === 1 && isDragging && selectedMesh) {
    const t = e.touches[0];
    const hit = getIntersect(t.clientX, t.clientY);
    if (hit && hit.type === 'plane') {
      selectedMesh.position.x = hit.point.x + dragOffset.x;
      selectedMesh.position.z = hit.point.z + dragOffset.z;
    }
  } else if (e.touches.length === 2 && selectedMesh && initialPinchDist) {
    const dist = getPinchDist(e.touches);
    const factor = dist / initialPinchDist;
    const newScale = Math.max(0.2, Math.min(3, initialScale * factor));
    selectedMesh.scale.set(newScale, newScale, newScale);
  }
}

function onTouchEnd() {
  isDragging = false;
  initialPinchDist = null;
  if (selectedMesh) { selectedMesh.userData.baseY = selectedMesh.position.y; selectedMesh = null; }
}

function getPinchDist(touches) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.sqrt(dx*dx + dy*dy);
}

// ═══════════════ CAMERA ═══════════════
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
    });
    const video = document.getElementById('cameraFeed');
    video.srcObject = stream;
    state.cameraActive = true;

    document.getElementById('cameraPrompt').style.display = 'none';
    document.getElementById('arCrosshair').classList.remove('hidden');
    document.getElementById('statusText').textContent = 'AR Active';
    updateNavDot('active');

    setTimeout(() => document.getElementById('arCrosshair').classList.add('hidden'), 3000);

  } catch (err) {
    console.warn('Camera error:', err);
    document.getElementById('cameraPrompt').querySelector('p').textContent =
      'Camera access denied. You can still view 3D furniture placement in demo mode.';
    document.getElementById('enableCameraBtn').textContent = 'Continue in Demo Mode';
    document.getElementById('enableCameraBtn').onclick = () => {
      document.getElementById('cameraPrompt').style.display = 'none';
      document.getElementById('statusText').textContent = 'Demo Mode';
    };
  }
}

function updateNavDot(state) {
  const dot = document.querySelector('.nav-dot');
  if (state === 'active') dot.style.background = '#34d399';
  else dot.style.background = '#a78bfa';
}

// ═══════════════ PRODUCTS ═══════════════
const FALLBACK_PRODUCTS = [
  { id: '1', name: 'Nordic Chair', price: 12499, category: 'chair', emoji: '🪑', badge: 'NEW' },
  { id: '2', name: 'Marble Coffee Table', price: 28999, category: 'table', emoji: '🪵', badge: null },
  { id: '3', name: 'Velvet Sofa', price: 54999, category: 'sofa', emoji: '🛋️', badge: 'HOT' },
  { id: '4', name: 'Arc Floor Lamp', price: 8499, category: 'lamp', emoji: '💡', badge: null },
  { id: '5', name: 'Rattan Lounger', price: 19999, category: 'chair', emoji: '🪑', badge: null },
  { id: '6', name: 'Glass Dining Table', price: 34999, category: 'table', emoji: '🪵', badge: 'SALE' },
  { id: '7', name: 'L-Shape Sofa', price: 74999, category: 'sofa', emoji: '🛋️', badge: null },
  { id: '8', name: 'Pendant Lamp', price: 5999, category: 'lamp', emoji: '💡', badge: null },
];

async function loadProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('Server error');
    state.products = await res.json();
  } catch {
    state.products = FALLBACK_PRODUCTS;
  }
  state.filteredProducts = [...state.products];
  renderProducts();
}

function filterProducts(filter) {
  state.currentFilter = filter;
  state.filteredProducts = filter === 'all'
    ? [...state.products]
    : state.products.filter(p => p.category === filter);
  renderProducts();
}

function renderProducts() {
  const scroll = document.getElementById('productScroll');

  // Remove shimmer skeletons
  ['sk1','sk2','sk3','sk4'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  // Clear non-skeleton cards
  scroll.querySelectorAll('.product-card:not(.shimmer)').forEach(el => el.remove());

  state.filteredProducts.forEach((product, i) => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.id = product.id;
    card.style.animationDelay = `${i * 0.06}s`;

    card.innerHTML = `
      <div class="card-img-wrap">
        <span class="card-emoji">${product.emoji || '📦'}</span>
        ${product.badge ? `<span class="card-badge">${product.badge}</span>` : ''}
      </div>
      <div class="card-info">
        <span class="card-name">${product.name}</span>
        <span class="card-price">₹${product.price.toLocaleString('en-IN')}</span>
      </div>
    `;

    card.addEventListener('click', () => selectProduct(product));
    scroll.appendChild(card);
  });
}

function selectProduct(product) {
  state.selectedProduct = product;

  // Update card states
  document.querySelectorAll('.product-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.id === product.id);
  });

  // Update detail strip
  document.getElementById('detailName').textContent = product.name;
  document.getElementById('detailPrice').textContent =
    `₹${product.price.toLocaleString('en-IN')} · ${product.category}`;
  document.getElementById('placeBtn').disabled = false;

  // Scroll card into view
  const card = document.querySelector(`.product-card[data-id="${product.id}"]`);
  card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

// ═══════════════ PLACE ═══════════════
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('placeBtn').addEventListener('click', () => {
    if (!state.selectedProduct) return;
    if (!state.cameraActive) startCamera();
    placeProduct(state.selectedProduct);

    // Add to cart
    addToCart(state.selectedProduct);

    // Haptic
    if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
  });
});

function showGestureHint() {
  const hint = document.getElementById('gestureHint');
  hint.classList.remove('hidden');
  setTimeout(() => {
    hint.style.opacity = '0';
    hint.style.transition = 'opacity 0.5s ease';
    setTimeout(() => {
      hint.classList.add('hidden');
      hint.style.opacity = '';
      hint.style.transition = '';
    }, 500);
  }, 3000);
}

// ═══════════════ CART ═══════════════
function addToCart(product) {
  state.cart.push({ ...product, cartId: Date.now() });
  updateCartBadge();
}

function removeFromCart(cartId) {
  state.cart = state.cart.filter(i => i.cartId !== cartId);
  updateCartBadge();
  renderCart();
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (state.cart.length > 0) {
    badge.classList.remove('hidden');
    badge.textContent = state.cart.length;
  } else {
    badge.classList.add('hidden');
  }
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  container.innerHTML = '';

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
        </svg>
        <p>No items placed yet</p>
      </div>
    `;
    totalEl.textContent = '₹0';
    return;
  }

  const total = state.cart.reduce((sum, i) => sum + i.price, 0);
  totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;

  state.cart.forEach((item, idx) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.style.animationDelay = `${idx * 0.05}s`;
    el.innerHTML = `
      <span class="cart-item-emoji">${item.emoji || '📦'}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
      </div>
      <button class="cart-item-remove" data-id="${item.cartId}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;
    el.querySelector('.cart-item-remove').addEventListener('click', () => removeFromCart(item.cartId));
    container.appendChild(el);
  });
}

// ═══════════════ SAVE LAYOUT ═══════════════
async function saveLayout() {
  const layout = state.placedObjects.map(obj => ({
    productId: obj.userData.productId,
    position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
    scale: obj.scale.x,
    rotation: obj.rotation.y,
  }));

  try {
    await fetch(`${API_BASE}/save-layout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: USER_ID, layout }),
      signal: AbortSignal.timeout(3000),
    });
  } catch { /* silent fail — show toast anyway */ }

  showSaveToast();
}

function showSaveToast() {
  const toast = document.getElementById('saveToast');
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-10px)';
    toast.style.transition = 'all 0.4s ease';
    setTimeout(() => {
      toast.classList.add('hidden');
      toast.style.opacity = '';
      toast.style.transform = '';
      toast.style.transition = '';
    }, 400);
  }, 2500);
}

// ═══════════════ RESET ═══════════════
function resetScene() {
  state.placedObjects.forEach(obj => scene.remove(obj));
  state.placedObjects = [];
  state.cart = [];
  updateCartBadge();
}

// ═══════════════ SCREENSHOT ═══════════════
function takeScreenshot() {
  renderer.render(scene, camera);
  const dataURL = renderer.domElement.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataURL;
  a.download = `aura-room-${Date.now()}.png`;
  a.click();
}

// ═══════════════ SPLASH → APP ═══════════════
function initApp() {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.classList.add('exit');
    setTimeout(() => {
      splash.style.display = 'none';
      document.getElementById('app').classList.remove('hidden');
      initThree();
      loadProducts();
    }, 800);
  }, 2200);
}

// ═══════════════ EVENT WIRING ═══════════════
document.getElementById('enableCameraBtn').addEventListener('click', startCamera);
document.getElementById('saveBtn').addEventListener('click', saveLayout);
document.getElementById('resetBtn').addEventListener('click', resetScene);
document.getElementById('screenshotBtn').addEventListener('click', takeScreenshot);
document.getElementById('cartBtn').addEventListener('click', () => {
  renderCart();
  document.getElementById('cartPanel').classList.remove('hidden');
  document.getElementById('cartOverlay').classList.remove('hidden');
});
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);

function closeCart() {
  const panel = document.getElementById('cartPanel');
  const overlay = document.getElementById('cartOverlay');
  panel.style.animation = 'none';
  panel.style.transform = 'translateX(100%)';
  panel.style.transition = 'transform 0.35s cubic-bezier(0.4,0,1,1)';
  setTimeout(() => {
    panel.classList.add('hidden');
    panel.style.transform = '';
    panel.style.transition = '';
  }, 350);
  overlay.style.opacity = '0';
  overlay.style.transition = 'opacity 0.3s ease';
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.style.opacity = '';
    overlay.style.transition = '';
  }, 300);
}

document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    filterProducts(chip.dataset.filter);
  });
});

// ═══════════════ BOOT ═══════════════
initApp();
