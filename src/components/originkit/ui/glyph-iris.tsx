/* eslint-disable */
// Glyph Iris — Originkit

"use client"

import { useEffect, useRef, type CSSProperties } from "react"

/**
 * GlyphIris: a bearded iris drawn as a grid of glowing glyphs.
 *
 * A small 3D plant (stems, sword leaves, two flowers of standards, falls and
 * style arms) is rasterised at two samples per glyph cell. Each cell then picks
 * a glyph: silhouette and overlap edges become strokes along the edge, stems
 * and leaves become strokes along their grain, and petals step through a
 * brightness ramp ( · √ π △ = ꝏ ⊚ ). The cells are blurred at cell resolution
 * for the glow, so the only full-resolution work is one texture lookup per
 * pixel. A Canvas2D layer carries the readouts that follow the plant.
 *
 * It grows from a bare stem, buds, blooms, then the camera pushes in. Drag to
 * turn it, hover to light it, tap to make it close and bloom again.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1080
 * @framerIntrinsicHeight 1350
 */

// ---------------------------------------------------------------- types

interface FontValue {
    fontFamily?: string
    fontWeight?: number | string
    fontStyle?: string
    fontSize?: number | string
    letterSpacing?: number | string
    lineHeight?: number | string
    textAlign?: string
    variant?: string
}

export interface GlyphIrisProps {
    /** Ground behind the plant. Transparent lets the page show through the glow. */
    background?: string
    /** Face of every readout. */
    font?: FontValue
    /** Colour of the readouts. */
    textColor?: string
    /** The annotations that follow the plant: callouts, angles, growth marks. */
    readouts?: Partial<typeof DEFAULT_READOUTS>
    /** Number of flowers on the plant. */
    flowers?: number
    /** How big the plant draws in its frame. */
    scale?: number
    /** Height of one glyph cell in the 1080×1350 reference frame. */
    glyphSize?: number
    /** Petal, highlight, rim and stem colours. */
    colors?: Partial<typeof DEFAULT_COLORS>
    /** Glow, shimmer and drifting dust. */
    look?: Partial<typeof DEFAULT_LOOK>
    placement?: Partial<typeof DEFAULT_PLACEMENT>
    /** The grow → bud → bloom → push-in opening, played on its own clock. */
    entrance?: Partial<typeof DEFAULT_ENTRANCE>
    /** Drag to turn, hover light, tap to re-bloom. */
    pointer?: Partial<typeof DEFAULT_POINTER>
    /** Idle sway, turn and breathing. */
    motion?: Partial<typeof DEFAULT_MOTION>
    advanced?: Partial<typeof DEFAULT_ADVANCED>
    onUnavailable?: () => void
    style?: CSSProperties
}

// ---------------------------------------------------------------- defaults

const DEFAULT_FONT: FontValue = {
    fontFamily: "Share Tech Mono",
    fontWeight: 400,
    fontStyle: "normal",
    fontSize: 26,
    letterSpacing: "0.02em",
    lineHeight: "0.95em",
}
const DEFAULT_READOUTS = { show: true, tags: 1, every: 3.5 }
const DEFAULT_COLORS = {
    petal: "#3442cc",
    highlight: "#d3d9ff",
    rim: "#a252e6",
    stem: "#7cc7a2",
}
const DEFAULT_LOOK = { glow: 5, shimmer: 4, dust: 4 }
const DEFAULT_PLACEMENT = { x: 0, y: 0, angle: 0, tilt: 0 }
const DEFAULT_ENTRANCE = { animate: true, delay: 0.3, duration: 12.6, pushIn: true }
const DEFAULT_POINTER = { drag: true, light: 6, tap: true }
const DEFAULT_MOTION = { sway: 4, turn: 0, breathe: 3 }
const DEFAULT_ADVANCED = {
    fov: 26,
    elevation: 4,
    view: 0,
    glyphAspect: 0.742,
    edgeDepth: 0.45,
    exposure: 1,
    reach: 150,
    maxDpr: 2,
}

type Readouts = typeof DEFAULT_READOUTS
type Colors = typeof DEFAULT_COLORS
type Look = typeof DEFAULT_LOOK
type Placement = typeof DEFAULT_PLACEMENT
type Entrance = typeof DEFAULT_ENTRANCE
type Pointer = typeof DEFAULT_POINTER
type Motion = typeof DEFAULT_MOTION
type Advanced = typeof DEFAULT_ADVANCED

interface Settings {
    background: string
    font: FontValue
    textColor: string
    readouts: Readouts
    flowers: number
    scale: number
    glyphSize: number
    colors: Colors
    look: Look
    placement: Placement
    entrance: Entrance
    pointer: Pointer
    motion: Motion
    advanced: Advanced
}

// ---------------------------------------------------------------- constants

/** Reference frame: the 4:5 portrait the composition is laid out in. */
const REF_W = 1080
const REF_H = 1350
const REF_ASPECT = REF_W / REF_H
const FRAME_MS = 1000 / 60

/** The opening, in seconds of the default timeline; Duration rescales it. */
const ENTRY_REF = 12.6
/** Visible height (world units) at the target, wide and pushed-in. */
const VIEW_WIDE = 31.7
const VIEW_CLOSE = 14.6
/** Scene colours are stored ×SCENE_GAIN in 8-bit targets so highlights above 1 survive. */
const SCENE_GAIN = 0.6
/** Growth marks along the main stem, as a share of its height. */
const TICKS = [0.05, 0.12, 0.19, 0.26, 0.33, 0.39, 0.46, 0.53, 0.59, 0.66, 0.72, 0.78, 0.84, 0.9, 0.96]
const REBLOOM_TICKS = [0.72, 0.78, 0.84, 0.9, 0.96]
const REBLOOM_S = 3.4

const MAXV = 4600
const STRIDE = 12 // pos3 nrm3 tan3 (u, v, part)

// Glyph atlas: 0 blank, 1 ·, 2 -, 3 |, 4 /, 5 —, 6 \, 7 ‖, 8 ⫽, 9 =, 10 ⑊,
// 11 √, 12 π, 13 △, 14 ×, 15 ꝏ, 16 ▯, 17 ⊚, 18 ●, 19 ◎. Line glyphs come in
// four orientations, single (5 4 3 6) and double (9 8 7 10).
const GLYPHS = 20

// ---------------------------------------------------------------- shaders

const SCENE_VS = `#version 300 es
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec3 aT;
layout(location=3) in vec3 aX;
uniform mat4 uVP;
uniform mat4 uM;
uniform vec2 uFbo;
out vec3 vN;
out vec3 vW;
out vec3 vX;
out vec2 vG;
out float vD;
void main() {
    vec4 w = uM * vec4(aP, 1.0);
    vec4 c = uVP * w;
    vec4 c2 = uVP * (uM * vec4(aP + aT * 0.05, 1.0));
    vec2 d = (c2.xy / c2.w - c.xy / c.w) * uFbo;
    float a = atan(d.y, d.x + 1e-9);
    vG = vec2(cos(2.0 * a), sin(2.0 * a));
    vN = mat3(uM) * aN;
    vW = w.xyz;
    vX = aX;
    vD = c.w;
    gl_Position = c;
}`

const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vN;
in vec3 vW;
in vec3 vX;
in vec2 vG;
in float vD;
uniform vec3 uEye;
uniform vec3 uKey;
uniform vec3 uPetal;
uniform vec3 uHigh;
uniform vec3 uRim;
uniform vec3 uStem;
uniform vec2 uPtr;
uniform vec2 uFboPx;
uniform float uPtrAmt;
uniform float uPtrR;
uniform float uDepth0;
uniform float uGain;
uniform float uExpo;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
    vec3 V = normalize(uEye - vW);
    vec3 N = normalize(vN);
    if (dot(N, V) < 0.0) N = -N;
    float part = vX.z;
    float u = vX.x;
    float v = vX.y;
    vec3 alb;
    if (part < 0.5) {
        // standards: lighter, with fine veins running up the blade
        float vein = 0.5 + 0.5 * sin(v * 22.0 + vnoise(vec2(u * 5.0, v * 2.0)) * 5.0);
        alb = mix(uPetal, uHigh, 0.06 + 0.24 * u) * (0.7 + 0.5 * vein) * (0.45 + 0.6 * vnoise(vec2(u * 11.0, v * 6.0)) + 0.5 * vnoise(vec2(u * 31.0, v * 17.0)));
    } else if (part < 1.5) {
        // falls: deep blade, a pale veined blaze at the throat, mottled further out
        float sig = (1.0 - smoothstep(0.06, 0.42, u)) * (1.0 - smoothstep(0.15, 0.7, abs(v)));
        float vein = 0.5 + 0.5 * sin(v * 34.0 + vnoise(vec2(u * 6.0, v * 3.0)) * 4.0);
        float mot = vnoise(vec2(u * 9.0, v * 5.0)) * 0.6 + vnoise(vec2(u * 23.0, v * 13.0)) * 0.4;
        alb = uPetal * (0.45 + 1.0 * mot);
        alb = mix(alb, uHigh * (0.4 + 0.8 * vein), sig * 0.9);
    } else if (part < 2.5) {
        alb = mix(uHigh, vec3(0.55, 0.92, 1.0), 0.4);
    } else if (part < 3.5) {
        alb = uStem;
    } else {
        // sword leaves: the fold splits each blade into a lit and a shaded half
        alb = uStem * (0.38 + 0.3 * step(0.0, v)) * (0.7 + 0.6 * vnoise(vec2(u * 14.0, v * 2.0)));
    }
    if (part < 2.5) alb = mix(alb, uRim, smoothstep(0.78, 1.0, abs(v)) * 0.45 * smoothstep(0.15, 0.6, u));
    float wrap = 0.5 + 0.5 * dot(N, uKey);
    float ndl = max(dot(N, uKey), 0.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    vec3 H = normalize(uKey + V);
    float spec = pow(max(dot(N, H), 0.0), 18.0);
    vec3 cool = mix(uHigh, vec3(0.62, 0.95, 1.0), 0.45);
    // Petals darken toward the heart of the flower, where they shade each other.
    float ao = part < 2.5 ? mix(0.4, 1.0, smoothstep(0.0, 0.45, u)) : 1.0;
    vec3 c = alb * ao * (0.04 + 1.05 * pow(wrap, 3.0) + 0.35 * ndl) + uHigh * spec * 0.7 * ao + cool * fres * 0.3;
    // pointer light: a soft lamp under the cursor with an iridescent cast
    vec2 pd = (gl_FragCoord.xy - uPtr) * uFboPx / uPtrR;
    float pl = uPtrAmt * exp(-dot(pd, pd));
    vec3 iri = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + dot(N, V) * 1.3 + u * 0.6));
    c += pl * (mix(uHigh, iri, 0.55) * 0.85 + c * 0.6);
    c *= uExpo;
    o0 = vec4(min(c * uGain, vec3(1.0)), 1.0);
    o1 = vec4(vG * 0.5 + 0.5, clamp((vD - uDepth0) / 16.0 + 0.5, 0.0, 1.0), part / 5.0);
}`

const QUAD_VS = `#version 300 es
void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

