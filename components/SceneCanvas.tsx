"use client";

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AccumulativeShadows, Environment, OrbitControls, RandomizedLight, StatsGl, ContactShadows } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneParams } from '@lib/prompt';

function useEvent<T = any>(type: string, handler: (e: CustomEvent<T>) => void) {
  useEffect(() => {
    const h = (e: Event) => handler(e as CustomEvent<T>);
    window.addEventListener(type, h as any);
    return () => window.removeEventListener(type, h as any);
  }, [type, handler]);
}

function Humanoid({ color = '#d4d4d4', metallic = 0.0, roughness = 0.3, pose = 'neutral' as SceneParams['pose'] }) {
  const group = useRef<THREE.Group>(null!);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color, metalness: metallic, roughness, clearcoat: 0.8, clearcoatRoughness: 0.3 }), [color, metallic, roughness]);

  // Simple procedural pose
  const bones = useRef<{ [k: string]: THREE.Object3D }>({});

  useLayoutEffectLike(() => {
    if (!group.current) return;
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.getElapsedTime();
    // Subtle breathing
    group.current.position.y = Math.sin(t * 1.2) * 0.01;

    // Pose presets
    const L = bones.current;
    if (!L['armL'] || !L['armR'] || !L['foreL'] || !L['foreR']) return;
    const ease = 0.08;

    const setEuler = (obj: THREE.Object3D, x: number, y: number, z: number) => {
      obj.rotation.x += (x - obj.rotation.x) * ease;
      obj.rotation.y += (y - obj.rotation.y) * ease;
      obj.rotation.z += (z - obj.rotation.z) * ease;
    };

    if (pose === 'interview') {
      setEuler(L['armL'], -0.6, 0.2, -0.1);
      setEuler(L['foreL'], -0.5, 0, 0.2);
      setEuler(L['armR'], -0.4, -0.2, 0.1);
      setEuler(L['foreR'], -0.7, 0, -0.2);
    } else if (pose === 'thinking') {
      setEuler(L['armL'], -0.2, 0.2, -0.1);
      setEuler(L['foreL'], -1.0, 0.2, 0.0);
      setEuler(L['armR'], -0.4, -0.3, 0.1);
      setEuler(L['foreR'], -0.6, 0.1, -0.1);
    } else if (pose === 'silhouette') {
      setEuler(L['armL'], -0.1, 0.0, -0.3);
      setEuler(L['foreL'], -0.3, 0.0, 0.1);
      setEuler(L['armR'], -0.1, 0.0, 0.3);
      setEuler(L['foreR'], -0.3, 0.0, -0.1);
    } else {
      setEuler(L['armL'], -0.3, 0.1, -0.1);
      setEuler(L['foreL'], -0.6, 0.0, 0.1);
      setEuler(L['armR'], -0.3, -0.1, 0.1);
      setEuler(L['foreR'], -0.6, 0.0, -0.1);
    }
  });

  return (
    <group ref={group}>
      {/* Torso */}
      <mesh position={[0, 1.35, 0]} material={mat} castShadow>
        <capsuleGeometry args={[0.22, 0.55, 8, 16]} />
      </mesh>
      {/* Hips */}
      <mesh position={[0, 0.9, 0]} material={mat} castShadow>
        <capsuleGeometry args={[0.25, 0.15, 8, 16]} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.75, 0]} material={mat} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
      </mesh>

      {/* Arms */}
      <group position={[-0.32, 1.5, 0]} ref={(r) => (bones.current['armL'] = r!)}>
        <mesh position={[0, -0.18, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.09, 0.28, 8, 16]} />
        </mesh>
        <group position={[0, -0.4, 0]} ref={(r) => (bones.current['foreL'] = r!)}>
          <mesh position={[0, -0.18, 0]} material={mat} castShadow>
            <capsuleGeometry args={[0.08, 0.28, 8, 16]} />
          </mesh>
        </group>
      </group>

      <group position={[0.32, 1.5, 0]} ref={(r) => (bones.current['armR'] = r!)}>
        <mesh position={[0, -0.18, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.09, 0.28, 8, 16]} />
        </mesh>
        <group position={[0, -0.4, 0]} ref={(r) => (bones.current['foreR'] = r!)}>
          <mesh position={[0, -0.18, 0]} material={mat} castShadow>
            <capsuleGeometry args={[0.08, 0.28, 8, 16]} />
          </mesh>
        </group>
      </group>

      {/* Legs */}
      <group position={[-0.12, 0.9, 0]}> 
        <mesh position={[0, -0.24, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.11, 0.35, 8, 16]} />
        </mesh>
        <mesh position={[0, -0.72, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.1, 0.38, 8, 16]} />
        </mesh>
      </group>
      <group position={[0.12, 0.9, 0]}> 
        <mesh position={[0, -0.24, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.11, 0.35, 8, 16]} />
        </mesh>
        <mesh position={[0, -0.72, 0]} material={mat} castShadow>
          <capsuleGeometry args={[0.1, 0.38, 8, 16]} />
        </mesh>
      </group>
    </group>
  );
}

