# Flow Canvas Library Selection

## Summary
- **Library**: Rete.js v2 with the Angular render plugin.
- **License**: MIT (permissive, allows commercial use and modification).
- **Reasoning**: Purpose-built node editor engine with first-class Angular integration via `rete-angular-plugin`, supports fully custom node templates, interactive connection wiring, rich plugin ecosystem (minimap, context menu, area scaling), and programmatic control over graph state so it can be driven from NgRx selectors.

## Evaluation Criteria
| Capability | Rete.js | ngx-graph | Diagram Maker |
| --- | --- | --- | --- |
| Angular support | ✅ Official Angular render plugin keeps node templates in Angular, no manual DOM patching required. | ⚠️ Template-based nodes only; limited hooks for custom behaviors. | ⚠️ Framework-agnostic but React-oriented, Angular integration requires manual bridging. |
| Custom node rendering | ✅ Nodes rendered by Angular components, so table layouts with labeled ports are simple to implement. | ⚠️ Uses SVG templates; difficult to embed rich controls. | ✅ Possible via HTML overlays but requires custom infrastructure. |
| Interactive edge wiring | ✅ Built-in connection plugin with snapping, validation hooks, and live previews. | ⚠️ Primarily visual graphs; relies on manual gesture handling for wiring. | ✅ Supports drag-to-connect, but gestures must be reimplemented when customizing. |
| State management | ✅ Exposes programmatic graph APIs that align with NgRx reducers/effects. | ⚠️ Emphasizes static layouts; less control over transactional updates. | ✅ Graph state managed in JS, but eventing is verbose. |
| Extensibility | ✅ Plugin ecosystem (history, minimap, keyboard) and TypeScript typings. | ⚠️ Limited plugin surface. | ⚠️ Active but less focused on complex financial workflows. |

## Integration Notes
- The Angular render plugin lets us author nodes as standalone Angular components, so we can reuse existing table-style node designs.
- Connection events (`connectioncreate`, `connectionremove`, `nodetranslate`, `nodeselect`) can be mapped into `FlowCanvasFacade` commands and persisted through NgRx actions.
- Rete's history and area plugins align with the React builder's hotkeys (undo/redo, duplicate, zoom to fit), minimizing custom gesture code.
- The adapter layer introduced under `src/app/flow-canvas/` abstracts the editor instance so we can unit test behavior without loading the canvas engine.
