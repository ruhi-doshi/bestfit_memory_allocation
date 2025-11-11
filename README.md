# Best-Fit Memory Allocation Visualizer (Project DA1)

## Overview
This is a client-side, standalone web application that demonstrates the **Best-Fit** memory allocation strategy through animated, step-by-step visualizations using HTML5 Canvas.

No server required — open `index.html` in any modern browser.

## Files
- `index.html` — main page and markup
- `styles.css` — styling
- `ui.js` — UI bindings and app entrypoint
- `algorithms.js` — Best-Fit algorithm and trace generation
- `animation.js` — Canvas renderer + play/seek controls
- `export.js` — Export PNG/JSON helpers
- `ExecutionGuide.md` — one-page execution guide

## How to run
1. Download or clone all files to a folder.
2. Open `index.html` in Chrome, Edge, Firefox, or Safari (no server required).
3. Use the input panel on the left to configure memory, blocks and processes.
4. Click **Initialize** to compute the trace; then **Play** or use step controls.

## Notes on modularity
- The code is modular: algorithms separate from rendering.
- `computeBestFitTrace()` returns a frame-by-frame trace that animation consumes.

## License / Attribution
Educational purpose only.
