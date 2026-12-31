import * as THREE from "three";

const DEG2RAD = Math.PI / 180;

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lon + 180) * DEG2RAD;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function mountGlobe(
  container: HTMLDivElement,
  light: { current: boolean },
  flightTriggerRef: { current: { active: boolean; progress: number } },
  onArrival: () => void,
) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    container.style.background = "center / contain no-repeat url(/images/earth-day.webp)";
    return undefined;
  }

  const initialLight = light.current;

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = initialLight ? 1.12 : 1.05;

  const canvas = renderer.domElement;
  canvas.className = "w-full h-full block cursor-grab active:cursor-grabbing";
  canvas.setAttribute("aria-label", "Interactive 3D Planet Earth targeting Pune, India");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 4.35);
  camera.lookAt(0, 0, 0);

  // Sunlit Earth Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, initialLight ? 1.15 : 0.72);
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, initialLight ? 0.55 : 0.42);
  const sunLight = new THREE.DirectionalLight(0xfffaf0, initialLight ? 1.7 : 1.9);
  sunLight.position.set(3.6, 2.2, 4.4);
  const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.55);
  rimLight.position.set(-4.0, -1.5, -2.5);
  scene.add(ambientLight, hemiLight, sunLight, rimLight);

  const globeGroup = new THREE.Group();
  globeGroup.position.y = 0;
  scene.add(globeGroup);

  const arcColor = initialLight ? 0xf59e0b : 0x38bdf8;
  const planeColor = 0xffffff;

  // 1. Load Real Planet Earth Textures
  // Upload each texture as it becomes available, before the first visible
  // frame. A late network response must not touch a disposed renderer.
  let disposed = false;
  const prepareTexture = (texture: THREE.Texture) => {
    if (!disposed) renderer.initTexture(texture);
  };
  const textureLoader = new THREE.TextureLoader();
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const earthDayTex = textureLoader.load("/images/earth-day.webp", prepareTexture);
  earthDayTex.colorSpace = THREE.SRGBColorSpace;
  earthDayTex.anisotropy = maxAnisotropy;

  const earthSpecTex = textureLoader.load("/images/earth-specular.webp", prepareTexture);
  earthSpecTex.anisotropy = maxAnisotropy;

  const earthCloudsTex = textureLoader.load("/images/earth-clouds.webp", prepareTexture);
  earthCloudsTex.colorSpace = THREE.SRGBColorSpace;
  earthCloudsTex.anisotropy = maxAnisotropy;

  // 2. Real Earth Surface Sphere
  const sphereGeo = new THREE.SphereGeometry(1, 64, 64);
  const sphereMat = new THREE.MeshPhongMaterial({
    map: earthDayTex,
    specularMap: earthSpecTex,
    specular: new THREE.Color(initialLight ? 0x3b82f6 : 0x60a5fa),
    shininess: 18,
  });
  const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
  globeGroup.add(coreSphere);

  // 3. Drifting Atmospheric Cloud Layer
  const cloudGeo = new THREE.SphereGeometry(1.012, 64, 64);
  const cloudMat = new THREE.MeshPhongMaterial({
    map: earthCloudsTex,
    transparent: true,
    opacity: initialLight ? 0.38 : 0.32,
    depthWrite: false,
  });
  const cloudSphere = new THREE.Mesh(cloudGeo, cloudMat);
  globeGroup.add(cloudSphere);

  // 4. Atmospheric Fresnel Rim Glow Halo
  const atmoOpacityUniform = { value: initialLight ? 0.52 : 0.72 };
  const atmoGeo = new THREE.SphereGeometry(1.06, 48, 48);
  const atmoMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      uOpacity: atmoOpacityUniform,
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(clamp(0.68 - dot(vNormal, vViewDir), 0.0, 1.0), 3.0);
        gl_FragColor = vec4(0.32, 0.65, 1.0, rim * uOpacity);
      }
    `,
  });
  const atmoSphere = new THREE.Mesh(atmoGeo, atmoMat);
  atmoSphere.position.y = 0;
  scene.add(atmoSphere);

  // 5. Pune Pin (18.52°N, 73.85°E) & London Origin (51.5°N, -0.1°E)
  const originVec = latLonToVec3(51.5, -0.1, 1.018);
  const puneVec = latLonToVec3(18.52, 73.85, 1.022);

  const pinGeo = new THREE.SphereGeometry(0.036, 16, 16);
  const pinMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const punePin = new THREE.Mesh(pinGeo, pinMat);
  punePin.position.copy(puneVec);
  globeGroup.add(punePin);

  const pinCoreGeo = new THREE.SphereGeometry(0.018, 12, 12);
  const pinCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const puneCore = new THREE.Mesh(pinCoreGeo, pinCoreMat);
  puneCore.position.copy(puneVec).multiplyScalar(1.006);
  globeGroup.add(puneCore);

  // Expanding Arrival Halo around Pune
  const haloGeo = new THREE.RingGeometry(0.052, 0.084, 32);
  const haloMat = new THREE.MeshBasicMaterial({
    color: arcColor,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const puneHalo = new THREE.Mesh(haloGeo, haloMat);
  puneHalo.position.copy(puneVec);
  puneHalo.lookAt(puneVec.clone().multiplyScalar(2));
  globeGroup.add(puneHalo);

  // 6. Quadratic Flight Arc & Origami 3D Paper Plane Mesh
  const midVec = originVec
    .clone()
    .add(puneVec)
    .multiplyScalar(0.5)
    .normalize()
    .multiplyScalar(1.48);
  const curve = new THREE.QuadraticBezierCurve3(originVec, midVec, puneVec);
  const curvePoints = curve.getPoints(90);
  const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
  arcGeo.setDrawRange(0, 0);
  const arcMat = new THREE.LineBasicMaterial({
    color: arcColor,
    transparent: true,
    opacity: 0.94,
  });
  const arcLine = new THREE.Line(arcGeo, arcMat);
  globeGroup.add(arcLine);

  // Tactile Folded Paper Plane Dart Mesh
  const planeShape = new THREE.Shape();
  planeShape.moveTo(0, 0.09);
  planeShape.lineTo(-0.065, -0.065);
  planeShape.lineTo(0, -0.032);
  planeShape.lineTo(0.065, -0.065);
  planeShape.closePath();

  const planeGeo = new THREE.ShapeGeometry(planeShape);
  const planeMat = new THREE.MeshBasicMaterial({
    color: planeColor,
    side: THREE.DoubleSide,
  });
  const planeMesh = new THREE.Mesh(planeGeo, planeMat);
  planeMesh.visible = false;
  globeGroup.add(planeMesh);

  // Aim Earth cleanly toward India & Pune front-center on mount
  globeGroup.rotation.y = -2.76;
  globeGroup.rotation.x = 0.24;

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0;
  let velY = 0;
  let inView = false;
  let rafId = 0;
  let arrivedTriggered = false;

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.0065;
    velX = dy * 0.0065;
    globeGroup.rotation.y += velY;
    globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX));
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerup", onPointerUp, { passive: true });

  const resize = () => {
    const w = Math.max(220, container.clientWidth);
    const h = Math.max(260, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const nightSpecular = new THREE.Color(0x60a5fa);
  const daySpecular = new THREE.Color(0x3b82f6);
  const nightAccent = new THREE.Color(0x38bdf8);
  const dayAccent = new THREE.Color(0xf59e0b);
  let daylight = Number(initialLight);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const updateLighting = (dt: number) => {
    const target = Number(light.current);
    if (daylight === target) return;
    const remaining = target - daylight;
    daylight = reduced.matches || Math.abs(remaining) < 0.001
      ? target : daylight + remaining * (1 - Math.exp(-dt * 9));
    renderer.toneMappingExposure = 1.05 + daylight * 0.07;
    ambientLight.intensity = 0.72 + daylight * 0.43;
    hemiLight.intensity = 0.42 + daylight * 0.13;
    sunLight.intensity = 1.9 - daylight * 0.2;
    sphereMat.specular.lerpColors(nightSpecular, daySpecular, daylight);
    cloudMat.opacity = 0.32 + daylight * 0.06;
    atmoOpacityUniform.value = 0.72 - daylight * 0.2;
    arcMat.color.lerpColors(nightAccent, dayAccent, daylight);
    haloMat.color.copy(arcMat.color);
  };

  // Some drivers defer pipeline creation until the first draw. Prepare one
  // still frame during idle time near the pinboard, never in a scroll tick.
  let idleFrame: number | undefined;
  let painted = false;
  const warm = () => {
    if (disposed || painted || inView || document.hidden) return;
    if (document.documentElement.classList.contains("lenis-scrolling")) {
      idleFrame = window.requestIdleCallback(warm);
      return;
    }
    renderer.render(scene, camera);
    painted = true;
  };
  void renderer.compileAsync(scene, camera).then(() => {
    if (!disposed && typeof window.requestIdleCallback === "function") {
      idleFrame = window.requestIdleCallback(warm);
    }
  }).catch(() => {
    // Browsers without parallel compilation still render on visibility.
  });

  let lastTime = performance.now();
  let pulseClock = 0;

  const tick = (now: number) => {
    rafId = 0;
    if (!inView || document.hidden) return;
    rafId = requestAnimationFrame(tick);

    const flying = flightTriggerRef.current.active && flightTriggerRef.current.progress < 1;
    const idle = !dragging && Math.abs(velX) + Math.abs(velY) < 0.0001 &&
      !flying && daylight === Number(light.current);
    // A slow idle rotation needs less than a pixel of movement per frame.
    // Dragging, inertia, flights and lighting changes follow the display.
    const idleRate = document.documentElement.classList.contains("lenis-scrolling") ? 15 : 30;
    if (idle && now - lastTime < 1000 / idleRate - 1) return;
    const dt = Math.max(0, Math.min(0.1, (now - lastTime) / 1000));
    lastTime = now;
    updateLighting(dt);
    if (!reduced.matches) pulseClock += dt;

    if (!dragging) {
      if (flightTriggerRef.current.active) {
        velX = velY = 0;
        // Smoothly frame India & Pune when plane launches
        globeGroup.rotation.y += (-2.78 - globeGroup.rotation.y) * Math.min(1, dt * 3.5);
        globeGroup.rotation.x += (0.25 - globeGroup.rotation.x) * Math.min(1, dt * 3.5);
      } else {
        // Integrate the same drag impulse at 60, 120 and 144 Hz.
        const friction = reduced.matches ? 0 : Math.pow(0.92, dt * 60);
        const travel = reduced.matches ? 0 : (1 - friction) * 0.92 / 0.08;
        globeGroup.rotation.y += velY * travel - (reduced.matches ? 0 : dt * 0.045);
        globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX * travel));
        velX *= friction;
        velY *= friction;
      }
    }

    if (!reduced.matches) cloudSphere.rotation.y += dt * 0.025;

    // Paper Plane Flight Along Arc
    if (flightTriggerRef.current.active) {
      flightTriggerRef.current.progress = Math.min(
        1,
        flightTriggerRef.current.progress + dt * 0.56
      );
      const p = flightTriggerRef.current.progress;
      const pointCount = Math.max(2, Math.floor(p * curvePoints.length));
      arcGeo.setDrawRange(0, pointCount);

      const pos = curve.getPointAt(p);
      const nextPos = curve.getPointAt(Math.min(1, p + 0.02));
      planeMesh.visible = p < 0.99;
      planeMesh.position.copy(pos);
      planeMesh.up.copy(pos).normalize();
      planeMesh.lookAt(nextPos);
      planeMesh.rotateX(Math.PI / 2);

      if (p >= 1) {
        planeMesh.visible = false;
        if (!arrivedTriggered) {
          arrivedTriggered = true;
          onArrival();
        }
        const haloWave = (Math.sin(pulseClock * 4.2) + 1) * 0.5;
        puneHalo.scale.setScalar(1 + haloWave * 1.4);
        haloMat.opacity = 0.78 * (1 - haloWave * 0.7);
      } else {
        arrivedTriggered = false;
        haloMat.opacity = 0;
      }
    } else {
      arcGeo.setDrawRange(0, 0);
      planeMesh.visible = false;
      const idlePulse = (Math.sin(pulseClock * 2.5) + 1) * 0.5;
      puneHalo.scale.setScalar(0.9 + idlePulse * 0.55);
      haloMat.opacity = 0.35 * (1 - idlePulse * 0.6);
    }

    renderer.render(scene, camera);
    painted = true;
  };
  const sync = () => {
    cancelAnimationFrame(rafId);
    if (inView && !document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  io.observe(container);
  document.addEventListener("visibilitychange", sync);

  return () => {
    disposed = true;
    if (idleFrame !== undefined) window.cancelIdleCallback(idleFrame);
    document.removeEventListener("visibilitychange", sync);
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerup", onPointerUp);
    [sphereGeo, cloudGeo, atmoGeo, pinGeo, pinCoreGeo, haloGeo, arcGeo, planeGeo].forEach((g) => g.dispose());
    [sphereMat, cloudMat, atmoMat, pinMat, pinCoreMat, haloMat, arcMat, planeMat].forEach((m) => m.dispose());
    [earthDayTex, earthSpecTex, earthCloudsTex].forEach((t) => t.dispose());
    renderer.dispose();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  };
}
