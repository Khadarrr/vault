"use client";

import dynamic from "next/dynamic";
import { ArrowDownRight, ArrowLeft, ArrowRight, AudioLines, Crosshair, Layers3, Lightbulb, Pause, Play, RotateCcw, ScanLine, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { centerpiece, treasuryObjects } from "@/exhibits/treasury-objects";

const CrownScene = dynamic(() => import("./crown-scene"), {
  ssr: false,
  loading: () => <div className="scene-loading">Preparing the exhibit <span>01 / 01</span></div>,
});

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
  const [panel, setPanel] = useState<"details" | "collection">("details");
  const [cameraRevision, setCameraRevision] = useState(0);
  const featured = treasuryObjects.find((item) => item.id === featuredId) ?? centerpiece;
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
    setPanel("details");
    setCameraRevision((revision) => revision + 1);
  }, []);

  const overview = useCallback(() => {
    document.body.style.cursor = "";
    setSelectedId(null);
    setHoveredId(null);
    setTour(false);
    setPanel("details");
    setCameraRevision((revision) => revision + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        document.body.style.cursor = "";
        setSelectedId(null);
        setTour(false);
        setHelp(false);
        setHoveredId(null);
        setCameraRevision((revision) => revision + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  return (
    <main className="vault">
      <div className="scene" aria-label="Interactive three-dimensional treasury">
        <CrownScene selected={selected} featured={featured} hoveredId={hoveredId} cameraRevision={cameraRevision} onSelect={select} onFeature={feature} onHover={setHoveredId} exploded={exploded} penlight={penlight} xray={xray} />
      </div>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="The Sovereign Vault home">
          <span className="brand-mark">SV<span>.</span></span>
          <span className="brand-name">The Sovereign Vault<small>AN OBJECT STUDY</small></span>
        </Link>
        <div className="top-center">THE COLLECTION <span>/</span> EXHIBITION 01</div>
        <button className="help-button" onClick={() => setHelp(!help)} aria-label="Show exploration help" aria-expanded={help}>
          <span>VISITOR NOTES</span><span className="help-symbol">?</span>
        </button>
      </header>

      <section className="experience" aria-label={`${featured.name} exhibit`}>
        <div className="hero-copy">
          <div className="eyebrow"><span>{featured.category}</span><span>NO. {featuredId ? String(treasuryObjects.findIndex((item) => item.id === featuredId) + 2).padStart(2, "0") : "01"}</span></div>
          <div className="hero-kicker">THE SOVEREIGN VAULT <span>—</span> OBJECT STUDIES</div>
          <h1>{featured.name}<span>.</span></h1>
          <p className="hero-description">{featured.description}</p>
          <button className="primary-button" onClick={() => select(featured.hotspots[0].id)}>
            Begin with {featured.hotspots[0].shortName.toLowerCase()} <ArrowRight size={16} strokeWidth={1.4} />
          </button>
          <div className="hero-note"><span>3D MODEL · CC0</span><a href={featured.source} target="_blank" rel="noreferrer">{featured.credit.replace("3D model by ", "")}</a></div>
        </div>

        <div className="scene-window" aria-hidden="true" />
        <div className="scene-caption" aria-live="polite">
          {hovered ? <><Crosshair size={14} /> {hovered.shortName}</> : selected ? <><Crosshair size={14} /> {selected.shortName} <span>/</span> Drag to orbit</> : <><Crosshair size={14} /> Select a marker <span>/</span> Drag to orbit</>}
        </div>

        <aside className={`detail-panel ${selected ? "is-selected" : ""}`}>
          <div className="panel-tabs" aria-label="Explore the vault">
            <button type="button" className={panel === "details" ? "active" : ""} aria-pressed={panel === "details"} onClick={() => setPanel("details")}>Details <span>{total}</span></button>
            <button type="button" className={panel === "collection" ? "active" : ""} aria-pressed={panel === "collection"} onClick={() => setPanel("collection")}>Collection <span>{String(treasuryObjects.length + 1).padStart(2, "0")}</span></button>
          </div>
          {panel === "collection" ? (
            <div className="collection-index">
              <div className="panel-heading"><span>THE COLLECTION</span><span className="panel-count">{String(treasuryObjects.length + 1).padStart(2, "0")} OBJECTS</span></div>
              <p className="panel-intro">In the vault</p>
              <p className="panel-description">Choose an object to bring it to the centre.</p>
              <div className="hotspot-list">
                <button className={!featuredId ? "is-current" : ""} aria-current={!featuredId ? "true" : undefined} onClick={() => feature(null)}>
                  <span className="hotspot-number">01</span><span>{centerpiece.name}</span><ArrowDownRight size={14} />
                </button>
                {treasuryObjects.map((item, index) => (
                  <button key={item.id} className={item.id === featuredId ? "is-current" : ""} aria-current={item.id === featuredId ? "true" : undefined} onClick={() => feature(item.id)}>
                    <span className="hotspot-number">{String(index + 2).padStart(2, "0")}</span><span>{item.name}</span><ArrowDownRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          ) : selected ? (
            <>
              <div className="panel-heading"><span>OBJECT NOTES <i /> {String(selectedIndex + 1).padStart(2, "0")} / {total}</span><button aria-label="Close detail" onClick={overview}><X size={17} /></button></div>
              <div className="detail-number">{String(selectedIndex + 1).padStart(2, "0")} <span> / {total}</span></div>
              <p className="panel-overline">{selected.category}</p>
              <h2>{selected.name}</h2>
              <p className="detail-description">{selected.description}</p>
              <div className="detail-spec"><span>DETAIL</span><strong>{selected.detail}</strong></div>
              <div className="detail-navigation">
                <button onClick={() => select(hotspots[(selectedIndex - 1 + hotspots.length) % hotspots.length].id)} aria-label="Previous detail"><ArrowLeft size={16} /><span>Previous</span></button>
                <button onClick={() => select(hotspots[(selectedIndex + 1) % hotspots.length].id)} aria-label="Next detail"><span>Next</span><ArrowRight size={16} /></button>
              </div>
              <button className="all-details" onClick={overview}>View all details</button>
              {tour && <div className="tour-indicator"><AudioLines size={14} /> TOUR IN PROGRESS</div>}
            </>
          ) : (
            <>
              <div className="panel-heading"><span>INDEX OF DETAILS</span><span className="panel-count">01 — {total}</span></div>
              <p className="panel-intro">Look closer</p>
              <p className="panel-description">Select a marker on the object or choose a detail below.</p>
              <div className="hotspot-list">
                {hotspots.map((item, index) => (
                  <button key={item.id} onClick={() => select(item.id)} onMouseEnter={() => setHoveredId(item.id)} onMouseLeave={() => setHoveredId(null)} onFocus={() => setHoveredId(item.id)} onBlur={() => setHoveredId(null)}>
                    <span className="hotspot-number">{String(index + 1).padStart(2, "0")}</span><span>{item.shortName}</span><ArrowDownRight size={14} />
                  </button>
                ))}
              </div>
            </>
          )}
          <button className="overview-button" onClick={overview}><RotateCcw size={13} /> Reset view</button>
        </aside>

        {help && <div className="help-popover"><button onClick={() => setHelp(false)} aria-label="Close help"><X size={15} /></button><span>VISITOR NOTES / 01</span><strong>Exploring the vault</strong><p>Drag to orbit and scroll to zoom. Select a marker or a detail to look closer. Use Collection to choose another object, and Reset view to return to the overview. Use the instruments at the bottom to explore lighting, structure, a guided tour, or wireframe. Press Esc to return to the overview.</p></div>}
      </section>

      <footer className="bottom-area" aria-label="Viewing instruments">
        {anatomy && <div className="anatomy-control" id="anatomy-control">
          <div className="anatomy-heading"><span>ANATOMY <i /> {anatomyPlaying ? "IN MOTION" : "PAUSED"}</span><span>02 / STUDY</span></div>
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
        </div>}
        <div className="bottom-line"><span>VIEWING INSTRUMENTS</span><span>EXPERIMENT WITH THE OBJECT <ArrowDownRight size={12} /></span></div>
        <div className="dock">
          <div className="dock-title"><span>IV</span><div>THE VIEWING ROOM<small>SELECT AN INSTRUMENT</small></div></div>
          <button className={penlight ? "active" : ""} onClick={() => setPenlight(!penlight)} aria-pressed={penlight}><Lightbulb /><span>Pen light<small>01 / LIGHTING</small></span></button>
          <button className={anatomy ? "active" : ""} onClick={() => {
            setAnatomy(!anatomy);
            setPlayOverride(anatomy ? false : null);
            if (anatomy) { setExploded(0); anatomyPhase.current = 0; }
          }} aria-pressed={anatomy} aria-controls={anatomy ? "anatomy-control" : undefined}><Layers3 /><span>Anatomy<small>02 / STRUCTURE</small></span></button>
          <button className={tour ? "active" : ""} onClick={startTour} aria-pressed={tour}><Play /><span>{tour ? "Stop tour" : "Guided tour"}<small>03 / SEQUENCE</small></span></button>
          <button className={xray ? "active" : ""} onClick={() => setXray(!xray)} aria-pressed={xray}><ScanLine /><span>Wireframe<small>04 / STUDY</small></span></button>
          <button className="reset-button" onClick={() => { feature(null); setExploded(initialSeparation); anatomyPhase.current = Math.acos(1 - 2 * initialSeparation); setPenlight(false); setAnatomy(true); setPlayOverride(null); setXray(false); }} aria-label="Reset exhibit" title="Reset exhibit"><RotateCcw /><span>Reset</span></button>
        </div>
        <div className="footer-meta"><span>THE SOVEREIGN VAULT</span><span>AN INTERACTIVE OBJECT STUDY</span><span>EXHIBITION 01</span></div>
      </footer>
    </main>
  );
}
