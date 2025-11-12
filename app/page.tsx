"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { parsePromptToParams, defaultParams, SceneParams } from '@lib/prompt';
import { extractPalette } from '@lib/palette';

const SceneCanvas = dynamic(() => import('@components/SceneCanvas'), { ssr: false });

export default function Page() {
  const [prompt, setPrompt] = useState<string>(
    "moody backlit interview, high contrast, minimal set, 50mm, shallow depth of field"
  );
  const [params, setParams] = useState<SceneParams>(defaultParams());
  const [palette, setPalette] = useState<string[]>([]);
  const [duration, setDuration] = useState<number>(5);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setParams(p => ({ ...p, prompt }));
  }, [prompt]);

  const onGenerate = () => {
    const parsed = parsePromptToParams(prompt, palette);
    setParams(parsed);
  };

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      const pal = extractPalette(img, 5);
      setPalette(pal);
    };
    img.src = url;
  };

  const onExportImage = () => {
    const evt = new CustomEvent('scene-export-image');
    window.dispatchEvent(evt);
  };

  const onExportVideo = () => {
    const evt = new CustomEvent('scene-export-video', { detail: { duration } });
    window.dispatchEvent(evt);
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <div className="title">Cinematic 3D B?roll Generator</div>
          <div className="sub">Featureless humanoid visuals for documentaries and interviews</div>
        </div>
      </header>
      <main className="main">
        <aside className="sidebar">
          <div className="section">
            <h3>Describe your scene</h3>
            <label className="label">Natural language prompt</label>
            <textarea className="textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            <div className="row" style={{ marginTop: 8 }}>
              <button className="button primary" onClick={onGenerate}>Generate Look</button>
              <button className="button" onClick={() => setPrompt("")}>Clear</button>
            </div>
          </div>

          <div className="section">
            <h3>Reference image</h3>
            <label className="label">Upload to influence palette</label>
            <input className="input" type="file" accept="image/*" onChange={onUpload} />
            {palette.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div className="label">Extracted palette</div>
                <div className="palette">
                  {palette.map((c, i) => (
                    <div className="swatch" key={i} style={{ background: c }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="section">
            <h3>Export</h3>
            <label className="label">B?roll duration (seconds)</label>
            <input className="input" type="number" min={2} max={12} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            <div className="row" style={{ marginTop: 8 }}>
              <button className="button primary" onClick={onExportImage}>Export Image</button>
              <button className="button secondary" onClick={onExportVideo}>Export B?roll</button>
            </div>
            <div style={{ marginTop: 8 }} className="label">Tip: Use keywords like ?backlit?, ?low key?, ?silhouette?, ?wide shot?, ?close?up?, ?dawn?, ?noir?.</div>
          </div>
        </aside>
        <section className="stage">
          <div className="canvasWrap" ref={canvasRef}>
            <SceneCanvas params={params} />
          </div>
        </section>
      </main>
    </div>
  );
}
