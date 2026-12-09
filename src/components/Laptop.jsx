import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  useGLTF,
  useAnimations,
} from "@react-three/drei";
import * as THREE from "three";
import { createTerminal } from "./laptopTerminal";

/*
 * Scroll choreography, as fractions of the pinned hero track (0 → 1).
 *  - 0 → CENTER_END: laptop slides from the right half to the middle and stops floating
 *  - DIVE_START → DIVE_END: camera travels into the display until it fills the viewport
 *  - WALLPAPER_FADE: the wallpaper fades, revealing the website "inside" the screen
 */
const CENTER_END = 0.28;
const DIVE_START = 0.1;
const DIVE_END = 0.86;
const WALLPAPER_FADE = [0.42, 0.6];
// < 1 pushes the bezel just past the viewport edges once the dive finishes.
const SCREEN_COVER = 0.9;
// The laptop originally lived in an 820px tall canvas; keep that resting size.
const REST_CANVAS_HEIGHT = 820;
// Laptop width on screen relative to the canvas height at rest (k = 1).
const REST_WIDTH_RATIO = 0.62;
const REST_HEIGHT_RATIO = 0.6;
// Portrait tablets: the intro text ends around here; keep clear of the scroll cue.
const PORTRAIT_TEXT_BOTTOM = 530;
const PORTRAIT_CUE_SPACE = 100;
const SCREEN_MESH = "Object_7";
// How far the flattened display sits in front of its front-most corner, as a
// fraction of its width (about 1/1000: invisible, but clear of the glass).
const DISPLAY_LIFT = 0.001;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = THREE.MathUtils.lerp;

// Scratch objects reused every frame.
const _center = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _up = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _target = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _proj = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const AXES = ["x", "y", "z"];

/*
 * The model's display quad is slightly bent: two corners sit a hair behind
 * the others, right on the black glass panel behind the display. Around the
 * bottom-right corner the glass wins the depth test and shows as a ragged
 * black wedge. Lay all four corners on the front-most one's plane, plus a
 * margin far too small to see but enough to clear the glass.
 */
function flattenDisplay(geometry) {
  if (geometry.userData.flattened) return;
  const pos = geometry.attributes.position;
  const nor = geometry.attributes.normal;
  if (!pos || !nor) return;
  // Facing direction from the vertex normals (they point out of the display).
  const n = [nor.getX(0), nor.getY(0), nor.getZ(0)];
  const axis = [0, 1, 2].reduce((best, i) => (Math.abs(n[i]) > Math.abs(n[best]) ? i : best), 0);
  const dir = Math.sign(n[axis]) || 1;
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new THREE.Vector3());
  const width = Math.max(size.x, size.y, size.z);
  let front = -Infinity;
  for (let i = 0; i < pos.count; i++) front = Math.max(front, pos.getComponent(i, axis) * dir);
  const plane = (front + width * DISPLAY_LIFT) * dir;
  for (let i = 0; i < pos.count; i++) pos.setComponent(i, axis, plane);
  pos.needsUpdate = true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.userData.flattened = true;
}

