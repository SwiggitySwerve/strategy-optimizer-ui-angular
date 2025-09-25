### Visual Canvas & Node System — Rules Reference

This document codifies the canonical rules for the strategy builder canvas and node system. Use this as a reference when implementing or reviewing features in the Angular builder (Flow Canvas) and when aligning behaviors with the shared platform.

## Angular Implementation Summary (current)

- **Palette drawer**: Configurable drawer (left/right) with keyboard-accessible items, search filter, and close toggle from the toolbar. Categories: Data, Technical Analysis, Logic & Conditions, Trading Actions, Utilities.
- **Templates source of truth**: Templates and defaults live in `src/app/features/strategy-builder/components/flow-canvas/templates/node-templates.ts`.
- **Default flow on create**: Canvas initializes with a basic chain: Price Data → SMA → Condition → Buy Signal.
- **Grid snapping**: Node drag-end snaps to a 10px grid for clean alignment.
- **Zoom & fit-to-screen**: Toolbar controls apply zoom and compute a best-fit viewport. Panning via dragging empty canvas.
- **Connection behavior**: Output→Input only; prevents same-handle connects and duplicate edges; provides hover hints on handles.
- **Keyboard**: Delete/Backspace deletes selection; Escape cancels connection; Ctrl/Cmd+A selects all; Ctrl/Cmd+S triggers save.
- **Persistence**: Save emits `canvasChanged` with nodes, connections, and metadata (including zoom).
- **Components**: Prefer `FlowCanvasWrapperComponent` (selector `app-flow-canvas`) which embeds `FlowCanvasRefactoredComponent`.

> Note: Some spec items below (e.g., `in:`/`out:` handle prefixes, advanced pin typing, complete auto-align) are targeted for a later iteration. The current Angular implementation uses `input`/`output` handles and basic connection validation.

## Model and Types

- **Node categories**: `data-sources`, `indicators`, `conditions`, `utilities`, `actions`, `subgraph`.
- **Node data contract** (conceptual TypeScript):
```ts
interface CanvasNodeData {
  label: string;
  nodeType: string; // e.g., 'price-data', 'sma', 'buy-signal'
  parameters: Record<string, unknown>;
  inputs?: CanvasPinDefinition[];
  outputs?: CanvasPinDefinition[];
  parameterSpecs?: Array<{
    name: string;
    type: 'number' | 'string' | 'boolean' | 'enum';
    default: unknown;
    required?: boolean;
    role?: 'dataset' | 'setting' | 'opt';
    optimize?: boolean;
  }>;
  icon?: string;
  description?: string;
  locked?: boolean; // e.g., enforce presence for Price Data
  showAllPins?: boolean; // show data pins in addition to flow pins
}

interface CanvasPinDefinition {
  id: string;
  name: string;
  type: string; // 'number' | 'boolean' | 'flow' | 'any'
  kind?: 'flow' | 'data'; // inferred from type when omitted
  required?: boolean;
  shape?: 'scalar' | 'series' | 'bar';
  semantic?: string; // e.g., 'price:close', 'indicator:rsi'
  units?: string; // e.g., 'asset', 'percent'
  timeframe?: string; // e.g., '1h', '$TIMEFRAME'
}
```

- **Templates** define canonical `inputs`, `outputs`, and `parameters`. Parameters with role `opt` (or `optimize: true`) are excluded from the initial `parameters` but retained in `parameterSpecs`.

## Handles and IDs

- **Current Angular**: uses canonical handle sides `output` (source) and `input` (target). One handle per side is rendered per node in v1.
- **Planned (V2)**: prefix all handle IDs with direction.
  - Source handles: `out:<pinId>`
  - Target handles: `in:<pinId>`
- **Parsing**: treat any legacy unprefixed handle as needing normalization to `out:` or `in:` based on endpoint.
- **Rendering**: always render handles; for hidden pins set CSS to make them non-interactive (`pointer-events: none`) rather than omitting the handle.

## Connection Rules (musts)

- **Single inbound edge per input**: an input pin can have at most one incoming edge.
- **Flow-only links**: `flow` connects only to `flow`. No `flow`↔`data` mixing.
- **Type compatibility**: source and target `type` must match, or either side may be `any`.
- **Shape compatibility**: if both sides specify `shape`, they must match.
- **Timeframe compatibility**: if both sides specify concrete `timeframe` (not `$...` wildcards), they must match.
- **Semantic compatibility (lightweight)**:
  - If target expects `price:*`, source must be `price:*`.
  - Other semantic categories may chain if type/shape already pass.
- **No duplicates**: do not add a second identical edge for the same `(source, sourceHandle, target, targetHandle)`.

## Edge Construction & Styling

- **Edge type**: curved (Bezier) connection.
- **Edge id**: `${source}-${sourceHandle}-${target}-${targetHandle}`.
- **Edge kind**: infer `'flow' | 'data'` from the source pin; store in `edge.data.kind`.
- **Marker**: arrow marker at target end for all edges.

