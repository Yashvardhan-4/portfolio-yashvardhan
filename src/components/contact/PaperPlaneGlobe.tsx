"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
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
    if (!container) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const canvas = renderer.domElement;
    canvas.className = "w-full h-full block cursor-grab active:cursor-grabbing";
    canvas.setAttribute("aria-label", "Interactive 3D Globe targeting Pune, India");
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.04, 4.35);
    camera.lookAt(0, 0, 0);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Theme-tuned palette
    const sphereColor = isLight ? 0xe9e1d2 : 0x0d101b;
    const wireColor = isLight ? 0x1b4332 : 0xa855f7;
    const arcColor = isLight ? 0xc27803 : 0x38bdf8;
    const planeColor = isLight ? 0x17231c : 0xf8fafc;

    // 1. Core Translucent Sphere
    const sphereGeo = new THREE.SphereGeometry(1, 48, 48);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: sphereColor,
      transparent: true,
      opacity: isLight ? 0.94 : 0.9,
    });
    const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(coreSphere);

    // 2. Subtle Latitude & Meridian Studio Rings + Atmospheric Rim
    const ringGeo = new THREE.RingGeometry(1.006, 1.012, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: wireColor,
      transparent: true,
      opacity: isLight ? 0.28 : 0.34,
      side: THREE.DoubleSide,
    });
    const eqRing = new THREE.Mesh(ringGeo, ringMat);
    eqRing.rotation.x = Math.PI / 2;
    globeGroup.add(eqRing);

    const merRingGeo = new THREE.RingGeometry(1.006, 1.012, 96);
    const merRing = new THREE.Mesh(merRingGeo, ringMat);
    merRing.rotation.y = Math.PI / 2.2;
    globeGroup.add(merRing);

    const tropicRingGeo = new THREE.RingGeometry(0.86, 0.866, 96);
    const tropicRingNorth = new THREE.Mesh(tropicRingGeo, ringMat);
    tropicRingNorth.rotation.x = Math.PI / 2;
    tropicRingNorth.position.y = 0.5;
    globeGroup.add(tropicRingNorth);

    const rimGeo = new THREE.RingGeometry(1.03, 1.045, 96);
    const rimMat = new THREE.MeshBasicMaterial({
      color: wireColor,
      transparent: true,
      opacity: isLight ? 0.14 : 0.18,
      side: THREE.DoubleSide,
    });
    const rimHalo = new THREE.Mesh(rimGeo, rimMat);
    scene.add(rimHalo);

    // 3. Crisp Circular Dot-Sprite Texture for Fibonacci World Constellation
    const dotCanvas = document.createElement("canvas");
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext("2d");
    if (dCtx) {
      dCtx.fillStyle = "#ffffff";
      dCtx.beginPath();
      dCtx.arc(16, 16, 12, 0, Math.PI * 2);
      dCtx.fill();
    }
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const SAMPLES = 850;
    const positions = new Float32Array(SAMPLES * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < SAMPLES; i++) {
      const y = 1 - (i / (SAMPLES - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const rad = 1.014;
      positions[i * 3] = Math.cos(theta) * r * rad;
      positions[i * 3 + 1] = y * rad;
      positions[i * 3 + 2] = Math.sin(theta) * r * rad;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: wireColor,
      size: 0.04,
      map: dotTex,
      transparent: true,
      opacity: isLight ? 0.78 : 0.76,
      depthWrite: false,
    });
    const dotCloud = new THREE.Points(pointsGeo, pointsMat);
    globeGroup.add(dotCloud);

    // 4. Pune Pin (18.52°N, 73.85°E) & San Francisco / London Origin
    const originVec = latLonToVec3(48.8, -40.0, 1.02);
    const puneVec = latLonToVec3(18.52, 73.85, 1.025);

    const pinGeo = new THREE.SphereGeometry(0.038, 16, 16);
    const pinMat = new THREE.MeshBasicMaterial({ color: arcColor });
    const punePin = new THREE.Mesh(pinGeo, pinMat);
    punePin.position.copy(puneVec);
    globeGroup.add(punePin);

    // Expanding Arrival Halo around Pune
    const haloGeo = new THREE.RingGeometry(0.055, 0.085, 32);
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

    // 5. Quadratic Flight Arc & Origami 3D Paper Plane Mesh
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
      opacity: 0.92,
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

    // Aim globe cleanly toward Pune front-right on mount
    // theta for 73.85°E puts puneVec around (+0.96, +0.32, +0.27); yaw -1.15 frames arc cleanly
    globeGroup.rotation.y = -1.25;
    globeGroup.rotation.x = 0.22;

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
          // Smoothly frame Pune when plane launches
          globeGroup.rotation.y += (-1.52 - globeGroup.rotation.y) * Math.min(1, dt * 3.5);
          globeGroup.rotation.x += (0.28 - globeGroup.rotation.x) * Math.min(1, dt * 3.5);
        } else {
          velX *= 0.92;
          velY *= 0.92;
          globeGroup.rotation.y += velY + dt * 0.16;
          globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX));
        }
      }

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

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      [sphereGeo, ringGeo, merRingGeo, tropicRingGeo, rimGeo, pointsGeo, pinGeo, haloGeo, arcGeo, planeGeo].forEach((g) =>
        g.dispose()
      );
      [sphereMat, ringMat, rimMat, pointsMat, pinMat, haloMat, arcMat, planeMat].forEach((m) => m.dispose());
      dotTex.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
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
    <div className="relative w-full max-w-5xl mx-auto">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl transition-colors duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT PANE: INTERACTIVE 3D DRAGGABLE PAPER-PLANE GLOBE */}
          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[430px] overflow-hidden flex flex-col justify-between p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--surface)]/75">
            {/* Three.js Canvas Mount */}
            <div
              ref={globeMountRef}
              data-cursor-label="DRAG GLOBE"
              className="absolute inset-0 z-0"
            />

            {/* Top Stamp Bar */}
            <div className="pointer-events-none relative z-10 flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md text-[var(--fg)]">
                <MapPin className="h-3 w-3 text-[var(--accent)]" />
                <span>Destination · Pune, IN</span>
              </span>

              <div className="border border-dashed border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md px-2.5 py-1 text-right font-mono select-none">
                <span className="block text-[8px] uppercase tracking-widest text-[var(--fg-subtle)]">
                  AIR MAIL
                </span>
                <span className="block text-[10px] font-semibold tracking-wider text-[var(--fg)] tabular-nums">
                  {stampTime}
                </span>
              </div>
            </div>

            {/* Paper-Plane Flight Status Pill */}
            <div className="pointer-events-none relative z-10 my-auto flex justify-center">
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

            {/* Bottom Direct Email Copy Sticker */}
            <div className="relative z-10 space-y-2">
              <button
                type="button"
                onClick={handleCopyDirectEmail}
                data-cursor-label="COPY EMAIL"
                className="group flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl backdrop-blur-md bg-[var(--bg)]/90 border border-[var(--border)] text-left hover:border-[var(--accent)] transition-all shadow-sm cursor-pointer"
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
              <p className="font-mono text-[10px] text-[var(--fg-subtle)] text-center">
                Drag globe to rotate · Sends live route on dispatch
              </p>
            </div>
          </div>

          {/* RIGHT PANE: LIVE-PRINTED CHAT-STYLE POSTCARD COMPOSER */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between relative">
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
              <div className="my-auto space-y-5 relative">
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
                <div className="space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold block">
                    05 · Send a Postcard
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl text-[var(--fg)] tracking-tight leading-tight">
                    Drop a{" "}
                    <em className="italic font-normal text-[var(--accent)]">quick note</em>.
                  </h2>
                </div>

                {/* Live-Printed Postcard Preview Bubble (prints while typing) */}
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
                  <span>{isSending ? "Folding & Launching..." : "Send & Fly Paper Plane"}</span>
                </MagneticPill>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaperPlaneGlobe;