function Lights({ params }: { params: SceneParams }) {
  const key = useRef<THREE.DirectionalLight>(null!);
  const rim = useRef<THREE.DirectionalLight>(null!);
  const fill = useRef<THREE.DirectionalLight>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (params.animateLights) {
      key.current.intensity = THREE.MathUtils.lerp(key.current.intensity, params.keyIntensity, 0.05);
      rim.current.intensity = THREE.MathUtils.lerp(rim.current.intensity, params.rimIntensity, 0.05);
      fill.current.intensity = THREE.MathUtils.lerp(fill.current.intensity, params.fillIntensity, 0.05);
    }
  });

  return (
    <group>
      <directionalLight ref={key} position={params.keyPos} color={params.keyColor} intensity={params.keyIntensity} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight ref={rim} position={params.rimPos} color={params.rimColor} intensity={params.rimIntensity} castShadow={false} />
      <directionalLight ref={fill} position={params.fillPos} color={params.fillColor} intensity={params.fillIntensity} castShadow={false} />
      <ambientLight intensity={params.ambient} color={params.ambientColor} />
    </group>
  );
}

function Floor({ color = '#111111' }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color={color} roughness={0.9} metalness={0.0} />
      </mesh>
      <ContactShadows opacity={0.7} position={[0, 0.001, 0]} blur={2.8} scale={8} far={2.5} resolution={1024} color="#000" />
    </>
  );
}

function CameraRig({ params }: { params: SceneParams }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 1.4, 0));
  const tStart = useRef<number>(0);

  useEffect(() => {
    tStart.current = performance.now();
  }, [params]);

  useFrame(({ clock }) => {
    const t = (performance.now() - tStart.current) / 1000;
    const f = params.cameraPath === 'arc' ? Math.sin(t * 0.2) : params.cameraPath === 'dolly' ? 0 : Math.sin(t * 0.08) * 0.2;

    const base = new THREE.Vector3().fromArray(params.cameraPos);
    let pos = base.clone();
    if (params.cameraPath === 'arc') {
      pos.x = base.x * Math.cos(f) + base.z * Math.sin(f);
      pos.z = base.z * Math.cos(f) - base.x * Math.sin(f);
    } else if (params.cameraPath === 'dolly') {
      pos.z = base.z + Math.sin(t * 0.25) * 0.3;
    } else if (params.cameraPath === 'crane') {
      pos.y = base.y + Math.sin(t * 0.2) * 0.2;
    }
    camera.fov = THREE.MathUtils.lerp(camera.fov, params.fov, 0.1);
    camera.position.lerp(pos, 0.1);
    camera.updateProjectionMatrix();
    camera.lookAt(target.current);
  });
  return null;
}

function ExportControls({}) {
  const { gl, scene, camera } = useThree();
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEvent('scene-export-image', () => {
    const prev = gl.getPixelRatio();
    const targetRatio = Math.min(3, window.devicePixelRatio * 2);
    gl.setPixelRatio(targetRatio);
    gl.render(scene, camera);
    const dataUrl = (gl.domElement as HTMLCanvasElement).toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `cinematic_${Date.now()}.png`;
    a.click();
    gl.setPixelRatio(prev);
  });

  useEvent<{ duration: number }>('scene-export-video', (e) => {
    if (isRecording) return;
    const duration = Math.max(2, Math.min(12, e.detail?.duration ?? 5));
    const canvas = gl.domElement as HTMLCanvasElement;
    const stream = canvas.captureStream(30);
    const mr = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    chunksRef.current = [];
    mr.ondataavailable = (ev) => ev.data.size && chunksRef.current.push(ev.data);
    mr.onstop = () => {
      setIsRecording(false);
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `broll_${Date.now()}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };
    setIsRecording(true);
    mr.start();
    recorderRef.current = mr;
    setTimeout(() => mr.stop(), duration * 1000);
  });

  return null;
}

export default function SceneCanvas({ params }: { params: SceneParams }) {
  const bg = useMemo(() => new THREE.Color(params.bgColor), [params.bgColor]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: params.cameraPos as any, fov: params.fov, near: 0.1, far: 100 }}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ gl, scene }) => { scene.background = bg; }}
    >
      <Suspense fallback={null}>
        <Environment preset={params.envPreset} background={false} />
      </Suspense>

      <Lights params={params} />
      <Humanoid color={params.subjectColor} metallic={params.metallic} roughness={params.roughness} pose={params.pose} />
      <Floor color={params.floorColor} />

      <OrbitControls enablePan={false} enableZoom={false} enableRotate={params.allowOrbit} />
      <CameraRig params={params} />
      <ExportControls />
    </Canvas>
  );
}

// React 18 workaround when using useLayoutEffect on server
function useLayoutEffectLike(effect: any, deps: any[]) {
  const isServer = typeof window === 'undefined';
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return (isServer ? useEffect : (require('react') as any).useLayoutEffect)(effect, deps);
}
