import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView } from "framer-motion";
import * as THREE from "three";

/*
 * Lightweight 3D paper plane for the contact section.
 * - ~a dozen triangles, built in code (no model, no textures, no HDR download)
 * - renders only while the section is on screen; DPR capped
 * - glides after the mouse with smooth, damped motion,
 *   noses toward where it is going and banks gently into turns
 * - on touch screens a tap on empty space calls it over for a moment
 * - with no mouse over the section it drifts lazily
 *   around its spot in the layout
 * - leaves a thin dashed flight path that fades out
 */

const PLANE_WINGSPAN = 1.56; // local units, see geometry below
const FOLLOW_RATE = 3; // how quickly the plane closes in on its target (1/s)
const TURN_RATE = 4; // how quickly it turns to face its heading (1/s)
const CURSOR_GAP = 48; // px: hang back from the cursor instead of sitting on it
const STEER_DIST = 14; // px: closer than this, level out and keep facing the same side

const TRAIL_MAX = 60; // points kept
const TRAIL_STEP = 5; // px between recorded points
const TRAIL_LIFE = 1.4; // s a point stays visible
const TRAIL_RGB = [0.388, 0.4, 0.945]; // #6366f1

const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function usePaperPlane() {
  return useMemo(() => {
    const N = [0, 0, 1.2]; // nose (+Z is forward)
    const WL = [-0.78, 0.07, -0.62];
    const WR = [0.78, 0.07, -0.62];
    const T = [0, 0.02, -0.52];
    const K = [0, -0.3, -0.58]; // keel
    const wings = new THREE.BufferGeometry();
    wings.setAttribute("position", new THREE.Float32BufferAttribute([...N, ...WL, ...T, ...N, ...T, ...WR], 3));
    wings.computeVertexNormals();
    const keel = new THREE.BufferGeometry();
    keel.setAttribute("position", new THREE.Float32BufferAttribute([...N, ...T, ...K], 3));
    keel.computeVertexNormals();
    return { wings, keel };
  }, []);
}

function useTrailLine() {
  return useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array((TRAIL_MAX + 1) * 3), 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array((TRAIL_MAX + 1) * 4), 4));
    geometry.setDrawRange(0, 0);
    const material = new THREE.LineDashedMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      dashSize: 0.1,
      gapSize: 0.08,
    });
    const line = new THREE.Line(geometry, material);
    line.frustumCulled = false;
    line.renderOrder = -1;
    return line;
  }, []);
}

