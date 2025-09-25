# Strategy Builder Feature Parity (React → Angular)

This document enumerates the Strategy Builder and Canvas feature set from the React UI (`legacy/optimizer-ui-react/src/components/StrategyBuilder`) and maps required behaviors for the Angular migration. Micro-interactions are listed under each feature.

## Core Canvas
- Canvas engine: React Flow (custom curved edges)
  - Micro: edges use type `curved`; ensure equivalent curved edges.
- Grid + snapping
  - Micro: snap to `GRID_SIZE` on drag/placement; configurable via `config/canvas.ts`.
- Zoom & pan with bounds and throttling
  - Micro: zoom range ~0.1–4; wheel/mouse interactions throttled (~50ms).
- Fit-to-view
  - Micro: `F` key or toolbar triggers viewport fit with margin (~0.2) and duration (~400ms).

## Node Library & Templating
- Node categories: `data-sources`, `indicators`, `conditions`, `utilities`, `actions`, `subgraph`
  - Micro: drag from palette; drop computes flow position; snapped to grid.
- Template insertion
  - Micro: new node id `category_timestamp`; set `data.label`, `data.nodeType`, default `parameters`, `inputs`, `outputs`.
- Non-overlapping placement
  - Micro: find nearest open position when colliding with existing nodes.

## Connections & Validation
- Type-aware connection validation
  - Micro: only connect compatible handle kinds/types (`flow` vs `data`); show toast on invalid connect.
- Edge creation with history
  - Micro: on connect → push history with label "Add connection".

## Selection & History
- Box/multi-select and selection bounds
  - Micro: selection updates store; toolbar actions apply to selected set.
- Undo/redo with bounded history (~200 states)
  - Micro: push history after node/edge changes; Ctrl+Z / Ctrl+Shift+Z.

## Keyboard Shortcuts
- Ctrl+Z / Ctrl+Shift+Z: Undo/Redo
- F: Fit view
- A: Auto-align
- L: Toggle legend
- D: Toggle data pins
- G: Group into subgraph
- U: Ungroup subgraph
  - Micro: shortcuts disabled while typing in inputs/textareas/contentEditable.

## Drag & Drop + Movement
- Drag from palette to canvas
  - Micro: dataTransfer mime `application/reactflow` with `{ nodeType, template }`.
- Node drag stop
  - Micro: snap to grid; reflow non-overlapping position; save history "Move node".
- Subgraph move
  - Micro: dragging a subgraph moves child nodes by delta.
- Auto-pan assist
  - Micro: if enabled, ensure dragged node remains visible.

## Subgraphs
- Group selected nodes; Ungroup
  - Micro: grouping creates `subgraph` node with `data.groupInfo.nodeIds`.
- Resize subgraph
  - Micro: subgraph resize updates boundary; child positions maintained.

## Property Panel
- Floating, draggable property panel; resize disabled
  - Micro: left-edge drag handle (`data-panel-drag="true"`); constrained within container.
- Tabs: Basic/Advanced; label editing; parameters editor
  - Micro: reflect `showAllPins` toggle; mark dirty state; auto-apply on debounce or explicit Apply.
- Parameter grouping
  - Micro: group by `dataset`, `optimize`, `settings` roles.

## Canvas UI State
- Toggles: minimap, snap, auto-pan, legend, show data pins
  - Micro: persisted in localStorage; default minimap off, legend off; snap on.
- Read-only banner
  - Micro: hide interactive affordances; suppress connect/drag actions.

## Toasts & Hints
- Inline toasts for actions/errors
  - Micro: auto dismiss (~3.2s); stack in list.
- First-use hint toast
  - Micro: once-only localStorage flag `builder:firstHintShown`.

## Autosave & Persistence
- Autosave canvas periodically (default ~30s)
  - Micro: skip while serializing; notify on errors.
- Persist panel open/closed, position, and UI toggles
  - Micro: restore on load; clamp within container dimensions.
- Persist tabs and dirty flags
  - Micro: Zustand `persist` store with name `builder:tabs`.

## Flow Integration (Execution)
- Serialize canvas to execution plan
  - Micro: sanitize node `data` (filter volatile fields, normalize pin kinds); filter invalid edges.
- Save flow with UI state and viewport
  - Micro: toast with saved flow id; include nodes/edges and viewport in `uiState`.
- Execute flow
  - Micro: show transient progress/errors via toasts.

## Edge Rendering & Depth
- Custom curved edges
  - Micro: compute path curvature; color coding by depth.

## Strategy-Level Settings
- `currentAsset`, `timeframe` variables
  - Micro: allow `$CURRENT_ASSET` and `$TIMEFRAME` in node parameters; configurable via settings dialog.

## Duplicate Name Assist
- Duplicate detection & suggestion
  - Micro: show dialog with suggested unique title; tracked via `dupOpen`, `dupSuggestion`.

## Assist Overlay (Optional)
- AI assistant overlay for builder
  - Micro: open/close via toolbar; can annotate or propose changes.

## Canvas Utilities Reference (React sources)
- Position/Overlap: `findNonOverlappingPosition`, grid snapping
- Auto-align: `useAutoAlign`
- Zoom/Viewport: `useZoomLevel`, `useViewportFit`
- Serialization: `useCanvasSerialization`
- Drag/Drop: `useNodeDrop`, `useNodeDragStop`
- History: `HistoryManager`, history-push in event handlers
- Subgraph: `useSubgraphResize`
- Validation: handle kind/type compatibility; `edge-factory`

## Angular Parity Guidelines
- Mirror UI state model and history semantics.
- Preserve keyboard shortcuts and toolbar affordances.
- Implement deterministic serialization with the same node/edge DTO shapes.
- Maintain toast timings and data pin behaviors for user familiarity.
- Ensure accessibility: keyboard navigable palette, panel, and overlays.

