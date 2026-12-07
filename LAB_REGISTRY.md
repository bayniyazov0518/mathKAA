# MathKAA Central Lab Registry (`LAB_REGISTRY.md`)

`CentralLabRegistry` (`core/lab-registry.js`) is the single source of truth for **15 mathematical categories** and up to **150+ modular laboratories** (`LAB-001` .. `LAB-150`).

## 1. The 15 Mathematical Categories

| Order | Category ID | KAA | UZ | RU |
|---|---|---|---|---|
| 1 | `cat-01-numbers` | Sanlar hám arifmetika | Sonlar va arifmetika | Числа и арифметика |
| 2 | `cat-02-fractions` | Bólshekler, qatnaslar hám procentler | Kasrlar, nisbatlar va foizlar | Дроби, отношения и проценты |
| 3 | `cat-03-expressions` | Algebralıq ańlatpalar | Algebraik ifodalar | Алгебраические выражения |
| 4 | `cat-04-equations` | Teńlemeler hám teńsizlikler | Tenglamalar va tengsizliklar | Уравнения и неравенства |
| 5 | `cat-05-functions` | Funkciyalar hám grafikler | Funksiyalar va grafiklar | Функции и графики |
| 6 | `cat-06-plane-geo` | Planimetriya | Planimetriya | Планиметрия |
| 7 | `cat-07-triangles` | Úshmúyeshlikler hám teoremalar | Uchburchaklar va teoremalar | Треугольники и теоремы |
| 8 | `cat-08-polygons` | Kópmúyeshlikler hám maydanlar | Ko‘pburchaklar va yuzalar | Многоугольники и площади |
| 9 | `cat-09-circles` | Sheńber hám dóńgelek | Aylana va doira | Окружность и круг |
| 10 | `cat-10-solid-geo` | Stereometriya (3D) | Stereometriya (3D) | Стереометрия (3D) |
| 11 | `cat-11-trigonometry` | Trigonometriya | Trigonometriya | Тригонометрия |
| 12 | `cat-12-calculus` | Izbe-izlikler hám analiz | Ketma-ketliklar va analiz | Последовательности и анализ |
| 13 | `cat-13-stats-prob` | Statistika hám ítimallıq | Statistika va ehtimollik | Статистика и вероятность |
| 14 | `cat-14-analytic` | Analitikalıq geometriya hám túrlendiriwler | Analitik geometriya va almashtirishlar | Аналитическая геометрия и преобразования |
| 15 | `cat-15-creative` | Kreativ matematika | Kreativ matematika | Креативная математика |

## 2. Registered Laboratories

### Integrated Active Laboratories (5 Working Engines)

| Registry ID | Legacy ID | Category | Grades | Platforms | Status |
|---|---|---|---|---|---|
| `LAB-001` | `numbers` | `cat-01-numbers` | 5–6 | Scratch / Blockly | `active` |
| `LAB-021` | `functions` | `cat-05-functions` | 7–9 | GeoGebra / Desmos | `active` |
| `LAB-031` | `geometry` | `cat-07-triangles` | 5, 7–8 | GeoGebra | `active` |
| `LAB-041` | `space3d` | `cat-10-solid-geo` | 5–6, 10–11 | GeoGebra / Scratch | `active` |
| `LAB-051` | `probability` | `cat-13-stats-prob` | 5–6, 9, 11 | Scratch / Blockly | `active` |

### Category 1 Metadata Entries (`cat-01-numbers`: `LAB-001`–`LAB-010`)

| Registry ID | Title (`UZ` / `KAA`) | Grades | Difficulty | Status |
|---|---|---|---|---|
| `LAB-001` | Natural sonlar (`Sanlar, Xanalıq mánis hám Bólshekler`) | 5–6 | `basic` | `active` (Integrated) |
| `LAB-002` | Butun sonlar (`Pútin sanlar`) | 5–6 | `basic` | `soon` |
| `LAB-003` | Musbat va manfiy sonlar (`Oń hám teris sanlar`) | 5–6 | `basic` | `soon` |
| `LAB-004` | Sonning moduli (`Sannıń moduli`) | 6–7 | `basic` | `soon` |
| `LAB-005` | Sonlarni taqqoslash (`Sanlardı salıstırıw`) | 5–6 | `basic` | `soon` |
| `LAB-006` | Arifmetik amallar (`Arifmetikalıq ámeller`) | 5–6 | `basic` | `soon` |
| `LAB-007` | Tub va murakkab sonlar (`Túp hám quramalı sanlar`) | 5–6 | `intermediate` | `soon` |
| `LAB-008` | Bo‘linish alomatlari (`Bóliniw belgileri`) | 5–6 | `basic` | `soon` |
| `LAB-009` | EKUB va EKUK (`EKUB hám EKUK`) | 5–6 | `intermediate` | `soon` |
| `LAB-010` | Daraja va ildiz (`Dáreje hám túbir`) | 5, 7–8 | `intermediate` | `soon` |