function Plane({ sectionRef, anchorRef, pointer, reduced }) {
  const group = useRef();
  const { wings, keel } = usePaperPlane();
  const trailLine = useTrailLine();
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  // All positions in section-relative CSS pixels.
  const sim = useRef({
    ready: false,
    x: 0,
    y: 0,
    heading: 0, // screen angle of travel, radians (0 = right, + = up)
    facing: 1, // 1 = right, -1 = left: which way it levels out when it arrives
    roll: 0,
    time: 0,
    trail: [], // { x, y, t }
  });
  const tmp = useMemo(
    () => ({ look: new THREE.Vector3(), dir: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0.8).normalize() }),
    []
  );

  useEffect(
    () => () => {
      trailLine.geometry.dispose();
      trailLine.material.dispose();
    },
    [trailLine]
  );

  useFrame((state, delta) => {
    const g = group.current;
    const section = sectionRef.current;
    if (!g || !section) return;
    const s = sim.current;
    const dt = Math.min(delta, 1 / 30);
    s.time += dt;

    // Home spot: the empty zone in the layout (measured live, it moves with scroll/resize).
    const sec = section.getBoundingClientRect();
    const zone = anchorRef.current?.getBoundingClientRect();
    const homeX = zone ? zone.left - sec.left + zone.width / 2 : size.width * 0.25;
    const homeY = zone ? zone.top - sec.top + zone.height / 2 : size.height * 0.6;

    if (!s.ready) {
      s.x = homeX;
      s.y = homeY;
      s.ready = true;
    }

    // Target: just behind the cursor while it is over the section, otherwise home.
    const p = pointer.current;
    const px = p.clientX - sec.left;
    const py = p.clientY - sec.top;
    const inside = p.active && px >= 0 && py >= 0 && px <= sec.width && py <= sec.height;
    // Touch: a tap sends the plane to that spot for a moment (section coordinates,
    // so it stays put while the page scrolls), then it drifts home again.
    const tap = !inside && p.tap && performance.now() < p.tap.until ? p.tap : null;
    const aimX = inside ? px : tap?.x;
    const aimY = inside ? py : tap?.y;
    // At home it drifts lazily around the empty zone (touch screens stay here).
    const drift = reduced ? 0 : 1;
    let tx = homeX + Math.sin(s.time * 0.45) * (zone ? zone.width : 200) * 0.18 * drift;
    let ty = homeY + Math.sin(s.time * 0.9) * (zone ? zone.height : 120) * 0.12 * drift;
    if (inside || tap) {
      const ddx = aimX - s.x;
      const ddy = aimY - s.y;
      const d = Math.hypot(ddx, ddy);
      if (d > CURSOR_GAP) {
        tx = aimX - (ddx / d) * CURSOR_GAP;
        ty = aimY - (ddy / d) * CURSOR_GAP;
      } else {
        tx = s.x;
        ty = s.y;
      }
    }

    // Steer from where it is going (not frame-to-frame velocity, which jitters).
    const toX = tx - s.x;
    const toY = ty - s.y;
    const remaining = Math.hypot(toX, toY);
    let want;
    if (remaining > STEER_DIST) {
      want = Math.atan2(-toY, toX); // screen y grows downward
      if (Math.abs(toX) > STEER_DIST) s.facing = toX > 0 ? 1 : -1;
    } else {
      want = s.facing > 0 ? 0 : Math.PI;
    }
    // Keep the nose within ~70° of level so it never flips belly-up.
    const base = s.facing > 0 ? 0 : Math.PI;
    const limit = 1.2;
    want = base + THREE.MathUtils.clamp(wrapAngle(want - base), -limit, limit);
    const diff = wrapAngle(want - s.heading);
    s.heading = wrapAngle(s.heading + diff * damp(TURN_RATE, dt));

    // Smooth exponential chase: never overshoots.
    const k = damp(FOLLOW_RATE, dt);
    s.x += toX * k;
    s.y += toY * k;

    // Bank toward the turn that is still to come (smooth, from the angle not its rate).
    const bankTarget = THREE.MathUtils.clamp(diff * 0.5, -0.5, 0.5);
    s.roll += (bankTarget - s.roll) * damp(5, dt);

    // Slow, small hover so it feels airborne (none with reduced motion).
    const bob = reduced ? 0 : Math.sin(s.time * 1.6) * 4;
    const y = s.y + bob;

    // Pixels -> world on the z = 0 plane.
    const visibleH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const u = visibleH / size.height;
    const toWorldX = (x) => (x - size.width / 2) * u;
    const toWorldY = (yy) => -(yy - size.height / 2) * u;

    g.position.set(toWorldX(s.x), toWorldY(y), 0);
    // Nose along the heading, tipped toward the camera and wings tilted to face it
    // so the plane reads in 3D even when flying level.
    const ch = Math.cos(s.heading);
    const sh = Math.sin(s.heading);
    tmp.dir.set(ch, sh, 0.5).normalize();
    tmp.look.copy(g.position).add(tmp.dir);
    g.up.copy(tmp.up);
    g.lookAt(tmp.look);
    g.rotateZ(s.facing > 0 ? -s.roll : s.roll);

    const wingspanPx = THREE.MathUtils.clamp(size.width * 0.06, 56, 92);
    g.scale.setScalar((wingspanPx * u) / PLANE_WINGSPAN);

    // ---- Flight path: points from the tail, recorded by distance, faded by age.
    const tailPx = wingspanPx * 0.42;
    // Recorded without the hover bob (so hovering in place doesn't scribble),
    // the bob is applied to the whole path when drawn.
    const tailX = s.x - ch * tailPx;
    const tailY = s.y + sh * tailPx;
    const trail = s.trail;
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(tailX - last.x, tailY - last.y) > TRAIL_STEP) {
      trail.push({ x: tailX, y: tailY, t: s.time });
      if (trail.length > TRAIL_MAX) trail.shift();
    }
    while (trail.length && s.time - trail[0].t > TRAIL_LIFE) trail.shift();

    const pos = trailLine.geometry.attributes.position.array;
    const col = trailLine.geometry.attributes.color.array;
    const n = trail.length;
    for (let i = 0; i <= n; i++) {
      // Last vertex is the live tail so the line stays attached to the plane.
      const pt = i < n ? trail[i] : { x: tailX, y: tailY, t: s.time };
      pos[i * 3] = toWorldX(pt.x);
      pos[i * 3 + 1] = toWorldY(pt.y + bob);
      pos[i * 3 + 2] = -0.05;
      const life = 1 - (s.time - pt.t) / TRAIL_LIFE;
      const fade = Math.max(0, life) * (n ? i / n : 0);
      col[i * 4] = TRAIL_RGB[0];
      col[i * 4 + 1] = TRAIL_RGB[1];
      col[i * 4 + 2] = TRAIL_RGB[2];
      col[i * 4 + 3] = fade * 0.75;
    }
    trailLine.geometry.setDrawRange(0, n > 0 ? n + 1 : 0);
    trailLine.geometry.attributes.position.needsUpdate = true;
    trailLine.geometry.attributes.color.needsUpdate = true;
    trailLine.computeLineDistances();
    trailLine.material.dashSize = 7 * u;
    trailLine.material.gapSize = 6 * u;
  });

  return (
    <>
      <primitive object={trailLine} />
      <group ref={group}>
        <mesh geometry={wings}>
          <meshStandardMaterial color="#ffffff" roughness={0.5} side={THREE.DoubleSide} flatShading />
        </mesh>
        <mesh geometry={keel}>
          <meshStandardMaterial color="#6366f1" roughness={0.6} side={THREE.DoubleSide} flatShading />
        </mesh>
      </group>
    </>
  );
}