// One fragment per glyph cell: which glyph, and in what colour.
const CELL_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uS0;
uniform sampler2D uS1;
uniform sampler2D uHalo;
uniform ivec2 uGrid;
uniform float uTime;
uniform float uShim;
uniform float uDust;
uniform float uEdgeD;
uniform float uCellAsp;
uniform float uGain;
uniform vec2 uPtrC;
uniform float uPtrAmt;
uniform float uPtrR;
out vec4 o;
const float PI = 3.14159265;
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
int lineG(float a, bool dbl) {
    a = mod(a, PI);
    int k = int(floor(a / (PI * 0.25) + 0.5)) % 4;
    if (dbl) return k == 0 ? 9 : k == 1 ? 8 : k == 2 ? 7 : 10;
    return k == 0 ? 5 : k == 1 ? 4 : k == 2 ? 3 : 6;
}
void main() {
    ivec2 c = ivec2(gl_FragCoord.xy);
    ivec2 b = c * 2;
    ivec2 hi = uGrid * 2 - 1;
    float cv[16];
    for (int j = 0; j < 4; j++)
        for (int i = 0; i < 4; i++)
            cv[j * 4 + i] = texelFetch(uS0, clamp(b + ivec2(i - 1, j - 1), ivec2(0), hi), 0).a;
    float gx = 0.0, gy = 0.0;
    for (int k = 0; k < 4; k++) {
        float w = (k == 1 || k == 2) ? 2.0 : 1.0;
        gx += w * (cv[k * 4 + 2] + cv[k * 4 + 3] - cv[k * 4] - cv[k * 4 + 1]);
        gy += w * (cv[8 + k] + cv[12 + k] - cv[k] - cv[4 + k]);
    }
    float inner = (cv[5] + cv[6] + cv[9] + cv[10]) * 0.25;
    vec3 col = vec3(0.0);
    vec2 gr = vec2(0.0);
    float dmin = 1.0, dmax = 0.0, mat = 0.0, ws = 0.0;
    vec4 dd = vec4(0.0);
    for (int k = 0; k < 4; k++) {
        ivec2 p = b + ivec2(k & 1, k >> 1);
        vec4 a = texelFetch(uS0, p, 0);
        vec4 s = texelFetch(uS1, p, 0);
        dd[k] = s.z;
        if (a.a > 0.5) {
            col += a.rgb;
            gr += s.xy * 2.0 - 1.0;
            dmin = min(dmin, s.z);
            dmax = max(dmax, s.z);
            mat = max(mat, s.w);
            ws += 1.0;
        }
    }
    vec2 pc = (vec2(c) + 0.5 - uPtrC) * vec2(uCellAsp, 1.0) / uPtrR;
    float hv = uPtrAmt * exp(-dot(pc, pc));
    vec2 cf = vec2(c);
    float rate = uShim + hv * 14.0;
    float seed = h12(cf * 1.7 + 3.1);
    float tick = floor(uTime * rate + seed * 13.0);
    float hs = h12(cf + tick * vec2(17.31, 9.13));
    float h2 = h12(cf * 1.31 + tick * vec2(5.17, 13.7) + 41.0);
    int g = 0;
    vec3 tint = vec3(0.0);
    if (ws < 0.5 || inner < 0.12) {
        // Dust: sparse glyphs in the glow around the plant, drifting upward.
        vec3 halo = texelFetch(uHalo, c, 0).rgb;
        float hl = max(halo.r, max(halo.g, halo.b));
        if (uDust > 0.0 && hl > 0.012) {
            float col0 = h12(vec2(cf.x, 7.0));
            vec2 q = vec2(cf.x, cf.y - floor(uTime * (1.2 + col0 * 1.4) + col0 * 9.0));
            float pr = uDust * 0.011 * smoothstep(0.012, 0.18, hl);
            float hq = h12(q * 1.13 + 0.5);
            if (hq < pr) {
                g = hq < pr * 0.12 ? 17 : (hq < pr * 0.25 ? 12 : 1);
                tint = halo / max(hl, 1e-4) * (0.55 + 0.4 * h12(q + 9.0));
            }
        }
        o = vec4(tint, float(g) / 255.0);
        return;
    }
    col /= ws * uGain;
    gr /= ws;
    float ga = 0.5 * atan(gr.y, gr.x + 1e-9);
    float mx = max(col.r, max(col.g, col.b));
    float L = 0.6 * mx + 0.4 * dot(col, vec3(0.3, 0.5, 0.2));
    vec3 hue = col / max(mx, 1e-3);
    float gl = length(vec2(gx, gy)) / 12.0;
    bool sil = inner < 0.9 && gl > 0.22;
    bool dedge = (dmax - dmin) * 16.0 > uEdgeD;
    float br;
    if (sil) {
        g = lineG(atan(gy, gx) + PI * 0.5, inner > 0.55);
        br = L * 0.95 + 0.1;
    } else if (dedge) {
        float ex = (dd[1] + dd[3]) - (dd[0] + dd[2]);
        float ey = (dd[2] + dd[3]) - (dd[0] + dd[1]);
        g = lineG(atan(ey, ex) + PI * 0.5, false);
        br = L * 1.1 + 0.12;
    } else if (mat > 0.55) {
        float r = L * 1.3 + (hs - 0.5) * 0.3;
        if (r < 0.12) g = h2 < 0.4 ? 1 : 0;
        else if (h2 < 0.05) g = h2 < 0.025 ? 12 : 13;
        else g = lineG(ga, r > 0.38);
        br = L;
    } else {
        float r = L * 1.3 + (hs - 0.5) * 0.45 + hv * 0.25;
        if (r < 0.1) g = h2 < 0.35 ? 1 : 0;
        else if (r < 0.22) g = h2 < 0.4 ? 1 : (h2 < 0.7 ? 2 : lineG(ga, false));
        else if (r < 0.36) { int k = int(h2 * 5.0); g = k == 0 ? 11 : k == 1 ? 12 : k == 2 ? 13 : k == 3 ? 14 : lineG(ga, false); }
        else if (r < 0.5) { int k = int(h2 * 4.0); g = k == 0 ? 9 : k == 1 ? lineG(ga, true) : k == 2 ? 11 : 12; }
        else if (r < 0.66) { int k = int(h2 * 4.0); g = k < 2 ? 15 : k == 2 ? 9 : 16; }
        else if (r < 0.8) g = h2 < 0.55 ? 17 : (h2 < 0.85 ? 15 : 19);
        else g = h2 < 0.7 ? 17 : (h2 < 0.85 ? 18 : 19);
        br = L;
    }
    float hj = h12(cf * 0.73 + tick * 0.37 + 5.0);
    // Neighbouring glyphs differ in brightness, so a lit petal sparkles rather than glows flat.
    br *= 0.5 + 0.95 * h12(cf * 2.11 + tick * 0.53 + 17.0);
    vec3 jit = hj < 0.2 ? vec3(0.75, 1.12, 1.15) : (hj > 0.85 ? vec3(1.12, 0.85, 1.05) : vec3(1.0));
    tint = mix(hue * jit, vec3(1.0), smoothstep(0.85, 1.6, br) * 0.3) * (0.14 + 0.6 * br) * (1.0 + hv * 0.5);
    o = vec4(tint, float(g) / 255.0);
}`

const BLUR_FS = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uOut;
uniform vec2 uStep;
out vec4 o;
void main() {
    vec2 uv = gl_FragCoord.xy / uOut;
    vec3 s = texture(uSrc, uv).rgb * 0.2042;
    s += (texture(uSrc, uv + uStep).rgb + texture(uSrc, uv - uStep).rgb) * 0.1802;
    s += (texture(uSrc, uv + uStep * 2.0).rgb + texture(uSrc, uv - uStep * 2.0).rgb) * 0.1238;
    s += (texture(uSrc, uv + uStep * 3.0).rgb + texture(uSrc, uv - uStep * 3.0).rgb) * 0.0663;
    s += (texture(uSrc, uv + uStep * 4.0).rgb + texture(uSrc, uv - uStep * 4.0).rgb) * 0.0276;
    o = vec4(s, 1.0);
}`

const FINAL_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uCells;
uniform sampler2D uAtlas;
uniform sampler2D uG1;
uniform sampler2D uG2;
uniform ivec2 uGrid;
uniform ivec2 uCell;
uniform vec2 uRes;
uniform vec2 uGridPx;
uniform float uGlowA;
uniform float uGlowB;
uniform int uSplit;
out vec4 o;
void main() {
    vec2 dp = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    ivec2 ct = ivec2(dp) / uCell;
    ivec2 cc = ivec2(ct.x, uGrid.y - 1 - ct.y);
    vec4 B = texelFetch(uCells, cc, 0);
    int gi = int(B.a * 255.0 + 0.5);
    ivec2 lp = ivec2(dp) - ct * uCell;
    vec3 ink = vec3(0.0);
    if (gi > 0) {
        int x0 = gi * uCell.x;
        // A one-pixel colour split across each glyph, as through a cheap lens.
        ink.r = texelFetch(uAtlas, ivec2(x0 + clamp(lp.x - uSplit, 0, uCell.x - 1), lp.y), 0).r;
        ink.g = texelFetch(uAtlas, ivec2(x0 + lp.x, lp.y), 0).r;
        ink.b = texelFetch(uAtlas, ivec2(x0 + clamp(lp.x + uSplit, 0, uCell.x - 1), lp.y), 0).r;
    }
    vec2 tuv = vec2(dp.x, uGridPx.y - dp.y) / uGridPx;
    vec3 glow = texture(uG1, tuv).rgb * uGlowA + texture(uG2, tuv).rgb * uGlowB;
    float gy = dot(glow, vec3(0.3, 0.5, 0.2));
    glow = max(mix(vec3(gy), glow, 1.5), 0.0);
    // Stroke centres run hot toward white; the halo keeps the cell's colour.
    float lum = max(B.r, max(B.g, B.b));
    float core = ink.g * ink.g * ink.g;
    vec3 col = B.rgb * ink * 1.15 + vec3(lum) * core * 0.45 + glow;
    col = 1.0 - exp(-col * 1.15);
    float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    o = vec4(col, a);
}`

// ---------------------------------------------------------------- helpers

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const sstep = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
}
const easeOut = (t: number) => 1 - (1 - t) * (1 - t)
const DEG = Math.PI / 180
const num = (v: unknown, d: number) => (typeof v === "number" && isFinite(v) ? v : d)

const rgbCache = new Map<string, [number, number, number]>()
let probe: CanvasRenderingContext2D | null = null
function rgbOf(c: string): [number, number, number] {
    const hit = rgbCache.get(c)
    if (hit) return hit
    let src = String(c || "").trim()
    if (src.startsWith("var(") && src.includes(",")) src = src.slice(src.indexOf(",") + 1, src.lastIndexOf(")")).trim()
    let out: [number, number, number] = [1, 1, 1]
    if (!probe) probe = document.createElement("canvas").getContext("2d")
    if (probe) {
        probe.fillStyle = "#ffffff"
        probe.fillStyle = src
        const s = String(probe.fillStyle)
        if (s[0] === "#") {
            const n = parseInt(s.slice(1, 7), 16)
            out = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
        } else {
            const m = s.match(/[\d.]+/g)
            if (m && m.length >= 3) out = [+m[0] / 255, +m[1] / 255, +m[2] / 255]
        }
    }
    rgbCache.set(c, out)
    return out
}
const rgba = (c: [number, number, number], a: number) =>
    `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`

function mulberry(seed: number) {
    let a = seed | 0 || 1
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// ---- fonts

/** Framer sends sizes as numbers or CSS strings; em, % and bare line heights are relative to the size. */
function fontLen(v: unknown, size: number, fallback: number, bareIsEm: boolean): number {
    if (typeof v === "number" && isFinite(v)) return bareIsEm ? v * size : v
    if (typeof v !== "string" || !v.trim()) return fallback
    const n = parseFloat(v)
    if (!isFinite(n)) return fallback
    if (/r?em\s*$/i.test(v)) return n * size
    if (/%\s*$/.test(v)) return (n / 100) * size
    if (/px\s*$/i.test(v)) return n
    return bareIsEm ? n * size : n
}
const VARIANT_WEIGHTS: Record<string, number> = {
    thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400,
    medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900,
}
function familyOf(f: FontValue): string {
    const fam = typeof f.fontFamily === "string" ? f.fontFamily.trim() : ""
    return fam || (DEFAULT_FONT.fontFamily as string)
}
function weightOf(f: FontValue): number {
    const w = Number(f.fontWeight)
    if (isFinite(w) && w > 0) return clamp(Math.round(w), 100, 900)
    const v = typeof f.variant === "string" ? f.variant.toLowerCase().replace(/[\s-]|italic/g, "") : ""
    return VARIANT_WEIGHTS[v] ?? 400
}
function italicOf(f: FontValue): boolean {
    return f.fontStyle === "italic" || (typeof f.variant === "string" && /italic/i.test(f.variant))
}
function fontCss(f: FontValue, px: number): string {
    const fam = familyOf(f)
    const famCss = /[,"']/.test(fam) ? fam : `"${fam}"`
    return `${italicOf(f) ? "italic" : "normal"} ${weightOf(f)} ${px}px ${famCss}, "Share Tech Mono", ui-monospace, Menlo, Consolas, monospace`
}

const requestedFonts = new Set<string>()
/**
 * Framer loads a font picked in its panel itself; a Next.js page does not. Ask
 * Google Fonts for the exact weight and italic axis, wait for the stylesheet,
 * *then* load the face (loading first resolves empty and never retries).
 */
function ensureFont(doc: Document, f: FontValue, onReady: () => void): void {
    const fam = familyOf(f)
    const fonts = doc.fonts
    if (!fonts || /[,"']/.test(fam) || /^(serif|sans-serif|monospace|system-ui|cursive|fantasy)$/i.test(fam)) {
        onReady()
        return
    }
    const css = fontCss(f, 40)
    const load = () => fonts.load(css, "X -0.04 Y 0.72 #150").then(onReady, onReady)
    const w = weightOf(f)
    const it = italicOf(f)
    const key = `${fam}|${w}|${it}`
    let registered = false
    fonts.forEach((face) => {
        if (face.family.replace(/^["']|["']$/g, "") !== fam || (face.style === "italic") !== it) return
        const [lo, hi = lo] = String(face.weight).split(/\s+/).map(Number)
        if (w >= lo && w <= hi) registered = true
    })
    if (registered || requestedFonts.has(key)) {
        load()
        return
    }
    requestedFonts.add(key)
    const link = doc.createElement("link")
    link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:ital,wght@${it ? 1 : 0},${w}&display=swap`
    link.onload = load
    link.onerror = onReady
    doc.head.appendChild(link)
}

