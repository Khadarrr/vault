"use client";

import dynamic from "next/dynamic";
import { ArrowDownRight, ArrowLeft, ArrowRight, Layers3, Lightbulb, Pause, Play, RotateCcw, ScanLine, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { centerpiece, treasuryObjects } from "@/exhibits/treasury-objects";

const CrownScene = dynamic(() => import("./crown-scene"), {
  ssr: false,
  loading: () => <div className="scene-loading">Preparing the vault <span>THE SOVEREIGN VAULT</span></div>,
});

const collection = [centerpiece, ...treasuryObjects];
const initialSeparation = 0.3;
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeToMotion = (onChange: () => void) => {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;
const serverReducedMotion = () => true;

export default function VaultExperience() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [penlight, setPenlight] = useState(false);
  const [anatomy, setAnatomy] = useState(true);
  const [exploded, setExploded] = useState(initialSeparation);
  const [playOverride, setPlayOverride] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, serverReducedMotion);
  const anatomyPlaying = playOverride ?? !reducedMotion;
  const anatomyPhase = useRef(Math.acos(1 - 2 * initialSeparation));
  const [tour, setTour] = useState(false);
  const [xray, setXray] = useState(false);
  const [help, setHelp] = useState(false);
  const [panel, setPanel] = useState<"details" | "collection" | null>(null);
  const [instrumentOpen, setInstrumentOpen] = useState(false);
  const [cameraRevision, setCameraRevision] = useState(0);
  const featured = treasuryObjects.find((item) => item.id === featuredId) ?? centerpiece;
  const featuredIndex = collection.findIndex((item) => item.id === featured.id);
  const hotspots = featured.hotspots;
  const total = String(hotspots.length).padStart(2, "0");
  const selected = hotspots.find((item) => item.id === selectedId) ?? null;
  const hovered = hotspots.find((item) => item.id === hoveredId);
  const selectedIndex = hotspots.findIndex((item) => item.id === selectedId);

  const select = useCallback((id: string | null) => {
    document.body.style.cursor = "";
    setSelectedId(id);
    setHoveredId(null);
    setTour(false);
    if (id) {
      setPanel("details");
      setCameraRevision((revision) => revision + 1);
    }
  }, []);

  const feature = useCallback((id: string | null) => {
    document.body.style.cursor = "";
    setFeaturedId(id);
    setSelectedId(null);
    setHoveredId(null);
    setTour(false);
    setExploded(0);
    anatomyPhase.current = 0;
    setPanel(null);
    setCameraRevision((revision) => revision + 1);
  }, []);

  const overview = useCallback(() => {
    document.body.style.cursor = "";
    setSelectedId(null);
    setHoveredId(null);
    setTour(false);
    setPanel(null);
    setCameraRevision((revision) => revision + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        overview();
        setHelp(false);
        setInstrumentOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [overview]);

  useEffect(() => {
    if (!tour) return;
    const timer = window.setTimeout(() => {
      if (selectedIndex >= hotspots.length - 1) {
        setSelectedId(null);
        setTour(false);
      } else {
        setSelectedId(hotspots[selectedIndex + 1].id);
      }
    }, 8500);
    return () => window.clearTimeout(timer);
  }, [tour, selectedIndex, hotspots]);

  useEffect(() => {
    if (!anatomy || !anatomyPlaying) return;
    let frame: number;
    let previous = performance.now();
    const resetClock = () => { previous = performance.now(); };
    const animate = (now: number) => {
      anatomyPhase.current = (anatomyPhase.current + Math.max(now - previous, 0) * Math.PI * 2 / 16000) % (Math.PI * 2);
      previous = now;
      setExploded(Math.round((1 - Math.cos(anatomyPhase.current)) * 50) / 100);
      frame = requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", resetClock);
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [anatomy, anatomyPlaying]);

  useEffect(() => {
    const motion = window.matchMedia(motionQuery);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setPlayOverride(false);
    };
    motion.addEventListener("change", onChange);
    return () => motion.removeEventListener("change", onChange);
  }, []);

  const startTour = () => {
    if (tour) {
      setTour(false);
    } else {
      setSelectedId(hotspots[0].id);
      setPanel("details");
      setHoveredId(null);
      setCameraRevision((revision) => revision + 1);
      setTour(true);
    }
  };

  const moveExhibit = (direction: number) => {
    const item = collection[(featuredIndex + direction + collection.length) % collection.length];
    feature(item.id === centerpiece.id ? null : item.id);
  };

  return (
    <main className="vault">
      <div className="scene" aria-label="Interactive three-dimensional treasury">
        <CrownScene selected={selected} featured={featured} hoveredId={hoveredId} cameraRevision={cameraRevision} onSelect={select} onFeature={feature} onHover={setHoveredId} exploded={exploded} penlight={penlight} xray={xray} />
      </div>

      <header className="topbar">
        <Link className="brand" href="/" aria-label="The Sovereign Vault home">
          <span className="brand-mark">SV<span>.</span></span>
          <span className="brand-name">The Sovereign Vault<small>AN INTERACTIVE EXHIBITION</small></span>
        </Link>
        <div className="top-actions">
          <button className="help-button" onClick={() => setHelp(!help)} aria-label="Show exploration help" aria-expanded={help}>?</button>
          <button className="collection-button" onClick={() => { setPanel(panel === "collection" ? null : "collection"); setHelp(false); }} aria-expanded={panel === "collection"} aria-controls={panel === "collection" ? "exhibition-panel" : undefined}>
            Collection <span>11</span>
          </button>
        </div>
      </header>

      <section className="experience" aria-label={`${featured.name} exhibit`}>
        <div className="object-label">
          <div className="label-index"><span>THE COLLECTION</span><span>{String(featuredIndex + 1).padStart(2, "0")} / 11</span></div>
          <h1>{featured.name}</h1>
          <div className="label-actions">
            <button className="details-button" onClick={() => { setPanel(panel === "details" ? null : "details"); setHelp(false); }} aria-expanded={panel === "details"} aria-controls={panel === "details" ? "exhibition-panel" : undefined}>
              Explore details <ArrowDownRight size={15} />
            </button>
            <div className="exhibit-navigation">
              <button onClick={() => moveExhibit(-1)} aria-label="Previous object"><ArrowLeft size={16} /></button>
              <button onClick={() => moveExhibit(1)} aria-label="Next object"><ArrowRight size={16} /></button>
            </div>
          </div>
        </div>

        <div className="scene-caption" aria-live="polite">
          {hovered ? hovered.shortName : selected ? selected.shortName : "DRAG TO ORBIT  /  SELECT TO EXPLORE"}
        </div>

        {panel && <aside id="exhibition-panel" className="detail-panel" aria-label={panel === "collection" ? "Collection" : "Object details"}>
          <div className="panel-heading">
            <span>{panel === "collection" ? "THE COLLECTION" : `OBJECT ${String(featuredIndex + 1).padStart(2, "0")} / DETAILS`}</span>
            <button onClick={overview} aria-label="Close panel"><X size={18} /></button>
          </div>
          {panel === "collection" ? (
            <>
              <h2>In the vault</h2>
              <div className="hotspot-list collection-list">
                {collection.map((item, index) => (
                  <button key={item.id} className={item.id === featured.id ? "is-current" : ""} aria-current={item.id === featured.id ? "true" : undefined} onClick={() => feature(item.id === centerpiece.id ? null : item.id)}>
                    <span className="hotspot-number">{String(index + 1).padStart(2, "0")}</span><span>{item.name}</span><ArrowDownRight size={15} />
                  </button>
                ))}
              </div>
            </>
          ) : selected ? (
            <>
              <p className="panel-overline">{String(selectedIndex + 1).padStart(2, "0")} / {total} &nbsp; · &nbsp; {selected.category}</p>
              <h2>{selected.name}</h2>
              <p className="detail-description">{selected.description}</p>
              <p className="detail-spec">{selected.detail}</p>
              <div className="detail-navigation">
                <button onClick={() => select(hotspots[(selectedIndex - 1 + hotspots.length) % hotspots.length].id)} aria-label="Previous detail"><ArrowLeft size={16} /> Previous</button>
                <button onClick={() => select(hotspots[(selectedIndex + 1) % hotspots.length].id)} aria-label="Next detail">Next <ArrowRight size={16} /></button>
              </div>
              <button className="text-button" onClick={() => { setSelectedId(null); setTour(false); setCameraRevision((revision) => revision + 1); }}>All details</button>
              {tour && <p className="tour-indicator">GUIDED TOUR IN PROGRESS</p>}
            </>
          ) : (
            <>
              <h2>{featured.name}</h2>
              <p className="detail-description">{featured.description}</p>
              <div className="hotspot-list">
                {hotspots.map((item, index) => (
                  <button key={item.id} onClick={() => select(item.id)} onMouseEnter={() => setHoveredId(item.id)} onMouseLeave={() => setHoveredId(null)} onFocus={() => setHoveredId(item.id)} onBlur={() => setHoveredId(null)}>
                    <span className="hotspot-number">{String(index + 1).padStart(2, "0")}</span><span>{item.shortName}</span><ArrowDownRight size={15} />
                  </button>
                ))}
              </div>
              <a className="model-credit" href={featured.source} target="_blank" rel="noreferrer">{featured.credit} ↗</a>
            </>
          )}
        </aside>}

        {help && <div className="help-popover">
          <button onClick={() => setHelp(false)} aria-label="Close help"><X size={16} /></button>
          <span>VISITOR NOTES</span><strong>Move through the vault</strong>
          <p>Drag to orbit and scroll or pinch to zoom. Select a marker or display case to explore. Use the collection to choose an object, and the instruments to study it in different ways. Press Esc to return to the overview.</p>
        </div>}
      </section>

      <footer className="bottom-area" aria-label="Viewing instruments">
        {instrumentOpen && <div className="anatomy-control" id="anatomy-control">
          <div className="anatomy-heading"><span>ANATOMY STUDY</span><button onClick={() => setInstrumentOpen(false)} aria-label="Close anatomy controls"><X size={15} /></button></div>
          <button className="anatomy-toggle" onClick={() => {
            setAnatomy(!anatomy);
            setPlayOverride(anatomy ? false : null);
            if (anatomy) { setExploded(0); anatomyPhase.current = 0; }
          }} aria-pressed={anatomy}>{anatomy ? "Restore object" : "Separate object"}</button>
          {anatomy && <>
            <label htmlFor="anatomy">SEPARATION <span>{Math.round(exploded * 100)}%</span></label>
            <div className="anatomy-actions">
              <input id="anatomy" type="range" min="0" max="1" step="0.01" value={exploded} aria-valuetext={`${Math.round(exploded * 100)}%`} onChange={(event) => {
                const value = Number(event.target.value);
                setPlayOverride(false);
                anatomyPhase.current = Math.acos(1 - 2 * value);
                setExploded(value);
              }} />
              <button type="button" onClick={() => setPlayOverride(!anatomyPlaying)} aria-label={anatomyPlaying ? "Pause animation" : "Play animation"}>{anatomyPlaying ? <Pause size={14} /> : <Play size={14} />}{anatomyPlaying ? "Pause" : "Play"}</button>
            </div>
          </>}
        </div>}
        <div className="dock">
          <button className={penlight ? "active" : ""} onClick={() => setPenlight(!penlight)} aria-pressed={penlight}><Lightbulb /><span>Light</span></button>
          <button className={anatomy ? "active" : ""} onClick={() => setInstrumentOpen(!instrumentOpen)} aria-expanded={instrumentOpen} aria-controls={instrumentOpen ? "anatomy-control" : undefined}><Layers3 /><span>Anatomy</span></button>
          <button className={tour ? "active" : ""} onClick={startTour} aria-pressed={tour}><Play /><span>{tour ? "Stop tour" : "Tour"}</span></button>
          <button className={xray ? "active" : ""} onClick={() => setXray(!xray)} aria-pressed={xray}><ScanLine /><span>Wireframe</span></button>
          <button onClick={() => { feature(null); setExploded(initialSeparation); anatomyPhase.current = Math.acos(1 - 2 * initialSeparation); setPenlight(false); setAnatomy(true); setPlayOverride(null); setXray(false); setInstrumentOpen(false); }} aria-label="Reset exhibit" title="Reset exhibit"><RotateCcw /><span>Reset</span></button>
        </div>
      </footer>
    </main>
  );
}
