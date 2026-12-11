/**
 * MathKAA KAAOray — Math Challenge Bank (ORAY-001)
 * 100 mathematically validated, distinct creative visual & logical puzzles
 * across 9 categories and 3 grade bands (5–7, 8–9, 10–11) with full KAA/UZ/RU
 * localization and interactive SVG/Canvas/3D visual specifications.
 */
(function () {
  "use strict";

  const CATEGORIES = [
    { id: "patterns", icon: "grid", label: { kaa: "Nızamlıqlar", uz: "Qonuniyatlar", ru: "Закономерности" } },
    { id: "matchsticks", icon: "match", label: { kaa: "Shırpı basqatırması", uz: "Gugurt boshqotirmasi", ru: "Головоломки со спичками" } },
    { id: "cubes", icon: "cube", label: { kaa: "Jasırın kublar", uz: "Yashirin kublar", ru: "Скрытые кубы" } },
    { id: "scales", icon: "scale", label: { kaa: "Tárezi teńsalmaqlıǵı", uz: "Tarozi muvozanati", ru: "Весы и равновесие" } },
    { id: "symmetry", icon: "sym", label: { kaa: "Simmetriya", uz: "Simmetriya", ru: "Симметрия" } },
    { id: "tangram", icon: "tangram", label: { kaa: "Tangram hám maydan", uz: "Tangram va yuza", ru: "Танграм и площадь" } },
    { id: "water", icon: "water", label: { kaa: "Suw ıdısları", uz: "Suv idishlari", ru: "Задачи на переливание" } },
    { id: "spatial", icon: "spatial", label: { kaa: "Keńislikte oylaw", uz: "Fazoviy fikrlash", ru: "Пространственное мышление" } },
    { id: "logic", icon: "logic", label: { kaa: "Turmıslıq logika", uz: "Hayotiy mantiq", ru: "Жизненная логика" } }
  ];

  // Compact factory helper to keep all 100 puzzles crisp, uniform, and auditable
  function P(id, category, gradeBand, complex, kaa, uz, ru, options, answerIndex, visual) {
    return {
      id,
      category,
      gradeBand,
      complex: Boolean(complex),
      text: {
        kaa: { title: kaa[0], prompt: kaa[1], explanation: kaa[2] },
        uz: { title: uz[0], prompt: uz[1], explanation: uz[2] },
        ru: { title: ru[0], prompt: ru[1], explanation: ru[2] }
      },
      options,
      answerIndex,
      visual
    };
  }

  // Localized option helper when options are text instead of pure numbers
  function LO(kaa, uz, ru) {
    return { kaa, uz, ru };
  }

  const CHALLENGES = [
    /* =====================================================================
       1. PATTERNS (12 puzzles: CH-001 .. CH-012)
       ===================================================================== */
    P("CH-001", "patterns", "5-7", false,
      ["Úshmúyeshlik noqatları", "1, 3, 6, 10 noqatlı úshmúyeshliklerden keyingi 5-qádemde neshe noqat boladı?", "Hár qádemde jańa qatar qosıladı: 10 + 5 = 15 noqat (T₅ = 5·6/2 = 15)."],
      ["Uchburchak nuqtalari", "1, 3, 6, 10 nuqtali uchburchaklardan keyingi 5-qadamda nechta nuqta bo‘ladi?", "Har qadamda yangi qator qo‘shiladi: 10 + 5 = 15 nuqta (T₅ = 5·6/2 = 15)."],
      ["Треугольные числа", "Сколько точек будет на 5-м шаге после треугольников из 1, 3, 6, 10 точек?", "На каждом шаге добавляется новый ряд: 10 + 5 = 15 точек (T₅ = 5·6/2 = 15)."],
      ["12", "14", "15", "16"], 2,
      { type: "dotPattern", kind: "triangular", steps: [1, 3, 6, 10], next: 15 }
    ),

    P("CH-002", "patterns", "5-7", false,
      ["L-tárizli kvadrat ósiwi", "1×1 den 2×2 ge (+3), keyin 3×3 ke (+5) ósti. 4×4 ke ótiw ushın neshe jańa kvadrat qosıladı?", "Kvadratlar ayırması taq sanlar qatarı: 4² − 3² = 16 − 9 = 7."],
      ["L-shaklli kvadrat o‘sishi", "1×1 dan 2×2 ga (+3), so‘ng 3×3 ga (+5) o‘sdi. 4×4 ga o‘tish uchun nechta yangi kvadrat qo‘shiladi?", "Kvadratlar farqi toq sonlar qatori: 4² − 3² = 16 − 9 = 7."],
      ["Рост квадрата уголками", "От 1×1 к 2×2 добавили 3 клетки, к 3×3 — 5. Сколько клеток нужно до 4×4?", "Разности квадратов — нечётные числа: 4² − 3² = 16 − 9 = 7."],
      ["6", "7", "8", "9"], 1,
      { type: "dotPattern", kind: "squareL", n: 4, added: 7 }
    ),

    P("CH-003", "patterns", "5-7", false,
      ["Aylanıwshı kórsetkish", "Kórsetkish hár qádemde saat strelkası boyınsha 90° burıladı: ↑ → ↓ ←. 7-qádemde qay jaqqa qaraydı?", "Cikl uzınlıǵı 4. 7 = 4·1 + 3, demek 3-poziciya — tómenge (↓)."],
      ["Aylanuvchi ko‘rsatkich", "Ko‘rsatkich har qadamda soat strelkasi bo‘ylab 90° buriladi: ↑ → ↓ ←. 7-qadamda qayerga qaraydi?", "Sikl uzunligi 4. 7 = 4·1 + 3, demak 3-holat — pastga (↓)."],
      ["Вращающаяся стрелка", "Стрелка поворачивается на 90° по часовой стрелке: ↑ → ↓ ←. Куда она укажет на 7-м шаге?", "Период равен 4. 7 = 4·1 + 3, значит 3-я позиция — вниз (↓)."],
      ["↑", "→", "↓", "←"], 2,
      { type: "rotationSeq", arrows: [0, 90, 180, 270], answerAngle: 180 }
    ),

    P("CH-004", "patterns", "5-7", false,
      ["Kvadrat ramka torı", "4×4 ólshemli kvadratnıń tek sırtqı shetindegi kletkaları boyaldı. Neshe kletka boyalǵan?", "Barlıǵı 4×4 = 16, ishki 2×2 = 4 kletka bos: 16 − 4 = 12 kletka."],
      ["Kvadrat ramka to‘ri", "4×4 o‘lchamli kvadratning faqat tashqi chetidagi kataklari bo‘yaldi. Nechta katak bo‘yalgan?", "Jami 4×4 = 16, ichki 2×2 = 4 katak bo‘sh: 16 − 4 = 12 katak."],
      ["Рамка квадрата", "В квадрате 4×4 закрашены только крайние клетки по периметру. Сколько клеток закрашено?", "Всего 4×4 = 16, внутри 2×2 = 4 пустых: 16 − 4 = 12 клеток."],
      ["10", "12", "14", "16"], 1,
      { type: "gridBorder", size: 4, answer: 12 }
    ),

    P("CH-005", "patterns", "8-9", false,
      ["Altımúyeshli gúl qatlamı", "Orayda 1 kletka, 1-sheńberde 6 kletka, 2-sheńberde 12 kletka bar. 3-sheńberde neshe kletka boladı?", "Hár kelesi altımúyeshli qatlamda 6 kletka kóbeyedi: 6·3 = 18."],
      ["Oltiburchakli gul qatlami", "Markazda 1 katak, 1-halqada 6 katak, 2-halqada 12 katak bor. 3-halqada nechta katak bo‘ladi?", "Har keyingi oltiburchakli halqa 6 taga ortadi: 6·3 = 18."],
      ["Шестиугольные кольца", "В центре 1 ячейка, в 1-м кольце 6, во 2-м — 12. Сколько ячеек в 3-м кольце?", "Каждое следующее гексагональное кольцо растёт на 6: 6·3 = 18."],
      ["16", "18", "19", "24"], 1,
      { type: "hexRing", rings: [1, 6, 12, 18] }
    ),

    P("CH-006", "patterns", "8-9", false,
      ["Shaxmat taxtasındaǵı múyeshler", "5×5 shaxmat taxtasınıń tórt múyeshi qara. Taxtada barlıǵı neshe qara kletka bar?", "Taq ólshemli (5×5) taxtada múyeshler reńi bir kletka kóp boladı: (25 + 1)/2 = 13."],
      ["Shaxmat taxtasidagi burchaklar", "5×5 shaxmat taxtasining to‘rt burchagi qora. Taxtada jami nechta qora katak bor?", "Toq o‘lchamli (5×5) taxtada burchak rangi 1 taga ko‘p bo‘ladi: (25 + 1)/2 = 13."],
      ["Чёрные клетки 5×5", "На шахматной доске 5×5 все четыре угла чёрные. Сколько всего чёрных клеток?", "На доске нечётного размера цвет углов преобладает на 1: (25 + 1)/2 = 13."],
      ["12", "13", "14", "15"], 1,
      { type: "checkerBoard", size: 5, darkCount: 13 }
    ),

    P("CH-007", "patterns", "8-9", false,
      ["Paskal qatarınıń jıyındısı", "Paskal úshmúyeshliginde 1-qatar: 1, 2-qatar: 1+1=2, 3-qatar: 1+2+1=4. 6-qatardıń jıyındısı neshe?", "n-qatar jıyındısı 2ⁿ⁻¹ boladı. 6-qatar ushın 2⁵ = 32."],
      ["Paskal qatorining yig‘indisi", "Paskal uchburchagida 1-qator: 1, 2-qator: 2, 3-qator: 4. 6-qator yig‘indisi nechaga teng?", "n-qator yig‘indisi 2ⁿ⁻¹ ga teng. 6-qator uchun 2⁵ = 32."],
      ["Сумма строки Паскаля", "В треугольнике Паскаля суммы строк: 1, 2, 4... Чему равна сумма 6-й строки?", "Сумма n-й строки равна 2ⁿ⁻¹. Для 6-й строки это 2⁵ = 32."],
      ["16", "24", "32", "64"], 2,
      { type: "pascal", rows: 6, highlightRow: 5 }
    ),

    P("CH-008", "patterns", "8-9", false,
      ["Tiyisken kóp múyeshlikler", "1 kvadrattıń 4 qabırǵası bar, 2 qosılǵan kvadrattıń sırtqı perimetri 6, 3 ewiniki 8. 10 qosılǵan kvadrattıń perimetri neshe?", "Hár jańa kvadrat perimetrge 2 qabırǵa qosadı: P(n) = 2n + 2 → 2·10 + 2 = 22."],
      ["Tutash kvadratlar zanjiri", "1 kvadrat perimetri 4, 2 tutash kvadratniki 6, 3 tasiniki 8. 10 ta tutash kvadratning perimetri necha?", "Har yangi kvadrat perimetrga 2 qo‘shadi: P(n) = 2n + 2 → 2·10 + 2 = 22."],
      ["Цепочка квадратов", "Периметр 1 квадрата равен 4, двух смежных — 6, трёх — 8. Каков периметр 10 квадратов в ряд?", "Каждый новый квадрат добавляет 2 к периметру: P(n) = 2n + 2 = 22."],
      ["20", "22", "24", "30"], 1,
      { type: "chainShape", count: 4, targetN: 10, formula: "2n + 2" }
    ),

    P("CH-009", "patterns", "10-11", false,
      ["Sheńberdi bóliwshi xordalar", "Sheńber ishindegi 3 tuwrı sızıq onı eń kóp degende neshe bólekke bóle aladı?", "n tuwrı ushın maksimum bólekler sanı 1 + n(n+1)/2 = 1 + 6 = 7."],
      ["Doirani bo‘luvchi chiziqlar", "Doirani 3 ta to‘g‘ri chiziq bilan eng ko‘pi bilan nechta bo‘lakka bo‘lish mumkin?", "n ta chiziq uchun maksimum: 1 + n(n+1)/2 = 1 + 6 = 7."],
      ["Разбиение круга прямыми", "На какое наибольшее число частей 3 прямые могут разделить круг?", "Максимум для n прямых равен 1 + n(n+1)/2 = 1 + 6 = 7 частей."],
      ["6", "7", "8", "9"], 1,
      { type: "circleCuts", lines: 3, regions: 7 }
    ),

    P("CH-010", "patterns", "10-11", false,
      ["Fibonachchi baspaldaǵı", "Baspaldaqtı bir qádemde 1 yamasa 2 basqısh atlap shıǵıw múmkin. 5 basqıshlı baspaldaqtı neshe usıl menen shıǵıwǵa boladı?", "Usıllar sanı Fibonachchi izbe-izligi: F(1)=1, F(2)=2, F(3)=3, F(4)=5, F(5)=8."],
      ["Fibonachchi zinapoyasi", "Zinadan bir qadamda 1 yoki 2 pog‘ona sakrab chiqish mumkin. 5 pog‘onali zinani nechta usulda chiqish mumkin?", "Usullar soni Fibonachchi ketma-ketligi: 1, 2, 3, 5, 8."],
      ["Лестница Фибоначчи", "На лестницу можно шагать через 1 или 2 ступеньки. Сколькими способами можно подняться на 5 ступенек?", "Число способов подчиняется ряду Фибоначчи: 1, 2, 3, 5, 8."],
      ["5", "7", "8", "10"], 2,
      { type: "stairs", steps: 5, ways: 8 }
    ),

    P("CH-011", "patterns", "10-11", false,
      ["Kóp múyeshlik diagonalları", "Qabarıq 6-múyeshliktiń barlıq neshe diagonalı bar?", "Formula: n(n − 3)/2 = 6·3/2 = 9 diagonal."],
      ["Ko‘pburchak diagonallari", "Qavariq 6-burchakning jami nechta diagonali bor?", "Formula: n(n − 3)/2 = 6·3/2 = 9 ta diagonal."],
      ["Диагонали шестиугольника", "Сколько всего диагоналей у выпуклого шестиугольника?", "По формуле n(n − 3)/2 = 6·3/2 = 9 диагоналей."],
      ["6", "9", "12", "15"], 1,
      { type: "polygonDiags", sides: 6, diags: 9 }
    ),

    P("CH-012", "patterns", "10-11", false,
      ["Spiral diagonalları", "Oraydan 1 den baslap spiral boylap toltırılǵan 3×3 keste múyeshlerinde 3, 5, 7, 9 tur. 5×5 spiraldıń eń úlken múyesh sanı neshe?", "k×k taq spiraldıń sırtqı oń-joqarı múyeshi bárqulla k² boladı: 5² = 25."],
      ["Spiral burchaklari", "Markazdan 1 dan boshlab spiral to‘ldirilgan 3×3 jadvalda maksimal burchak 9. 5×5 spiralning eng katta burchak soni necha?", "k×k toq spiralning oxirgi burchagi doim k² bo‘ladi: 5² = 25."],
      ["Угол числовой спирали", "В спирали 3×3 от 1 из центра наибольший угол равен 9. Каково наибольшее угловое число в спирали 5×5?", "В спирали k×k наибольший угол всегда равен k² = 25."],
      ["21", "23", "25", "27"], 2,
      { type: "spiralGrid", size: 3, answer: 25 }
    ),

    /* =====================================================================
       2. MATCHSTICKS (11 puzzles: CH-013 .. CH-023)
       ===================================================================== */
    P("CH-013", "matchsticks", "5-7", true,
      ["Shırpıdan 2 kvadrat", "12 shırpıdan 2×2 tor jasalǵan. Ishki eki qońsı shırpını alıp taslasaq, barlıǵı neshe kvadrat qaladı?", "Ishki eki qońsı qabırǵa alınsa, 1 úlken (2×2) hám 1 kishi (1×1) kvadrat qaladı — jámi 2 kvadrat."],
      ["Gugurtdan 2 kvadrat", "12 ta gugurtdan 2×2 to‘r yasalgan. Ichki ikki qo‘shni gugurtni olib tashlasak, jami nechta kvadrat qoladi?", "Ichki ikki qo‘shni cho‘p olinsa, 1 katta (2×2) va 1 kichik (1×1) kvadrat qoladi — jami 2 ta."],
      ["Два квадрата из спичек", "Из 12 спичек сложена сетка 2×2. Если убрать 2 внутренние смежные спички, сколько квадратов останется?", "Останутся ровно 1 большой (2×2) и 1 маленький (1×1) — всего 2 квадрата."],
      ["1", "2", "3", "4"], 1,
      { type: "matchsticks", layout: "grid2x2", removeIdx: [4, 7], label: "−2 → 2 □" }
    ),

    P("CH-014", "matchsticks", "5-7", true,
      ["6 + 4 = 4 teńlemesin dúzetiw", "Shırpılardan «6 + 4 = 4» jazılǵan. 1 shırpını jıljıtıp «8 − 4 = 4» alıw ushın shırpı qay jerden alınadı?", "«+» belgisindegi tik shırpı «6» ǵa qoyıladı hám «8 − 4 = 4» durıs teńlemesi shıǵadı."],
      ["6 + 4 = 4 tenglamasini tuzatish", "Gugurtlardan «6 + 4 = 4» yozilgan. 1 ta gugurtni siljitib «8 − 4 = 4» hosil qilinganda, qaysi belgidan cho‘p olinadi?", "«+» belgisidagi tik gugurt «6» ga o‘tkaziladi va «8 − 4 = 4» to‘g‘ri tenglama chiqadi."],
      ["Исправь 6 + 4 = 4", "Из спичек выложено «6 + 4 = 4». Переложив 1 спичку, получаем верное равенство «8 − 4 = 4». Откуда взяли спичку?", "Вертикальную спичку из знака «+» переносим в цифру «6», получая «8 − 4 = 4»."],
      [LO("«+» belgisinen", "«+» belgisidan", "Из знака «+»"), LO("«=» belgisinen", "«=» belgisidan", "Из знака «=»"), LO("Birinshi «4» ten", "Birinchi «4» dan", "Из первой «4»"), LO("Ekinshi «4» ten", "Ikkinchi «4» dan", "Из второй «4»")], 0,
      { type: "matchEq", before: "6 + 4 = 4", after: "8 − 4 = 4" }
    ),

    P("CH-015", "matchsticks", "5-7", true,
      ["5 shırpıdan úshmúyeshlikler", "Teń qabırǵalı úshmúyeshliklerdi 1 qabırǵasın ortaq etip qoysaq, 5 shırpıdan neshe úshmúyeshlik shıǵadı?", "Birinshi úshmúyeshlikke 3, ekinshisine tek 2 shırpı jetkilikli (3 + 2 = 5) — jámi 2 úshmúyeshlik."],
      ["5 gugurtdan uchburchaklar", "Teng tomonli uchburchaklar 1 tomonini umumiy qilsa, 5 ta gugurtdan nechta uchburchak chiqadi?", "Birinchisiga 3, ikkinchisiga 2 gugurt yetarli (3 + 2 = 5) — jami 2 ta."],
      ["Треугольники из 5 спичек", "Сколько равносторонних треугольников с общей стороной можно сложить из 5 спичек на плоскости?", "Первый требует 3 спички, второй — ещё 2 (3 + 2 = 5), итого 2 треугольника."],
      ["1", "2", "3", "4"], 1,
      { type: "matchsticks", layout: "twoTriangles", removeIdx: [], label: "5 → 2 △" }
    ),

    P("CH-016", "matchsticks", "5-7", true,
      ["9 − 3 = 8 teńlemesi", "Shırpılı «9 − 3 = 8» qáte jazılǵan. 1 shırpını jıljıtıp qaysı durıs teńlemeni alıw múmkin?", "«9» nıń oń-joqarı shırpısın «−» belgisiniń ústine qoysaq, «5 + 3 = 8» durıs teńlemesi shıǵadı!"],
      ["9 − 3 = 8 tenglamasi", "Gugurtli «9 − 3 = 8» xato. 1 gugurtni siljitib qaysi to‘g‘ri tenglamani hosil qilish mumkin?", "«9» ning yuqori-o‘ng gugurtini «−» belgisiga qo‘ysak, «5 + 3 = 8» chiqadi!"],
      ["Исправь 9 − 3 = 8", "Выложено «9 − 3 = 8». Какое верное равенство получится, если переложить ровно 1 спичку?", "Переносим правую верхнюю спичку из «9» в «−»: получаем «5 + 3 = 8»!"],
      ["5 + 3 = 8", "9 − 5 = 3", "8 − 3 = 6", "9 + 3 = 8"], 0,
      { type: "matchEq", before: "9 − 3 = 8", after: "5 + 3 = 8" }
    ),

    P("CH-017", "matchsticks", "10-11", true,
      ["6 shırpıdan 4 úshmúyeshlik", "6 birdey shırpıdan qabırǵası 1 shırpıǵa teń bolǵan 4 teń qabırǵalı úshmúyeshlikti qalay qurıw múmkin?", "Tegislikte múmkin emes, biraq keńislikte (3D) turaqlı tetraedr (úshmúyeshli piramida) 6 qır hám 4 jaqtan ibarat!"],
      ["6 gugurtdan 4 uchburchak", "6 ta bir xil gugurtdan tomoni 1 gugurtga teng 4 ta teng tomonli uchburchakni qanday yasash mumkin?", "Tekislikda iloji yo‘q, lekin fazoda (3D) muntazam tetraedr 6 qirra va 4 yoqdan iborat!"],
      ["4 треугольника из 6 спичек", "Как из 6 одинаковых спичек сложить 4 равносторонних треугольника со стороной в 1 спичку?", "На плоскости невозможно, но в 3D это правильный тетраэдр: 6 рёбер и 4 треугольные грани!"],
      [LO("3D tetraedr qurıp", "3D tetraedr yasab", "Собрать 3D-тетраэдр"), LO("Tek tegislikte", "Faqat tekislikda", "Только на плоскости"), LO("Shırpılardı sındırıp", "Gugurtlarni sindirib", "Ломая спички"), LO("Múmkin emes", "Mumkin emas", "Невозможно")], 0,
      { type: "matchsticks", layout: "tetrahedron", removeIdx: [], label: "6 → 4 △ (3D)" }
    ),

    P("CH-018", "matchsticks", "8-9", true,
      ["Rim cifrları: VI = IV − III", "Shırpılı «VI = IV − III» qáte. 1 shırpını jıljıtıp durıs Rim teńlemesin alıń.", "Oń jaqtaǵı «III» ten 1 shırpını «−» belgisiniń ústine qoysaq, «VI = IV + II» (6 = 4 + 2) durıs teńlemesi shıǵadı!"],
      ["Rim raqamlari: VI = IV − III", "Gugurtli «VI = IV − III» noto‘g‘ri. 1 ta gugurtni siljitib qaysi to‘g‘ri Rim tenglamasi chiqadi?", "O‘ngdagi «III» ning 1 tayoqchasini «−» ustiga qo‘yib «VI = IV + II» hosil bo‘ladi!"],
      ["Римские спички: VI = IV − III", "Выложено неверное равенство «VI = IV − III». Что получится, если переложить 1 спичку?", "Переносим одну «I» из «III» на знак «−» — получаем «VI = IV + II» (6 = 4 + 2)!"],
      ["VI = IV + II", "V = IV + III", "VI = V − I", "IV = VI − III"], 0,
      { type: "matchEq", before: "VI = IV − III", after: "VI = IV + II" }
    ),

    P("CH-019", "matchsticks", "8-9", true,
      ["12 shırpılı 3 kvadrat", "12 shırpıdan 2×2 tor jasalǵan (4 kishi kvadrat). 3 shırpını jıljıtıp dál 3 birdey kvadrat jasaw múmkin be, hám olardıń ortaq qabırǵası neshe?", "3 bólek birdey kvadrat ushın 3×4 = 12 shırpı kerek — demek ortaq qabırǵa 0 boladı (tek ushları tiyisedi)."],
      ["12 gugurtdan 3 ta teng kvadrat", "12 gugurtdan 3 ta alohida teng kvadrat yasalsa, ularning umumiy tomonlari soni nechta bo‘ladi?", "Har bir alohida kvadratga 4 ta gugurt ketadi: 3×4 = 12, demak umumiy tomon 0 ta."],
      ["3 равных квадрата из 12 спичек", "Если из 12 спичек сложить ровно 3 равных квадрата, сколько общих сторон у них будет?", "На 3 квадрата без общих сторон нужно 3×4 = 12 спичек — значит общих сторон ровно 0."],
      ["0", "1", "2", "3"], 0,
      { type: "matchsticks", layout: "threeDiagSquares", removeIdx: [], label: "12 = 3 × 4" }
    ),

    P("CH-020", "matchsticks", "8-9", true,
      ["9 shırpıdan 5 úshmúyeshlik", "9 shırpıdan qabırǵası 2 shırpılı úlken úshmúyeshlik hám onıń ishinde 4 kishi úshmúyeshlik bar. Barlıǵı neshe úshmúyeshlik kórinedi?", "4 kishi (qabırǵası 1) + 1 úlken (qabırǵası 2) = jámi 5 úshmúyeshlik!"],
      ["9 gugurtdan uchburchaklar", "9 ta gugurtdan tomoni 2 gugurtli katta uchburchak ichida 4 ta kichik uchburchak yasaldi. Jami nechta uchburchak bor?", "4 ta kichik + 1 ta katta = jami 5 ta uchburchak."],
      ["Треугольник из 9 спичек", "Из 9 спичек сложен треугольник со стороной 2, разбитый на маленькие. Сколько всего треугольников на рисунке?", "4 маленьких треугольника + 1 большой внешний = всего 5 треугольников."],
      ["4", "5", "6", "7"], 1,
      { type: "matchsticks", layout: "tri9", removeIdx: [], label: "4 + 1 = 5 △" }
    ),

    P("CH-021", "matchsticks", "10-11", true,
      ["3×3 tordaǵı barlıq shırpılar", "3×3 kvadrat torın tolıq shırpılardan qurıw ushın barlıǵı neshe shırpı kerek?", "4 gorizontal qatarda 3 ten (12) + 4 vertikal qatarda 3 ten (12) = 2n(n+1) = 2·3·4 = 24 shırpı."],
      ["3×3 to‘rdagi jami gugurtlar", "3×3 kvadrat to‘rini gugurtlardan to‘liq qurish uchun jami nechta gugurt kerak?", "Formula 2n(n+1): 2·3·4 = 24 ta gugurt (12 gorizontal + 12 vertikal)."],
      ["Спички в сетке 3×3", "Сколько спичек требуется, чтобы полностью выложить квадратную сетку 3×3?", "По формуле 2n(n+1) = 2·3·4 = 24 спички (12 горизонтальных и 12 вертикальных)."],
      ["18", "20", "24", "27"], 2,
      { type: "matchsticks", layout: "grid3x3", removeIdx: [], label: "2·3·4 = 24" }
    ),

    P("CH-022", "matchsticks", "10-11", true,
      ["508 den eń úlken san", "Shırpılı 7-segmentli «508» sanınan 2 shırpını jıljıtıp eń úlken qaysı 3 cifrlı san alıw múmkin?", "«8» den sol-tómen shırpını «5» ke qoyıp «9», «0» den sol-tómen shırpını ortasına jıljıtıp «9» etemiz → «999»!"],
      ["508 dan eng katta 3 xonali son", "Gugurtli «508» sonidan aynan 2 ta gugurtni siljitib hosil qilinadigan eng katta 3 xonali son qaysi?", "«8» dan 1 gugurt «5» ga o‘tib «9» bo‘ladi, «0» dagi 1 gugurt markazga ko‘chib «9» bo‘ladi → «999»!"],
      ["Максимум из 508", "Какое наибольшее трёхзначное число можно получить из спичечного «508», переложив ровно 2 спички?", "Из «8» берём левую нижнюю спичку в «5» (→ 9), а в «0» переносим левую нижнюю в центр (→ 9): получаем «999»!"],
      ["909", "968", "998", "999"], 3,
      { type: "matchEq", before: "5 0 8", after: "9 9 9" }
    ),

    P("CH-023", "matchsticks", "10-11", true,
      ["3×3 torda barlıq kvadratlardı buzıw", "3×3 shırpı torında (24 shırpı) birde-bir kvadrat (1×1, 2×2, 3×3) qalmawı ushın eń keminde neshe shırpı alıw kerek?", "Ár 1×1 kvadratta keminde 1 qabırǵa alınıwı shárt; 9 kishi kvadrat eń kóp 2-den ortaq qabırǵa bólisedi, biraq eń minimal jabıw 6 shırpı!"],
      ["3×3 to‘rda barcha kvadratlarni yo‘qotish", "3×3 gugurt to‘rida birorta ham (1×1, 2×2, 3×3) kvadrat qolmasligi uchun kamida nechta gugurt olish kerak?", "Barcha 1×1, 2×2 va 3×3 kvadratlarni buzish uchun minimal soni 6 ta gugurtdir."],
      ["Разрушить все квадраты 3×3", "Какое наименьшее число спичек нужно убрать из сетки 3×3, чтобы не осталось ни одного квадрата любого размера?", "Чтобы разрушить все 14 квадратов (1×1, 2×2 и 3×3), необходимо и достаточно убрать 6 спичек."],
      ["4", "5", "6", "7"], 2,
      { type: "matchsticks", layout: "grid3x3", removeIdx: [1, 5, 8, 13, 16, 22], label: "min = 6" }
    ),

    /* =====================================================================
       3. HIDDEN CUBES & 3D BLOCKS (11 puzzles: CH-024 .. CH-034)
       ===================================================================== */
    P("CH-024", "cubes", "5-7", true,
      ["2×2×2 kub minarası", "2×2×2 úlken kubı kishi birlik kublardan quralǵan. Bir múyeshten qaraǵanda 7 kub kórinedi. Neshe kub jasırın tur?", "Barlıǵı 2×2×2 = 8 kub. 7 ewi kórinedi, demek artqı tómengi múyeshte 8 − 7 = 1 kub jasırın."],
      ["2×2×2 kub minorasi", "2×2×2 katta kub birlik kublardan tuzilgan. Bir burchakdan qaraganda 7 ta kub ko‘rinadi. Nechta kub yashirin?", "Jami 2×2×2 = 8 kub. 7 tasi ko‘rinadi, demak orqa pastki burchakda 8 − 7 = 1 kub yashirin."],
      ["Скрытый куб в 2×2×2", "Большой куб 2×2×2 собран из кубиков. С одного угла видны 7 кубиков. Сколько кубиков скрыто?", "Всего 2³ = 8 кубиков. Видны 7, значит в дальнем нижнем углу скрыт ровно 1 кубик."],
      ["0", "1", "2", "3"], 1,
      { type: "isoCubes", heights: [[2, 2], [2, 2]], hiddenCount: 1 }
    ),

    P("CH-025", "cubes", "5-7", true,
      ["Baspaldaq piramida", "Birinshi qatarda 3, ekinshisinde 2, úshinshisinde 1 kub biyikligindegi 2×2 baspaldaq figura bar (biyiklikler: 3, 2, 2, 1). Barlıǵı neshe kub bar?", "Biyiklikler jıyındısı: 3 + 2 + 2 + 1 = 8 kub."],
      ["Zinapoya piramida", "2×2 asosli figurada ustun balandliklari 3, 2, 2 va 1 kub. Figurada jami nechta kub bor?", "Ustunlar yig‘indisi: 3 + 2 + 2 + 1 = 8 ta kub."],
      ["Ступенчатая башня", "На основании 2×2 стоят столбики высотой 3, 2, 2 и 1 кубик. Сколько всего кубиков?", "Складываем высоты столбиков: 3 + 2 + 2 + 1 = 8 кубиков."],
      ["6", "7", "8", "9"], 2,
      { type: "isoCubes", heights: [[3, 2], [2, 1]], hiddenCount: 2 }
    ),

    P("CH-026", "cubes", "5-7", true,
      ["Tóbesi bos minara", "3×3 kublıq tiykarǵı qabat tolıq (9 kub), ústinde tek múyeshlerde 4 kub tur. Barlıǵı neshe kub bar?", "Tómengi qabat 9 + joqarǵı 4 múyesh = 13 kub."],
      ["Burchakli minora", "3×3 pastki qavat to‘liq (9 kub), uning ustida faqat 4 burchakda 1 tadan kub bor. Jami nechta kub?", "Pastki qavat 9 + yuqoridagi 4 burchak = 13 ta kub."],
      ["Башня с зубцами", "Нижний слой 3×3 заполнен полностью (9 кубиков), а сверху стоят по 1 кубику на 4 углах. Сколько всего?", "9 + 4 = 13 кубиков."],
      ["11", "12", "13", "14"], 2,
      { type: "isoCubes", heights: [[2, 1, 2], [1, 1, 1], [2, 1, 2]], hiddenCount: 3 }
    ),

    P("CH-027", "cubes", "5-7", true,
      ["Toliq 3×3×3 kubqa neshe jetpeydi?", "3×3×3 kubtan joqarǵı aldıńǵı 2×2 múyeshinen 4 kub alınıp taslandı. Neshe kub qaldı?", "Tolıq kub 27 kubtan ibarat: 27 − 4 = 23 kub qaldı."],
      ["3×3×3 kubdan olingan bo‘lak", "3×3×3 kubning yuqori old qismidan 4 ta kub olindi. Nechta kub qoldi?", "To‘liq kub 27 ta: 27 − 4 = 23 ta kub qoldi."],
      ["Вырез в кубе 3×3×3", "Из куба 3×3×3 вынули 4 верхних передних кубика. Сколько кубиков осталось?", "Всего было 27 кубиков: 27 − 4 = 23 кубика."],
      ["21", "22", "23", "24"], 2,
      { type: "isoCubes", heights: [[3, 3, 3], [3, 2, 2], [3, 2, 2]], hiddenCount: 8 }
    ),

    P("CH-028", "cubes", "8-9", true,
      ["3×3×3 boyalǵan kub: 0 jaǵı boyalǵan", "3×3×3 kub sırtınan kók reńge boyalıp, 27 kishi kubqa bólindi. Birde-bir jaǵı boyalmaǵan neshe kub bar?", "Tek eń oraydaǵı (3−2)³ = 1³ = 1 kub sırtqa shıqpaydı."],
      ["Bo‘yalgan 3×3×3 kub: bo‘yalmaganlar", "3×3×3 kub tashqaridan bo‘yalib, 27 kichik kubga bo‘lindi. Birorta yog‘i bo‘yalmagan nechta kub bor?", "Faqat markazdagi (3−2)³ = 1 ta kub bo‘yalmaydi."],
      ["Окрашенный куб 3×3×3: внутри", "Куб 3×3×3 покрасили снаружи и распилили на 27 кубиков. Сколько кубиков вообще не окрашены?", "Не окрашен только центральный внутренний кубик: (3−2)³ = 1."],
      ["0", "1", "6", "8"], 1,
      { type: "paintedCube", size: 3, highlight: "inner" }
    ),

    P("CH-029", "cubes", "8-9", true,
      ["3×3×3 boyalǵan kub: 2 jaǵı boyalǵan", "Sırtı boyalǵan 3×3×3 kubtan dál 2 jaǵı boyalǵan neshe kishi kub shıǵadı?", "Kubtıń 12 qırında múyeshlerden basqa 1-den kub bar: 12 × 1 = 12 kub."],
      ["Bo‘yalgan 3×3×3 kub: 2 yog‘i bo‘yalgan", "Tashqarisi bo‘yalgan 3×3×3 kubda aynan 2 ta yog‘i bo‘yalgan nechta kichik kub bor?", "Kubning 12 qirrasining har birida o‘rtada 1 tadan: 12 × 1 = 12 ta."],
      ["Окрашенный куб 3×3×3: 2 грани", "В окрашенном кубе 3×3×3 сколько маленьких кубиков имеют ровно 2 окрашенные грани?", "На каждом из 12 рёбер между углами стоит по 1 кубику: 12 × 1 = 12."],
      ["6", "8", "12", "16"], 2,
      { type: "paintedCube", size: 3, highlight: "edge" }
    ),

    P("CH-030", "cubes", "8-9", true,
      ["3×3×3 boyalǵan kub: 1 jaǵı boyalǵan", "Sırtı boyalǵan 3×3×3 kubtan dál 1 jaǵı boyalǵan neshe kishi kub shıǵadı?", "6 jaqtıń hár biriniń dál orayında 1 kubtan bar: 6 × 1 = 6 kub."],
      ["Bo‘yalgan 3×3×3 kub: 1 yog‘i bo‘yalgan", "Tashqarisi bo‘yalgan 3×3×3 kubda aynan 1 yog‘i bo‘yalgan nechta kub bor?", "6 yoqning har biri markazida 1 tadan: 6 × 1 = 6 ta."],
      ["Окрашенный куб 3×3×3: 1 грань", "Сколько маленьких кубиков в окрашенном кубе 3×3×3 имеют ровно 1 окрашенную грань?", "В центре каждой из 6 граней находится по 1 такому кубику: 6 × 1 = 6."],
      ["4", "6", "8", "12"], 1,
      { type: "paintedCube", size: 3, highlight: "face" }
    ),

    P("CH-031", "cubes", "8-9", true,
      ["Piramida baspaldaǵı", "3×3 tiykarda arqa múyesh 3, onıń qasındaǵılar 2, shetindegiler 1 biyiklikte ([[3,2,1],[2,2,1],[1,1,1]]). Barlıǵı neshe kub?", "Qatarlar boyınsha: (3+2+1) + (2+2+1) + (1+1+1) = 6 + 5 + 3 = 14 kub."],
      ["Piramida zinasi", "3×3 asosda balandliklar: [3,2,1], [2,2,1], [1,1,1]. Jami nechta kub bor?", "Qatorlar bo‘yicha yig‘indi: 6 + 5 + 3 = 14 ta kub."],
      ["Каскадная пирамида", "На сетке 3×3 высоты: [3,2,1], [2,2,1], [1,1,1]. Сколько всего кубиков?", "Суммируем по рядам: 6 + 5 + 3 = 14 кубиков."],
      ["12", "13", "14", "15"], 2,
      { type: "isoCubes", heights: [[3, 2, 1], [2, 2, 1], [1, 1, 1]], hiddenCount: 5 }
    ),

    P("CH-032", "cubes", "10-11", true,
      ["4×4×4 kub: ishki boyalmaǵanlar", "4×4×4 kub sırtınan boyalıp, 64 kubqa bólindi. Birde-bir jaǵı boyalmaǵan neshe kub bar?", "Ishki yadro 2×2×2 kub: (4 − 2)³ = 8 kub."],
      ["4×4×4 kub: ichki bo‘yalmaganlar", "4×4×4 kub tashqaridan bo‘yalib, 64 kubga bo‘lindi. Bo‘yalmagan nechta kub bor?", "Ichki qism 2×2×2 kubni tashkil etadi: (4 − 2)³ = 8 ta."],
      ["Куб 4×4×4: неокрашенные", "Куб 4×4×4 покрасили снаружи и распилили на 64 кубика. Сколько кубиков без краски?", "Внутреннее ядро имеет размер 2×2×2: (4 − 2)³ = 8 кубиков."],
      ["4", "6", "8", "12"], 2,
      { type: "paintedCube", size: 4, highlight: "inner" }
    ),

    P("CH-033", "cubes", "10-11", true,
      ["4×4×4 kub: 2 jaǵı boyalǵanlar", "Sırtı boyalǵan 4×4×4 kubta dál 2 jaǵı boyalǵan neshe kub bar?", "12 qırdıń hár birinde (4 − 2) = 2 kub bar: 12 × 2 = 24 kub."],
      ["4×4×4 kub: 2 yog‘i bo‘yalganlar", "Tashqarisi bo‘yalgan 4×4×4 kubda aynan 2 yog‘i bo‘yalgan nechta kub bor?", "12 qirraning har birida 4 − 2 = 2 tadan: 12 × 2 = 24 ta."],
      ["Куб 4×4×4: ровно 2 грани", "Сколько кубиков в окрашенном кубе 4×4×4 имеют ровно 2 окрашенные грани?", "На каждом из 12 рёбер по (4 − 2) = 2 кубика: 12 × 2 = 24."],
      ["16", "20", "24", "32"], 2,
      { type: "paintedCube", size: 4, highlight: "edge" }
    ),

    P("CH-034", "cubes", "10-11", true,
      ["3×3×3 kubtan ótken 3 tunnel", "3×3×3 kubtıń 3 oraylıq ósi boylap (X, Y, Z) tolıq tesik ashıldı. Neshe kishi kub qaldı?", "Oraydaǵı 1 kub + 6 jaq orayı = 7 kub alındı. Qalǵanı: 27 − 7 = 20 kub."],
      ["3×3×3 kubdagi 3 tunnel", "3×3×3 kubning uch o‘qi bo‘ylab markaziy teshiklar ochildi. Nechta kichik kub qoldi?", "Markazdagi 1 kub va 6 yoq markazi (jami 7 ta) olib tashlandi: 27 − 7 = 20 kub."],
      ["Три сквозных туннеля", "В кубе 3×3×3 проделали 3 сквозных центральных туннеля вдоль осей X, Y, Z. Сколько кубиков осталось?", "Убрали 1 центр и 6 центров граней (7 кубиков): 27 − 7 = 20 кубиков."],
      ["18", "19", "20", "21"], 2,
      { type: "isoCubes", heights: [[3, 2, 3], [2, 0, 2], [3, 2, 3]], hiddenCount: 4 }
    ),

    /* =====================================================================
       4. BALANCE SCALES (12 puzzles: CH-035 .. CH-046)
       ===================================================================== */
    P("CH-035", "scales", "5-7", false,
      ["Eki shar hám bir kub", "Tárezdiń sol jaǵında 2 birdey shar, oń jaǵında 14 kg gir turıp teńlesti. 1 shardıń massası neshe kg?", "2 ● = 14 → ● = 14 / 2 = 7 kg."],
      ["Ikki shar va gir", "Tarozining chap tomonida 2 bir xil shar, o‘ng tomonida 14 kg tosh muvozanatda. 1 sharning massasi necha kg?", "2 ● = 14 → ● = 7 kg."],
      ["Два шара на весах", "На левой чаше 2 одинаковых шара, на правой гиря 14 кг — весы в равновесии. Чему равна масса 1 шара?", "2 ● = 14 → ● = 7 кг."],
      ["5", "6", "7", "8"], 2,
      { type: "scale", left: ["●", "●"], right: ["14"], eq: "2● = 14" }
    ),

    P("CH-036", "scales", "5-7", false,
      ["Kub hám gir teńsalmaqlıǵı", "Sol jaqta 2 kub hám 3 kg, oń jaqta 11 kg turıp tárez teńlesti. 1 kub neshe kg?", "Eki jaqtan 3 kg alsaq: 2 ■ = 8 → ■ = 4 kg."],
      ["Kub va tosh muvozanati", "Chapda 2 kub va 3 kg, o‘ngda 11 kg tosh muvozanatda. 1 kub necha kg?", "Ikki tomondan 3 kg olib tashlaymiz: 2 ■ = 8 → ■ = 4 kg."],
      ["Кубы и гиря", "Слева 2 куба и 3 кг, справа 11 кг — весы в равновесии. Сколько весит 1 куб?", "Убираем по 3 кг с обеих чаш: 2 ■ = 8 → ■ = 4 кг."],
      ["3", "4", "5", "6"], 1,
      { type: "scale", left: ["■", "■", "3"], right: ["11"], eq: "2■ + 3 = 11" }
    ),

    P("CH-037", "scales", "5-7", false,
      ["Úshmúyeshlik hám shar", "1 úshmúyeshlik = 2 shar. Eger 1 shar = 5 g bolsa, 1 úshmúyeshlik + 1 shar neshe g?", "▲ = 2·5 = 10 g. Demek ▲ + ● = 10 + 5 = 15 g."],
      ["Uchburchak va shar", "1 uchburchak = 2 shar. Agar 1 shar = 5 g bo‘lsa, 1 uchburchak + 1 shar necha g?", "▲ = 10 g, demak ▲ + ● = 10 + 5 = 15 g."],
      ["Пирамида и шар", "1 треугольник уравновешивает 2 шара. Если 1 шар весит 5 г, сколько весят 1 треугольник и 1 шар вместе?", "▲ = 2·5 = 10 г, итого 10 + 5 = 15 г."],
      ["10", "12", "15", "20"], 2,
      { type: "scale", left: ["▲"], right: ["●", "●"], eq: "● = 5" }
    ),

    P("CH-038", "scales", "8-9", false,
      ["3 teńgeden jalǵanın tabıw", "3 birdey teńgeniń birewi jeńilirek. Girlersiz eki tabaqlı tárezde eń keminde neshe ólshew menen jeńil teńgeni anıq tabıwǵa boladı?", "2 teńgeni tárezge qoyamız: qaysısı joqarı kóterilse sol jeńil; teń bolsa 3-teńge jeńil. Tek 1 ólshew jetkilikli!"],
      ["3 tangadan yengilini topish", "3 bir xil tangadan bittasi yengilroq. Toshlarsiz tarozida kamida nechta tortishda uni aniq topish mumkin?", "2 tangani qo‘yamiz: yengili ko‘tariladi; teng bo‘lsa 3-tanga yengil. 1 ta tortish yetarli!"],
      ["Фальшивая монета из 3", "Из 3 монет одна легче остальных. За какое минимальное число взвешиваний на чашечных весах без гирь её можно найти?", "Взвешиваем 2 монеты: если равны — третья фальшивая, иначе та, что выше. Хватит 1 взвешивания!"],
      ["1", "2", "3", "4"], 0,
      { type: "scale", left: ["🪙₁"], right: ["🪙₂"], eq: "🪙₃ ?" }
    ),

    P("CH-039", "scales", "8-9", false,
      ["Eki basqıshlı tárez", "1-tárezde: ■ + ● = 13. 2-tárezde: ■ + ■ + ● = 21. ● (shar) neshege teń?", "Ekinshi teńlemeden birinshisin alsaq: ■ = 21 − 13 = 8. Demek ● = 13 − 8 = 5."],
      ["Ikki bosqichli tarozi", "1-tarozida: ■ + ● = 13. 2-tarozida: ■ + ■ + ● = 21. ● (shar) nechaga teng?", "Ikkinchisidan birinchisini ayiramiz: ■ = 8. Demak ● = 13 − 8 = 5."],
      ["Система на весах", "На 1-х весах ■ + ● = 13, на 2-х: ■ + ■ + ● = 21. Чему равен ●?", "Вычитаем первое из второго: ■ = 8, значит ● = 13 − 8 = 5."],
      ["4", "5", "6", "8"], 1,
      { type: "scale", left: ["■", "■", "●"], right: ["21"], eq: "■ + ● = 13" }
    ),

    P("CH-040", "scales", "8-9", false,
      ["9 teńgeden jeńil teńge", "9 teńgeniń birewi jeńil. Eki tabaqlı tárezde (girsiz) onı kepilli túrde tabıw ushın eń keminde neshe ólshew kerek?", "3-3-3 etip bólemiz: 1-ólshew jeńil úshlikti anıqlaydı, 2-ólshew sol úshlikten anıq teńgeni tabadı → 2 ólshew (3² = 9)."],
      ["9 tangadan yengilini topish", "9 tangadan bittasi yengil. Toshsiz tarozida uni kafolatli topish uchun kamida nechta tortish kerak?", "3-3-3 ga bo‘lamiz: 1-tortish guruhni, 2-tortish aniq tangani topadi → 2 ta tortish."],
      ["Фальшивая монета из 9", "Среди 9 монет одна легче. За сколько минимально взвешиваний без гирь её гарантированно найти?", "Делим на группы 3-3-3: 1-е взвешивание выделяет тройку, 2-е — нужную монету. Итого 2."],
      ["2", "3", "4", "5"], 0,
      { type: "scale", left: ["3🪙"], right: ["3🪙"], eq: "+ 3🪙" }
    ),

    P("CH-041", "scales", "8-9", false,
      ["Úsh figura sisteması", "● + ▲ = 10, ▲ + ■ = 14, ● + ■ = 12. Úshewiniń jıyındısı (● + ▲ + ■) neshege teń?", "Úsh teńlemeni qossaq: 2(● + ▲ + ■) = 36 → ● + ▲ + ■ = 18."],
      ["Uch shakl tizimi", "● + ▲ = 10, ▲ + ■ = 14, ● + ■ = 12. Uchala shakl yig‘indisi (● + ▲ + ■) nechaga teng?", "Uch tenglamani qo‘shamiz: 2(● + ▲ + ■) = 36 → ● + ▲ + ■ = 18."],
      ["Сумма трёх фигур", "● + ▲ = 10, ▲ + ■ = 14, ● + ■ = 12. Чему равна сумма ● + ▲ + ■?", "Складываем все три равенства: 2(● + ▲ + ■) = 36 → сумма равна 18."],
      ["16", "18", "20", "24"], 1,
      { type: "scale", left: ["●", "▲", "■"], right: ["?"], eq: "10, 14, 12" }
    ),

    P("CH-042", "scales", "8-9", false,
      ["Teń almastırıw", "2 ■ = 3 ▲ hám 1 ▲ = 4 ●. Onda 1 ■ neshe ● (shar) ǵa teń?", "2 ■ = 3 · (4 ●) = 12 ● → 1 ■ = 6 ●."],
      ["Teng almashtirish", "2 ■ = 3 ▲ va 1 ▲ = 4 ●. Unda 1 ■ nechta ● (shar) ga teng?", "2 ■ = 3 · 4 ● = 12 ● → 1 ■ = 6 ●."],
      ["Цепочка равновесий", "2 ■ уравновешивают 3 ▲, а 1 ▲ равен 4 ●. Сколько ● уравновесят 1 ■?", "2 ■ = 3 · 4 ● = 12 ● → 1 ■ = 6 ●."],
      ["4", "5", "6", "8"], 2,
      { type: "scale", left: ["■", "■"], right: ["▲", "▲", "▲"], eq: "▲ = 4●" }
    ),

    P("CH-043", "scales", "10-11", false,
      ["27 teńgeden jeńil teńge", "27 teńgeniń birewi jeńilirek. Girsiz tárezde onı kepilli tabıw ushın eń keminde neshe ólshew jetkilikli?", "Hár ólshew múmkinshilikti 3 ese qısqartadı: 3³ = 27, demek 3 ólshew jetkilikli."],
      ["27 tangadan yengili", "27 tangadan bittasi yengilroq. Toshsiz tarozida uni kafolatli topish uchun kamida nechta tortish yetarli?", "Har tortish variantlarni 3 barobar qisqartiradi: 3³ = 27 → 3 ta tortish."],
      ["Фальшивая монета из 27", "Из 27 монет одна легче. Каково минимальное число взвешиваний без гирь?", "Каждое взвешивание даёт 3 исхода: 3³ = 27, значит достаточно 3 взвешиваний."],
      ["2", "3", "4", "5"], 1,
      { type: "scale", left: ["9🪙"], right: ["9🪙"], eq: "+ 9🪙" }
    ),

    P("CH-044", "scales", "10-11", false,
      ["Baxet girleri (1, 3, 9 kg)", "1 kg, 3 kg hám 9 kg lıq 3 girden eki tabaqqa da qoyıp paydalanıp, 1 kg nan neshe kg ǵa shekemgi barlıq pútin massalardı ólshew múmkin?", "Úshlik simmetriyalıq sistemada 1 + 3 + 9 = 13 kg ǵa shekemgi barlıq pútin sanlar ólshenedi (mısalı 7 = 9 + 1 − 3)."],
      ["Bashe toshlari (1, 3, 9 kg)", "1, 3 va 9 kg toshlarni ikki pallaga ham qo‘yib, 1 kg dan necha kg gacha barcha butun massalarni tortish mumkin?", "1 + 3 + 9 = 13 kg gacha bo‘lgan barcha butun massalar (masalan, 7 = 9 + 1 − 3)."],
      ["Гири 1, 3 и 9 кг", "Имея гири 1, 3 и 9 кг и кладя их на обе чаши, какие целые массы от 1 до N кг можно взвесить?", "Все целые массы до 1 + 3 + 9 = 13 кг (например, 7 = 9 + 1 − 3)."],
      ["9", "12", "13", "15"], 2,
      { type: "scale", left: ["1", "9"], right: ["3", "?"], eq: "1, 3, 9 kg" }
    ),

    P("CH-045", "scales", "10-11", false,
      ["5 qap altın teńge", "5 qaptıń 4 ewinde 10 g lıq haqıyqıy, birewinde 9 g lıq jalǵan teńgeler bar. Elektron (sanlı) tárezde 1 ret ólshep jalǵan qaptı tabıw ushın qaplardan nesheden teńge alınadı?", "1-qaptan 1, 2-qaptan 2, 3-ten 3, 4-ten 4, 5-ten 5 teńge (jámi 15) alınadı; 150 g nan kemeygen gramm sanı qap nomerin beredi!"],
      ["5 qop tilla tanga", "5 qopdan 4 tasida 10 g, bittasida 9 g tangalar bor. Raqamli tarozida 1 marta tortib soxta qopni topish uchun jami nechta tanga olinadi?", "1+2+3+4+5 = 15 ta tanga olinadi; 150 g dan farq qaysi qop soxtaligini ko‘rsatadi."],
      ["5 мешков монет", "В 4 мешках монеты по 10 г, в одном — по 9 г. Чтобы найти фальшивый мешок за 1 взвешивание на цифровых весах, сколько монет берут по правилу 1, 2, 3, 4, 5?", "Берут 1 + 2 + 3 + 4 + 5 = 15 монет; недостача от 150 г равна номеру мешка!"],
      ["5", "10", "15", "20"], 2,
      { type: "scale", left: ["1+2+3+4+5"], right: ["150−k"], eq: "10g vs 9g" }
    ),

    P("CH-046", "scales", "10-11", false,
      ["Rıchag (iyin) teńsalmaqlıǵı", "Tárez tayansh noqatınan sol jaqqa 3 birlik qashıqlıqta 8 kg júk tur. Oń jaqta 4 birlik qashıqlıqta neshe kg júk onı teńlestiredi?", "Momentler teńligi: 3 × 8 = 4 × m → m = 24 / 4 = 6 kg."],
      ["Richag muvozanati", "Tayanchdan chapda 3 birlik masofada 8 kg yuk turibdi. O‘ngda 4 birlik masofada necha kg yuk muvozanatlaydi?", "Momentlar tengligi: 3 × 8 = 4 × m → m = 6 kg."],
      ["Равновесие рычага", "Слева на расстоянии 3 от опоры лежит 8 кг. Какой груз на расстоянии 4 справа уравновесит рычаг?", "По правилу моментов: 3 × 8 = 4 × m → m = 6 кг."],
      ["4", "5", "6", "7"], 2,
      { type: "scale", left: ["8 (×3)"], right: ["? (×4)"], eq: "3·8 = 4·m" }
    ),

    /* =====================================================================
       5. SYMMETRY & REFLECTIONS (11 puzzles: CH-047 .. CH-057)
       ===================================================================== */
    P("CH-047", "symmetry", "5-7", false,
      ["Kvadrattıń simmetriya ósleri", "Kvadrattıń barlıǵı neshe simmetriya ósi bar?", "2 ortalıq (gorizontal hám vertikal) + 2 diagonal = jámi 4 simmetriya ósi."],
      ["Kvadratning simmetriya o‘qlari", "Kvadratda jami nechta simmetriya o‘qi bor?", "2 ta o‘rta chiziq + 2 ta diagonal = jami 4 ta simmetriya o‘qi."],
      ["Оси симметрии квадрата", "Сколько всего осей симметрии у квадрата?", "2 срединные линии + 2 диагонали = всего 4 оси симметрии."],
      ["2", "3", "4", "6"], 2,
      { type: "symAxes", shape: "square", axes: 4 }
    ),

    P("CH-048", "symmetry", "5-7", false,
      ["Tuwrı múyeshliktiń ósleri", "Kvadrat bolmaǵan tuwrı múyeshliktiń neshe simmetriya ósi bar?", "Tek 2 simmetriya ósi bar (qabırǵalar ortasınan ótetuǵın); diagonalları simmetriya ósi emes."],
      ["To‘g‘ri to‘rtburchak o‘qlari", "Kvadrat bo‘lmagan to‘g‘ri to‘rtburchakning nechta simmetriya o‘qi bor?", "Faqat 2 ta (tomonlar o‘rtasidan o‘tuvchi); diagonallari o‘q bo‘lmaydi."],
      ["Оси прямоугольника", "Сколько осей симметрии у прямоугольника (не квадрата)?", "Ровно 2 оси (через середины сторон); диагонали осями не являются."],
      ["1", "2", "3", "4"], 1,
      { type: "symAxes", shape: "rect", axes: 2 }
    ),

    P("CH-049", "symmetry", "5-7", true,
      ["Aynalıq kletkanı toltırıw", "4×4 torda vertikal ayna ósi sol jaqta 3 boyalǵan kletkaǵa iye. Simmetriyalıq súwret shıǵıwı ushın oń jaqta neshe kletka boyalıwı kerek?", "Ayna simmetriyası boyınsha sol jaqtaǵı hár 1 kletkaǵa oń jaqta 1 kletka sáykes keledi: jámi 3 kletka."],
      ["Ko‘zgu kataklarini to‘ldirish", "4×4 to‘rda vertikal o‘qning chap tomonida 3 ta katak bo‘yalgan. Simmetrik shakl uchun o‘ng tomonda nechta katak bo‘yalishi kerak?", "Ko‘zgu aksida chapdagi har bir katakka o‘ngda bitta katak mos keladi: 3 ta."],
      ["Зеркальная сетка", "Слева от вертикальной оси на сетке 4×4 закрашено 3 клетки. Сколько клеток нужно закрасить справа для симметрии?", "Каждой клетке слева соответствует ровно одна симметричная клетка справа: 3 клетки."],
      ["2", "3", "4", "6"], 1,
      { type: "mirrorGrid", size: 4, leftCells: [[0, 1], [1, 0], [2, 1]], answer: 3 }
    ),

    P("CH-050", "symmetry", "8-9", false,
      ["Búklengen qaǵazdaǵı tesik", "Kvadrat qaǵaz ortasınan 2 ret búklenip (4 qabat), orayǵa jaqın jerinen 1 tesik tesildi. Qaǵazdı ashqanda neshe tesik kórinedi?", "4 qabat birge tesilgeni ushın ashqanda 4 tesik payda boladı."],
      ["Buklangan qog‘ozdagi teshik", "Kvadrat qog‘oz o‘rtasidan 2 marta buklanib (4 qavat), ichki qismidan 1 teshik teshildi. Ochilganda nechta teshik ko‘rinadi?", "4 qavat birga teshilgani uchun ochilganda 4 ta teshik chiqadi."],
      ["Отверстия на сложенном листе", "Квадратный лист сложили пополам дважды (4 слоя) и пробили 1 дырку не на сгибе. Сколько дырок будет на развёрнутом листе?", "Пробито 4 слоя одновременно, поэтому на листе окажется 4 отверстия."],
      ["2", "3", "4", "8"], 2,
      { type: "paperFold", folds: 2, holes: 4 }
    ),

    P("CH-051", "symmetry", "8-9", false,
      ["Aynadaǵı saat", "Sifrsız mexanikalıq saat aynada 3:00 di kórsetip tur. Haqıyqıy waqıt neshe?", "Vertikal aynada 3 ↔ 9 bolıp almasadı: 12:00 − 3:00 = 9:00."],
      ["Ko‘zgudagi soat", "Raqamsiz soat ko‘zguda 3:00 ni ko‘rsatmoqda. Haqiqiy vaqt necha?", "Vertikal ko‘zguda 3 va 9 almashadi: 12:00 − 3:00 = 9:00."],
      ["Часы в зеркале", "Часы без цифр в зеркале показывают 3:00. Который сейчас час на самом деле?", "В вертикальном зеркале 3 отражается в 9: 12:00 − 3:00 = 9:00."],
      ["6:00", "8:00", "9:00", "10:00"], 2,
      { type: "mirrorClock", mirrorH: 3, mirrorM: 0, realH: 9, realM: 0 }
    ),

    P("CH-052", "symmetry", "8-9", false,
      ["Aynadaǵı saat (minutlar menen)", "Saat aynada 4:20 nı kórsetip tur. Haqıyqıy waqıt neshe?", "11:60 − 4:20 = 7:40!"],
      ["Ko‘zgudagi soat (daqiqalar bilan)", "Soat ko‘zguda 4:20 ni ko‘rsatmoqda. Haqiqiy vaqt necha?", "11:60 − 4:20 = 7:40!"],
      ["Зеркальные часы с минутами", "В зеркале часы показывают 4:20. Каково настоящее время?", "Вычитаем из 11:60: 11:60 − 4:20 = 7:40!"],
      ["7:20", "7:40", "8:20", "8:40"], 1,
      { type: "mirrorClock", mirrorH: 4, mirrorM: 20, realH: 7, realM: 40 }
    ),

    P("CH-053", "symmetry", "8-9", false,
      ["Turaqlı altımúyeshlik", "Turaqlı 6-múyeshliktiń barlıǵı neshe simmetriya ósi bar?", "3 qarama-qarsı ushlardan + 3 qarama-qarsı qabırǵa ortasınan = 6 simmetriya ósi."],
      ["Muntazam oltiburchak", "Muntazam 6-burchakning jami nechta simmetriya o‘qi bor?", "3 ta qarama-qarshi uchdan va 3 ta tomon o‘rtasidan = 6 ta o‘q."],
      ["Оси правильного шестиугольника", "Сколько осей симметрии у правильного шестиугольника?", "3 через противоположные вершины + 3 через середины сторон = 6 осей."],
      ["3", "4", "6", "12"], 2,
      { type: "symAxes", shape: "hex", axes: 6 }
    ),

    P("CH-054", "symmetry", "8-9", false,
      ["Hárip simmetriyası", "H, N, S, Z háripleriniń qaysısı HÁM vertikal, HÁM gorizontal ayna simmetriyasına iye?", "N, S, Z tek oraylıq (180°) simmetriyaǵa iye; tek «H» hám vertikal, hám gorizontal ayna simmetriyasına iye!"],
      ["Harf simmetriyasi", "H, N, S, Z harflaridan qaysi biri HAM vertikal, HAM gorizontal ko‘zgu simmetriyasiga ega?", "N, S, Z faqat markaziy (180°) simmetriyaga ega; «H» esa ikkala o‘qqa nisbatan simmetrik!"],
      ["Симметрия букв", "Какая из букв H, N, S, Z имеет И вертикальную, И горизонтальную ось зеркальной симметрии?", "N, S, Z имеют лишь центральную симметрию (180°), а «H» симметрична относительно обеих осей!"],
      ["H", "N", "S", "Z"], 0,
      { type: "letterSym", letters: ["H", "N", "S", "Z"], answer: "H" }
    ),

    P("CH-055", "symmetry", "10-11", false,
      ["Aylanba simmetriya múyeshi", "5-ushtlı turaqlı juldız óz-ózine dál túsiwi ushın eń kishi neshe gradusqa burılıwı kerek?", "360° / 5 = 72°."],
      ["Aylanma simmetriya burchagi", "5 qirrali muntazam yulduz o‘z-o‘ziga tushishi uchun eng kamida necha gradus burilishi kerak?", "360° / 5 = 72°."],
      ["Угол поворотной симметрии", "На какой наименьший угол нужно повернуть правильную 5-конечную звезду, чтобы она совпала сама с собой?", "360° / 5 = 72°."],
      ["36°", "60°", "72°", "90°"], 2,
      { type: "symAxes", shape: "star5", axes: 5 }
    ),

    P("CH-056", "symmetry", "10-11", false,
      ["Eki ayna arasındaǵı keskinler", "Eki tegis ayna bir-birine 90° múyesh penen qoyılǵan. Olar arasındaǵı 1 predmettiń aynalarda barlıǵı neshe keskin (súwret) kórinedi?", "Formula: 360°/α − 1 = 360°/90° − 1 = 3 keskin (2 tuwrı + 1 qos shaǵılıw)."],
      ["Ikki ko‘zgu orasidagi tasvirlar", "Ikki tekis ko‘zgu o‘zaro 90° burchak ostida qo‘yilgan. Oradagi 1 buyumning jami nechta tasviri ko‘rinadi?", "Formula: 360°/90° − 1 = 3 ta tasvir."],
      ["Два зеркала под 90°", "Два плоских зеркала поставлены под углом 90°. Сколько отражений одного предмета будет видно?", "По формуле 360°/90° − 1 = 3 отражения (2 прямых и 1 двойное в углу)."],
      ["2", "3", "4", "5"], 1,
      { type: "mirrorAngle", angle: 90, images: 3 }
    ),

    P("CH-057", "symmetry", "10-11", false,
      ["Úsh ret búklengen qaǵaz", "Kvadrat qaǵaz 3 ret teń ortasınan búklenip (8 qabat), búklew sızıǵına tiymeytuǵın 1 tesik tesildi. Ashqanda neshe tesik shıǵadı?", "Hár búklew qabatlar sanın 2 ese arttıradı: 2³ = 8 tesik."],
      ["Uch marta buklangan qog‘oz", "Qog‘oz 3 marta teng buklanib (8 qavat), buklama chetiga tegmaydigan 1 teshik teshildi. Ochilganda nechta teshik chiqadi?", "Har buklash qavatlarni 2 barobar oshiradi: 2³ = 8 ta teshik."],
      ["Трижды сложенный лист", "Лист сложили пополам 3 раза и прокололи 1 отверстие вдали от сгибов. Сколько отверстий окажется на листе?", "После 3 сгибов получается 2³ = 8 слоёв, значит 8 отверстий."],
      ["4", "6", "8", "12"], 2,
      { type: "paperFold", folds: 3, holes: 8 }
    ),

    /* =====================================================================
       6. TANGRAM & AREA DISSECTION (11 puzzles: CH-058 .. CH-068)
       ===================================================================== */
    P("CH-058", "tangram", "5-7", true,
      ["Tangramnıń úlken úshmúyeshligi", "Klassikalıq 7 bólekli kvadrat tangramda 1 úlken úshmúyeshlik barlıq maydannıń qanday bólegin iyeleydi?", "Eki úlken úshmúyeshlik kvadrattıń teń yarımın (1/2) iyeleydi, demek birewi 1/4 bólegi."],
      ["Tangramning katta uchburchagi", "Klassik 7 bo‘lakli kvadrat tangramda 1 ta katta uchburchak butun yuzaning qanday ulushini egallaydi?", "Ikki katta uchburchak kvadratning yarmini (1/2) egallaydi, demak bittasi 1/4 qismi."],
      ["Большой треугольник танграма", "Какую долю площади всего квадрата занимает 1 большой треугольник классического танграма?", "Два больших треугольника составляют ровно половину квадрата, значит один — ровно 1/4."],
      ["1/2", "1/4", "1/8", "1/16"], 1,
      { type: "tangram", highlight: "bigTri", fraction: "1/4" }
    ),

    P("CH-059", "tangram", "5-7", true,
      ["Tangramdaǵı kishi kvadrat", "7 bólekli tangramnıń maydanı 16 sm² bolsa, ishindegi kishi kvadrat bóleginiń maydanı neshe sm²?", "Kishi kvadrat tangramnıń 1/8 bólegi: 16 / 8 = 2 sm²."],
      ["Tangramdagi kichik kvadrat", "7 bo‘lakli tangram yuzasi 16 sm² bo‘lsa, ichidagi kichik kvadrat bo‘lagining yuzasi necha sm²?", "Kichik kvadrat tangramning 1/8 qismi: 16 / 8 = 2 sm²."],
      ["Малый квадрат танграма", "Если площадь всего танграма 16 см², какова площадь его маленького квадрата?", "Малый квадрат составляет 1/8 всей площади: 16 / 8 = 2 см²."],
      ["1", "2", "4", "8"], 1,
      { type: "tangram", highlight: "square", fraction: "1/8" }
    ),

    P("CH-060", "tangram", "5-7", true,
      ["Tangramnıń eń kishi úshmúyeshligi", "Klassikalıq tangramda 1 kishi kvadrat neshe kishi úshmúyeshlikten quraladı?", "Kishi kvadrat (1/8) dál 2 kishi úshmúyeshlikke (2 × 1/16) teń."],
      ["Tangramning eng kichik uchburchagi", "Klassik tangramda 1 kichik kvadrat nechta eng kichik uchburchakdan iborat?", "Kichik kvadrat (1/8) aynan 2 ta eng kichik uchburchak (1/16) ga teng."],
      ["Маленькие треугольники", "Из скольких самых маленьких треугольников танграма можно сложить его малый квадрат?", "Малый квадрат (1/8) складывается ровно из 2 маленьких треугольников (по 1/16)."],
      ["2", "3", "4", "6"], 0,
      { type: "tangram", highlight: "smallTri", fraction: "1/16" }
    ),

    P("CH-061", "tangram", "5-7", true,
      ["Ortalar kvadrati", "Maydanı 20 sm² bolǵan kvadrattıń 4 qabırǵası ortaların qosıp ishki kvadrat sızıldı. Ishki kvadrattıń maydanı neshe sm²?", "Sırtqı 4 múyeshli úshmúyeshlik ishki kvadratqa búklenip dál jabısadı — ishki kvadrat bárqulla yarım maydan: 20 / 2 = 10 sm²."],
      ["O‘rtalar kvadrati", "Yuzasi 20 sm² kvadratning 4 tomoni o‘rtalarini tutashtirib ichki kvadrat chizildi. Ichki kvadrat yuzasi necha sm²?", "Tashqi 4 burchak uchburchagi ichki kvadratga teng — ichki kvadrat doim yarmi: 20 / 2 = 10 sm²."],
      ["Квадрат из середин сторон", "Соединили середины сторон квадрата площадью 20 см². Чему равна площадь внутреннего квадрата?", "4 угловых треугольника в сумме равны внутреннему квадрату, значит его площадь ровно половина: 10 см²."],
      ["5", "8", "10", "12"], 2,
      { type: "midSquare", outerArea: 20, innerArea: 10 }
    ),

    P("CH-062", "tangram", "8-9", true,
      ["Tangram parallelogrammı", "Tangramdaǵı parallelogramm hám kishi kvadratnıń maydanları qanday qatnasta?", "Eki figura da dál 2 kishi úshmúyeshlikten (1/8) quralǵan — maydanları teń (1:1)!"],
      ["Tangram parallelogrammi", "Tangramdagi parallelogramm va kichik kvadrat yuzalari qanday nisbatda?", "Ikkalasi ham 2 ta kichik uchburchakdan (1/8) iborat — yuzalari teng (1:1)!"],
      ["Параллелограмм танграма", "Как относятся площади параллелограмма и малого квадрата в классическом танграме?", "Обе фигуры состоят из 2 маленьких треугольников (по 1/8) — их площади равны (1:1)!"],
      ["1 : 1", "1 : 2", "2 : 3", "3 : 4"], 0,
      { type: "tangram", highlight: "para", fraction: "1/8" }
    ),

    P("CH-063", "tangram", "8-9", true,
      ["Tuwrı múyeshlik ishindegi úshmúyeshlik", "Maydanı 24 bolǵan tuwrı múyeshliktiń tómengi qabırǵası tolıq tiykar, úshinshi ushı joqarǵı qabırǵada jatqan úshmúyeshliktiń maydanı neshe?", "Tiykar = a, biyiklik = b bolǵanlıqtan, S = ab/2 = 24/2 = 12 (ushı qayerde bolıwınan qáttiy názer!)."],
      ["To‘rtburchak ichidagi uchburchak", "Yuzasi 24 bo‘lgan to‘g‘ri to‘rtburchak ichida asosi pastki tomon, uchi yuqori tomonda yotgan uchburchak yuzasi necha?", "Asos a, balandlik b bo‘lgani uchun S = ab/2 = 12 (uchining joyidan qat’i nazar)."],
      ["Треугольник в прямоугольнике", "Основание треугольника — нижняя сторона прямоугольника площадью 24, вершина лежит на верхней стороне. Чему равна его площадь?", "Основание равно a, высота равна b, поэтому S = ab/2 = 12 независимо от положения вершины!"],
      ["8", "10", "12", "16"], 2,
      { type: "rectTri", rectArea: 24, triArea: 12 }
    ),

    P("CH-064", "tangram", "8-9", true,
      ["Boyalǵan «jelken» maydanı", "4×4 birlik kvadratta 1 kletka qıyalap kesilgen (0;0)→(4;0)→(2;4) úshmúyeshlik maydanı neshe birlik²?", "Tiykar = 4, biyiklik = 4 → S = 4·4 / 2 = 8 birlik²."],
      ["Bo‘yalgan «yelkan» yuzasi", "4×4 birlik kvadratda asosi 4 va balandligi 4 bo‘lgan uchburchak yuzasi necha birlik²?", "S = (4 × 4) / 2 = 8 birlik²."],
      ["Площадь паруса на сетке", "На сетке 4×4 построен треугольник с вершинами (0,0), (4,0), (2,4). Чему равна его площадь?", "Основание 4, высота 4 → S = 4·4 / 2 = 8 кв. ед."],
      ["6", "8", "10", "12"], 1,
      { type: "rectTri", rectArea: 16, triArea: 8 }
    ),

    P("CH-065", "tangram", "10-11", true,
      ["Domino menen jabıw", "4×4 kvadrat taxtadan qarama-qarsı 2 múyesh kletkası kesip taslandı (14 kletka qaldı). Onı 7 dana 1×2 domino menen tolıq jabıw múmkin be?", "Qarama-qarsı múyeshler birdey reńde (mısalı, 2 aq kesildi: 8 qara, 6 aq qaldı). Hár domino 1 aq + 1 qara jabatuǵınlıqtan, MÚMKIN EMES!"],
      ["Domino bilan qoplash", "4×4 shaxmat taxtasidan qarama-qarshi 2 burchak katagi kesildi (14 katak). Uni 7 ta 1×2 domino bilan qoplash mumkinmi?", "Qarama-qarshi burchaklar bir xil rangda, shuning uchun oq va qora kataklar soni teng emas (6 va 8). Mumkin emas!"],
      ["Покрытие доминошками", "Из доски 4×4 вырезали 2 противоположных угла (осталось 14 клеток). Можно ли замостить её 7 доминошками 1×2?", "Противоположные углы одного цвета, поэтому осталось 8 чёрных и 6 белых клеток. Каждая доминошка закрывает 1+1 — невозможно!"],
      [LO("Yaq, reńler teń emes", "Yo‘q, ranglar teng emas", "Нет, цветов не поровну"), LO("Awa, 7 domino jetedi", "Ha, 7 domino yetadi", "Да, 7 доминошек хватит"), LO("Tek 6 domino menen", "Faqat 6 domino bilan", "Только 6 доминошками"), LO("Tek múyeshten baslasa", "Faqat burchakdan boshlasa", "Только от угла")], 0,
      { type: "checkerBoard", size: 4, cutCorners: true }
    ),

    P("CH-066", "tangram", "10-11", true,
      ["L-tromino hám 4×4 taxta", "4×4 taxtadan qálegen 1 kletka alınǵanda, qalǵan 15 kletkanı 3 kletkalı L-tromino bólekleri menen tolıq jabıw ushın neshe L-tromino kerek?", "15 / 3 = 5 L-tromino (hám 2ⁿ×2ⁿ taxtada 1 kletka alınǵanda bárqulla tolıq jabıladı!)."],
      ["L-tromino va 4×4 taxta", "4×4 taxtadan istalgan 1 katak olinganda, qolgan 15 katakni nechta 3 katakli L-tromino bilan to‘liq qoplash mumkin?", "15 / 3 = 5 ta L-tromino bilan har doim to‘liq qoplanadi."],
      ["Уголки на доске 4×4", "Из доски 4×4 удалили любую 1 клетку. Сколько L-тримино (из 3 клеток) полностью закроют оставшуюся часть?", "15 / 3 = 5 уголков (по индукции для любой доски 2ⁿ×2ⁿ без одной клетки)."],
      ["4", "5", "6", "7"], 1,
      { type: "trominoGrid", size: 4, pieces: 5 }
    ),

    P("CH-067", "tangram", "10-11", true,
      ["Kvadrat ishindegi eki qabatlı ortalar", "Maydanı 32 bolǵan kvadrattıń ortaların qosıp 2-kvadrat, onıń ortaların qosıp 3-kvadrat sızıldı. 3-kvadrattıń maydanı neshe?", "Hár qádemde maydan 2 ese kishireyedi: 32 → 16 → 8."],
      ["Ikki marta ichki kvadrat", "Yuzasi 32 kvadratning o‘rtalaridan 2-kvadrat, uning o‘rtalaridan 3-kvadrat chizildi. 3-kvadrat yuzasi necha?", "Har qadamda yuza 2 barobar kamayadi: 32 → 16 → 8."],
      ["Двойной вписанный квадрат", "В квадрат площадью 32 вписали квадрат по серединам сторон, а в него — ещё один. Какова площадь третьего квадрата?", "На каждом шаге площадь уменьшается вдвое: 32 → 16 → 8."],
      ["4", "8", "12", "16"], 1,
      { type: "midSquare", outerArea: 32, innerArea: 8, nested: true }
    ),

    P("CH-068", "tangram", "10-11", true,
      ["Qıya kvadrat (Pifagor kesimi)", "5×5 torda ushları (1,0), (5,1), (4,5), (0,4) noqatlarında jatqan qıya kvadrattıń maydanı neshe?", "Qabırǵası √(4² + 1²) = √17, demek maydanı S = 17 (yamasa 25 − 4·(4·1/2) = 17)."],
      ["Qiya kvadrat yuzasi", "5×5 to‘rda uchlari (1,0), (5,1), (4,5), (0,4) bo‘lgan qiya kvadrat yuzasi nechaga teng?", "Tomoni √(4² + 1²) = √17, demak yuzasi S = 17 (yoki 25 − 8 = 17)."],
      ["Наклонный квадрат на сетке", "На сетке 5×5 построен квадрат с вершинами (1,0), (5,1), (4,5), (0,4). Чему равна его площадь?", "Сторона равна √(4² + 1²) = √17, площадь S = 17 (или 25 − 4·2 = 17)."],
      ["13", "15", "17", "19"], 2,
      { type: "tiltedSquare", a: 4, b: 1, area: 17 }
    ),

    /* =====================================================================
       7. WATER JUG PUZZLES (11 puzzles: CH-069 .. CH-079)
       ===================================================================== */
    P("CH-069", "water", "5-7", true,
      ["5 L hám 3 L ıdıstan 2 L alıw", "5 L hám 3 L bos ıdıslar bar. 5 L dı toltırıp 3 L ǵa quysańız, 5 L ıdısta neshe litr suw qaladı?", "5 − 3 = 2 litr! Tek 2 hárekette anıq 2 L alınadı."],
      ["5 L va 3 L idishdan 2 L olish", "5 L va 3 L bo‘sh idishlar bor. 5 L ni to‘ldirib 3 L ga quysangiz, katta idishda necha litr qoladi?", "5 − 3 = 2 litr!"],
      ["2 литра из 5 л и 3 л", "Есть пустые сосуды 5 л и 3 л. Наполнив 5 л и перелив в 3 л, сколько литров останется в большом?", "5 − 3 = 2 литра!"],
      ["1 L", "2 L", "3 L", "4 L"], 1,
      { type: "waterJugs", capA: 5, capB: 3, target: 2, solA: 2, solB: 3 }
    ),

    P("CH-070", "water", "5-7", true,
      ["5 L hám 3 L ıdıstan 4 L alıw", "Klassikalıq másele: 5 L hám 3 L ıdıslar menen dál 4 L suwdı alıw ushın eń az neshe quyıw/toltırıw qádemi kerek?", "5→toltır (1), 5→3 (2: 2L qaldı), 3→tók (3), 2L→3 (4), 5→toltır (5), 5→3 ke 1L (6: 5L de 4L qaldı) = 6 qádem!"],
      ["5 L va 3 L idishdan 4 L olish", "5 L va 3 L idishlar yordamida aynan 4 L suv olish uchun eng kamida nechta amal kerak?", "5 to‘ldir → 3 ga quy (2 qoladi) → 3 ni to‘k → 2 ni 3 ga quy → 5 to‘ldir → 1 L ni 3 ga quy = 6 amal."],
      ["Классика: 4 л из 5 л и 3 л", "За сколько минимально шагов (налить/вылить/перелить) можно отмерить ровно 4 л сосудами 5 л и 3 л?", "Налить 5 → в 3 (осталось 2) → вылить 3 → перелить 2 в 3 → налить 5 → долить 1 в 3 = 6 шагов!"],
      ["4", "5", "6", "8"], 2,
      { type: "waterJugs", capA: 5, capB: 3, target: 4, solA: 4, solB: 3 }
    ),

    P("CH-071", "water", "5-7", true,
      ["7 L hám 4 L ıdıstan 3 L alıw", "7 L hám 4 L bos ıdıslar bar. 3 L suwdı alıw ushın eń keminde neshe háreket jetkilikli?", "1) 7 L dı toltıramız; 2) 7 L dan 4 L ǵa quyamız → 7 L ıdısta 3 L qaladı. Jámi 2 háreket!"],
      ["7 L va 4 L idishdan 3 L", "7 L va 4 L idishlar bilan 3 L suv olish uchun eng kamida nechta amal yetarli?", "1) 7 L to‘ldiramiz; 2) 4 L ga quyamiz → 3 L qoladi. Jami 2 amal!"],
      ["3 литра из 7 л и 4 л", "За сколько минимально действий можно получить ровно 3 л сосудами 7 л и 4 л?", "1) Налить 7 л; 2) Перелить в 4 л — останется 3 л. Всего 2 действия!"],
      ["1", "2", "3", "4"], 1,
      { type: "waterJugs", capA: 7, capB: 4, target: 3, solA: 3, solB: 4 }
    ),

    P("CH-072", "water", "5-7", true,
      ["9 L hám 4 L ıdıstan 1 L alıw", "9 L dı toltırıp, 4 L ıdısqa 2 ret toltırıp tóksek, 9 L ıdısta neshe litr qaladı?", "9 − 4 − 4 = 1 litr!"],
      ["9 L va 4 L idishdan 1 L", "9 L ni to‘ldirib, 4 L idishga 2 marta to‘ldirib to‘ksak, 9 L idishda necha litr qoladi?", "9 − 4 − 4 = 1 litr!"],
      ["1 литр из 9 л и 4 л", "Наполнили 9 л и дважды отлили по 4 л. Сколько литров осталось в большом сосуде?", "9 − 4 − 4 = 1 литр!"],
      ["1 L", "2 L", "3 L", "5 L"], 0,
      { type: "waterJugs", capA: 9, capB: 4, target: 1, solA: 1, solB: 0 }
    ),

    P("CH-073", "water", "10-11", true,
      ["6 L hám 4 L ıdıstan 3 L alıw múmkin be?", "Tek 6 L hám 4 L ıdıslar menen dál 3 L suw ólshep alıw múmkin be?", "EÚUB(6, 4) = 2. Barlıq alına alatuǵın kólemler jup sanlar (2, 4, 6); taq 3 L alıw MÚMKIN EMES!"],
      ["6 L va 4 L idishdan 3 L olish", "Faqat 6 L va 4 L idishlar bilan aynan 3 L suv o‘lchab olish mumkinmi?", "EKUB(6, 4) = 2. Faqat juft litrlar (2, 4, 6) olinadi; 3 L olish mumkin emas!"],
      ["Можно ли получить 3 л из 6 л и 4 л?", "Можно ли сосудами 6 л и 4 л отмерить ровно 3 л воды?", "НОД(6, 4) = 2, значит любые комбинации дадут лишь чётное число литров — 3 л невозможно!"],
      [LO("Yaq, tek jup litrlar shıǵadı", "Yo‘q, faqat juft litrlar chiqadi", "Нет, получаются только чётные"), LO("Awa, 4 qádemde", "Ha, 4 qadamda", "Да, за 4 шага"), LO("Awa, 6 qádemde", "Ha, 6 qadamda", "Да, за 6 шагов"), LO("Awa, 8 qádemde", "Ha, 8 qadamda", "Да, за 8 шагов")], 0,
      { type: "waterJugs", capA: 6, capB: 4, target: 3, impossible: true, solA: 2, solB: 4 }
    ),

    P("CH-074", "water", "8-9", true,
      ["8 L suwdı teń eki bóliw", "8 L tolı gúze, bos 5 L hám 3 L gúzeler bar. Suwdı tókpesten 4 L + 4 L etip bóliwdiń eń qısqa jolında birinshi quyıw qanday?", "8→5 (3,5,0), 5→3 (3,2,3), 3→8 (6,2,0), 5→3 (6,0,2), 8→5 (1,5,2), 5→3 (1,4,3), 3→8 (4,4,0) — eń qısqa 7 qádem 8→5 ten baslanadı!"],
      ["8 L suvni teng bo‘lish", "8 L to‘la ko‘za, bo‘sh 5 L va 3 L ko‘zalar bor. Suvni to‘kmasdan 4 L + 4 L qilishning eng qisqa yo‘lida 1-qadam qanday?", "8 L dan 5 L ga quyib boshlanadi (7 qadam): (3,5,0) → (3,2,3) → ... → (4,4,0)."],
      ["Разделить 8 л пополам", "Полный кувшин 8 л и пустые 5 л и 3 л. С какого переливания начинается кратчайший путь к 4 л + 4 л?", "Начинаем с 8 л → 5 л: (3,5,0) → (3,2,3) → (6,2,0) → (6,0,2) → (1,5,2) → (1,4,3) → (4,4,0)."],
      ["8 L → 5 L", "5 L → 3 L", "3 L → 8 L", LO("Bóliw múmkin emes", "Bo‘lish mumkin emas", "Невозможно")], 0,
      { type: "waterJugs", capA: 8, capB: 5, target: 4, solA: 4, solB: 4 }
    ),

    P("CH-075", "water", "8-9", true,
      ["7 L hám 5 L ıdıstan 6 L", "7 L hám 5 L ıdıslar menen 6 L alıw jolında: 7→5 (2 qaldı), 5 tók, 2→5, 7 toltır, 7→5 (3 quyıldı). Endi 7 L ıdısta neshe qaldı?", "7 − 3 = 4 L. Sol jol menen dawam etip: 5 tók, 4→5, 7 toltır, 7→5 (1 quyıldı) → 6 L alınadı! Sorawdaǵı qádemde 4 L."],
      ["7 L va 5 L idishdan oraliq qadam", "7→5 (2 qoldi), 5 to‘k, 2→5, 7 to‘ldir, 7→5 (3 quyildi). Shu bosqichda 7 L idishda necha litr qoldi?", "5 L idishda 2 L bor edi, yana 3 L sig‘di: 7 − 3 = 4 L qoldi!"],
      ["Промежуточный шаг (7 л и 5 л)", "Налили 7→5 (осталось 2), вылили 5, перелили 2→5, наполнили 7 и долили 5 до краёв. Сколько осталось в 7 л?", "В сосуд 5 л долили 5 − 2 = 3 л, значит в 7 л осталось 7 − 3 = 4 л."],
      ["2 L", "3 L", "4 L", "6 L"], 2,
      { type: "waterJugs", capA: 7, capB: 5, target: 4, solA: 4, solB: 5 }
    ),

    P("CH-076", "water", "8-9", true,
      ["6 L hám 9 L ıdıslar múmkinshiligi", "Tek 6 L hám 9 L ıdıslar járdeminde tómendegi kólemlerdiń QAYSISIN ólshep alıw MÚMKIN?", "EÚUB(6, 9) = 3. Tek 3 ke bólinetuǵın sanlar (3, 6, 9) alınadı — demek 3 L!"],
      ["6 L va 9 L idishlar imkoniyati", "Faqat 6 L va 9 L idishlar yordamida quyidagilardan QAYSI birini o‘lchash mumkin?", "EKUB(6, 9) = 3, demak faqat 3 ga karrali hajmlar (3, 6, 9) olinadi — 3 L!"],
      ["Что отмерить сосудами 6 л и 9 л?", "Какой из объёмов МОЖНО отмерить сосудами 6 л и 9 л?", "НОД(6, 9) = 3, поэтому доступны только кратные 3 литрам — 3 л!"],
      ["2 L", "3 L", "4 L", "5 L"], 1,
      { type: "waterJugs", capA: 9, capB: 6, target: 3, solA: 3, solB: 6 }
    ),

    P("CH-077", "water", "10-11", true,
      ["Bezu teoreması hám ıdıslar", "8 L hám 11 L ıdıslar menen 1 den 11 ge shekemgi barlıq pútin litrlerdi alıw múmkin be?", "EÚUB(8, 11) = 1 (óz-ara ápiwayı sanlar), demek Bezu teoreması boyınsha 1..11 barlıq pútin litr alınadı!"],
      ["Bezu teoremasi va idishlar", "8 L va 11 L idishlar yordamida 1 dan 11 gacha barcha butun litrlarni olish mumkinmi?", "EKUB(8, 11) = 1 (o‘zaro tub), demak 1 dan 11 gacha barcha butun hajmlar olinadi!"],
      ["Взаимно простые сосуды 8 л и 11 л", "Можно ли сосудами 8 л и 11 л отмерить любой целый объём от 1 до 11 литров?", "НОД(8, 11) = 1, по теореме Безу доступен любой целый объём от 1 до 11 л!"],
      [LO("Awa, EÚUB(8,11)=1", "Ha, EKUB(8,11)=1", "Да, так как НОД(8,11)=1"), LO("Yaq, tek jup sanlar", "Yo‘q, faqat juftlar", "Нет, только чётные"), LO("Tek 3 hám 5 L", "Faqat 3 va 5 L", "Только 3 и 5 л"), LO("Yaq, 1 L alınbaydı", "Yo‘q, 1 L olinmaydi", "Нет, 1 л нельзя")], 0,
      { type: "waterJugs", capA: 11, capB: 8, target: 1, solA: 1, solB: 8 }
    ),

    P("CH-078", "water", "10-11", true,
      ["10 L dı 7 L hám 3 L menen 5+5 bóliw", "10 L tolı ıdıs hám bos 7 L, 3 L ıdıslar bar. 10→7, 7→3, 3→10, 4→3, 3→10 nan keyin ıdıslarda (10, 7, 3) neshe litrden bar?", "Qádemler: (10,0,0)→(3,7,0)→(3,4,3)→(6,4,0)→(6,1,3)→(9,1,0). Demek 7 L ıdısta 1 L qaldı!"],
      ["10 L ni 7 L va 3 L bilan bo‘lish", "(10,0,0) → 10→7 → 7→3 → 3→10 → 7→3 → 3→10 qadamlaridan so‘ng 7 L idishda necha litr qoladi?", "(3,7,0)→(3,4,3)→(6,4,0)→(6,1,3)→(9,1,0): 7 L idishda 1 L qoladi."],
      ["Раздел 10 л с помощью 7 л и 3 л", "После шагов 10→7, 7→3, 3→10, 7→3, 3→10 сколько литров окажется в сосуде 7 л?", "(3,7,0)→(3,4,3)→(6,4,0)→(6,1,3)→(9,1,0): в сосуде 7 л останется ровно 1 л."],
      ["1 L", "2 L", "4 L", "5 L"], 0,
      { type: "waterJugs", capA: 10, capB: 7, target: 1, solA: 9, solB: 1 }
    ),

    P("CH-079", "water", "10-11", true,
      ["Eki qum saatı (7 min hám 4 min)", "7 minutlıq hám 4 minutlıq qum saatların bir waqıtta baslap, 4 min pitkende onı awdaramız. 7 min pitkende 4 likte neshe minut qalǵan boladı?", "4 minutlıq saat awdarılǵannan keyin 7 − 4 = 3 minut ótti, demek onda 4 − 3 = 1 minut qaldı!"],
      ["Ikki qum soati (7 min va 4 min)", "7 va 4 daqiqalik qum soatlari birga boshlandi. 4 daqiqa tugagach u ag‘darildi. 7 daqiqa tugaganda 4 likda necha daqiqa qolgan bo‘ladi?", "4 lik ag‘darilgandan 3 daqiqa o‘tdi, unda 4 − 3 = 1 daqiqa qoldi!"],
      ["Песочные часы 7 мин и 4 мин", "Часы на 7 и 4 мин запустили вместе. Когда 4 мин истекли, их перевернули. Сколько минут останется в 4-минутных в момент окончания 7-минутных?", "После переворота прошло 7 − 4 = 3 мин, значит осталось 4 − 3 = 1 мин."],
      ["1 min", "2 min", "3 min", "4 min"], 0,
      { type: "waterJugs", capA: 7, capB: 4, target: 1, solA: 0, solB: 1 }
    ),

    /* =====================================================================
       8. SPATIAL REASONING (11 puzzles: CH-080 .. CH-090)
       ===================================================================== */
    P("CH-080", "spatial", "5-7", false,
      ["Kub jayılmısı (qarama-qarsı jaq)", "Krest tárizli kub jayılmısında 1-jaq joqarıda, 2-3-4-5 ortaq belbewde, 6 tómende. 2-jaqqa qarama-qarsı qaysı jaq túsedi?", "Ortaq 4 jaqlı qatarda birew atlap turǵanlar qarama-qarsı: 2 ↔ 4 (hám 3 ↔ 5, 1 ↔ 6)."],
      ["Kub yoyilmasi (qarama-qarshi yoq)", "Xoch shaklidagi kub yoyilmasida 2-3-4-5 o‘rta qatorda, 1 tepada, 6 pastda. 2-yoqqa qarama-qarshi qaysi yoq tushadi?", "O‘rta qatorda bitta oralab turganlar qarama-qarshi: 2 ↔ 4."],
      ["Развёртка куба", "В крестообразной развёртке в среднем ряду идут грани 2–3–4–5, сверху 1, снизу 6. Какая грань напротив 2?", "В ряду из 4 граней противоположны грани через одну: 2 напротив 4."],
      ["1", "3", "4", "6"], 2,
      { type: "cubeNet", highlightA: 2, highlightB: 4 }
    ),

    P("CH-081", "spatial", "5-7", false,
      ["Úsh tisli dóńgelek (shesternya)", "3 tisli dóńgelek qatar ilinisken. Birinshisi saat strelkası boyınsha (↻) aylansa, 3-dóńgelek qay baǵıtta aylanadı?", "1: ↻, 2: ↺ (keri), 3: ↻ (saat strelkası boyınsha)."],
      ["Uch tishli g‘ildirak", "3 ta tishli g‘ildirak ketma-ket ilashgan. 1-g‘ildirak soat strelkasi bo‘ylab (↻) aylansa, 3-g‘ildirak qaysi tomonga aylanadi?", "1: ↻, 2: ↺, 3: ↻ (soat strelkasi bo‘ylab)."],
      ["Три шестерёнки в ряд", "Три шестерёнки сцеплены в ряд. Если 1-я вращается по часовой стрелке (↻), куда вращается 3-я?", "1-я: ↻, 2-я: ↺, 3-я: снова по часовой стрелке (↻)."],
      [LO("Saat boyınsha (↻)", "Soat bo‘ylab (↻)", "По часовой (↻)"), LO("Keri (↺)", "Teskari (↺)", "Против часовой (↺)"), LO("Aylanbaydı", "Aylanmaydi", "Заклинит"), LO("Ólshemge baylanıslı", "O‘lchamga bog‘liq", "Зависит от размера")], 0,
      { type: "gears", count: 3, ring: false }
    ),

    P("CH-082", "spatial", "5-7", false,
      ["Cilindrdiń kóleńkeleri", "Tik turǵan cilindrdiń tóbeden kóleńkesi — sheńber. Onıń qaptaldan (gorizontal) proekciyası qanday figura?", "Cilindrdiń qaptal proekciyası — tuwrı múyeshlik!"],
      ["Silindrning soyalari", "Tik turgan silindrning yuqoridan ko‘rinishi — doira. Yon tomondan proyeksiyasi qanday shakl?", "Silindrning yon proyeksiyasi — to‘g‘ri to‘rtburchak."],
      ["Проекция цилиндра", "Вид прямого цилиндра сверху — круг. Какую фигуру даёт его проекция сбоку?", "Боковая проекция прямого цилиндра — прямоугольник."],
      [LO("Tuwrı múyeshlik", "To‘g‘ri to‘rtburchak", "Прямоугольник"), LO("Úshmúyeshlik", "Uchburchak", "Треугольник"), LO("Sheńber", "Doira", "Круг"), LO("Trapeciya", "Trapetsiya", "Трапеция")], 0,
      { type: "projection", solid: "cylinder" }
    ),

    P("CH-083", "spatial", "5-7", false,
      ["Konustıń kóleńkesi", "Tik konustıń qaptaldan (gorizontal nurda) kóleńkesi qanday figura boladı?", "Konustıń qaptal proekciyası — teń qabırǵalı/teń qaptallı úshmúyeshlik!"],
      ["Konusning soyasi", "Tik konusning yon tomondan soyasi qanday shakl bo‘ladi?", "Konusning yon proyeksiyasi — teng yonli uchburchak."],
      ["Тень конуса", "Какую фигуру образует боковая тень прямого конуса?", "Боковая проекция прямого конуса — равнобедренный треугольник."],
      [LO("Úshmúyeshlik", "Uchburchak", "Треугольник"), LO("Kvadrat", "Kvadrat", "Квадрат"), LO("Romb", "Romb", "Ромб"), LO("Sheńber", "Doira", "Круг")], 0,
      { type: "projection", solid: "cone" }
    ),

    P("CH-084", "spatial", "10-11", false,
      ["Sheńber bolıp ilinisken 3 shesternya", "3 tisli dóńgelek bir-birine úshmúyeshlik (tuwıq sheńber) etip ilinisken. Birinshisin burasaq ne boladı?", "1: ↻ → 2: ↺ → 3: ↻ bolıwı kerek, biraq 3 penen 1 de ilinisken (qarama-qarsı bolıwı shárt) — sistema QATIP QALADI (aylanbaydı)!"],
      ["Halqa shaklida 3 tishli g‘ildirak", "3 ta tishli g‘ildirak bir-biriga yopiq uchburchak bo‘lib ilashgan. Birinchisini aylantirsak nima bo‘ladi?", "Taq sonli yopiq halqada qarama-qarshi yo‘nalishlar ziddiyatga keladi — mexanizm QOTIB QOLADI!"],
      ["Кольцо из 3 шестерёнок", "Три шестерёнки сцеплены друг с другом в замкнутый треугольник. Что произойдёт при попытке покрутить первую?", "В замкнутой цепи из нечётного числа шестерёнок возникает противоречие направлений — механизм заклинит!"],
      [LO("Aylanbaydı (qatıp qaladı)", "Aylanmaydi (qotib qoladi)", "Заклинит (не сдвинется)"), LO("Barlıǵı ↻ aylanadı", "Barchasi ↻ aylanadi", "Все крутятся ↻"), LO("Barlıǵı ↺ aylanadı", "Barchasi ↺ aylanadi", "Все крутятся ↺"), LO("Tek ekewi aylanadı", "Faqat ikkitasi aylanadi", "Крутятся только две")], 0,
      { type: "gears", count: 3, ring: true }
    ),

    P("CH-085", "spatial", "8-9", false,
      ["Shesternya tisleri qatnası", "24 tisli úlken dóńgelek 1 tolıq aylanǵanda, oǵan ilinisken 8 tisli kishi dóńgelek neshe ret tolıq aylanadı?", "Tisler sanı qatnası: 24 / 8 = 3 ret tolıq aylanadı."],
      ["Tishlar nisbati", "24 tishli katta g‘ildirak 1 marta to‘liq aylanganda, unga ilashgan 8 tishli kichik g‘ildirak necha marta aylanadi?", "24 / 8 = 3 marta to‘liq aylanadi."],
      ["Передаточное число", "Большая шестерня (24 зуба) сделала 1 полный оборот. Сколько оборотов сделает сцепленная с ней шестерня (8 зубьев)?", "Отношение числа зубьев: 24 / 8 = 3 полных оборота."],
      ["2", "3", "4", "6"], 1,
      { type: "gears", count: 2, teethA: 24, teethB: 8 }
    ),

    P("CH-086", "spatial", "8-9", false,
      ["Standart kubik (oyın súyegi)", "Standart kubikte qarama-qarsı jaqlar jıyındısı bárqulla 7. Tómende 2 hám aldında 3 turǵan bolsa, joqarıdaǵı jaq neshe?", "Tómengi 2 ge qarama-qarsı joqarǵı jaq: 7 − 2 = 5."],
      ["Standart kubik", "Standart o‘yin kubigida qarama-qarshi yoqlar yig‘indisi 7. Pastda 2 bo‘lsa, tepada qaysi son turadi?", "7 − 2 = 5."],
      ["Игральный кубик", "На стандартном кубике сумма противоположных граней равна 7. Если снизу 2, какое число сверху?", "7 − 2 = 5."],
      ["3", "4", "5", "6"], 2,
      { type: "cubeNet", highlightA: 2, highlightB: 5, dice: true }
    ),

    P("CH-087", "spatial", "8-9", false,
      ["Tordaǵı eń qısqa jol", "3×2 kletkalıq tordıń tómengi-sol múyeshinen joqarǵı-oń múyeshine tek OŃǴA hám JOQARÍ júrip neshe qısqa jol bar?", "3 ońǵa (R) hám 2 joqarı (U) qádemdi jaylastırıw: C(5, 2) = 5·4 / 2 = 10 jol."],
      ["To‘rdagi eng qisqa yo‘llar", "3×2 to‘rning pastki-chap burchagidan yuqori-o‘ng burchagiga faqat O‘NGGA va YUQORIGA yurib nechta yo‘l bor?", "3 o‘ng + 2 yuqori qadam: C(5, 2) = 10 ta yo‘l."],
      ["Кратчайшие пути по сетке", "Сколько путей ведут из левого нижнего в правый верхний угол сетки 3×2, если идти только вправо и вверх?", "Нужно выбрать 2 шага вверх из 5: C(5, 2) = 10 путей."],
      ["6", "8", "10", "12"], 2,
      { type: "gridPaths", w: 3, h: 2, paths: 10 }
    ),

    P("CH-088", "spatial", "10-11", true,
      ["Qumırsqanıń kub betindegi jolı", "Qabırǵası 1 bolǵan kubtıń bir múyeshinen qarama-qarsı (eń uzaq) múyeshine kubtıń SIRTQÍ BETI boylap eń qısqa jol uzınlıǵı neshe?", "Eki qońsı jaqtı tegislikke jaysaq 2×1 tuwrı múyeshlik shıǵadı: diagonalı √(2² + 1²) = √5!"],
      ["Chumolining kub sirtidagi yo‘li", "Qirrasi 1 bo‘lgan kubning bir uchidan eng uzoq uchigacha sirt bo‘ylab eng qisqa yo‘l uzunligi qancha?", "Ikki qo‘shni yoqni yoysak 2×1 to‘rtburchak chiqadi: diagonali √(2² + 1²) = √5!"],
      ["Путь муравья по кубу", "Чему равна длина кратчайшего пути муравья по поверхности единичного куба между противоположными вершинами?", "Разворачиваем две смежные грани в прямоугольник 2×1: гипотенуза равна √(2² + 1²) = √5!"],
      ["√3", "2", "√5", "3"], 2,
      { type: "antCube", unfoldW: 2, unfoldH: 1 }
    ),

    P("CH-089", "spatial", "10-11", false,
      ["Eyler formulası (Kópjaqlılar)", "Qabarıq kópjaqlınıń 8 ushı (V) hám 6 jaǵı (F) bar. Eyler formulası boyınsha onıń neshe qırı (E) bar?", "V − E + F = 2 → 8 − E + 6 = 2 → E = 12 qır."],
      ["Eyler formulasi", "Qavariq ko‘pyoqlining 8 uchi (V) va 6 yog‘i (F) bor. Eyler formulasiga ko‘ra nechta qirrasi (E) bor?", "V − E + F = 2 → E = 8 + 6 − 2 = 12 ta qirra."],
      ["Формула Эйлера", "У выпуклого многогранника 8 вершин (V) и 6 граней (F). Сколько у него рёбер (E)?", "По формуле Эйлера V − E + F = 2 → E = 8 + 6 − 2 = 12 рёбер."],
      ["10", "12", "14", "16"], 1,
      { type: "projection", solid: "euler", V: 8, F: 6, E: 12 }
    ),

    P("CH-090", "spatial", "10-11", false,
      ["Móbius lentasın kesip kórsek", "1 ret yarım buralǵan (180°) Móbius lentasınıń dál ortasınan uzınasına kesilse ne payda boladı?", "Eki bólekke bólinbeydi! Uzınlıǵı 2 ese úlken bolǵan 1 dana úlken halqa payda boladı."],
      ["Myobius lentasini kesish", "180° buralgan Myobius lentasini qoq o‘rtasidan uzunasi bo‘ylab kesilsa nima hosil bo‘ladi?", "Ikki bo‘lakka bo‘linmaydi — uzunligi 2 barobar katta 1 ta katta halqa chiqadi!"],
      ["Разрез ленты Мёбиуса", "Что получится, если разрезать классическую ленту Мёбиуса ровно вдоль середины?", "Она не распадётся на две части, а превратится в одно большое кольцо вдвое длиннее!"],
      [LO("1 úlken halqa", "1 ta katta halqa", "Одно большое кольцо"), LO("2 bólek halqa", "2 ta alohida halqa", "Два отдельных кольца"), LO("2 ilinisken halqa", "2 ta ilashgan halqa", "Два сцепленных кольца"), LO("1 tuwrı lenta", "1 ta to‘g‘ri lenta", "Одна прямая полоска")], 0,
      { type: "projection", solid: "mobius" }
    ),

    /* =====================================================================
       9. REAL-LIFE LOGIC (10 puzzles: CH-091 .. CH-100)
       ===================================================================== */
    P("CH-091", "logic", "5-7", false,
      ["Qarańǵı bólmedegi shulıqlar", "Jáshikte 5 aq hám 5 qara shulıq aralas tur. Qaramastan birdey reńli 1 jup (2 dana) shulıq alıwǵa kepillik beriw ushın eń az neshe shulıq alıw kerek?", "Dirixle principine bola 2 reń ushın 3 shulıq alsaq, keminde 2 ewi birdey reńde boladı!"],
      ["Qorong‘i xonadagi paypoqlar", "Qutida 5 oq va 5 qora paypoq aralash turibdi. Qaramasdan bir xil rangli 1 juft olishni kafolatlash uchun kamida nechta paypoq olish kerak?", "Dirixle prinsipiga ko‘ra 2 rang uchun 3 ta paypoq olsangiz, kamida 2 tasi bir xil bo‘ladi!"],
      ["Носки в темноте", "В ящике 5 белых и 5 чёрных носков. Сколько носков нужно вытащить наугад, чтобы гарантированно получить пару одного цвета?", "По принципу Дирихле для 2 цветов достаточно взять 3 носка!"],
      ["2", "3", "5", "6"], 1,
      { type: "logicDiagram", kind: "pigeonhole", colors: 2, pick: 3 }
    ),

    P("CH-092", "logic", "5-7", false,
      ["Qol qısıwlar sanı", "5 dos ushırasıp, hárbiri qalǵan barlıq dosları menen bir retten qol qıstı. Barlıǵı neshe qol qısıw boldı?", "n(n − 1)/2 = 5·4 / 2 = 10 qol qısıw."],
      ["Qo‘l siqishishlar soni", "5 do‘st uchrashib, har biri qolgan barcha do‘stlari bilan bir martadan ko‘rishdi. Jami nechta qo‘l siqishish bo‘ldi?", "n(n − 1)/2 = 5·4 / 2 = 10 marta."],
      ["Рукопожатия друзей", "Встретились 5 друзей, и каждый пожал руку каждому ровно один раз. Сколько всего было рукопожатий?", "Число пар из 5 человек: 5·4 / 2 = 10 рукопожатий."],
      ["8", "10", "15", "20"], 1,
      { type: "logicDiagram", kind: "handshakes", n: 5, total: 10 }
    ),

    P("CH-093", "logic", "5-7", false,
      ["Ulıǵa qurt hám terek", "Ulıǵa qurt 5 m biyik terekke kúndiz 3 m kóteriledi, túnde 2 m túsip ketedi. Ol terek ushına neshenshi kúni jetedi?", "1-kún aqırında 1 m, 2-kún aqırında 2 m; 3-kúni kúndiz 2 + 3 = 5 m ge jetedi — 3-kúni!"],
      ["Shilliqqurt va daraxt", "Shilliqqurt 5 m daraxtga kunduzi 3 m chiqadi, kechasi 2 m tushadi. Nechanchi kuni uchiga yetadi?", "1-kun oxirida 1 m, 2-kun oxirida 2 m, 3-kuni kunduzi 2 + 3 = 5 m ga yetadi!"],
      ["Улитка и дерево", "Улитка ползёт на дерево высотой 5 м: днём +3 м, ночью −2 м. На какой день она достигнет вершины?", "После 1-х суток 1 м, после 2-х — 2 м, на 3-й день днём 2 + 3 = 5 м!"],
      ["3", "4", "5", "6"], 0,
      { type: "logicDiagram", kind: "snail", h: 5, up: 3, down: 2, day: 3 }
    ),

    P("CH-094", "logic", "5-7", false,
      ["Dáryadan ótiw (qasqır, eshki, kapusta)", "Qayıqqa diyqan hám tek 1 zat sıyadı. Qasqır, eshki hám kapustanı aman ótkeriw ushın diyqan birinshi bolıp neni ótkeriwi kerek?", "Tek eshkini birinshi ótkergende qasqır kapustanı jemeydi!"],
      ["Daryodan o‘tish", "Qayiqqa dehqon va faqat 1 narsa sig‘adi. Bo‘ri, echki va karamni o‘tkazish uchun birinchi bo‘lib nimani o‘tkazish kerak?", "Echkini birinchi o‘tkazilsa, bo‘ri karamni yemaydi!"],
      ["Переправа: волк, коза, капуста", "В лодку помещается крестьянин и лишь один груз. Кого нужно перевезти первым, чтобы никто никого не съел?", "Сначала везём козу: волк не тронет капусту!"],
      [LO("Eshkini", "Echkini", "Козу"), LO("Qasqırdı", "Bo‘rini", "Волка"), LO("Kapustanı", "Karamni", "Капусту"), LO("Bos ótiw", "Bo‘sh o‘tish", "Пустую лодку")], 0,
      { type: "logicDiagram", kind: "river" }
    ),

    P("CH-095", "logic", "8-9", false,
      ["Qarańǵı kópir hám fonar", "4 adam (1, 2, 5, 10 min) kópirde tek 2 adam birge hám 1 fonar menen óte aladı. Barlıǵı eń az neshe minutta ótedi?", "1+2→ (2), 1← (3), 5+10→ (13), 2← (15), 1+2→ (17 min)! Eń áste ekewin birge ótkeriw 2 min utadı."],
      ["Qorong‘i ko‘prik va fonar", "4 kishi (1, 2, 5, 10 min) ko‘prikdan ko‘pi bilan 2 kishi va 1 fonar bilan o‘tadi. Hammasi eng kamida necha daqiqada o‘tadi?", "1+2 (2), 1 qaytadi (3), 5+10 (13), 2 qaytadi (15), 1+2 (17 min)!"],
      ["Мост и фонарик", "4 человека (1, 2, 5 и 10 мин) переходят мост максимум вдвоём с одним фонариком. Каково минимальное время?", "1+2→ (2), 1← (3), 5+10→ (13), 2← (15), 1+2→ (17 мин)!"],
      ["15", "17", "18", "19"], 1,
      { type: "logicDiagram", kind: "bridge", times: [1, 2, 5, 10], best: 17 }
    ),

    P("CH-096", "logic", "8-9", false,
      ["Saat strelkaları múyeshi (3:30)", "Saat dál 3:30 dı kórsetkende, saat hám minut strelkaları arasındaǵı múyesh neshe gradus?", "3:30 da minut 180° da, saat 3 penen 4 ortasında 105° da: 180° − 105° = 75°!"],
      ["Soat strelkalari burchagi (3:30)", "Soat 3:30 ni ko‘rsatganda soat va daqiqa strelkalari orasidagi burchak necha gradus?", "Daqiqa 180° da, soat 3 va 4 o‘rtasida 105° da: 180° − 105° = 75°!"],
      ["Угол между стрелками в 3:30", "Чему равен угол между часовой и минутной стрелками ровно в 3:30?", "Минутная на 180°, часовая ровно между 3 и 4 на 105°: 180° − 105° = 75°!"],
      ["60°", "75°", "80°", "90°"], 1,
      { type: "mirrorClock", mirrorH: 3, mirrorM: 30, realH: 3, realM: 30, showAngle: 75 }
    ),

    P("CH-097", "logic", "8-9", false,
      ["Olimpiada turniri (shıǵıp qalıw)", "32 oyınshı qatnasqan «jeńilgen shıǵıp qaladı» turnirinde chempiondı anıqlaw ushın barlıǵı neshe oyın ótkeriledi?", "Hár oyında 1 oyınshı shıǵıp qaladı. 1 chempion qalıwı ushın 31 oyınshı shıǵıwı kerek → 31 oyın!"],
      ["Olimpiya tizimi turniri", "32 ishtirokchili «mag‘lub chiqib ketadi» turnirida chempionni aniqlash uchun jami nechta o‘yin o‘tkaziladi?", "Har o‘yinda 1 kishi chiqib ketadi, demak 32 − 1 = 31 ta o‘yin!"],
      ["Турнир на выбывание", "В турнире на выбывание участвуют 32 игрока. Сколько всего матчей нужно сыграть, чтобы выявить чемпиона?", "В каждом матче выбывает ровно 1 игрок; чтобы остался 1 чемпион, нужно 32 − 1 = 31 матч!"],
      ["16", "30", "31", "32"], 2,
      { type: "logicDiagram", kind: "bracket", players: 32, matches: 31 }
    ),

    P("CH-098", "logic", "10-11", false,
      ["Rıcarlar hám ótirikshiler", "Rıcar bárqulla ras, ótirikshi bárqulla jalǵan sóyleydi. A: «Ekkewimiz de ótirikshimiz» dedi. A hám B kim?", "Rıcar ózin ótirikshi dey almaydı, demek A — ótirikshi. Onıń gápi jalǵan bolǵanlıqtan ekkewi de ótirikshi emes → B — rıcar!"],
      ["Ritsarlar va yolg‘onchilar", "Ritsar doim rost, yolg‘onchi doim yolg‘on gapiradi. A: «Ikkalamiz ham yolg‘onchimiz» dedi. A va B kim?", "Ritsar bunday deya olmaydi, demak A — yolg‘onchi. Gapi yolg‘on bo‘lgani uchun B — ritsar!"],
      ["Рыцари и лжецы", "Рыцарь всегда говорит правду, лжец — ложь. A сказал: «Мы оба лжецы». Кто A и кто B?", "Рыцарь не может назвать себя лжецом, значит A — лжец. Его фраза ложна, следовательно B — рыцарь!"],
      [LO("A — ótirikshi, B — rıcar", "A — yolg‘onchi, B — ritsar", "A — лжец, B — рыцарь"), LO("A — rıcar, B — ótirikshi", "A — ritsar, B — yolg‘onchi", "A — рыцарь, B — лжец"), LO("Ekkewi de ótirikshi", "Ikkalasi ham yolg‘onchi", "Оба лжецы"), LO("Ekkewi de rıcar", "Ikkalasi ham ritsar", "Оба рыцари")], 0,
      { type: "logicDiagram", kind: "knights" }
    ),

    P("CH-099", "logic", "10-11", false,
      ["Hár 12 saatta strelkalar ushırasıwı", "12 saat dawamında (00:00 den 12:00 ge shekem, 12:00 di qospastan) saat hám minut strelkaları neshe ret dál ústpe-úst túsedi?", "Minut strelkası 12 aylanıs, saat strelkası 1 aylanıs etedi: 12 − 1 = 11 ret ushırasadı!"],
      ["12 soatda strelkalar uchrashuvi", "12 soat davomida (00:00 dan 12:00 gacha, 12:00 dan tashqari) soat va daqiqa strelkalari necha marta ustma-ust tushadi?", "Daqiqa strelkasi 12, soat strelkasi 1 aylanish qiladi: 12 − 1 = 11 marta!"],
      ["Совпадение стрелок за 12 часов", "Сколько раз за 12 часов (от 00:00 до 12:00, не считая 12:00 повторно) часовая и минутная стрелки точно совпадают?", "Минутная делает 12 оборотов, часовая 1: 12 − 1 = 11 совпадений!"],
      ["10", "11", "12", "13"], 1,
      { type: "mirrorClock", mirrorH: 12, mirrorM: 0, realH: 12, realM: 0, showAngle: 0 }
    ),

    P("CH-100", "logic", "10-11", false,
      ["100 kúnden keyingi hápte kúni", "Búgin Dúyshembi bolsa, dál 100 kúnden keyin hápteniń qaysı kúni boladı?", "100 = 7·14 + 2. Dúyshembige +2 kún qossaq — Sárshembi!"],
      ["100 kundan keyingi hafta kuni", "Bugun Dushanba bo‘lsa, aynan 100 kundan keyin haftaning qaysi kuni bo‘ladi?", "100 = 7·14 + 2. Dushanba + 2 kun = Chorshanba!"],
      ["День недели через 100 дней", "Если сегодня понедельник, какой день недели будет ровно через 100 дней?", "100 = 7·14 + 2. Понедельник + 2 дня = среда!"],
      [LO("Siyshembi", "Seshanba", "Вторник"), LO("Sárshembi", "Chorshanba", "Среда"), LO("Piyshembi", "Payshanba", "Четверг"), LO("Juma", "Juma", "Пятница")], 1,
      { type: "logicDiagram", kind: "calendar", mod: 2 }
    )
  ];

  function getByGradeBand(gradeBand) {
    if (!gradeBand || gradeBand === "all") return CHALLENGES.slice();
    return CHALLENGES.filter((c) => c.gradeBand === gradeBand);
  }

  function getDailyChallenge(gradeBand, date = new Date()) {
    const pool = getByGradeBand(gradeBand);
    const list = pool.length ? pool : CHALLENGES;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const key = `${y}-${m}-${d}:${gradeBand || "all"}`;
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return {
      dayKey: `${y}-${m}-${d}`,
      index: (hash >>> 0) % list.length,
      challenge: list[(hash >>> 0) % list.length],
      pool: list
    };
  }

  window.KAAOrayChallengeBank = {
    CATEGORIES,
    CHALLENGES,
    getByGradeBand,
    getDailyChallenge
  };
})();