// ---- matrices (column-major, as WebGL reads them)

function mul4(o: Float32Array, a: Float32Array, b: Float32Array) {
    for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3]
        for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3
    }
}
function lookAt(o: Float32Array, ex: number, ey: number, ez: number, tx: number, ty: number, tz: number) {
    let zx = ex - tx, zy = ey - ty, zz = ez - tz
    let l = Math.hypot(zx, zy, zz) || 1
    zx /= l; zy /= l; zz /= l
    let xx = zz, xy = 0, xz = -zx // cross(up=(0,1,0), z)
    l = Math.hypot(xx, xy, xz) || 1
    xx /= l; xy /= l; xz /= l
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx
    o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0
    o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0
    o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0
    o[12] = -(xx * ex + xy * ey + xz * ez)
    o[13] = -(yx * ex + yy * ey + yz * ez)
    o[14] = -(zx * ex + zy * ey + zz * ez)
    o[15] = 1
}

// ---------------------------------------------------------------- glyph atlas

/**
 * Glyphs are drawn as strokes rather than typeset, so every device shows the
 * same marks and they land on whole device pixels at any cell size.
 */
function drawAtlas(cv: HTMLCanvasElement, cw: number, ch: number) {
    cv.width = cw * GLYPHS
    cv.height = ch
    const c = cv.getContext("2d")
    if (!c) return
    c.fillStyle = "#000"
    c.fillRect(0, 0, cv.width, ch)
    c.strokeStyle = "#fff"
    c.fillStyle = "#fff"
    const lw = Math.max(1.2, cw * 0.24)
    c.lineWidth = lw
    // A tight halo baked into each glyph, so strokes glow without a full-res blur.
    c.shadowColor = "rgba(255,255,255,0.5)"
    c.shadowBlur = Math.max(1, cw * 0.18)
    c.lineCap = "butt"
    c.lineJoin = "miter"
    for (let i = 1; i < GLYPHS; i++) {
        const ox = i * cw
        const X = (f: number) => ox + f * cw
        const Y = (f: number) => f * ch
        const line = (x0: number, y0: number, x1: number, y1: number) => {
            c.beginPath()
            c.moveTo(X(x0), Y(y0))
            c.lineTo(X(x1), Y(y1))
            c.stroke()
        }
        const ring = (x: number, y: number, r: number) => {
            c.beginPath()
            c.arc(X(x), Y(y), r, 0, Math.PI * 2)
            c.stroke()
        }
        c.save()
        c.beginPath()
        c.rect(ox, 0, cw, ch)
        c.clip()
        switch (i) {
            case 1: // ·
                c.fillRect(Math.round(X(0.5) - lw / 2), Math.round(Y(0.56) - lw / 2), lw, lw)
                break
            case 2: // -
                line(0.3, 0.55, 0.7, 0.55)
                break
            case 3: // |
                line(0.5, 0.1, 0.5, 0.9)
                break
            case 4: // /
                line(0.15, 0.9, 0.85, 0.1)
                break
            case 5: // —
                line(0.04, 0.52, 0.96, 0.52)
                break
            case 6: // \
                line(0.15, 0.1, 0.85, 0.9)
                break
            case 7: // ‖
                line(0.33, 0.1, 0.33, 0.9)
                line(0.67, 0.1, 0.67, 0.9)
                break
            case 8: // ⫽
                line(0.02, 0.86, 0.5, 0.14)
                line(0.5, 0.86, 0.98, 0.14)
                break
            case 9: // =
                line(0.08, 0.4, 0.92, 0.4)
                line(0.08, 0.64, 0.92, 0.64)
                break
            case 10: // ⑊
                line(0.02, 0.14, 0.5, 0.86)
                line(0.5, 0.14, 0.98, 0.86)
                break
            case 11: // √
                c.beginPath()
                c.moveTo(X(0.1), Y(0.56))
                c.lineTo(X(0.28), Y(0.5))
                c.lineTo(X(0.46), Y(0.84))
                c.lineTo(X(0.72), Y(0.16))
                c.lineTo(X(0.94), Y(0.16))
                c.stroke()
                break
            case 12: // π
                line(0.1, 0.32, 0.9, 0.32)
                line(0.34, 0.32, 0.3, 0.84)
                c.beginPath()
                c.moveTo(X(0.66), Y(0.32))
                c.lineTo(X(0.66), Y(0.76))
                c.quadraticCurveTo(X(0.68), Y(0.86), X(0.86), Y(0.82))
                c.stroke()
                break
            case 13: // △
                c.beginPath()
                c.moveTo(X(0.5), Y(0.24))
                c.lineTo(X(0.88), Y(0.8))
                c.lineTo(X(0.12), Y(0.8))
                c.closePath()
                c.stroke()
                break
            case 14: // ×
                line(0.2, 0.32, 0.8, 0.8)
                line(0.8, 0.32, 0.2, 0.8)
                break
            case 15: // ꝏ
                ring(0.29, 0.6, Math.max(1, cw * 0.19))
                ring(0.71, 0.6, Math.max(1, cw * 0.19))
                break
            case 16: // ▯
                c.strokeRect(X(0.24), Y(0.24), cw * 0.52, ch * 0.58)
                break
            case 17: // ⊚
                ring(0.5, 0.55, Math.max(1.2, cw * 0.36))
                c.beginPath()
                c.arc(X(0.5), Y(0.55), Math.max(0.8, cw * 0.17), 0, Math.PI * 2)
                c.fill()
                break
            case 18: // ●
                c.beginPath()
                c.arc(X(0.5), Y(0.55), Math.max(1, cw * 0.27), 0, Math.PI * 2)
                c.fill()
                break
            case 19: // ◎
                ring(0.5, 0.55, Math.max(1.2, cw * 0.4))
                ring(0.5, 0.55, Math.max(0.8, cw * 0.18))
                break
        }
        c.restore()
    }
}

// ---------------------------------------------------------------- plant

/** Stem curves: base, control, top (world units, y up, base at the origin). */
const STEMS = [
    [0.2, 0, 0, 0.12, 5.2, 0.1, -0.2, 10.0, 0.2],
    [0.25, 0, 0.1, 1.15, 3.0, 0.3, 1.75, 6.05, 0.45],
    [0.05, 0, -0.15, -1.3, 2.4, -0.7, -2.7, 4.6, -1.2],
]
const STEM_R = [0.13, 0.105, 0.09]
/** Leaves: base, control, tip, width, fold, twist. */
const LEAVES = [
    [0.05, 0, 0.05, -0.8, 3.5, 0.2, -2.6, 6.4, 0.3, 0.36, 0.32, 0.9],
    [0.12, 0, 0.18, -0.3, 2.2, 0.45, -1.3, 4.8, 0.55, 0.42, 0.3, -0.7],
    [0.3, 0, 0.0, 0.95, 1.3, -0.15, 1.65, 2.3, -0.3, 0.3, 0.28, 0.6],
]
/** Flowers: axis (x, y, z), turn about it (rad), size. */
const FLOWERS = [
    [-0.35, 1, 0.25, 1.2, 1.1],
    [0.1, 1, 0.35, 0.35, 1.05],
    [-0.45, 1, 0.25, 1.2, 0.74],
]
/** Readout anchors. */
// 0-2 flower centres, 3 stem base, 4-5 spare, then the callout spots.
const A_F1C = 0, A_F2C = 1, A_BASE = 3, A_TAG0 = 6
const ANCHORS = 32

interface Timeline {
    stem: number[]
    leaf: number[]
    bud: number[]
    bloom: number[]
    push: number
    hud: number
}
function timeline(t: number, flowers: number, o: Timeline): Timeline {
    const seg = (a: number, b: number) => clamp((t - a) / (b - a), 0, 1)
    o.stem[0] = easeOut(seg(0, 3.6))
    o.stem[1] = flowers > 1 ? easeOut(seg(2.4, 5.2)) : 0
    o.stem[2] = flowers > 2 ? easeOut(seg(2.9, 5.4)) : 0
    o.leaf[0] = easeOut(seg(1.0, 4.2))
    o.leaf[1] = easeOut(seg(1.6, 4.6))
    o.leaf[2] = easeOut(seg(2.4, 5.0))
    o.bud[0] = sstep(3.2, 5.4, t)
    o.bud[1] = flowers > 1 ? sstep(4.6, 6.6, t) : 0
    o.bud[2] = flowers > 2 ? sstep(5.2, 7.0, t) : 0
    // Buds swell into a loose cup first, then open.
    o.bloom[0] = 0.18 * sstep(3.6, 6.5, t) + 0.82 * sstep(7.2, 9.8, t)
    o.bloom[1] = 0.18 * sstep(5.0, 7.2, t) + 0.82 * sstep(7.8, 10.4, t)
    o.bloom[2] = 0.72 * (0.18 * sstep(5.6, 7.6, t) + 0.82 * sstep(8.2, 10.6, t))
    o.push = sstep(10.2, 12.6, t)
    o.hud = sstep(10.0, 11.0, t)
    return o
}

// ---------------------------------------------------------------- engine

interface Els {
    root: HTMLDivElement
    canvas: HTMLCanvasElement
    hud: HTMLCanvasElement
}
interface Engine {
    update(): void
    dispose(): void
}
interface Prog {
    p: WebGLProgram
    u: Record<string, WebGLUniformLocation | null>
}
interface Target {
    tex: WebGLTexture
    fbo: WebGLFramebuffer
    w: number
    h: number
}
interface Tag {
    anchor: number
    id: number
    born: number
    a: number
}