function MacBookModel({ progress, screenContentRef, reduceMotion, pointer, onReady }) {
  const { scene, animations } = useGLTF("/macbook.glb");
  const { actions, names } = useAnimations(animations, scene);
  const groupRef = useRef();
  const rig = useRef(null);
  const camera = useThree((s) => s.camera);

  // The display shows a live terminal that types once the lid is open.
  const terminal = useMemo(() => createTerminal({ reduceMotion }), [reduceMotion]);
  useEffect(() => () => terminal.dispose(), [terminal]);
  const screenTexture = terminal.texture;

  useEffect(() => {
    let screen = null;

    scene.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = false;
      child.receiveShadow = false;

      if (child.material && child.name !== "screen-portal") {
        child.material.polygonOffset = false;
        child.material.precision = "mediump";
        child.material.envMapIntensity = 1.0;
        child.material.needsUpdate = true;
      }

      if (child.name === SCREEN_MESH) screen = child;
    });

    if (screen) {
      // Own material so the wallpaper can fade without touching other meshes.
      if (!screen.userData.scrollMaterial) {
        screen.material = screen.material.clone();
        screen.userData.scrollMaterial = true;
      }
      const mat = screen.material;
      // Behave like a backlit display: the image comes only from emission,
      // with just a faint glass reflection on top.
      mat.map = null;
      mat.color = new THREE.Color(0x000000);
      mat.emissiveMap = screenTexture;
      mat.emissive = new THREE.Color(0xffffff);
      mat.emissiveIntensity = 1;
      mat.envMapIntensity = 0.15;
      mat.transparent = true;
      mat.needsUpdate = true;

      // Depth-only copy of the display: it hides whatever is behind the screen
      // without drawing colour, so the transparent canvas lets the page behind
      // it show through. That is what puts the website "inside" the laptop.
      if (!screen.getObjectByName("screen-portal")) {
        const portal = new THREE.Mesh(
          screen.geometry,
          new THREE.MeshBasicMaterial({ colorWrite: false })
        );
        portal.name = "screen-portal";
        portal.renderOrder = -1;
        screen.add(portal);
      }

      flattenDisplay(screen.geometry);

      // Work out the display's axes from its geometry: thinnest = normal,
      // longest = width, the remaining one = height.
      if (!screen.geometry.boundingBox) screen.geometry.computeBoundingBox();
      const box = screen.geometry.boundingBox;
      const size = box.getSize(new THREE.Vector3());
      const order = [0, 1, 2].sort((a, b) => size.getComponent(a) - size.getComponent(b));
      const [nAxis, hAxis, wAxis] = order;
      const axisVec = (i) => new THREE.Vector3().setComponent(i, 1);

      rig.current = {
        ...(rig.current || {}),
        screen,
        mat,
        localCenter: box.getCenter(new THREE.Vector3()),
        localNormal: axisVec(nAxis),
        localUp: axisVec(hAxis),
        localW: size.getComponent(wAxis),
        localH: size.getComponent(hAxis),
        wAxis: AXES[wAxis],
        hAxis: AXES[hAxis],
      };
    }

    // Resting camera framing (same as the original static hero).
    const bounds = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    const cameraZ = Math.abs(maxDim / Math.sin(fov / 2));
    const startPos = new THREE.Vector3(center.x, center.y * 0.6, cameraZ * 0.85);

    if (!rig.current) rig.current = {};
    rig.current.startPos = startPos;
    rig.current.startTarget = center.clone();
    camera.position.copy(startPos);
    onReady?.();
    camera.lookAt(center);

    const action = actions[names[0]];
    if (action) {
      // The clip opens the lid and then closes it again; stop at the widest point.
      let openTime = action.getClip().duration;
      const lidTrack = action.getClip().tracks.find((tr) => tr.name.endsWith(".quaternion"));
      if (lidTrack) {
        let maxAngle = -1;
        for (let i = 0; i < lidTrack.times.length; i++) {
          const angle = Math.acos(Math.min(1, Math.abs(lidTrack.values[i * 4 + 3])));
          if (angle > maxAngle) {
            maxAngle = angle;
            openTime = lidTrack.times[i];
          }
        }
      }
      rig.current.openTime = openTime;

      action.reset().fadeIn(0.5).play();
      action.clampWhenFinished = true;
      action.setLoop(THREE.LoopOnce, 1);
    }
    // Start typing once the lid is most of the way open.
    terminal.start((rig.current.openTime ?? 1) * 700);
  }, [actions, names, scene, camera, screenTexture, onReady, terminal]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const r = rig.current;
    if (!group || !r || !r.screen || !r.startPos) return;

    const t = state.clock.getElapsedTime();
    const p = clamp01(progress.get());
    const settle = smoothstep(0, CENTER_END, p);
    const dive = easeInOutCubic(clamp01((p - DIVE_START) / (DIVE_END - DIVE_START)));
    // Idle motion fades so the screen is still for the dive (none at all with reduced motion).
    const calm = reduceMotion ? 0 : 1 - settle;

    // Mouse parallax (replaces drag-to-rotate, the canvas no longer takes pointer input).
    const ease = 1 - Math.exp(-delta * 4);
    pointer.current.sx += (pointer.current.x - pointer.current.sx) * ease;
    pointer.current.sy += (pointer.current.y - pointer.current.sy) * ease;

    // 1. VERTICAL TILT (X-AXIS)
    group.rotation.x =
      Math.PI / 5 + (Math.cos(t / 2) / 10 + pointer.current.sy * 0.08) * calm;

    // 2. FLOAT POSITION (Y-AXIS)
    group.position.y = -1.25 + Math.sin(t) * 0.15 * calm;

    // 3. ROTATION ANGLE (Y-AXIS / LEFT-RIGHT), with the intro turn while the lid opens
    const action = actions[names[0]];
    const startRotation = (-1 * Math.PI) / 10;
    const idleRotation = Math.sin(t * 0.3) * 0.08 + pointer.current.sx * 0.18;
    let rotY = idleRotation;
    if (action && r.openTime) {
      if (action.time >= r.openTime) {
        // Hold the lid fully open.
        action.time = r.openTime;
        action.paused = true;
      } else {
        // Scrolling before the intro finishes? Open the lid quickly.
        action.timeScale = p > 0.01 ? 4 : 1;
      }
      const progressAnim = action.time / r.openTime;
      const transitionStart = 0.8;
      rotY =
        progressAnim < transitionStart
          ? startRotation
          : lerp(startRotation, idleRotation, Math.min(1, (progressAnim - transitionStart) / (1 - transitionStart)));
    }
    group.rotation.y = rotY * calm;
    group.updateMatrixWorld(true);

    // Where is the display right now?
    const m = r.screen.matrixWorld;
    _center.copy(r.localCenter).applyMatrix4(m);
    _normal.copy(r.localNormal).transformDirection(m);
    _up.copy(r.localUp).transformDirection(m);
    _scale.setFromMatrixScale(m);
    const screenW = r.localW * _scale[r.wAxis];
    const screenH = r.localH * _scale[r.hAxis];
    _dir.copy(r.startPos).sub(_center);
    if (_normal.dot(_dir) < 0) _normal.negate();
    if (_up.dot(WORLD_UP) < 0) _up.negate();

    const { width: W, height: H } = state.size;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Distance at which the display covers the whole viewport.
    const fitDist =
      Math.min(screenH / (2 * tanHalf), screenW / (2 * tanHalf * (W / H))) * SCREEN_COVER;

    // Camera: aim drifts to the display centre, direction swings onto the display
    // normal, distance shrinks in log space so the zoom feels even.
    _target.lerpVectors(r.startTarget, _center, dive);
    _dir.copy(r.startPos).sub(r.startTarget);
    const startDist = _dir.length();
    _dir.normalize().lerp(_normal, dive).normalize();
    const dist = Math.exp(lerp(Math.log(startDist), Math.log(fitDist), dive));
    camera.position.copy(_target).addScaledVector(_dir, dist);
    camera.up.copy(WORLD_UP).lerp(_up, dive).normalize();
    camera.lookAt(_target);

    // Lens shift: start beside the text at a size that fits the layout, end centred.
    // Landscape: right half of the content column. Portrait tablets: below the text.
    const portrait = H > W;
    const column = (Math.min(W, 1280) - 48) / 2;
    // Portrait: fit the laptop between the intro text and the scroll cue.
    const slotTop = PORTRAIT_TEXT_BOTTOM;
    const slotBottom = H - PORTRAIT_CUE_SPACE;
    const slot = Math.max(slotBottom - slotTop, H * 0.3);
    const kRest = portrait
      ? Math.min(1, slot / (H * REST_HEIGHT_RATIO), (W * 0.8) / (H * REST_WIDTH_RATIO))
      : Math.min(1, REST_CANVAS_HEIGHT / H, column / (H * REST_WIDTH_RATIO));
    const dxRest = portrait ? 0 : column / 2;
    const dyRest = portrait ? (slotTop + slotBottom) / 2 - H / 2 : 0;
    const k = lerp(kRest, 1, settle);
    const dx = lerp(dxRest, 0, settle);
    // Nudge it down while centred (the lid makes it top-heavy), gone by the end of the dive.
    const dy = lerp(dyRest, H * 0.1, settle) * (1 - dive);
    camera.setViewOffset(W, H, W / 2 - (W / 2 + dx) / k, H / 2 - (H / 2 + dy) / k, W / k, H / k);

    // Wallpaper fades away, revealing the page through the portal.
    r.mat.opacity = 1 - smoothstep(WALLPAPER_FADE[0], WALLPAPER_FADE[1], p);

    // Keep the DOM content that sits behind the canvas glued to the display.
    const el = screenContentRef?.current;
    if (el) {
      _proj.copy(_center).project(camera);
      const cx = ((_proj.x + 1) / 2) * W;
      const cy = ((1 - _proj.y) / 2) * H;
      const pxPerUnit = (H * k) / (2 * camera.position.distanceTo(_center) * tanHalf);
      // 1 when the display covers the viewport at the end of the dive.
      const fill = Math.min((screenW * pxPerUnit) / W, (screenH * pxPerUnit) / H) * SCREEN_COVER;
      const s = Math.min(1, fill);
      el.style.transform = `translate3d(${cx - W / 2}px, ${cy - H / 2}px, 0) scale(${s})`;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={20} />
    </group>
  );
}

