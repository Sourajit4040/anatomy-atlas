import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Activity, ArrowDown, Bone, Check, ChevronDown, Crosshair, Eye, EyeOff, Layers3,
  LocateFixed, RotateCcw, Search, ShieldPlus, Sparkles, X,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { BufferGeometry, Color, DoubleSide, Mesh as ThreeMesh, Vector3 } from "three";
import {
  layerDefaults, layerInfo, registry,
} from "./anatomy";
import type { LayerId, Structure, Vec3 } from "./anatomy";
import bodypartsManifest from "./bodyparts3d-manifest.json";
import hraOrgansManifest from "./hra-organs-manifest.json";

type ViewName = "Anterior" | "Posterior" | "Lateral" | "Cranial";
type CameraRequest = { target: Vec3; direction: Vec3; distance: number };
type LayerState = Record<LayerId, { visible: boolean; opacity: number }>;
type BodyPart = {
  id: string;
  fmaId: string;
  sourceId?: string;
  source?: string;
  name: string;
  layer: LayerId;
  system: Structure["system"];
  color: string;
  center: Vec3;
  bounds: [Vec3, Vec3];
  alias?: string;
  tags: string[];
};

const bodyParts: BodyPart[] = [
  ...bodypartsManifest.parts.map((part) => ({ ...part, source: "BodyParts3D" })),
  ...hraOrgansManifest.parts,
].map((part) => ({
  ...part,
  sourceId: "sourceId" in part && typeof part.sourceId === "string" ? part.sourceId : undefined,
  source: typeof part.source === "string" ? part.source : "BodyParts3D",
  layer: part.layer as LayerId,
  system: part.system as Structure["system"],
  center: part.center as Vec3,
  bounds: part.bounds as [Vec3, Vec3],
  alias: part.alias ?? undefined,
  tags: part.tags ?? [],
}));
const bodyPartsById = new Map(bodyParts.map((part) => [part.id, part]));

function structureFor(id: string): Structure | null {
  const part = bodyPartsById.get(id);
  if (!part) return null;
  const studyNotes = part.alias ? registry[part.alias] : undefined;
  return {
    ...(studyNotes ?? {
      description: `${part.name} is a source-labeled structure from the ${part.source ?? "BodyParts3D"} reference model.`,
      connections: [],
    }),
    id,
    name: part.name,
    latin: studyNotes?.latin,
    sourceId: part.sourceId || part.fmaId || undefined,
    source: part.source ?? "BodyParts3D",
    system: part.system,
    layer: part.layer,
  };
}

function sourceReference(structure: Structure): string {
  if (structure.source === "NIH 3D HRA") {
    return `NIH 3D ${structure.sourceId} · CC BY 4.0`;
  }
  return structure.sourceId ? `FMA ${structure.sourceId} · BodyParts3D` : `BodyParts3D mesh ${structure.id}`;
}

const systemColor: Record<Structure["system"], string> = {
  Skeletal: "#dfd7c5",
  Muscular: "#e9877d",
  Nervous: "#f0ca75",
  Vascular: "#ee7770",
  Fascial: "#c5b7dc",
  Integumentary: "#dca996",
  Visceral: "#d5a28d",
};

const viewDirections: Record<ViewName, Vec3> = {
  Anterior: [0, 0, 1],
  Posterior: [0, 0, -1],
  Lateral: [1, 0, 0],
  Cranial: [0, 1, 0.05],
};

function focusFor(id: string): Vec3 {
  const parts = bodyParts.filter((part) => part.id === id || part.alias === id);
  if (parts.length === 0) return [0, 0.1, 0];
  return parts.reduce<Vec3>(
    (sum, part) => [
      sum[0] + part.center[0] / parts.length,
      sum[1] + part.center[1] / parts.length,
      sum[2] + part.center[2] / parts.length,
    ],
    [0, 0, 0],
  );
}

function focusDistance(id: string): number {
  const parts = bodyParts.filter((part) => part.id === id || part.alias === id);
  const largestExtent = Math.max(
    0,
    ...parts.map((part) => Math.max(
      part.bounds[1][0] - part.bounds[0][0],
      part.bounds[1][1] - part.bounds[0][1],
      part.bounds[1][2] - part.bounds[0][2],
    )),
  );
  return Math.max(1, Math.min(3.2, largestExtent * 2.5));
}

