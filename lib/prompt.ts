export type SceneParams = {
  prompt: string;
  bgColor: string;
  floorColor: string;
  subjectColor: string;
  metallic: number;
  roughness: number;
  envPreset: 'studio' | 'city' | 'sunset' | 'warehouse' | 'dawn' | 'night';
  keyColor: string; rimColor: string; fillColor: string; ambientColor: string;
  keyIntensity: number; rimIntensity: number; fillIntensity: number; ambient: number;
  keyPos: [number, number, number]; rimPos: [number, number, number]; fillPos: [number, number, number];
  cameraPos: [number, number, number]; fov: number; cameraPath: 'arc' | 'dolly' | 'crane';
  pose: 'neutral' | 'interview' | 'thinking' | 'silhouette';
  allowOrbit: boolean; animateLights: boolean;
};

export function defaultParams(): SceneParams {
  return {
    prompt: '',
    bgColor: '#0b0b0b',
    floorColor: '#0e0e0e',
    subjectColor: '#d4d4d4',
    metallic: 0.05,
    roughness: 0.3,
    envPreset: 'studio',
    keyColor: '#ffffff', rimColor: '#e0f2ff', fillColor: '#b0c4de', ambientColor: '#404040',
    keyIntensity: 2.2, rimIntensity: 1.6, fillIntensity: 0.6, ambient: 0.15,
    keyPos: [2.4, 2.2, 2.0], rimPos: [-2.5, 1.8, -2.2], fillPos: [1.2, 1.5, -1.8],
    cameraPos: [1.4, 1.6, 2.4], fov: 40, cameraPath: 'arc',
    pose: 'neutral',
    allowOrbit: false,
    animateLights: true,
  };
}

function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }
function mix(a: number, b: number, t: number) { return a + (b - a) * t; }
function hex(h: string) { return h.startsWith('#') ? h : `#${h}`; }

export function parsePromptToParams(prompt: string, palette: string[] = []): SceneParams {
  const p = prompt.toLowerCase();
  const params = defaultParams();
  params.prompt = prompt;

  // Camera
  if (p.includes('close')) params.fov = 28, params.cameraPos = [0.6, 1.5, 1.2];
  if (p.includes('wide')) params.fov = 55, params.cameraPos = [1.8, 1.7, 3.2];
  if (p.includes('top') || p.includes('overhead')) params.cameraPos = [1.2, 3.4, 1.2];
  if (p.includes('low angle')) params.cameraPos = [1.2, 0.9, 2.2];

  if (p.includes('arc')) params.cameraPath = 'arc';
  if (p.includes('dolly')) params.cameraPath = 'dolly';
  if (p.includes('crane')) params.cameraPath = 'crane';

  // Lighting styles
  if (p.includes('low key') || p.includes('noir') || p.includes('dramatic')) {
    params.bgColor = '#0a0a0a';
    params.floorColor = '#0a0a0a';
    params.keyIntensity = 1.4; params.fillIntensity = 0.15; params.rimIntensity = 1.8; params.ambient = 0.06;
    params.keyColor = '#fff2e0'; params.rimColor = '#9ecfff'; params.fillColor = '#7a8aa0';
  }
  if (p.includes('high key') || p.includes('bright') || p.includes('studio')) {
    params.bgColor = '#f6f6f6'; params.floorColor = '#f2f2f2';
    params.keyIntensity = 1.8; params.fillIntensity = 0.8; params.rimIntensity = 0.8; params.ambient = 0.35;
    params.keyColor = '#ffffff'; params.rimColor = '#f0f6ff'; params.fillColor = '#dde7ff';
    params.envPreset = 'studio';
  }
  if (p.includes('dawn') || p.includes('sunrise') || p.includes('golden hour')) {
    params.envPreset = 'dawn'; params.bgColor = '#0e0b10';
    params.keyColor = '#ffd4a3'; params.rimColor = '#ffd9c2'; params.fillColor = '#a0b7ff';
  }
  if (p.includes('sunset') || p.includes('dusk')) { params.envPreset = 'sunset'; }
  if (p.includes('warehouse') || p.includes('industrial')) { params.envPreset = 'warehouse'; }
  if (p.includes('night')) { params.envPreset = 'night'; params.ambient = 0.07; }

  if (p.includes('backlit') || p.includes('rim')) {
    params.keyPos = [-2.2, 2.0, -2.2];
    params.rimPos = [2.4, 1.8, 2.0];
    params.keyIntensity *= 0.7; params.rimIntensity *= 1.3;
  }
  if (p.includes('silhouette')) {
    params.pose = 'silhouette';
    params.keyIntensity = 0.6; params.fillIntensity = 0.05; params.rimIntensity = 2.2; params.ambient = 0.02;
  }
  if (p.includes('interview')) params.pose = 'interview';
  if (p.includes('thinking') || p.includes('pensive')) params.pose = 'thinking';

  // Material
  if (p.includes('matte')) params.roughness = 0.6, params.metallic = 0.0;
  if (p.includes('glossy') || p.includes('polished')) params.roughness = 0.15;
  if (p.includes('metal') || p.includes('chrome')) params.metallic = 0.5, params.roughness = 0.2, params.subjectColor = '#d9d9d9';

  // Color temperature
  if (p.includes('warm')) { params.keyColor = '#ffd9b0'; params.fillColor = '#ffedd5'; }
  if (p.includes('cool') || p.includes('cold')) { params.keyColor = '#d7e7ff'; params.fillColor = '#c2d8ff'; }

  // Palette from image
  if (palette.length > 0) {
    params.subjectColor = palette[0];
    params.fillColor = palette[1] ?? params.fillColor;
    params.rimColor = palette[2] ?? params.rimColor;
    params.bgColor = palette[4] ?? params.bgColor;
  }

  // Minimalism
  if (p.includes('minimal')) { params.floorColor = params.bgColor; }

  // Orbit controls
  params.allowOrbit = p.includes('manual') || p.includes('orbit');

  return params;
}