function createEngine(el: Els, get: () => Settings): Engine {
    const { root, canvas, hud } = el
    const doc = root.ownerDocument
    const win = doc.defaultView || window
    const preference = win.matchMedia("(prefers-reduced-motion: reduce)")
    let reduce = preference.matches

    let gl: WebGL2RenderingContext | null = null
    let sceneP: Prog | null = null
    let cellP: Prog | null = null
    let blurP: Prog | null = null
    let finalP: Prog | null = null
    let vao: WebGLVertexArrayObject | null = null
    let quadVao: WebGLVertexArrayObject | null = null
    let vbo: WebGLBuffer | null = null
    let ibo: WebGLBuffer | null = null
    let idxCount = 0
    let half = false
    let sceneFbo: WebGLFramebuffer | null = null
    let sceneTex: WebGLTexture[] = []
    let sceneDepth: WebGLRenderbuffer | null = null
    let cells: Target | null = null
    let g1a: Target | null = null
    let g1b: Target | null = null
    let g2a: Target | null = null
    let g2b: Target | null = null
    let atlasTex: WebGLTexture | null = null
    const atlasCv = doc.createElement("canvas")
    let atlasKey = ""
    const hudCtx = hud.getContext("2d")

    // Layout in CSS px of the root, then device px of the canvas.
    let lw = 0, lh = 0, shown = 1
    let D = 1, Wd = 1, Hd = 1, cw = 7, ch = 10, cols = 1, rows = 1
    let k = 1, ox = 0, oy = 0 // reference px → CSS px

    // Loop.
    let raf = 0, last = 0, due = 0
    let dead = false, lost = false, onScreen = false
    let q = 1, slowN = 0, fastN = 0, gapEma = FRAME_MS, prevNow = 0, warm = 0
    let clk = 0 // idle clock (s)
    let entT = 0 // entrance clock (ref seconds)
    let entStarted = false
    let delayLeft = 0
    let dirty = true
    let fontsReady = 0

    // Interaction.
    const ptr = { cx: 0, cy: 0, u: 0.5, v: 0.5, su: 0.5, sv: 0.5, has: false, moved: false, amt: 0, inside: 0, down: false, dragging: false, sx: 0, sy: 0, px: 0, py: 0, t0: 0, travel: 0 }
    let yaw = 0, yawV = 0, pitch = 0, pitchV = 0, turnA = 0
    let rebloom = -1
    let rectW = 1, rectH = 1, rectL = 0, rectT = 0, rectN = 0

    // Geometry.
    const verts = new Float32Array(MAXV * STRIDE)
    let nv = 0
    const patches: number[] = []
    let patchesDone = false
    const gp = new Float64Array(40 * 12 * 3)
    const anchors = new Float64Array(ANCHORS * 5) // x y z, a, progress
    const anchorOn = new Uint8Array(ANCHORS)
    let tagAnchorN = 0
    const basis = new Float64Array(9)
    let bendX = 0, bendZ = 0

    // Matrices.
    const VP = new Float32Array(16)
    const VPf = new Float32Array(16)
    const M = new Float32Array(16)
    const view = new Float32Array(16)
    const proj = new Float32Array(16)
    const post = new Float32Array(16)
    const tmpM = new Float32Array(16)
    const eye = new Float32Array(3)
    let depth0 = 30

    // HUD.
    const tags: Tag[] = []
    let nextHop = 0
    const rng = mulberry(0x1e15)
    const proj2 = new Float64Array(3)

    const alive = () => !dead && !lost && onScreen && !doc.hidden
    const ZERO4 = new Float32Array(4)
    const DB1 = [36064] // COLOR_ATTACHMENT0
    const DB2 = [36064, 36065]
    const TL: Timeline = { stem: [0, 0, 0], leaf: [0, 0, 0], bud: [0, 0, 0], bloom: [0, 0, 0], push: 0, hud: 0 }

    // ---- GL setup
    function shader(type: number, src: string) {
        const g = gl as WebGL2RenderingContext
        const s = g.createShader(type) as WebGLShader
        g.shaderSource(s, src)
        g.compileShader(s)
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || "shader")
        return s
    }
    function program(vs: string, fs: string): Prog {
        const g = gl as WebGL2RenderingContext
        const p = g.createProgram() as WebGLProgram
        g.attachShader(p, shader(g.VERTEX_SHADER, vs))
        g.attachShader(p, shader(g.FRAGMENT_SHADER, fs))
        g.linkProgram(p)
        for (const sh of g.getAttachedShaders(p) ?? []) g.deleteShader(sh)
        if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "link")
        const u: Record<string, WebGLUniformLocation | null> = {}
        const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number
        for (let i = 0; i < n; i++) {
            const a = g.getActiveUniform(p, i)
            if (a) u[a.name.replace(/\[0\]$/, "")] = g.getUniformLocation(p, a.name)
        }
        return { p, u }
    }
    function tex(w: number, h: number, linear: boolean, float: boolean) {
        const g = gl as WebGL2RenderingContext
        const t = g.createTexture() as WebGLTexture
        g.bindTexture(g.TEXTURE_2D, t)
        const f = linear ? g.LINEAR : g.NEAREST
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
        if (float) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null)
        else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
        return t
    }
    function target(w: number, h: number, linear: boolean, float: boolean): Target {
        const g = gl as WebGL2RenderingContext
        const t = tex(w, h, linear, float)
        const fbo = g.createFramebuffer() as WebGLFramebuffer
        g.bindFramebuffer(g.FRAMEBUFFER, fbo)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0)
        g.clearColor(0, 0, 0, 0)
        g.clear(g.COLOR_BUFFER_BIT)
        return { tex: t, fbo, w, h }
    }
    function dropTarget(t: Target | null) {
        if (!t || !gl) return
        gl.deleteTexture(t.tex)
        gl.deleteFramebuffer(t.fbo)
    }

    function init(): boolean {
        gl = canvas.getContext("webgl2", {
            antialias: false,
            alpha: true,
            premultipliedAlpha: true,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
            preserveDrawingBuffer: false,
        })
        if (!gl) return false
        try {
            half = !!gl.getExtension("EXT_color_buffer_float")
            sceneP = program(SCENE_VS, SCENE_FS)
            cellP = program(QUAD_VS, CELL_FS)
            blurP = program(QUAD_VS, BLUR_FS)
            finalP = program(QUAD_VS, FINAL_FS)
            quadVao = gl.createVertexArray()
            vao = gl.createVertexArray()
            gl.bindVertexArray(vao)
            vbo = gl.createBuffer()
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
            gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW)
            const B = STRIDE * 4
            for (let i = 0; i < 4; i++) {
                gl.enableVertexAttribArray(i)
                gl.vertexAttribPointer(i, 3, gl.FLOAT, false, B, i * 12)
            }
            ibo = gl.createBuffer()
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
            gl.bindVertexArray(null)
            patchesDone = false
            idxCount = 0
            atlasKey = ""
            atlasTex = null
            sceneFbo = null
            cells = null
            return true
        } catch (error) {
            console.error("Glyph Iris failed to initialize", error)
            gl = null
            return false
        }
    }

    function buffers() {
        const g = gl
        if (!g) return
        const s = get()
        const sh = clamp(shown, 1, 2)
        const dpr = Math.min(s.advanced.maxDpr, win.devicePixelRatio || 1)
        D = Math.max(0.5, dpr * sh * q)
        // Pixel budget for the one full-resolution pass.
        const budget = 4.2e6
        if (lw * lh * D * D > budget) D = Math.sqrt(budget / Math.max(1, lw * lh))
        Wd = Math.max(1, Math.round(lw * D))
        Hd = Math.max(1, Math.round(lh * D))
        canvas.width = Wd
        canvas.height = Hd
        hud.width = Wd
        hud.height = Hd
        const S = Math.min(lh, lw / REF_ASPECT)
        k = S / REF_H
        ox = (lw - REF_W * k) / 2
        oy = (lh - REF_H * k) / 2
        // Cells snap to whole device pixels so glyphs never beat against the screen.
        const gs = clamp(s.glyphSize, 3, 40)
        ch = Math.max(4, Math.round(gs * k * D))
        cw = Math.max(3, Math.round(gs * clamp(s.advanced.glyphAspect, 0.4, 1.2) * k * D))
        cols = Math.ceil(Wd / cw)
        rows = Math.ceil(Hd / ch)

        if (sceneFbo) g.deleteFramebuffer(sceneFbo)
        for (const t of sceneTex) g.deleteTexture(t)
        if (sceneDepth) g.deleteRenderbuffer(sceneDepth)
        const sw = cols * 2, sh2 = rows * 2
        sceneTex = [tex(sw, sh2, false, false), tex(sw, sh2, false, false)]
        sceneDepth = g.createRenderbuffer()
        g.bindRenderbuffer(g.RENDERBUFFER, sceneDepth)
        g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, sw, sh2)
        sceneFbo = g.createFramebuffer()
        g.bindFramebuffer(g.FRAMEBUFFER, sceneFbo)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, sceneTex[0], 0)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, sceneTex[1], 0)
        g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, sceneDepth)

        dropTarget(cells)
        dropTarget(g1a)
        dropTarget(g1b)
        dropTarget(g2a)
        dropTarget(g2b)
        cells = target(cols, rows, false, false)
        g1a = target(cols, rows, true, half)
        g1b = target(cols, rows, true, half)
        const hw = Math.max(1, Math.ceil(cols / 2)), hh = Math.max(1, Math.ceil(rows / 2))
        g2a = target(hw, hh, true, half)
        g2b = target(hw, hh, true, half)
        if (half && g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) {
            half = false
            buffers()
            return
        }
        g.bindFramebuffer(g.FRAMEBUFFER, null)

        const key = `${cw}x${ch}`
        if (key !== atlasKey) {
            atlasKey = key
            drawAtlas(atlasCv, cw, ch)
            if (!atlasTex) atlasTex = tex(1, 1, false, false)
            g.bindTexture(g.TEXTURE_2D, atlasTex)
            g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false)
            g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, atlasCv)
        }
        dirty = true
    }

    // ---- geometry

    /** Writes the (nu+1)×(nv+1) grid in gp as triangles' vertices, with normals and grain. */
    function emit(nu: number, nvv: number, part: number) {
        const W = nvv + 1
        const n0 = nv
        if (!patchesDone) patches.push(n0, nu, nvv)
        // Bend the plant: tops sway further than the base.
        for (let i = 0; i <= nu; i++)
            for (let j = 0; j <= nvv; j++) {
                const o = (i * W + j) * 3
                const yy = gp[o + 1] / 10
                const b = yy * yy
                gp[o] += bendX * b
                gp[o + 2] += bendZ * b
            }
        for (let i = 0; i <= nu; i++) {
            const i0 = Math.max(0, i - 1), i1 = Math.min(nu, i + 1)
            for (let j = 0; j <= nvv; j++) {
                const j0 = Math.max(0, j - 1), j1 = Math.min(nvv, j + 1)
                const a = (i0 * W + j) * 3, b = (i1 * W + j) * 3, c = (i * W + j0) * 3, d = (i * W + j1) * 3
                const ux = gp[b] - gp[a], uy = gp[b + 1] - gp[a + 1], uz = gp[b + 2] - gp[a + 2]
                const vx = gp[d] - gp[c], vy = gp[d + 1] - gp[c + 1], vz = gp[d + 2] - gp[c + 2]
                let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
                let l = Math.hypot(nx, ny, nz) || 1
                nx /= l; ny /= l; nz /= l
                l = Math.hypot(ux, uy, uz) || 1
                const p = (i * W + j) * 3
                const o = nv * STRIDE
                verts[o] = gp[p]
                verts[o + 1] = gp[p + 1]
                verts[o + 2] = gp[p + 2]
                verts[o + 3] = nx
                verts[o + 4] = ny
                verts[o + 5] = nz
                verts[o + 6] = ux / l
                verts[o + 7] = uy / l
                verts[o + 8] = uz / l
                verts[o + 9] = i / nu
                verts[o + 10] = (j / nvv) * 2 - 1
                verts[o + 11] = part
                nv++
            }
        }
    }

    function bez(P: number[], o: number, u: number, out: Float64Array) {
        const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u
        out[0] = a * P[o] + b * P[o + 3] + c * P[o + 6]
        out[1] = a * P[o + 1] + b * P[o + 4] + c * P[o + 7]
        out[2] = a * P[o + 2] + b * P[o + 5] + c * P[o + 8]
        const da = 2 * (1 - u), db = 2 * u
        let tx = da * (P[o + 3] - P[o]) + db * (P[o + 6] - P[o + 3])
        let ty = da * (P[o + 4] - P[o + 1]) + db * (P[o + 7] - P[o + 4])
        let tz = da * (P[o + 5] - P[o + 2]) + db * (P[o + 8] - P[o + 5])
        const l = Math.hypot(tx, ty, tz) || 1
        tx /= l; ty /= l; tz /= l
        out[3] = tx
        out[4] = ty
        out[5] = tz
    }
    const bo = new Float64Array(6)

    function tube(P: number[], r0: number, r1: number, g: number, nu: number, nvv: number, part: number) {
        const W = nvv + 1
        const rs = Math.min(1, g * 8)
        for (let i = 0; i <= nu; i++) {
            const u = (g * i) / nu
            bez(P, 0, u, bo)
            const tx = bo[3], ty = bo[4], tz = bo[5]
            // side = normalize(cross(T, z)), binormal = cross(T, side)
            let sx = ty, sy = -tx, sz = 0
            let l = Math.hypot(sx, sy, sz)
            if (l < 1e-5) { sx = 1; sy = 0; l = 1 }
            sx /= l; sy /= l
            const bx = ty * sz - tz * sy, by = tz * sx - tx * sz, bz = tx * sy - ty * sx
            const r = lerp(r0, r1, u) * rs
            for (let j = 0; j <= nvv; j++) {
                const a = (j / nvv) * Math.PI * 2
                const ca = Math.cos(a) * r, sa = Math.sin(a) * r
                const o = (i * W + j) * 3
                gp[o] = bo[0] + sx * ca + bx * sa
                gp[o + 1] = bo[1] + sy * ca + by * sa
                gp[o + 2] = bo[2] + sz * ca + bz * sa
            }
        }
        emit(nu, nvv, part)
    }

    function blade(P: number[], o: number, Wd0: number, fold: number, twist: number, g: number, nu: number, nvv: number, part: number, sword: boolean) {
        const W = nvv + 1
        const wg = Math.min(1, g * 1.6)
        for (let i = 0; i <= nu; i++) {
            const s = i / nu
            bez(P, o, s * g, bo)
            const tx = bo[3], ty = bo[4], tz = bo[5]
            let sx = ty, sy = -tx
            const l = Math.hypot(sx, sy) || 1
            sx /= l; sy /= l
            const sz = 0
            // n0 = cross(side, T): faces the camera for an upright blade
            const nx0 = sy * tz - sz * ty, ny0 = sz * tx - sx * tz, nz0 = sx * ty - sy * tx
            const tw = twist * s
            const c = Math.cos(tw), sn = Math.sin(tw)
            const Sx = c * sx + sn * nx0, Sy = c * sy + sn * ny0, Sz = c * sz + sn * nz0
            const Nx = c * nx0 - sn * sx, Ny = c * ny0 - sn * sy, Nz = c * nz0 - sn * sz
            const w = sword
                ? Wd0 * wg * Math.pow(Math.max(0, 1 - s), 0.75) * (0.55 + 0.45 * sstep(0, 0.15, s))
                : Wd0 * wg * (1 - 0.35 * s)
            for (let j = 0; j <= nvv; j++) {
                const v = (j / nvv) * 2 - 1
                const lift = fold * Math.abs(v) * w
                const q3 = (i * W + j) * 3
                gp[q3] = bo[0] + Sx * v * w + Nx * lift
                gp[q3 + 1] = bo[1] + Sy * v * w + Ny * lift
                gp[q3 + 2] = bo[2] + Sz * v * w + Nz * lift
            }
        }
        emit(nu, nvv, part)
    }

    /** Flower basis around its axis: e1 (right), e2 (toward the viewer), a (axis). */
    function flowerBasis(ax: number, ay: number, az: number, turn: number) {
        let l = Math.hypot(ax, ay, az) || 1
        const a0 = ax / l, a1 = ay / l, a2 = az / l
        // e2 = normalize(F - a (a·F)), F = +z
        let e20 = -a0 * a2, e21 = -a1 * a2, e22 = 1 - a2 * a2
        l = Math.hypot(e20, e21, e22) || 1
        e20 /= l; e21 /= l; e22 /= l
        // e1 = a × e2
        let e10 = a1 * e22 - a2 * e21, e11 = a2 * e20 - a0 * e22, e12 = a0 * e21 - a1 * e20
        // turn the pair about the axis
        const c = Math.cos(turn), s = Math.sin(turn)
        const r10 = c * e10 + s * e20, r11 = c * e11 + s * e21, r12 = c * e12 + s * e22
        const r20 = -s * e10 + c * e20, r21 = -s * e11 + c * e21, r22 = -s * e12 + c * e22
        e10 = r10; e11 = r11; e12 = r12
        basis[0] = e10; basis[1] = e11; basis[2] = e12
        basis[3] = r20; basis[4] = r21; basis[5] = r22
        basis[6] = a0; basis[7] = a1; basis[8] = a2
    }

    function setAnchor(i: number, x: number, y: number, z: number, a: number, p: number) {
        const yy = y / 10
        anchors[i * 5] = x + bendX * yy * yy
        anchors[i * 5 + 1] = y
        anchors[i * 5 + 2] = z + bendZ * yy * yy
        anchors[i * 5 + 3] = a
        anchors[i * 5 + 4] = p
        anchorOn[i] = p > 0.04 ? 1 : 0
    }

    function petal(cx: number, cy: number, cz: number, phi: number, L: number, Wd0: number, th0: number, curl: number, cup: number, ruf: number, baseR: number, baseH: number, g: number, seed: number, part: number, nu: number, nvv: number, anchor: number, prog: number) {
        const e10 = basis[0], e11 = basis[1], e12 = basis[2]
        const e20 = basis[3], e21 = basis[4], e22 = basis[5]
        const a0 = basis[6], a1 = basis[7], a2 = basis[8]
        const cp = Math.cos(phi), sp = Math.sin(phi)
        const r0 = cp * e10 + sp * e20, r1 = cp * e11 + sp * e21, r2 = cp * e12 + sp * e22
        const s0 = -sp * e10 + cp * e20, s1 = -sp * e11 + cp * e21, s2 = -sp * e12 + cp * e22
        let px = baseR * r0 + baseH * a0, py = baseR * r1 + baseH * a1, pz = baseR * r2 + baseH * a2
        const W = nvv + 1
        const step = L / nu
        const bend = (Math.sin(seed * 12.9898) * 0.5) * 0.18
        // Falls bend early (out, then straight down); standards arch evenly.
        const cexp = part === 1 ? 0.95 : 1.3
        for (let i = 0; i <= nu; i++) {
            const u = i / nu
            if (i > 0) {
                const um = (i - 0.5) / nu
                const tm = th0 + curl * Math.pow(um, cexp)
                const ct = Math.cos(tm), st = Math.sin(tm)
                px += step * (ct * r0 + st * a0)
                py += step * (ct * r1 + st * a1)
                pz += step * (ct * r2 + st * a2)
            }
            const th = th0 + curl * Math.pow(u, cexp)
            const n0 = -Math.sin(th) * r0 + Math.cos(th) * a0
            const n1 = -Math.sin(th) * r1 + Math.cos(th) * a1
            const n2 = -Math.sin(th) * r2 + Math.cos(th) * a2
            const tipR = u < 0.5 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.5) ** 2))
            const wu = Wd0 * (0.2 + 0.8 * sstep(0, 0.5, u)) * tipR
            const side = bend * u * u * L
            for (let j = 0; j <= nvv; j++) {
                const v = (j / nvv) * 2 - 1
                const lat = v * wu + side
                const lift = cup * wu * v * v + ruf * Wd0 * Math.sin(v * 6.5 + u * 7 + seed) * v * v * (0.3 + u)
                const o = (i * W + j) * 3
                gp[o] = cx + g * (px + s0 * lat + n0 * lift)
                gp[o + 1] = cy + g * (py + s1 * lat + n1 * lift)
                gp[o + 2] = cz + g * (pz + s2 * lat + n2 * lift)
            }
            if (anchor >= 0 && i === Math.round(nu * 0.8)) {
                const o = (i * W + (nvv >> 1)) * 3
                setAnchor(anchor, gp[o], gp[o + 1], gp[o + 2], 0.8, prog)
            }
        }
        emit(nu, nvv, part)
    }

    function flower(fi: number, cx: number, cy: number, cz: number, bud: number, bloom: number, breathe: number) {
        const F = FLOWERS[fi]
        flowerBasis(F[0], F[1], F[2], F[3])
        const sz = F[4]
        const b = clamp(bloom + breathe, 0, 1)
        const bs = sstep(0.25, 1, b), bf = sstep(0, 0.8, b)
        const g = bud
        const T3 = (Math.PI * 2) / 3
        const tagBase = A_TAG0 + fi * 7
        for (let kk = 0; kk < 3; kk++) {
            const phi = Math.PI / 6 + kk * T3
            petal(cx, cy, cz, phi, 3.3 * sz * (0.6 + 0.4 * bs), 1.45 * sz * (0.4 + 0.6 * bs), lerp(86, 76, bs) * DEG, lerp(6, 62, bs) * DEG,
                lerp(0.9, 0.45, bs), 0.07, 0.12 * sz, 0.12 * sz, g, fi * 3.1 + kk, 0, 12, 8, tagBase + kk, bs * g)
        }
        for (let kk = 0; kk < 3; kk++) {
            const phi = Math.PI / 2 + kk * T3
            // The front fall hangs; the side falls reach out further before they droop.
            const side = kk === 2 ? 1 : 0
            petal(cx, cy, cz, phi, 3.7 * sz * (1 + 0.18 * side) * (0.5 + 0.5 * bf), 1.75 * sz * (1 - 0.25 * side) * (0.3 + 0.7 * bf), lerp(88, 15 + 6 * side, bf) * DEG, lerp(-6, -118 + 40 * side, bf) * DEG,
                lerp(0.9, -0.25, bf), 0.09, 0.1 * sz, 0, g, fi * 5.3 + kk + 7, 1, 14, 8, tagBase + 3 + kk, bf * g)
        }
        for (let kk = 0; kk < 3; kk++) {
            const phi = Math.PI / 2 + kk * T3
            petal(cx, cy, cz, phi, 1.05 * sz * (0.5 + 0.5 * bf), 0.34 * sz, lerp(85, 32, bf) * DEG, lerp(0, -35, bf) * DEG,
                0.5, 0, 0.05 * sz, 0.15 * sz, g, kk, 2, 6, 3, kk === 0 ? tagBase + 6 : -1, bf * g)
        }
        setAnchor(A_F1C + fi, cx, cy, cz, sz, g)
    }

    function generate(tl: Timeline, s: Settings) {
        nv = 0
        const br = reduce ? 0 : Math.sqrt(Math.max(0, s.motion.breathe) / 10)
        // Main stem tip anchors the top flower, and so on.
        for (let i = 0; i < 3; i++) {
            const P = STEMS[i]
            tube(P, STEM_R[i], STEM_R[i] * 0.7, tl.stem[i], i === 0 ? 24 : 20, 6, 3)
        }
        for (let i = 0; i < 3; i++) {
            const Lf = LEAVES[i]
            blade(Lf, 0, Lf[9], Lf[10], Lf[11], tl.leaf[i], 16, 4, 4, true)
            bez(Lf, 0, 0.92 * tl.leaf[i], bo)
            if (i < 2) setAnchor(A_TAG0 + 21 + i, bo[0], bo[1], bo[2], 0.92, tl.leaf[i])
        }
        for (let i = 0; i < 3; i++) {
            const P = STEMS[i]
            bez(P, 0, Math.max(1e-3, tl.stem[i]), bo)
            const re = rebloomEnv()
            const bl = tl.bloom[i] * (1 - 0.85 * re)
            const bre = br * 0.14 * Math.sin(clk * 1.1 + i * 2.1) * tl.bloom[i]
            flower(i, bo[0] + bo[3] * 0.05, bo[1] + bo[4] * 0.05, bo[2] + bo[5] * 0.05, tl.bud[i], bl, bre)
            if (i === 0) setAnchor(A_TAG0 + 23, bo[0], bo[1], bo[2], tl.stem[0], tl.stem[0])
        }
        // Readout anchors that are not petal tips.
        bez(STEMS[0], 0, 0.06, bo)
        setAnchor(A_BASE, bo[0], bo[1], bo[2], 0, tl.stem[0])
        tagAnchorN = A_TAG0 + 24
        if (!patchesDone) {
            patchesDone = true
            buildIndices()
        }
    }

    function buildIndices() {
        const g = gl
        const list: number[] = []
        for (let p = 0; p < patches.length; p += 3) {
            const n0 = patches[p], nu = patches[p + 1], nvv = patches[p + 2]
            const W = nvv + 1
            for (let i = 0; i < nu; i++)
                for (let j = 0; j < nvv; j++) {
                    const a = n0 + i * W + j, b = a + W
                    list.push(a, b, a + 1, a + 1, b, b + 1)
                }
        }
        idxCount = list.length
        if (!g) return
        g.bindVertexArray(vao)
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ibo)
        g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(list), g.STATIC_DRAW)
        g.bindVertexArray(null)
    }

    function rebloomEnv() {
        if (rebloom < 0) return 0
        const t = rebloom / REBLOOM_S
        if (t < 0.18) return sstep(0, 0.18, t)
        return 1 - sstep(0.18, 1, t)
    }

    // ---- camera

    function matrices(tl: Timeline, s: Settings) {
        const A = s.advanced
        const fov = clamp(A.fov, 8, 80) * DEG
        const push = s.entrance.pushIn ? tl.push : 1
        const e = push
        const Vh = lerp(VIEW_WIDE, VIEW_CLOSE, e)
        const tx = lerp(0.35, 0.2, e), ty = lerp(5.1, 7.55, e), tz = lerp(0, 0.2, e)
        const dist = Vh / 2 / Math.tan(fov / 2)
        const swayYaw = reduce ? 0 : (s.motion.sway / 10) * 1.6 * Math.sin(clk * 0.37)
        const yw = (A.view + swayYaw + (1 - e) * -6) * DEG + yaw + turnA
        const el = (A.elevation * DEG) + pitch
        eye[0] = tx + dist * Math.sin(yw) * Math.cos(el)
        eye[1] = ty + dist * Math.sin(el)
        eye[2] = tz + dist * Math.cos(yw) * Math.cos(el)
        lookAt(view, eye[0], eye[1], eye[2], tx, ty, tz)
        depth0 = dist

        const aspect = lw / Math.max(1, lh)
        const fit = Math.min(1, aspect / REF_ASPECT)
        const f = (1 / Math.tan(fov / 2)) * fit * (clamp(s.scale, 10, 200) / 100)
        const near = Math.max(0.5, dist - 40), far = dist + 60
        proj.fill(0)
        proj[0] = f / aspect
        proj[5] = f
        proj[10] = (far + near) / (near - far)
        proj[11] = -1
        proj[14] = (2 * far * near) / (near - far)

        // Placement in the picture plane: roll about the content centre, then shift.
        const P = s.placement
        const ang = clamp(P.angle, -180, 180) * DEG
        const ca = Math.cos(ang), sa = Math.sin(ang)
        // clip' = post · clip: x' = ca x + sa/asp y + sx w, y' = -sa asp x + ca y + sy w.
        // The shift sits in the w column, so it is an exact NDC offset (a lens shift).
        post.fill(0)
        post[0] = ca
        post[1] = -sa * aspect
        post[4] = sa / aspect
        post[5] = ca
        post[10] = 1
        post[12] = (2 * clamp(P.x, -50, 50)) / 100
        post[13] = (-2 * clamp(P.y, -50, 50)) / 100
        post[15] = 1
        mul4(tmpM, proj, view)
        mul4(VP, post, tmpM)

        // Tilt: lean the plant about the camera's right axis through the target.
        const tilt = -clamp(P.tilt, -90, 90) * DEG
        const rx = Math.cos(yw), rz = -Math.sin(yw) // camera right (horizontal)
        const c = Math.cos(tilt), sn = Math.sin(tilt), t1 = 1 - c
        // Rodrigues about (rx, 0, rz); positive tips the top away from the viewer.
        const m00 = c + rx * rx * t1, m01 = -rz * sn, m02 = rx * rz * t1
        const m10 = rz * sn, m11 = c, m12 = -rx * sn
        const m20 = rz * rx * t1, m21 = rx * sn, m22 = c + rz * rz * t1
        M[0] = m00; M[1] = m10; M[2] = m20; M[3] = 0
        M[4] = m01; M[5] = m11; M[6] = m21; M[7] = 0
        M[8] = m02; M[9] = m12; M[10] = m22; M[11] = 0
        M[12] = tx - (m00 * tx + m01 * ty + m02 * tz)
        M[13] = ty - (m10 * tx + m11 * ty + m12 * tz)
        M[14] = tz - (m20 * tx + m21 * ty + m22 * tz)
        M[15] = 1

        // The scene target covers the whole cell grid (a little past the canvas);
        // remap canvas NDC onto it.
        const Gw = cols * cw, Gh = rows * ch
        const kx = Wd / Gw, ky = Hd / Gh
        tmpM.fill(0)
        tmpM[0] = kx
        tmpM[5] = ky
        tmpM[10] = 1
        tmpM[15] = 1
        tmpM[12] = kx - 1
        tmpM[13] = 1 - ky
        mul4(VPf, tmpM, VP)
    }

    /** World point → reference px (x, y) and in-front flag. */
    function project(x: number, y: number, z: number, out: Float64Array) {
        const wx = M[0] * x + M[4] * y + M[8] * z + M[12]
        const wy = M[1] * x + M[5] * y + M[9] * z + M[13]
        const wz = M[2] * x + M[6] * y + M[10] * z + M[14]
        const cx = VP[0] * wx + VP[4] * wy + VP[8] * wz + VP[12]
        const cy = VP[1] * wx + VP[5] * wy + VP[9] * wz + VP[13]
        const cwv = VP[3] * wx + VP[7] * wy + VP[11] * wz + VP[15]
        const w = Math.abs(cwv) < 1e-6 ? 1e-6 : cwv
        const sx = ((cx / w) * 0.5 + 0.5) * lw
        const sy = (0.5 - (cy / w) * 0.5) * lh
        out[0] = (sx - ox) / k
        out[1] = (sy - oy) / k
        out[2] = cwv > 0 ? 1 : 0
    }

    // ---- frame

    function step(dt: number, s: Settings) {
        if (!reduce) clk += dt
        if (!entStarted) {
            delayLeft -= dt
            if (delayLeft <= 0) entStarted = true
        }
        const dur = Math.max(1, s.entrance.duration)
        if (entStarted && entT < ENTRY_REF) entT = Math.min(ENTRY_REF, entT + (dt * ENTRY_REF) / dur)
        if (rebloom >= 0) {
            rebloom += dt
            if (rebloom > REBLOOM_S) rebloom = -1
        }
        // Pointer: read the rect once per frame, only when something moved.
        if (ptr.moved) {
            ptr.moved = false
            if (rectN++ % 30 === 0 || ptr.down) {
                const r = root.getBoundingClientRect()
                rectW = r.width || 1
                rectH = r.height || 1
                rectL = r.left
                rectT = r.top
                shown = lw > 0 ? rectW / lw : 1
            }
            ptr.u = (ptr.cx - rectL) / rectW
            ptr.v = (ptr.cy - rectT) / rectH
        }
        const P = s.pointer
        const on = ptr.has && P.light > 0 && !ptr.dragging
        const ke = 1 - Math.exp(-dt / 0.06)
        ptr.su += (ptr.u - ptr.su) * ke
        ptr.sv += (ptr.v - ptr.sv) * ke
        ptr.amt += ((on ? 1 : 0) - ptr.amt) * (1 - Math.exp(-dt / 0.18))
        if (Math.abs(ptr.amt - (on ? 1 : 0)) < 0.002) ptr.amt = on ? 1 : 0
        // The X/Y readout follows the pointer whether or not the light is on.
        ptr.inside += ((ptr.has ? 1 : 0) - ptr.inside) * (1 - Math.exp(-dt / 0.18))
        if (Math.abs(ptr.inside - (ptr.has ? 1 : 0)) < 0.002) ptr.inside = ptr.has ? 1 : 0
        // Drag turns the plant; let go and it drifts home.
        if (!ptr.dragging) {
            const kk = 9, dmp = 2 * Math.sqrt(kk) * 0.9
            yawV += (-kk * yaw - dmp * yawV) * dt
            pitchV += (-kk * pitch - dmp * pitchV) * dt
            yaw += yawV * dt
            pitch += pitchV * dt
            if (Math.abs(yaw) < 1e-4 && Math.abs(yawV) < 1e-4) { yaw = 0; yawV = 0 }
            if (Math.abs(pitch) < 1e-4 && Math.abs(pitchV) < 1e-4) { pitch = 0; pitchV = 0 }
        }
        if (!reduce) turnA += (s.motion.turn / 10) * 0.35 * dt
        const sw = reduce ? 0 : s.motion.sway / 10
        bendX = sw * 0.32 * Math.sin(clk * 0.53) + sw * 0.12 * Math.sin(clk * 1.27 + 1)
        bendZ = sw * 0.22 * Math.sin(clk * 0.41 + 2)
    }

    function blurPass(bu: Record<string, WebGLUniformLocation | null>, src: Target, dst: Target, sx: number, sy: number) {
        const g = gl as WebGL2RenderingContext
        g.bindFramebuffer(g.FRAMEBUFFER, dst.fbo)
        g.viewport(0, 0, dst.w, dst.h)
        g.bindTexture(g.TEXTURE_2D, src.tex)
        g.uniform2f(bu.uOut, dst.w, dst.h)
        g.uniform2f(bu.uStep, sx, sy)
        g.drawArrays(g.TRIANGLES, 0, 3)
    }

    function draw(s: Settings) {
        const g = gl
        const tl = timeline(s.entrance.animate && !reduce ? entT : ENTRY_REF, clamp(Math.round(s.flowers), 1, 3), TL)
        generate(tl, s)
        matrices(tl, s)
        if (g && sceneP && cellP && blurP && finalP && sceneFbo && cells && g1a && g1b && g2a && g2b && atlasTex) {
            const C = s.colors
            const A = s.advanced
            // -- scene
            g.bindVertexArray(vao)
            g.bindBuffer(g.ARRAY_BUFFER, vbo)
            g.bufferSubData(g.ARRAY_BUFFER, 0, verts, 0, nv * STRIDE)
            g.bindFramebuffer(g.FRAMEBUFFER, sceneFbo)
            g.drawBuffers(DB2)
            g.viewport(0, 0, cols * 2, rows * 2)
            g.clearBufferfv(g.COLOR, 0, ZERO4)
            g.clearBufferfv(g.COLOR, 1, ZERO4)
            g.clearDepth(1)
            g.clear(g.DEPTH_BUFFER_BIT)
            g.enable(g.DEPTH_TEST)
            g.disable(g.CULL_FACE)
            g.disable(g.BLEND)
            g.useProgram(sceneP.p)
            const u = sceneP.u
            g.uniformMatrix4fv(u.uVP, false, VPf)
            g.uniformMatrix4fv(u.uM, false, M)
            g.uniform2f(u.uFbo, cols, rows)
            g.uniform3f(u.uEye, eye[0], eye[1], eye[2])
            // Key light from the upper front left, turning with the camera.
            const kx = -0.35, ky = 0.8, kz = 0.55
            const lk = Math.hypot(kx, ky, kz)
            g.uniform3f(u.uKey, kx / lk, ky / lk, kz / lk)
            g.uniform3fv(u.uPetal, rgbOf(C.petal))
            g.uniform3fv(u.uHigh, rgbOf(C.highlight))
            g.uniform3fv(u.uRim, rgbOf(C.rim))
            g.uniform3fv(u.uStem, rgbOf(C.stem))
            const Gw = cols * cw, Gh = rows * ch
            g.uniform2f(u.uPtr, ((ptr.su * Wd) / Gw) * cols * 2, (1 - (ptr.sv * Hd) / Gh) * rows * 2)
            g.uniform2f(u.uFboPx, cw / 2, ch / 2)
            const reach = Math.max(10, A.reach * k * D)
            g.uniform1f(u.uPtrAmt, ptr.amt * (s.pointer.light / 10) * 1.2)
            g.uniform1f(u.uPtrR, reach)
            g.uniform1f(u.uDepth0, depth0)
            g.uniform1f(u.uGain, SCENE_GAIN)
            g.uniform1f(u.uExpo, Math.max(0, A.exposure))
            g.drawElements(g.TRIANGLES, idxCount, g.UNSIGNED_SHORT, 0)
            g.disable(g.DEPTH_TEST)
            g.bindVertexArray(quadVao)

            // -- cells
            g.bindFramebuffer(g.FRAMEBUFFER, cells.fbo)
            g.drawBuffers(DB1)
            g.viewport(0, 0, cols, rows)
            g.useProgram(cellP.p)
            const cu = cellP.u
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, sceneTex[0])
            g.activeTexture(g.TEXTURE1)
            g.bindTexture(g.TEXTURE_2D, sceneTex[1])
            g.activeTexture(g.TEXTURE2)
            g.bindTexture(g.TEXTURE_2D, g1b.tex)
            g.uniform1i(cu.uS0, 0)
            g.uniform1i(cu.uS1, 1)
            g.uniform1i(cu.uHalo, 2)
            g.uniform2i(cu.uGrid, cols, rows)
            g.uniform1f(cu.uTime, clk)
            g.uniform1f(cu.uShim, reduce ? 0 : (s.look.shimmer / 10) * 3.2)
            g.uniform1f(cu.uDust, reduce ? 0 : s.look.dust)
            g.uniform1f(cu.uEdgeD, Math.max(0.01, A.edgeDepth))
            g.uniform1f(cu.uCellAsp, cw / ch)
            g.uniform1f(cu.uGain, SCENE_GAIN)
            g.uniform2f(cu.uPtrC, (ptr.su * Wd) / cw, rows - (ptr.sv * Hd) / ch)
            g.uniform1f(cu.uPtrAmt, ptr.amt * (s.pointer.light / 10))
            g.uniform1f(cu.uPtrR, reach / ch)
            g.drawArrays(g.TRIANGLES, 0, 3)

            // -- glow at cell resolution
            g.useProgram(blurP.p)
            const bu = blurP.u
            g.activeTexture(g.TEXTURE0)
            g.uniform1i(bu.uSrc, 0)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
            blurPass(bu, cells, g1a, 0.9 / cols, 0)
            blurPass(bu, g1a, g1b, 0, 0.9 / rows)
            blurPass(bu, g1b, g2a, 2.2 / cols, 0)
            blurPass(bu, g2a, g2b, 0, 2.2 / rows)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST)

            // -- final
            g.bindFramebuffer(g.FRAMEBUFFER, null)
            g.viewport(0, 0, Wd, Hd)
            g.clearColor(0, 0, 0, 0)
            g.clear(g.COLOR_BUFFER_BIT)
            g.useProgram(finalP.p)
            const fu = finalP.u
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.activeTexture(g.TEXTURE1)
            g.bindTexture(g.TEXTURE_2D, atlasTex)
            g.activeTexture(g.TEXTURE2)
            g.bindTexture(g.TEXTURE_2D, g1b.tex)
            g.activeTexture(g.TEXTURE3)
            g.bindTexture(g.TEXTURE_2D, g2b.tex)
            g.uniform1i(fu.uCells, 0)
            g.uniform1i(fu.uAtlas, 1)
            g.uniform1i(fu.uG1, 2)
            g.uniform1i(fu.uG2, 3)
            g.uniform2i(fu.uGrid, cols, rows)
            g.uniform2i(fu.uCell, cw, ch)
            g.uniform2f(fu.uRes, Wd, Hd)
            g.uniform2f(fu.uGridPx, Gw, Gh)
            const gl0 = Math.max(0, s.look.glow) / 5
            g.uniform1f(fu.uGlowA, 0.36 * gl0)
            g.uniform1f(fu.uGlowB, 0.2 * gl0)
            g.uniform1i(fu.uSplit, Math.max(1, Math.round(D * 0.7)))
            g.drawArrays(g.TRIANGLES, 0, 3)
            g.bindVertexArray(null)
        }
        drawHud(s, tl)
        dirty = false
    }

    // ---- readouts

    function drawHud(s: Settings, tl: Timeline) {
        const c = hudCtx
        if (!c) return
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.clearRect(0, 0, Wd, Hd)
        const R = s.readouts
        // Without WebGL there is no plant to annotate.
        if (!R.show || !gl) return
        const f = s.font
        const size = Math.max(1, fontLen(f.fontSize, 0, num(DEFAULT_FONT.fontSize, 26), false))
        const spacing = fontLen(f.letterSpacing, size, 0, false)
        const lh = fontLen(f.lineHeight, size, size * 0.95, true)
        const tc = rgbOf(s.textColor)
        const sc = rgbOf(s.colors.stem)
        const tick = [lerp(tc[0], sc[0], 0.55), lerp(tc[1], sc[1], 0.55), lerp(tc[2], sc[2], 0.55)] as [number, number, number]
        c.setTransform(D * k, 0, 0, D * k, D * ox, D * oy)
        c.font = fontCss(f, size)
        c.textBaseline = "alphabetic"
        c.textAlign = "left"
        const lsCtx = c as unknown as { letterSpacing?: string }
        if ("letterSpacing" in c) lsCtx.letterSpacing = `${spacing}px`
        c.shadowColor = rgba(tc, 0.55)
        c.shadowBlur = 7 * k * D
        const text = (t: string, x: number, y: number, col: [number, number, number], a: number) => {
            if (a <= 0.004) return
            c.fillStyle = rgba(col, clamp(a, 0, 1))
            c.fillText(t, x, y)
        }

        const a = tl.hud
        const t = clk
        // Growth marks beside the main stem.
        const sg = tl.stem[0]
        if (sg > 0 && entT < 9 && s.entrance.animate && !reduce) {
            for (let i = 0; i < TICKS.length; i++) {
                const v = TICKS[i]
                if (sg < v) break
                const age = (sg - v) * 3.6 + Math.max(0, entT - 3.6)
                const al = clamp(1 - age / 2.6, 0, 1) * clamp((sg - v) * 30, 0, 1)
                bez(STEMS[0], 0, v, bo)
                const yy = bo[1] / 10
                project(bo[0] + bendX * yy * yy, bo[1], bo[2] + bendZ * yy * yy, proj2)
                text(v.toFixed(2), proj2[0] + 14, proj2[1] + size * 0.35, tick, al * 0.95)
            }
        }
        // Re-bloom marks beside the top flower.
        if (rebloom >= 0) {
            const rt = rebloom / REBLOOM_S
            project(anchors[A_F1C * 5], anchors[A_F1C * 5 + 1], anchors[A_F1C * 5 + 2], proj2)
            for (let i = 0; i < REBLOOM_TICKS.length; i++) {
                const on = clamp((rt - 0.2 - i * 0.1) * 8, 0, 1) * clamp((1 - rt) * 6, 0, 1)
                text(REBLOOM_TICKS[REBLOOM_TICKS.length - 1 - i].toFixed(2), proj2[0] + 22, proj2[1] - 95 + i * lh, tick, on * 0.9)
            }
        }

        // Tags hop between anchors.
        const nTags = clamp(Math.round(R.tags), 0, 3)
        while (tags.length > nTags) tags.shift()
        if (nTags > 0 && (t >= nextHop || tags.length < nTags)) {
            const cand: number[] = []
            for (let i = A_TAG0; i < tagAnchorN; i++) if (anchorOn[i]) cand.push(i)
            if (cand.length) {
                const pick = cand[Math.floor(rng() * cand.length)]
                if (tags.length >= nTags) tags.shift()
                tags.push({ anchor: pick, id: 2 + Math.floor(rng() * 198), born: t, a: anchors[pick * 5 + 3] })
            }
            nextHop = t + Math.max(0.5, R.every) / Math.max(1, nTags)
        }
        c.lineWidth = 1.6
        for (const tg of tags) {
            const i = tg.anchor
            project(anchors[i * 5], anchors[i * 5 + 1], anchors[i * 5 + 2], proj2)
            if (!proj2[2]) continue
            const age = t - tg.born
            const life = Math.max(0.5, R.every) * Math.max(1, nTags)
            const al = clamp(age * 5, 0, 1) * clamp((life - age) * 3, 0, 1)
            if (al <= 0) continue
            const x = proj2[0], y = proj2[1]
            const box = 46
            c.strokeStyle = rgba(tc, al * 0.85)
            c.beginPath()
            for (let q4 = 0; q4 < 4; q4++) {
                const sx = q4 & 1 ? 1 : -1, sy = q4 & 2 ? 1 : -1
                const cx = x + sx * box, cy = y + sy * box
                c.moveTo(cx, cy - sy * 9)
                c.lineTo(cx, cy)
                c.lineTo(cx - sx * 9, cy)
            }
            c.stroke()
            // dotted leader to the label
            const lx = x + box + 26, ly = y - box - 30
            c.fillStyle = rgba(tc, al * 0.8)
            for (let d = 0; d <= 6; d++) {
                const fx = lerp(x + box, lx - 4, d / 6), fy = lerp(y - box, ly + 8, d / 6)
                c.fillRect(fx - 1.2, fy - 1.2, 2.4, 2.4)
            }
            const prog = anchors[i * 5 + 4]
            const l1 = `#${tg.id}`
            const l2 = `${tg.a.toFixed(2)}/${prog.toFixed(2)}`
            const nCh = Math.floor(age * 38)
            text(l1.slice(0, nCh), lx, ly - lh, tc, al)
            text(l2.slice(0, Math.max(0, nCh - l1.length)), lx, ly, tc, al)
        }

        if (a <= 0) return
        // Pointer / head coordinates and the view angle.
        project(anchors[A_F1C * 5], anchors[A_F1C * 5 + 1], anchors[A_F1C * 5 + 2], proj2)
        const hx = proj2[0], hy = proj2[1]
        let X = -0.04 + bendX * 0.1, Y = 0.72
        if (ptr.inside > 0.01) {
            X = lerp(X, (ptr.su - 0.5) * 2, ptr.inside)
            Y = lerp(Y, 1 - ptr.sv, ptr.inside)
        }
        const fmt = (v: number) => (v < -0.005 ? "-" : "") + Math.abs(v).toFixed(2)
        text(`X ${fmt(X)} Y ${fmt(Y)}`, hx - 300, hy - 30, tc, a * 0.92)
        const theta = 88.6 + (yaw + turnA) / DEG + (reduce ? 0 : (s.motion.sway / 10) * 1.6 * Math.sin(clk * 0.37))
        const thetaS = `θ ${(((theta % 360) + 360) % 360).toFixed(1)}°`
        const tx0 = hx - 380, ty0 = hy + 52
        text(thetaS, tx0, ty0, tc, a * 0.92)
        c.fillStyle = rgba(tc, a * 0.75)
        const tw = c.measureText(thetaS).width
        for (let d = 0; d < 6; d++) c.fillRect(tx0 + tw + 10 + d * 11, ty0 - 2 + d * 3.4, 2.4, 2.4)
        // Lean of the stem at its base.
        project(anchors[A_BASE * 5], anchors[A_BASE * 5 + 1], anchors[A_BASE * 5 + 2], proj2)
        const lean = 3.0 + (bendX / 10) * 57.3 * 0.2
        text(`∠ ${lean.toFixed(1)}°`, proj2[0] + 20, Math.min(proj2[1], 1302), tc, a * 0.92)
        // Curvature near the second flower.
        if (anchorOn[A_F2C] && tl.bloom[1] > 0.5) {
            project(anchors[A_F2C * 5], anchors[A_F2C * 5 + 1], anchors[A_F2C * 5 + 2], proj2)
            const kap = 0.05 + Math.abs(bendX) * 0.08 + rebloomEnv() * 0.4
            text(`κ ${kap.toFixed(2)}`, proj2[0] - 40, proj2[1] + 95, tc, a * 0.9)
        }
    }

    // ---- loop

    function animating(s: Settings): boolean {
        if (reduce) return dirty || ptr.amt !== (ptr.has ? 1 : 0) || ptr.inside !== (ptr.has ? 1 : 0)
        const entering = s.entrance.animate && entT < ENTRY_REF
        const idle = s.motion.sway > 0 || s.motion.turn !== 0 || s.motion.breathe > 0 || s.look.shimmer > 0 || s.look.dust > 0 || (s.readouts.show && s.readouts.tags > 0)
        const moving = yaw !== 0 || pitch !== 0 || ptr.dragging || rebloom >= 0 || (ptr.amt !== 0 && ptr.amt !== 1) || (ptr.inside !== 0 && ptr.inside !== 1) || ptr.has
        return dirty || entering || idle || moving
    }

    function frame(now: number) {
        raf = 0
        if (!alive()) return
        if (prevNow) {
            const gap = now - prevNow
            gapEma += (Math.min(gap, 100) - gapEma) * 0.1
        }
        prevNow = now
        // Pace to 60 fps by accumulator, so 120/144 Hz screens draw every other tick.
        if (due && now < due - 3) {
            raf = requestAnimationFrame(frame)
            return
        }
        due = due && now - due < 40 ? due + FRAME_MS : now + FRAME_MS
        const dt = last ? Math.min(0.05, (now - last) / 1000) : FRAME_MS / 1000
        last = now
        const s = get()
        step(dt, s)
        const t0 = performance.now()
        draw(s)
        const cost = performance.now() - t0
        // Resolution ladder on sustained slow frames (ignoring shader warm-up).
        if (++warm > 30) {
            // Judge only clear trouble: a 30 Hz host (Framer's canvas) ticks at 33 ms and is fine.
            const slow = cost > 12 || gapEma > 40
            if (slow) { slowN++; fastN = 0 } else { fastN++; slowN = Math.max(0, slowN - 1) }
            if (slowN > 45 && q > 0.6) {
                q = Math.max(0.6, q * 0.85)
                slowN = 0
                buffers()
            } else if (fastN > 300 && q < 1 && gapEma < 24) {
                q = Math.min(1, q / 0.85)
                fastN = 0
                buffers()
            }
        }
        if (animating(s)) raf = requestAnimationFrame(frame)
        else last = 0
    }

    function wake() {
        if (raf || !alive() || !gl) return
        due = 0
        prevNow = 0
        raf = requestAnimationFrame(frame)
    }
    // ---- input
    const onMove = (e: PointerEvent) => {
        if (reduce) return
        if (ptr.has && e.clientX === ptr.cx && e.clientY === ptr.cy) return
        ptr.cx = e.clientX
        ptr.cy = e.clientY
        if (!ptr.has) {
            ptr.has = true
            rectN = 0
        }
        ptr.moved = true
        if (ptr.down) ptr.travel = Math.max(ptr.travel, Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy))
        if (ptr.down && get().pointer.drag) {
            const dx = e.clientX - ptr.px, dy = e.clientY - ptr.py
            ptr.travel = Math.max(ptr.travel, Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy))
            ptr.px = e.clientX
            ptr.py = e.clientY
            if (!ptr.dragging && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 6) ptr.dragging = true
            if (ptr.dragging) {
                const sc = 1 / Math.max(120, rectW)
                yaw += dx * sc * 3.2
                pitch = clamp(pitch + dy * sc * 1.2, -0.35, 0.35)
                yawV = (dx * sc * 3.2) / FRAME_MS * 1000
                pitchV = 0
            }
        }
        wake()
    }
    const onDown = (e: PointerEvent) => {
        if (reduce) return
        ptr.cx = e.clientX
        ptr.cy = e.clientY
        ptr.has = true
        ptr.moved = true
        ptr.down = true
        ptr.dragging = false
        ptr.sx = ptr.px = e.clientX
        ptr.sy = ptr.py = e.clientY
        ptr.t0 = performance.now()
        ptr.travel = 0
        rectN = 0
        wake()
    }
    const onUp = (e: PointerEvent) => {
        const wasDrag = ptr.dragging
        ptr.down = false
        ptr.dragging = false
        yawV = clamp(yawV, -6, 6)
        // A tap is a short press that stayed put; a drag (even with Drag off) is not one.
        if (!wasDrag && ptr.travel < 8 && performance.now() - ptr.t0 < 450 && get().pointer.tap && !reduce) {
            if (rebloom < 0 || rebloom > REBLOOM_S * 0.6) rebloom = 0
        }
        if (e.pointerType !== "mouse") onLeave()
        wake()
    }
    const onLeave = () => {
        ptr.has = false
        ptr.down = false
        ptr.dragging = false
        wake()
    }
    const onScroll = () => {
        if (!ptr.has) return
        rectN = 0
        ptr.moved = true
        wake()
    }
    const onPreference = () => {
        reduce = preference.matches
        if (reduce) {
            entT = ENTRY_REF
            ptr.has = false
            ptr.amt = ptr.inside = 0
        }
        dirty = true
        wake()
    }
    const onVis = () => wake()
    const onLost = (e: Event) => {
        e.preventDefault()
        lost = true
        if (raf) cancelAnimationFrame(raf)
        raf = 0
    }
    const onRestored = () => {
        lost = false
        if (init()) {
            buffers()
            wake()
        }
    }
    const onFonts = () => {
        dirty = true
        wake()
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointercancel", onLeave)
    win.addEventListener("scroll", onScroll, { passive: true, capture: true })
    preference.addEventListener("change", onPreference)
    doc.addEventListener("visibilitychange", onVis)
    doc.fonts?.addEventListener?.("loadingdone", onFonts)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    const ro = new ResizeObserver((entries) => {
        const r = entries[0].contentRect
        lw = r.width
        lh = r.height
        const b = root.getBoundingClientRect()
        rectW = b.width || 1
        rectH = b.height || 1
        rectL = b.left
        rectT = b.top
        shown = lw > 0 && b.width > 0 ? b.width / lw : 1
        buffers()
        dirty = true
        wake()
    })
    const io = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting
        if (onScreen) wake()
    })

    const s0 = get()
    delayLeft = s0.entrance.animate && !reduce ? Math.max(0, s0.entrance.delay) : 0
    entStarted = delayLeft <= 0
    entT = s0.entrance.animate && !reduce ? 0 : ENTRY_REF
    if (!init()) canvas.style.display = "none"
    let prevAnimate = s0.entrance.animate
    let prevFont = ""
    const loadFont = (s: Settings) => {
        const key = `${familyOf(s.font)}|${weightOf(s.font)}|${italicOf(s.font)}`
        if (key === prevFont) return
        prevFont = key
        const mine = ++fontsReady
        ensureFont(doc, s.font, () => {
            if (mine === fontsReady) onFonts()
        })
    }
    if (s0.readouts.show) loadFont(s0)
    ro.observe(root)
    io.observe(root)

    return {
        update() {
            const s = get()
            // Turning Animate on replays the opening so it can be seen while editing.
            if (s.entrance.animate && !prevAnimate && !reduce) {
                entT = 0
                entStarted = false
                delayLeft = Math.max(0, s.entrance.delay)
                tags.length = 0
            }
            if (!s.entrance.animate) entT = ENTRY_REF
            prevAnimate = s.entrance.animate
            if (s.readouts.show) loadFont(s)
            if (gl && lw > 0) {
                const gs = clamp(s.glyphSize, 3, 40)
                const nch = Math.max(4, Math.round(gs * k * D))
                const ncw = Math.max(3, Math.round(gs * clamp(s.advanced.glyphAspect, 0.4, 1.2) * k * D))
                if (nch !== ch || ncw !== cw) buffers()
                else {
                    const dpr = Math.min(s.advanced.maxDpr, win.devicePixelRatio || 1)
                    const want = Math.max(0.5, dpr * clamp(shown, 1, 2) * q)
                    if (Math.abs(want - D) > 0.01 && lw * lh * want * want <= 4.2e6) buffers()
                }
            }
            dirty = true
            wake()
        },
        dispose() {
            dead = true
            if (raf) cancelAnimationFrame(raf)
            raf = 0
            ro.disconnect()
            io.disconnect()
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerdown", onDown)
            root.removeEventListener("pointerup", onUp)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointercancel", onLeave)
            win.removeEventListener("scroll", onScroll, { capture: true })
            preference.removeEventListener("change", onPreference)
            doc.removeEventListener("visibilitychange", onVis)
            doc.fonts?.removeEventListener?.("loadingdone", onFonts)
            canvas.removeEventListener("webglcontextlost", onLost)
            canvas.removeEventListener("webglcontextrestored", onRestored)
            // Strict Mode remounts on the same canvas. Release our objects,
            // leaving the context available to the next engine.
            if (gl) {
                gl.useProgram(null)
                gl.deleteBuffer(vbo)
                gl.deleteBuffer(ibo)
                gl.deleteVertexArray(vao)
                gl.deleteVertexArray(quadVao)
                for (const prog of [sceneP, cellP, blurP, finalP]) if (prog) gl.deleteProgram(prog.p)
                gl.deleteFramebuffer(sceneFbo)
                for (const tex of sceneTex) gl.deleteTexture(tex)
                gl.deleteRenderbuffer(sceneDepth)
                for (const target of [cells, g1a, g1b, g2a, g2b]) dropTarget(target)
                gl.deleteTexture(atlasTex)
            }
            gl = null
        },
    }
}