const TAP_HOLD = 2600; // ms the plane stays at a tapped spot
const TAP_SLOP = 10; // px a finger may move and still count as a tap
const INTERACTIVE = "a, button, input, textarea, select, label, [role='button']";

const ContactScene = ({ sectionRef, anchorRef, reduced }) => {
  const wrapperRef = useRef(null);
  const inView = useInView(wrapperRef, { margin: "100px" });
  const pointer = useRef({ clientX: 0, clientY: 0, active: false, tap: null });

  // Touch screens have no cursor to follow: a tap on empty space calls the
  // plane over instead. Scrolls and taps on fields or buttons are ignored.
  useEffect(() => {
    let down = null;
    const onDown = (e) => {
      if (e.pointerType !== "touch") return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, target: e.target };
    };
    const onUp = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const start = down;
      down = null;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (moved > TAP_SLOP || e.timeStamp - start.t > 500) return;
      if (start.target instanceof Element && start.target.closest(INTERACTIVE)) return;
      const sec = sectionRef.current?.getBoundingClientRect();
      if (!sec) return;
      const x = e.clientX - sec.left;
      const y = e.clientY - sec.top;
      if (x < 0 || y < 0 || x > sec.width || y > sec.height) return;
      pointer.current.tap = { x, y, until: performance.now() + TAP_HOLD };
    };
    const onCancel = () => {
      down = null;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, [sectionRef]);

  useEffect(() => {
    // Mouse and pen arrive as pointer events; coordinates stay in
    // viewport space so scrolling with a still mouse is handled per frame.
    const onMove = (e) => {
      // Touch: don't chase taps (the plane would sit on the text being read).
      if (e.pointerType === "touch") {
        pointer.current.active = false;
        return;
      }
      pointer.current.clientX = e.clientX;
      pointer.current.clientY = e.clientY;
      pointer.current.active = true;
    };
    const onLeave = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      <Canvas
        frameloop={inView ? "always" : "never"}
        // R3F gives its container `pointer-events: auto`; this layer sits above the
        // form, so let every click and tap fall through to the page.
        style={{ pointerEvents: "none" }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 12], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      >
        <hemisphereLight args={["#ffffff", "#a5b4fc", 1.4]} />
        <directionalLight position={[3, 6, 8]} intensity={1.6} />
        <Plane sectionRef={sectionRef} anchorRef={anchorRef} pointer={pointer} reduced={reduced} />
      </Canvas>
    </div>
  );
};

export default ContactScene;