function AnatomyMesh({
  part, geometry, opacity, dimmed, active, selected, onHover, onLeave, onSelect,
}: {
  part: BodyPart;
  geometry: BufferGeometry;
  opacity: number;
  dimmed: boolean;
  active: boolean;
  selected: boolean;
  onHover: (event: ThreeEvent<PointerEvent>, id: string) => void;
  onLeave: () => void;
  onSelect: (id: string) => void;
}) {
  const color = active ? "#7ce3cf" : part.color;
  const alpha = opacity * (dimmed ? 0.15 : 1);
  if (opacity <= 0.005) return null;
  return (
    <mesh
      geometry={geometry}
      position={part.bounds[0]}
      scale={[
        part.bounds[1][0] - part.bounds[0][0],
        part.bounds[1][1] - part.bounds[0][1],
        part.bounds[1][2] - part.bounds[0][2],
      ]}
      userData={{ structureId: part.id }}
      onPointerOver={(event) => onHover(event, part.id)}
      onPointerMove={(event) => onHover(event, part.id)}
      onPointerOut={onLeave}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(part.id);
      }}
      renderOrder={active ? 3 : 1}
    >
      <meshStandardMaterial
        color={color}
        emissive={active ? new Color("#3d9b8c") : new Color("#000000")}
        emissiveIntensity={selected ? 0.55 : active ? 0.3 : 0}
        transparent={alpha < 0.999}
        opacity={alpha}
        depthWrite={alpha > 0.65}
        roughness={0.76}
        metalness={0.02}
        side={DoubleSide}
      />
    </mesh>
  );
}

function CameraRig({ request, resetKey }: { request: CameraRequest; resetKey: number }) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const target = useRef(new Vector3(...request.target));
  const destination = useRef(new Vector3(...request.target).add(new Vector3(...request.direction).normalize().multiplyScalar(request.distance)));

  useEffect(() => {
    target.current.set(...request.target);
    destination.current.set(...request.target).add(new Vector3(...request.direction).normalize().multiplyScalar(request.distance));
  }, [request]);

  useEffect(() => {
    target.current.set(0, 0.1, 0);
    destination.current.set(0, 0.1, 5.2);
  }, [resetKey]);

  useFrame(() => {
    camera.position.lerp(destination.current, 0.055);
    if (controls.current) {
      controls.current.target.lerp(target.current, 0.055);
      controls.current.update();
    }
  });

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08} minDistance={0.8} maxDistance={13} maxPolarAngle={Math.PI} />;
}

function AnatomyScene({
  layers, peel, xray, selectedId, hoveredId, trace, connections, quizTarget,
  request, resetKey, onHover, onLeave, onSelect,
}: {
  layers: LayerState;
  peel: number;
  xray: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  trace: boolean;
  connections: Set<string>;
  quizTarget: string | null;
  request: CameraRequest;
  resetKey: number;
  onHover: (event: ThreeEvent<PointerEvent>, id: string) => void;
  onLeave: () => void;
  onSelect: (id: string) => void;
}) {
  const { scene: bodypartsScene } = useGLTF("/anatomy/bodyparts3d.glb");
  const { scene: hraScene } = useGLTF("/anatomy/hra-organs.glb");
  const geometries = useMemo(() => {
    const result = new Map<string, BufferGeometry>();
    for (const scene of [bodypartsScene, hraScene]) {
      scene.traverse((object) => {
        if (object instanceof ThreeMesh) result.set(object.name, object.geometry);
      });
    }
    return result;
  }, [bodypartsScene, hraScene]);
  const peelFade: Record<LayerId, number> = {
    skin: Math.max(0, 1 - peel * 3),
    fascia: Math.max(0, 1 - Math.max(0, peel - 0.12) * 2.6),
    muscle: Math.max(0, 1 - Math.max(0, peel - 0.3) * 1.8),
    organs: Math.max(0, 1 - Math.max(0, peel - 0.42) * 1.72),
    vascular: Math.max(0, 1 - Math.max(0, peel - 0.52) * 2.1),
    nervous: Math.max(0, 1 - Math.max(0, peel - 0.52) * 2.1),
    skeletal: 1,
  };

  return (
    <>
      <color attach="background" args={["#090e12"]} />
      <fog attach="fog" args={["#090e12", 8, 18]} />
      <ambientLight intensity={1.05} />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#d7f0eb" />
      <directionalLight position={[-5, 1, -3]} intensity={1.25} color="#6e8fa7" />
      <pointLight position={[0, 2.2, 3.2]} intensity={1.15} color="#74dbc6" distance={8} />
      <group>
        {bodyParts.map((part) => {
          const geometry = geometries.get(part.id);
          if (!geometry) return null;
          const setting = layers[part.layer];
          const ghostAlpha = xray && (part.layer === "skin" || part.layer === "fascia" || part.layer === "muscle")
            ? Math.min(setting.opacity, part.layer === "muscle" ? 0.42 : 0.1)
            : setting.opacity;
          const opacity = setting.visible ? ghostAlpha * peelFade[part.layer] : 0;
          const isConnected = !!part.alias && connections.has(part.alias);
          const dimmed = trace && selectedId !== part.id && !isConnected;
          const active = selectedId === part.id || hoveredId === part.id || quizTarget === part.id || (trace && isConnected);
          return (
            <AnatomyMesh
              key={part.id}
              part={part}
              geometry={geometry}
              opacity={opacity}
              dimmed={dimmed}
              active={active}
              selected={selectedId === part.id || quizTarget === part.id}
              onHover={onHover}
              onLeave={onLeave}
              onSelect={onSelect}
            />
          );
        })}
      </group>
      <CameraRig request={request} resetKey={resetKey} />
    </>
  );
}