// ---------------------------------------------------------------- component

export default function GlyphIris({
    background = "#000000",
    font,
    textColor = "#d9dde6",
    readouts,
    flowers = 3,
    scale = 100,
    glyphSize = 9.5,
    colors,
    look,
    placement,
    entrance,
    pointer,
    motion,
    advanced,
    style,
    onUnavailable,
}: GlyphIrisProps) {
    const settings: Settings = {
        background,
        font: { ...DEFAULT_FONT, ...font },
        textColor,
        readouts: { ...DEFAULT_READOUTS, ...readouts },
        flowers,
        scale,
        glyphSize,
        colors: { ...DEFAULT_COLORS, ...colors },
        look: { ...DEFAULT_LOOK, ...look },
        placement: { ...DEFAULT_PLACEMENT, ...placement },
        entrance: { ...DEFAULT_ENTRANCE, ...entrance },
        pointer: { ...DEFAULT_POINTER, ...pointer },
        motion: { ...DEFAULT_MOTION, ...motion },
        advanced: { ...DEFAULT_ADVANCED, ...advanced },
    }
    const sRef = useRef(settings)
    sRef.current = settings
    const key = JSON.stringify(settings)

    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const hudRef = useRef<HTMLCanvasElement>(null)
    const engine = useRef<Engine | null>(null)

    useEffect(() => {
        const root = rootRef.current, canvas = canvasRef.current, hud = hudRef.current
        if (!root || !canvas || !hud) return
        const e = createEngine({ root, canvas, hud }, () => sRef.current)
        engine.current = e
        if (canvas.style.display === "none") onUnavailable?.()
        return () => {
            e.dispose()
            engine.current = null
        }
    }, [])

    useEffect(() => {
        engine.current?.update()
    }, [key])

    const layer: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }
    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                aspectRatio: `${REF_W} / ${REF_H}`,
                overflow: "hidden",
                background,
                touchAction: "pan-y",
                userSelect: "none",
                WebkitUserSelect: "none",
                cursor: settings.pointer.drag ? "grab" : "default",
                ...style,
            }}
        >
            <canvas ref={canvasRef} style={layer} />
            <canvas ref={hudRef} style={layer} />
        </div>
    )
}
