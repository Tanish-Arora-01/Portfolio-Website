import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Trail } from "@react-three/drei";
import { useInView } from "framer-motion";
import * as THREE from "three";

/*
 * Lightweight 3D paper plane for the contact section.
 * - ~a dozen triangles, built in code (no model, no textures, no HDR download)
 * - renders only while the section is on screen; DPR capped
 * - flies around a DOM "flight zone" so it lines up with the layout
 * - reacts to the form: loops faster while sending, launches on success,
 *   wobbles on error
 */

const WINGSPAN_PX = 74;
const PLANE_WINGSPAN = 1.56; // local units, see geometry below

const easeInCubic = (t) => t * t * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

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

function Plane({ sectionRef, anchorRef, pointer, signal, loading, reduced }) {
  const group = useRef();
  const { wings, keel } = usePaperPlane();
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const anchor = useRef({ x: 0, y: 0, w: 300, h: 180 });
  const sim = useRef({
    mode: "idle",
    t0: 0,
    clock: 0,
    time: 0,
    roll: 0,
    lastSignal: null,
    from: new THREE.Vector3(),
    pos: new THREE.Vector3(),
    prev: new THREE.Vector3(),
    dir: new THREE.Vector3(0, 0, 1),
    started: false,
  });
  const tmp = useMemo(
    () => ({
      idle: new THREE.Vector3(),
      off: new THREE.Vector3(),
      ctrl: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      look: new THREE.Vector3(),
    }),
    []
  );

  // Measure the flight zone relative to the section (canvas covers the section).
  useEffect(() => {
    const measure = () => {
      const sec = sectionRef.current?.getBoundingClientRect();
      const a = anchorRef.current?.getBoundingClientRect();
      if (!sec || !a) return;
      anchor.current = {
        x: a.left - sec.left + a.width / 2,
        y: a.top - sec.top + a.height / 2,
        w: a.width,
        h: a.height,
      };
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (anchorRef.current) ro.observe(anchorRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sectionRef, anchorRef]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const s = sim.current;
    const dt = Math.min(delta, 1 / 20);
    s.clock += dt;
    if (!reduced) s.time += dt * (loading ? 2.4 : 1);

    // World units per CSS pixel on the z = 0 plane.
    const visibleH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const u = visibleH / size.height;
    const toWorld = (px, py, z, out) =>
      out.set((px - size.width / 2) * u, -(py - size.height / 2) * u, z);

    // React to form results.
    if (signal && signal.id !== s.lastSignal) {
      s.lastSignal = signal.id;
      if (!reduced) {
        s.mode = signal.type === "success" ? "launch" : "shake";
        s.t0 = s.clock;
        s.from.copy(s.pos);
      }
    }

    // Idle: figure-8 around the flight zone, nudged toward the pointer.
    const a = anchor.current;
    const t = s.time * 0.6;
    const px = pointer.current;
    const pull = px.active ? 0.08 : 0;
    const ix = a.x + Math.sin(t) * a.w * 0.34 + THREE.MathUtils.clamp((px.x - a.x) * pull, -60, 60);
    const iy = a.y + Math.sin(2 * t) * a.h * 0.24 + THREE.MathUtils.clamp((px.y - a.y) * pull, -40, 40);
    toWorld(ix, iy, Math.cos(t) * 1.1, tmp.idle);

    let extraRoll = 0;
    const k = s.clock - s.t0;
    switch (s.mode) {
      case "launch": {
        // Away to the top-right, toward the camera.
        toWorld(size.width + 260, -180, 3.5, tmp.off);
        const e = easeInCubic(clamp01(k / 1.1));
        s.pos.lerpVectors(s.from, tmp.off, e);
        s.pos.y += Math.sin(Math.PI * e) * 0.6;
        if (k >= 1.1) {
          s.mode = "away";
          s.t0 = s.clock;
        }
        break;
      }
      case "away": {
        toWorld(size.width + 260, -180, 3.5, s.pos);
        if (k >= 0.7) {
          s.mode = "return";
          s.t0 = s.clock;
          s.from.copy(s.pos);
        }
        break;
      }
      case "return": {
        // Swing back from far away (small, behind) into the loop.
        const e = easeOutCubic(clamp01(k / 2.2));
        toWorld(size.width * 0.15, -120, -9, tmp.ctrl);
        tmp.a.lerpVectors(s.from, tmp.ctrl, e);
        tmp.b.lerpVectors(tmp.ctrl, tmp.idle, e);
        s.pos.lerpVectors(tmp.a, tmp.b, e);
        if (k >= 2.2) s.mode = "idle";
        break;
      }
      case "shake": {
        s.pos.copy(tmp.idle);
        const f = 1 - clamp01(k / 0.8);
        extraRoll = Math.sin(k * 38) * 0.6 * f;
        s.pos.x += Math.sin(k * 45) * 0.06 * f;
        if (k >= 0.8) s.mode = "idle";
        break;
      }
      default:
        s.pos.copy(tmp.idle);
    }

    if (!s.started) {
      s.prev.copy(s.pos);
      s.started = true;
    }

    // Face the direction of travel and bank into turns.
    tmp.vel.subVectors(s.pos, s.prev);
    if (tmp.vel.lengthSq() > 1e-8) {
      tmp.vel.normalize();
      // Signed turn as seen by the camera -> bank angle.
      const turn = s.dir.x * tmp.vel.y - s.dir.y * tmp.vel.x;
      s.roll = THREE.MathUtils.lerp(s.roll, THREE.MathUtils.clamp(turn * 14, -0.9, 0.9), 0.08);
      s.dir.lerp(tmp.vel, 0.25).normalize();
    }
    g.position.copy(s.pos);
    tmp.look.copy(s.pos).add(s.dir);
    g.lookAt(tmp.look);
    g.rotateZ(s.roll + extraRoll);
    const wingspanPx = THREE.MathUtils.clamp(size.width * 0.075, WINGSPAN_PX, 120);
    g.scale.setScalar((wingspanPx * u) / PLANE_WINGSPAN);
    s.prev.copy(s.pos);
  });

  return (
    <Trail
      width={3}
      length={8}
      decay={1.1}
      color="#6366f1"
      attenuation={(w) => w * w}
    >
      <group ref={group}>
        <mesh geometry={wings}>
          <meshStandardMaterial color="#ffffff" roughness={0.5} side={THREE.DoubleSide} flatShading />
        </mesh>
        <mesh geometry={keel}>
          <meshStandardMaterial color="#6366f1" roughness={0.6} side={THREE.DoubleSide} flatShading />
        </mesh>
      </group>
    </Trail>
  );
}

const ContactScene = ({ sectionRef, anchorRef, signal, loading, reduced }) => {
  const wrapperRef = useRef(null);
  const inView = useInView(wrapperRef, { margin: "100px" });
  const pointer = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const onMove = (e) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      pointer.current.x = e.clientX - rect.left;
      pointer.current.y = e.clientY - rect.top;
      pointer.current.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [sectionRef]);

  return (
    <div ref={wrapperRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <Canvas
        frameloop={inView ? (reduced ? "demand" : "always") : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 12], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      >
        <hemisphereLight args={["#ffffff", "#a5b4fc", 1.4]} />
        <directionalLight position={[3, 6, 8]} intensity={1.6} />
        <Plane
          sectionRef={sectionRef}
          anchorRef={anchorRef}
          pointer={pointer}
          signal={signal}
          loading={loading}
          reduced={reduced}
        />
      </Canvas>
    </div>
  );
};

export default ContactScene;
