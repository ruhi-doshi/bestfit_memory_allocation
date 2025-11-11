# Execution Guide — Best-Fit Memory Allocation Visualizer

## Setup (how to run)
1. Place all project files in one folder.
2. Open `index.html` in a modern browser (Chrome, Firefox, Edge, Safari).
3. No installation required.

## User Interface Guide
- **Memory Size**: total units (e.g., `200`).
- **Holes / Pre-allocated Blocks**: comma-separated `start:size:type`.
  - Example: `0:30:hole, 30:50:used, 100:100:hole`
  - `type` can be `hole` (free) or `used` (occupied). If none provided, memory is one hole.
- **Processes**: comma-separated sizes (e.g., `20, 40, 15, 70`).
- **Animation Speed**: slider controls playback speed (0.25x — 2.5x).
- **Controls**:
  - **Initialize**: compute trace (Best-Fit) from inputs.
  - **Play**: start animation.
  - **Step ▶ / ◀ Step**: advance or rewind one frame.
  - **Timeline**: scrub to any timestamp/frame.
- **Export**:
  - **Export Screenshot**: saves current canvas view as PNG.
  - **Export Trace**: downloads the frame-by-frame trace as JSON.

## Visualization Elements & Color Coding
- **Blue (gradient)** — Hole / free memory region.
- **Red/peach (gradient)** — Used / allocated blocks.
- **Active process** — When a process is being considered, its info is shown near bottom text.
- **Frame caption** — `t=<time> — <action>` shows current step explanation.

## Animation Features
- Smooth frame transitions with time-labeled actions.
- Each allocation attempt produces multiple frames:
  1. Search step.
  2. Allocation (or failure).
  3. Post-allocation snapshot.
- Interactive timeline lets you jump to any execution point.

## Execution Statistics
Displayed on left under *Real-time Statistics*:
- Total memory units
- Number of allocated blocks (process count)
- Allocated units total
- External fragmentation (sum of hole sizes)

