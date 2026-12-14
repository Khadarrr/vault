# The Sovereign Vault

An interactive treasury of 3D object studies, built with Next.js, Three.js, React Three Fiber and Drei. The opening centrepiece is a crystal skull model, not an identified historic artefact.

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). Drag to orbit and scroll to zoom. Select a marker or use the Details index to inspect a feature; use Previous and Next to move between details. Collection remains available during inspection and lets you bring another object to the dais. Reset view or Escape returns the current object to its overview without changing the instruments; Reset restores the opening exhibit. The instruments stay at the bottom of the screen and include a pointer light, an exploded-view slider, a timed tour and an optional wireframe view. The vault opens with Anatomy active and slowly cycling; moving its slider pauses the animation, and the play button resumes it. Reduced-motion preferences disable autoplay, leaving the initial separation adjustable. Wireframe remains optional.

The opening [Scattering Skull](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ScatteringSkull) model is by Vladimir Petkovic, licensed [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Its crystal finish is adapted for this renderer.

Ten further decorative objects can be selected in the vault or from the index; selecting one places it on the central dais, with its own detail hotspots and the same instruments. These locally hosted models are from Poly Haven and licensed [CC0](https://polyhaven.com/license):

- [Lion Head](https://polyhaven.com/a/lion_head), by Tina.
- [Ship Pinnace](https://polyhaven.com/a/ship_pinnace), by James Ray Cock, Rico Cilliers, Nicolò Zubbini and Yann Kervran. The ship uses the 1K textures to limit memory use.
- [Brass Vase 03](https://polyhaven.com/a/brass_vase_03) and [Marble Bust 01](https://polyhaven.com/a/marble_bust_01), by Rico Cilliers.
- [Antique Ceramic Vase 01](https://polyhaven.com/a/antique_ceramic_vase_01), by James Ray Cock.
- [Horse Head](https://polyhaven.com/a/horse_head), by Tina.
- [Mantel Clock 01](https://polyhaven.com/a/mantel_clock_01), by Rico Cilliers and Yann Kervran.
- [Vintage Microscope](https://polyhaven.com/a/vintage_microscope), by Luis José Fernández Rodríguez.
- [Seadogs Compass](https://polyhaven.com/a/seadogs_compass) and [Gothic Statue](https://polyhaven.com/a/gothic_statue), by Benny Weimer.

They are decorative models, not identified royal collection objects. The exploded view on these objects is an approximation: each model is cut into clipped horizontal bands, so the cut surfaces are open.

## Structure and scope

- `exhibits/treasury-objects.ts` holds the objects' descriptive content and camera targets.
- `components/vault-experience.tsx` provides the interface and interaction state.
- `components/crown-scene.tsx` renders the chamber, objects and camera controls.

The viewing instruments are simplified and the experience does not yet include post-processing, sound or performance guarantees. Additional exhibits need their own scene assets and registration before they can be displayed; dropping a file into the exhibit directory alone is not yet supported.

The chamber and interface use a muted palette inspired by Sanzo Wada's *A Dictionary of Color Combinations*, particularly the Slate Color, Olive Green and Ivory Buff in combination 243. Digital values are adapted for the dark interface, referenced against the [Sanzo Wada palette index](https://github.com/supanmaniar/sanzo-wada-color-combinations/blob/main/PALETTE-INDEX.md).
