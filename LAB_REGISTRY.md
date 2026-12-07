# MathKAA Central Lab Registry (`LAB_REGISTRY.md`)

`CentralLabRegistry` (`core/lab-registry.js`) + `KAALabCatalog150` (`modules/kaa-lab/catalog-150.js`) manage all **15 mathematical categories** (`01-arithmetic` .. `15-creative-math`) and **150 laboratories** (`LAB-001` .. `LAB-150`).

## 1. Record Schema

```js
{
  id: "LAB-001",
  categoryId: "01-arithmetic",
  title: { kaa: "...", uz: "...", ru: "..." },
  description: { kaa: "...", uz: "...", ru: "..." },
  gradeLevels: [5],
  icon: "blocks",
  status: "active", // "active" | "coming-soon" | "development" | "testing"
  file: null,       // or "modules/kaa-lab/01-arithmetic/LAB-001-natural-numbers.html"
  version: "3.1.0", // or null when coming-soon
  tags: ["natural", "xana", "blok"],
  visualizationType: "interactive" // "2d" | "3d" | "graph" | "simulation" | "interactive"
}
```

## 2. Dynamic Statistics & Progress Formula

- **Category Progress:** `activeCount / categoryLabsCount * 100%` (`CentralLabRegistry.getCategoryStats(catId)`)
- **Overall Progress:** `activeCount / totalLabsCount * 100%` (`CentralLabRegistry.getStats()`)
- Zero hardcoded numbers: updating any status via `registerLab(...)` or PIN-protected Admin Mode (`vm_kaalab_registry_overrides_v1`) automatically updates dashboard counters, category progress bars, and search/filter views.

## 3. Current Readiness Status (`0 / 150` — Topic Re-Planning Phase)

Previously embedded legacy laboratories have been removed cleanly while preserving the MathKAA design, SVG system, `UniversalLabEngine`, and the full 15-category × 150-lab structure. All `150` entries (`LAB-001`..`LAB-150`) currently carry honest `status: "coming-soon"` (*Tez arada / Tez orada / Скоро*) ready to be implemented topic-by-topic with zero empty placeholder files. See [KAALAB_CATALOG.md](KAALAB_CATALOG.md) for the complete 150-entry table.
