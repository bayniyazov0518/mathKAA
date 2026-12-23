# MathKAA Module Registry (`core/module-registry.js`)

All navigation menus, dashboard cards, header breadcrumbs, and global search queries consume `window.ModuleRegistry.getAll()` dynamically — module labels are never duplicated in HTML.

## Core Active Modules (`group: "core"`, `status: "active"`)

| Brand | ID / Route | KAA | UZ | RU |
|---|---|---|---|---|
| `KAAOray` | `home` | Bas bet | Bosh sahifa | Главная |
| `KAASabaq` | `lessons` | Interaktiv sabaqlar | Interaktiv darslar | Интерактивные уроки |
| `KAALab` | `visuals` | Virtual laboratoriyalar | Virtual laboratoriyalar | Виртуальные лаборатории |
| `KAADoska` | `eboard` | Elektron doska | Elektron doska | Электронная доска |
| `KAABaha` | `diagnostics` | Diagnostika hám bahalaw | Diagnostika va baholash | Диагностика и оценивание |
| `KAASınaw` | `constructor` | Ámeliy sınawlar | Amaliy sinovlar | Практические задания |
| `KAAKlass` | `live` | Klass hám tapsırmalar | Sinf va topshiriqlar | Класс и задания |

## Future Planned Modules (`group: "future"`, `status: "soon"`)

Marked with localized status pills (`Tez arada` / `Tez orada` / `Скоро`):
- `KAATapsırma` (`task`), `KAAOyın` (`play`), `KAAQural` (`tools`), `KAAJarat` (`studio`), `KAAFormula` (`formula`), `KAATurmıs` (`life`), `KAAKitap` (`library`), `KAAAqıl` (`ai`), `KAATallaw` (`analytics`), `KAAJámaat` (`community`).

## Registering a New Module

```js
window.ModuleRegistry.registerModule({
  id: "custom-mod",
  brandSuffix: "Jańa",
  brandName: "KAAJańa",
  group: "core",
  status: "active",
  route: "custom-mod",
  icon: "studio",
  color: "#2563EB",
  permissions: ["teacher", "admin"],
  componentReference: "section-custom-mod",
  version: "1.0.0",
  translations: {
    kaa: { label: "Jańa modul", desc: "Qısqa túsindirme" },
    uz:  { label: "Yangi modul", desc: "Qisqa tavsif" },
    ru:  { label: "Новый модуль", desc: "Краткое описание" }
  }
});
```