/* Where the laptop rests before the dive, matching the lens shift in
   MacBookModel, so the placeholder sits exactly where the model appears. */
function restBox(W, H) {
  const portrait = H > W;
  const column = (Math.min(W, 1280) - 48) / 2;
  const slotTop = PORTRAIT_TEXT_BOTTOM;
  const slotBottom = H - PORTRAIT_CUE_SPACE;
  const slot = Math.max(slotBottom - slotTop, H * 0.3);
  const k = portrait
    ? Math.min(1, slot / (H * REST_HEIGHT_RATIO), (W * 0.8) / (H * REST_WIDTH_RATIO))
    : Math.min(1, REST_CANVAS_HEIGHT / H, column / (H * REST_WIDTH_RATIO));
  const w = H * REST_WIDTH_RATIO * k;
  const h = H * REST_HEIGHT_RATIO * k;
  const cx = W / 2 + (portrait ? 0 : column / 2);
  const cy = H / 2 + (portrait ? (slotTop + slotBottom) / 2 - H / 2 : 0);
  return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
}

/* Quiet stand-in while the model and its lighting download. */
const LaptopPlaceholder = ({ box, hidden }) => (
  <div
    aria-hidden="true"
    style={box}
    className={`absolute flex flex-col items-center transition-opacity duration-500 ease-out ${hidden ? "opacity-0" : "opacity-100"}`}
  >
    <div className="flex h-full w-full animate-pulse flex-col items-center motion-reduce:animate-none">
      <div className="h-[62%] w-[82%] rounded-t-[14px] rounded-b-[4px] border-[6px] border-slate-900/15 bg-gradient-to-b from-white/80 to-indigo-100/70" />
      <div className="h-[34%] w-full bg-slate-900/10 [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]" />
    </div>
  </div>
);

const Laptop = ({ progress, screenContentRef, reduceMotion = false }) => {
  const wrapperRef = useRef(null);
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const [box, setBox] = useState(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const measure = () => setBox(restBox(el.clientWidth, el.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const isInView = useInView(wrapperRef, { margin: "200px" });
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={wrapperRef} className="pointer-events-none relative h-full w-full">
      {box && <LaptopPlaceholder box={box} hidden={ready} />}
      <Canvas
        frameloop={isInView ? "always" : "demand"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.4, 11], fov: 40, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          alpha: true,
          logarithmicDepthBuffer: true,
          powerPreference: "high-performance",
        }}
      >
        <Environment preset="city" resolution={64} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[-5, 10, 5]} intensity={1.5} />

        <Suspense fallback={null}>
          <MacBookModel
            progress={progress}
            screenContentRef={screenContentRef}
            reduceMotion={reduceMotion}
            pointer={pointer}
            onReady={handleReady}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Laptop;
