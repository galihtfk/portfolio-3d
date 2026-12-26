import * as THREE from 'three';
import gsap from 'gsap';
import { HOME_SECTIONS } from '../data/portfolio.js';
import { crystalPanelVertex, crystalPanelFragment } from './shaders/crystalPanel.glsl.js';
import { galleryPlaneVertex, galleryPlaneFragment } from './shaders/galleryPlane.glsl.js';

function createCrystalShardGeometry(seed) {
  // Sculpted asymmetric crystal polygon prism (faceted quartz/diamond shard)
  const sides = 5 + (seed % 3);
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const r = 0.24 + ((Math.sin(seed * 12.98 + i * 4.13) * 0.5 + 0.5) * 0.28);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * (0.75 + (seed % 4) * 0.14);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06 + (seed % 3) * 0.03,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

export class WebGLScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.mode = 'arc'; // 'arc' | 'horizontal'
    this.page = 'home'; // 'home' | 'projects' | 'skills' | 'about'
    this.activeIndex = 1; // Default center on PROJECTS (02 / 03)
    this.currentSlide = 1;
    this.targetSlide = 1;
    this.slideVelocity = 0;
    this.scrollVelocity = 0;

    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(99, 99);
    this.hoveredPanelIndex = -1;

    this.clock = new THREE.Clock();
    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.textureCallbacks = new Map();

    this.homePanels = [];
    this.burstShards = [];
    this.ambientShards = [];
    this.galleryPlanes = [];

    this.arcMixState = { value: 1 };
    this.homeVisibility = { value: 1 };
    this.ambientVisibility = { value: 0 };
    this.introState = { value: 0 };

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.initRenderer();
    this.initHomeShowcase();
    this.initCrystalShards();
    this.bindEvents();
    this.startLoop();
  }

  initRenderer() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0, 6.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0xffffff, 0);

    this.updateViewportMetrics();
  }

  updateViewportMetrics() {
    const vFov = (this.camera.fov * Math.PI) / 180;
    this.visibleHeight = 2 * Math.tan(vFov / 2) * this.camera.position.z;
    this.visibleWidth = this.visibleHeight * this.camera.aspect;
  }

  loadTexture(url, onLoad) {
    if (this.textureCache.has(url)) {
      const cached = this.textureCache.get(url);
      if (cached.image) {
        onLoad?.(cached);
      } else if (onLoad) {
        const list = this.textureCallbacks.get(url) || [];
        list.push(onLoad);
        this.textureCallbacks.set(url, list);
      }
      return cached;
    }
    if (onLoad) {
      this.textureCallbacks.set(url, [onLoad]);
    }
    const tex = this.textureLoader.load(url, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.generateMipmaps = false;
      const listeners = this.textureCallbacks.get(url) || [];
      this.textureCallbacks.delete(url);
      listeners.forEach((cb) => cb(loaded));
    });
    this.textureCache.set(url, tex);
    return tex;
  }

  preloadAssets(urls, onProgress) {
    return new Promise((resolve) => {
      const unique = [...new Set(urls)];
      if (unique.length === 0) {
        onProgress?.(1);
        resolve();
        return;
      }
      let loadedCount = 0;
      const done = () => {
        loadedCount += 1;
        onProgress?.(loadedCount / unique.length);
        if (loadedCount >= unique.length) resolve();
      };
      unique.forEach((url) => {
        this.loadTexture(url, done);
        // Safety fallback so a slow image never blocks preloader indefinitely
      });
      setTimeout(() => {
        if (loadedCount < unique.length) {
          onProgress?.(1);
          resolve();
        }
      }, 3200);
    });
  }

  initHomeShowcase() {
    this.homeGroup = new THREE.Group();
    this.scene.add(this.homeGroup);

    const panelW = 2.68;
    const panelH = 1.66;
    const geom = new THREE.PlaneGeometry(panelW, panelH, 48, 28);

    HOME_SECTIONS.forEach((sec, index) => {
      const group = new THREE.Group();
      const colors = sec.colors.map((hex) => new THREE.Color(hex));

      const baseUniforms = {
        uTexture: { value: null },
        uTexLoaded: { value: 0 },
        uTime: { value: 0 },
        uArcMix: { value: 1 },
        uArcRadius: { value: 5.4 },
        uPanelAngle: { value: index },
        uHover: { value: 0 },
        uFocus: { value: index === this.activeIndex ? 1 : 0 },
        uVelocity: { value: 0 },
        uIntro: { value: 0 },
        uOpacity: { value: 1 },
        uIsReflection: { value: 0 },
        uMouseUV: { value: new THREE.Vector2(0.5, 0.5) },
        uPlaneSize: { value: new THREE.Vector2(panelW, panelH) },
        uImageSize: { value: new THREE.Vector2(16, 9) },
        uContain: { value: sec.fit === 'contain' ? 1 : 0 },
        uColor0: { value: colors[0] },
        uColor1: { value: colors[1] },
        uColor2: { value: colors[2] },
        uColor3: { value: colors[3] },
      };

      const mainMat = new THREE.ShaderMaterial({
        vertexShader: crystalPanelVertex,
        fragmentShader: crystalPanelFragment,
        uniforms: baseUniforms,
        transparent: true,
        depthWrite: false,
      });

      const mainMesh = new THREE.Mesh(geom, mainMat);
      mainMesh.userData = { sectionIndex: index, sectionId: sec.id };
      group.add(mainMesh);

      // Glossy floor mirror reflection directly beneath each crystal panel
      const reflUniforms = THREE.UniformsUtils.clone(baseUniforms);
      reflUniforms.uIsReflection.value = 1;

      const reflMat = new THREE.ShaderMaterial({
        vertexShader: crystalPanelVertex,
        fragmentShader: crystalPanelFragment,
        uniforms: reflUniforms,
        transparent: true,
        depthWrite: false,
      });

      const reflMesh = new THREE.Mesh(geom, reflMat);
      reflMesh.position.y = -(panelH + 0.12);
      group.add(reflMesh);

      this.homeGroup.add(group);

      const panelObj = {
        index,
        section: sec,
        group,
        mainMesh,
        reflMesh,
        mainMat,
        reflMat,
        hoverVal: 0,
        focusVal: index === this.activeIndex ? 1 : 0,
      };
      this.homePanels.push(panelObj);

      this.loadTexture(sec.image, (tex) => {
        mainMat.uniforms.uTexture.value = tex;
        reflMat.uniforms.uTexture.value = tex;
        const imgW = tex.image?.naturalWidth || tex.image?.width || 16;
        const imgH = tex.image?.naturalHeight || tex.image?.height || 9;
        mainMat.uniforms.uImageSize.value.set(imgW, imgH);
        reflMat.uniforms.uImageSize.value.set(imgW, imgH);
        gsap.to([mainMat.uniforms.uTexLoaded, reflMat.uniforms.uTexLoaded], {
          value: 1,
          duration: 0.65,
          ease: 'power2.out',
        });
      });
    });

    this.updateHomeScale();
  }

  updateHomeScale() {
    if (!this.homeGroup) return;
    const isNarrow = this.width < 820;
    const scale = isNarrow
      ? Math.min(this.visibleWidth / 3.4, 0.85)
      : Math.min(this.visibleWidth / 6.9, 1.06);
    this.homeGroup.scale.setScalar(scale);
    this.homeGroup.position.y = isNarrow ? 0.18 : 0.16;
  }

  initCrystalShards() {
    const floaterAssets = [
      { url: '/images/floaters/earth-globe.png', nx: -0.37, ny: 0.30, h: 1.08, z: 0.25, rotZ: -0.06 },
      { url: '/images/floaters/hourglass.png', nx: 0.36, ny: 0.32, h: 1.00, z: 0.15, rotZ: 0.06 },
      { url: '/images/floaters/chess-knight.png', nx: -0.45, ny: -0.04, h: 0.96, z: 0.35, rotZ: 0.04 },
      { url: '/images/floaters/bitcoin.png', nx: 0.26, ny: 0.20, h: 0.62, z: 0.42, rotZ: -0.08 },
      { url: '/images/floaters/magnifier.png', nx: -0.26, ny: 0.21, h: 0.64, z: 0.18, rotZ: 0.10 },
      { url: '/images/floaters/wallst-sign.png', nx: 0.45, ny: -0.04, h: 1.08, z: -0.05, rotZ: -0.03 },
    ];

    const planeGeo = new THREE.PlaneGeometry(1, 1);

    // 1. Burst transition floaters (the 6 custom no-BG assets)
    this.burstGroup = new THREE.Group();
    this.scene.add(this.burstGroup);

    floaterAssets.forEach((asset, i) => {
      const mat = new THREE.MeshBasicMaterial({
        map: null,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.visible = false;
      this.burstGroup.add(mesh);

      const item = {
        mesh,
        mat,
        isTextureFloater: true,
        aspect: 1,
        baseHeight: asset.h * 0.88,
        baseScale: asset.h * 0.88,
        rotSpeed: new THREE.Vector3(
          Math.sin(i * 2.1) * 0.15,
          Math.cos(i * 1.9) * 0.35,
          Math.sin(i * 3.7) * 0.25
        ),
      };
      this.burstShards.push(item);

      this.loadTexture(asset.url, (tex) => {
        const w = tex.image?.naturalWidth || tex.image?.width || 1;
        const h = tex.image?.naturalHeight || tex.image?.height || 1;
        item.aspect = w / h;
        mat.map = tex;
        mat.needsUpdate = true;
      });
    });

    // 2. Ambient perimeter floaters for Projects & Skills detail views (no-BG custom assets)
    this.ambientGroup = new THREE.Group();
    this.scene.add(this.ambientGroup);

    floaterAssets.forEach((asset, i) => {
      const mat = new THREE.MeshBasicMaterial({
        map: null,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(planeGeo, mat);
      this.ambientGroup.add(mesh);

      const entry = {
        mesh,
        mat,
        anchor: asset,
        aspect: 1,
        phase: i * 1.25,
        loaded: false,
      };
      this.ambientShards.push(entry);

      this.loadTexture(asset.url, (tex) => {
        const w = tex.image?.naturalWidth || tex.image?.width || 1;
        const h = tex.image?.naturalHeight || tex.image?.height || 1;
        entry.aspect = w / h;
        mat.map = tex;
        mat.needsUpdate = true;
        entry.loaded = true;
        mesh.scale.set(asset.h * entry.aspect, asset.h, 1);
      });
    });
  }

  /**
   * Play intro entrance animation after preloader clears.
   */
  playIntro() {
    gsap.to(this.introState, {
      value: 1,
      duration: this.prefersReducedMotion ? 0.2 : 1.25,
      ease: 'power3.out',
    });
  }

  /**
   * Shatter 3D crystal shards across viewport during page transitions.
   */
  triggerShardBurst(direction = 'enter') {
    if (this.prefersReducedMotion) return;

    this.burstShards.forEach((item, i) => {
      const { mesh, mat, baseHeight, aspect } = item;
      gsap.killTweensOf(mesh.position);
      gsap.killTweensOf(mesh.rotation);
      gsap.killTweensOf(mesh.scale);
      gsap.killTweensOf(mat);

      if (!mat.map) return;

      mesh.visible = true;
      const angle = (i / this.burstShards.length) * Math.PI * 2 + 0.35;
      const radiusOut = 2.4 + (i % 3) * 0.55;
      const startX = Math.cos(angle) * (direction === 'enter' ? 0.65 : 2.2);
      const startY = Math.sin(angle) * (direction === 'enter' ? 0.4 : 1.5);
      const endX = Math.cos(angle) * radiusOut * (this.width / Math.max(this.height, 1) * 0.72);
      const endY = Math.sin(angle) * radiusOut * 0.72;

      mesh.position.set(startX, startY, (i % 3) * 0.2 - 0.1);
      mesh.rotation.set(0, 0, (i % 2 === 0 ? -1 : 1) * 0.12);
      mesh.scale.set(baseHeight * 0.45 * aspect, baseHeight * 0.45, 1);
      mat.opacity = 0;

      const delay = i * 0.025;

      gsap.to(mesh.position, {
        x: direction === 'enter' ? endX : startX * 0.15,
        y: direction === 'enter' ? endY : startY * 0.15,
        z: direction === 'enter' ? 1.15 + (i % 3) * 0.3 : -0.2,
        duration: 0.95,
        delay,
        ease: 'power3.out',
      });

      gsap.to(mesh.rotation, {
        y: item.rotSpeed.y * 0.8,
        z: mesh.rotation.z + item.rotSpeed.z * 0.8,
        duration: 1.0,
        delay,
        ease: 'power2.out',
      });

      gsap.to(mesh.scale, {
        x: baseHeight * aspect,
        y: baseHeight,
        z: 1,
        duration: 0.45,
        delay,
        ease: 'power2.out',
      });

      const tl = gsap.timeline({ delay });
      tl.to(mat, {
        opacity: 0.96,
        duration: 0.22,
        ease: 'power2.out',
      }).to(mat, {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        onComplete: () => {
          mesh.visible = false;
        },
      });
    });
  }

  setPage(nextPage) {
    this.page = nextPage;
    const isHome = nextPage === 'home';
    const showAmbient = nextPage === 'projects' || nextPage === 'skills';

    gsap.to(this.homeVisibility, {
      value: isHome ? 1 : 0,
      duration: 0.55,
      ease: 'power3.out',
    });

    gsap.to(this.ambientVisibility, {
      value: showAmbient ? 1 : 0,
      duration: 0.75,
      delay: showAmbient ? 0.15 : 0,
      ease: 'power2.out',
    });
  }

  setHomeMode(mode) {
    this.mode = mode;
    gsap.to(this.arcMixState, {
      value: mode === 'arc' ? 1 : 0,
      duration: 0.85,
      ease: 'power3.inOut',
    });
  }

  setTargetSlide(index) {
    const clamped = Math.max(0, Math.min(HOME_SECTIONS.length - 1, index));
    this.targetSlide = clamped;
    this.activeIndex = clamped;
    this.callbacks.onSlideChange?.(clamped);
  }

  stepSlide(delta) {
    const next = (this.activeIndex + delta + HOME_SECTIONS.length) % HOME_SECTIONS.length;
    this.setTargetSlide(next);
  }

  nudgeSlide(deltaFloat) {
    this.targetSlide = Math.max(-0.2, Math.min(HOME_SECTIONS.length - 0.8, this.targetSlide + deltaFloat));
    const nearest = Math.max(0, Math.min(HOME_SECTIONS.length - 1, Math.round(this.targetSlide)));
    if (nearest !== this.activeIndex) {
      this.activeIndex = nearest;
      this.callbacks.onSlideChange?.(nearest);
    }
  }

  snapSlide() {
    const nearest = Math.max(0, Math.min(HOME_SECTIONS.length - 1, Math.round(this.targetSlide)));
    this.setTargetSlide(nearest);
  }

  setScrollVelocity(vel) {
    this.scrollVelocity = vel;
  }

  /**
   * Sync DOM-based project cover frames with WebGL scroll-wave shader planes.
   */
  syncGalleryElements(elements) {
    this.clearGalleryPlanes();
    if (!elements || elements.length === 0) return;

    const geom = new THREE.PlaneGeometry(1, 1, 24, 16);

    elements.forEach((el) => {
      const imgUrl = el.dataset.glSrc;
      const colorsAttr = (el.dataset.glColors || '#f2f4f7,#d8e0e8,#a5b4c4,#667788').split(',');
      const colors = colorsAttr.map((c) => new THREE.Color(c.trim()));

      const mat = new THREE.ShaderMaterial({
        vertexShader: galleryPlaneVertex,
        fragmentShader: galleryPlaneFragment,
        uniforms: {
          uTexture: { value: null },
          uTexLoaded: { value: 0 },
          uOpacity: { value: 0 },
          uHover: { value: 0 },
          uVelocity: { value: 0 },
          uTime: { value: 0 },
          uMouseUV: { value: new THREE.Vector2(0.5, 0.5) },
          uPlaneSize: { value: new THREE.Vector2(16, 9) },
          uImageSize: { value: new THREE.Vector2(16, 9) },
          uColor0: { value: colors[0] },
          uColor1: { value: colors[1] },
          uColor2: { value: colors[2] },
          uColor3: { value: colors[3] },
        },
        transparent: true,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(geom, mat);
      this.scene.add(mesh);

      const entry = { el, mesh, mat, hoverTarget: 0 };
      this.galleryPlanes.push(entry);

      const onEnter = () => {
        entry.hoverTarget = 1;
      };
      const onLeave = () => {
        entry.hoverTarget = 0;
      };
      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          mat.uniforms.uMouseUV.value.set(
            (e.clientX - rect.left) / rect.width,
            1.0 - (e.clientY - rect.top) / rect.height
          );
        }
      };

      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('pointermove', onMove);
      entry.cleanup = () => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('pointermove', onMove);
      };

      this.loadTexture(imgUrl, (tex) => {
        mat.uniforms.uTexture.value = tex;
        const w = tex.image?.naturalWidth || tex.image?.width || 16;
        const h = tex.image?.naturalHeight || tex.image?.height || 9;
        mat.uniforms.uImageSize.value.set(w, h);
        el.classList.add('--gl-synced');
        gsap.to(mat.uniforms.uTexLoaded, { value: 1, duration: 0.5, ease: 'power2.out' });
        gsap.to(mat.uniforms.uOpacity, { value: 1, duration: 0.55, ease: 'power2.out' });
      });
    });
  }

  clearGalleryPlanes() {
    this.galleryPlanes.forEach((entry) => {
      entry.cleanup?.();
      entry.el?.classList.remove('--gl-synced');
      this.scene.remove(entry.mesh);
      entry.mat.dispose();
    });
    this.galleryPlanes = [];
  }

  bindEvents() {
    this._onResize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(this.width, this.height);
      this.updateViewportMetrics();
      this.updateHomeScale();
    };

    this._onPointerMove = (e) => {
      const nx = (e.clientX / this.width) * 2 - 1;
      const ny = -(e.clientY / this.height) * 2 + 1;
      this.mouse.targetX = nx;
      this.mouse.targetY = ny;
      this.pointerNDC.set(nx, ny);
    };

    this._onPointerClick = (e) => {
      if (this.page !== 'home') return;
      // Ignore clicks/taps on UI buttons/nav/popover
      if (e.target.closest('button, a, nav, aside, header')) return;
      // Skip duplicate synthetic click fired right after a handled pointerup tap
      if (this._lastTapTime && performance.now() - this._lastTapTime < 450) return;
      this.handleTapAt(e.clientX, e.clientY);
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('click', this._onPointerClick);
  }

  /**
   * Reliable tap/click raycaster used by both iOS Safari pointerup and desktop click.
   */
  handleTapAt(clientX, clientY) {
    if (this.page !== 'home') return;
    this._lastTapTime = performance.now();

    const nx = (clientX / this.width) * 2 - 1;
    const ny = -(clientY / this.height) * 2 + 1;
    this.pointerNDC.set(nx, ny);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const meshes = this.homePanels.map((p) => p.mainMesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    const hitIndex = hits.length > 0 ? hits[0].object.userData.sectionIndex : -1;
    if (hitIndex === -1) return;

    if (hitIndex === this.activeIndex) {
      const sec = HOME_SECTIONS[this.activeIndex];
      this.callbacks.onOpenSection?.(sec.id);
    } else {
      this.setTargetSlide(hitIndex);
    }
  }

  updateHomePanels(elapsed) {
    const prevSlide = this.currentSlide;
    this.currentSlide += (this.targetSlide - this.currentSlide) * 0.095;
    const vel = (this.currentSlide - prevSlide) * 18;
    this.slideVelocity += (vel - this.slideVelocity) * 0.18;

    const arcMix = this.arcMixState.value;
    const vis = this.homeVisibility.value;
    this.homeGroup.visible = vis > 0.004;

    if (!this.homeGroup.visible) {
      if (this.hoveredPanelIndex !== -1) {
        this.hoveredPanelIndex = -1;
        this.callbacks.onPanelHover?.(-1);
      }
      return;
    }

    // Subtle parallax on home group
    const parallaxX = this.mouse.x * 0.16;
    const parallaxY = this.mouse.y * 0.09;
    this.homeGroup.rotation.y = parallaxX * 0.45;
    this.homeGroup.rotation.x = -parallaxY * 0.32;

    // Raycast hover detection on main 3D panels
    if (this.page === 'home' && vis > 0.7) {
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const meshes = this.homePanels.map((p) => p.mainMesh);
      const hits = this.raycaster.intersectObjects(meshes, false);
      const nextHover = hits.length > 0 ? hits[0].object.userData.sectionIndex : -1;
      if (hits.length > 0 && hits[0].uv) {
        const hitPanel = this.homePanels[nextHover];
        hitPanel.mainMat.uniforms.uMouseUV.value.lerp(hits[0].uv, 0.22);
      }
      if (nextHover !== this.hoveredPanelIndex) {
        this.hoveredPanelIndex = nextHover;
        this.callbacks.onPanelHover?.(nextHover, nextHover === this.activeIndex);
      }
    }

    const arcRadius = 5.4;
    const angleStep = 0.56; // radians between panels in 3D cylinder
    const flatStep = 3.05;  // horizontal spacing in flat mode

    this.homePanels.forEach((panel, i) => {
      const offset = i - this.currentSlide;
      const dist = Math.abs(offset);

      // Curved arc transform
      const angle = offset * angleStep;
      const arcX = Math.sin(angle) * arcRadius;
      const arcZ = (Math.cos(angle) - 1.0) * arcRadius;
      const arcRotY = -angle;

      // Flat horizontal carousel transform
      const flatX = offset * flatStep;
      const flatZ = -dist * 0.25;
      const flatRotY = 0;

      panel.group.position.x = THREE.MathUtils.lerp(flatX, arcX, arcMix);
      panel.group.position.z = THREE.MathUtils.lerp(flatZ, arcZ, arcMix);
      panel.group.rotation.y = THREE.MathUtils.lerp(flatRotY, arcRotY, arcMix);

      // Focus & hover interpolation
      const targetFocus = Math.max(0, 1 - dist * 1.15);
      const targetHover = this.hoveredPanelIndex === i ? 1 : 0;
      panel.focusVal += (targetFocus - panel.focusVal) * 0.12;
      panel.hoverVal += (targetHover - panel.hoverVal) * 0.12;

      const scaleBoost = 1 + panel.focusVal * 0.045 + panel.hoverVal * 0.018;
      panel.group.scale.setScalar(scaleBoost);

      [panel.mainMat, panel.reflMat].forEach((m) => {
        m.uniforms.uTime.value = elapsed;
        m.uniforms.uArcMix.value = arcMix;
        m.uniforms.uVelocity.value = this.slideVelocity;
        m.uniforms.uFocus.value = panel.focusVal;
        m.uniforms.uHover.value = panel.hoverVal;
        m.uniforms.uIntro.value = this.introState.value;
        m.uniforms.uOpacity.value = vis;
      });
    });
  }

  updateAmbientShards(elapsed) {
    const vis = this.ambientVisibility.value;
    // Fade ambient perimeter floaters out softly as user scrolls deep into the page
    const scrollFade = Math.max(0, 1 - window.scrollY / (this.height * 0.85));
    const effective = vis * scrollFade;
    this.ambientGroup.visible = effective > 0.005;
    if (!this.ambientGroup.visible) return;

    const responsiveScale = this.width < 920 ? 0.68 : 1.0;

    this.ambientShards.forEach((s) => {
      if (!s.loaded) return;
      const x = s.anchor.nx * this.visibleWidth + this.mouse.x * 0.22 * (s.anchor.z + 0.6);
      const y =
        s.anchor.ny * this.visibleHeight +
        Math.sin(elapsed * 0.75 + s.phase) * 0.09 +
        this.mouse.y * 0.14;
      s.mesh.position.set(x, y, s.anchor.z);
      s.mesh.rotation.z = s.anchor.rotZ + Math.sin(elapsed * 0.55 + s.phase) * 0.045;
      s.mesh.rotation.y = this.mouse.x * 0.18;
      s.mesh.scale.set(
        s.anchor.h * s.aspect * responsiveScale,
        s.anchor.h * responsiveScale,
        1
      );
      s.mat.opacity = effective * 0.94;
    });
  }

  updateGalleryPlanes(elapsed) {
    if (this.galleryPlanes.length === 0) return;

    this.galleryPlanes.forEach((entry) => {
      const rect = entry.el.getBoundingClientRect();
      const inView = rect.bottom > -200 && rect.top < this.height + 200;
      entry.mesh.visible = inView;
      if (!inView) return;

      const worldW = (rect.width / this.width) * this.visibleWidth;
      const worldH = (rect.height / this.height) * this.visibleHeight;
      const worldX = ((rect.left + rect.width * 0.5) / this.width - 0.5) * this.visibleWidth;
      const worldY = (0.5 - (rect.top + rect.height * 0.5) / this.height) * this.visibleHeight;

      entry.mesh.scale.set(worldW, worldH, 1);
      entry.mesh.position.set(worldX, worldY, 0);

      entry.mat.uniforms.uPlaneSize.value.set(rect.width, rect.height);
      entry.mat.uniforms.uTime.value = elapsed;
      entry.mat.uniforms.uVelocity.value +=
        (Math.max(-2.5, Math.min(2.5, this.scrollVelocity * 0.025)) - entry.mat.uniforms.uVelocity.value) * 0.14;
      entry.mat.uniforms.uHover.value += (entry.hoverTarget - entry.mat.uniforms.uHover.value) * 0.12;
    });
  }

  startLoop() {
    const tick = () => {
      this._raf = requestAnimationFrame(tick);
      const elapsed = this.clock.getElapsedTime();

      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;

      this.updateHomePanels(elapsed);
      this.updateAmbientShards(elapsed);
      this.updateGalleryPlanes(elapsed);

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }
}
