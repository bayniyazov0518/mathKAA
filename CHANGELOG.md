# Changelog

## v3.0.0 — MathKAA Professional EdTech Redesign & Integration (2026-12-05)

### Added
- Official MathKAA logo (`assets/logos/MathKAA-logo.svg`) and tri-color `KAA` brand identity (`#2563EB`, `#0D9488`, `#F59E0B`).
- Modular CSS architecture (`styles/tokens.css`, `styles/layout.css`, `styles/components.css`, `styles/animations.css`, `styles/responsive.css`).
- Central `ModuleRegistry` (`core/module-registry.js`), 17-icon duotone animated SVG library (`core/icons.js`), scalable `CentralLabRegistry` (`core/lab-registry.js`), and interactive `KAAOray` dashboard (`core/dashboard.js`).
- Global search (`Ctrl+K`) across modules, lessons, labs, and games.
- Real `localStorage`-backed Recent Activity tracker (`mk_recent_activity_v1`).
- Collapsible desktop sidebar & responsive mobile drawer (`360px`–`1920px`).
- JSON locale exports (`locales/kaa.json`, `locales/uz.json`, `locales/ru.json`).
- GitHub-ready `.gitignore` and full 11-document documentation suite.

### Preserved
- All 28 curriculum lessons & 20 interactive HTML slide decks (`KAASabaq`).
- All 5 GeoGebra/Scratch/Blockly/Desmos laboratories (`KAALab`).
- Fullscreen HTML5 electronic board (`KAADoska`), Diagnostics (`KAABaha`), Practical `.html` Games (`KAASınaw`), and PIN-protected Admin CRUD (`2026`).