## Canvas Behavior

- **Grid snap**: snap placement and drag end to a grid (10px in current Angular; configurable in future). Apply collision avoidance when placing new nodes or releasing a drag.
- **Zoom/pan**: reasonable `minZoom`/`maxZoom`, large translate extents, pan-on-drag enabled, selection-on-drag disabled.
- **Auto-align**: left-to-right layering (BFS/topological-like). Compute columns by layer, rows by current Y-ordering; snap final positions to the grid. Add category-specific spacing tweaks (actions > conditions > indicators > utilities).
- **Subgraph drag**: moving a `subgraph` node translates its grouped children by the same delta.

## Starter Nodes & Constraints

- **Seed canvas** (Angular): Price Data → SMA → Condition → Buy Signal.
- **Spec (full)**: add `On Start`, `Price Data`, `Condition`, `Buy Signal`, `Sell Signal` for a new strategy to help users get started.
- **Singleton `price-data`**: enforce only one `price-data` node exists (block duplicate drops and quick-inserts). Ensure a `price-data` node exists after import/migration.

## Template Insertion

- **Placement**: default to the right of the anchor node; otherwise a sensible default position; avoid overlap; snap to grid.
- **Auto-connect**: when inserted next to an anchor, auto-connect the anchor’s first output to the new node’s first input if compatible.

## Serialization & Migration

- **Sanitize node data**: strip function fields (e.g., `onStartConnect`, `onCompleteConnect`); normalize `inputs`/`outputs` to DTOs with `kind` inferred if missing.
- **Edge filtering**: persist only edges with valid endpoints and handles on current nodes.
- **Handle normalization**: ensure `in:`/`out:` prefixes before saving.
- **Schema V2 migration**:
  - Deduplicate multiple `price-data` nodes (keep first) or add one if missing.
  - Rebuild `price-data` outputs in canonical order; lock node; remove dangling edges.

## Validation

- **Flow-level**:
  - At least one node exists.
  - No disconnected nodes.
  - No cycles present.
  - All required inputs have a source.
- **Edge-level**: enforce compatibility rules (type/shape/timeframe/flow/semantic) before adding an edge.

## UI/UX Guidelines

- **Data pins visibility**: default to ON; toggle via toolbar. Hidden pins remain linkable and accessible (keyboard) but are visually de-emphasized.
- **Accessibility**: input/output rows are keyboard-activatable (Enter/Space) to start/complete connections.
- **Tooltips**: show concise pin metadata — `type`, optional `shape`, optional `timeframe`, optional `semantic`.
- **Toolbar controls** (Angular): zoom in/out, fit-to-screen, reset view, save, clear canvas, toggle node palette.
- **Toolbar controls** (Spec): fit-to-view, auto-pan, minimap, legend, data pins toggle, snap toggle, undo/redo, auto-align, save/export/import.
- **Persistence**: persist view toggles (snap, autoPan, legend, showDataPins) to local storage so preferences survive reloads.

## History & Hotkeys

- **History**: push labeled checkpoints on add, move, connect, import/load. Support undo/redo with safe cloning.
- **Hotkeys**: Ctrl/Cmd+Z (undo), Shift+Ctrl/Cmd+Z or Ctrl/Cmd+Y (redo), `F` (fit). Extend as needed.

## Testing Checklist

- **Handle IDs**: all handles are prefixed with `in:`/`out:`; no missing-handle warnings.
- **Pin arrays**: inputs/outputs normalized with proper `kind` inference.
- **Singleton `price-data`**: enforce during drop/quick-insert; verify migration behavior.
- **Edges**: one edge per input; no duplicates; `edge.data.kind` matches source pin.
- **Validation**: reject incompatible connections and cyclic graphs; assert required inputs are connected.

## Angular Implementation Notes

- Primary components/services to align with these rules:
  - `src/app/features/strategy-builder/components/flow-canvas/flow-canvas-wrapper.component.ts`
  - `src/app/features/strategy-builder/components/flow-canvas/flow-canvas-refactored.component.ts`
  - `src/app/features/strategy-builder/components/flow-canvas/canvas/canvas-toolbar.component.ts`
  - `src/app/features/strategy-builder/components/flow-canvas/canvas/node-palette.component.ts`
  - `src/app/features/strategy-builder/components/flow-canvas/services/canvas-interaction.service.ts`
  - `src/app/features/strategy-builder/components/flow-canvas/templates/node-templates.ts`
- Enforce handle format and single inbound edge per input inside the interaction service.
- Apply snapping, non-overlap placement, and optional auto-align on connect.
- Persist toolbar view state (snap, auto-pan, minimap, legend, showDataPins) into local storage.
- On import/load, normalize handles, migrate to the current schema, and filter invalid edges before rendering.

— End of reference —