function App() {
  const [layers, setLayers] = useState<LayerState>(() => ({
    skin: { ...layerDefaults.skin },
    fascia: { ...layerDefaults.fascia },
    muscle: { ...layerDefaults.muscle },
    organs: { ...layerDefaults.organs },
    vascular: { ...layerDefaults.vascular },
    nervous: { ...layerDefaults.nervous },
    skeletal: { ...layerDefaults.skeletal },
  }));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [peel, setPeel] = useState(0);
  const [xray, setXray] = useState(false);
  const [trace, setTrace] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [quizTarget, setQuizTarget] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState("");
  const [view, setView] = useState<ViewName>("Anterior");
  const [resetKey, setResetKey] = useState(0);
  const searchInput = useRef<HTMLInputElement>(null);

  const selected = selectedId ? structureFor(selectedId) : null;
  const displaySelected = quizMode ? null : selected;
  const hovered = hoveredId ? structureFor(hoveredId) : null;
  const selectedAlias = selectedId ? bodyPartsById.get(selectedId)?.alias : undefined;
  const connections = useMemo(() => {
    const availableAliases = new Set(bodyParts.map((part) => part.alias).filter(Boolean));
    const related = [selectedAlias, ...(selected?.connections ?? [])];
    return new Set(related.filter((id): id is string => !!id && availableAliases.has(id)));
  }, [selected, selectedAlias]);
  const searchResults = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return bodyParts
      .filter((part) => {
        const studyNotes = part.alias ? registry[part.alias] : undefined;
        return `${part.name} ${part.fmaId} ${part.sourceId ?? ""} ${part.system} ${part.tags.join(" ")} ${studyNotes?.latin ?? ""}`.toLowerCase().includes(text);
      })
      .slice(0, 6)
      .map((part) => structureFor(part.id))
      .filter((entry): entry is Structure => entry !== null);
  }, [query]);

  const focusId = quizMode ? quizTarget : selectedId;
  const request = useMemo<CameraRequest>(() => ({
    target: focusId ? focusFor(focusId) : [0, 0.1, 0],
    direction: viewDirections[view],
    distance: focusId ? focusDistance(focusId) : 5.2,
  }), [focusId, view]);

  const revealFor = useCallback((id: string) => {
    const part = bodyPartsById.get(id);
    if (!part) return;
    const layer = part.layer;
    const targetDepth = layerInfo.findIndex((item) => item.id === layer);
    setPeel(0);
    setLayers((current) => layerInfo.reduce<LayerState>((next, item, index) => {
      next[item.id] = {
        ...current[item.id],
        visible: current[item.id].visible || item.id === layer,
        opacity: index < targetDepth
          ? 0
          : item.id === layer
            ? 1
            : current[item.id].opacity > 0
              ? current[item.id].opacity
              : layerDefaults[item.id].opacity,
      };
      return next;
    }, { ...current }));
  }, []);

  const onHover = useCallback((event: ThreeEvent<PointerEvent>, id: string) => {
    setHoveredId(id);
    setPointer({ x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  }, []);

  const onLeave = useCallback(() => setHoveredId(null), []);

  const chooseStructure = useCallback((id: string) => {
    if (quizMode && quizTarget) {
      const correct = id === quizTarget;
      setQuizFeedback(correct ? `Correct — ${structureFor(quizTarget)?.name ?? "structure"}` : "Not quite. Try the highlighted structure again.");
      if (correct) {
        window.setTimeout(() => {
          const keys = bodyParts.map((part) => part.id);
          let next = quizTarget;
          while (next === quizTarget) next = keys[Math.floor(Math.random() * keys.length)];
          setQuizTarget(next);
          revealFor(next);
          setQuizFeedback("");
        }, 1400);
      }
      return;
    }
    setSelectedId(id);
  }, [quizMode, quizTarget, revealFor]);

  const chooseSearchResult = (id: string) => {
    setQuizMode(false);
    setQuizTarget(null);
    setSelectedId(id);
    revealFor(id);
    setView("Anterior");
    setQuery("");
    setSearchOpen(false);
  };

  const setLayerValue = (layer: LayerId, update: Partial<LayerState[LayerId]>) => {
    setLayers((current) => ({ ...current, [layer]: { ...current[layer], ...update } }));
  };

  const onSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searchResults[0]) chooseSearchResult(searchResults[0].id);
  };

  const setQuiz = (event: ChangeEvent<HTMLInputElement>) => {
    const enabled = event.target.checked;
    setQuizMode(enabled);
    setQuizFeedback("");
    setHoveredId(null);
    if (enabled) {
      const keys = bodyParts.map((part) => part.id);
      const target = keys[Math.floor(Math.random() * keys.length)];
      setQuizTarget(target);
      revealFor(target);
    } else {
      setQuizTarget(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const resetView = () => {
    setView("Anterior");
    setSelectedId(null);
    setResetKey((current) => current + 1);
  };

  return (
    <main className="app-shell">
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />
      <Canvas
        className="anatomy-canvas"
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.1, 5.2], fov: 36, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Suspense fallback={null}>
          <AnatomyScene
            layers={layers}
            peel={peel}
            xray={xray}
            selectedId={selectedId}
            hoveredId={hoveredId}
            trace={trace}
            connections={connections}
            quizTarget={quizTarget}
            request={request}
            resetKey={resetKey}
            onHover={onHover}
            onLeave={onLeave}
            onSelect={chooseStructure}
          />
        </Suspense>
      </Canvas>

      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={19} strokeWidth={1.7} /></div>
          <div>
            <div className="brand-name">form <span>&</span> function</div>
            <div className="brand-subtitle">ANATOMY ATLAS <i /> STUDY EDITION</div>
          </div>
        </div>
        <form className="search-wrap" onSubmit={onSearchSubmit}>
          <Search size={16} />
          <input
            ref={searchInput}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => window.setTimeout(() => setSearchOpen(false), 130)}
            placeholder="Search anatomy"
            aria-label="Search anatomy"
          />
          <kbd>⌘ / Ctrl K</kbd>
          {searchOpen && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((item) => (
                <button type="button" className="search-result" key={item.id} onMouseDown={() => chooseSearchResult(item.id)}>
                  <span className="search-result-icon" style={{ color: systemColor[item.system] }}><Crosshair size={15} /></span>
                  <span><strong>{item.name}</strong><small>{item.latin ?? sourceReference(item)}</small></span>
                  <span className="result-system">{item.system}</span>
                </button>
              ))}
            </div>
          )}
        </form>
        <div className="study-toggle">
          <span className={!quizMode ? "mode-active" : ""}>Explore</span>
          <label className="switch" aria-label="Toggle quiz mode">
            <input type="checkbox" checked={quizMode} onChange={setQuiz} />
            <span className="switch-track" />
          </label>
          <span className={quizMode ? "mode-active" : ""}>Quiz</span>
        </div>
      </header>

      <div className="view-dock glass-panel">
        {(["Anterior", "Posterior", "Lateral", "Cranial"] as ViewName[]).map((name) => (
          <button key={name} onClick={() => setView(name)} className={view === name ? "view-button active" : "view-button"}>
            {name}
          </button>
        ))}
        <span className="dock-divider" />
        <button className="icon-button reset-button" title="Reset view" onClick={resetView}><RotateCcw size={15} /></button>
      </div>

      <aside className="layer-panel glass-panel">
        <div className="panel-heading">
          <div className="heading-icon"><Layers3 size={16} /></div>
          <div><h2>Anatomical layers</h2><p>Peel back to explore</p></div>
          <button className={xray ? "ghost-toggle active" : "ghost-toggle"} onClick={() => setXray((value) => !value)} title="Toggle X-ray ghost mode">
            <Sparkles size={14} /><span>X-ray</span>
          </button>
        </div>
        <div className="peel-control">
          <div className="peel-label"><span>Peel layers</span><strong>{Math.round(peel * 100)}%</strong></div>
          <input type="range" min="0" max="100" value={peel * 100} onChange={(event) => setPeel(Number(event.target.value) / 100)} aria-label="Peel layers" />
          <div className="range-hints"><span>Surface</span><span>Deep</span></div>
        </div>
        <div className="layer-list">
          {layerInfo.map(({ id, label, color }) => {
            const value = layers[id];
            const skeletal = id === "skeletal";
            return (
              <div className={`layer-row ${skeletal ? "core-layer" : ""}`} key={id}>
                <button
                  className={value.visible ? "layer-eye visible" : "layer-eye"}
                  onClick={() => skeletal ? undefined : setLayerValue(id, { visible: !value.visible })}
                  disabled={skeletal}
                  title={skeletal ? "Core reference layer is always available" : value.visible ? `Hide ${label}` : `Show ${label}`}
                  aria-label={skeletal ? `${label} reference layer` : `${value.visible ? "Hide" : "Show"} ${label}`}
                >
                  {value.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <span className="layer-dot" style={{ backgroundColor: color }} />
                <span className="layer-name">{label}</span>
                {skeletal && <span className="always-on">CORE</span>}
                <input
                  className="opacity-slider"
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(value.opacity * 100)}
                  onChange={(event) => setLayerValue(id, { opacity: Number(event.target.value) / 100 })}
                  aria-label={`${label} opacity`}
                />
                <span className="opacity-value">{Math.round(value.opacity * 100)}%</span>
              </div>
            );
          })}
        </div>
        <div className="panel-footnote"><ShieldPlus size={13} /><span>NIH HRA heart, lung and liver reference meshes · educational use</span></div>
      </aside>

      <div className="canvas-hint">
        <span className="hint-orbit"><Crosshair size={13} /></span>
        Drag to orbit <i /> Scroll to zoom <i /> Right-drag to pan
      </div>

      {quizMode ? (
        <section className="quiz-card glass-panel">
          <div className="quiz-eyebrow"><span className="live-dot" /> IDENTIFICATION DRILL</div>
          <h2>Which structure is highlighted?</h2>
          <p>Click the highlighted anatomy to reveal its name.</p>
          {quizFeedback && <div className="quiz-feedback"><Check size={15} />{quizFeedback}</div>}
          <div className="quiz-progress"><span>QUIZ MODE</span><span>{bodyParts.length} source meshes</span></div>
        </section>
      ) : (
        hovered && (
          <div className="hover-tooltip" style={{ left: Math.min(pointer.x + 18, window.innerWidth - 275), top: Math.min(pointer.y + 16, window.innerHeight - 108) }}>
            <div className="tooltip-head"><span className="tooltip-mark" style={{ backgroundColor: systemColor[hovered.system] }} />{hovered.name}</div>
            <div className="tooltip-latin">{hovered.latin ?? sourceReference(hovered)}</div>
            <span className="system-badge" style={{ color: systemColor[hovered.system], borderColor: `${systemColor[hovered.system]}44` }}>{hovered.system}</span>
          </div>
        )
      )}

      <aside className="inspector-panel glass-panel">
        <div className="inspector-top">
          <div>
            <div className="inspector-eyebrow"><span className="live-dot" /> CLINICAL INSPECTOR</div>
            <h2>{displaySelected ? "Structure detail" : quizMode ? "Quiz in progress" : "Select a structure"}</h2>
          </div>
          <button className="icon-button close-inspector" title="Clear selection" onClick={() => setSelectedId(null)}><X size={15} /></button>
        </div>
        {displaySelected ? (
          <>
            <div className="structure-title">
              <div className="structure-icon" style={{ color: systemColor[displaySelected.system] }}><Bone size={19} /></div>
              <div><h3>{displaySelected.name}</h3><div className="structure-latin">{displaySelected.latin ?? sourceReference(displaySelected)}</div></div>
            </div>
            <span className="system-badge inspector-badge" style={{ color: systemColor[displaySelected.system], borderColor: `${systemColor[displaySelected.system]}44` }}>{displaySelected.system}</span>
            <div className="inspector-scroll">
              <InfoSection title="Overview" icon={<Activity size={14} />}>{displaySelected.description}</InfoSection>
              {displaySelected.innervation && <InfoSection title="Innervation / neural connections" icon={<Sparkles size={14} />}>{displaySelected.innervation}</InfoSection>}
              {displaySelected.bloodSupply && <InfoSection title="Blood supply" icon={<span className="blood-icon">+</span>}>{displaySelected.bloodSupply}</InfoSection>}
              {displaySelected.originInsertion && <InfoSection title="Origin & insertion" icon={<ArrowDown size={14} />}>{displaySelected.originInsertion}</InfoSection>}
              {displaySelected.landmarks && <InfoSection title="Landmarks" icon={<LocateFixed size={14} />}>{displaySelected.landmarks}</InfoSection>}
              {displaySelected.clinical && <InfoSection title="Clinical correlations" icon={<ShieldPlus size={14} />} clinical>{displaySelected.clinical}</InfoSection>}
              {displaySelected.source === "NIH 3D HRA" && <InfoSection title="Model provenance" icon={<ShieldPlus size={14} />}>{sourceReference(displaySelected)}</InfoSection>}
            </div>
            <div className="trace-card">
              <div className="trace-copy"><div><strong>Trace pathways</strong><small>Show connected structures</small></div><label className="switch small-switch" aria-label="Show connections"><input type="checkbox" checked={trace} onChange={(event) => setTrace(event.target.checked)} /><span className="switch-track" /></label></div>
              {trace && <div className="connection-count"><span /> {connections.size} related structures highlighted</div>}
            </div>
          </>
        ) : quizMode ? (
          <div className="empty-inspector">
            <div className="empty-orbit"><Crosshair size={22} /></div>
            <h3>Study prompt</h3>
            <p>Identify the highlighted structure in the model. Hover labels and study notes are hidden during the drill.</p>
          </div>
        ) : (
          <div className="empty-inspector">
            <div className="empty-orbit"><Crosshair size={22} /></div>
            <h3>Explore the atlas</h3>
            <p>Select any visible anatomy to open its study notes and clinical correlations.</p>
            <button onClick={() => {
              const sample = bodyParts.find((part) => part.alias === "humerus");
              if (sample) chooseSearchResult(sample.id);
            }}>Explore a humerus <ChevronDown size={14} /></button>
          </div>
        )}
      </aside>

      <footer className="status-bar">
        <span><span className="status-pulse" /> ANATOMY ATLAS <i /> 3D STUDY ENVIRONMENT</span>
        <span>MODEL: BODYPARTS3D + NIH HRA <i /> ADULT MALE REFERENCE <i /> NERVE/FASCIA COVERAGE LIMITED · EDUCATIONAL ONLY <a href="/anatomy/ATTRIBUTION.txt" target="_blank" rel="noreferrer">ATTRIBUTION</a></span>
      </footer>
    </main>
  );
}

function InfoSection({ title, icon, children, clinical = false }: { title: string; icon: ReactNode; children: string; clinical?: boolean }) {
  return (
    <section className={`info-section ${clinical ? "clinical-section" : ""}`}>
      <h4><span className="section-icon">{icon}</span>{title}</h4>
      <p>{children}</p>
    </section>
  );
}

export default App;
