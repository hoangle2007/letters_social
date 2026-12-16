# Graph Report - 501250289_LeHaiHoang  (2026-12-16)

## Corpus Check
- 15 files · ~3,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .css 1)

## Summary
- 115 nodes · 164 edges · 8 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- App.jsx
- package.json
- steps
- Design System Master File
- deploy.yml
- lucide-react
- scripts
- PostCard.jsx

## God Nodes (most connected - your core abstractions)
1. `App()` - 12 edges
2. `lucide-react` - 7 edges
3. `react` - 6 edges
4. `emitLifecycleEvent()` - 6 edges
5. `Design System Master File` - 6 edges
6. `steps` - 5 edges
7. `deploy` - 5 edges
8. `scripts` - 5 edges
9. `NewsFeed()` - 5 edges
10. `Global Rules` - 5 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `ArchitectureGraph()`  [EXTRACTED]
  src/App.jsx → src/components/ArchitectureGraph.jsx
- `handleLike()` --calls--> `emitLifecycleEvent()`  [EXTRACTED]
  src/App.jsx → src/data/lifecycleBus.js
- `NewsFeed()` --calls--> `PostCard()`  [EXTRACTED]
  src/components/NewsFeed.jsx → src/components/PostCard.jsx
- `App()` --calls--> `Footer()`  [EXTRACTED]
  src/App.jsx → src/components/Footer.jsx
- `App()` --calls--> `Header()`  [EXTRACTED]
  src/App.jsx → src/components/Header.jsx

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "App.jsx"
Cohesion: 0.17
Nodes (13): react, App(), handleLike(), Footer(), Header(), LabPanel(), NewsFeed(), emitLifecycleEvent() (+5 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (19): devDependencies, eslint@^9.25.0, @eslint/js@^9.25.0, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^16.0.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1 (+11 more)

### Community 2 - "steps"
Cohesion: 0.12
Nodes (19): runs-on, steps, environment, needs, runs-on, steps, name, url (+11 more)

### Community 3 - "Design System Master File"
Cohesion: 0.12
Nodes (16): Additional Forbidden Patterns, Anti-Patterns (Do NOT Use), Buttons, Cards, Color Palette, Component Specs, Design System Master File, Global Rules (+8 more)

### Community 4 - "deploy.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+4 more)

### Community 5 - "lucide-react"
Cohesion: 0.20
Nodes (10): dependencies, lucide-react@^0.511.0, react@^19.1.0, react-dom@^19.1.0, lucide-react, react-dom, ArchitectureGraph(), getNodeById() (+2 more)

### Community 6 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 7 - "PostCard.jsx"
Cohesion: 0.67
Nodes (3): AVATAR_GRADIENTS, getInitials(), PostCard()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lucide-react` connect `lucide-react` to `App.jsx`, `package.json`, `PostCard.jsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `package.json`, `lucide-react`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.11695906432748537 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `steps` to `deploy.yml`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Design System Master File` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._