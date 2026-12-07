/**
 * MathKAA — KAALab Structured Pedagogical Content (KAA / UZ / RU)
 * Provides Theory, Guided Steps, Live Challenges, Teacher Guide & Formative Assessment
 * for the active laboratories integrated into UniversalLabEngine.
 */
(function () {
  "use strict";

  const LAB_PEDAGOGY = {
    numbers: {
      formulaLatex: "N = \\sum d_i \\cdot 10^i \\quad \\text{hám} \\quad \\frac{a}{b} \\cdot k = \\frac{a \\cdot k}{b}",
      theory: {
        kaa: {
          summary: "Kóp xanalı natural sanlar xana birlikleriniń (birlik, onlıq, júzlik, mıńlıq) qosındısınan turadı. Bólshek a/b mánisi pútinniń b teń bóleginen a bólegin ańlatadı.",
          guidedSteps: [
            "1-qádem: N parametrin ózgertip hár bir xananıń bloklar arqalı bóliniwin baqlań.",
            "2-qádem: Bólshek rejimin ashıp, alımı (a) hám bólimin (b) ózgertip procentti boljań.",
            "3-qádem: k kóbeytiwshin arttırıp bólshektiń masshtablanıwın tekseriń."
          ]
        },
        uz: {
          summary: "Ko‘p xonali natural sonlar xona birliklari (birlik, o‘nlik, yuzlik, minglik) yig‘indisidan iborat. Kasr a/b butunning b ta teng bo‘lagidan a tasini bildiradi.",
          guidedSteps: [
            "1-qadam: N parametrini o‘zgartirib, har bir xonaning bloklar orqali yoyilishini kuzating.",
            "2-qadam: Kasr rejimiga o‘tib, surat (a) va maxraj (b) ni o‘zgartiring hamda foizni bashorat qiling.",
            "3-qadam: k ko‘paytuvchini oshirib kasrning masshtablanishini tekshiring."
          ]
        },
        ru: {
          summary: "Многозначные натуральные числа раскладываются на сумму разрядных слагаемых. Дробь a/b показывает a равных долей из b.",
          guidedSteps: [
            "Шаг 1: Измените N и наблюдайте разложение числа на разрядные блоки.",
            "Шаг 2: Переключитесь в режим дроби, меняйте a и b и предскажите процент.",
            "Шаг 3: Увеличьте множитель k и проверьте масштабирование дроби."
          ]
        }
      },
      challenges: [
        {
          id: "ch-num-1",
          kaa: { title: "Bólshekti 50% etip dúziń", hint: "Bólshek rejiminde a/b = 0.5 (máselen, a=3, b=6 yamasa a=4, b=8) etip sazlań." },
          uz: { title: "Kasrni 50% ga tenglashtiring", hint: "Kasr rejimida a/b = 0.5 (masalan, a=3, b=6 yoki a=4, b=8) qilib sozlang." },
          ru: { title: "Соберите дробь ровно 50%", hint: "В режиме дроби подберите a и b так, чтобы a / b = 0.5." },
          check: (p) => p.mode === "fraction" && p.b > 0 && Math.abs(p.a / p.b - 0.5) < 1e-6
        },
        {
          id: "ch-num-2",
          kaa: { title: "6 xanalı san dúziń (≥ 500 000)", hint: "Xanalıq mánis rejiminde N ≥ 500000 etip belgileń." },
          uz: { title: "6 xonali son tuzing (≥ 500 000)", hint: "Xona qiymati rejimida N ≥ 500000 qilib belgilang." },
          ru: { title: "Задайте 6-значное число ≥ 500 000", hint: "В разрядном режиме установите N ≥ 500000." },
          check: (p) => p.mode === "place" && Number(p.num) >= 500000
        }
      ],
      teacher: {
        kaa: "Sabaq basında oqıwshılardan 0 cifrı turǵan xanadaǵı qosılıwshınıń nege túsip qalıwın sorań, soń «KAADoskaǵa jiberiw» arqalı mısaldı talqılań.",
        uz: "Dars boshida o‘quvchilardan 0 raqami turgan xonadagi qo‘shiluvchi nega yozilmasligini so‘rang, so‘ng «KAADoskaga yuborish» orqali muhokama qiling.",
        ru: "В начале урока обсудите, почему разряд с цифрой 0 пропускается в сумме, затем отправьте снимок на KAADoska."
      },
      quiz: [
        {
          kaa: { q: "325 146 sanında 2 cifrı qaysı xananı bildiredi?", opts: ["Júz mıńlıq", "On mıńlıq", "Mıńlıq"], exp: "Ońnan besinshi xana — on mıńlıqlar (20 000)." },
          uz: { q: "325 146 sonida 2 raqami qaysi xonani bildiradi?", opts: ["Yuz minglik", "O‘n minglik", "Minglik"], exp: "O‘ngdan beshinchi xona — o‘n mingliklar (20 000)." },
          ru: { q: "Какой разряд означает цифра 2 в числе 325 146?", opts: ["Сотни тысяч", "Десятки тысяч", "Тысячи"], exp: "Пятая позиция справа — десятки тысяч (20 000)." },
          ans: 1
        },
        {
          kaa: { q: "Eger a = 3, b = 4 bolsa, bólshek neshe procentti quraydı?", opts: ["25%", "50%", "75%"], exp: "3 / 4 = 0.75 = 75%." },
          uz: { q: "Agar a = 3, b = 4 bo‘lsa, kasr necha foizni tashkil etadi?", opts: ["25%", "50%", "75%"], exp: "3 / 4 = 0.75 = 75%." },
          ru: { q: "Сколько процентов составляет дробь при a = 3, b = 4?", opts: ["25%", "50%", "75%"], exp: "3 / 4 = 0.75 = 75%." },
          ans: 2
        }
      ]
    },
    geometry: {
      formulaLatex: "S_{\\triangle} = \\frac{1}{2} a \\cdot h",
      theory: {
        kaa: {
          summary: "Úshmúyeshliktiń maydanı onıń ultanı (a) menen sol ultanǵa túsirilgen biyiklik (h) kóbeymesiniń yarımına teń. Tóbeni ultanǵa parallel jıljıtqanda maydan ózgermeydi (Kavalyeri principi).",
          guidedSteps: [
            "1-qádem: Tóbeni (C) tıshqan menen gorizontal súyrep kóriń — maydan S turaqlı qalıwın baqlań.",
            "2-qádem: Ultan a hám biyiklik h mánislerin ózgertip tuwrı tórtmúyeshlik penen salıstırıń.",
            "3-qádem: Múyesh rejimine ótip, 90° tik múyesh shegarasın tekseriń."
          ]
        },
        uz: {
          summary: "Uchburchak yuzasi uning asosi (a) va balandligi (h) ko‘paytmasining yarmiga teng. Yuqori uchni asosga parallel siljitganda yuza o‘zgarmaydi.",
          guidedSteps: [
            "1-qadam: C uchini sichqoncha bilan gorizontal surib ko‘ring — S yuzasi o‘zgarmasligini kuzating.",
            "2-qadam: Asos a va balandlik h qiymatlarini o‘zgartirib to‘g‘ri to‘rtburchak bilan taqqoslang.",
            "3-qadam: Burchak rejimiga o‘tib, 90° to‘g‘ri burchak chegarasini tekshiring."
          ]
        },
        ru: {
          summary: "Площадь треугольника равна половине произведения основания a на высоту h. При сдвиге вершины параллельно основанию площадь инвариантна.",
          guidedSteps: [
            "Шаг 1: Перетащите вершину C по горизонтали прямо на холсте и убедитесь, что площадь не меняется.",
            "Шаг 2: Сравните площадь треугольника с описанным прямоугольником.",
            "Шаг 3: В режиме углов исследуйте переход через прямой угол 90°."
          ]
        }
      },
      challenges: [
        {
          id: "ch-geo-1",
          kaa: { title: "Maydanı anıq 24 sm² bolǵan qıya úshmúyeshlik dúziń", hint: "mode='triangle', S = 0.5×a×h = 24 (máselen a=8, h=6) hám Δx ≠ 0 qılıń." },
          uz: { title: "Yuzasi aniq 24 sm² bo‘lgan qiyshiq uchburchak tuzing", hint: "S = 0.5×a×h = 24 (masalan a=8, h=6) va siljish Δx ≠ 0 bo‘lsin." },
          ru: { title: "Постройте наклонный треугольник с площадью 24 см²", hint: "Подберите S = 0.5·a·h = 24 и ненулевой сдвиг вершины Δx ≠ 0." },
          check: (p) => p.mode === "triangle" && Math.abs(0.5 * p.base * p.height - 24) < 1e-6 && p.shift !== 0
        },
        {
          id: "ch-geo-2",
          kaa: { title: "Tik múyesh (90°) ornatıń", hint: "Múyesh rejiminde α = 90° etip belgileń." },
          uz: { title: "To‘g‘ri burchak (90°) o‘rnating", hint: "Burchak rejimida α = 90° qilib belgilang." },
          ru: { title: "Установите ровно прямой угол 90°", hint: "В режиме углов задайте α = 90°." },
          check: (p) => p.mode === "angle" && Number(p.angle) === 90
        }
      ],
      teacher: {
        kaa: "Oqıwshılarǵa Δx slayderin súyrewden aldın «Maydan ózgere me?» dep boljaw berdiriw (Predict basqıshı) úlken metodikalıq nátiyje beredi.",
        uz: "O‘quvchilarga Δx slayderini surishdan oldin «Yuza o‘zgaradimi?» deb bashorat qildirish (Predict bosqichi) yuqori natija beradi.",
        ru: "Перед сдвигом вершины попросите учеников предсказать, изменится ли площадь (этап Predict)."
      },
      quiz: [
        {
          kaa: { q: "Ultanı a = 12 sm hám biyikligi h = 5 sm bolǵan úshmúyeshlik maydanı neshege teń?", opts: ["60 sm²", "30 sm²", "17 sm²"], exp: "S = ½ × 12 × 5 = 30 sm²." },
          uz: { q: "Asosi a = 12 sm va balandligi h = 5 sm bo‘lgan uchburchak yuzasi nechaga teng?", opts: ["60 sm²", "30 sm²", "17 sm²"], exp: "S = ½ × 12 × 5 = 30 sm²." },
          ru: { q: "Чему равна площадь треугольника с основанием 12 см и высотой 5 см?", opts: ["60 см²", "30 см²", "17 см²"], exp: "S = ½ × 12 × 5 = 30 см²." },
          ans: 1
        },
        {
          kaa: { q: "Úshmúyeshlik tóbesin ultanǵa parallel jıljıtsa, maydanı qalay ózgeredi?", opts: ["Artadı", "Kemiyedi", "Ózgermeydi"], exp: "Ultan a hám biyiklik h saqlanǵanı ushın maydan ózgermeydi." },
          uz: { q: "Uchburchak uchini asosga parallel siljitganda yuzasi qanday o‘zgaradi?", opts: ["Ortadi", "Kamayadi", "O‘zgarmaydi"], exp: "Asos a va balandlik h saqlangani uchun yuza o‘zgarmaydi." },
          ru: { q: "Как меняется площадь при сдвиге вершины параллельно основанию?", opts: ["Увеличивается", "Уменьшается", "Не меняется"], exp: "Основание и высота остаются прежними." },
          ans: 2
        }
      ]
    },
    space3d: {
      formulaLatex: "V = a \\cdot b \\cdot c, \\qquad S_{\\text{bet}} = 2(ab + bc + ac)",
      theory: {
        kaa: {
          summary: "Tuwrı múyeshli parallelepiped (kuboid) kólemi úsh ólshemi (uzınlıq a, eni b, biyiklik c) kóbeymesine teń hám 1 sm³ birlik kublar sanın bildiredi.",
          guidedSteps: [
            "1-qádem: Play/Pause túymesin basıp qabatlar boyınsha kólem ósiwin baqlań.",
            "2-qádem: a = b = c etip kub jaǵdayın payda etiń.",
            "3-qádem: Bir ólshemdi 2 ese arttırǵanda kólem hám bet maydanı qansha ózgeriwin salıstırıń."
          ]
        },
        uz: {
          summary: "To‘g‘ri burchakli parallelepiped (kuboid) hajmi uch o‘lcham (a, b, c) ko‘paytmasiga teng va 1 sm³ birlik kublar sonini ko‘rsatadi.",
          guidedSteps: [
            "1-qadam: Play/Pause tugmasi orqali qatlamlar bo‘yicha hajm o‘sishini kuzating.",
            "2-qadam: a = b = c qilib kub holatini hosil qiling.",
            "3-qadam: Bitta o‘lchamni 2 barobar oshirganda hajm va sirt yuzasi qanday o‘zgarishini solishtiring."
          ]
        },
        ru: {
          summary: "Объём прямоугольного параллелепипеда равен произведению трёх измерений V = a·b·c и показывает число единичных кубиков.",
          guidedSteps: [
            "Шаг 1: Нажмите Play/Pause для пошагового роста слоёв параллелепипеда.",
            "Шаг 2: Установите a = b = c, чтобы получить куб.",
            "Шаг 3: Проверьте, как меняется объём при удвоении одного ребра."
          ]
        }
      },
      challenges: [
        {
          id: "ch-3d-1",
          kaa: { title: "Kólemi 64 sm³ bolǵan KUB (a=b=c) dúziń", hint: "a = 4, b = 4, c = 4 qılıń." },
          uz: { title: "Hajmi 64 sm³ bo‘lgan KUB (a=b=c) tuzing", hint: "a = 4, b = 4, c = 4 qilib belgilang." },
          ru: { title: "Постройте КУБ объёмом 64 см³ (a=b=c)", hint: "Установите a = 4, b = 4, c = 4." },
          check: (p) => p.a === p.b && p.b === p.c && p.a * p.b * p.c === 64
        },
        {
          id: "ch-3d-2",
          kaa: { title: "Kólemi anıq 36 sm³ bolǵan kuboid dúziń", hint: "a × b × c = 36 (máselen 4 × 3 × 3)." },
          uz: { title: "Hajmi aniq 36 sm³ bo‘lgan kuboid tuzing", hint: "a × b × c = 36 (masalan 4 × 3 × 3)." },
          ru: { title: "Получите параллелепипед объёмом ровно 36 см³", hint: "Подберите a × b × c = 36." },
          check: (p) => p.a * p.b * p.c === 36
        }
      ],
      teacher: {
        kaa: "Basqıshpa-basqısh (Play) rejiminde hár bir gorizontal qabatta a×b kub bar ekenin túsindirip, ulıwma kólemdi V = S_tiykar × c formasına keltiriń.",
        uz: "Bosqichma-bosqich rejimda har bir qatlamda a×b ta kub borligini ko‘rsatib, V = S_asos × c formulasini chiqaring.",
        ru: "Используйте пошаговый режим, чтобы показать, что каждый слой содержит a×b кубиков: V = S_осн · c."
      },
      quiz: [
        {
          kaa: { q: "Ólshemleri 5 sm, 4 sm, 3 sm bolǵan kuboid kólemi neshe?", opts: ["12 sm³", "60 sm³", "94 sm³"], exp: "V = 5 × 4 × 3 = 60 sm³." },
          uz: { q: "O‘lchamlari 5 sm, 4 sm, 3 sm bo‘lgan kuboid hajmi qancha?", opts: ["12 sm³", "60 sm³", "94 sm³"], exp: "V = 5 × 4 × 3 = 60 sm³." },
          ru: { q: "Чему равен объём параллелепипеда 5×4×3 см?", opts: ["12 см³", "60 см³", "94 см³"], exp: "V = 5 × 4 × 3 = 60 см³." },
          ans: 1
        }
      ]
    },
    functions: {
      formulaLatex: "y = kx + b \\quad | \\quad y = ax^2 + bx + c",
      theory: {
        kaa: {
          summary: "Sızıqlı funkciyada k — qıyallıq (múyesh koefficienti), b — OY kósheri menen kesilisiw noqatı. Kvadratlıq parabolada D = b² - 4ac kóshermen kesilisiwler sanın belgileydi.",
          guidedSteps: [
            "1-qádem: Qızıl (x₀; f(x₀)) noqatın grafik ústinde súyrep koordinatalardıń ózgeriwin baqlań.",
            "2-qádem: a = 0 etip gorizontal sızıq (OX ke parallel) jaǵdayın tekseriń.",
            "3-qádem: Kvadrat rejimde D < 0, D = 0, D > 0 jaǵdayların salıstırıń."
          ]
        },
        uz: {
          summary: "Chiziqli funksiyada k (a) — burchak koeffitsiyenti, b — OY o‘qi bilan kesishish nuqtasi. Kvadratik parabolada D = b² - 4ac ildizlar sonini belgilaydi.",
          guidedSteps: [
            "1-qadam: Qizil (x₀; f(x₀)) nuqtasini grafik bo‘ylab sudrab qiymat o‘zgarishini kuzating.",
            "2-qadam: a = 0 qilib gorizontal chiziq (OX ga parallel) holatini tekshiring.",
            "3-qadam: Kvadratik rejimda D < 0, D = 0, D > 0 holatlarini taqqoslang."
          ]
        },
        ru: {
          summary: "В линейной функции a (k) задаёт наклон, а b — пересечение с осью OY. Для параболы дискриминант D = b² - 4ac определяет число корней.",
          guidedSteps: [
            "Шаг 1: Перетаскивайте красную точку (x₀; f(x₀)) вдоль оси X прямо на графике.",
            "Шаг 2: Установите a = 0 и проверьте условие горизонтальной прямой.",
            "Шаг 3: В квадратичном режиме сравните случаи D > 0, D = 0 и D < 0."
          ]
        }
      },
      challenges: [
        {
          id: "ch-fn-1",
          kaa: { title: "OX kósherine parallel sızıq (k = 0) dúziń", hint: "Sızıqlı rejimde a = 0, b ≠ 0 qılıp ornatıń." },
          uz: { title: "OX o‘qiga parallel chiziq (k = 0) hosil qiling", hint: "Chiziqli rejimda a = 0, b ≠ 0 qiling." },
          ru: { title: "Постройте прямую, параллельную оси OX (a = 0, b ≠ 0)", hint: "В линейном режиме задайте a = 0 и ненулевое b." },
          check: (p) => p.mode === "linear" && Math.abs(p.a) < 1e-6 && Math.abs(p.b) > 1e-6
        },
        {
          id: "ch-fn-2",
          kaa: { title: "Diskriminant D = 0 (OX qa tiyetuǵın parabola)", hint: "Kvadrat rejimde b² - 4ac = 0 (máselen a=1, b=2, c=1) qılıń." },
          uz: { title: "Diskriminant D = 0 (OX ga urinuvchi parabola)", hint: "Kvadratik rejimda b² - 4ac = 0 (masalan a=1, b=2, c=1) qiling." },
          ru: { title: "Парабола касается оси OX (D = 0)", hint: "В квадратичном режиме подберите b² - 4ac = 0 (напр., a=1, b=2, c=1)." },
          check: (p) => p.mode === "quadratic" && Math.abs(p.a) > 1e-6 && Math.abs(p.b * p.b - 4 * p.a * p.c) < 1e-6
        }
      ],
      teacher: {
        kaa: "a = 0 jaǵdayında OX kesilisiwi ∅ bolıwın ayrıqsha kórsetip, oqıwshılardıń bóliw nolge bolmaytuǵının túsiniwine itibar qaratıń.",
        uz: "a = 0 holatida OX kesishmasi ∅ bo‘lishini ko‘rsatib, nolga bo‘lish mumkin emasligini mustahkamlang.",
        ru: "Покажите случай a = 0, когда пересечений с осью OX нет (∅), если b ≠ 0."
      },
      quiz: [
        {
          kaa: { q: "y = 2x - 4 grafigi OX kósherin qaysı noqatta kesip ótedi?", opts: ["(0; -4)", "(2; 0)", "(-2; 0)"], exp: "2x - 4 = 0 ⇒ x = 2 ⇒ (2; 0)." },
          uz: { q: "y = 2x - 4 grafigi OX o‘qini qaysi nuqtada kesadi?", opts: ["(0; -4)", "(2; 0)", "(-2; 0)"], exp: "2x - 4 = 0 ⇒ x = 2 ⇒ (2; 0)." },
          ru: { q: "В какой точке y = 2x - 4 пересекает ось OX?", opts: ["(0; -4)", "(2; 0)", "(-2; 0)"], exp: "2x - 4 = 0 ⇒ x = 2 ⇒ (2; 0)." },
          ans: 1
        }
      ]
    },
    probability: {
      formulaLatex: "W(A) = \\frac{m}{N} \\xrightarrow{N \\to \\infty} P(A)",
      theory: {
        kaa: {
          summary: "Úlken sanlar nızamına muwapıq tájiriybe sanı (N) artqan sayın salıstırmalı jiyilik (m/N) teoriyalıq ítimallıq P(A) ǵa jaqınlasadı.",
          guidedSteps: [
            "1-qádem: N = 20 menen simulyaciyanı basıp tájiriybelik jiyiliktiń awıtqıwın baqlań.",
            "2-qádem: N = 400 yamasa 500 ge arttırıp qayta sınap kóriń.",
            "3-qádem: Tájiriybe jurnalına eki nátiyjeni de jazıp salıstırıń."
          ]
        },
        uz: {
          summary: "Katta sonlar qonuniga ko‘ra, tajribalar soni (N) ortgani sayin nisbiy chastota (m/N) nazariy ehtimollik P(A) ga yaqinlashadi.",
          guidedSteps: [
            "1-qadam: N = 20 bilan simulyatsiyani boshlab chetlanishni kuzating.",
            "2-qadam: N = 400 yoki 500 ga oshirib qayta sinab ko‘ring.",
            "3-qadam: Tajriba jurnaliga ikkala natijani qayd etib solishtiring."
          ]
        },
        ru: {
          summary: "По закону больших чисел при росте числа испытаний N относительная частота m/N приближается к теоретической вероятности P(A).",
          guidedSteps: [
            "Шаг 1: Запустите опыт при малом N = 20 и отметьте разброс.",
            "Шаг 2: Увеличьте N до 400–500 и повторите серию.",
            "Шаг 3: Зафиксируйте результаты в журнале экспериментов и сравните."
          ]
        }
      },
      challenges: [
        {
          id: "ch-prob-1",
          kaa: { title: "Úlken tańlama: N ≥ 300 hám |Exp - P| ≤ 6%", hint: "N ≥ 300 etip sınaqtı júritip kóriń." },
          uz: { title: "Katta tanlanma: N ≥ 300 va |Exp - P| ≤ 6%", hint: "N ≥ 300 qilib tajribani o‘tkazing." },
          ru: { title: "Большая выборка: N ≥ 300 и |Exp - P| ≤ 6%", hint: "Установите N ≥ 300 и проведите серию." },
          check: (p) => p.trials >= 300 && Math.abs((p.hits / p.trials) * 100 - p.targetP) <= 6
        }
      ],
      teacher: {
        kaa: "Oqıwshılarǵa kishi N (10–20) hám úlken N (300–500) jaǵdaylarında nátiyjelerdi «Tájiriybe qosıw» arqalı kestege jazdırıp salıstırıń.",
        uz: "O‘quvchilarga kichik N va katta N holatlaridagi natijalarni Tajriba jurnaliga yozdirib taqqoslating.",
        ru: "Сравните разброс при малом и большом N, фиксируя серии в журнале экспериментов."
      },
      quiz: [
        {
          kaa: { q: "Tájiriybe sanı N artqanda m/N qatnası nege umtıladı?", opts: ["0 ge", "Teoriyalıq P(A) ǵa", "100% ke"], exp: "Bernulli úlken sanlar nızamı boyınsha m/N → P(A)." },
          uz: { q: "Tajribalar soni N ortganda m/N nisbati nimaga intiladi?", opts: ["0 ga", "Nazariy P(A) ga", "100% ga"], exp: "Katta sonlar qonuniga ko‘ra m/N → P(A)." },
          ru: { q: "К чему стремится частота m/N при росте числа испытаний N?", opts: ["К 0", "К теоретической P(A)", "К 100%"], exp: "По закону больших чисел m/N → P(A)." },
          ans: 1
        }
      ]
    }
  };

  window.KAALabPedagogy = LAB_PEDAGOGY;
})();
