"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  Send,
  Mail,
  Copy,
  Check,
  RotateCcw,
  MapPin,
  AlertCircle,
  Plane,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { MagneticPill } from "@/components/ui/MagneticPill";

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

export function PaperPlaneGlobe() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverDelivered, setServerDelivered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stampTime, setStampTime] = useState("PUNE · IST");

  // Shared animation triggers between React composer and Three.js Globe
  const [flightStage, setFlightStage] = useState<"idle" | "flying" | "arrived">("idle");
  const flightTriggerRef = useRef<{ active: boolean; progress: number }>({
    active: false,
    progress: 0,
  });

  const globeMountRef = useRef<HTMLDivElement | null>(null);
  const nearContact = useInView(globeMountRef, { once: true, margin: "360px" });
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;
  const themeObjectsRef = useRef<{
    renderer: THREE.WebGLRenderer;
    ambientLight: THREE.AmbientLight;
    hemiLight: THREE.HemisphereLight;
    sunLight: THREE.DirectionalLight;
    sphereMat: THREE.MeshPhongMaterial;
    cloudMat: THREE.MeshPhongMaterial;
    atmoOpacityUniform: { value: number };
    arcMat: THREE.LineBasicMaterial;
    haloMat: THREE.MeshBasicMaterial;
  } | null>(null);
  const recipientEmail = "yashvardhanborude7@gmail.com";

  useEffect(() => {
    const updateStamp = () => {
      try {
        const t = new Date().toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        setStampTime(`PUNE · ${t} IST`);
      } catch {}
    };
    updateStamp();
    const timer = setInterval(updateStamp, 15000);
    return () => clearInterval(timer);
  }, []);

  // Interactive Draggable Three.js 3D Globe with Paper-Plane Arc Flight
  useEffect(() => {
    const container = globeMountRef.current;
    if (!container || !nearContact) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return undefined;
    }

    const initialLight = isLightRef.current;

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
    const textureLoader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const earthDayTex = textureLoader.load("/images/earth-day.webp");
    earthDayTex.colorSpace = THREE.SRGBColorSpace;
    earthDayTex.anisotropy = maxAnisotropy;

    const earthSpecTex = textureLoader.load("/images/earth-specular.webp");
    earthSpecTex.anisotropy = maxAnisotropy;

    const earthCloudsTex = textureLoader.load("/images/earth-clouds.webp");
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
    let inView = true;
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
      dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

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

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let lastTime = performance.now();
    let pulseClock = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      pulseClock += dt;

      if (!dragging) {
        if (flightTriggerRef.current.active) {
          // Smoothly frame India & Pune when plane launches
          globeGroup.rotation.y += (-2.78 - globeGroup.rotation.y) * Math.min(1, dt * 3.5);
          globeGroup.rotation.x += (0.25 - globeGroup.rotation.x) * Math.min(1, dt * 3.5);
        } else {
          velX *= 0.92;
          velY *= 0.92;
          globeGroup.rotation.y += velY - dt * 0.045;
          globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX));
        }
      }

      cloudSphere.rotation.y += dt * 0.025;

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
            setFlightStage("arrived");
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
    };
    rafId = requestAnimationFrame(tick);

    themeObjectsRef.current = {
      renderer,
      ambientLight,
      hemiLight,
      sunLight,
      sphereMat,
      cloudMat,
      atmoOpacityUniform,
      arcMat,
      haloMat,
    };

    return () => {
      themeObjectsRef.current = null;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      [sphereGeo, cloudGeo, atmoGeo, pinGeo, pinCoreGeo, haloGeo, arcGeo, planeGeo].forEach((g) => g.dispose());
      [sphereMat, cloudMat, atmoMat, pinMat, pinCoreMat, haloMat, arcMat, planeMat].forEach((m) => m.dispose());
      [earthDayTex, earthSpecTex, earthCloudsTex].forEach((t) => t.dispose());
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [nearContact]);

  // Update lighting and shader accents in-place on theme flip (zero WebGL teardown)
  useEffect(() => {
    const objs = themeObjectsRef.current;
    if (!objs) return;
    objs.renderer.toneMappingExposure = isLight ? 1.12 : 1.05;
    objs.ambientLight.intensity = isLight ? 1.15 : 0.72;
    objs.hemiLight.intensity = isLight ? 0.55 : 0.42;
    objs.sunLight.intensity = isLight ? 1.7 : 1.9;
    objs.sphereMat.specular.setHex(isLight ? 0x3b82f6 : 0x60a5fa);
    objs.cloudMat.opacity = isLight ? 0.38 : 0.32;
    objs.atmoOpacityUniform.value = isLight ? 0.52 : 0.72;
    const accentHex = isLight ? 0xf59e0b : 0x38bdf8;
    objs.arcMat.color.setHex(accentHex);
    objs.haloMat.color.setHex(accentHex);
  }, [isLight]);

  const handleCopyDirectEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(recipientEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  const generateEmailDraft = () => {
    const subject = `Inquiry: ${name || "Visitor"}`;
    const body = `Hello Yashvardhan,\n\nMy name is ${name || "A visitor"}.\n\nMessage:\n${
      message || "I would like to connect regarding an internship or project."
    }\n\nYou can reach me back at: ${email}\n`;
    return { subject, body };
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setErrorMessage("Please enter your name.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      setErrorMessage("Please enter a valid email address.");
      return false;
    }
    if (!message.trim()) {
      setErrorMessage("Please include a brief note or message.");
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || isSending) return;

    setIsSending(true);
    const { subject, body } = generateEmailDraft();
    const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    // Launch Paper Plane across 3D Globe
    flightTriggerRef.current = { active: true, progress: 0 };
    setFlightStage("flying");

    let deliveredDirect = false;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      if (res.ok) {
        const data = (await res.json()) as { delivered?: boolean };
        deliveredDirect = Boolean(data.delivered);
      }
    } catch {}

    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(body);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch {}

    if (!deliveredDirect) {
      window.location.href = mailtoUrl;
    }

    setServerDelivered(deliveredDirect);
    setSubmitted(true);
    setIsSending(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sprout-postcard-sent"));
    }
  };

  const handleCopyAgain = () => {
    const { body } = generateEmailDraft();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setServerDelivered(false);
    setName("");
    setEmail("");
    setMessage("");
    setErrorMessage(null);
    flightTriggerRef.current = { active: false, progress: 0 };
    setFlightStage("idle");
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center">
      {/* FREE-FLOATING, UNBOXED 3D PLANET EARTH */}
      <div className="relative z-10 w-full max-w-[400px] sm:max-w-[480px] lg:max-w-[560px] h-[340px] sm:h-[430px] lg:h-[510px] shrink-0 select-none">
        {/* Soft ambient grounding shadow directly beneath the floating planet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 w-[54%] h-7 rounded-full blur-2xl"
          style={{
            background: isLight
              ? "radial-gradient(ellipse at center, rgba(15, 23, 42, 0.22) 0%, transparent 72%)"
              : "radial-gradient(ellipse at center, rgba(56, 189, 248, 0.22) 0%, transparent 72%)",
          }}
        />

        {/* Transparent Three.js WebGL Stage */}
        <div
          ref={globeMountRef}
          data-cursor-label="DRAG EARTH"
          className="absolute inset-0 z-0"
        />

        {/* Floating Destination Pill */}
        <div className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 z-10">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md text-[var(--fg)] shadow-sm">
            <MapPin className="h-3 w-3 text-[var(--accent)]" />
            <span>Destination · Pune, IN</span>
          </span>
        </div>

        {/* Paper-Plane Flight Arrival Toast */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <AnimatePresence>
            {flightStage === "arrived" && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--accent)]/50 bg-[var(--bg)]/90 backdrop-blur-md text-[var(--fg)] font-mono text-[11px] font-semibold shadow-lg"
              >
                <Plane className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Paper plane landed in Pune ✓</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quiet Drag Cue */}
        <p className="pointer-events-none absolute bottom-1 inset-x-0 z-10 font-mono text-[10px] tracking-wider uppercase text-[var(--fg-muted)] text-center opacity-80">
          Drag Earth to rotate
        </p>
      </div>

      {/* OVERLAPPING TACTILE PHYSICAL AIR-MAIL LETTER */}
      <div className="relative z-20 w-full max-w-[470px] -mt-10 sm:-mt-12 lg:mt-0 lg:-ml-24 xl:-ml-28 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/92 backdrop-blur-xl shadow-[0_28px_70px_-18px_rgba(0,0,0,0.3)] lg:-rotate-[1deg] hover:rotate-0 transition-[transform,background-color,border-color] duration-500 overflow-hidden">
        {/* Subtle Air-Mail Postage Stripe along the top lip */}
        <div
          aria-hidden="true"
          className="h-[5px] w-full opacity-80"
          style={{
            backgroundImage: isLight
              ? "repeating-linear-gradient(135deg, #c26a4a 0px, #c26a4a 10px, transparent 10px, transparent 18px, #4f7a65 18px, #4f7a65 28px, transparent 28px, transparent 36px)"
              : "repeating-linear-gradient(135deg, #8b5cf6 0px, #8b5cf6 10px, transparent 10px, transparent 18px, #38bdf8 18px, #38bdf8 28px, transparent 28px, transparent 36px)",
          }}
        />

        <div className="p-5 sm:p-7 flex flex-col justify-between relative">
          {/* Folding Paper Plane Burst on Submit */}
          <AnimatePresence>
            {flightStage === "flying" && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 1, x: 0, y: 20, scale: 1, rotate: 0 }}
                animate={{ opacity: 0, x: -240, y: -60, scale: 0.55, rotate: -18 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none hidden lg:flex absolute top-1/2 left-6 z-30 items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--accent)] text-white font-mono text-[10px] shadow-xl"
              >
                <Send className="h-3 w-3" />
                <span>Folding note...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {submitted ? (
            <div className="my-auto space-y-5 relative py-3">
              <motion.div
                initial={{ scale: 2.1, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 0.9, rotate: -8 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="hidden sm:flex absolute -top-2 right-0 w-24 h-24 rounded-full border-2 border-dashed border-[var(--accent)] items-center justify-center text-center p-2 pointer-events-none select-none"
              >
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[var(--accent)] leading-tight">
                  FLIGHT
                  <br />
                  DISPATCHED
                </span>
              </motion.div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-muted)] border border-[var(--accent)]/30 font-mono text-xs text-[var(--accent)] font-medium">
                <Check className="h-3.5 w-3.5" />
                <span>
                  {serverDelivered ? "Postcard Delivered Directly" : "Postcard Prepared & Copied"}
                </span>
              </div>

              <h3 className="font-serif text-3xl text-[var(--fg)] tracking-tight">
                Thank you, {name || "friend"}.
              </h3>

              <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed max-w-md">
                {serverDelivered ? (
                  <>
                    Your note flew straight to{" "}
                    <strong className="text-[var(--fg)]">{recipientEmail}</strong>.
                  </>
                ) : (
                  <>
                    Your note is formatted for{" "}
                    <strong className="text-[var(--fg)]">{recipientEmail}</strong> and copied straight to your clipboard.
                  </>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href={`mailto:${recipientEmail}?subject=${encodeURIComponent(
                    generateEmailDraft().subject
                  )}&body=${encodeURIComponent(generateEmailDraft().body)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--fg)] text-[var(--bg)] font-mono text-xs font-semibold hover:opacity-90 transition-all"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Open Email App ↗</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAgain}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] font-mono text-xs text-[var(--fg)] hover:border-[var(--accent)] transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                      <span>Copy Draft</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg)] transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Write Another</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Letter Header + Perforated Air-Mail Stamp (Landing target for PaperFlight) */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold block">
                    04 · Air Mail
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl text-[var(--fg)] tracking-tight leading-tight">
                    Drop a{" "}
                    <em className="italic font-normal text-[var(--accent)]">quick note</em>.
                  </h2>
                </div>

                <div
                  data-air-mail
                  className="shrink-0 border border-dashed border-[var(--border)] bg-[var(--bg)]/85 px-2.5 py-1.5 text-right font-mono select-none rounded-sm"
                >
                  <span className="block text-[8px] uppercase tracking-widest text-[var(--fg-subtle)]">
                    AIR MAIL
                  </span>
                  <span className="block text-[10px] font-semibold tracking-wider text-[var(--fg)] tabular-nums">
                    {stampTime}
                  </span>
                </div>
              </div>

              {/* Live-Printed Postcard Preview Bubble */}
              {(name || message) && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-3.5 py-2.5 space-y-1 font-mono text-[11px] text-[var(--fg-muted)]">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-[var(--accent)]">
                    <span>LIVE POSTCARD PRINT</span>
                    <span>TO: PUNE, IN</span>
                  </div>
                  <p className="font-sans text-xs text-[var(--fg)] line-clamp-2 italic">
                    &ldquo;{message || "Typing message..."}&rdquo;
                  </p>
                  {name && (
                    <span className="block text-[10px] text-[var(--fg-subtle)]">
                      — {name}
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="globe-name" className="font-mono text-[10px] text-[var(--fg-subtle)] block">
                    Your name <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    id="globe-name"
                    type="text"
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-sans text-[var(--fg)] placeholder-[var(--fg-subtle)]/50 focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="globe-email" className="font-mono text-[10px] text-[var(--fg-subtle)] block">
                    Email address <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    id="globe-email"
                    type="email"
                    placeholder="jane@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-sans text-[var(--fg)] placeholder-[var(--fg-subtle)]/50 focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="globe-message" className="font-mono text-[10px] text-[var(--fg-subtle)] block">
                  Message <span className="text-[var(--accent)]">*</span>
                </label>
                <textarea
                  id="globe-message"
                  rows={3}
                  placeholder="Hiring for an internship, building something ambitious, or just saying hello..."
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-sans text-[var(--fg)] placeholder-[var(--fg-subtle)]/50 focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all resize-none"
                />
              </div>

              {errorMessage && (
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-mono text-[11px]"
                  role="alert"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <MagneticPill
                as="button"
                type="submit"
                variant="primary"
                cursorLabel="LAUNCH PLANE"
                className="w-full py-2.5 px-6 font-mono text-xs font-semibold tracking-wider"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSending ? "Folding & Launching..." : "Send postcard"}</span>
              </MagneticPill>

              {/* Direct Email Copy Footer inside Letter */}
              <div className="pt-2 border-t border-[var(--border)]/60">
                <button
                  type="button"
                  onClick={handleCopyDirectEmail}
                  data-cursor-label="COPY EMAIL"
                  className="group flex items-center justify-between w-full px-3 py-2 rounded-lg bg-[var(--bg)]/70 border border-[var(--border)]/70 text-left hover:border-[var(--accent)] transition-all cursor-pointer"
                  aria-label="Copy direct email address to clipboard"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                    <span className="font-mono text-[11px] text-[var(--fg)] truncate">
                      {recipientEmail}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--fg-muted)] group-hover:text-[var(--accent)] shrink-0 ml-2">
                    {copiedEmail ? "✓ Copied" : "Copy"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default PaperPlaneGlobe;
