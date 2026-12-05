/**
 * VizualMatematika — Metodik Konstruktor
 * Dars ssenariylari, metodik xarita va diagnostika banki (KAA / O‘Z / RU)
 * Barcha formulalar LaTeX ($...$) formatida berilgan va MathEngine orqali render qilinadi.
 */
window.APP_DATA = {
  lessons: [
    {
      id: "lesson-linear-7",
      isFlagship: true,
      isCustom: false,
      grade: "7",
      chapterKey: "g7-ch1",
      lessonUrl: null,
      branch: "algebra",
      duration: 45,
      visualEnv: "linear",
      formula: "y = kx + b",
      i18n: {
        kaa: {
          title: "Sızıqlı funkciya $y = kx + b$ hám onıń grafiki",
          author: "Metodikalıq keńes • 7-klass",
          objective: "Oqıwshılar $y = kx + b$ sızıqlı funkciya grafigin sızıwdı, $k$ múyeshlik koefficienti hám $b$ jıljıw parametriniń geometriyaliq mánisin túsinip, funkciyanıń ósiw/kemiw shártin anıqlawdı úyrenedi.",
          tips: "Sabaqta dáslep $k = 1$, $b = 0$ ($y = x$) jaǵdayın kórsetip, keyin $b$ nı ózgertiw arqalı grafiktiń joqarı-tómen jıljıwın, soń $k$ nı ózgertiw arqalı qıyallıqtıń ózgeriwin baqlatıw maqsetke muwapıq.",
          stages: [
            {
              stage: "1. Motivaciya hám problemalıq jaǵday",
              time: "5 min",
              activity: "Taksige shıǵıw haqı (baslanǵısh tólem $b = 5000$ swm hám hár kilometrge $k = 2000$ swm) mısalında $y = 2000x + 5000$ baylanısı dúziledi."
            },
            {
              stage: "2. Vizual izertlew (Laboratoriya)",
              time: "12 min",
              activity: "Vizual ortalıqta $b$ turaqlı qaldırılıp $k$ slaydları jıljıtıladı ($k > 0$, $k < 0$, $k = 0$). Oqıwshılar qıyallıq úshmúyeshligi ($k = \\frac{\\Delta y}{\\Delta x}$) arqalı $k$ mánisin túsinedi."
            },
            {
              stage: "3. Teoriyalıq juwmaq hám formula",
              time: "13 min",
              activity: "$OY$ kósheri menen kesilisiw noqatı $(0; b)$ hám $OX$ kósheri menen kesilisiw noqatı $(-\\frac{b}{k}; 0)$ formulaları shıǵarıladı. Tuwrı sızıqtı eki noqat boyınsha sızıw algoritmi bekkemlenedi."
            },
            {
              stage: "4. Ámeliy tapsırmalar hám juplıq jumıs",
              time: "10 min",
              activity: "Berilgen grafik boyınsha $k$ hám $b$ belgilerin anıqlaw; parallel grafikler ($k_1 = k_2$, $b_1 \\neq b_2$) juplıqların tabıw."
            },
            {
              stage: "5. Ekspress-diagnostika hám refleksiya",
              time: "5 min",
              activity: "Diagnostika bólimindegi 3 vizual soraw orınlanadı hám sabaq juwmaqlanadı."
            }
          ]
        },
        uz: {
          title: "Chiziqli funksiya $y = kx + b$ va uning grafigi",
          author: "Metodik kengash • 7-sinf",
          objective: "O‘quvchilar $y = kx + b$ chiziqli funksiya grafigini chizishni, $k$ burchak koeffitsiyenti va $b$ siljish parametrining geometrik ma'nosini tushunib, funksiyaning o‘sish/kamayish shartini aniqlashni o‘rganadilar.",
          tips: "Darsda avval $k = 1$, $b = 0$ ($y = x$) holatini ko‘rsatib, so‘ngra $b$ ni o‘zgartirish orqali grafikning yuqori-pastga siljishini, keyin esa $k$ ni o‘zgartirib qiyalik burchagi o‘zgarishini kuzattirish maqsadga muvofiq.",
          stages: [
            {
              stage: "1. Motivatsiya va muammoli vaziyat",
              time: "5 daq",
              activity: "Taksi yo‘l haqi (boshlang‘ich to‘lov $b = 5000$ so‘m va har km uchun $k = 2000$ so‘m) misolida $y = 2000x + 5000$ bog‘lanishi tuziladi."
            },
            {
              stage: "2. Vizual tadqiqot (Laboratoriya)",
              time: "12 daq",
              activity: "Vizual muhitda $b$ o‘zgarmas qoldirilib $k$ slayderi suriladi ($k > 0$, $k < 0$, $k = 0$). O‘quvchilar qiyalik uchburchagi ($k = \\frac{\\Delta y}{\\Delta x}$) orqali $k$ ning ma'nosini anglaydilar."
            },
            {
              stage: "3. Nazariy xulosa va formula",
              time: "13 daq",
              activity: "$OY$ o‘qi bilan kesishish nuqtasi $(0; b)$ va $OX$ o‘qi bilan kesishish nuqtasi $(-\\frac{b}{k}; 0)$ formulalari chiqariladi. To‘g‘ri chiziqni ikki nuqta orqali yasash algoritmi mustahkamlanadi."
            },
            {
              stage: "4. Amaliy mashq va juftlikda ish",
              time: "10 daq",
              activity: "Berilgan grafik bo‘yicha $k$ va $b$ ishoralarini aniqlash; parallel grafiklar ($k_1 = k_2$, $b_1 \\neq b_2$) juftliklarini topish."
            },
            {
              stage: "5. Ekspress-diagnostika va refleksiya",
              time: "5 daq",
              activity: "Diagnostika bo‘limidagi 3 ta vizual savol bajariladi va dars yakunlanadi."
            }
          ]
        },
        ru: {
          title: "Линейная функция $y = kx + b$ и её график",
          author: "Методический совет • 7 класс",
          objective: "Учащиеся научатся строить график линейной функции $y = kx + b$, объяснять геометрический смысл углового коэффициента $k$ и свободного члена $b$, а также определять возрастание и убывание функции.",
          tips: "Рекомендуется начать демонстрацию со случая $k = 1$, $b = 0$ ($y = x$), затем изменить $b$ для наблюдения вертикального сдвига, и только после этого варьировать $k$ для анализа угла наклона.",
          stages: [
            {
              stage: "1. Мотивация и проблемная ситуация",
              time: "5 мин",
              activity: "На примере стоимости поездки в такси (посадка $b = 5000$ и тариф за 1 км $k = 2000$) составляется модель $y = 2000x + 5000$."
            },
            {
              stage: "2. Визуальное исследование (Лаборатория)",
              time: "12 мин",
              activity: "В визуальной среде при фиксированном $b$ изменяется ползунок $k$ ($k > 0$, $k < 0$, $k = 0$). С помощью треугольника наклона ($k = \\frac{\\Delta y}{\\Delta x}$) раскрывается смысл $k$."
            },
            {
              stage: "3. Теоретический вывод и формулы",
              time: "13 мин",
              activity: "Выводятся координаты пересечения с осью $OY$ $(0; b)$ и осью $OX$ $(-\\frac{b}{k}; 0)$. Закрепляется алгоритм построения прямой по двум точкам."
            },
            {
              stage: "4. Практикум и работа в парах",
              time: "10 мин",
              activity: "Определение знаков $k$ и $b$ по готовому графику; подбор параллельных прямых ($k_1 = k_2$, $b_1 \\neq b_2$)."
            },
            {
              stage: "5. Экспресс-диагностика и рефлексия",
              time: "5 мин",
              activity: "Выполнение 3 визуальных заданий в разделе диагностики и подведение итогов урока."
            }
          ]
        }
      }
    },
    {
      id: "lesson-system-7",
      isFlagship: false,
      isCustom: false,
      grade: "7",
      chapterKey: "g7-ch1",
      lessonUrl: null,
      branch: "algebra",
      duration: 45,
      visualEnv: "system",
      formula: "\\begin{cases} y = k_1x + b_1 \\\\ y = k_2x + b_2 \\end{cases}",
      i18n: {
        kaa: {
          title: "Eki belgisizli sızıqlı teńlemeler sistemasın grafikalıq sheshiw",
          author: "Metodikalıq keńes • 7-klass",
          objective: "Oqıwshılar eki sızıqlı teńleme grafiginiń kesilisiw ($k_1 \\neq k_2$), parallel bolıw ($k_1 = k_2, b_1 \\neq b_2$) hám ústpe-úst túsiw jaǵdayların anıqlaydı.",
          tips: "Sistemalı teńlemelerdi vizual ortalıqta $k_1 = k_2$ shárti menen sınap kóriw sheshimler sanın birden túsiniwge járdem beredi.",
          stages: [
            { stage: "1. Tákirarlaw", time: "7 min", activity: "$y = kx + b$ grafigin tez sızıw shınıǵıwı." },
            { stage: "2. Vizual eksperiment", time: "18 min", activity: "Kesilisiw noqatı $(x_0; y_0)$ eki teńlemeni de qanaatlandırıwın kórsetiw." },
            { stage: "3. Juwmaq hám máseleler", time: "15 min", activity: "1 sheshim, 0 sheshim hám $\\infty$ sheshim kriteriyleri." },
            { stage: "4. Bahalaw", time: "5 min", activity: "Qısqa sınaq tapsırması." }
          ]
        },
        uz: {
          title: "Ikki noma'lumli chiziqli tenglamalar sistemasini grafik usulda yechish",
          author: "Metodik kengash • 7-sinf",
          objective: "O‘quvchilar ikki to‘g‘ri chiziqning kesishish ($k_1 \\neq k_2$), parallel bo‘lish ($k_1 = k_2, b_1 \\neq b_2$) va ustma-ust tushish holatlarini parametrlar orqali oldindan bashorat qiladilar.",
          tips: "Tenglamalar sistemasini vizual muhitda $k_1 = k_2$ holatida sinab ko‘rish yechimlar sonini darhol anglashga yordam beradi.",
          stages: [
            { stage: "1. Takrorlash", time: "7 daq", activity: "$y = kx + b$ grafigini tezkor yasash mashqi." },
            { stage: "2. Vizual tajriba", time: "18 daq", activity: "Kesishish nuqtasi $(x_0; y_0)$ ikkala tenglamani ham qanoatlantirishini ko‘rsatish." },
            { stage: "3. Xulosa va masalalar", time: "15 daq", activity: "1 yechim, 0 yechim va $\\infty$ yechim mezonlari." },
            { stage: "4. Baholash", time: "5 daq", activity: "Qisqa nazorat topshirig‘i." }
          ]
        },
        ru: {
          title: "Графический способ решения систем линейных уравнений",
          author: "Методический совет • 7 класс",
          objective: "Учащиеся научатся определять число решений системы по взаимному расположению прямых и соотношению коэффициентов ($k_1 \\neq k_2$, $k_1 = k_2$).",
          tips: "Демонстрация случая $k_1 = k_2$ в визуальной среде наглядно объясняет отсутствие решений и совпадение прямых.",
          stages: [
            { stage: "1. Актуализация", time: "7 мин", activity: "Быстрое построение графика $y = kx + b$ по двум точкам." },
            { stage: "2. Визуальный эксперимент", time: "18 мин", activity: "Поиск точки пересечения $(x_0; y_0)$ и проверка её координат в обоих уравнениях." },
            { stage: "3. Выводы и практика", time: "15 мин", activity: "Критерии единственного решения, параллельности и $\\infty$ решений." },
            { stage: "4. Оценивание", time: "5 мин", activity: "Мини-тест на сопоставление систем и графиков." }
          ]
        }
      }
    },
    {
      id: "lesson-quadratic-8",
      isFlagship: false,
      isCustom: false,
      grade: "8",
      chapterKey: "g8-ch1",
      lessonUrl: null,
      branch: "algebra",
      duration: 45,
      visualEnv: "quadratic",
      formula: "y = ax^2 + bx + c",
      i18n: {
        kaa: {
          title: "Kvadrat funkciya $y = ax^2 + bx + c$ hám parabola qásiyetleri",
          author: "Metodikalıq keńes • 8-klass",
          objective: "$a$ koefficientiniń shaqalar baǵıtına, diskriminant $D = b^2 - 4ac$ nıń bolsa $OX$ kósheri menen kesilisiw noqatları sanına tásirin túsindiriw.",
          tips: "Parabola tóbesi $x_0 = -\\frac{b}{2a}$ formulasın $b$ parametriniń jıljıwın baqlaw arqalı shıǵarıw nátiyjeli.",
          stages: [
            { stage: "1. Kirisiw", time: "6 min", activity: "Top ılaqtırıw traektoriyası mısalında parabola túsinigi." },
            { stage: "2. Vizual laboratoriya", time: "16 min", activity: "$a > 0$, $a < 0$ hám $c$ mánisleriniń grafikti ózgertiwin baqlaw." },
            { stage: "3. Analiz hám formula", time: "15 min", activity: "Tóbe $x_0 = -\\frac{b}{2a}$ hám $D > 0$, $D = 0$, $D < 0$ jaǵdayları." },
            { stage: "4. Juwmaqlaw", time: "8 min", activity: "Sáykestendiriw tapsırması." }
          ]
        },
        uz: {
          title: "Kvadrat funksiya $y = ax^2 + bx + c$ va parabola xossalari",
          author: "Metodik kengash • 8-sinf",
          objective: "$a$ koeffitsiyentining shoxlar yo‘nalishiga, diskriminant $D = b^2 - 4ac$ ning esa $OX$ o‘qi bilan kesishish nuqtalari soniga ta'sirini tushuntirish.",
          tips: "Parabola uchi $x_0 = -\\frac{b}{2a}$ formulasini $b$ parametrining siljishini kuzatish orqali keltirib chiqarish samarali.",
          stages: [
            { stage: "1. Kirish", time: "6 daq", activity: "To‘p uloqtirish trayektoriyasi misolida parabola tushunchasi." },
            { stage: "2. Vizual laboratoriya", time: "16 daq", activity: "$a > 0$, $a < 0$ va $c$ qiymatlarining grafikni o‘zgartirishini kuzatish." },
            { stage: "3. Tahlil va formula", time: "15 daq", activity: "Uch koordinatasi $x_0 = -\\frac{b}{2a}$ va $D > 0$, $D = 0$, $D < 0$ holatlari." },
            { stage: "4. Yakunlash", time: "8 daq", activity: "Moslashtirish topshirig‘i." }
          ]
        },
        ru: {
          title: "Квадратичная функция $y = ax^2 + bx + c$ и свойства параболы",
          author: "Методический совет • 8 класс",
          objective: "Раскрыть влияние коэффициента $a$ на направление ветвей параболы и связь дискриминанта $D = b^2 - 4ac$ с числом корней на оси $OX$.",
          tips: "Формулу вершины $x_0 = -\\frac{b}{2a}$ удобно подвести через визуальное смещение параболы при изменении $b$.",
          stages: [
            { stage: "1. Введение", time: "6 мин", activity: "Траектория брошенного мяча как модель параболы." },
            { stage: "2. Визуальная лаборатория", time: "16 мин", activity: "Наблюдение влияния знака $a$ и сдвига $c$ на положение графика." },
            { stage: "3. Анализ и формулы", time: "15 мин", activity: "Координата вершины $x_0 = -\\frac{b}{2a}$ и смысл $D > 0$, $D = 0$, $D < 0$." },
            { stage: "4. Итоги", time: "8 мин", activity: "Задание на сопоставление формулы и графика." }
          ]
        }
      }
    },
    {
      id: "lesson-pythagoras-8",
      isFlagship: false,
      isCustom: false,
      grade: "8",
      chapterKey: "g8-ch1",
      lessonUrl: null,
      branch: "geometry",
      duration: 45,
      visualEnv: "pythagoras",
      formula: "a^2 + b^2 = c^2 \\Rightarrow c = \\sqrt{a^2 + b^2}",
      i18n: {
        kaa: {
          title: "Pifagor teoremasi: Maydanlar modeli arqalı vizual dálillew",
          author: "Metodikalıq keńes • 8-klass",
          objective: "Oqıwshılar tik múyeshli úshmúyeshlik táreplerinde qurılǵan kvadratlar maydanları arqalı $a^2 + b^2 = c^2$ teoremasınıń mánisin túsinip aladı.",
          tips: "3-4-5 hám 6-8-10 Pifagor úshliklerin slaydlar arqalı sınap kóriw $c = \\sqrt{a^2 + b^2}$ esaplawların tezlestiredi.",
          stages: [
            { stage: "1. Geometriyalıq másele", time: "7 min", activity: "Tik múyeshli úshmúyeshliktiń belgisiz gipotenuzası $c$ nı tabıw." },
            { stage: "2. Maydanlar demonstraciyası", time: "15 min", activity: "Vizual ortalıqta $a$ hám $b$ katetlerin ózgertip, $a^2 + b^2 = c^2$ teńligin tekseriw." },
            { stage: "3. Teorema hám keri teorema", time: "15 min", activity: "Ámeliy máseleler sheshiw." },
            { stage: "4. Refleksiya", time: "8 min", activity: "Turmıslıq máseleler (baspaldaq, ekran diagonalı)." }
          ]
        },
        uz: {
          title: "Pifagor teoremasi: Yuzalar modeli orqali vizual isbot",
          author: "Metodik kengash • 8-sinf",
          objective: "O‘quvchilar to‘g‘ri burchakli uchburchak tomonlarida qurilgan kvadratlar yuzalari orqali $a^2 + b^2 = c^2$ teoremasining mohiyatini anglaydilar.",
          tips: "3-4-5 va 6-8-10 Pifagor uchliklarini slayderlar yordamida sinab ko‘rish $c = \\sqrt{a^2 + b^2}$ hisoblash malakasini oshiradi.",
          stages: [
            { stage: "1. Geometrik muammo", time: "7 daq", activity: "To‘g‘ri burchakli uchburchakning noma'lum gipotenuzasi $c$ ni topish." },
            { stage: "2. Yuzalar namoyishi", time: "15 daq", activity: "Vizual muhitda $a$ va $b$ katetlarni o‘zgartirib, $a^2 + b^2 = c^2$ tengligini tekshirish." },
            { stage: "3. Teorema va teskari teorema", time: "15 daq", activity: "Amaliy masalalar yechish." },
            { stage: "4. Refleksiya", time: "8 daq", activity: "Hayotiy masalalar (narvon uzunligi, ekran diagonali)." }
          ]
        },
        ru: {
          title: "Теорема Пифагора: Визуальное доказательство через площади",
          author: "Методический совет • 8 класс",
          objective: "Учащиеся осмыслят равенство $a^2 + b^2 = c^2$ через геометрическую модель квадратов, построенных на сторонах прямоугольного треугольника.",
          tips: "Проверка пифагоровых троек (3-4-5, 6-8-10) с помощью ползунков делает формулу $c = \\sqrt{a^2 + b^2}$ интуитивно понятной.",
          stages: [
            { stage: "1. Геометрическая задача", time: "7 мин", activity: "Поиск неизвестной гипотенузы $c$ прямоугольного треугольника." },
            { stage: "2. Демонстрация площадей", time: "15 мин", activity: "Изменение катетов $a$ и $b$ в визуальной среде и проверка равенства $a^2 + b^2 = c^2$." },
            { stage: "3. Прямая и обратная теоремы", time: "15 мин", activity: "Решение типовых геометрических задач." },
            { stage: "4. Рефлексия", time: "8 мин", activity: "Прикладные задачи (лестница, диагональ экрана)." }
          ]
        }
      }
    },
    {
      id: "lesson-5-ch1-1",
      isFlagship: true,
      isCustom: false,
      grade: "5",
      sectionKey: "ch1-100k",
      chapterKey: "g5-ch1",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b1_t1_1million.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "g5ch1_place100k",
      visualTool: "1–7-b. • Interaktiv HTML",
      formula: "325\\,146 = 300\\,000 + 20\\,000 + 5\\,000 + 100 + 40 + 6",
      i18n: {
        kaa: {
          sectionTitle: "1-bap • 1-tema",
          title: "1 millionǵa shekemgi sanlar",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar 100 000, 10 000, 1000, 100, 10, 1 túymeleri arqalı 1 millionǵa shekemgi sanlardı jıynaw hám razryadlı qosılǵıshlarǵa ajıratıwdı, sonday-aq sanlardı salıstırıw, izbe-izlik hám jaqınlastırıwdı interaktiv túrde ózlestiredi.",
          tips: "Sabaqta dáslep 100 000, 10 000, 1000, 100, 10, 1 túymeleri menen oqıwshılar ózleri san jıynasın, soń «Salıstırıw», «Izbe-izlik» hám «Jaqınlastırıw» rejimlerindegi qádemlik sheshimdi doskada talqılań.",
          stages: [
            {
              stage: "1. Kirisiw hám turmıslıq jaǵday",
              time: "5 min",
              teacher: "Tashkent xalqınıń ósiwi (1910: 146 000; 1960: 1 000 000; 2023: 3 000 000+) hám 10 × 10 000 = 100 000 túsinigi arqalı problemalıq soraw qoyadı.",
              student: "Úlken sanlardıń turmıstaǵı áhmiyetin dodalaydı hám 10 dana «10 000» nıń birigiwin shama menen aytadı.",
              visualAction: "«1. San jıynaw» rejiminde 10 × 10 000 = 100 000 bannerin kórsetip, 45:00 taymerdi iske túsiriw.",
              activity: "Tashkent mısalı hám 10×10 000 = 100 000."
            },
            {
              stage: "2. Sanlıq túymeler menen san dúziw",
              time: "10 min",
              teacher: "Toparlarda 100 000, 10 000, 1000, 100, 10, 1 sanlıq túymeleri arqalı 53 462, 325 146 hám 704 835 sanların jıynawdı tapsıradı.",
              student: "Jupta túymelerdi basıp san jıynaydı hám razryadlı qosılǵıshlarǵa (300 000 + 20 000 + ...) ajıratıw nızamın ózleri tabadı.",
              visualAction: "100 000, 10 000, 1000, 100, 10, 1 túymeleri (+ / −) menen 6 baǵanalı kestede san jıynaw.",
              activity: "Sanlıq túymeler menen san jıynaw."
            },
            {
              stage: "3. Sanlardı salıstırıw",
              time: "10 min",
              teacher: "43 029, 43 209, 43 092 sanların eń joqarı xanadan baslap salıstırıwdıń 4 qádemli vizual algoritmin túsindiredi.",
              student: "Qádemler boyınsha O‘M hám M teń bolǵanda Y (0 < 2) hám O‘ (2 < 9) sheshiwshi bolǵanın dálillep beredi.",
              visualAction: "«2. Salıstırıw» rejiminde Qádem 1 → 4 túymelerin basıp, parıqlı xananı belgilep kórsetiw.",
              activity: "43 029, 43 209, 43 092 vizual salıstırıwı."
            },
            {
              stage: "4. Izbe-izlik hám jaqınlastırıw",
              time: "12 min",
              teacher: "74 395, 73 395, ... (−1 000) izbe-izligin dawam ettiriw hám 2085, 15 562, 192 759 sanların 10, 100, 1000 ǵa jaqınlastırıw kestesin shólkemlestiredi.",
              student: "70 395 ten keyin 69 395 ke ótiw qádemin hám jaqınlastırıwda oń qońsı cifr (< 5 / ≥ 5) qaǵıydasın qollanadı.",
              visualAction: "«3. Izbe-izlik» (74 395) hám «4. Jaqınlastırıw» (2085, 15 562, 192 759) rejimlerinde Qádem 1–3 ti kórsetiw.",
              activity: "Izbe-izlik hám jaqınlastırıw sheshim qádemleri."
            },
            {
              stage: "5. Juwmaqlaw hám tekseriw",
              time: "8 min",
              teacher: "Oqıwshılardan qálegen 6 xanalı sandı túymelerde jıynap, jaqınlastırıwın soraydı hám sabaq islenbesin Word (.doc) túrinde juwmaqlaydı.",
              student: "Baǵdarlawshı sorawlarǵa juwap berip, úyge tapsırmanı belgilep aladı.",
              visualAction: "Túymeler arqalı oqıwshı sanın jıynap tekseriw; zárúr bolsa Word (.doc) júklew.",
              activity: "Ekspress-tekseriw hám refleksiya."
            }
          ],
          guidingQuestions: [
            "100 000, 10 000 hám 100 túymelerinen 325 146 sanın jıynaw ushın qaysı túymeden nesheden kerek?",
            "43 029, 43 209 hám 43 092 sanların salıstırǵanda ne ushın birinshi júzlikler xanasına qaradıq?",
            "74 395, 73 395, 72 395, ... izbe-izliginde 70 395 ten keyingi san neshe boladı hám ne ushın?",
            "15 562 hám 192 759 sanların mıńlıqlarǵa shekem jaqınlastırǵanda qaysı cifr sheshiwshi rol atqaradı?"
          ],
          commonErrors: [
            ["325 146 daǵı «2» cifrin 2 000 yamasa 20 dep oqıw (xana qıymatın shatastırıw)", "«1. San jıynaw» da 10 000 túymesin 2 ret basıp, 20 000 sızıǵın kórsetiw."],
            ["70 395 − 1 000 dı 60 395 dep qáte jazıw", "«3. Izbe-izlik» Qádem 4 te 70 mingnen 1 ming alıp 69 ming qalıwın kórsetiw."],
            ["Jaqınlastırıwda (2085 → 100) kishi xanalardı nolge aylandırmaw", "«4. Jaqınlastırıw» Qádem 3 te nolge aylanatuǵın cifrlardı belgilew."]
          ],
          homework: [
            "1. 192 759 hám 704 835 sanların razryadlı qosılǵıshlar jıyındısı túrinde jazıw.",
            "2. 2085, 15 562 hám 192 759 sanların onlıq, júzlik hám mıńlıqlarǵa jaqınlastırıw kestesin toltırıw."
          ]
        },
        uz: {
          sectionTitle: "1-bob • 1-mavzu",
          title: "1 milliongacha bo‘lgan sonlar",
          author: "5-sinf darslik • 1-bo‘lim",
          objective: "O‘quvchilar 100 000, 10 000, 1000, 100, 10, 1 tugmalari orqali 1 milliongacha bo‘lgan sonlarni yig‘ish va xona qo‘shiluvchilariga ajratishni, shuningdek taqqoslash, ketma-ketlik va yaxlitlashni interaktiv tarzda egallaydilar.",
          tips: "Darsda avval 100 000, 10 000, 1000, 100, 10, 1 tugmalari bilan o‘quvchilar son yig‘sinlar, so‘ng «Taqqoslash», «Ketma-ketlik» va «Yaxlitlash» rejimidagi qadamli yechimlarni doskada muhokama qiling.",
          stages: [
            {
              stage: "1. Kirish va hayotiy vaziyat",
              time: "5 daq",
              teacher: "Toshkent aholisi o‘sishi (1910: 146 000; 1960: 1 000 000; 2023: 3 000 000+) va 10 × 10 000 = 100 000 misoli orqali muammoli savol beradi.",
              student: "Katta sonlarning hayotdagi o‘rnini muhokama qiladi va 10 ta «10 000» birlashganda qancha bo‘lishini taxmin qiladi.",
              visualAction: "«1. Son yig‘ish» rejimida 10 × 10 000 = 100 000 bannerini ko‘rsatib, 45:00 taymerini ishga tushirish.",
              activity: "Toshkent misoli va 10×10 000 = 100 000."
            },
            {
              stage: "2. Sonli tugmalar bilan son tuzish",
              time: "10 daq",
              teacher: "Guruhlarda 100 000, 10 000, 1000, 100, 10, 1 sonli tugmalari bilan 53 462, 325 146 va 704 835 sonlarini yig‘ishni topshiradi.",
              student: "Juftlikda tugmalarni bosib son yig‘adi va xona qo‘shiluvchilariga (300 000 + 20 000 + ...) yoyish qonuniyatini o‘zi kashf etadi.",
              visualAction: "100 000, 10 000, 1000, 100, 10, 1 tugmalari (+ / −) orqali 6 ustunli jadvalda son yig‘ish.",
              activity: "Sonli tugmalar bilan son yig‘ish."
            },
            {
              stage: "3. Sonlarni taqqoslash",
              time: "10 daq",
              teacher: "43 029, 43 209, 43 092 sonlarini eng yuqori xonadan boshlab taqqoslashning 4 qadamli vizual algoritmini tushuntiradi.",
              student: "Qadamlar bo‘yicha O‘M va M teng bo‘lganda Y (0 < 2) va O‘ (2 < 9) hal qiluvchi bo‘lganini isbotlaydi.",
              visualAction: "«2. Taqqoslash» rejimida 1 → 4-qadam tugmalarini bosib, farqli xonalarni ajratib ko‘rsatish.",
              activity: "43 029, 43 209, 43 092 vizual taqqoslash."
            },
            {
              stage: "4. Ketma-ketlik va yaxlitlash",
              time: "12 daq",
              teacher: "74 395, 73 395, ... (−1 000) ketma-ketligini davom ettirish va 2085, 15 562, 192 759 sonlarini 10, 100, 1000 ga yaxlitlash jadvalini tashkil etadi.",
              student: "70 395 dan keyin 69 395 ga o‘tish qadamini va yaxlitlashda o‘ng qo‘shni raqam (< 5 / ≥ 5) qoidasini qo‘llaydi.",
              visualAction: "«3. Ketma-ketlik» (74 395) va «4. Yaxlitlash» (2085, 15 562, 192 759) rejimlarida 1–3-qadamlarni ko‘rsatish.",
              activity: "Ketma-ketlik va yaxlitlash yechim qadamlari."
            },
            {
              stage: "5. Yakunlash va tekshirish",
              time: "8 daq",
              teacher: "O‘quvchilardan ixtiyoriy 6 xonali sonni tugmalarda yig‘ib yaxlitlashni so‘raydi va dars ishlanmasini Word (.doc) ko‘rinishida yakunlaydi.",
              student: "Yo‘naltiruvchi savollarga javob beradi va uyga vazifani belgilab oladi.",
              visualAction: "Tugmalar orqali o‘quvchi sonini yig‘ib tekshirish; kerak bo‘lsa Word (.doc) yuklab olish.",
              activity: "Ekspress-tekshiruv va refleksiya."
            }
          ],
          guidingQuestions: [
            "100 000, 10 000 va 100 tugmalaridan 325 146 sonini yig‘ish uchun qaysi tugmadan nechtadan kerak?",
            "43 029, 43 209 va 43 092 sonlarini taqqoslaganda nima uchun avval yuzliklar xonasiga qaradik?",
            "74 395, 73 395, 72 395, ... ketma-ketligida 70 395 dan keyingi son necha bo‘ladi va nega?",
            "15 562 va 192 759 sonlarini mingliklargacha yaxlitlaganda qaysi raqam hal qiluvchi rol o‘ynaydi?"
          ],
          commonErrors: [
            ["325 146 dagi «2» raqamini 2 000 yoki 20 deb o‘qish (xona qiymatini aralashtirish)", "«1. Son yig‘ish» da 10 000 tugmasini 2 marta bosib, 20 000 chizig‘ini ko‘rsatish."],
            ["70 395 − 1 000 ni 60 395 deb xato yozish", "«3. Ketma-ketlik» 4-qadamda 70 mingdan 1 ming ayirilib 69 ming qolishini ko‘rsatish."],
            ["Yaxlitlashda (2085 → 100) kichik xonalarni nolga aylantirmaslik", "«4. Yaxlitlash» 3-qadamda nolga aylanuvchi raqamlarni ajratib ko‘rsatish."]
          ],
          homework: [
            "1. 192 759 va 704 835 sonlarini xona qo‘shiluvchilari yig‘indisi shaklida yozish.",
            "2. 2085, 15 562 va 192 759 sonlarini o‘nlik, yuzlik va mingliklarga yaxlitlash jadvalini to‘ldirish."
          ]
        },
        ru: {
          sectionTitle: "Глава 1 • Тема 1",
          title: "Числа до 1 миллиона",
          author: "Учебник 5 класса • Раздел 1",
          objective: "Учащиеся освоят сборку чисел до 1 миллиона с помощью разрядных кнопок 100 000, 10 000, 1000, 100, 10, 1 и разложение на разрядные слагаемые, а также алгоритмы сравнения, последовательностей и округления.",
          tips: "Сначала дайте ученикам собрать числа кнопками 100 000..1, затем разберите пошаговые решения в режимах «Сравнение», «Последовательность» и «Округление».",
          stages: [
            {
              stage: "1. Введение и жизненная ситуация",
              time: "5 мин",
              teacher: "Через рост населения Ташкента (1910: 146 000; 1960: 1 000 000; 2023: 3 000 000+) и модель 10 × 10 000 = 100 000 ставит проблемный вопрос.",
              student: "Обсуждает роль больших чисел и предсказывает результат объединения 10 фишек по 10 000.",
              visualAction: "Показать баннер 10 × 10 000 = 100 000 в режиме «1. Сборка числа» и запустить таймер 45:00.",
              activity: "Пример Ташкента и 10×10 000 = 100 000."
            },
            {
              stage: "2. Сборка чисел разрядными кнопками",
              time: "10 мин",
              teacher: "Организует в группах сборку чисел 53 462, 325 146 и 704 835 кнопками 100 000, 10 000, 1000, 100, 10, 1.",
              student: "В парах нажимает разрядные кнопки и выводит правило записи суммы разрядных слагаемых.",
              visualAction: "Нажимать кнопки +/− (100 000..1) и наблюдать разложение в 6-столбцовой таблице.",
              activity: "Сборка чисел разрядными кнопками."
            },
            {
              stage: "3. Сравнение чисел",
              time: "10 мин",
              teacher: "Разбирает 4-шаговый визуальный алгоритм сравнения чисел 43 029, 43 209, 43 092 от старшего разряда.",
              student: "Пошагово доказывает, почему при равных ДТ и Т решающими стали сотни (0 < 2) и десятки (2 < 9).",
              visualAction: "В режиме «2. Сравнение» нажимать Шаг 1 → 4, подсвечивая сравниваемые столбцы.",
              activity: "Пошаговое сравнение 43 029, 43 209, 43 092."
            },
            {
              stage: "4. Последовательности и округление",
              time: "12 мин",
              teacher: "Ведёт разбор ряда 74 395, 73 395, ... (−1 000) и таблицы округления чисел 2085, 15 562, 192 759 до 10, 100, 1000.",
              student: "Отрабатывает переход 70 395 → 69 395 и правило правой соседней цифры (< 5 / ≥ 5) при округлении.",
              visualAction: "Показать Шаг 1–3 в режимах «3. Последовательность» (74 395) и «4. Округление» (2085, 15 562, 192 759).",
              activity: "Ряды и шаги округления."
            },
            {
              stage: "5. Итоги и проверка",
              time: "8 мин",
              teacher: "Предлагает собрать произвольное 6-значное число кнопками и округлить его; при необходимости скачать план в Word (.doc).",
              student: "Отвечает на направляющие вопросы и записывает домашнее задание.",
              visualAction: "Собрать число ученика на кнопках и проверить результат; кнопка Word (.doc) всегда доступна.",
              activity: "Экспресс-проверка и рефлексия."
            }
          ],
          guidingQuestions: [
            "Сколько раз нужно нажать кнопки 100 000, 10 000 и 100, чтобы получить 325 146?",
            "Почему при сравнении 43 029, 43 209 и 43 092 решающим оказался разряд сотен?",
            "Какое число следует за 70 395 в ряду 74 395, 73 395, 72 395, ... и почему?",
            "Какая цифра определяет округление чисел 15 562 и 192 759 до тысяч?"
          ],
          commonErrors: [
            ["Чтение «2» в числе 325 146 как 2 000 или 20", "В «1. Сборка числа» нажать кнопку 10 000 дважды и показать 20 000."],
            ["Ошибочная запись 70 395 − 1 000 = 60 395", "На Шаге 4 режима «3. Последовательность» показать переход 70 тыс. → 69 тыс."],
            ["Забывают обнулять младшие разряды при округлении 2085 до сотен", "На Шаге 3 «4. Округление» подсветить обнуляемые цифры."]
          ],
          homework: [
            "1. Записать 192 759 и 704 835 в виде суммы разрядных слагаемых.",
            "2. Заполнить таблицу округления чисел 2085, 15 562 и 192 759 до десятков, сотен и тысяч."
          ]
        }
      }
    },
    {
      id: "g5-b1-t2-10million",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch1-10m",
      chapterKey: "g5-ch1",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b1_t1_10million.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "g5ch1_tenMillion",
      visualTool: "8–12-b. • Interaktiv HTML",
      formula: "4\\,205\\,136 = 4\\,000\\,000 + 205\\,000 + 136",
      i18n: {
        kaa: {
          sectionTitle: "1-bap • 2-tema",
          title: "10 millionǵa shekemgi sanlar",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar +1 000 000 talap sanaw arqalı 10 000 000 túsinigin, 7 xanalı sanlardı úsh klassqa (millionlar, mıńlıqlar, birlikler) ajıratıwdı, 0–9 kartochkaları hám kesteli maǵlıwmatlardı talqılawdı ózlestiredi.",
          tips: "Dáslep +1 000 000 sanaw sızıǵında 10 milliondı alıń, keyin 0–9 kartochkaları oyını hám Evropa mámleketleri kestesinde shegaralıq salıstırıwdı kórsetiń.",
          stages: [
            {
              stage: "1. Kirisiw: +1 000 000 sanaw (8-b.)",
              time: "5 min",
              teacher: "1 000 000 nan baslap 10 millionǵa shekem sanaw sızıǵın kórsetedi.",
              student: "10 × 1 000 000 = 10 000 000 ekenin shıǵaradı.",
              visualAction: "Interaktiv sabaqtıń 1-slaydında «+1 000 000 qosıw» túymesin basıw.",
              activity: "10 million sızıǵın tekseriw."
            },
            {
              stage: "2. 7 xanalı sanlar hám 3 klass (9-b.)",
              time: "15 min",
              teacher: "3 594 627 hám 4 205 136 sanların 7 baǵanalı túymeler arqalı millionlar, mıńlıqlar hám birlikler klassına ajıratadı.",
              student: "7 xanalı sanlardı oqıydı hám túymelerde jıynaydı.",
              visualAction: "2-slaydta 1M–1 túymeleri menen san jıynaw hám 3 klass qosındısın baqlaw.",
              activity: "7 xanalı sanlıq túymeler laboratoriyası."
            },
            {
              stage: "3. 0–9 kartochkaları hám salıstırıw (10–12-b.)",
              time: "15 min",
              teacher: "7 291 406 kartochkalarınan eń úlken/kishi san dúziwdi hám Evropa 6 mámleketi xalqın shegara boyınsha talqılawdı shólkemlestiredi.",
              student: "Birinshi xanada 0 turmaytuǵının túsinedi hám kesteni tártipleydi.",
              visualAction: "3–5-slaydlarda kartochkalardı aralastırıw hám Evropa mámleketleri diagrammasın analizlew.",
              activity: "0–9 kartochkaları hám Evropa kestesi."
            },
            {
              stage: "4. Jup bolıp shınıǵıw hám tekseriw",
              time: "10 min",
              teacher: "3 klassqa ajıratıw shınıǵıwın hám 3 sorawlıq tez tekseriwdi ótkeredi.",
              student: "Berilgen 7 xanalı sandı klasslarǵa ajıratıp, testti orınlaydı.",
              visualAction: "6–7-slaydlarda juwaplardı tekseriw hám Word (.doc) júklew.",
              activity: "Jup shınıǵıw hám tez test."
            }
          ],
          guidingQuestions: [
            "10 dana 1 000 000 qosılsa qansha boladı?",
            "4 205 136 sanındaǵı «205» qaysı klassqa kiredi?",
            "0–9 kartochkalarınan eń kishi 7 xanalı san dúzgende ne ushın 0 dı birinshi orınǵa qoymaymız?"
          ],
          commonErrors: [
            ["7 xanalı eń kishi sanda 0 dı birinshi orınǵa jazıw", "Eń kishi nolden ózgeshe cifrdi (mısalı, 1) basına qoyıp kórsetiw."],
            ["Mıńlıqlar klassında nollerdi umıtıw (4 205 136 ornına 4 25 136)", "Úsh cifrlı klass blokların (4 | 205 | 136) ajıratıp kórsetiw."]
          ],
          homework: [
            "1. 7 291 406 sanın úsh klass qosındısı túrinde jazıw.",
            "2. Evropa mámleketleri xalqın ósiw tártibinde dápterge kóshiriw."
          ]
        },
        uz: {
          sectionTitle: "1-bob • 2-mavzu",
          title: "10 milliongacha bo‘lgan sonlar",
          author: "5-sinf darslik • 1-bo‘lim",
          objective: "O‘quvchilar +1 000 000 talab sanash orqali 10 000 000 tushunchasini, 7 xonali sonlarni uch sinfga (millionlar, minglar, birliklar) ajratishni, 0–9 kartochkalari va jadval ma'lumotlarini tahlil qilishni o‘zlashtiradilar.",
          tips: "Avval +1 000 000 sanash chizig‘ida 10 millionni hosil qiling, so‘ng 0–9 kartochkalari o‘yini va Yevropa davlatlari jadvalida chegara chizig‘i bo‘yicha tahlil o‘tkazing.",
          stages: [
            {
              stage: "1. Kirish: +1 000 000 sanash (8-b.)",
              time: "5 daq",
              teacher: "1 000 000 dan boshlab 10 milliongacha sanash chizig‘ini ko‘rsatadi.",
              student: "10 × 1 000 000 = 10 000 000 ekanini aniqlaydi.",
              visualAction: "Interaktiv darsning 1-slaydida «+1 000 000 qo‘shish» tugmasini bosish.",
              activity: "10 million chizig‘ini tekshirish."
            },
            {
              stage: "2. 7 xonali sonlar va 3 sinf (9-b.)",
              time: "15 daq",
              teacher: "3 594 627 va 4 205 136 sonlarini 7 ustunli tugmalar orqali millionlar, minglar va birliklar sinfiga ajratadi.",
              student: "7 xonali sonlarni o‘qiydi va tugmalarda yig‘adi.",
              visualAction: "2-slaydda 1M–1 tugmalari bilan son yig‘ish va 3 sinf yig‘indisini kuzatish.",
              activity: "7 xonali sonli tugmalar laboratoriyasi."
            },
            {
              stage: "3. 0–9 kartochkalari va taqqoslash (10–12-b.)",
              time: "15 daq",
              teacher: "7 291 406 kartochkalaridan eng katta/kichik son tuzishni va Yevropa 6 davlati aholisini chegara bo‘yicha tahlil qilishni tashkil etadi.",
              student: "Birinchi xonada 0 turmasligini tushunadi va jadvalni saralaydi.",
              visualAction: "3–5-slaydlarda kartochkalarni aralashtirish va Yevropa davlatlari diagrammasini tahlil qilish.",
              activity: "0–9 kartochkalari va Yevropa jadvali."
            },
            {
              stage: "4. Juftlikda mashq va tekshirish",
              time: "10 daq",
              teacher: "3 sinfga ajratish mashqi va 3 savolli tezkor testni o‘tkazadi.",
              student: "Berilgan 7 xonali sonni sinflarga ajratib, testni bajaradi.",
              visualAction: "6–7-slaydlarda javoblarni tekshirish va Word (.doc) yuklab olish.",
              activity: "Juftlik mashqi va tezkor test."
            }
          ],
          guidingQuestions: [
            "10 ta 1 000 000 qo‘shilsa necha bo‘ladi?",
            "4 205 136 sonidagi «205» qaysi sinfga kiradi?",
            "0–9 kartochkalaridan eng kichik 7 xonali son tuzganda nega 0 ni birinchi o‘ringa qo‘ymaymiz?"
          ],
          commonErrors: [
            ["7 xonali eng kichik sonda 0 ni birinchi o‘ringa yozish", "Noldan farqli eng kichik raqamni (masalan, 1) boshiga qo‘yib ko‘rsatish."],
            ["Minglar sinfida nollarni unutish", "Uch raqamli sinf bloklarini (4 | 205 | 136) ajratib ko‘rsatish."]
          ],
          homework: [
            "1. 7 291 406 sonini uch sinf yig‘indisi ko‘rinishida yozish.",
            "2. Yevropa davlatlari aholisini o‘sish tartibida daftarga yozish."
          ]
        },
        ru: {
          sectionTitle: "Глава 1 • Тема 2",
          title: "Числа до 10 миллионов",
          author: "Учебник 5 класса • Раздел 1",
          objective: "Учащиеся освоят счёт миллионами до 10 000 000, разбиение 7-значных чисел на 3 класса (миллионы, тысячи, единицы), задачи с карточками 0–9 и анализ таблицы со стр. 12.",
          tips: "Начните с числовой прямой +1 000 000, затем перейдите к игре с карточками 0–9 и диаграмме населения стран Европы.",
          stages: [
            {
              stage: "1. Введение: счёт по 1 000 000 (с. 8)",
              time: "5 мин",
              teacher: "Показывает шкалу от 1 000 000 до 10 000 000.",
              student: "Делает вывод: 10 × 1 000 000 = 10 000 000.",
              visualAction: "На 1-м слайде нажимать кнопку «+1 000 000».",
              activity: "Шкала до 10 миллионов."
            },
            {
              stage: "2. 7-значные числа и 3 класса (с. 9)",
              time: "15 мин",
              teacher: "Разбирает 3 594 627 и 4 205 136 на 7 разрядных кнопках и по трём классам.",
              student: "Читает 7-значные числа и собирает их кнопками.",
              visualAction: "На 2-м слайде использовать кнопки 1M–1 и разбиение на 3 класса.",
              activity: "Лаборатория 7-значных кнопок."
            },
            {
              stage: "3. Карточки 0–9 и сравнение (с. 10–12)",
              time: "15 мин",
              teacher: "Организует сборку max/min из 7 291 406 и анализ таблицы населения 6 стран Европы.",
              student: "Понимает правило запрета нуля на первом месте и сортирует страны по порогу.",
              visualAction: "На слайдах 3–5 перемешивать карточки и проверять пороги на диаграмме.",
              activity: "Карточки 0–9 и таблица Европы."
            },
            {
              stage: "4. Работа в парах и тест",
              time: "10 мин",
              teacher: "Проводит задание на разбиение 3 классов и мини-тест из 3 вопросов.",
              student: "Заполняет классы и проходит экспресс-тест.",
              visualAction: "Проверка ответов на слайдах 6–7; экспорт Word (.doc) доступен.",
              activity: "Закрепление и мини-тест."
            }
          ],
          guidingQuestions: [
            "Сколько получится, если сложить 10 миллионов?",
            "К какому классу относится «205» в числе 4 205 136?",
            "Почему при составлении наименьшего 7-значного числа нельзя ставить 0 на первое место?"
          ],
          commonErrors: [
            ["Постановка нуля на первое место в минимальном числе", "Показать замену первой цифры на наименьшую ненулевую."],
            ["Пропуск нулей в классе тысяч", "Выделять 3-значные блоки классов: 4 | 205 | 136."]
          ],
          homework: [
            "1. Записать 7 291 406 в виде суммы трёх классов.",
            "2. Выписать население стран Европы в порядке возрастания."
          ]
        }
      }
    },
    {
      id: "g5-b1-t3-mult10-100-1000",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch2-mult10",
      chapterKey: "g5-ch2-ops",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b1_t3_mult10_100_1000.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "orderOps",
      visualTool: "2-bap • Interaktiv HTML",
      formula: "a \\times 10,\\; a \\times 100,\\; a \\times 1000",
      i18n: {
        kaa: {
          sectionTitle: "2-bap • 1-tema",
          title: "Sandı 10, 100 hám 1000-ǵa kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar sandı 10, 100 hám 1000-ǵa kóbeytkende xana kestesinde cifrlerdiń shepke jıljıwın hám oń tárepten 1, 2 yamasa 3 nol qosılıw nızamlılıǵın meńgeredi.",
          tips: "Dáslep sanlı túymeler (1 → 10, 10 → 100) qalay ózgeretuǵının kórsetip, soń xana kestesi hám avtobus–stadion máselelerin talqılań.",
          stages: [
            {
              stage: "1. Kirisiw: Túymelerdi 10 ǵa kóbeytiw",
              time: "5 min",
              teacher: "1 túymesi 10 ǵa, 10 túymesi 100 ge aylanıwın Madina mısalında kórsetedi.",
              student: "10 ǵa kóbeytkende oń tárepke bir nol qosılıwın boljaydı.",
              visualAction: "1-slaydta sanlı túymelerdiń 10 ese artıwın baqlaw.",
              activity: "10 ǵa kóbeytiw túsinigi."
            },
            {
              stage: "2. Xanalar kestesinde jıljıw",
              time: "15 min",
              teacher: "×10, ×100 hám ×1000 túymeleri arqalı hár cifrdiń 1, 2 yamasa 3 xana shepke jıljıwın túsindiredi.",
              student: "100 = 10 × 10 hám 1000 = 10 × 10 × 10 qádemlerin tekseredi.",
              visualAction: "2–3-slaydlarda xana kestesinde kóbeytiw qádemlerin kórsetiw.",
              activity: "Xana kestesi hám qádemlik kóbeytiw."
            },
            {
              stage: "3. Turmısta matematika hám tapsırmalar",
              time: "15 min",
              teacher: "Avtobus (55 adam) hám stadion (1000 ese kóp) máselesin hám túsirilip qaldırılǵan sanlardı sheshiwdi shólkemlestiredi.",
              student: "55 × 1000 = 55 000 esaplawın hám bos orınlardı toltıradı.",
              visualAction: "4–5-slaydlarda sheshimdi kórsetiw hám juwaplardı tekseriw.",
              activity: "Ámeliy máseleler."
            },
            {
              stage: "4. Juplıq shınıǵıw hám tez test",
              time: "10 min",
              teacher: "Tez esaplaw jarısı hám 3 sorawlıq tekseriw testin ótkeredi.",
              student: "Jupta tez esaplap, test sorawlarına juwap beredi.",
              visualAction: "6–7-slaydlarda tez tekseriw hám Word (.doc) júklew.",
              activity: "Juplıq shınıǵıw hám test."
            }
          ],
          guidingQuestions: [
            "Sandı 10, 100 hám 1000-ǵa kóbeytkende oń tárepten neshe nol qosıladı?",
            "Ne ushın 3 × 1000 esaplawı 3 ti úsh márte 10 ǵa kóbeytiwge teń?",
            "Avtobusqa 55 adam sıysa, onnan 1000 ese úlken stadionǵa qansha adam sıyadı?"
          ],
          commonErrors: [
            ["×100 ornına tek 1 nol qosıp qoyıw", "100 = 10 × 10 ekenin 2 xana jıljıw kestesinde kórsetiw."],
            ["San ortasındaǵı nollerdi (mısalı 205 × 10) túsirip qaldırıw", "Xana kestesinde barlıq cifrlerdiń birge shepke jıljıwın kórsetiw."]
          ],
          homework: [
            "1. 14 × 10, 38 × 100, 207 × 1000 ańlatpaların esaplaw.",
            "2. 10, 100, 1000 ǵa kóbeytiwge 3 turmıslıq másele dúziw."
          ]
        },
        uz: {
          sectionTitle: "2-bob • 1-mavzu",
          title: "Sonni 10, 100 va 1000 ga ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar sonni 10, 100 va 1000 ga ko‘paytirganda xonalar jadvalida raqamlarning chapga siljishi va o‘ng tomondan 1, 2 yoki 3 ta nol qo‘shilishi qonuniyatini o‘zlashtiradilar.",
          tips: "Avval sonli tugmalar (1 → 10, 10 → 100) qanday o‘zgarishini ko‘rsatib, so‘ng xona jadvali va avtobus–stadion masalasini tahlil qiling.",
          stages: [
            {
              stage: "1. Kirish: Tugmalarni 10 ga ko‘paytirish",
              time: "5 daq",
              teacher: "1 tugmasi 10 ga, 10 tugmasi 100 ga aylanishini Madina misolida ko‘rsatadi.",
              student: "10 ga ko‘paytirganda o‘ng tomonga bitta nol qo‘shilishini taxmin qiladi.",
              visualAction: "1-slaydda sonli tugmalarning 10 marta ortishini kuzatish.",
              activity: "10 ga ko‘paytirish tushunchasi."
            },
            {
              stage: "2. Xonalar jadvalida siljish",
              time: "15 daq",
              teacher: "×10, ×100 va ×1000 tugmalari orqali har bir raqamning 1, 2 yoki 3 xona chapga siljishini tushuntiradi.",
              student: "100 = 10 × 10 va 1000 = 10 × 10 × 10 qadamlarini tekshiradi.",
              visualAction: "2–3-slaydlarda xona jadvalida ko‘paytirish qadamlarini ko‘rsatish.",
              activity: "Xona jadvali va qadamli ko‘paytirish."
            },
            {
              stage: "3. Turmushda matematika va mashqlar",
              time: "15 daq",
              teacher: "Avtobus (55 kishi) va stadion (1000 marta ko‘p) masalasini hamda tushirib qoldirilgan sonlarni yechishni tashkil etadi.",
              student: "55 × 1000 = 55 000 hisobini bajarib, bo‘sh o‘rinlarni to‘ldiradi.",
              visualAction: "4–5-slaydlarda yechimni ko‘rsatish va javoblarni tekshirish.",
              activity: "Amaliy masalalar."
            },
            {
              stage: "4. Juftlik mashqi va tezkor test",
              time: "10 daq",
              teacher: "Tez hisoblash musobaqasi va 3 savolli nazorat testini o‘tkazadi.",
              student: "Juftlikda tez hisoblab, test savollariga javob beradi.",
              visualAction: "6–7-slaydlarda tezkor tekshiruv va Word (.doc) yuklab olish.",
              activity: "Juftlik mashqi va test."
            }
          ],
          guidingQuestions: [
            "Sonni 10, 100 va 1000 ga ko‘paytirganda o‘ng tomondan nechta nol qo‘shiladi?",
            "Nima uchun 3 × 1000 hisobi 3 ni uch marta ketma-ket 10 ga ko‘paytirishga teng?",
            "Avtobusga 55 kishi sig‘sa, undan 1000 marta katta stadionga qancha odam sig‘adi?"
          ],
          commonErrors: [
            ["×100 o‘rniga faqat 1 ta nol qo‘shib qo‘yish", "100 = 10 × 10 ekanini 2 xona siljish jadvalida ko‘rsatish."],
            ["Son o‘rtasidagi nollarni (masalan 205 × 10) tushirib qoldirish", "Xona jadvalida barcha raqamlarning birgalikda chapga siljishini ko‘rsatish."]
          ],
          homework: [
            "1. 14 × 10, 38 × 100, 207 × 1000 ifodalarini hisoblash.",
            "2. 10, 100, 1000 ga ko‘paytirishga 3 ta hayotiy masala tuzish."
          ]
        },
        ru: {
          sectionTitle: "Глава 2 • Тема 1",
          title: "Умножение числа на 10, 100 и 1000",
          author: "Учебник 5 класса • Часть 1",
          objective: "Учащиеся усвоят сдвиг цифр влево в таблице разрядов и правило приписывания 1, 2 или 3 нулей справа при умножении на 10, 100 и 1000.",
          tips: "Сначала покажите превращение дисков (1 → 10, 10 → 100), затем разберите таблицу разрядов и задачу про автобус и стадион.",
          stages: [
            {
              stage: "1. Введение: умножение дисков на 10",
              time: "5 мин",
              teacher: "Показывает на примере Мадины превращение фишек 1 в 10 и 10 в 100.",
              student: "Формулирует гипотезу о приписывании нуля при умножении на 10.",
              visualAction: "На 1-м слайде наблюдать увеличение разрядных фишек в 10 раз.",
              activity: "Смысл умножения на 10."
            },
            {
              stage: "2. Сдвиг в таблице разрядов",
              time: "15 мин",
              teacher: "С помощью кнопок ×10, ×100, ×1000 объясняет сдвиг цифр на 1, 2 или 3 разряда влево.",
              student: "Проверяет шаги 100 = 10 × 10 и 1000 = 10 × 10 × 10.",
              visualAction: "На слайдах 2–3 демонстрировать пошаговый сдвиг разрядов.",
              activity: "Таблица разрядов и цепочка умножений."
            },
            {
              stage: "3. Практические задачи и упражнения",
              time: "15 мин",
              teacher: "Организует решение задачи про автобус (55 чел.) и стадион (в 1000 раз больше) и вписывание пропусков.",
              student: "Вычисляет 55 × 1000 = 55 000 и заполняет пропуски.",
              visualAction: "На слайдах 4–5 проверить решение и ответы.",
              activity: "Жизненные задачи."
            },
            {
              stage: "4. Работа в парах и мини-тест",
              time: "10 мин",
              teacher: "Проводит быстрый счёт в парах и тест из 3 вопросов.",
              student: "Вычисляет устно и отвечает на вопросы теста.",
              visualAction: "Проверка на слайдах 6–7; экспорт Word (.doc) доступен.",
              activity: "Закрепление и мини-тест."
            }
          ],
          guidingQuestions: [
            "Сколько нулей приписывается справа при умножении на 10, 100 и 1000?",
            "Почему 3 × 1000 равно последовательному умножению 3 на 10 три раза?",
            "Сколько человек вместит стадион, если в автобусе 55 мест, а на стадионе в 1000 раз больше?"
          ],
          commonErrors: [
            ["Приписывание одного нуля вместо двух при ×100", "Показать 100 = 10 × 10 на сдвиге на 2 разряда влево."],
            ["Потеря внутренних нулей (например 205 × 10)", "Показать совместный сдвиг всех цифр в таблице разрядов."]
          ],
          homework: [
            "1. Вычислить 14 × 10, 38 × 100, 207 × 1000.",
            "2. Составить 3 текстовые задачи на умножение на 10, 100 и 1000."
          ]
        }
      }
    },
    {
      id: "g5-b2-t2-div10-100-1000",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch2-div10",
      chapterKey: "g5-ch2-ops",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b2_t2_div10_100_1000.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "orderOps",
      visualTool: "2-bap • Interaktiv HTML",
      formula: "a \\div 10,\\; a \\div 100,\\; a \\div 1000",
      i18n: {
        kaa: {
          sectionTitle: "2-bap • 2-tema",
          title: "Sandı 10, 100 hám 1000-ǵa bóliw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar sandı 10, 100 hám 1000-ǵa bólgende oń tárepten 1, 2 yamasa 3 nol qısqarıwın, xana kestesinde ońǵa jıljıwdı hám bólinbeni kóbeytiw arqalı tekseriwdi meńgeredi.",
          tips: "Dáslep 87 300 sanın 10-ǵa bóliw hám keri kóbeytip tekseriwdi kórsetiń, soń ÷100 = ÷10 ÷10 hám ÷1000 = ÷10 ÷10 ÷10 qádemlerin sanlıq túymeler menen bekkemleń.",
          stages: [
            {
              stage: "1. Kirisiw: 10-ǵa bóliw hám tekseriw",
              time: "5 min",
              teacher: "Madina mısalında 87 300 ÷ 10 = 8730 hám 8730 × 10 = 87 300 baylanısın túsindiredi.",
              student: "10-ǵa bólgende oń jaqtaǵı bir nol qısqarıwın hám kóbeytiw keri ámel ekenin baqlaydı.",
              visualAction: "1-slaydta 87 300 sanınan bir nol qısqarıwın hám tekseriw ańlatpasın kórsetiw.",
              activity: "10-ǵa bóliw qaǵıydası."
            },
            {
              stage: "2. 100 hám 1000-ǵa izbe-iz bóliw",
              time: "15 min",
              teacher: "Ájiniyaz (÷100 = ÷10 ÷10) hám Sardar (÷1000 = ÷10 ÷10 ÷10) mısallarında 2 hám 3 nol qısqarıwın túsindiredi.",
              student: "Sanlıq túymeler arqalı 100 hám 1000-ǵa bóliwdi qádem-baqádem tekseredi.",
              visualAction: "2–4-slaydlarda izbe-iz ÷10 qádemleri hám sanlıq túymeler menen toparlıq islew.",
              activity: "Topar bolıp sanlıq túymeler menen bóliw."
            },
            {
              stage: "3. Shınıǵıwlar hám túsirilgen sanlar",
              time: "15 min",
              teacher: "1-mısal (a–i) bóliwlerin hám 2-mısaldaǵı túsirip qaldırılǵan bólishewshilerdi tabıwdı shólkemlestiredi.",
              student: "Bóliw nátiyjelerin jazıp, bos orınlardı 10, 100 yamasa 1000 menen toltıradı.",
              visualAction: "5–6-slaydlarda tapsırmalardı orınlaw hám juwaplardı tekseriw.",
              activity: "Ámeliy esaplawlar."
            },
            {
              stage: "4. Bilimdi tekseriw hám juwmaq",
              time: "10 min",
              teacher: "3 sorawlıq test hám recap qaǵıydasın (÷10, ÷100, ÷1000) juwmaqlaydı.",
              student: "Test sorawlarına juwap berip, mashq dápteriniń 25–26-betlerinen tapsırma aladı.",
              visualAction: "7-slaydta test nátiyjesin kórsetiw hám úyge tapsırmanı belgilew.",
              activity: "Tez test hám juwmaq."
            }
          ],
          guidingQuestions: [
            "Sandı 10, 100 yamasa 1000-ǵa bólgende oń tárepten neshe nol alıp taslanadı?",
            "Ne ushın ÷100 ámeli eki márte izbe-iz 10-ǵa bóliwge teń?",
            "Bóliw nátiyjesi durıs ekenin kóbeytiw arqalı qalay tekseriwge boladı?"
          ],
          commonErrors: [
            ["÷100 yamasa ÷1000 waqtında barlıq nollerdi alıp taslaw", "Tek oń shetindegi sáykes 2 yamasa 3 noldı qısqartıwdı, ortadaǵı nollerge tiymesten qaldırıwdı kórsetiw."],
            ["Bólinbe menen bólishewshini aljastırıw", "Kóbeytiw arqalı keri tekseriw (bólinbe × 10/100/1000 = bólingiwshi) qaǵıydasın qollanıw."]
          ],
          homework: [
            "1. Mashq dápteri: 25–26-betlerdegi tapsırmalardı orınlaw.",
            "2. Hár bir bólinbeni 10, 100 yamasa 1000-ǵa kóbeytip tekserip kóriw."
          ]
        },
        uz: {
          sectionTitle: "2-bob • 2-mavzu",
          title: "Sonni 10, 100 va 1000 ga bo‘lish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar sonni 10, 100 va 1000 ga bo‘lganda o‘ng tomondan 1, 2 yoki 3 ta nol qisqarishi, xonalar jadvalida o‘ngga siljish va bo‘linmani ko‘paytirish orqali tekshirishni o‘zlashtiradilar.",
          tips: "Avval 87 300 sonini 10 ga bo‘lish va ko‘paytirib tekshirishni ko‘rsating, so‘ng ÷100 = ÷10 ÷10 va ÷1000 = ÷10 ÷10 ÷10 qadamlarini sonli tugmalar bilan mustahkamlang.",
          stages: [
            {
              stage: "1. Kirish: 10 ga bo‘lish va tekshirish",
              time: "5 daq",
              teacher: "Madina misolida 87 300 ÷ 10 = 8730 va 8730 × 10 = 87 300 bog‘lanishini tushuntiradi.",
              student: "10 ga bo‘lganda o‘ngdagi bitta nol qisqarishini va ko‘paytirish teskari amal ekanini kuzatadi.",
              visualAction: "1-slaydda 87 300 sonidan bitta nol qisqarishi va tekshirish ifodasini ko‘rsatish.",
              activity: "10 ga bo‘lish qoidasi."
            },
            {
              stage: "2. 100 va 1000 ga ketma-ket bo‘lish",
              time: "15 daq",
              teacher: "Ajiniyaz (÷100 = ÷10 ÷10) va Sardor (÷1000 = ÷10 ÷10 ÷10) misollarida 2 va 3 ta nol qisqarishini tushuntiradi.",
              student: "Sonli tugmalar yordamida 100 va 1000 ga bo‘lishni bosqichma-bosqich tekshiradi.",
              visualAction: "2–4-slaydlarda ketma-ket ÷10 qadamlari va sonli tugmalar bilan guruhda ishlash.",
              activity: "Guruhda sonli tugmalar bilan bo‘lish."
            },
            {
              stage: "3. Mashqlar va tushirilgan sonlar",
              time: "15 daq",
              teacher: "1-misol (a–i) bo‘lishlarini hamda 2-misoldagi tushirib qoldirilgan sonlarni topishni tashkil etadi.",
              student: "Bo‘lish natijalarini yozib, bo‘sh kataklarni 10, 100 yoki 1000 bilan to‘ldiradi.",
              visualAction: "5–6-slaydlarda topshiriqlarni bajarish va javoblarni tekshirish.",
              activity: "Amaliy hisoblashlar."
            },
            {
              stage: "4. Bilimni tekshirish va yakun",
              time: "10 daq",
              teacher: "3 savolli test va umumiy qoidani (÷10, ÷100, ÷1000) yakunlaydi.",
              student: "Test savollariga javob berib, mashq daftarining 25–26-betlaridan uyga vazifa oladi.",
              visualAction: "7-slaydda test natijasini ko‘rsatish va uy vazifasini belgilash.",
              activity: "Tezkor test va yakun."
            }
          ],
          guidingQuestions: [
            "Sonni 10, 100 yoki 1000 ga bo‘lganda o‘ng tomondan nechta nol olib tashlanadi?",
            "Nima uchun ÷100 amali ikki marta ketma-ket 10 ga bo‘lishga teng?",
            "Bo‘lish natijasi to‘g‘riligini ko‘paytirish orqali qanday tekshirish mumkin?"
          ],
          commonErrors: [
            ["÷100 yoki ÷1000 paytida sondagi barcha nollarni o‘chirib yuborish", "Faqat o‘ng chetidagi mos 2 yoki 3 ta nolni qisqartirishni, o‘rtadagi nollar saqlanishini ko‘rsatish."],
            ["Bo‘linma va bo‘luvchini chalkashtirish", "Ko‘paytirish bilan tekshirish (bo‘linma × 10/100/1000 = bo‘linuvchi) qoidasini qo‘llash."]
          ],
          homework: [
            "1. Mashq daftari: 25–26-betlardagi topshiriqlarni bajarish.",
            "2. Har bir bo‘linmani 10, 100 yoki 1000 ga ko‘paytirib tekshirib ko‘rish."
          ]
        },
        ru: {
          sectionTitle: "Глава 2 • Тема 2",
          title: "Деление числа на 10, 100 и 1000",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают правило отбрасывания 1, 2 или 3 нулей справа при делении на 10, 100 и 1000, сдвиг вправо в таблице разрядов и проверку деления умножением.",
          tips: "Сначала покажите деление 87 300 на 10 с проверкой умножением, затем закрепите шаги ÷100 = ÷10 ÷10 и ÷1000 = ÷10 ÷10 ÷10 с числовыми дисками.",
          stages: [
            {
              stage: "1. Введение: Деление на 10 и проверка",
              time: "5 мин",
              teacher: "На примере Мадины объясняет связь 87 300 ÷ 10 = 8730 и 8730 × 10 = 87 300.",
              student: "Наблюдает, как при делении на 10 убирается один ноль справа, а умножение служит проверкой.",
              visualAction: "На 1-м слайде показать сокращение нуля у 87 300 и обратное умножение.",
              activity: "Правило деления на 10."
            },
            {
              stage: "2. Последовательное деление на 100 и 1000",
              time: "15 мин",
              teacher: "На примерах Ажинияза (÷100 = ÷10 ÷10) и Сардора (÷1000 = ÷10 ÷10 ÷10) объясняет сокращение 2 и 3 нулей.",
              student: "Пошагово проверяет деление на 100 и 1000 с помощью числовых дисков.",
              visualAction: "На слайдах 2–4 показать последовательное деление на 10 и работу в группе с дисками.",
              activity: "Групповое деление с числовыми дисками."
            },
            {
              stage: "3. Упражнения и пропущенные числа",
              time: "15 мин",
              teacher: "Организует выполнение деления из задания 1 (a–i) и поиск пропущенных чисел в задании 2.",
              student: "Вычисляет частные и подбирает пропущенные делители 10, 100 или 1000.",
              visualAction: "На слайдах 5–6 выполнить задания и проверить ответы.",
              activity: "Практические вычисления."
            },
            {
              stage: "4. Проверка знаний и итог урока",
              time: "10 мин",
              teacher: "Проводит мини-тест из 3 вопросов и обобщает правило (÷10, ÷100, ÷1000).",
              student: "Отвечает на вопросы теста и записывает домашнее задание из рабочей тетради (стр. 25–26).",
              visualAction: "На 7-м слайде показать баллы теста и домашнее задание.",
              activity: "Экспресс-тест и итог."
            }
          ],
          guidingQuestions: [
            "Сколько нулей справа убирается при делении числа на 10, 100 или 1000?",
            "Почему деление на 100 равно двукратному последовательному делению на 10?",
            "Как проверить правильность деления с помощью умножения?"
          ],
          commonErrors: [
            ["Удаление всех нулей в числе при делении на 100 или 1000", "Показать, что убираются только 2 или 3 крайних правых нуля, а нули внутри числа сохраняются."],
            ["Путаница между частным и делителем", "Использовать проверку умножением: частное × 10/100/1000 = делимое."]
          ],
          homework: [
            "1. Рабочая тетрадь: выполнить задания на стр. 25–26.",
            "2. Проверить каждое найденное частное умножением на 10, 100 или 1000."
          ]
        }
      }
    },
    {
      id: "g5-b2-t3-qavssiz-ifodalar",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch2-order",
      chapterKey: "g5-ch2-ops",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b2_t3_qavssiz_ifodalar_7slayd.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "orderOps",
      visualTool: "2-bap • Interaktiv HTML",
      formula: "\\times,\\; \\div \\;\\rightarrow\\; +,\\; -",
      i18n: {
        kaa: {
          sectionTitle: "2-bap • 3-tema",
          title: "Qawsız ańlatpalarda ámellerdi orınlaw tártibi",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar qawsız ańlatpalarda birinshi basqısh ámelleri (+, −) hám ekinshi basqısh ámelleri (×, ÷) qatnasqanda shepten ońǵa qaray durıs orınlaw tártibin meńgeredi.",
          tips: "Dáslep personajlar tartısın talqılań, soń Gúlnaz (+, −) hám Sardar (×, ÷) qaǵıydaların salıstırıp, tórt ámel aralaskan mısallarda birinshi × hám ÷ orınlanatuǵının kórsetiń.",
          stages: [
            {
              stage: "1. Kirisiw: Qaysı ámel birinshi orınlanadı?",
              time: "5 min",
              teacher: "1-slaydtaǵı personajlardıń eki túrli juwabın kórsetip, nege hár qıylı nátiyje shıqqanın soraydı.",
              student: "Ańlatpada kóbeytiw/bóliw hám qosıw/ayırıwdıń qaysısı birinshi orınlanatuǵının talqılaydı.",
              visualAction: "1-slaydta personajlar pikirin salıstırıw hám tiykarǵı qaǵıydanı ashıw.",
              activity: "Ámeller tártibi mashqalası."
            },
            {
              stage: "2. Shepten ońǵa qaǵıydası (+, − hám ×, ÷)",
              time: "15 min",
              teacher: "Gúlnaz (+, −) hám Sardar (×, ÷) mısallarında birdey dárejeli ámellerdi shepten ońǵa orınlawdı, soń aralaskan ańlatpalarda × hám ÷ artıqmashılıǵın túsindiredi.",
              student: "2–4-slaydlarda qádem-baqádem knopka arqalı ámellerdiń orınlanıw izbe-izligin tekseredi.",
              visualAction: "2–4-slaydlarda shepten ońǵa hám tórt ámel tártibiniń animaciyası.",
              activity: "Qádemlik vizual túsindiriw."
            },
            {
              stage: "3. Sabaqlıqtaǵı ańlatpalar hám juplıq shınıǵıw",
              time: "15 min",
              teacher: "5-slaydtaǵı sabaqlıq mısalların hám 6-slaydtaǵı teńlikke tuwrı ámel belgisin tańlaw shınıǵıwın shólkemlestiredi.",
              student: "Ańlatpalardıń mánisin esaplaydı hám jupta jetispegen +, −, ×, ÷ belgilerin tańlaydı.",
              visualAction: "5–6-slaydlarda juwaplardı ashıw hám jańa teńliklerdi tekseriw.",
              activity: "Ámeliy esaplaw hám juplıq shınıǵıw."
            },
            {
              stage: "4. Bilimdi tekseriw hám juwmaq",
              time: "10 min",
              teacher: "7-slaydtaǵı 3 sorawlıq testti (80 ÷ 10 − 3 × 2, 24 − 6 × 2, 30 − 14 + 4) ótkerip, qaǵıydanı juwmaqlaydı.",
              student: "Test sorawlarına juwap berip, shepten ońǵa hám kóbeytiw/bóliw ústinligin bekkemleydi.",
              visualAction: "7-slaydta balldı tekseriw hám qátelerdi talqılaw.",
              activity: "Tez test hám juwmaq."
            }
          ],
          guidingQuestions: [
            "Tek qosıw hám ayırıw yamasa tek kóbeytiw hám bóliw qatnasqan qawsız ańlatpa qalay esaplanadı?",
            "Qawsız ańlatpada qosıw/ayırıw menen birge kóbeytiw/bóliw kelse, birinshi qaysı ámeller orınlanadı?",
            "Ne ushın 30 − 14 + 4 ańlatpasında dáslep 14 + 4 emes, 30 − 14 orınlanadı?"
          ],
          commonErrors: [
            ["Qosıw/ayırıwdı kóbeytiw/bóliwden aldın orınlaw (mısalı 24 − 6 × 2 de 24 − 6)", "4-slaydta ekinshi basqısh ámelleriniń (×, ÷) ústinligin reńli qádemler menen kórsetiw."],
            ["30 − 14 + 4 sıyaqlı ańlatpada ońnan shepke qaray 14 + 4 ti birinshi qosıw", "2-slaydta Gúlnaz qaǵıydası boyınsha shepten ońǵa qádemlewin baqlaw."]
          ],
          homework: [
            "1. Sabaqlıqtaǵı qawsız ańlatpalardan 6 mısaldı tártip sanların qoyıp sheshiw.",
            "2. Hár bir mısalda birinshi hám ekinshi orınlanatuǵın ámellerdi astın sızıp kórsetiw."
          ]
        },
        uz: {
          sectionTitle: "2-bob • 3-mavzu",
          title: "Qavssiz ifodalarda amallarni bajarish tartibi",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar qavssiz ifodalarda qo‘shish/ayirish va ko‘paytirish/bo‘lish amallari qatnashganda chapdan o‘ngga to‘g‘ri bajarish tartibini o‘zlashtiradilar.",
          tips: "Avval qahramonlar bahsini muhokama qiling, so‘ng Gulnoz (+, −) va Sardor (×, ÷) qoidalarini solishtirib, aralash ifodalarda avval × va ÷ bajarilishini ko‘rsating.",
          stages: [
            {
              stage: "1. Kirish: Qaysi amal birinchi bajariladi?",
              time: "5 daq",
              teacher: "1-slayddagi qahramonlarning ikki xil javobini ko‘rsatib, nega natijalar turlicha chiqqanini so‘raydi.",
              student: "Ifodada ko‘paytirish/bo‘lish va qo‘shish/ayirishdan qaysi biri birinchi bajarilishini muhokama qiladi.",
              visualAction: "1-slaydda qahramonlar fikrini solishtirish va asosiy qoidani ochish.",
              activity: "Amallar tartibi muammosi."
            },
            {
              stage: "2. Chapdan o‘ngga qoidasi (+, − va ×, ÷)",
              time: "15 daq",
              teacher: "Gulnoz (+, −) va Sardor (×, ÷) misollarida teng darajali amallarni chapdan o‘ngga bajarishni, aralash ifodada esa avval × va ÷ bajarilishini tushuntiradi.",
              student: "2–4-slaydlarda bosqichma-bosqich tugma orqali amallar ketma-ketligini tekshiradi.",
              visualAction: "2–4-slaydlarda chapdan o‘ngga va to‘rt amal tartibi animatsiyasi.",
              activity: "Bosqichma-bosqich vizual tushuntirish."
            },
            {
              stage: "3. Darslikdagi ifodalar va juftlik mashqi",
              time: "15 daq",
              teacher: "5-slayddagi darslik misollarini va 6-slayddagi tenglikka mos amal belgisini tanlash mashqini tashkil etadi.",
              student: "Ifodalar qiymatini hisoblaydi va juftlikda yetishmayotgan +, −, ×, ÷ belgilarini tanlaydi.",
              visualAction: "5–6-slaydlarda javoblarni ochish va yangi tengliklarni tekshirish.",
              activity: "Amaliy hisoblash va juftlik mashqi."
            },
            {
              stage: "4. Bilimni tekshirish va yakun",
              time: "10 daq",
              teacher: "7-slayddagi 3 savolli testni (80 ÷ 10 − 3 × 2, 24 − 6 × 2, 30 − 14 + 4) o‘tkazib, qoidani yakunlaydi.",
              student: "Test savollariga javob berib, chapdan o‘ngga va ko‘paytirish/bo‘lish ustunligini mustahkamlaydi.",
              visualAction: "7-slaydda ballni tekshirish va xatolarni tahlil qilish.",
              activity: "Tezkor test va yakun."
            }
          ],
          guidingQuestions: [
            "Faqat qo‘shish va ayirish yoki faqat ko‘paytirish va bo‘lish qatnashgan qavssiz ifoda qanday hisoblanadi?",
            "Qavssiz ifodada qo‘shish/ayirish bilan birga ko‘paytirish/bo‘lish kelsa, birinchi qaysi amallar bajariladi?",
            "Nima uchun 30 − 14 + 4 ifodasida avval 14 + 4 emas, balki 30 − 14 bajariladi?"
          ],
          commonErrors: [
            ["Qo‘shish/ayirishni ko‘paytirish/bo‘lishdan oldin bajarish (masalan, 24 − 6 × 2 da 24 − 6)", "4-slaydda ko‘paytirish va bo‘lish ustunligini rangli qadamlar bilan ko‘rsatish."],
            ["30 − 14 + 4 kabi ifodada o‘ngdan chapga 14 + 4 ni birinchi qo‘shib qo‘yish", "2-slaydda Gulnoz qoidasi bo‘yicha chapdan o‘ngga qadamini kuzatish."]
          ],
          homework: [
            "1. Darslikdagi qavssiz ifodalardan 6 ta misolni amal tartibini raqamlab yechish.",
            "2. Har bir misolda birinchi va ikkinchi bajariladigan amallarni tagiga chizib ko‘rsatish."
          ]
        },
        ru: {
          sectionTitle: "Глава 2 • Тема 3",
          title: "Порядок действий в выражениях без скобок",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают порядок выполнения действий слева направо в выражениях без скобок при сочетании сложения/вычитания и умножения/деления.",
          tips: "Сначала обсудите спор героев, затем сравните правила Гульноз (+, −) и Сардора (×, ÷), показав приоритет умножения и деления в смешанных выражениях.",
          stages: [
            {
              stage: "1. Введение: Какое действие выполняется первым?",
              time: "5 мин",
              teacher: "Показывает на 1-м слайде разные ответы героев и спрашивает, почему получились разные результаты.",
              student: "Обсуждает, что выполняется раньше: умножение/деление или сложение/вычитание.",
              visualAction: "На 1-м слайде сравнить рассуждения героев и открыть правило.",
              activity: "Проблема порядка действий."
            },
            {
              stage: "2. Правило слева направо (+, − и ×, ÷)",
              time: "15 мин",
              teacher: "На примерах Гульноз (+, −) и Сардора (×, ÷) объясняет выполнение равнозначных действий слева направо и приоритет × и ÷.",
              student: "На слайдах 2–4 пошагово проверяет последовательность вычислений.",
              visualAction: "На слайдах 2–4 анимация порядка действий слева направо.",
              activity: "Пошаговое визуальное объяснение."
            },
            {
              stage: "3. Упражнения из учебника и работа в парах",
              time: "15 мин",
              teacher: "Организует решение примеров на 5-м слайде и подбор пропущенного знака действия на 6-м слайде.",
              student: "Вычисляет значения выражений и в парах подбирает знаки +, −, ×, ÷.",
              visualAction: "На слайдах 5–6 открыть ответы и проверить новые равенства.",
              activity: "Практические вычисления и работа в парах."
            },
            {
              stage: "4. Проверка знаний и итог урока",
              time: "10 мин",
              teacher: "Проводит мини-тест из 3 вопросов (80 ÷ 10 − 3 × 2, 24 − 6 × 2, 30 − 14 + 4) и подводит итог.",
              student: "Отвечает на вопросы теста, закрепляя правило порядка действий.",
              visualAction: "На 7-м слайде проверить баллы и разобрать ошибки.",
              activity: "Экспресс-тест и итог."
            }
          ],
          guidingQuestions: [
            "Как вычисляются выражения без скобок, содержащие только сложение и вычитание или только умножение и деление?",
            "Какие действия выполняются первыми, если в выражении без скобок есть и сложение/вычитание, и умножение/деление?",
            "Почему в выражении 30 − 14 + 4 сначала выполняют 30 − 14, а не 14 + 4?"
          ],
          commonErrors: [
            ["Выполнение сложения/вычитания раньше умножения/деления (например, 24 − 6 в 24 − 6 × 2)", "На 4-м слайде показать цветными шагами приоритет × и ÷."],
            ["Нарушение порядка слева направо в 30 − 14 + 4 (попытка сначала сложить 14 + 4)", "На 2-м слайде проследить пошаговое движение слева направо."]
          ],
          homework: [
            "1. Решить 6 выражений без скобок из учебника, пронумеровав порядок действий.",
            "2. В каждом примере подчеркнуть действия, выполняемые в первую очередь."
          ]
        }
      }
    },
    {
      id: "g5-b2-t4-qavsli-ifodalar",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch2-brackets",
      chapterKey: "g5-ch2-ops",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b2_qavsli_ifodalar_7slayd.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "orderOps",
      visualTool: "2-bap • Interaktiv HTML",
      formula: "(\\dots)\\; \\rightarrow\\; \\times,\\div \\;\\rightarrow\\; +,-",
      i18n: {
        kaa: {
          sectionTitle: "2-bap • 4-tema",
          title: "Qawsli ańlatpalarda ámellerdi orınlaw tártibi",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar qawsli ańlatpalarda dáslep qaws ishindegi ámellerdi, soń shepten ońǵa × hám ÷, aqırında + hám − ámellerin orınlaw tártibin meńgeredi.",
          tips: "Dáslep (4 + 3) × 5 miyweler mısalında qawstıń mánisin kórsetip, keyin 8 × (6 − 2) jumırtqa qutıları hám (700 − 150) ÷ 5 ÷ (5 × 2) qátesin tabıw shınıǵıwın talqılań.",
          stages: [
            {
              stage: "1. Kirisiw: Qaws ne ushın kerek?",
              time: "5 min",
              teacher: "Gúlnazdıń 5 tárelkege 4 alma hám 3 almurt qoyıw mısalında (4 + 3) × 5 penen 4 + 3 × 5 ayırmashılıǵın kórsetedi.",
              student: "Dáslep bir tárelkedegi miywelerdi qosıp (4 + 3 = 7), keyin 5 ke kóbeytiw kerekligin túsinedi.",
              visualAction: "1-slaydta tárelkeler hám miyweler modelin baqlaw.",
              activity: "Qawslar mánisin ashıw."
            },
            {
              stage: "2. Qaws ishindegi ayırıw hám ulıwma tártip",
              time: "15 min",
              teacher: "Ájiniyazdıń 8 × (6 − 2) mısalında qaws ishindegi ayırıwdı birinshi orınlawdı hám 3 basqıshlı tártipti túsindiredi.",
              student: "1) Qaws ishinde → 2) × hám ÷ → 3) + hám − tártibinde qádemlerdi tekseredi.",
              visualAction: "2–3-slaydlarda qutılar hám 3 basqıshlı sxemanı kórsetiw.",
              activity: "Ámel tártibin modellestiriw."
            },
            {
              stage: "3. Ańlatpalar esaplaw, juplıq shınıǵıw hám qáte analizi",
              time: "15 min",
              teacher: "4-slaydtaǵı ańlatpalardı, 5-slaydtaǵı juplıqta birinshi ámeldi tańlawdı hám 6-slaydtaǵı (700 − 150) ÷ 5 ÷ (5 × 2) qátesin shólkemlestiredi.",
              student: "Qaws ishindegi ámellerdi anıqlap, sheshimin qádemlep tekseredi.",
              visualAction: "4–6-slaydlarda juwaplardı ashıw hám Sardardıń túsindirmesin talqılaw.",
              activity: "Ámeliy shınıǵıw hám qáteni tabıw."
            },
            {
              stage: "4. Ózińizdi tekseriń hám juwmaq",
              time: "10 min",
              teacher: "7-slaydtaǵı 3 sorawlıq testti (56 ÷ (4 × 2), 70 − (12 + 43) hám t.b.) ótkerip, sabaqtı juwmaqlaydı.",
              student: "Test sorawların sheship, qawsli ańlatpalar tártibin bekkemleydi.",
              visualAction: "7-slaydta ball nátiyjesin tekseriw.",
              activity: "Tez test hám juwmaq."
            }
          ],
          guidingQuestions: [
            "(4 + 3) × 5 ańlatpasında qawstı alıp taslasaq mánisi qalay ózgeredi?",
            "Qawsli ańlatpada úsh basqıshlı tártip qaysı izbe-izlikte orınlanadı?",
            "Eger ańlatpada eki qaws bolsa, olardıń qaysı biri qashan esaplanadı?"
          ],
          commonErrors: [
            ["Qawstı esapqa almay shepten ońǵa esaplaw (mısalı 56 ÷ (4 × 2) = 14 × 2 = 28)", "5–7-slaydlarda dáslep qaws ishindegi 4 × 2 = 8 di orınlawdı reńli belgi menen kórsetiw."],
            ["Eki qaws bolǵanda ekinshi qawstı umıtıp ketiw", "6-slaydta (700 − 150) ÷ 5 ÷ (5 × 2) mısalında eki qawstı da birinshi basqıshta sheshiw."]
          ],
          homework: [
            "1. Sabaqlıqtaǵı qawsli ańlatpalardan 6 mısaldı tártip boyınsha sheshiw.",
            "2. Qaws qoyılıwı nátiyjeni ózgertetuǵın 2 juplıq mısal dúziw."
          ]
        },
        uz: {
          sectionTitle: "2-bob • 4-mavzu",
          title: "Qavsli ifodalarda amallarni bajarish tartibi",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar qavsli ifodalarda avval qavs ichidagi amallarni, so‘ng chapdan o‘ngga × va ÷, oxirida + va − amallarini bajarish tartibini o‘zlashtiradilar.",
          tips: "Avval (4 + 3) × 5 mevalar misolida qavsning ma'nosini ko‘rsatib, so‘ng 8 × (6 − 2) tuxum qutilari va (700 − 150) ÷ 5 ÷ (5 × 2) xatosini topish mashqini tahlil qiling.",
          stages: [
            {
              stage: "1. Kirish: Qavs nima uchun kerak?",
              time: "5 daq",
              teacher: "Gulnozning 5 ta likopchaga 4 ta olma va 3 ta nok qo‘yish misolida (4 + 3) × 5 bilan 4 + 3 × 5 farqini ko‘rsatadi.",
              student: "Avval bitta likopchadagi mevalarni qo‘shib (4 + 3 = 7), so‘ng 5 ga ko‘paytirish kerakligini tushunadi.",
              visualAction: "1-slaydda likopchalar va mevalar modelini kuzatish.",
              activity: "Qavslar ma'nosini ochish."
            },
            {
              stage: "2. Qavs ichidagi ayirish va umumiy tartib",
              time: "15 daq",
              teacher: "Ajiniyazning 8 × (6 − 2) misolida qavs ichidagi ayirishni birinchi bajarishni va 3 bosqichli tartibni tushuntiradi.",
              student: "1) Qavs ichida → 2) × va ÷ → 3) + va − tartibida qadamlarni tekshiradi.",
              visualAction: "2–3-slaydlarda qutilar va 3 bosqichli sxemani ko‘rsatish.",
              activity: "Amal tartibini modellashtirish."
            },
            {
              stage: "3. Ifodalarni hisoblash, juftlik mashqi va xato tahlili",
              time: "15 daq",
              teacher: "4-slayddagi ifodalarni, 5-slayddagi juftlikda birinchi amalni tanlashni va 6-slayddagi (700 − 150) ÷ 5 ÷ (5 × 2) xatosini tashkil etadi.",
              student: "Qavs ichidagi amallarni aniqlab, yechimni bosqichma-bosqich tekshiradi.",
              visualAction: "4–6-slaydlarda javoblarni ochish va Sardorning izohini tahlil qilish.",
              activity: "Amaliy mashq va xatoni topish."
            },
            {
              stage: "4. O‘zingizni tekshiring va yakun",
              time: "10 daq",
              teacher: "7-slayddagi 3 savolli testni (56 ÷ (4 × 2), 70 − (12 + 43) va b.) o‘tkazib, darsni yakunlaydi.",
              student: "Test savollarini yechib, qavsli ifodalar tartibini mustahkamlaydi.",
              visualAction: "7-slaydda ball natijasini tekshirish.",
              activity: "Tezkor test va yakun."
            }
          ],
          guidingQuestions: [
            "(4 + 3) × 5 ifodasida qavsni olib tashlasak qiymat qanday o‘zgaradi?",
            "Qavsli ifodada uch bosqichli tartib qaysi ketma-ketlikda bajariladi?",
            "Agar ifodada ikkita qavs bo‘lsa, ularning qaysi biri qachon hisoblanadi?"
          ],
          commonErrors: [
            ["Qavsni e'tiborga olmay chapdan o‘ngga hisoblash (masalan, 56 ÷ (4 × 2) = 14 × 2 = 28)", "5–7-slaydlarda avval qavs ichidagi 4 × 2 = 8 ni bajarishni rangli belgi bilan ko‘rsatish."],
            ["Ikkita qavs bo‘lganda ikkinchi qavsni unutib qo‘yish", "6-slaydda (700 − 150) ÷ 5 ÷ (5 × 2) misolida ikkala qavsni ham birinchi bosqichda bajarish."]
          ],
          homework: [
            "1. Darslikdagi qavsli ifodalardan 6 ta misolni tartib bo‘yicha yechish.",
            "2. Qavs qo‘yilishi natijani o‘zgartiradigan 2 juft misol tuzish."
          ]
        },
        ru: {
          sectionTitle: "Глава 2 • Тема 4",
          title: "Порядок действий в выражениях со скобками",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают порядок действий в выражениях со скобками: сначала действия в скобках, затем слева направо × и ÷, далее слева направо + и −.",
          tips: "Сначала покажите роль скобок на примере фруктов (4 + 3) × 5, затем разберите 8 × (6 − 2) и поиск ошибки в (700 − 150) ÷ 5 ÷ (5 × 2).",
          stages: [
            {
              stage: "1. Введение: Зачем нужны скобки?",
              time: "5 мин",
              teacher: "На примере блюд с фруктами показывает разницу между (4 + 3) × 5 и 4 + 3 × 5.",
              student: "Понимает, почему сначала нужно сложить 4 + 3 = 7, а затем умножить на 5.",
              visualAction: "На 1-м слайде наблюдать наглядную модель с фруктами.",
              activity: "Раскрытие смысла скобок."
            },
            {
              stage: "2. Вычитание в скобках и общее правило",
              time: "15 мин",
              teacher: "На примере 8 × (6 − 2) и 3-шаговой схемы объясняет приоритет скобок перед умножением/делением.",
              student: "Проверяет порядок: 1) в скобках → 2) × и ÷ → 3) + и −.",
              visualAction: "На слайдах 2–3 показать модель коробок и схему порядка.",
              activity: "Моделирование порядка действий."
            },
            {
              stage: "3. Вычисления, работа в парах и анализ ошибки",
              time: "15 мин",
              teacher: "Организует вычисление выражений на 4-м слайде, выбор первого действия в парах (5-й слайд) и разбор ошибки на 6-м слайде.",
              student: "Определяет действия в скобках и проверяет решение по шагам.",
              visualAction: "На слайдах 4–6 открыть решения и обсудить правило Сардора.",
              activity: "Практика и поиск ошибки."
            },
            {
              stage: "4. Проверка знаний и итог урока",
              time: "10 мин",
              teacher: "Проводит мини-тест из 3 вопросов (56 ÷ (4 × 2), 70 − (12 + 43) и др.) и подводит итог.",
              student: "Решает тест, закрепляя порядок действий со скобками.",
              visualAction: "На 7-м слайде проверить баллы теста.",
              activity: "Экспресс-тест и итог."
            }
          ],
          guidingQuestions: [
            "Как изменится значение (4 + 3) × 5, если убрать скобки?",
            "В какой последовательности выполняются три этапа вычислений в выражениях со скобками?",
            "Что делать, если в выражении две пары скобок?"
          ],
          commonErrors: [
            ["Игнорирование скобок при счёте слева направо (56 ÷ (4 × 2) как 14 × 2 = 28)", "Показать на слайдах 5–7, что 4 × 2 в скобках выполняется первым."],
            ["Забывание второй пары скобок в выражении (700 − 150) ÷ 5 ÷ (5 × 2)", "На 6-м слайде выполнить обе пары скобок до деления."]
          ],
          homework: [
            "1. Решить 6 выражений со скобками из учебника, расставляя порядок действий.",
            "2. Составить 2 пары выражений, где скобки меняют итоговый ответ."
          ]
        }
      }
    },
    {
      id: "g5-b2-t5-tekstli-maseleler",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch2-word-problems",
      chapterKey: "g5-ch2-ops",
      lessonUrl: "./modules/kaa-sabaq/lessons/g5_b2_tekstli_maseleler_7slayd.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "orderOps",
      visualTool: "2-bap • Interaktiv HTML",
      formula: "\\text{Másele} \\;\\rightarrow\\; \\text{Ańlatpa} \\;\\rightarrow\\; \\text{Tekseriw}",
      i18n: {
        kaa: {
          sectionTitle: "2-bap • 5-tema",
          title: "Tekstli máseleler",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar kóp basqıshlı tekstli máselelerdiń shártin qısqa jazba yamasa sxema arqalı ańlatpaǵa aylandırıwdı, chamalaw hám sheshimdi tekseriwdi meńgeredi.",
          tips: "1–4-slaydlarda dápterler, televizor, túymeler hám jas parqı máselelerin basqıshpa-basqısh tallap, juplıqta máselege sáykes ańlatpa tańlawdı shólkemlestiriń.",
          stages: [
            {
              stage: "1. Kirisiw: Chamalaw hám birinshi másele",
              time: "5 min",
              teacher: "Yusuf aga máselesin (18 quti × 40 dápter × 3300 sóm) Ájiniyazdıń chamalawı menen birge baslaydı.",
              student: "Dáslep shama menen nátiyjeni boljap (2 400 000 sóm), keyin anıq esaplawdı (2 376 000 sóm) salıstıradı.",
              visualAction: "1-slaydta «Keyingi qádem» túymesi arqalı basqıshlardı ashıw.",
              activity: "Chamalaw hám kóbeytiw máselesi."
            },
            {
              stage: "2. Kóp basqıshlı turmıslıq máseleler",
              time: "15 min",
              teacher: "Televizor bahası (480 000 + 73 000 × 12), túymelerdi qopshalarǵa salıw ((28 × 200 − 600) ÷ 40) hám jas parqı (45 − 9 = 36) máselelerin túsindiredi.",
              student: "2–4-slaydlarda hár bir máseleniń sheshiw qádemlerin hám ańlatpasın dúzedi.",
              visualAction: "2–4-slaydlarda qádemlik sheshimlerdi vizuallastırıw.",
              activity: "Qádemlik másele sheshiw."
            },
            {
              stage: "3. Sabaqlıq máseleleri hám juplıq shınıǵıw",
              time: "15 min",
              teacher: "5-slaydtaǵı sabaqlıq máselelerin hám 6-slaydtaǵı máselege sáykes ańlatpa tańlaw shınıǵıwın ótkeredi.",
              student: "Másele shárti boyınsha tuwrı ańlatpanı tańlap, juwapların tekseredi.",
              visualAction: "5–6-slaydlarda juwaplardı ashıw hám jańa máselelerdi sınaw.",
              activity: "Ámeliy máseleler hám juplıq jumısı."
            },
            {
              stage: "4. Ózińizdi tekseriń hám juwmaq",
              time: "10 min",
              teacher: "7-slaydtaǵı 3 sorawlıq testti (sonıń ishinde (200 × 28 − 600) ÷ 40 = 125) ótkerip, juwmaq shıǵaradı.",
              student: "Test sorawların orınlap, tekstli máseleni ańlatpaǵa aylandırıw kónlikpesin bekkemleydi.",
              visualAction: "7-slaydta balldı tekseriw.",
              activity: "Tez test hám juwmaq."
            }
          ],
          guidingQuestions: [
            "Tekstli máseleni esaplawdan aldın ne ushın chamalaw (boljaw) paydalı?",
            "«Madina apanıń túymeleri» máselesinde ne ushın dáslep kóbeytip, soń ayırıp hám bólip esapladıq?",
            "Áke menen ulınıń jas parqı máselesinde qaysı shama jıllar ótse de ózgermeydi?"
          ],
          commonErrors: [
            ["Qalǵan zatlar máselesinde dáslep bóliwdi orınlap, satılǵan sandı ayırıwdı umıtıw", "3-slaydta (28 × 200 − 600) ÷ 40 ańlatpasında qaws ishindegi ayırıwdı bóliwden aldın kórsetiw."],
            ["Jas parqı máselesinde «4 márte úlken» degende ákesiniń házirgi jasın 4 ke bóliw", "4-slaydta Sardar qaǵıydası arqalı jas parqı 45 − 9 = 36 jıl turaqlı ekenin kórsetiw."]
          ],
          homework: [
            "1. Sabaqlıqtaǵı 2-bap tekstli máselelerinen 3 máseleni tolıq ańlatpa dúzip sheshiw.",
            "2. Hár máseleniń juwabın chamalaw arqalı tekserip jazıw."
          ]
        },
        uz: {
          sectionTitle: "2-bob • 5-mavzu",
          title: "Matnli masalalar",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar ko‘p bosqichli matnli masalalarning shartini ifoda ko‘rinishida yozishni, chamalash va olingan natijani tekshirishni o‘zlashtiradilar.",
          tips: "1–4-slaydlarda daftarlar, televizor, tugmalar va yosh farqi masalalarini bosqichma-bosqich tahlil qilib, juftlikda masalaga mos ifoda tanlashni tashkil eting.",
          stages: [
            {
              stage: "1. Kirish: Chamalash va birinchi masala",
              time: "5 daq",
              teacher: "Yusuf aka masalasini (18 quti × 40 daftar × 3300 so‘m) Ajiniyazning chamalashi bilan boshlaydi.",
              student: "Avval taxminiy qiymatni (2 400 000 so‘m) chamalab, so‘ng aniq natija (2 376 000 so‘m) bilan solishtiradi.",
              visualAction: "1-slaydda «Keyingi qadam» tugmasi orqali bosqichlarni ochish.",
              activity: "Chamalash va ko‘paytirish masalasi."
            },
            {
              stage: "2. Ko‘p bosqichli hayotiy masalalar",
              time: "15 daq",
              teacher: "Televizor narxi (480 000 + 73 000 × 12), tugmalar ((28 × 200 − 600) ÷ 40) va yosh farqi (45 − 9 = 36) masalalarini tushuntiradi.",
              student: "2–4-slaydlarda har bir masalaning yechim qadamlarini va ifodasini tuzadi.",
              visualAction: "2–4-slaydlarda bosqichma-bosqich yechimlarni vizuallashtirish.",
              activity: "Bosqichli masala yechish."
            },
            {
              stage: "3. Darslik masalalari va juftlik mashqi",
              time: "15 daq",
              teacher: "5-slayddagi darslik masalalarini va 6-slayddagi masalaga mos ifoda tanlash mashqini o‘tkazadi.",
              student: "Masala sharti bo‘yicha to‘g‘ri ifodani tanlab, javoblarni tekshiradi.",
              visualAction: "5–6-slaydlarda javoblarni ochish va yangi masalalarni sinash.",
              activity: "Amaliy masalalar va juftlik ishi."
            },
            {
              stage: "4. O‘zingizni tekshiring va yakun",
              time: "10 daq",
              teacher: "7-slayddagi 3 savolli testni (jumladan (200 × 28 − 600) ÷ 40 = 125) o‘tkazib, yakun chiqaradi.",
              student: "Test savollarini bajarib, matnli masalani ifodaga aylantirish ko‘nikmasini mustahkamlaydi.",
              visualAction: "7-slaydda ballni tekshirish.",
              activity: "Tezkor test va yakun."
            }
          ],
          guidingQuestions: [
            "Matnli masalani hisoblashdan oldin nima uchun chamalash foydali?",
            "«Madina opaning tugmalari» masalasida nega avval ko‘paytirib, so‘ng ayirib va bo‘lib hisobladik?",
            "Ota va o‘g‘ilning yosh farqi masalasida qaysi kattalik yillar o‘tsa ham o‘zgarmaydi?"
          ],
          commonErrors: [
            ["Qolgan buyumlar masalasida sotilgan qismni ayirmasdan bo‘lib yuborish", "3-slaydda (28 × 200 − 600) ÷ 40 ifodasida qavs ichidagi ayirishni bo‘lishdan oldin ko‘rsatish."],
            ["Yosh masalasida «4 marta katta» deganda otaning hozirgi yoshini 4 ga bo‘lish", "4-slaydda Sardor qoidasi orqali yosh farqi 45 − 9 = 36 yil o‘zgarmasligini ko‘rsatish."]
          ],
          homework: [
            "1. Darslikdagi 2-bob matnli masalalaridan 3 tasini to‘liq ifoda tuzib yechish.",
            "2. Har bir masala javobini chamalash orqali tekshirib yozish."
          ]
        },
        ru: {
          sectionTitle: "Глава 2 • Тема 5",
          title: "Текстовые задачи",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся учатся переводить условие многошаговой текстовой задачи в числовое выражение, выполнять прикидку и проверять ответ.",
          tips: "На слайдах 1–4 пошагово разберите задачи о тетрадях, телевизоре, пуговицах и разнице в возрасте, затем проведите подбор выражений в парах.",
          stages: [
            {
              stage: "1. Введение: Прикидка и первая задача",
              time: "5 мин",
              teacher: "Начинает задачу Юсуфа ака (18 коробок × 40 тетрадей × 3300 сумов) с прикидки Ажинияза.",
              student: "Сравнивает прикидку (2 400 000 сумов) с точным результатом (2 376 000 сумов).",
              visualAction: "На 1-м слайде поэтапно открывать шаги кнопкой «Следующий шаг».",
              activity: "Прикидка и задача на умножение."
            },
            {
              stage: "2. Многошаговые жизненные задачи",
              time: "15 мин",
              teacher: "Разбирает стоимость телевизора (480 000 + 73 000 × 12), пуговицы ((28 × 200 − 600) ÷ 40) и возраст (45 − 9 = 36).",
              student: "На слайдах 2–4 составляет шаги решения и числовые выражения.",
              visualAction: "На слайдах 2–4 визуализировать пошаговые решения.",
              activity: "Пошаговое решение задач."
            },
            {
              stage: "3. Задачи из учебника и работа в парах",
              time: "15 мин",
              teacher: "Проводит решение задач на 5-м слайде и подбор подходящего выражения к задаче на 6-м слайде.",
              student: "Выбирает верное выражение по условию задачи и проверяет ответ.",
              visualAction: "На слайдах 5–6 открывать ответы и проверять новые задачи.",
              activity: "Практика и работа в парах."
            },
            {
              stage: "4. Проверка знаний и итог урока",
              time: "10 мин",
              teacher: "Проводит мини-тест из 3 вопросов (включая (200 × 28 − 600) ÷ 40 = 125) и подводит итог.",
              student: "Выполняет тест, закрепляя навык составления выражений по тексту задачи.",
              visualAction: "На 7-м слайде проверить баллы.",
              activity: "Экспресс-тест и итог."
            }
          ],
          guidingQuestions: [
            "Почему перед точным вычислением полезно сделать прикидку результата?",
            "Почему в задаче про пуговицы сначала умножили, затем вычли 600 и только потом разделили на 40?",
            "Какая величина остаётся неизменной в задаче на разницу в возрасте?"
          ],
          commonErrors: [
            ["Попытка разделить до вычитания проданной части в задачах на остаток", "На 3-м слайде выделить скобками (28 × 200 − 600) перед делением на 40."],
            ["Деление текущего возраста отца на 4 вместо работы с постоянной разностью", "На 4-м слайде показать правило Сардора: разница 45 − 9 = 36 лет не меняется."]
          ],
          homework: [
            "1. Решить 3 текстовые задачи из главы 2 учебника с записью числового выражения.",
            "2. Выполнить прикидку для проверки каждого полученного ответа."
          ]
        }
      }
    },
    {
      id: "g5-b3-k1",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k1",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k1_boliwdi_bolshek_turinde_anlatiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "a \\div b = \\frac{a}{b}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 1-tema",
          title: "1. Sanlardı bóliwdi bólshek túrinde ańlatıw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar eki natural sandı bóliwdi bólshek túrinde ($a \\div b = \\frac{a}{b}$) jazıwdı, bóliniwshini alım, bólishewshini bólim retinde túsiniwdi meńgeredi.",
          tips: "1 pitcanı 3 balaǵa hám 2 pitcanı 3 balaǵa teń bóliw Bar Model sızbasınan baslap, quymoq hám arqan máselelerine ótiń.",
          stages: [
            { stage: "1. Kirisiw: 1 pitcanı 3 balaǵa bóliw", time: "5 min", teacher: "1 pitcanı 3 teń bólekke bóliwde 1 ÷ 3 = 1/3 ekenin Gúlnaz mısalında kórsetedi.", student: "Bóliniwshi alımda, bólishewshi bólimde jazılıwın túsinedi.", visualAction: "1-slaydta pitca hám Bar Modeldi baqlaw.", activity: "Bóliw hám bólshek baylanısı." },
            { stage: "2. 2 pitcanı hám tortlardı teń bóliw", time: "15 min", teacher: "2 ÷ 3 = 2/3, 2 ÷ 4 = 1/2 hám 5 ÷ 4 = 1 1/4 qádemlerin túsindiredi.", student: "2–3-slaydlarda bóleklerdi sanap, aralas sanǵa aylandırıwdı tekseredi.", visualAction: "2–3-slaydlarda qádemlik sızılmalardı ashıw.", activity: "Qádemlik vizual bóliw." },
            { stage: "3. Toparlıq hám juplıq shınıǵıwlar", time: "15 min", teacher: "Quymoqlar, 7 ÷ 4, 3 ÷ 12 hám 12 m / 3 m arqan máselesin talqılaydı.", student: "Bóliwdi bólshekke aylandırıp qısqartadı (3/12 = 1/4).", visualAction: "4–6-slaydlarda juwaplardı ashıp tekseriw.", activity: "Ámeliy shınıǵıwlar." },
            { stage: "4. Ózińizdi tekseriń hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı 3 sorawlıq testti ótkerip juwmaqlaydı.", student: "2 ÷ 3, 5 ÷ 4 hám 6 ÷ 10 sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "a ÷ b bóliwdi bólshek túrinde jazǵanda qaysı san alım, qaysı san bólim boladı?",
            "2 pitcanı 3 balaǵa bólsek, hár balaǵa qansha tiyedi?",
            "12 ÷ 3 penen 3 ÷ 12 nıń ayırmashılıǵı nede?"
          ],
          commonErrors: [
            ["Bóliniwshi menen bólishewshiniń ornın aljastırıw (3 ÷ 12 = 12/3)", "1–6-slaydlarda Bar Model arqalı «neshe zat / neshe bólek» baylanısın kórsetiw."],
            ["Shıqqan nadurıs bólshekti (5/4) aralas san túrine keltirmew", "3–5-slaydlarda 5 ÷ 4 = 1 1/4 túrleniwiniń sızılmasın kórsetiw."]
          ],
          homework: ["1. 4 ÷ 7, 9 ÷ 5, 8 ÷ 12 bóliwlerin bólshek túrinde jazıp qısqartıw.", "2. Úyde 3 almanı 4 adamǵa bóliw sızbasın sızıw."]
        },
        uz: {
          sectionTitle: "3-bob • 1-mavzu",
          title: "1. Sonlarni bo‘lishni kasr ko‘rinishida ifodalash",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar ikki natural sonni bo‘lishni kasr ko‘rinishida ($a \\div b = \\frac{a}{b}$) yozishni, bo‘linuvchi surat va bo‘luvchi maxraj ekanini o‘zlashtiradilar.",
          tips: "1 pitsani 3 bolaga va 2 pitsani 3 bolaga teng bo‘lish Bar Model chizmasidan boshlab, quymoq va arqon masalalariga o‘ting.",
          stages: [
            { stage: "1. Kirish: 1 pitsani 3 bolaga bo‘lish", time: "5 daq", teacher: "1 ÷ 3 = 1/3 ekanini Gulnoz misolida ko‘rsatadi.", student: "Bo‘linuvchi suratda, bo‘luvchi maxrajda yozilishini tushunadi.", visualAction: "1-slaydda pitsa va Bar Modelni kuzatish.", activity: "Bo‘lish va kasr bog‘liqligi." },
            { stage: "2. 2 pitsa va tortlarni teng bo‘lish", time: "15 daq", teacher: "2 ÷ 3 = 2/3, 2 ÷ 4 = 1/2 va 5 ÷ 4 = 1 1/4 qadamlarini tushuntiradi.", student: "2–3-slaydlarda aralash songa aylantirishni tekshiradi.", visualAction: "2–3-slaydlarda bosqichli chizmalarni ochish.", activity: "Bosqichli vizual bo‘lish." },
            { stage: "3. Guruh va juftlik mashqlari", time: "15 daq", teacher: "Quymoqlar, 7 ÷ 4, 3 ÷ 12 va arqon masalasini muhokama qiladi.", student: "Bo‘lishni kasrga aylantirib qisqartiradi (3/12 = 1/4).", visualAction: "4–6-slaydlarda javoblarni ochib tekshirish.", activity: "Amaliy mashqlar." },
            { stage: "4. O‘zingizni tekshiring va yakun", time: "10 daq", teacher: "7-slayddagi 3 savolli testni o‘tkazadi.", student: "2 ÷ 3, 5 ÷ 4 va 6 ÷ 10 savollariga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "a ÷ b bo‘lishni kasr ko‘rinishida yozganda qaysi son surat, qaysi son maxraj bo‘ladi?",
            "2 pitsani 3 bolaga bo‘lsak, har bolaga qancha tegadi?",
            "12 ÷ 3 bilan 3 ÷ 12 ning farqi nimada?"
          ],
          commonErrors: [
            ["Bo‘linuvchi va bo‘luvchi o‘rnini almashtirish (3 ÷ 12 = 12/3)", "1–6-slaydlarda Bar Model orqali «nechta narsa / nechta bo‘lak» bog‘lanishini ko‘rsatish."],
            ["Noto‘g‘ri kasrni (5/4) aralash songa aylantirmaslik", "3–5-slaydlarda 5 ÷ 4 = 1 1/4 chizmasini ko‘rsatish."]
          ],
          homework: ["1. 4 ÷ 7, 9 ÷ 5, 8 ÷ 12 bo‘lishlarini kasr ko‘rinishida yozib qisqartirish.", "2. 3 ta olmani 4 kishiga bo‘lish chizmasini chizish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 1",
          title: "1. Запись деления в виде дроби",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся учатся записывать деление двух натуральных чисел в виде дроби ($a \\div b = \\frac{a}{b}$), понимая роль числителя и знаменателя.",
          tips: "Начните с моделей деления 1 и 2 пицц на 3 детей, затем перейдите к блинам и задаче про верёвку.",
          stages: [
            { stage: "1. Введение: деление 1 пиццы на 3 детей", time: "5 мин", teacher: "Показывает 1 ÷ 3 = 1/3 на наглядной модели.", student: "Понимает, что делимое идёт в числитель, делитель — в знаменатель.", visualAction: "На 1-м слайде изучить пиццу и Bar Model.", activity: "Связь деления и дроби." },
            { stage: "2. Деление 2 пицц и тортов", time: "15 мин", teacher: "Разбирает 2 ÷ 3 = 2/3, 2 ÷ 4 = 1/2 и 5 ÷ 4 = 1 1/4.", student: "На слайдах 2–3 проверяет перевод в смешанное число.", visualAction: "На слайдах 2–3 открыть пошаговые схемы.", activity: "Пошаговое деление." },
            { stage: "3. Групповые и парные упражнения", time: "15 мин", teacher: "Разбирает блины, 7 ÷ 4, 3 ÷ 12 и задачу про верёвку.", student: "Записывает деление дробью и сокращает (3/12 = 1/4).", visualAction: "На слайдах 4–6 открыть ответы.", activity: "Практические задания." },
            { stage: "4. Проверка знаний и итог", time: "10 мин", teacher: "Проводит тест из 3 вопросов на 7-м слайде.", student: "Отвечает на вопросы по 2 ÷ 3, 5 ÷ 4 и 6 ÷ 10.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "При записи a ÷ b дробью что стоит в числителе и что в знаменателе?",
            "Сколько достанется каждому при делении 2 пицц на 3 детей?",
            "В чём разница между 12 ÷ 3 и 3 ÷ 12?"
          ],
          commonErrors: [
            ["Перестановка делимого и делителя (3 ÷ 12 как 12/3)", "Показать по Bar Model связь количества предметов и числа долей."],
            ["Неперевод неправильной дроби 5/4 в смешанное число", "Разобрать на 3-м слайде 5 ÷ 4 = 1 1/4."]
          ],
          homework: ["1. Записать 4 ÷ 7, 9 ÷ 5, 8 ÷ 12 в виде дроби и сократить.", "2. Нарисовать схему деления 3 яблок на 4 человек."]
        }
      }
    },
    {
      id: "g5-b3-k2",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k2",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k2_apiwayi_bolshekti_onliq_bolshekke_aylandiriw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} = a \\div b \\;\\rightarrow\\; 0.\\dots",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 2-tema",
          title: "2. Ápiwayı bólshekti onlıq bólshekke aylandırıw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar ápiwayı bólshekti bólimin 10, 100, 1000-ǵa keltiriw hám múyeshlik bóliw arqalı onlıq bólshekke aylandırıwdı úyrenedi.",
          tips: "3/5 = 6/10 = 0,6 mısalınan baslap, aralas sandı bóliw hám 1/11, 2/11, 3/11 nızamlılıǵın kórsetiń.",
          stages: [
            { stage: "1. Kirisiw: 3/5 bólshekti aylandırıw", time: "5 min", teacher: "3/5 ti teń kúshli 6/10 = 0,6 túrine keltiriwdi túsindiredi.", student: "Onlıq bólimge keltiriw usılın baqlaydı.", visualAction: "1-slaydta 3/5 modelin kórsetiw.", activity: "Onlıq bólshekke kirisiw." },
            { stage: "2. Bólimi 10, 100, 1000 hám múyeshlik bóliw", time: "15 min", teacher: "Bólimi 10, 100, 1000 bolǵan teń kúshli bólsheklerdi hám múyeshlik bóliwdi túsindiredi.", student: "2–3-slaydlarda aralas sandı onlıq bólshekke aylandıradı.", visualAction: "2–3-slaydlarda qádemlik bóliwdi ashıw.", activity: "Eki usıldı salıstırıw." },
            { stage: "3. Nızamlılıq hám ámeliy shınıǵıwlar", time: "15 min", teacher: "4–6-slaydlarda bólimler nızamlılıǵın hám 1/11, 2/11, 3/11 úlgisin talqılaydı.", student: "Bólsheklerdi onlıq bólshekke aylandırıp, nızamlılıqtı tabadı.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Toparlıq hám juplıq jumıs." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip, eki usıldıń qolaylıqların juwmaqlaydı.", student: "Sorawlarǵa juwap berip, úyge tapsırma aladı.", visualAction: "7-slaydta nátiyjeni tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Bólshektiń bólimin qashan 10, 100, 1000-ǵa keltiriw ańsat?",
            "Eger bólimi 10, 100-ge keltirilmese qaysı usıldı qollanamız?",
            "1/11, 2/11, 3/11 onlıq bólsheklerinde qanday nızamlılıq bar?"
          ],
          commonErrors: [
            ["3/5 ti 0,35 dep jazıw (alım menen bólimdi qatar jazıp qoyıw)", "2-slaydta teń kúshli bólshek 3/5 = 6/10 = 0,6 ekenin kórsetiw."],
            ["Aralas san pútin bólimin umıtıp qoyıw", "3-slaydta pútin bólimdi ózgertpey saqlap, tek bólshek bólimin bóliwdi kórsetiw."]
          ],
          homework: ["1. 1/4, 3/8, 7/20, 2 3/5 bólsheklerin onlıq bólshekke aylandırıw.", "2. 4/11 hám 5/11 mánisin nızamlılıq boyınsha boljaw."]
        },
        uz: {
          sectionTitle: "3-bob • 2-mavzu",
          title: "2. Oddiy kasrni o‘nli kasrga aylantirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar oddiy kasrni maxrajni 10, 100, 1000 ga keltirish hamda burchakli bo‘lish orqali o‘nli kasrga aylantirishni o‘rganadilar.",
          tips: "3/5 = 6/10 = 0,6 misolidan boshlab, aralash sonni bo‘lish va 1/11, 2/11, 3/11 qonuniyatini ko‘rsating.",
          stages: [
            { stage: "1. Kirish: 3/5 kasrni aylantirish", time: "5 daq", teacher: "3/5 ni teng kuchli 6/10 = 0,6 ga keltirishni tushuntiradi.", student: "Maxrajni 10 ga keltirish usulini kuzatadi.", visualAction: "1-slaydda 3/5 modelini ko‘rsatish.", activity: "O‘nli kasrga kirish." },
            { stage: "2. Maxraji 10, 100, 1000 va burchakli bo‘lish", time: "15 daq", teacher: "Maxrajni kengaytirish va suratni maxrajga bo‘lishni tushuntiradi.", student: "2–3-slaydlarda aralash sonni o‘nli kasrga aylantiradi.", visualAction: "2–3-slaydlarda bosqichli bo‘lishni ochish.", activity: "Ikki usulni solishtirish." },
            { stage: "3. Qonuniyat va amaliy mashqlar", time: "15 daq", teacher: "4–6-slaydlarda maxrajlar qonuniyati va 1/11, 2/11, 3/11 namunasini tahlil qiladi.", student: "Kasrlarni o‘nli kasrga aylantirib, qonuniyatni topadi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Guruh va juftlik ishi." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazib, ikki usulni umumlashtiradi.", student: "Testga javob beradi.", visualAction: "7-slaydda natijani tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Kasr maxrajini qachon 10, 100, 1000 ga keltirish oson?",
            "Agar maxraj 10, 100 ga keltirilmasa qaysi usuldan foydalanamiz?",
            "1/11, 2/11, 3/11 o‘nli kasrlarida qanday qonuniyat bor?"
          ],
          commonErrors: [
            ["3/5 ni 0,35 deb yozib qo‘yish", "2-slaydda teng kuchli kasr 3/5 = 6/10 = 0,6 ekanini ko‘rsatish."],
            ["Aralash sonning butun qismini unutib qo‘yish", "3-slaydda butun qismni saqlab qolib, faqat kasr qismini bo‘lishni ko‘rsatish."]
          ],
          homework: ["1. 1/4, 3/8, 7/20, 2 3/5 kasrlarini o‘nli kasrga aylantirish.", "2. 4/11 va 5/11 qiymatini qonuniyat bo‘yicha topish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 2",
          title: "2. Перевод обыкновенной дроби в десятичную",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают перевод обыкновенной дроби в десятичную приведением знаменателя к 10, 100, 1000 и делением уголком.",
          tips: "Начните с примера 3/5 = 6/10 = 0,6, затем разберите смешанные числа и закономерность 1/11, 2/11, 3/11.",
          stages: [
            { stage: "1. Введение: перевод дроби 3/5", time: "5 мин", teacher: "Показывает приведение 3/5 к виду 6/10 = 0,6.", student: "Наблюдает способ приведения к знаменателю 10.", visualAction: "На 1-м слайде изучить модель 3/5.", activity: "Переход к десятичной дроби." },
            { stage: "2. Знаменатели 10, 100, 1000 и деление уголком", time: "15 мин", teacher: "Сравнивает приведение знаменателя и деление числителя на знаменатель.", student: "На слайдах 2–3 переводит смешанное число.", visualAction: "На слайдах 2–3 открыть пошаговое деление.", activity: "Сравнение двух способов." },
            { stage: "3. Закономерность и практика", time: "15 мин", teacher: "Разбирает на слайдах 4–6 закономерности знаменателей и дроби со знаменателем 11.", student: "Выполняет перевод дробей и находит закономерность.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Групповая и парная работа." },
            { stage: "4. Тест и итог урока", time: "10 мин", teacher: "Проводит тест на 7-м слайде и подводит итог.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Когда дробь удобно приводить к знаменателю 10, 100 или 1000?",
            "Какой способ применяют, если знаменатель нельзя привести к 10, 100, 1000?",
            "Какая закономерность видна в десятичных записях 1/11, 2/11, 3/11?"
          ],
          commonErrors: [
            ["Запись 3/5 как 0,35", "Показать равносильность 3/5 = 6/10 = 0,6."],
            ["Потеря целой части у смешанного числа", "Показать на 3-м слайде сохранение целой части."]
          ],
          homework: ["1. Перевести 1/4, 3/8, 7/20, 2 3/5 в десятичные дроби.", "2. Записать 4/11 и 5/11 по найденной закономерности."]
        }
      }
    },
    {
      id: "g5-b3-k3",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k3",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k3_aralas_sanlardi_qosiw_ham_ayiriw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "a\\frac{m}{n} \\pm b\\frac{p}{q}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 3-tema",
          title: "3. Aralas sanlardı qosıw hám alıw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar aralas sanlardı ortaq bólimge keltirip qosıwdı, pútin bólimge tolıqtırıwdı hám alıw waqtında pútin sanlardan «qarız alıw» usılın meńgeredi.",
          tips: "1 1/2 + 1 1/3 Bar Modelinen baslap, 1 3/4 + 1 2/3 tolıqtırıw usılın hám ǵarbız–tárezi máselesin talqılań.",
          stages: [
            { stage: "1. Kirisiw: Bar Model menen qosıw", time: "5 min", teacher: "1 1/2 + 1 1/3 qosındısın pútin hám bólshek bólimlerin bólek qosıp kórsetedi.", student: "1/2 + 1/3 = 5/6 ekenin Bar Model arqalı baqlaydı.", visualAction: "1-slaydta Bar Modeldi kórsetiw.", activity: "Aralas sanlardı qosıw." },
            { stage: "2. Tolıqtırıw hám qarız alıw usılı", time: "15 min", teacher: "1 3/4 + 1 2/3 mısalın pútin bólimge tolıqtırıw hám alıwda 1 pútindi bólshekke aylandırıwdı túsindiredi.", student: "2–3-slaydlarda alıwda qarız alıw qádemlerin tekseredi.", visualAction: "2–3-slaydlarda bólekler almasıwın ashıw.", activity: "Qarız alıw modeli." },
            { stage: "3. Sheńber bólekleri, sabaqlıq hám tárezi máselesi", time: "15 min", teacher: "4–6-slaydlarda sheńber sektorları, sabaqlıq mısalları hám ǵarbız máselesin shólkemlestiredi.", student: "Aralas sanlardı qosıp-alıp, juwapların tekseredi.", visualAction: "4–6-slaydlarda juwaplardı ashıw.", activity: "Ámeliy máseleler." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı 3 sorawlıq testti ótkerip juwmaqlaydı.", student: "Testti orınlap, úyge tapsırma aladı.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Aralas sanlardı qosqanda pútin bólim menen bólshek bólim qalay qosıladı?",
            "Bólshekler qosındısı 1 den úlken shıqsa (mısalı 5/4) ne qılamız?",
            "Azayıwshınıń bólshek bólimi azaytıwshınıń bólsheginen kishi bolsa qalay alamız?"
          ],
          commonErrors: [
            ["Bólimleri hár túrli bólsheklerdiń alım hám bólimlerin tikkeley qosıw", "1–4-slaydlarda ortaq bólimge keltiriwdi Bar Model hám sheńber bóleklerinde kórsetiw."],
            ["Alıwda qarız alǵan 1 pútindi 10 dep emes, bólimge teń (mısalı 6/6) dep alıwdı umıtıw", "3-slaydta 1 = b/b túrleniwiniń animaciyasın kórsetiw."]
          ],
          homework: ["1. 2 1/4 + 1 2/3 hám 4 1/5 − 1 3/5 mısalların sheshiw.", "2. Ǵarbız máselesine uqsas 1 turmıslıq másele dúziw."]
        },
        uz: {
          sectionTitle: "3-bob • 3-mavzu",
          title: "3. Aralash sonlarni qo‘shish va ayirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar aralash sonlarni umumiy maxrajga keltirib qo‘shishni, butunga to‘ldirishni va ayirishda butun qismdan «qarz olish» usulini o‘zlashtiradilar.",
          tips: "1 1/2 + 1 1/3 Bar Modelidan boshlab, 1 3/4 + 1 2/3 to‘ldirish usuli va tarvuz–tarozi masalasini tahlil qiling.",
          stages: [
            { stage: "1. Kirish: Bar Model bilan qo‘shish", time: "5 daq", teacher: "1 1/2 + 1 1/3 yig‘indisini butun va kasr qismlarini ajratib ko‘rsatadi.", student: "1/2 + 1/3 = 5/6 ekanini Bar Model orqali ko‘radi.", visualAction: "1-slaydda Bar Modelni ko‘rsatish.", activity: "Aralash sonlarni qo‘shish." },
            { stage: "2. To‘ldirish va qarz olish usuli", time: "15 daq", teacher: "1 3/4 + 1 2/3 misolida butunga to‘ldirish va ayirishda 1 butunni kasrga maydalashni tushuntiradi.", student: "2–3-slaydlarda ayirish qadamlarini tekshiradi.", visualAction: "2–3-slaydlarda bo‘laklar almashinuvini ochish.", activity: "Qarz olish modeli." },
            { stage: "3. Doira bo‘laklari, darslik va tarozi masalasi", time: "15 daq", teacher: "4–6-slaydlarda doira sektorlari, darslik misollari va tarvuz masalasini tashkil etadi.", student: "Aralash sonlarni qo‘shib-ayirib, javoblarni tekshiradi.", visualAction: "4–6-slaydlarda javoblarni ochish.", activity: "Amaliy masalalar." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi 3 savolli testni o‘tkazib yakunlaydi.", student: "Testni bajaradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Aralash sonlarni qo‘shganda butun qism va kasr qism qanday qo‘shiladi?",
            "Kasr qismlar yig‘indisi 1 dan katta chiqsa (masalan, 5/4) nima qilamiz?",
            "Kamayuvchining kasr qismi ayriluvchinikidan kichik bo‘lsa qanday ayiramiz?"
          ],
          commonErrors: [
            ["Har xil maxrajli kasrlarning surat va maxrajlarini to‘g‘ridan-to‘g‘ri qo‘shish", "1–4-slaydlarda umumiy maxrajga keltirishni Bar Modelda ko‘rsatish."],
            ["Ayirishda olingan 1 butunni maxrajga teng (masalan, 6/6) qilib qo‘shishni unutish", "3-slaydda 1 = b/b almashinuvini ko‘rsatish."]
          ],
          homework: ["1. 2 1/4 + 1 2/3 va 4 1/5 − 1 3/5 misollarini yechish.", "2. Tarvuz masalasiga o‘xshash 1 ta hayotiy masala tuzish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 3",
          title: "3. Сложение и вычитание смешанных чисел",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают сложение и вычитание смешанных чисел с общим знаменателем, дополнение до целого и заём единицы из целой части.",
          tips: "Начните с Bar Model для 1 1/2 + 1 1/3, затем разберите заём целой единицы и задачу про арбуз на весах.",
          stages: [
            { stage: "1. Введение: сложение по Bar Model", time: "5 мин", teacher: "Показывает 1 1/2 + 1 1/3 с разделением целой и дробной частей.", student: "Видит на модели 1/2 + 1/3 = 5/6.", visualAction: "На 1-м слайде изучить Bar Model.", activity: "Сложение смешанных чисел." },
            { stage: "2. Дополнение до целого и заём единицы", time: "15 мин", teacher: "Разбирает 1 3/4 + 1 2/3 и дробление 1 целой при вычитании.", student: "На слайдах 2–3 проверяет шаги вычитания.", visualAction: "На слайдах 2–3 открыть шаги преобразования.", activity: "Модель займа единицы." },
            { stage: "3. Доли круга, учебник и задача про весы", time: "15 мин", teacher: "Организует разбор слайдов 4–6 и задачи про арбуз.", student: "Решает примеры со смешанными числами.", visualAction: "На слайдах 4–6 открыть ответы.", activity: "Практические задачи." },
            { stage: "4. Тест и итог урока", time: "10 мин", teacher: "Проводит тест из 3 вопросов на 7-м слайде.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Как складываются целые и дробные части смешанных чисел?",
            "Что делать, если сумма дробных частей больше единицы (например, 5/4)?",
            "Как вычесть, если дробная часть уменьшаемого меньше дробной части вычитаемого?"
          ],
          commonErrors: [
            ["Сложение числителей и знаменателей напрямую", "Показать приведение к общему знаменателю на слайдах 1–4."],
            ["Забывание представления занятой 1 как b/b", "Разобрать шаг 1 = b/b на 3-м слайде."]
          ],
          homework: ["1. Вычислить 2 1/4 + 1 2/3 и 4 1/5 − 1 3/5.", "2. Составить 1 задачу на взвешивание со смешанными числами."]
        }
      }
    },
    {
      id: "g5-b3-k4",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k4",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k4_tuwri_bolshekti_natural_sanga_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} \\times n = \\frac{a \\times n}{b}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 4-tema",
          title: "4. Durıs bólshekti natural sanǵa kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar durıs bólshekti natural sanǵa kóbeytiwdi (sannıń bólimin tabıw hám alımdı kóbeytip, qısqartıw) meńgeredi.",
          tips: "10 sanınıń 3/5 bólimi Bar Modelinen baslap, 150 niń 2/3 bólimin tabıw hám qısqartıw usılın kórsetiń.",
          stages: [
            { stage: "1. Kirisiw: 10 sanınıń 3/5 bólimi", time: "5 min", teacher: "10 × 3/5 mısalın Bar Modelde 5 bólekke bólip kórsetedi.", student: "1 bólek = 2, 3 bólek = 6 ekenin baqlaydı.", visualAction: "1-slaydta Bar Modeldi kórsetiw.", activity: "Sannıń bólimin tabıw." },
            { stage: "2. Tamashagóyler hám qısqartıw usılı", time: "15 min", teacher: "150 × 2/3 máselesin hám kóbeytpesten aldın qısqartıw usılın túsindiredi.", student: "2–3-slaydlarda bólim menen natural sandı qısqartıwdı sınaydı.", visualAction: "2–3-slaydlarda qısqartıw qádemlerin ashıw.", activity: "Qısqartıp kóbeytiw." },
            { stage: "3. Juplıq jumıs hám sabaqlıq (68-bet)", time: "15 min", teacher: "3/4 × 20, 5/7 × 21, 68-bet shınıǵıwları hám baǵdaǵı dem alıwshılar máselesin shólkemlestiredi.", student: "Qısqartıw arqalı tez esaplaydı.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Ámeliy esaplawlar." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Sorawlarǵa juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Durıs bólshekti natural sanǵa kóbeytkende qaysı bólim kóbeytiledi: alım ba yamasa bólim be?",
            "Ne ushın kóbeytpesten burın qısqartıw paydalı?",
            "150 niń 2/3 bólimi qalay tabıladı?"
          ],
          commonErrors: [
            ["Natural sandı alımǵa da, bólimge de kóbeytiw", "1–3-slaydlarda n = n/1 ekenin kórsetip, tek alım kóbeytiliwin túsindiriw."],
            ["Qısqartpastan úlken sanlardı kóbeytip qáte jiberiw", "3–4-slaydlarda 3/4 × 20 de 20 hám 4 ti aldın qısqartıwdı kórsetiw."]
          ],
          homework: ["1. 68-bettegi shınıǵıwlardan 6 mısaldı aldın qısqartıp esaplaw.", "2. 240 oqıwshınıń 3/8 bólimin tabıw máselesin sheshiw."]
        },
        uz: {
          sectionTitle: "3-bob • 4-mavzu",
          title: "4. To‘g‘ri kasrni natural songa ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar to‘g‘ri kasrni natural songa ko‘paytirishni (sonning qismini topish hamda suratni ko‘paytirib qisqartirish) o‘zlashtiradilar.",
          tips: "10 sonining 3/5 qismi Bar Modelidan boshlab, 150 ning 2/3 qismini topish va qisqartirish usulini ko‘rsating.",
          stages: [
            { stage: "1. Kirish: 10 sonining 3/5 qismi", time: "5 daq", teacher: "10 × 3/5 misolini Bar Modelda 5 bo‘lakka bo‘lib ko‘rsatadi.", student: "1 bo‘lak = 2, 3 bo‘lak = 6 ekanini kuzatadi.", visualAction: "1-slaydda Bar Modelni ko‘rsatish.", activity: "Sonning qismini topish." },
            { stage: "2. Tomoshabinlar va qisqartirish usuli", time: "15 daq", teacher: "150 × 2/3 masalasini va ko‘paytirishdan oldin qisqartirish usulini tushuntiradi.", student: "2–3-slaydlarda maxraj bilan natural sonni qisqartiradi.", visualAction: "2–3-slaydlarda qisqartirish qadamlarini ochish.", activity: "Qisqartirib ko‘paytirish." },
            { stage: "3. Juftlik ishi va darslik (68-bet)", time: "15 daq", teacher: "3/4 × 20, 5/7 × 21, 68-bet mashqlari va bog‘dagi dam oluvchilar masalasini tashkil etadi.", student: "Qisqartirish orqali tez hisoblaydi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Amaliy hisoblashlar." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Test savollariga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "To‘g‘ri kasrni natural songa ko‘paytirganda surat ko‘paytiriladimi yoki maxrajmi?",
            "Nima uchun ko‘paytirishdan oldin qisqartirish qulay?",
            "150 ning 2/3 qismi qanday topiladi?"
          ],
          commonErrors: [
            ["Natural sonni ham suratga, ham maxrajga ko‘paytirish", "1–3-slaydlarda n = n/1 ekanini ko‘rsatish."],
            ["Qisqartirmasdan katta sonlarni ko‘paytirishda xato qilish", "3–4-slaydlarda 20 va 4 ni avval qisqartirishni ko‘rsatish."]
          ],
          homework: ["1. 68-betdagi mashqlardan 6 ta misolni qisqartirib yechish.", "2. 240 o‘quvchining 3/8 qismini topish masalasini yechish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 4",
          title: "4. Умножение правильной дроби на натуральное число",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение правильной дроби на натуральное число и предварительное сокращение перед умножением.",
          tips: "Начните с Bar Model для 3/5 от 10, затем разберите задачу про 150 зрителей и способ сокращения.",
          stages: [
            { stage: "1. Введение: 3/5 от числа 10", time: "5 мин", teacher: "Показывает 10 × 3/5 через деление полоски на 5 долей.", student: "Видит, что 1 доля = 2, 3 доли = 6.", visualAction: "На 1-м слайде показать Bar Model.", activity: "Нахождение дроби от числа." },
            { stage: "2. Зрители и способ сокращения", time: "15 мин", teacher: "Разбирает 2/3 от 150 и предварительное сокращение.", student: "На слайдах 2–3 тренирует сокращение знаменателя и числа.", visualAction: "На слайдах 2–3 открыть шаги сокращения.", activity: "Сокращение до умножения." },
            { stage: "3. Работа в парах и учебник (стр. 68)", time: "15 мин", teacher: "Организует решение 3/4 × 20, 5/7 × 21 и задачи про парк.", student: "Быстро вычисляет с помощью сокращения.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Практикум." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "На что умножается натуральное число при умножении дроби на число?",
            "Почему выгодно сокращать перед умножением?",
            "Как найти 2/3 от 150?"
          ],
          commonErrors: [
            ["Умножение числа и на числитель, и на знаменатель", "Показать представление n = n/1."],
            ["Умножение крупных чисел без сокращения", "Отработать сокращение на примерах 3/4 × 20."]
          ],
          homework: ["1. Решить 6 примеров со стр. 68 с сокращением.", "2. Найти 3/8 от 240 учащихся."]
        }
      }
    },
    {
      id: "g5-b3-k5",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k5",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k5_notugri_bolshekti_natural_sanga_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} \\times n \\;(a > b)",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 5-tema",
          title: "5. Nadurıs bólshekti natural sanǵa kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar nadurıs bólshekti natural sanǵa kóbeytiw, nátiyjeni aralas sanǵa aylandırıw hám dáslepki san menen salıstırıwdı úyrenedi.",
          tips: "3/2 × 2 mısalınan baslap, 4 × 7/3 ti aralas sanǵa aylandırıw hám nadurıs bólshekke kóbeytkende san úlkeyetuǵının kórsetiń.",
          stages: [
            { stage: "1. Kirisiw: 3/2 × 2 kóbeytiw", time: "5 min", teacher: "3/2 × 2 = 3 ekenin kórsetip, durıs bólshekke kóbeytiw menen salıstıradı.", student: "Nadurıs bólshekke kóbeytkende nátiyje natural sannan úlken bolatuǵının kóredi.", visualAction: "1-slaydta 3/2 × 2 modelin baqlaw.", activity: "Nadurıs bólshekti kóbeytiw." },
            { stage: "2. Aralas sanǵa aylandırıw hám qısqartıw", time: "15 min", teacher: "4 × 7/3 = 28/3 = 9 1/3 hám topar bolıp qısqartıp esaplawdı túsindiredi.", student: "2–4-slaydlarda qısqartıp, aralas san túrinde jazadı.", visualAction: "2–4-slaydlarda qádemlerdi ashıw.", activity: "Qısqartıw hám aralas san." },
            { stage: "3. Ámeliy shınıǵıwlar hám nátiyjeni salıstırıw", time: "15 min", teacher: "5–6-slaydlarda ámeliy mısallardı hám «>» / «<» salıstırıwın shólkemlestiredi.", student: "Nátiyjeniń dáslepki sannan úlken yamasa kishiligin dálilleydi.", visualAction: "5–6-slaydlarda juwaplardı tekseriw.", activity: "Ámeliy shınıǵıwlar." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Natural sandı 1 den úlken nadurıs bólshekke kóbeytkende nátiyje qalay ózgeredi?",
            "4 × 7/3 kóbeymesi aralas san túrinde qalay jazıladı?",
            "Qashan kóbeytpesten burın qısqartıw múmkin?"
          ],
          commonErrors: [
            ["Nadurıs bólshek nátiyjesin aralas sanǵa aylandırmay qaldırıw", "2–3-slaydlarda 28/3 = 9 1/3 qádemin kórsetiw."],
            ["Kóbeymeniń dáslepki sannan kishi boladı dep oylaw", "6-slaydta > 1 bólshekke kóbeytiwdi salıstırıw arqalı kórsetiw."]
          ],
          homework: ["1. 5/3 × 6, 9/4 × 8, 7/2 × 5 mısalların sheship, aralas sanǵa aylandırıw.", "2. 10 sanın 3/4 ke hám 5/4 ke kóbeytip salıstırıw."]
        },
        uz: {
          sectionTitle: "3-bob • 5-mavzu",
          title: "5. Noto‘g‘ri kasrni natural songa ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar noto‘g‘ri kasrni natural songa ko‘paytirish, natijani aralash songa aylantirish va boshlang‘ich son bilan solishtirishni o‘rganadilar.",
          tips: "3/2 × 2 misolidan boshlab, 4 × 7/3 ni aralash songa aylantirish va noto‘g‘ri kasrga ko‘paytirganda son kattalashishini ko‘rsating.",
          stages: [
            { stage: "1. Kirish: 3/2 × 2 ni ko‘paytirish", time: "5 daq", teacher: "3/2 × 2 = 3 ekanini ko‘rsatib, to‘g‘ri kasrga ko‘paytirish bilan solishtiradi.", student: "Noto‘g‘ri kasrga ko‘paytirganda natija natural sondan katta bo‘lishini ko‘radi.", visualAction: "1-slaydda 3/2 × 2 modelini kuzatish.", activity: "Noto‘g‘ri kasrni ko‘paytirish." },
            { stage: "2. Aralash songa aylantirish va qisqartirish", time: "15 daq", teacher: "4 × 7/3 = 28/3 = 9 1/3 va guruhda qisqartirib hisoblashni tushuntiradi.", student: "2–4-slaydlarda qisqartirib, aralash son ko‘rinishida yozadi.", visualAction: "2–4-slaydlarda qadamlarni ochish.", activity: "Qisqartirish va aralash son." },
            { stage: "3. Amaliy mashqlar va natijani solishtirish", time: "15 daq", teacher: "5–6-slaydlarda amaliy misollarni va taqqoslashni tashkil etadi.", student: "Natijaning boshlang‘ich sondan katta yoki kichikligini asoslaydi.", visualAction: "5–6-slaydlarda javoblarni tekshirish.", activity: "Amaliy mashqlar." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Natural sonni 1 dan katta noto‘g‘ri kasrga ko‘paytirganda natija qanday o‘zgaradi?",
            "4 × 7/3 ko‘paytmasi aralash son ko‘rinishida qanday yoziladi?",
            "Qachon ko‘paytirishdan oldin qisqartirish mumkin?"
          ],
          commonErrors: [
            ["Noto‘g‘ri kasr natijasini aralash songa aylantirmay qoldirish", "2–3-slaydlarda 28/3 = 9 1/3 qadamini ko‘rsatish."],
            ["Ko‘paytma boshlang‘ich sondan kichik chiqadi deb o‘ylash", "6-slaydda > 1 kasrga ko‘paytirishni solishtirib ko‘rsatish."]
          ],
          homework: ["1. 5/3 × 6, 9/4 × 8, 7/2 × 5 misollarini yechib, aralash songa aylantirish.", "2. 10 sonini 3/4 va 5/4 ga ko‘paytirib taqqoslash."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 5",
          title: "5. Умножение неправильной дроби на натуральное число",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение неправильной дроби на натуральное число, перевод результата в смешанное число и сравнение с исходным числом.",
          tips: "Начните с 3/2 × 2, затем разберите 4 × 7/3 = 9 1/3 и увеличение числа при умножении на дробь > 1.",
          stages: [
            { stage: "1. Введение: 3/2 × 2", time: "5 мин", teacher: "Показывает 3/2 × 2 = 3 и сравнивает с умножением на правильную дробь.", student: "Замечает, что результат становится больше исходного числа.", visualAction: "На 1-м слайде изучить модель 3/2 × 2.", activity: "Умножение неправильной дроби." },
            { stage: "2. Перевод в смешанное число и сокращение", time: "15 мин", teacher: "Объясняет 4 × 7/3 = 28/3 = 9 1/3 и сокращение в группах.", student: "На слайдах 2–4 сокращает и выделяет целую часть.", visualAction: "На слайдах 2–4 открыть шаги.", activity: "Сокращение и выделение целой части." },
            { stage: "3. Практикум и сравнение результата", time: "15 мин", teacher: "Разбирает слайды 5–6 и сравнение произведения с множителем.", student: "Сравнивает значения выражений.", visualAction: "На слайдах 5–6 проверить ответы.", activity: "Практические задания." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Выполняет тест.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Как меняется число при умножении на неправильную дробь больше 1?",
            "Как записать 4 × 7/3 в виде смешанного числа?",
            "Как помогает предварительное сокращение?"
          ],
          commonErrors: [
            ["Оставление ответа в виде неправильной дроби", "Отработать 28/3 = 9 1/3 на слайдах 2–3."],
            ["Ожидание уменьшения числа при любом умножении на дробь", "Показать сравнение на 6-м слайде."]
          ],
          homework: ["1. Вычислить 5/3 × 6, 9/4 × 8, 7/2 × 5 с выделением целой части.", "2. Сравнить 10 × 3/4 и 10 × 5/4."]
        }
      }
    },
    {
      id: "g5-b3-k6",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k6",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k6_ekewi_tuwri_bolshekti_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\times c}{b \\times d}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 6-tema",
          title: "6. Eke durıs bólshekti kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar eki durıs bólshekti kóbeytiwdi («bólshektiń bólegi»), qaǵaz búklew/shtrixlaw modelin hám alım×alım / bólim×bólim qaǵıydasın meńgeredi.",
          tips: "1/2 pitcanıń 1/3 bólegi hám 1/3 tiń 2/3 bólegi qaǵaz shtrixlaw modelinen baslap, 1/2 × 4/5 ti eki usıl menen kóbeytiń.",
          stages: [
            { stage: "1. Kirisiw: Bólshektiń bólegi (1/2 × 1/3)", time: "5 min", teacher: "1/2 pitcanı 3 ke bólip, 1/6 shıǵıwın kórsetedi.", student: "Eki bólshek kóbeytilgende bólek kishireyetuǵının kóredi.", visualAction: "1-slaydta pitca modelin baqlaw.", activity: "Bólshektiń bólegin tabıw." },
            { stage: "2. Qaǵaz búklew hám eki usıl menen kóbeytiw", time: "15 min", teacher: "1/3 × 2/3 shtrixlaw torın hám 1/2 × 4/5 ti aldın qısqartıw/keyin qısqartıw usılların túsindiredi.", student: "2–3-slaydlarda alımlar hám bólimlerdi bólek kóbeytip tekseredi.", visualAction: "2–3-slaydlarda torlı modeldi ashıw.", activity: "Qaǵaz shtrixlaw hám formula." },
            { stage: "3. Sabaqlıq (74-bet) hám maydan máselesi", time: "15 min", teacher: "4–6-slaydlarda tuwrı tórtmúyeshlik bóliw, 74-bet mısalları hám kvadrat maydanın shólkemlestiredi.", student: "Kvadrat maydanın bólshekler kóbeymesi arqalı tabadı.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Geometriyalıq baylanıs hám shınıǵıw." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Testti orınlaydı.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "1/2 × 1/3 ańlatpası «bólshektiń bólegi» túsiniginde neni ańlatadı?",
            "Eki durıs bólshekti kóbeytkende alımlar hám bólimler qalay kóbeytiledi?",
            "1/2 × 4/5 te aldın qısqartıw qanday qolaylıq beredi?"
          ],
          commonErrors: [
            ["Kóbeytiwde de ortaq bólim izlew", "2–3-slaydlarda kóbeytiwde ortaq bólim shárt emes, alım×alım / bólim×bólim ekenin kórsetiw."],
            ["Qısqartpastan qaldırıw (mısalı 4/10)", "3-slaydta 4 hám 2 ni aldın qısqartıp 2/5 alıwdı kórsetiw."]
          ],
          homework: ["1. 74-bettegi shınıǵıwlardan 6 mısaldı orınlaw.", "2. 2/3 × 3/4 kóbeymesiniń torlı sızbasın dápterge sızıw."]
        },
        uz: {
          sectionTitle: "3-bob • 6-mavzu",
          title: "6. Ikkita to‘g‘ri kasrni ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar ikkita to‘g‘ri kasrni ko‘paytirish («kasrning qismi»), qog‘oz buklash/shtrixlash modeli va surat×surat / maxraj×maxraj qoidasini o‘zlashtiradilar.",
          tips: "1/2 pitsaning 1/3 qismi va 1/3 ning 2/3 qismi qog‘oz shtrixlash modelidan boshlab, 1/2 × 4/5 ni ikki usulda ko‘paytiring.",
          stages: [
            { stage: "1. Kirish: Kasrning qismi (1/2 × 1/3)", time: "5 daq", teacher: "1/2 pitsani 3 ga bo‘lib, 1/6 chiqishini ko‘rsatadi.", student: "Ikki to‘g‘ri kasr ko‘paytmasi yanada kichik bo‘lishini ko‘radi.", visualAction: "1-slaydda pitsa modelini kuzatish.", activity: "Kasrning qismini topish." },
            { stage: "2. Qog‘oz buklash va ikki usulda ko‘paytirish", time: "15 daq", teacher: "1/3 × 2/3 shtrixlash to‘rini va 1/2 × 4/5 ni oldin/keyin qisqartirish usullarini tushuntiradi.", student: "2–3-slaydlarda surat va maxrajlarni ko‘paytiradi.", visualAction: "2–3-slaydlarda to‘rli modelni ochish.", activity: "Shtrixlash va formula." },
            { stage: "3. Darslik (74-bet) va yuza masalasi", time: "15 daq", teacher: "4–6-slaydlarda to‘g‘ri to‘rtburchak bo‘lish, 74-bet misollari va kvadrat yuzini tashkil etadi.", student: "Kvadrat yuzini kasrlarni ko‘paytirish orqali topadi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Geometrik bog‘lanish va mashq." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testni bajaradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "1/2 × 1/3 ifodasi «kasrning qismi» ma'nosida nimani bildiradi?",
            "Ikkita to‘g‘ri kasrni ko‘paytirganda surat va maxrajlar qanday ko‘paytiriladi?",
            "1/2 × 4/5 da oldin qisqartirish qanday qulaylik beradi?"
          ],
          commonErrors: [
            ["Ko‘paytirishda ham umumiy maxraj izlash", "2–3-slaydlarda surat×surat / maxraj×maxraj qoidasini ko‘rsatish."],
            ["Natijani qisqartirmay qoldirish (4/10)", "3-slaydda 4 va 2 ni avval qisqartirib 2/5 olishni ko‘rsatish."]
          ],
          homework: ["1. 74-betdagi mashqlardan 6 misolni yechish.", "2. 2/3 × 3/4 ko‘paytmasining to‘rli chizmasini chizish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 6",
          title: "6. Умножение двух правильных дробей",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение двух правильных дробей через модель «часть от части», штриховку прямоугольника и правило умножения числителей и знаменателей.",
          tips: "Начните с 1/3 от 1/2 пиццы и штриховки 2/3 от 1/3, затем покажите два способа для 1/2 × 4/5 и площадь квадрата.",
          stages: [
            { stage: "1. Введение: часть от дроби (1/2 × 1/3)", time: "5 мин", teacher: "Показывает деление половины пиццы на 3 части (1/6).", student: "Видит смысл умножения дробей как части от части.", visualAction: "На 1-м слайде изучить модель пиццы.", activity: "Часть от дроби." },
            { stage: "2. Складывание бумаги и два способа", time: "15 мин", teacher: "Разбирает сетку 1/3 × 2/3 и сокращение в 1/2 × 4/5.", student: "На слайдах 2–3 проверяет правило a/b × c/d.", visualAction: "На слайдах 2–3 открыть сетку.", activity: "Модель штриховки и правило." },
            { stage: "3. Учебник (стр. 74) и площадь квадрата", time: "15 мин", teacher: "Организует разбор слайдов 4–6 и вычисление площади квадрата.", student: "Находит площадь как произведение дробей.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Практика и геометрия." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Решает тест.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Что означает 1/2 × 1/3 как часть от части?",
            "Как умножаются две правильные дроби?",
            "Зачем сокращать до умножения в 1/2 × 4/5?"
          ],
          commonErrors: [
            ["Поиск общего знаменателя при умножении дробей", "Показать на слайдах 2–3 правило (a×c)/(b×d)."],
            ["Несокращённый ответ 4/10", "Отработать предварительное сокращение на 3-м слайде."]
          ],
          homework: ["1. Решить 6 примеров со стр. 74.", "2. Нарисовать сетку-модель для 2/3 × 3/4."]
        }
      }
    },
    {
      id: "g5-b3-k7",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k7",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k7_tuwri_ham_notugri_bolsheklerdi_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} \\times \\frac{c}{d} \\;(a > b,\\; c < d)",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 7-tema",
          title: "7. Durıs hám nadurıs bólsheklerdi kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar durıs hám nadurıs bólsheklerdi kóbeytiwdi, kóbeytpesten aldın qısqartıwdıń artıqmashlıǵın hám qolay usıldı tańlawdı meńgeredi.",
          tips: "5/4 × 1/3 ten baslap, 3/4 × 8/7 qısqartıw usılın hám 75-bet mısalların talqılań.",
          stages: [
            { stage: "1. Kirisiw: 5/4 bólshektiń 1/3 bólegi", time: "5 min", teacher: "5/4 × 1/3 = 5/12 mısalın kórsetip, durıs hám nadurıs bólshek kóbeymesin túsindiredi.", student: "Qaǵıydanıń eki jaǵdayda da birdey ekenin kóredi.", visualAction: "1-slaydta 5/4 × 1/3 modelin baqlaw.", activity: "Qaǵıydanı ulıwmalastırıw." },
            { stage: "2. Aldın qısqartıw usılı: 3/4 × 8/7", time: "15 min", teacher: "3/4 × 8/7 de 8 hám 4 ti aldın qısqartıp 6/7 alıwdıń artıqmashlıǵın kórsetedi.", student: "2–4-slaydlarda aldın qısqartıp esaplawdı sınaydı.", visualAction: "2–4-slaydlarda qısqartıw qádemlerin ashıw.", activity: "Qısqartıp kóbeytiw." },
            { stage: "3. Sabaqlıq (75-bet) hám usıllardı salıstırıw", time: "15 min", teacher: "5–6-slaydlarda kóbeymeni tabıw hám qaysı usıl ańsat ekenin jupta talqılaydı.", student: "Qolay usıldı tańlap, nátiyjelerdi tekseredi.", visualAction: "5–6-slaydlarda juwaplardı tekseriw.", activity: "Ámeliy shınıǵıwlar." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Durıs hám nadurıs bólsheklerdi kóbeytiwde qanday qaǵıyda qollanıladı?",
            "3/4 × 8/7 ni esaplawda aldın qısqartıw qanday jeńillik beredi?",
            "Shıqqan nadurıs bólshekti aqırında qaysı túrge keltiremiz?"
          ],
          commonErrors: [
            ["Diagonal boyınsha qısqartıwdıń ornına qatar (alım menen alımdı) qısqartıw", "2-slaydta tek alım hám bólimdi qısqartıw múmkin ekenin kórsetiw."],
            ["Shıqqan nátiyjeni qısqartpay hám pútin bólimin ajıratpay qaldırıw", "3–5-slaydlarda aqırǵı túrleniwdi tekseriw."]
          ],
          homework: ["1. 75-bettegi mısallardan 6 mısaldı aldın qısqartıp sheshiw.", "2. 9/5 × 10/3 hám 7/4 × 12/21 mısalların esaplaw."]
        },
        uz: {
          sectionTitle: "3-bob • 7-mavzu",
          title: "7. To‘g‘ri va noto‘g‘ri kasrlarni ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar to‘g‘ri va noto‘g‘ri kasrlarni ko‘paytirishni, ko‘paytirishdan oldin qisqartirishning afzalligini o‘zlashtiradilar.",
          tips: "5/4 × 1/3 dan boshlab, 3/4 × 8/7 qisqartirish usuli va 75-bet misollarini tahlil qiling.",
          stages: [
            { stage: "1. Kirish: 5/4 kasrning 1/3 qismi", time: "5 daq", teacher: "5/4 × 1/3 = 5/12 misolida umumiy qoidani ko‘rsatadi.", student: "Qoidaning ikkala holda ham bir xilligini ko‘radi.", visualAction: "1-slaydda 5/4 × 1/3 modelini kuzatish.", activity: "Qoidani umumlashtirish." },
            { stage: "2. Oldin qisqartirish usuli: 3/4 × 8/7", time: "15 daq", teacher: "8 va 4 ni avval qisqartirib 6/7 olish afzalligini tushuntiradi.", student: "2–4-slaydlarda oldin qisqartirib hisoblaydi.", visualAction: "2–4-slaydlarda qadamlarni ochish.", activity: "Qisqartirib ko‘paytirish." },
            { stage: "3. Darslik (75-bet) va usullarni taqqoslash", time: "15 daq", teacher: "5–6-slaydlarda ko‘paytmani topish va qulay usulni juftlikda muhokama qiladi.", student: "Qulay usulni tanlab, javoblarni tekshiradi.", visualAction: "5–6-slaydlarda javoblarni tekshirish.", activity: "Amaliy mashqlar." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "To‘g‘ri va noto‘g‘ri kasrlarni ko‘paytirishda qaysi qoida qo‘llaniladi?",
            "3/4 × 8/7 ni hisoblashda oldin qisqartirish qanday qulaylik beradi?",
            "Chiqgan noto‘g‘ri kasrni oxirida qanday ko‘rinishga keltiramiz?"
          ],
          commonErrors: [
            ["Diagonal o‘rniga surat bilan suratni qisqartirib qo‘yish", "2-slaydda faqat surat va maxraj qisqartirilishini ko‘rsatish."],
            ["Natijani qisqartirmay va butun qismini ajratmay qoldirish", "3–5-slaydlarda yakuniy ko‘rinishni tekshirish."]
          ],
          homework: ["1. 75-betdagi misollardan 6 tasini oldin qisqartirib yechish.", "2. 9/5 × 10/3 va 7/4 × 12/21 misollarini hisoblash."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 7",
          title: "7. Умножение правильной и неправильной дробей",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение правильной и неправильной дробей и преимущество предварительного сокращения.",
          tips: "Начните с 5/4 × 1/3, затем разберите 3/4 × 8/7 и задания со стр. 75.",
          stages: [
            { stage: "1. Введение: 1/3 от 5/4", time: "5 мин", teacher: "Показывает 5/4 × 1/3 = 5/12 по общему правилу.", student: "Видит единство правила для любых дробей.", visualAction: "На 1-м слайде изучить модель.", activity: "Обобщение правила." },
            { stage: "2. Предварительное сокращение: 3/4 × 8/7", time: "15 мин", teacher: "Показывает сокращение 8 и 4 до умножения (ответ 6/7).", student: "На слайдах 2–4 тренирует сокращение.", visualAction: "На слайдах 2–4 открыть шаги.", activity: "Сокращение до умножения." },
            { stage: "3. Учебник (стр. 75) и выбор способа", time: "15 мин", teacher: "Разбирает слайды 5–6 и сравнение способов в парах.", student: "Выбирает рациональный способ.", visualAction: "На слайдах 5–6 проверить ответы.", activity: "Практикум." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Какое правило действует при умножении правильной и неправильной дроби?",
            "Почему удобно сокращать до умножения в 3/4 × 8/7?",
            "Как оформляется итоговая неправильная дробь?"
          ],
          commonErrors: [
            ["Сокращение числителя с числителем", "Показать на 2-м слайде, что сокращаются только числитель со знаменателем."],
            ["Оставление ответа без сокращения или целой части", "Проверить оформление на слайдах 3–5."]
          ],
          homework: ["1. Решить 6 примеров со стр. 75 с сокращением.", "2. Вычислить 9/5 × 10/3 и 7/4 × 12/21."]
        }
      }
    },
    {
      id: "g5-b3-k8",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k8",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k8_ekewi_notugri_bolshekti_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\frac{a}{b} \\times \\frac{c}{d} > 1 \\;(a>b,\\; c>d)",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 8-tema",
          title: "8. Eke nadurıs bólshekti kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar eki nadurıs bólshekti qısqartıp kóbeytiwdi, nátiyjeni aralas sanǵa aylandırıwdı hám kóbeymeniń 1 den úlkenligin bahalawdı úyrenedi.",
          tips: "6/4 × 8/3 hám 5/4 × 3/2 mısallarınan baslap, 1 den kishi/úlkenligin talqılaw hám 78-bet shınıǵıwların isletiń.",
          stages: [
            { stage: "1. Kirisiw: 6/4 × 8/3 qısqartıp kóbeytiw", time: "5 min", teacher: "6/4 × 8/3 = 3/2 × 8/3 = 4 ekenin kórsetedi.", student: "Eki nadurıs bólshekti qısqartıp pútin san alıwdı baqlaydı.", visualAction: "1-slaydta qısqartıw qádemin kórsetiw.", activity: "Qısqartıp kóbeytiw." },
            { stage: "2. Aralas san hám juplıq shınıǵıw", time: "15 min", teacher: "5/4 × 3/2 = 15/8 = 1 7/8 hám 9/8 × 4/3, 6/5 × 10/3 mısalların túsindiredi.", student: "2–3-slaydlarda aralas sanǵa aylandıradı.", visualAction: "2–3-slaydlarda juwaplardı ashıw.", activity: "Aralas sanǵa keltiriw." },
            { stage: "3. 1 den úlkenlik hám kalkulyatorsız esaplaw (78-bet)", time: "15 min", teacher: "4–6-slaydlarda nátiyjeniń 1 den úlkenligin hám 78-bet mısalların shólkemlestiredi.", student: "Kalkulyatorsız tez esaplawdı sınaydı.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Tez esaplaw hám bahalaw." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Eki 1 den úlken nadurıs bólshek kóbeytilse nátiyje hámishe 1 den úlken bola ma?",
            "5/4 × 3/2 = 15/8 aralas san túrinde qalay jazıladı?",
            "Kalkulyatorsız tez esaplaw ushın qaysı qádem eń áhmiyetli?"
          ],
          commonErrors: [
            ["Qısqartpastan 6×8 = 48 hám 4×3 = 12 dep kóbeytip, qáte bóliw", "1-slaydta birinshi qısqartıw arqalı 4 alıwdı kórsetiw."],
            ["Aralas sanǵa aylandırıwda qaldıqtı alımǵa jazıwdı aljastırıw", "2-slaydta 15 ÷ 8 = 1 (qaldıq 7) → 1 7/8 ekenin kórsetiw."]
          ],
          homework: ["1. 78-bettegi kóbeytiw mısallarınan 6 mısaldı sheshiw.", "2. 11/6 × 12/5 hám 7/3 × 9/4 ti aralas san túrinde jazıw."]
        },
        uz: {
          sectionTitle: "3-bob • 8-mavzu",
          title: "8. Ikkita noto‘g‘ri kasrni ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar ikkita noto‘g‘ri kasrni qisqartirib ko‘paytirish, aralash songa aylantirish va natijaning 1 dan kattaligini baholashni o‘rganadilar.",
          tips: "6/4 × 8/3 va 5/4 × 3/2 misollaridan boshlab, 1 dan katta/kichiklik tahlili va 78-bet mashqlarini bajartiring.",
          stages: [
            { stage: "1. Kirish: 6/4 × 8/3 ni qisqartirib ko‘paytirish", time: "5 daq", teacher: "6/4 × 8/3 = 4 ekanini ko‘rsatadi.", student: "Qisqartirib butun son chiqishini kuzatadi.", visualAction: "1-slaydda qisqartirish qadamini ko‘rsatish.", activity: "Qisqartirib ko‘paytirish." },
            { stage: "2. Aralash son va juftlik mashqi", time: "15 daq", teacher: "5/4 × 3/2 = 1 7/8 va 9/8 × 4/3, 6/5 × 10/3 misollarini tushuntiradi.", student: "2–3-slaydlarda aralash songa aylantiradi.", visualAction: "2–3-slaydlarda javoblarni ochish.", activity: "Aralash songa keltirish." },
            { stage: "3. 1 dan kattalik va kalkulyatorsiz hisoblash (78-bet)", time: "15 daq", teacher: "4–6-slaydlarda natijani baholash va 78-bet misollarini tashkil etadi.", student: "Kalkulyatorsiz tez hisoblaydi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Tez hisoblash va baholash." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Ikkita 1 dan katta noto‘g‘ri kasr ko‘paytirilsa natija doim 1 dan katta bo‘ladimi?",
            "5/4 × 3/2 = 15/8 aralash son ko‘rinishida qanday yoziladi?",
            "Kalkulyatorsiz tez hisoblashda qaysi qadam eng muhim?"
          ],
          commonErrors: [
            ["Qisqartirmasdan katta sonlarni ko‘paytirishda xatoga yo‘l qo‘yish", "1-slaydda avval qisqartirishni ko‘rsatish."],
            ["Aralash songa aylantirishda qoldiqni suratga yozishni adashtirish", "2-slaydda 15 ÷ 8 = 1 (qoldiq 7) → 1 7/8 ekanini ko‘rsatish."]
          ],
          homework: ["1. 78-betdagi ko‘paytirish misollaridan 6 tasini yechish.", "2. 11/6 × 12/5 va 7/3 × 9/4 ni aralash son ko‘rinishida yozish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 8",
          title: "8. Умножение двух неправильных дробей",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение двух неправильных дробей с предварительным сокращением, выделением целой части и оценкой результата.",
          tips: "Начните с 6/4 × 8/3 и 5/4 × 3/2, затем разберите сравнение с единицей и примеры со стр. 78.",
          stages: [
            { stage: "1. Введение: 6/4 × 8/3 с сокращением", time: "5 мин", teacher: "Показывает 6/4 × 8/3 = 4 после сокращения.", student: "Наблюдает быстрое сокращение дробей.", visualAction: "На 1-м слайде показать шаг сокращения.", activity: "Сокращение и умножение." },
            { stage: "2. Смешанные числа и парная работа", time: "15 мин", teacher: "Разбирает 5/4 × 3/2 = 1 7/8 и пары 9/8 × 4/3, 6/5 × 10/3.", student: "На слайдах 2–3 выделяет целую часть.", visualAction: "На слайдах 2–3 открыть ответы.", activity: "Выделение целой части." },
            { stage: "3. Сравнение с 1 и устный счёт (стр. 78)", time: "15 мин", teacher: "Организует слайды 4–6 и быстрый счёт без калькулятора.", student: "Оценивает результат > 1 и вычисляет.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Быстрый счёт." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Решает тест.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Всегда ли произведение двух неправильных дробей > 1 больше единицы?",
            "Как записать 15/8 в виде смешанного числа?",
            "Какой шаг помогает считать без калькулятора?"
          ],
          commonErrors: [
            ["Умножение без сокращения с ошибкой при последующем делении", "Показать предварительное сокращение на 1-м слайде."],
            ["Ошибка при записи остатка в числитель смешанного числа", "Отработать 15/8 = 1 7/8 на 2-м слайде."]
          ],
          homework: ["1. Решить 6 примеров со стр. 78.", "2. Записать 11/6 × 12/5 и 7/3 × 9/4 в виде смешанных чисел."]
        }
      }
    },
    {
      id: "g5-b3-k9",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k9",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k9_aralas_sandi_natural_sanga_kobeytiw.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "a\\frac{m}{n} \\times k = \\frac{an+m}{n} \\times k",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 9-tema",
          title: "9. Aralas sandı natural sanǵa kóbeytiw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar aralas sandı nadurıs bólshekke aylandırıp natural sanǵa kóbeytiwdi hám pútin/bólshek bólimlerin bólek kóbeytip chamalawdı meńgeredi.",
          tips: "1 1/2 × 3 hám tárepi 3 3/4 m kvadrat perimetri mısalınan baslap, 81-bet shınıǵıwları hám 3 1/2 kg shiyrinlik máselesin isletiń.",
          stages: [
            { stage: "1. Kirisiw: 1 1/2 × 3 kóbeytiw", time: "5 min", teacher: "Aralas sandı nadurıs bólshekke (3/2 × 3 = 9/2 = 4 1/2) aylandırıp kóbeytiwdi kórsetedi.", student: "1 1/2 = 3/2 túrleniwin baqlaydı.", visualAction: "1-slaydta 1 1/2 × 3 modelin kórsetiw.", activity: "Nadurıs bólshekke aylandırıw." },
            { stage: "2. Kvadrat perimetri hám suwǵarıw máselesi", time: "15 min", teacher: "4 × 3 3/4 m perimetrin hám 7 × 2 5/8 chamalaw máselesin túsindiredi.", student: "2–3-slaydlarda chamalaw hám anıq esaplawdı salıstıradı.", visualAction: "2–3-slaydlarda qádemlerdi ashıw.", activity: "Geometriya hám chamalaw." },
            { stage: "3. Sabaqlıq (81-bet) hám shiyrinlik bahası", time: "15 min", teacher: "4–6-slaydlarda 6 × 5 1/4, 2 1/3 × 8, 81-bet shınıǵıwları hám 3 1/2 kg shiyrinlik máselesin ótkeredi.", student: "Qısqartıw hám aralas sanǵa keltiriw arqalı sheshedi.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Ámeliy máseleler." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Aralas sandı natural sanǵa kóbeytiwden aldın onı nege nadurıs bólshekke aylandıramız?",
            "4 × 3 3/4 ańlatpasında 4 penen 4 qalay qısqaradı?",
            "7 × 2 5/8 kóbeymesin shama menen qansha boladı dep bahalawǵa boladı?"
          ],
          commonErrors: [
            ["Tek pútin bólimin natural sanǵa kóbeytip, bólshek bólimin qaldırıp ketiw", "1–4-slaydlarda bólshek bólimi de kóbeytiletuǵının (1 1/2 × 3 = 3 + 1 1/2 = 4 1/2) kórsetiw."],
            ["Aralas sandı nadurıs bólshekke qáte aylandırıw (a × c + b ornına a + b)", "1-slaydta 1 1/2 = (1×2+1)/2 = 3/2 qádemin kórsetiw."]
          ],
          homework: ["1. 81-bettegi shınıǵıwlardan 6 mısaldı sheshiw.", "2. 2 3/5 m lentadan 5 dana alınǵanda jámi uzınlıǵın tabıw."]
        },
        uz: {
          sectionTitle: "3-bob • 9-mavzu",
          title: "9. Aralash sonni natural songa ko‘paytirish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar aralash sonni noto‘g‘ri kasrga aylantirib natural songa ko‘paytirishni va chamalash usulini o‘zlashtiradilar.",
          tips: "1 1/2 × 3 va tomoni 3 3/4 m kvadrat perimetridan boshlab, 81-bet mashqlari hamda 3 1/2 kg shirinlik narxini yechtiring.",
          stages: [
            { stage: "1. Kirish: 1 1/2 × 3 ko‘paytirish", time: "5 daq", teacher: "3/2 × 3 = 9/2 = 4 1/2 qadamini ko‘rsatadi.", student: "Aralash sonni noto‘g‘ri kasrga aylantirishni kuzatadi.", visualAction: "1-slaydda 1 1/2 × 3 modelini ko‘rsatish.", activity: "Noto‘g‘ri kasrga aylantirish." },
            { stage: "2. Kvadrat perimetri va sug‘orish masalasi", time: "15 daq", teacher: "4 × 3 3/4 m perimetrini va 7 × 2 5/8 chamalash masalasini tushuntiradi.", student: "2–3-slaydlarda chamalash bilan aniq javobni solishtiradi.", visualAction: "2–3-slaydlarda qadamlarni ochish.", activity: "Geometriya va chamalash." },
            { stage: "3. Darslik (81-bet) va shirinlik narxi", time: "15 daq", teacher: "4–6-slaydlarda 6 × 5 1/4, 2 1/3 × 8, 81-bet mashqlari va shirinlik masalasini o‘tkazadi.", student: "Qisqartirish va aralash songa keltirish bilan yechadi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Amaliy masalalar." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Aralash sonni natural songa ko‘paytirishdan oldin nima uchun noto‘g‘ri kasrga aylantiramiz?",
            "4 × 3 3/4 ifodasida 4 lar qanday qisqaradi?",
            "7 × 2 5/8 ko‘paytmasini qanday chamalash mumkin?"
          ],
          commonErrors: [
            ["Faqat butun qismni ko‘paytirib, kasr qismni ko‘paytirmay qoldirish", "1–4-slaydlarda ikkala qism ham ko‘paytirilishini ko‘rsatish."],
            ["Aralash sonni noto‘g‘ri kasrga noto‘g‘ri aylantirish", "1-slaydda 1 1/2 = (1×2+1)/2 qadamini ko‘rsatish."]
          ],
          homework: ["1. 81-betdagi mashqlardan 6 tasini yechish.", "2. Har biri 2 3/5 m bo‘lgan 5 ta tasmaning jami uzunligini topish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 9",
          title: "9. Умножение смешанного числа на натуральное число",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают умножение смешанного числа на натуральное через перевод в неправильную дробь и прикидку результата.",
          tips: "Начните с 1 1/2 × 3 и периметра квадрата со стороной 3 3/4 м, затем разберите задания со стр. 81.",
          stages: [
            { stage: "1. Введение: 1 1/2 × 3", time: "5 мин", teacher: "Показывает перевод 1 1/2 = 3/2 и вычисление 3/2 × 3 = 4 1/2.", student: "Видит алгоритм перевода и умножения.", visualAction: "На 1-м слайде показать модель.", activity: "Перевод в неправильную дробь." },
            { stage: "2. Периметр квадрата и задача с прикидкой", time: "15 мин", teacher: "Разбирает 4 × 3 3/4 м и 7 × 2 5/8 с прикидкой.", student: "На слайдах 2–3 сравнивает прикидку и точный ответ.", visualAction: "На слайдах 2–3 открыть шаги.", activity: "Геометрия и прикидка." },
            { stage: "3. Учебник (стр. 81) и покупка сладостей", time: "15 мин", teacher: "Организует разбор слайдов 4–6 и стоимости 3 1/2 кг.", student: "Сокращает и выделяет целую часть.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Практические задачи." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Решает тест.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Зачем переводить смешанное число в неправильную дробь перед умножением?",
            "Как сокращаются числа в 4 × 3 3/4?",
            "Как сделать прикидку для 7 × 2 5/8?"
          ],
          commonErrors: [
            ["Умножение только целой части без дробной", "Показать 1 1/2 × 3 = 3 + 1 1/2 на слайдах 1–4."],
            ["Ошибка при переводе в неправильную дробь", "Отработать (1×2+1)/2 на 1-м слайде."]
          ],
          homework: ["1. Решить 6 примеров со стр. 81.", "2. Найти длину 5 лент по 2 3/5 м."]
        }
      }
    },
    {
      id: "g5-b3-k10",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k10",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k10_qalgan_bolimnin_bolimi.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\left(1 - \\frac{a}{b}\\right) \\times \\frac{c}{d}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 10-tema",
          title: "10. Qalǵan bólimniń bólimi",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar Bar Model járdeminde pútinnen bir bólim alınǵannan keyingi qalǵan bólimdi hám sol qalǵan bólimniń bólshegin tabıwdı meńgeredi.",
          tips: "Boyalmaǵan lenta bóleginen baslap, Jahongirdiń pulı (83-b.), Sardardıń 60 000 swmı, 480 oqıwshı (84-b.) hám túymeler máselesin (85–86-b.) tallap shıǵıń.",
          stages: [
            { stage: "1. Kirisiw: Bar Model — boyalmaǵan bólek", time: "5 min", teacher: "Lentanıń 1/4 bólegi boyalǵanda qalǵan 3/4 bóleginiń 1/2 bólimin kórsetedi.", student: "Ekinshi bólshektiń qalǵan bólekten alınatuǵının kóredi.", visualAction: "1–2-slaydlarda lenta bólinisin baqlaw.", activity: "Qalǵan bólim modeli." },
            { stage: "2. Jahongir hám Sardardıń pulı (83-bet)", time: "15 min", teacher: "Jahongir hám Sardardıń 60 000 swm máselesin Bar Modelde qádemlep túsindiredi.", student: "3–4-slaydlarda qalǵan bólimdi tabıw qádemlerin tekseredi.", visualAction: "3–4-slaydlarda Bar Modeldi ashıw.", activity: "2 qádemli másele sheshiw." },
            { stage: "3. 480 oqıwshı hám túymeler máselesi (84–86-bet)", time: "15 min", teacher: "5–6-slaydlarda mekteptegi 480 oqıwshı hám túymeler máselesin jupta sheshtiredi.", student: "1 − a/b qalǵan bólimin hám onıń bólshegin esaplaydı.", visualAction: "5–6-slaydlarda juwaplardı tekseriw.", activity: "Sabaqlıq máseleleri." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Qalǵan bólimniń bólimin tabıwda ne ushın dáslep pútinnen birinshi bólimdi ayırıp alamız?",
            "1/4 bólegi boyalǵan lentanıń qansha bólegi boyalmaǵan?",
            "Bar Modelde pútin bólek neshe teń bólikke bólindi?"
          ],
          commonErrors: [
            ["Ekinshi bólshekti de baslanǵısh pútin sannan esaplaw", "1–4-slaydlarda Bar Modelde tek boyalmaǵan (qalǵan) bólimdi jańa pútin sıpatında ajıratıp kórsetiw."],
            ["Qalǵan bólim menen jumsalǵan bólimdi aljastırıw", "4-slaydta 60 000 swm máselesindegi hár bólikti belgilep kórsetiw."]
          ],
          homework: ["1. 85–86-bettegi máselelerden 2 máseleni Bar Model sızıp sheshiw.", "2. 200 betlik kitaptıń 2/5 i, keyin qalǵanınıń 1/3 i oqılsa neshe bet qaladı?"]
        },
        uz: {
          sectionTitle: "3-bob • 10-mavzu",
          title: "10. Qolgan qismning qismi",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar Bar Model yordamida butundan bir qism olingandan keyin qolgan qismni va uning kasrini topishni o‘zlashtiradilar.",
          tips: "Bo‘yalmagan tasma bo‘lagidan boshlab, Jahongirning puli (83-b.), Sardorning 60 000 so‘mi, 480 o‘quvchi (84-b.) va tugmalar masalasini (85–86-b.) tahlil qiling.",
          stages: [
            { stage: "1. Kirish: Bar Model — bo‘yalmagan bo‘lak", time: "5 daq", teacher: "Tasmaning 1/4 qismi bo‘yalganda qolgan 3/4 bo‘lakning 1/2 qismini ko‘rsatadi.", student: "Ikkinchi kasr qolgan qismdan olinishini ko‘radi.", visualAction: "1–2-slaydlarda tasma bo‘linishini kuzatish.", activity: "Qolgan qism modeli." },
            { stage: "2. Jahongir va Sardorning puli (83-bet)", time: "15 daq", teacher: "Jahongir va Sardorning 60 000 so‘m masalasini Bar Modelda bosqichma-bosqich tushuntiradi.", student: "3–4-slaydlarda qolgan qismni topish qadamlarini tekshiradi.", visualAction: "3–4-slaydlarda Bar Modelni ochish.", activity: "2 bosqichli masala yechish." },
            { stage: "3. 480 o‘quvchi va tugmalar masalasi (84–86-bet)", time: "15 daq", teacher: "5–6-slaydlarda 480 o‘quvchi va tugmalar masalasini juftlikda yechtiradi.", student: "1 − a/b qolgan qism va uning kasrini hisoblaydi.", visualAction: "5–6-slaydlarda javoblarni tekshirish.", activity: "Darslik masalalari." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Qolgan qismning qismini topishda nima uchun avval butundan birinchi qism ayiriladi?",
            "1/4 qismi bo‘yalgan tasmaning necha qismi bo‘yalmagan?",
            "Bar Modelda butun bo‘lak nechta teng qismga bo‘lindi?"
          ],
          commonErrors: [
            ["Ikkinchi kasrni ham boshlang‘ich butun sondan hisoblash", "1–4-slaydlarda Bar Modelda faqat qolgan qismni ajratib ko‘rsatish."],
            ["Qolgan qism bilan sarflangan qismni chalkashtirish", "4-slaydda 60 000 so‘m masalasidagi bo‘laklarni belgilab ko‘rsatish."]
          ],
          homework: ["1. 85–86-betdagi masalalardan 2 tasini Bar Model chizib yechish.", "2. 200 betlik kitobning 2/5 i, so‘ng qolganining 1/3 i o‘qilsa necha bet qoladi?"]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 10",
          title: "10. Часть от оставшейся части",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся осваивают нахождение остатка и дроби от остатка с помощью полосковой модели Bar Model.",
          tips: "Начните с незакрашенной части ленты, затем разберите задачи про деньги Жахонгира и Сардора (стр. 83), 480 учеников (стр. 84) и пуговицы (стр. 85–86).",
          stages: [
            { stage: "1. Введение: Bar Model — незакрашенная часть", time: "5 мин", teacher: "Показывает 1/2 от оставшихся 3/4 ленты.", student: "Понимает, что вторая дробь берётся от остатка.", visualAction: "На слайдах 1–2 изучить модель ленты.", activity: "Модель остатка." },
            { stage: "2. Задачи о деньгах (стр. 83)", time: "15 мин", teacher: "Пошагово разбирает задачи Жахонгира и Сардора (60 000 сумов).", student: "На слайдах 3–4 проверяет шаги по Bar Model.", visualAction: "На слайдах 3–4 открыть модели.", activity: "Двухшаговые задачи." },
            { stage: "3. 480 учеников и пуговицы (стр. 84–86)", time: "15 мин", teacher: "Организует разбор слайдов 5–6 в парах.", student: "Вычисляет остаток 1 − a/b и долю от него.", visualAction: "На слайдах 5–6 проверить ответы.", activity: "Задачи из учебника." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест на 7-м слайде.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Почему при нахождении части от остатка сначала вычитают первую часть?",
            "Какая часть ленты остаётся незакрашенной, если закрасили 1/4?",
            "На сколько равных долей разделили ленту на модели?"
          ],
          commonErrors: [
            ["Вычисление второй дроби от исходного целого", "Выделить остаток на слайдах 1–4."],
            ["Путаница между потраченной и оставшейся долями", "Разобрать доли задачи 60 000 сумов на 4-м слайде."]
          ],
          homework: ["1. Решить 2 задачи со стр. 85–86 со схемой Bar Model.", "2. Прочитали 2/5 книги из 200 стр., затем 1/3 остатка. Сколько страниц осталось?"]
        }
      }
    },
    {
      id: "g5-b3-k11",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch3-k11",
      chapterKey: "g5-ch2",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/ODDIY KASRLAR/k11_bolsheklerge_baylanisli_tekstli_maseleler.html",
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "3-bap • Interaktiv HTML",
      formula: "\\text{Bar Model} \\;\\rightarrow\\; \\frac{a}{b} \\;\\leftrightarrow\\; \\text{Pútin}",
      i18n: {
        kaa: {
          sectionTitle: "3-bap • 11-tema",
          title: "11. Bólsheklerge tiyisli tekstli máseleler",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar bólegi boyınsha pútin sandı tabıw (4/9 = 18 000 swm), qalǵan jol hám miywe shireleri sıyaqlı kóp basqıshlı bólshek máselelerin Bar Model arqalı sheshedi.",
          tips: "Ákmaldıń hámyanı (4/9 = 18 000 swm) máselesinen baslap, 270 almurt, 32 km aralıq, 4 banka shire, 87-bet máseleleri hám 40 oqıwshı máselesin talqılań.",
          stages: [
            { stage: "1. Kirisiw: Bólegi boyınsha pútindi tabıw", time: "5 min", teacher: "4 bólek = 18 000 swm bolsa 1 bólek = 4 500, 9 bólek = 40 500 swm ekenin Bar Modelde kórsetedi.", student: "Bólimge kóbeytip emes, alımǵa bólip 1 bólekti tabıwdı úyrenedi.", visualAction: "1-slaydta Bar Modeldi baqlaw.", activity: "Bólek boyınsha pútin tabıw." },
            { stage: "2. 270 almurt hám 32 km aralıq máseleleri", time: "15 min", teacher: "Laziza apanıń 270 almurtı hám A–B qalaları (32 km) máselelerin qádemlep túsindiredi.", student: "2–3-slaydlarda bólshekler menen qádemlik sheshim dúzedi.", visualAction: "2–3-slaydlarda qádemlerdi ashıw.", activity: "Kóp basqıshlı máseleler." },
            { stage: "3. Shire bankaları, 87-bet hám súziwshi oqıwshılar", time: "15 min", teacher: "4–6-slaydlarda 4 banka × 1 1/2 l shire, 87-bet máseleleri hám 40 oqıwshı máselesin ótkeredi.", student: "Jupta 40 oqıwshınıń ul/qız úleslerin esaplaydı.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Sabaqlıq máseleleri (87-bet)." },
            { stage: "4. Test hám juwmaq", time: "10 min", teacher: "7-slaydtaǵı 3 sorawlıq testti ótkerip juwmaqlaydı.", student: "Test sorawlarına juwap beredi.", visualAction: "7-slaydta balldı tekseriw.", activity: "Tez test hám juwmaq." }
          ],
          guidingQuestions: [
            "Sandıń 4/9 bólegi 18 000 swm bolsa, dáslepki pútin pul qalay tabıladı?",
            "32 km joldıń 3/4 i júrildi, qalǵanınıń 2/7 si júrildi — neshe km qaldı?",
            "40 oqıwshı máselesinde ne ushın dáslep qızlar hám ul balalar sanın bólek taptıq?"
          ],
          commonErrors: [
            ["4/9 = 18 000 swm máselesinde 18 000 × 4/9 esaplaw", "1-slaydta Bar Model arqalı 4 bólek = 18 000 swm → 18 000 ÷ 4 × 9 ekenin kórsetiw."],
            ["Shire máselesinde aralas san 1 1/2 ni 4 ke kóbeytiwde qáte jiberiw", "4-slaydta 1 1/2 = 3/2 → 4 × 3/2 = 6 l ekenin kórsetiw."]
          ],
          homework: ["1. 87-bettegi máselelerden 2 máseleni Bar Model sızıp sheshiw.", "2. 3/5 bólegi 24 kg bolǵan qaptıń pútin salmaǵın tabıw."]
        },
        uz: {
          sectionTitle: "3-bob • 11-mavzu",
          title: "11. Kasrlarga doir matnli masalalar",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar qismiga ko‘ra butun sonni topish (4/9 = 18 000 so‘m), qolgan yo‘l va sharbat bankalari kabi ko‘p bosqichli masalalarni Bar Model orqali yechadilar.",
          tips: "Akmalning hamyoni (4/9 = 18 000 so‘m) masalasidan boshlab, 270 nok, 32 km masofa, 4 banka sharbat, 87-bet masalalari va 40 o‘quvchi masalasini tahlil qiling.",
          stages: [
            { stage: "1. Kirish: Qismiga ko‘ra butunni topish", time: "5 daq", teacher: "4 bo‘lak = 18 000 so‘m bo‘lsa 1 bo‘lak = 4 500, 9 bo‘lak = 40 500 so‘m ekanini Bar Modelda ko‘rsatadi.", student: "Suratga bo‘lib 1 bo‘lakni topishni o‘rganadi.", visualAction: "1-slaydda Bar Modelni kuzatish.", activity: "Qismga ko‘ra butun topish." },
            { stage: "2. 270 nok va 32 km masofa masalalari", time: "15 daq", teacher: "Laziza opaning 270 noki va A–B shaharlar (32 km) masalalarini bosqichma-bosqich tushuntiradi.", student: "2–3-slaydlarda kasrlar bilan yechim qadamlarini tuzadi.", visualAction: "2–3-slaydlarda qadamlarni ochish.", activity: "Ko‘p bosqichli masalalar." },
            { stage: "3. Sharbat bankalari, 87-bet va suzuvchi o‘quvchilar", time: "15 daq", teacher: "4–6-slaydlarda 4 banka × 1 1/2 l sharbat, 87-bet masalalari va 40 o‘quvchi masalasini o‘tkazadi.", student: "Juftlikda o‘g‘il va qizlar ulushini hisoblaydi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Darslik masalalari (87-bet)." },
            { stage: "4. Test va yakun", time: "10 daq", teacher: "7-slayddagi 3 savolli testni o‘tkazadi.", student: "Testga javob beradi.", visualAction: "7-slaydda ballni tekshirish.", activity: "Tezkor test va yakun." }
          ],
          guidingQuestions: [
            "Pulning 4/9 qismi 18 000 so‘m bo‘lsa, dastlabki jami pul qanday topiladi?",
            "32 km yo‘lning 3/4 i, so‘ng qolganining 2/7 i yurilsa qancha qoladi?",
            "40 o‘quvchi masalasida nima uchun avval qiz va o‘g‘il bolalar sonini alohida topdik?"
          ],
          commonErrors: [
            ["4/9 = 18 000 so‘m masalasida 18 000 × 4/9 hisoblash", "1-slaydda Bar Model bilan 18 000 ÷ 4 × 9 ekanini ko‘rsatish."],
            ["Sharbat masalasida 1 1/2 ni 4 ga ko‘paytirishda xato qilish", "4-slaydda 4 × 3/2 = 6 l ekanini ko‘rsatish."]
          ],
          homework: ["1. 87-betdagi masalalardan 2 tasini Bar Model chizib yechish.", "2. 3/5 qismi 24 kg bo‘lgan qopning umumiy og‘irligini topish."]
        },
        ru: {
          sectionTitle: "Глава 3 • Тема 11",
          title: "11. Текстовые задачи на дроби",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся решают многошаговые текстовые задачи с дробями (нахождение целого по части 4/9 = 18 000 сумов, путь, доли) с помощью Bar Model.",
          tips: "Начните с задачи о кошельке Акмаля (4/9 = 18 000 сумов), затем разберите 270 груш, 32 км, 4 банки сока, стр. 87 и 40 учеников.",
          stages: [
            { stage: "1. Введение: нахождение целого по его дроби", time: "5 мин", teacher: "На Bar Model показывает: 4 части = 18 000 → 1 часть = 4 500 → 9 частей = 40 500.", student: "Усваивает деление на числитель и умножение на знаменатель.", visualAction: "На 1-м слайде изучить Bar Model.", activity: "Целое по части." },
            { stage: "2. Задачи про 270 груш и 32 км", time: "15 мин", teacher: "Пошагово разбирает задачи слайдов 2–3.", student: "Составляет план решения в несколько шагов.", visualAction: "На слайдах 2–3 открыть шаги.", activity: "Многошаговые задачи." },
            { stage: "3. Банки с соком, стр. 87 и плавание", time: "15 мин", teacher: "Проводит разбор слайдов 4–6 и задачи о 40 учениках в парах.", student: "Находит доли мальчиков и девочек отдельно.", visualAction: "На слайдах 4–6 проверить ответы.", activity: "Задачи учебника (стр. 87)." },
            { stage: "4. Тест и итог", time: "10 мин", teacher: "Проводит тест из 3 вопросов на 7-м слайде.", student: "Отвечает на вопросы теста.", visualAction: "На 7-м слайде проверить баллы.", activity: "Тест и итог." }
          ],
          guidingQuestions: [
            "Как найти всю сумму, если 4/9 её равны 18 000 сумов?",
            "Как найти остаток пути в задаче про 32 км?",
            "Почему в задаче о 40 учениках сначала нашли число девочек и мальчиков?"
          ],
          commonErrors: [
            ["Умножение 18 000 на 4/9 вместо 18 000 ÷ 4 × 9", "Показать 4 равные доли на Bar Model 1-го слайда."],
            ["Ошибка при умножении 4 × 1 1/2", "Разобрать 4 × 3/2 = 6 л на 4-м слайде."]
          ],
          homework: ["1. Решить 2 задачи со стр. 87 со схемой Bar Model.", "2. Найти массу мешка, если 3/5 его составляют 24 кг."]
        }
      }
    },
    {
      id: "lesson-5-fractions",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "fractions",
      chapterKey: "g5-ch2",
      lessonUrl: null,
      branch: "algebra",
      duration: 45,
      visualEnv: "fractionRem",
      visualTool: "Scratch",
      formula: "\\frac{m}{n} \\text{ (qalǵan bólim)}",
      i18n: {
        kaa: {
          sectionTitle: "2-bólim: Ápiwayı bólshekler",
          title: "Qalǵan bólimniń bólimin tabıw",
          author: "5-klass sabaqlıq bazası • Scratch",
          objective: "Oqıwshılar pútinniń bir bólimi alınǵannan keyin qalǵan bólimdi ($1 - \\frac{a}{b}$) hám sol qalǵan bólimniń bólimin tabıwdı Scratch sızba modeli arqalı meńgeredi.",
          tips: "Pútin lenta (bar model) dı eki basqıshta kesip kórsetiw oqıwshılardıń «pútinniń bólimi» menen «qalǵannıń bólimin» aljastırıwınıń aldın aladı.",
          stages: [
            {
              stage: "1. Problemalıq jaǵday (5 min)",
              time: "5 min",
              teacher: "«60 betlik kitaptıń $\\frac{1}{3}$ bólimi oqıldı, qalǵanınıń $\\frac{1}{2}$ bólimi oqılsa neshe bet qaladı?» máselesin qoyadı.",
              student: "Dáslepki boljamların aytadı, qaysı sandan $\\frac{1}{2}$ alınǵanın talqılaydı.",
              visualAction: "Scratch sahnasında 60 birlik uzınlıqtaǵı lenta spraytın shıǵarıw.",
              activity: "Kitap betleri máselesi hám Scratch lenta modeli."
            },
            {
              stage: "2. Vizual izertlew (Scratch) (15 min)",
              time: "15 min",
              teacher: "Scratch ta 1-bólimdi ($\\frac{1}{3}$) kesip taslap, tek qalǵan bólimdi jańa pútin sıpatında bóliwdi kórsetedi.",
              student: "Qalǵan bólim ($60 - 20 = 40$) ekinshi qádem ushın jańa tiykar bolatuǵının kóredi.",
              visualAction: "Scratch ta «Variables» arqalı 1-bólim hám qalǵan bólim reńlerin ajıratıp sızıw.",
              activity: "Qalǵan bólimdi jańa pútin sıpatında Scratch ta vizual bóliw."
            },
            {
              stage: "3. Ámeliy bekkemlew (15 min)",
              time: "15 min",
              teacher: "Hár túrli pútin hám bólshekler menen 3 másele sheshiwdi shólkemlestiredi.",
              student: "Lenta sızbasın sızıp, dáslep qalǵan bólimdi, keyin onıń bólshegin esaplaydı.",
              visualAction: "Scratch slayderlerinde pútin sandı ózgertip, qalǵan úlesti tekseriw.",
              activity: "2 qádemli bólshek máselelerin sheshiw."
            },
            {
              stage: "4. Diagnostika hám úyge tapsırma (10 min)",
              time: "10 min",
              teacher: "Qáte sheshim menen durıs sheshimdi salıstırıp, úyge tapsırma beredi.",
              student: "Qısqa sorawlarǵa juwap beredi.",
              visualAction: "Scratch mini-testinde durıs bólimdi tańlaw.",
              activity: "Diagnostika hám úyge tapsırma."
            }
          ],
          guidingQuestions: [
            "Ekinshi bólshek barlıq pútinnen alına ma yamasa qalǵan bólimnen be?",
            "Pútinnen $\\frac{a}{b}$ bólimi alınsa, qalǵan bólim neshege teń?",
            "Scratch lentasında qaysı reńli bólim ekinshi ámelge tiykar boldı?"
          ],
          commonErrors: [
            ["Ekinshi bólshekti de baslanǵısh pútin sannan esaplaw", "Scratch lentasında 1-kesilgen bólimdi óshirip, tek qalǵan bólimdi qaldırıp kórsetiw."],
            ["Bólimge kóbeytip, alımǵa bóliw", "Bólim — neshe teń bólekke bólingenin kórsetiwin lenta bóliniwinde kórsetiw."]
          ],
          homework: [
            "1. 120 km joldıń $\\frac{1}{4}$ bólimi, keyin qalǵanınıń $\\frac{2}{3}$ bólimi júrildi. Neshe km qaldı?",
            "2. Scratch ta óz máselesi ushın lenta bóliw sxemasın dúzip keliw."
          ]
        },
        uz: {
          sectionTitle: "2-bo‘lim: Oddiy kasrlar",
          title: "Qolgan qismning qismini topish",
          author: "5-sinf darslik bazasi • Scratch",
          objective: "O‘quvchilar butunning bir qismi olingandan so‘ng qolgan qismni ($1 - \\frac{a}{b}$) va o‘sha qolgan qismning kasrini topishni Scratch lenta modeli orqali o‘rganadilar.",
          tips: "Butun lentani (bar model) ikki bosqichda kesib ko‘rsatish «butunning qismi» va «qolganning qismi» tushunchalarini ajratishga yordam beradi.",
          stages: [
            {
              stage: "1. Muammoli vaziyat (5 daq)",
              time: "5 daq",
              teacher: "«60 betlik kitobning $\\frac{1}{3}$ qismi, so‘ngra qolganining $\\frac{1}{2}$ qismi o‘qildi. Necha bet qoldi?» masalasini qo‘yadi.",
              student: "Dastlabki taxminlarini aytadi, $\\frac{1}{2}$ qaysi sondan olinishini muhokama qiladi.",
              visualAction: "Scratch sahnasida 60 birlik uzunlikdagi lenta spraytini chiqarish.",
              activity: "Kitob betlari masalasi va Scratch lenta modeli."
            },
            {
              stage: "2. Vizual tadqiqot (Scratch) (15 daq)",
              time: "15 daq",
              teacher: "Scratch da 1-qismni ($\\frac{1}{3}$) kesib tashlab, faqat qolgan qismni yangi butun sifatida bo‘lishni ko‘rsatadi.",
              student: "Qolgan qism ($60 - 20 = 40$) ikkinchi qadam uchun yangi asos bo‘lishini ko‘radi.",
              visualAction: "Scratch da «Variables» yordamida 1-qism va qolgan qism ranglarini ajratib chizish.",
              activity: "Qolgan qismni Scratch da alohida bo‘lish."
            },
            {
              stage: "3. Amaliy mustahkamlash (15 daq)",
              time: "15 daq",
              teacher: "Turli butun sonlar va kasrlar bilan 3 ta masala yechishni tashkil etadi.",
              student: "Lenta chizmasini chizib, avval qolgan qismni, keyin uning kasrini hisoblaydi.",
              visualAction: "Scratch slayderlarida butun sonni o‘zgartirib, qolgan ulushni tekshirish.",
              activity: "2 bosqichli kasr masalalarini yechish."
            },
            {
              stage: "4. Diagnostika va uyga vazifa (10 daq)",
              time: "10 daq",
              teacher: "Xato yechim bilan to‘g‘ri yechimni taqqoslab, uyga vazifa beradi.",
              student: "Nazorat savollariga javob beradi.",
              visualAction: "Scratch mini-testida to‘g‘ri ulushni tanlash.",
              activity: "Diagnostika va uyga vazifa."
            }
          ],
          guidingQuestions: [
            "Ikkinchi kasr butun sondan olinadimi yoki qolgan qismdanmi?",
            "Butundan $\\frac{a}{b}$ qismi olinsa, qancha qismi qoladi?",
            "Scratch lentasida qaysi rangli bo‘lak ikkinchi amalga asos bo‘ldi?"
          ],
          commonErrors: [
            ["Ikkinchi kasrni ham boshlang‘ich butun sondan hisoblash", "Scratch lentasida 1-kesilgan qismni yashirib, faqat qolgan bo‘lakni ko‘rsatish."],
            ["Maxrajga ko‘paytirib, suratga bo‘lish", "Maxraj — nechta teng bo‘lakka bo‘linishini lenta bo‘linishida ko‘rsatish."]
          ],
          homework: [
            "1. 120 km yo‘lning $\\frac{1}{4}$ qismi, so‘ngra qolganining $\\frac{2}{3}$ qismi yurildi. Necha km qoldi?",
            "2. Scratch da o‘z masalasi uchun lenta bo‘lish modelini chizib kelish."
          ]
        },
        ru: {
          sectionTitle: "Раздел 2: Обыкновенные дроби",
          title: "Нахождение дроби от оставшейся части",
          author: "База учебника 5 класса • Scratch",
          objective: "Учащиеся научатся находить остаток целого ($1 - \\frac{a}{b}$) и дробь от остатка с помощью полосковой модели (bar model) в Scratch.",
          tips: "Разделение ленты на два шага в Scratch предупреждает смешение «дроби от всего целого» и «дроби от остатка».",
          stages: [
            {
              stage: "1. Проблемная ситуация (5 мин)",
              time: "5 мин",
              teacher: "Ставит задачу: «Прочитали $\\frac{1}{3}$ книги из 60 страниц, затем $\\frac{1}{2}$ остатка. Сколько страниц осталось?».",
              student: "Высказывает предположения, обсуждает, от какого числа брать $\\frac{1}{2}$.",
              visualAction: "Вывести на сцену Scratch полоску длиной 60 единиц.",
              activity: "Разбор задачи о книге и модель полоски в Scratch."
            },
            {
              stage: "2. Визуальное исследование (Scratch) (15 мин)",
              time: "15 мин",
              teacher: "Отрезает в Scratch первую долю ($\\frac{1}{3}$) и делит оставшийся отрезок как новое целое.",
              student: "Видит, что остаток ($60 - 20 = 40$) становится основой для второго действия.",
              visualAction: "Через «Variables» в Scratch раскрасить первую часть, вторую часть и итоговый остаток.",
              activity: "Визуальное выделение остатка в Scratch."
            },
            {
              stage: "3. Практикум (15 мин)",
              time: "15 мин",
              teacher: "Организует решение 3 задач с разными дробями.",
              student: "Рисует схему-ленту и вычисляет ответ в два шага.",
              visualAction: "Менять исходное число ползунком в Scratch и проверять остаток.",
              activity: "Решение двухшаговых задач на дроби."
            },
            {
              stage: "4. Диагностика и домашнее задание (10 мин)",
              time: "10 мин",
              teacher: "Разбирает типичную ошибку и задаёт домашнюю работу.",
              student: "Отвечает на вопросы экспресс-теста.",
              visualAction: "Выбрать верную долю в мини-тесте Scratch.",
              activity: "Диагностика и домашнее задание."
            }
          ],
          guidingQuestions: [
            "Вторая дробь берётся от всего целого или от оставшейся части?",
            "Какая часть остаётся, если из целого взяли $\\frac{a}{b}$?",
            "Какой цветной фрагмент на ленте Scratch стал базой для второго шага?"
          ],
          commonErrors: [
            ["Вычисление второй дроби от исходного целого", "Скрывать первую отрезанную часть на ленте Scratch, оставляя только остаток."],
            ["Умножение на знаменатель вместо деления", "Показать деление ленты на число равных долей (знаменатель)."]
          ],
          homework: [
            "1. Прошли $\\frac{1}{4}$ пути длиной 120 км, затем $\\frac{2}{3}$ остатка. Сколько км осталось?",
            "2. Построить полосковую схему для своей задачи в Scratch."
          ]
        }
      }
    },
    {
      id: "g5-b4-t1",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch4-t1",
      chapterKey: "g5-ch3",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/Úshmúyeshliktiń maydanı/g5_b1_ushmuyeshliktin_ultani_ham_biyikligi.html",
      branch: "geometry",
      duration: 45,
      visualEnv: "triangleArea",
      visualTool: "4-bap • Interaktiv HTML",
      formula: "h \\perp a",
      i18n: {
        kaa: {
          sectionTitle: "4-bap • 1-tema",
          title: "1. Úshmúyeshliktiń ultanı hám biyikligi",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar úshmúyeshliktiń qálegen tárepin ultan dep alıwdı hám oǵan qarsı jatqan tóbeden $90^{\\circ}$ tik múyesh astında túsirilgen kesindi — biyiklikti (súyir, tik hám keń múyeshli úshmúyeshliklerde) anıq tabıwdı úyrenedi.",
          tips: "3-slaydtaǵı interaktiv Canvas laboratoriyasında úshmúyeshlik túrin (súyir, tik, keń múyeshli) ózgertip, keń múyeshli úshmúyeshlikte biyiklik ultannıń dawamına sırtqa túsiwin kórsetiń.",
          stages: [
            { stage: "1. Kirisiw hám túsindiriw (1–2-slayd)", time: "8 min", teacher: "Ultan hám oǵan perpendikulyar ($90^{\\circ}$) túsirilgen biyiklik túsinigin SVG sızılmalarda túsindiredi.", student: "Hár bir úshmúyeshlikte 3 ultan hám 3 sáykes biyiklik bar ekenin biledi.", visualAction: "1–2-slaydlarda qádemlik animaciyalardı ashıw.", activity: "Ultan hám biyiklik baylanısı." },
            { stage: "2. Interaktiv laboratoriya (3-slayd)", time: "12 min", teacher: "Súyir, tik hám keń múyeshli úshmúyeshliklerde biyikliktiń jaylasıwın salıstıradı.", student: "Ultandı tańlap, tik múyeshli úshmúyeshlikte katetler, keń múyeshlide sırtqı biyiklik bolıwın baqlaydı.", visualAction: "3-slaydta `triCanvas` túymelerin sınap kóriw.", activity: "Vizual izertlew." },
            { stage: "3. Sabaqlıq tapsırmaları hám juplıq jumıs (4–6-slayd)", time: "15 min", teacher: "$\\triangle EFG$ hám 6 túrli ultan/biyiklik jupların topar menen talqılaydı.", student: "4–5-slaydlarda durıs juwaptı tańlaydı, 6-slaydta ámeliy máseleni sheshedi.", visualAction: "4–6-slaydlarda juwaplardı tekseriw.", activity: "Ámeliy shınıǵıwlar." },
            { stage: "4. «Ultan hám Biyiklik Mergeni» oyını hám test (7–8-slayd)", time: "10 min", teacher: "7-slaydtaǵı tezlik oyının hám 8-slaydtaǵı 3 sorawlıq testti ótkeredi.", student: "Sáykes biyiklikti tez tabadı hám test ballın tekseredi.", visualAction: "7–8-slaydlarda ball jıynaw.", activity: "Oyın hám juwmaqlawshı test." }
          ],
          guidingQuestions: [
            "Úshmúyeshliktiń biyikligi ultanǵa qanday múyesh astında túsiriledi?",
            "Tik múyeshli úshmúyeshlikte biyiklik qayerde jaylasadı?",
            "Qashan úshmúyeshliktiń biyikligi onıń sırtına túsedi?"
          ],
          commonErrors: [
            ["Biyiklikti qaptal tárep penen yamasa qıya kesindi menen aljastırıw", "3-slaydta $90^{\\circ}$ tik múyesh belgisin kórsetiw."],
            ["Keń múyeshli úshmúyeshlikte ultannıń dawamına túsirilgen biyiklikti tán almaw", "3-slaydta ultan dawamın punktir sızıq penen kórsetiw."]
          ],
          homework: [
            "1. Dápterge súyir, tik hám keń múyeshli úshmúyeshlik sızıp, hárbiriniń biyikligin kórsetiw.",
            "2. Sabaqlıqtaǵı $\\triangle PQR$ sızılması boyınsha úsh ultanǵa sáykes úsh biyiklikti jazıp keliw."
          ]
        },
        uz: {
          sectionTitle: "4-bob • 1-mavzu",
          title: "1. Uchburchakning asosi va balandligi",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar uchburchakning istalgan tomonini asos deb olishni va unga qarshi uchdan $90^{\\circ}$ to‘g‘ri burchak ostida tushirilgan kesma — balandlikni (o‘tkir, to‘g‘ri va o‘tmas burchakli uchburchaklarda) to‘g‘ri aniqlashni o‘rganadilar.",
          tips: "3-slayddagi interaktiv Canvas laboratoriyasida uchburchak turini o‘zgartirib, o‘tmas burchakli uchburchakda balandlik asosning davomiga tashqariga tushishini ko‘rsating.",
          stages: [
            { stage: "1. Kirish va tushuntirish (1–2-slayd)", time: "8 daq", teacher: "Asos va unga perpendikulyar ($90^{\\circ}$) tushirilgan balandlik tushunchasini tushuntiradi.", student: "Har bir uchburchakda 3 ta asos va 3 ta mos balandlik borligini tushunadi.", visualAction: "1–2-slaydlarda bosqichli chizmalarni ochish.", activity: "Asos va balandlik bog‘liqligi." },
            { stage: "2. Interaktiv laboratoriya (3-slayd)", time: "12 daq", teacher: "O‘tkir, to‘g‘ri va o‘tmas burchakli uchburchaklarda balandlik joylashuvini taqqoslaydi.", student: "To‘g‘ri burchakli uchburchakda katet, o‘tmas burchaklida tashqi balandlik bo‘lishini kuzatadi.", visualAction: "3-slaydda Canvas tugmalarini sinab ko‘rish.", activity: "Vizual tadqiqot." },
            { stage: "3. Darslik mashqlari va juftlik ishi (4–6-slayd)", time: "15 daq", teacher: "$\\triangle EFG$ va 6 xil asos/balandlik juftliklarini muhokama qiladi.", student: "4–5-slaydlarda to‘g‘ri javobni tanlaydi, 6-slaydda amaliy masalani yechadi.", visualAction: "4–6-slaydlarda javoblarni tekshirish.", activity: "Amaliy mashqlar." },
            { stage: "4. O‘yin va yakuniy test (7–8-slayd)", time: "10 daq", teacher: "7-slayddagi tezkor o‘yin va 8-slayddagi 3 savolli testni o‘tkazadi.", student: "Mos balandlikni tez topadi va test ballini tekshiradi.", visualAction: "7–8-slaydlarda ball to‘plash.", activity: "O‘yin va test." }
          ],
          guidingQuestions: [
            "Uchburchakning balandligi asosga qanday burchak ostida tushiriladi?",
            "To‘g‘ri burchakli uchburchakda balandlik qayerda joylashadi?",
            "Qachon uchburchakning balandligi uning tashqarisiga tushadi?"
          ],
          commonErrors: [
            ["Balandlikni yon tomon yoki qiya kesma bilan adashtirish", "3-slaydda $90^{\\circ}$ to‘g‘ri burchak belgisini ko‘rsatish."],
            ["O‘tmas burchakli uchburchakda asosning davomiga tushgan balandlikni payqamaslik", "3-slaydda asos davomini punktir chiziq bilan ko‘rsatish."]
          ],
          homework: [
            "1. Daftarga o‘tkir, to‘g‘ri va o‘tmas burchakli uchburchak chizib, balandliklarini belgilash.",
            "2. Darslikdagi $\\triangle PQR$ chizmasi bo‘yicha 3 ta asosga mos 3 ta balandlikni yozish."
          ]
        },
        ru: {
          sectionTitle: "Глава 4 • Тема 1",
          title: "1. Основание и высота треугольника",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся учатся выбирать любую сторону треугольника в качестве основания и правильно находить соответствующую высоту под углом $90^{\\circ}$ (в остроугольном, прямоугольном и тупоугольном треугольниках).",
          tips: "В интерактивной Canvas-лаборатории на 3-м слайде меняйте тип треугольника и покажите, что в тупоугольном треугольнике высота падает на продолжение основания снаружи.",
          stages: [
            { stage: "1. Введение и объяснение (слайды 1–2)", time: "8 мин", teacher: "Объясняет понятия основания и перпендикулярной ($90^{\\circ}$) высоты.", student: "Понимает, что у каждого треугольника 3 основания и 3 высоты.", visualAction: "На слайдах 1–2 открыть пошаговые схемы.", activity: "Связь основания и высоты." },
            { stage: "2. Интерактивная лаборатория (слайд 3)", time: "12 мин", teacher: "Сравнивает положение высоты в разных типах треугольников.", student: "Наблюдает за катетом-высотой и внешней высотой.", visualAction: "На 3-м слайде переключать режимы Canvas.", activity: "Визуальное исследование." },
            { stage: "3. Задания учебника и работа в парах (слайды 4–6)", time: "15 мин", teacher: "Разбирает $\\triangle EFG$ и 6 пар основание/высота.", student: "Выбирает верную высоту на слайдах 4–5 и решает задачу на 6-м.", visualAction: "Проверить ответы на слайдах 4–6.", activity: "Практические задания." },
            { stage: "4. Игра и итоговый тест (слайды 7–8)", time: "10 мин", teacher: "Проводит мини-игру (слайд 7) и тест из 3 вопросов (слайд 8).", student: "Быстро определяет высоту и проверяет результат.", visualAction: "Набрать баллы на слайдах 7–8.", activity: "Игра и тест." }
          ],
          guidingQuestions: [
            "Под каким углом высота треугольника проводится к основанию?",
            "Где располагается высота в прямоугольном треугольнике?",
            "Когда высота оказывается за пределами треугольника?"
          ],
          commonErrors: [
            ["Путаница между высотой и боковой стороной", "Показать на 3-м слайде прямой угол $90^{\\circ}$."],
            ["Непринятие внешней высоты в тупоугольном треугольнике", "Показать пунктирное продолжение основания на 3-м слайде."]
          ],
          homework: [
            "1. Начертить остроугольный, прямоугольный и тупоугольный треугольники и провести высоты.",
            "2. По рисунку $\\triangle PQR$ из учебника выписать три пары «основание — высота»."
          ]
        }
      }
    },
    {
      id: "g5-b4-t2",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ch4-t2",
      chapterKey: "g5-ch3",
      lessonUrl: "./modules/kaa-sabaq/lessons/5-klass/Úshmúyeshliktiń maydanı/g5_b1_ushmuyeshliktin_maydanı.html",
      branch: "geometry",
      duration: 45,
      visualEnv: "triangleArea",
      visualTool: "4-bap • Interaktiv HTML",
      formula: "S = \\frac{1}{2} \\cdot a \\cdot h",
      i18n: {
        kaa: {
          sectionTitle: "4-bap • 2-tema",
          title: "2. Úshmúyeshliktiń maydanın tabıw",
          author: "5-klass sabaqlıq • 1-bólim",
          objective: "Oqıwshılar úshmúyeshlik sáykes tuwrı tórtmúyeshliktiń yarımı ekenin vizual túrde kórip, $S = \\frac{1}{2} \\cdot a \\cdot h$ formulasın qollanıwdı hám quramalı bóleklerdiń maydanın esaplawdı úyrenedi.",
          tips: "3-slaydtaǵı Canvas laboratoriyasında ultan ($a$) hám biyiklik ($h$) slayderlerin ózgertip, úshmúyeshlik maydanı hámiyshe sırtqı tuwrı tórtmúyeshliktiń teń yarımı bolıwın kórsetiń.",
          stages: [
            { stage: "1. Kirisiw: Tuwrı tórtmúyeshlikten formula shıǵarıw (1–2-slayd)", time: "8 min", teacher: "Tuwrı tórtmúyeshlik maydanınıń ($a \\cdot h$) yarımı retinde $S = \\frac{1}{2} \\cdot a \\cdot h$ formulasın túsindiredi.", student: "Ne ushın $\\frac{1}{2}$ ge kóbeytiletuǵının túsinedi hám 2-slaydta qádemlerdi kóredi.", visualAction: "1–2-slaydlarda diagonal hám úshmúyeshlik bóleklerin baqlaw.", activity: "Formulanıń kelip shıǵıwı." },
            { stage: "2. Interaktiv Canvas laboratoriya (3-slayd)", time: "12 min", teacher: "$a$ hám $h$ slayderlerin ózgertip, tuwrı tórtmúyeshlik hám úshmúyeshlik maydanların salıstıradı.", student: "Slayderler arqalı $S_{\\text{tuwrı}} = a \\cdot h$ hám $S_{\\triangle} = \\frac{1}{2}ah$ mánislerin tekseredi.", visualAction: "3-slaydta `baseSlider` hám `heightSlider` menen islew.", activity: "Dinamikalıq esaplaw." },
            { stage: "3. Sabaqlıq tapsırmaları hám ámeliy másele (4–6-slayd)", time: "15 min", teacher: "1a, 1b, 1c tapsırmaların, 6 shınıǵıwdı hám kóshirilgen bólekler máselesin talqılaydı.", student: "Tik múyeshli hám keń múyeshli úshmúyeshlikler maydanın esaplaydı.", visualAction: "4–6-slaydlarda juwaplardı ashıp tekseriw.", activity: "Tapsırmalar hám máseleler." },
            { stage: "4. «Maydan Merganı» oyını hám test (7–8-slayd)", time: "10 min", teacher: "7-slaydtaǵı tezlik oyının hám 8-slaydtaǵı 3 sorawlıq testti ótkeredi.", student: "Berilgen $a, h$ boyınsha maydandı tez esaplaydı hám testti tapsıradı.", visualAction: "7–8-slaydlarda nátiyjeni tekseriw.", activity: "Oyın hám juwmaqlawshı test." }
          ],
          guidingQuestions: [
            "Úshmúyeshliktiń maydanı ne ushın $a \\cdot h$ emes, al $\\frac{1}{2} \\cdot a \\cdot h$ boladı?",
            "Tik múyeshli úshmúyeshlikte katetler berilse maydandı qalay tabamız?",
            "Maydanı $24$ sm², ultanı $8$ sm bolǵan úshmúyeshliktiń biyikligi neshe sm?"
          ],
          commonErrors: [
            ["Maydandı tabıwda 2 ge bóliwdi umıtıp qalıw ($S = a \\cdot h$)", "3-slaydtaǵı eki bólekli tuwrı tórtmúyeshlikti kórsetiw."],
            ["Ultanǵa sáykes kelmeytuǵın qaptal tárepti $h$ ornına qollanıw", "4c mısalında keń múyeshli úshmúyeshliktiń sırtqı biyikligin kórsetiw."]
          ],
          homework: [
            "1. Ultanı $14$ sm, biyikligi $9$ sm bolǵan úshmúyeshlik maydanın tabıw.",
            "2. Katetleri $6$ sm hám $8$ sm bolǵan tik múyeshli úshmúyeshlik sızıp, maydanın esaplaw."
          ]
        },
        uz: {
          sectionTitle: "4-bob • 2-mavzu",
          title: "2. Uchburchakning yuzini topish",
          author: "5-sinf darslik • 1-qism",
          objective: "O‘quvchilar uchburchak mos to‘g‘ri to‘rtburchakning yarmi ekanini vizual ko‘rib, $S = \\frac{1}{2} \\cdot a \\cdot h$ formulasini qo‘llashni va murakkab bo‘laklar yuzini hisoblashni o‘rganadilar.",
          tips: "3-slayddagi Canvas laboratoriyasida asos ($a$) va balandlik ($h$) slayderlarini o‘zgartirib, uchburchak yuzi doimo to‘g‘ri to‘rtburchak yuzining yarmi ekanini ko‘rsating.",
          stages: [
            { stage: "1. Kirish: Formulani keltirib chiqarish (1–2-slayd)", time: "8 daq", teacher: "To‘g‘ri to‘rtburchak yuzining ($a \\cdot h$) yarmi sifatida $S = \\frac{1}{2} \\cdot a \\cdot h$ formulasini tushuntiradi.", student: "Nega $\\frac{1}{2}$ ga ko‘paytirilishini tushunadi va 2-slaydda qadamlarni ko‘radi.", visualAction: "1–2-slaydlarda diagonal va qismlarni kuzatish.", activity: "Formulaning kelib chiqishi." },
            { stage: "2. Interaktiv Canvas laboratoriya (3-slayd)", time: "12 daq", teacher: "$a$ va $h$ slayderlarini o‘zgartirib, yuzalarni taqqoslaydi.", student: "Slayderlar orqali $S_{\\text{to‘rtburchak}}$ va $S_{\\triangle}$ ni tekshiradi.", visualAction: "3-slaydda slayderlar bilan ishlash.", activity: "Dinamik hisoblash." },
            { stage: "3. Darslik mashqlari va amaliy masala (4–6-slayd)", time: "15 daq", teacher: "1a, 1b, 1c mashqlarini, 6 ta misolni va 6-slayddagi masalani muhokama qiladi.", student: "To‘g‘ri va o‘tmas burchakli uchburchaklar yuzini hisoblaydi.", visualAction: "4–6-slaydlarda javoblarni ochib tekshirish.", activity: "Mashqlar va masalalar." },
            { stage: "4. «Yuza Mergani» o‘yini va test (7–8-slayd)", time: "10 daq", teacher: "7-slayddagi tezkor o‘yin va 8-slayddagi 3 savolli testni o‘tkazadi.", student: "Berilgan $a, h$ bo‘yicha yuzani tez hisoblaydi va testni topshiradi.", visualAction: "7–8-slaydlarda natijani tekshirish.", activity: "O‘yin va yakuniy test." }
          ],
          guidingQuestions: [
            "Uchburchakning yuzi nima uchun $a \\cdot h$ emas, balki $\\frac{1}{2} \\cdot a \\cdot h$ ga teng?",
            "To‘g‘ri burchakli uchburchakda katetlar berilsa, yuzani qanday topamiz?",
            "Yuzi $24$ sm², asosi $8$ sm bo‘lgan uchburchakning balandligi necha sm?"
          ],
          commonErrors: [
            ["Yuzani topishda 2 ga bo‘lishni unutish ($S = a \\cdot h$)", "3-slayddagi ikkiga bo‘lingan to‘g‘ri to‘rtburchakni ko‘rsatish."],
            ["Balandlik o‘rniga yon tomon uzunligini qo‘yish", "4c misolida o‘tmas burchakli uchburchakning tashqi balandligini ko‘rsatish."]
          ],
          homework: [
            "1. Asosi $14$ sm, balandligi $9$ sm bo‘lgan uchburchak yuzini topish.",
            "2. Katetlari $6$ sm va $8$ sm bo‘lgan to‘g‘ri burchakli uchburchak chizib, yuzini hisoblash."
          ]
        },
        ru: {
          sectionTitle: "Глава 4 • Тема 2",
          title: "2. Нахождение площади треугольника",
          author: "Учебник 5 класса • 1-я часть",
          objective: "Учащиеся наглядно видят, что треугольник равен половине соответствующего прямоугольника, осваивают формулу $S = \\frac{1}{2} \\cdot a \\cdot h$ и вычисляют площади составных фигур.",
          tips: "В Canvas-лаборатории на 3-м слайде меняйте ползунки основания ($a$) и высоты ($h$), показывая, что площадь треугольника всегда равна половине прямоугольника.",
          stages: [
            { stage: "1. Введение: вывод формулы (слайды 1–2)", time: "8 мин", teacher: "Объясняет $S = \\frac{1}{2} \\cdot a \\cdot h$ как половину площади прямоугольника ($a \\cdot h$).", student: "Понимает множитель $\\frac{1}{2}$ и разбирает шаги на 2-м слайде.", visualAction: "Изучить диагональ и части на слайдах 1–2.", activity: "Вывод формулы." },
            { stage: "2. Интерактивная Canvas-лаборатория (слайд 3)", time: "12 мин", teacher: "Меняет $a$ и $h$, сравнивая площади прямоугольника и треугольника.", student: "Проверяет значения $S_{\\text{прям}}$ и $S_{\\triangle}$ ползунками.", visualAction: "Работать со слайдерами на 3-м слайде.", activity: "Динамический расчёт." },
            { stage: "3. Задания учебника и практика (слайды 4–6)", time: "15 мин", teacher: "Разбирает 1a, 1b, 1c, 6 примеров и задачу 6-го слайда.", student: "Вычисляет площади прямоугольных и тупоугольных треугольников.", visualAction: "Открыть ответы на слайдах 4–6.", activity: "Упражнения и задачи." },
            { stage: "4. Игра и итоговый тест (слайды 7–8)", time: "10 мин", teacher: "Проводит мини-игру (слайд 7) и тест из 3 вопросов (слайд 8).", student: "Быстро находит площадь по $a$ и $h$ и проходит тест.", visualAction: "Проверить баллы на слайдах 7–8.", activity: "Игра и тест." }
          ],
          guidingQuestions: [
            "Почему площадь треугольника равна $\\frac{1}{2} \\cdot a \\cdot h$, а не $a \\cdot h$?",
            "Как найти площадь прямоугольного треугольника по его катетам?",
            "Чему равна высота треугольника площадью $24$ см² с основанием $8$ см?"
          ],
          commonErrors: [
            ["Забывание деления на 2 ($S = a \\cdot h$)", "Показать на 3-м слайде прямоугольник из двух треугольников."],
            ["Использование боковой стороны вместо высоты", "Разобрать внешнюю высоту в задаче 4c."]
          ],
          homework: [
            "1. Найти площадь треугольника с основанием $14$ см и высотой $9$ см.",
            "2. Начертить прямоугольный треугольник с катетами $6$ см и $8$ см и вычислить его площадь."
          ]
        }
      }
    },
    {
      id: "lesson-5-triangle-area",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "triangle-area",
      chapterKey: "g5-ch3",
      lessonUrl: null,
      branch: "geometry",
      duration: 45,
      visualEnv: "triangleArea",
      visualTool: "GeoGebra",
      formula: "S = \\frac{1}{2} \\cdot a \\cdot h",
      i18n: {
        kaa: {
          sectionTitle: "3-bólim: Úshmúyeshliktiń maydanı",
          title: "Úshmúyeshlik maydanı hám oǵan sáykes tuwrı tórtmúyeshlik",
          author: "5-klass sabaqlıq bazası • GeoGebra",
          objective: "Oqıwshılar úshmúyeshlikti sáykes tuwrı tórtmúyeshliktiń yarımı sıpatında GeoGebra da dinamikalıq túrde kórip, $S = \\frac{1}{2}ah$ formulasın shıǵaradı.",
          tips: "GeoGebra da úshmúyeshliktiń joqarı tóbesin parallel sızıq boylap jıljıtqanda da maydanı ózgermesten tuwrı tórtmúyeshliktiń yarımı bolıp qalıwın kórsetiw áhmiyetli.",
          stages: [
            {
              stage: "1. Motivaciya (5 min)",
              time: "5 min",
              teacher: "Tuwrı tórtmúyeshlik maydanın ($S = a \\cdot b$) esletip, onı diagonal boylap ekige bólsek ne payda bolıwın soraydı.",
              student: "Eki teń tik múyeshli úshmúyeshlik payda bolıwın aytadı.",
              visualAction: "GeoGebra da $a \\times h$ tuwrı tórtmúyeshligin hám onıń diagonalın sızıw.",
              activity: "Tuwrı tórtmúyeshlikti ekige bóliw hám GeoGebra modeli."
            },
            {
              stage: "2. Vizual izertlew (GeoGebra) (15 min)",
              time: "15 min",
              teacher: "GeoGebra da joqarı tóbeni jıljıtıp, súyir hám keń múyeshli úshmúyeshlikler de sáykes tuwrı tórtmúyeshliktiń yarımı ekenin kórsetedi.",
              student: "Tiykar $a$ hám biyiklik $h$ ózgermese, maydannıń turaqlı bolıwın baqlaydı.",
              visualAction: "GeoGebra da «Polygon» hám «Slider» ($a, h$) arqalı úshmúyeshlik hám sırtqı tuwrı tórtmúyeshlik maydanların salıstırıw.",
              activity: "Dinamikalıq úshmúyeshlik hám sáykes tuwrı tórtmúyeshlik maydanın izertlew."
            },
            {
              stage: "3. Formula hám esaplawlar (15 min)",
              time: "15 min",
              teacher: "$S = \\frac{a \\cdot h}{2}$ formulasın jazıp, hár túrli $a$ hám $h$ mánislerine máseleler beredi.",
              student: "Tiykar hám biyiklikti anıqlap, maydandı esaplaydı.",
              visualAction: "GeoGebra da «Area» ásbabı menen óz esaplawın tekseriw.",
              activity: "Formulanı qollanıw hám GeoGebra «Area» tekseriwi."
            },
            {
              stage: "4. Diagnostika hám úyge tapsırma (10 min)",
              time: "10 min",
              teacher: "Biyiklik sırtqa túsetuǵın keń múyeshli úshmúyeshlikti sorap, úyge tapsırma beredi.",
              student: "Biyiklikti kórsetedi hám tapsırmanı jazıp aladı.",
              visualAction: "GeoGebra da biyiklikti sırtqa shıǵarıp tekseriw.",
              activity: "Ekspress-soraw hám úyge tapsırma."
            }
          ],
          guidingQuestions: [
            "Úshmúyeshliktiń maydanı oǵan sáykes tuwrı tórtmúyeshlik maydanınıń qanday bólimin quraydı?",
            "Eger tiykar $a$ nı 2 ese arttırıp, biyiklik $h$ nı ózgertpesek, maydan neshe ese artadı?",
            "Joqarı tóbeni tiykarǵa parallel sızıq boylap jıljıtqanda maydan ne ushın ózgermeydi?"
          ],
          commonErrors: [
            ["Maydandı tabıwda 2 ge bóliwdi umıtıp qalıw ($S = a \\cdot h$)", "Úshmúyeshlik tuwrı tórtmúyeshliktiń yarımı ekenin reńli bólekler menen kórsetiw."],
            ["Biyiklik ornına qaptal tárepin alıw", "GeoGebra da «Perpendicular Line» arqalı $90^{\\circ}$ biyiklikti kórsetiw."]
          ],
          homework: [
            "1. Tiykarı $a = 12$ sm, biyikligi $h = 7$ sm bolǵan úshmúyeshlik hám oǵan sáykes tuwrı tórtmúyeshlik maydanın tabıw.",
            "2. GeoGebra da maydanı $24$ sm² bolǵan 2 túrli úshmúyeshlik sızıp keliw."
          ]
        },
        uz: {
          sectionTitle: "3-bo‘lim: Uchburchakning yuzi",
          title: "Uchburchak yuzi va unga mos to‘g‘ri to‘rtburchak",
          author: "5-sinf darslik bazasi • GeoGebra",
          objective: "O‘quvchilar uchburchakni mos to‘g‘ri to‘rtburchakning yarmi sifatida GeoGebra da dinamik ko‘rib, $S = \\frac{1}{2}ah$ formulasini keltirib chiqaradilar.",
          tips: "GeoGebra da uchburchakning yuqori uchini asosga parallel chiziq bo‘ylab surganda ham yuzasi to‘g‘ri to‘rtburchakning yarmi bo‘lib qolishini ko‘rsatish muhim.",
          stages: [
            {
              stage: "1. Motivatsiya (5 daq)",
              time: "5 daq",
              teacher: "To‘g‘ri to‘rtburchak yuzini ($S = a \\cdot b$) eslatib, uni diagonali bo‘ylab ikkiga bo‘lsak nima hosil bo‘lishini so‘raydi.",
              student: "Ikkita teng to‘g‘ri burchakli uchburchak hosil bo‘lishini aytadi.",
              visualAction: "GeoGebra da $a \\times h$ to‘g‘ri to‘rtburchagi va uning diagonalini chizish.",
              activity: "To‘g‘ri to‘rtburchakni ikkiga bo‘lish va GeoGebra modeli."
            },
            {
              stage: "2. Vizual tadqiqot (GeoGebra) (15 daq)",
              time: "15 daq",
              teacher: "GeoGebra da yuqori uchni surib, o‘tkir va o‘tmas burchakli uchburchaklar ham mos to‘g‘ri to‘rtburchakning yarmi ekanini ko‘rsatadi.",
              student: "Asos $a$ va balandlik $h$ o‘zgarmasa, yuza doimiy qolishini kuzatadi.",
              visualAction: "GeoGebra da «Polygon» va «Slider» ($a, h$) orqali uchburchak va to‘g‘ri to‘rtburchak yuzalarini taqqoslash.",
              activity: "Dinamik uchburchak va mos to‘g‘ri to‘rtburchak yuzini tadqiq qilish."
            },
            {
              stage: "3. Formula va hisoblashlar (15 daq)",
              time: "15 daq",
              teacher: "$S = \\frac{a \\cdot h}{2}$ formulasini yozib, turli $a$ va $h$ qiymatlariga masalalar beradi.",
              student: "Asos va balandlikni aniqlab, yuzani hisoblaydi.",
              visualAction: "GeoGebra «Area» vositasi bilan o‘z hisobini tekshirish.",
              activity: "Formulani qo‘llash va GeoGebra «Area» tekshiruvi."
            },
            {
              stage: "4. Diagnostika va uyga vazifa (10 daq)",
              time: "10 daq",
              teacher: "Balandligi tashqariga tushadigan o‘tmas burchakli uchburchakni so‘rab, uyga vazifa beradi.",
              student: "Balandlikni ko‘rsatadi va vazifani yozib oladi.",
              visualAction: "GeoGebra da balandlikni tashqariga chiqarib tekshirish.",
              activity: "Ekspress-savol va uyga vazifa."
            }
          ],
          guidingQuestions: [
            "Uchburchakning yuzi unga mos to‘g‘ri to‘rtburchak yuzining qanday qismini tashkil etadi?",
            "Agar asos $a$ ni 2 marta oshirib, balandlik $h$ ni o‘zgartirmasak, yuza necha marta ortadi?",
            "Yuqori uchni asosga parallel chiziq bo‘ylab surganda yuza nima uchun o‘zgarmaydi?"
          ],
          commonErrors: [
            ["Yuzani topishda 2 ga bo‘lishni unutish ($S = a \\cdot h$)", "Uchburchak to‘g‘ri to‘rtburchakning yarmi ekanini rangli bo‘laklar bilan ko‘rsatish."],
            ["Balandlik o‘rniga yon tomonni olish", "GeoGebra da «Perpendicular Line» orqali $90^{\\circ}$ balandlikni ko‘rsatish."]
          ],
          homework: [
            "1. Asosi $a = 12$ sm, balandligi $h = 7$ sm bo‘lgan uchburchak va unga mos to‘g‘ri to‘rtburchak yuzini topish.",
            "2. GeoGebra da yuzi $24$ sm² bo‘lgan 2 xil uchburchak chizib kelish."
          ]
        },
        ru: {
          sectionTitle: "Раздел 3: Площадь треугольника",
          title: "Площадь треугольника и соответствующий ему прямоугольник",
          author: "База учебника 5 класса • GeoGebra",
          objective: "Учащиеся выведут формулу $S = \\frac{1}{2}ah$, наблюдая в GeoGebra треугольник как ровно половину соответствующего прямоугольника.",
          tips: "Перемещение верхней вершины вдоль прямой, параллельной основанию, наглядно доказывает сохранение площади.",
          stages: [
            {
              stage: "1. Мотивация (5 мин)",
              time: "5 мин",
              teacher: "Напоминает площадь прямоугольника $S = a \\cdot b$ и спрашивает, что получится при делении по диагонали.",
              student: "Замечает два равных прямоугольных треугольника.",
              visualAction: "Построить в GeoGebra прямоугольник $a \\times h$ и провести диагональ.",
              activity: "Деление прямоугольника пополам и модель в GeoGebra."
            },
            {
              stage: "2. Визуальное исследование (GeoGebra) (15 мин)",
              time: "15 мин",
              teacher: "Сдвигает вершину в GeoGebra, показывая, что любой треугольник занимает половину прямоугольника $a \\times h$.",
              student: "Наблюдает неизменность площади при фиксированных $a$ и $h$.",
              visualAction: "С помощью «Polygon» и ползунков ($a, h$) сравнивать площади треугольника и прямоугольника.",
              activity: "Динамическое исследование площади треугольника."
            },
            {
              stage: "3. Формула и практикум (15 мин)",
              time: "15 мин",
              teacher: "Записывает формулу $S = \\frac{a \\cdot h}{2}$ и предлагает задачи на вычисление.",
              student: "Определяет основание и высоту, вычисляет площадь.",
              visualAction: "Проверить вычисления инструментом «Площадь» (Area) в GeoGebra.",
              activity: "Применение формулы и проверка в GeoGebra."
            },
            {
              stage: "4. Диагностика и домашнее задание (10 мин)",
              time: "10 мин",
              teacher: "Разбирает случай тупоугольного треугольника с внешней высотой и даёт задание домой.",
              student: "Находит высоту и записывает задание.",
              visualAction: "Построить внешнюю высоту в GeoGebra.",
              activity: "Экспресс-опрос и домашнее задание."
            }
          ],
          guidingQuestions: [
            "Какую часть площади соответствующего прямоугольника составляет площадь треугольника?",
            "Во сколько раз изменится площадь, если основание $a$ удвоить при неизменной высоте $h$?",
            "Почему при движении вершины параллельно основанию площадь не меняется?"
          ],
          commonErrors: [
            ["Забывают разделить произведение $a \\cdot h$ на 2", "Наглядно закрашивать два равных дополняющих треугольника в GeoGebra."],
            ["Подставляют боковую сторону вместо высоты", "Провести перпендикуляр ($90^{\\circ}$) инструментом «Perpendicular Line»."]
          ],
          homework: [
            "1. Найти площадь треугольника с основанием $a = 12$ см, высотой $h = 7$ см и его прямоугольника.",
            "2. Построить в GeoGebra 2 разных треугольника площадью $24$ см²."
          ]
        }
      }
    },
    {
      id: "lesson-5-volume",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "volume",
      chapterKey: "g5-ch4",
      lessonUrl: null,
      branch: "geometry",
      duration: 45,
      visualEnv: "cuboid3d",
      visualTool: "GeoGebra 3D",
      formula: "V = a \\cdot b \\cdot c \\quad (V_{\\text{kub}} = a^3)",
      i18n: {
        kaa: {
          sectionTitle: "4-bólim: Kólem",
          title: "Kuboid hám kubtıń kólemi",
          author: "5-klass sabaqlıq bazası • GeoGebra 3D",
          objective: "Oqıwshılar kuboidtı birlik kublar menen qabat-qabat toltırıw arqalı $V = a \\cdot b \\cdot c$ hám $V = a^3$ formulaların GeoGebra 3D modelinde túsinedi.",
          tips: "Tómengi qabattaǵı kublar sanın ($a \\cdot b$) hám qabatlar sanın ($c$) bólek sanap kórsetiw formulalıq túsinikti bekkemleydi.",
          stages: [
            {
              stage: "1. Motivaciya (5 min)",
              time: "5 min",
              teacher: "«Eki qutınıń qaysısı kóbirek birlik kub sıydıradı?» máselesin qoyadı.",
              student: "Uzınlıq, eni hám biyikliktiń tásiri haqqında pikir bildiredi.",
              visualAction: "GeoGebra 3D maydanında $1 \\times 1 \\times 1$ birlik kubtı kórsetiw.",
              activity: "Qutılar salıstırması hám birlik kub modeli."
            },
            {
              stage: "2. Vizual izertlew (GeoGebra 3D) (15 min)",
              time: "15 min",
              teacher: "3D slayderler ($a, b, c$) arqalı tómengi qabattı ($a \\cdot b$) hám $c$ qabat biyikligin toltırıp kórsetedi.",
              student: "Kólem = (bir qabat kublar) $\\times$ (qabatlar sanı) ekenin anıqlaydı.",
              visualAction: "GeoGebra 3D da «Prism» hám $a, b, c$ slayderlerin burap (3D Rotate) qabatlardı sanaw.",
              activity: "Kuboidtı birlik kublar qabatı menen izertlew."
            },
            {
              stage: "3. Kub hám ámeliy máseleler (15 min)",
              time: "15 min",
              teacher: "$a = b = c$ bolǵanda kub payda bolıwın ($V = a^3$) kórsetip, esaplaw tapsırmaların beredi.",
              student: "Kuboid hám kub kólemin, sonday-aq belgisiz tárepini tabadı.",
              visualAction: "GeoGebra 3D da «Volume» ásbabı menen nátiyjeni tekseriw.",
              activity: "Kub ($a^3$) hám kuboid kólemin esaplaw."
            },
            {
              stage: "4. Diagnostika hám úyge tapsırma (10 min)",
              time: "10 min",
              teacher: "«Kubtıń qabırǵasın 2 ese arttırsaq, kólemi neshe ese artadı?» sorawın beredi.",
              student: "$2 \\cdot 2 \\cdot 2 = 8$ ese artıwın dálilleydi.",
              visualAction: "GeoGebra 3D da $a = 1$ hám $a = 2$ kubların salıstırıw.",
              activity: "Ekspress-soraw hám úyge tapsırma."
            }
          ],
          guidingQuestions: [
            "Kuboidtıń tómengi qabatında neshe birlik kub jaylasadı?",
            "Kubtıń qabırǵasın 2 ese arttırǵanda kólemi ne ushın 8 ese artadı?",
            "Kólem ólshemi neshe ólshemli birlik (sm³) penen ólshenedi?"
          ],
          commonErrors: [
            ["Kólem ornına qabırǵalar qosındısın yamasa bet maydanın esaplaw", "GeoGebra 3D da ishki toltırıw (Volume) menen sırtqı jaqtı (Surface) ajıratıp kórsetiw."],
            ["$a^3$ tı $3 \\cdot a$ dep esaplaw", "$2^3 = 2 \\cdot 2 \\cdot 2 = 8$ ekenin 3D kublar sanı arqalı kórsetiw."]
          ],
          homework: [
            "1. Ólshemleri $a = 5$ sm, $b = 4$ sm, $c = 3$ sm bolǵan kuboidtıń hám qabırǵası $4$ sm bolǵan kubtıń kólemin tabıw.",
            "2. Kólemi $24$ sm³ bolǵan 3 túrli kuboid ólshemlerin jazıp keliw."
          ]
        },
        uz: {
          sectionTitle: "4-bo‘lim: Hajm",
          title: "Kuboid va kubning hajmi",
          author: "5-sinf darslik bazasi • GeoGebra 3D",
          objective: "O‘quvchilar kuboidni birlik kublar bilan qavatma-qavat to‘ldirish orqali $V = a \\cdot b \\cdot c$ va $V = a^3$ formulalarini GeoGebra 3D modelida tushunadilar.",
          tips: "Pastki qavatdagi kublar sonini ($a \\cdot b$) va qavatlar sonini ($c$) alohida sanab ko‘rsatish formulani ongli o‘zlashtirishga yordam beradi.",
          stages: [
            {
              stage: "1. Motivatsiya (5 daq)",
              time: "5 daq",
              teacher: "«Qaysi qutiga ko‘proq birlik kub sig‘adi?» muammoli savolini qo‘yadi.",
              student: "Uzunlik, eni va balandlikning ahamiyati haqida fikr bildiradi.",
              visualAction: "GeoGebra 3D oynasida $1 \\times 1 \\times 1$ birlik kubni namoyish etish.",
              activity: "Qutilarni solishtirish va birlik kub modeli."
            },
            {
              stage: "2. Vizual tadqiqot (GeoGebra 3D) (15 daq)",
              time: "15 daq",
              teacher: "3D slayderlar ($a, b, c$) orqali pastki qavatni ($a \\cdot b$) va $c$ ta qavat balandligini to‘ldirib ko‘rsatadi.",
              student: "Hajm = (bir qavatdagi kublar) $\\times$ (qavatlar soni) ekanini aniqlaydi.",
              visualAction: "GeoGebra 3D da «Prism» va $a, b, c$ slayderlarini aylantirib (3D Rotate) qavatlarni sanash.",
              activity: "Kuboidni birlik kublar qavati bilan tadqiq qilish."
            },
            {
              stage: "3. Kub va amaliy masalalar (15 daq)",
              time: "15 daq",
              teacher: "$a = b = c$ bo‘lganda kub hosil bo‘lishini ($V = a^3$) ko‘rsatib, hisoblash mashqlarini beradi.",
              student: "Kuboid va kub hajmini, shuningdek noma'lum qirrasini topadi.",
              visualAction: "GeoGebra 3D «Volume» vositasi bilan natijani tekshirish.",
              activity: "Kub ($a^3$) va kuboid hajmini hisoblash."
            },
            {
              stage: "4. Diagnostika va uyga vazifa (10 daq)",
              time: "10 daq",
              teacher: "«Kubning qirrasini 2 marta oshirsak, hajmi necha marta ortadi?» savolini beradi.",
              student: "$2 \\cdot 2 \\cdot 2 = 8$ marta ortishini isbotlaydi.",
              visualAction: "GeoGebra 3D da $a = 1$ va $a = 2$ kublarini taqqoslash.",
              activity: "Ekspress-savol va uyga vazifa."
            }
          ],
          guidingQuestions: [
            "Kuboidning eng pastki qavatida nechta birlik kub joylashadi?",
            "Kubning qirrasini 2 marta oshirganda hajmi nima uchun 8 marta ortadi?",
            "Nima uchun hajm birliklari kub (sm³) ko‘rinishida yoziladi?"
          ],
          commonErrors: [
            ["Hajm o‘rniga qirralar yig‘indisi yoki sirt yuzini hisoblash", "GeoGebra 3D da ichki hajm (Volume) va tashqi yoqlarni ajratib ko‘rsatish."],
            ["$a^3$ ni $3 \\cdot a$ deb hisoblash", "$2^3 = 2 \\cdot 2 \\cdot 2 = 8$ ekanini 3D kublar soni bilan ko‘rsatish."]
          ],
          homework: [
            "1. O‘lchamlari $a = 5$ sm, $b = 4$ sm, $c = 3$ sm bo‘lgan kuboid va qirrasi $4$ sm bo‘lgan kub hajmini topish.",
            "2. Hajmi $24$ sm³ bo‘lgan 3 xil kuboid o‘lchamlarini yozib kelish."
          ]
        },
        ru: {
          sectionTitle: "Раздел 4: Объём",
          title: "Объём прямоугольного параллелепипеда (кубоида) и куба",
          author: "База учебника 5 класса • GeoGebra 3D",
          objective: "Учащиеся выведут формулы $V = a \\cdot b \\cdot c$ и $V = a^3$, послойно заполняя кубоид единичными кубиками в GeoGebra 3D.",
          tips: "Раздельный подсчёт кубиков в нижнем слое ($a \\cdot b$) и числа слоёв ($c$) формирует глубокое понимание формулы.",
          stages: [
            {
              stage: "1. Мотивация (5 мин)",
              time: "5 мин",
              teacher: "Ставит вопрос: «В какую коробку поместится больше единичных кубиков?».",
              student: "Обсуждает влияние длины, ширины и высоты.",
              visualAction: "Показать в GeoGebra 3D единичный куб $1 \\times 1 \\times 1$.",
              activity: "Сравнение коробок и модель единичного куба."
            },
            {
              stage: "2. Визуальное исследование (GeoGebra 3D) (15 мин)",
              time: "15 мин",
              teacher: "С помощью ползунков ($a, b, c$) заполняет основание ($a \\cdot b$) и наращивает $c$ слоёв.",
              student: "Делает вывод: объём = (кубиков в слое) $\\times$ (число слоёв).",
              visualAction: "Вращать модель (3D Rotate) в GeoGebra 3D и подсчитывать слои при изменении $a, b, c$.",
              activity: "Послойное исследование кубоида в 3D."
            },
            {
              stage: "3. Куб и практикум (15 мин)",
              time: "15 мин",
              teacher: "Показывает частный случай куба ($V = a^3$) и даёт задачи на нахождение объёма и ребра.",
              student: "Вычисляет объём кубоида и куба.",
              visualAction: "Проверить результат инструментом «Объём» (Volume) в GeoGebra 3D.",
              activity: "Вычисление объёма куба ($a^3$) и кубоида."
            },
            {
              stage: "4. Диагностика и домашнее задание (10 мин)",
              time: "10 мин",
              teacher: "Спрашивает: «Во сколько раз вырастет объём куба при удвоении ребра?» и задаёт дом. работу.",
              student: "Обосновывает: $2 \\cdot 2 \\cdot 2 = 8$ раз.",
              visualAction: "Сравнить кубы с ребром $a = 1$ и $a = 2$ в GeoGebra 3D.",
              activity: "Экспресс-опрос и домашнее задание."
            }
          ],
          guidingQuestions: [
            "Сколько единичных кубиков помещается в одном нижнем слое кубоида?",
            "Почему при увеличении ребра куба в 2 раза его объём возрастает в 8 раз?",
            "Почему объём измеряется в кубических единицах (см³)?"
          ],
          commonErrors: [
            ["Подмена объёма площадью поверхности или суммой рёбер", "Раздельно подсветить в GeoGebra 3D внутреннее заполнение и грани."],
            ["Запись $a^3$ как $3 \\cdot a$", "Показать на 3D-модели $2^3 = 2 \\cdot 2 \\cdot 2 = 8$ кубиков."]
          ],
          homework: [
            "1. Найти объём кубоида ($a = 5$ см, $b = 4$ см, $c = 3$ см) и куба с ребром $4$ см.",
            "2. Подобрать 3 набора целых измерений для кубоида объёмом $24$ см³."
          ]
        }
      }
    },
    {
      id: "lesson-5-ratios",
      isFlagship: false,
      isCustom: false,
      grade: "5",
      sectionKey: "ratios",
      chapterKey: "g5-ch5",
      lessonUrl: null,
      branch: "algebra",
      duration: 45,
      visualEnv: "ratioSplit",
      visualTool: "Scratch / GeoGebra",
      formula: "m : n = (k \\cdot m) : (k \\cdot n)",
      i18n: {
        kaa: {
          sectionTitle: "5-bólim: Qatnaslar",
          title: "Teń kúshli qatnaslar hám berilgen muǵdardı qatnasta bóliw",
          author: "5-klass sabaqlıq bazası • Scratch / GeoGebra",
          objective: "Oqıwshılar $m : n$ qatnasınıń eki aǵzasın birdey sanǵa kóbeytiw/bóliw arqalı teń kúshli qatnaslar alıwdı hám muǵdardı bóleklerge bóliwdi úyrenedi.",
          tips: "Reńli kubikler yamasa bóleklerdi $m : n$ qatnasında toparlaw arqalı 1 bólektiń mánisin ($\\frac{S}{m+n}$) tabıw eń túsindirmeli usıl.",
          stages: [
            {
              stage: "1. Motivaciya (5 min)",
              time: "5 min",
              teacher: "«Limonad ushın 2 stakan siropqa 3 stakan suw qosıladı ($2 : 3$). 20 stakan limonad ushın neshe stakan kerek?» sorawın qoyadı.",
              student: "Jámi bólekler sanın ($2 + 3 = 5$) esaplap kóredi.",
              visualAction: "Scratch/GeoGebra lentalı modelinde 2 kók hám 3 jasıl bólekti kórsetiw.",
              activity: "Limonad qospası máselesi hám bólekler modeli."
            },
            {
              stage: "2. Vizual izertlew (Scratch / GeoGebra) (15 min)",
              time: "15 min",
              teacher: "Teń kúshli $2 : 3 = 4 : 6 = 8 : 12$ qatnasların kórsetip, muǵdardı $m : n$ qatnasında bóliw algoritmin ashıp beredi.",
              student: "1 bólek mánisi $u = \\frac{S}{m+n}$ ekenin, soń $m \\cdot u$ hám $n \\cdot u$ tabılatuǵının kóredi.",
              visualAction: "Slayderlerde $m$, $n$ hám ulıwma muǵdar $S$ tı ózgertip, bólekler uzınlıǵın baqlaw.",
              activity: "Teń kúshli qatnaslar hám muǵdardı bóliw algoritmi."
            },
            {
              stage: "3. Ámeliy máseleler (15 min)",
              time: "15 min",
              teacher: "90 somdı $4 : 5$ qatnasında, al úshmúyeshlik múyeshlerin $1 : 2 : 3$ qatnasında bóliw máselelerin beredi.",
              student: "Jámi bóleklerdi qosıp, hár bir úlesti esaplaydı.",
              visualAction: "Scratch/GeoGebra da bólingen úlesler qosındısı $S$ ke teńligin tekseriw.",
              activity: "Qatnaslarda bóliw boyınsha ámeliy shınıǵıwlar."
            },
            {
              stage: "4. Diagnostika hám úyge tapsırma (10 min)",
              time: "10 min",
              teacher: "Qısqa sınaq ótkeredi hám úyge tapsırma beredi.",
              student: "Teń kúshli qatnaslardı tańlaydı.",
              visualAction: "Visual bar model boyınsha qatnastı anıqlaw.",
              activity: "Ekspress-diagnostika hám úyge tapsırma."
            }
          ],
          guidingQuestions: [
            "Qatnastıń eki aǵzasın birdey sanǵa kóbeytsek ne ushın qatnas ózgermeydi?",
            "Berilgen $S$ muǵdarın $m : n$ qatnasında bóliw ushın dáslep nege $m + n$ di tabamız?",
            "$4 : 6$ hám $6 : 9$ qatnasları teń kúshli me?"
          ],
          commonErrors: [
            ["Jámi bólekler $m+n$ ornına $S$ tı tek $m$ ge yamasa $n$ ge bóliw", "Visual lentada barlıq $m+n$ bóleklerdi sanap kórsetiw."],
            ["Qatnas tártibin aljastırıw ($2:3$ ornına $3:2$)", "Hár bir bólekti atap belgilew (sirop : suw)."]
          ],
          homework: [
            "1. $150$ danadan ibarat kitaptı eki klassqa $2 : 3$ qatnasında bólistiriw.",
            "2. $3 : 5$ qatnasına teń kúshli 3 qatnas jazıp keliw."
          ]
        },
        uz: {
          sectionTitle: "5-bo‘lim: Nisbatlar",
          title: "Teng kuchli nisbatlar va berilgan miqdorni nisbatda bo‘lish",
          author: "5-sinf darslik bazasi • Scratch / GeoGebra",
          objective: "O‘quvchilar $m : n$ nisbatning ikkala hadini bir xil songa ko‘paytirish/bo‘lish orqali teng kuchli nisbatlar olishni va miqdorni qismlarga bo‘lishni o‘rganadilar.",
          tips: "Rangli bo‘laklarni $m : n$ nisbatda guruhlash orqali 1 ta bo‘lak qiymatini ($\\frac{S}{m+n}$) topish eng tushunarli usuldir.",
          stages: [
            {
              stage: "1. Motivatsiya (5 daq)",
              time: "5 daq",
              teacher: "«Limonad uchun 2 stakan siropga 3 stakan suv qo‘shiladi ($2 : 3$). 20 stakan limonad uchun necha stakan kerak?» savolini qo‘yadi.",
              student: "Jami bo‘laklar sonini ($2 + 3 = 5$) hisoblab ko‘radi.",
              visualAction: "Scratch/GeoGebra lenta modelida 2 ta ko‘k va 3 ta yashil bo‘lakni ko‘rsatish.",
              activity: "Limonad aralashmasi masalasi va bo‘laklar modeli."
            },
            {
              stage: "2. Vizual tadqiqot (Scratch / GeoGebra) (15 daq)",
              time: "15 daq",
              teacher: "Teng kuchli $2 : 3 = 4 : 6 = 8 : 12$ nisbatlarni ko‘rsatib, miqdorni $m : n$ nisbatda bo‘lish algoritmini tushuntiradi.",
              student: "1 bo‘lak qiymati $u = \\frac{S}{m+n}$ ekanini, so‘ngra $m \\cdot u$ va $n \\cdot u$ topilishini ko‘radi.",
              visualAction: "Slayderlarda $m$, $n$ va umumiy miqdor $S$ ni o‘zgartirib, bo‘laklar uzunligini kuzatish.",
              activity: "Teng kuchli nisbatlar va miqdorni bo‘lish algoritmi."
            },
            {
              stage: "3. Amaliy masalalar (15 daq)",
              time: "15 daq",
              teacher: "90 so‘mni $4 : 5$ nisbatda, uchburchak burchaklarini $1 : 2 : 3$ nisbatda bo‘lish masalalarini beradi.",
              student: "Jami bo‘laklarni qo‘shib, har bir ulushni hisoblaydi.",
              visualAction: "Scratch/GeoGebra da bo‘lingan ulushlar yig‘indisi $S$ ga tengligini tekshirish.",
              activity: "Nisbatda bo‘lish bo‘yicha amaliy mashqlar."
            },
            {
              stage: "4. Diagnostika va uyga vazifa (10 daq)",
              time: "10 daq",
              teacher: "Qisqa test o‘tkazadi va uyga vazifa beradi.",
              student: "Teng kuchli nisbatlarni tanlaydi.",
              visualAction: "Vizual bar model bo‘yicha nisbatni aniqlash.",
              activity: "Ekspress-diagnostika va uyga vazifa."
            }
          ],
          guidingQuestions: [
            "Nisbatning ikkala hadini bir xil songa ko‘paytirsak nima uchun nisbat o‘zgarmaydi?",
            "Berilgan $S$ miqdorini $m : n$ nisbatda bo‘lish uchun avval nega $m + n$ ni topamiz?",
            "$4 : 6$ va $6 : 9$ nisbatlari teng kuchlimi?"
          ],
          commonErrors: [
            ["Jami bo‘laklar $m+n$ o‘rniga $S$ ni faqat $m$ ga yoki $n$ ga bo‘lish", "Vizual lentada barcha $m+n$ bo‘laklarni sanab ko‘rsatish."],
            ["Nisbat tartibini adashtirish ($2:3$ o‘rniga $3:2$)", "Har bir bo‘lakni nomlab belgilash (sirop : suv)."]
          ],
          homework: [
            "1. $150$ ta kitobni ikki sinfga $2 : 3$ nisbatda taqsimlash.",
            "2. $3 : 5$ nisbatga teng kuchli 3 ta nisbat yozib kelish."
          ]
        },
        ru: {
          sectionTitle: "Раздел 5: Отношения",
          title: "Равносильные отношения и деление величины в заданном отношении",
          author: "База учебника 5 класса • Scratch / GeoGebra",
          objective: "Учащиеся научатся получать равносильные отношения умножением/делением обоих членов на одно число и делить величину в отношении $m : n$.",
          tips: "Группировка цветных долей ($m$ и $n$) делает очевидным нахождение одной доли $u = \\frac{S}{m+n}$.",
          stages: [
            {
              stage: "1. Мотивация (5 мин)",
              time: "5 мин",
              teacher: "Задача: «Для лимонада берут 2 части сиропа и 3 части воды ($2 : 3$). Сколько нужно для 20 стаканов?».",
              student: "Подсчитывает общее число частей ($2 + 3 = 5$).",
              visualAction: "Показать на модели полоски в Scratch/GeoGebra 2 синих и 3 зелёных блока.",
              activity: "Задача о лимонаде и модель долей."
            },
            {
              stage: "2. Визуальное исследование (Scratch / GeoGebra) (15 мин)",
              time: "15 мин",
              teacher: "Показывает равносильные отношения $2 : 3 = 4 : 6 = 8 : 12$ и алгоритм деления величины $S$ в отношении $m : n$.",
              student: "Находит цену 1 части $u = \\frac{S}{m+n}$, затем $m \\cdot u$ и $n \\cdot u$.",
              visualAction: "Менять ползунками $m$, $n$ и $S$, наблюдая перерасчёт долей.",
              activity: "Равносильные отношения и алгоритм деления."
            },
            {
              stage: "3. Практикум (15 мин)",
              time: "15 мин",
              teacher: "Предлагает разделить 90 в отношении $4 : 5$ и углы треугольника в отношении $1 : 2 : 3$.",
              student: "Суммирует части и находит каждую долю.",
              visualAction: "Проверить на визуальной модели, что сумма частей равна $S$.",
              activity: "Решение задач на пропорциональное деление."
            },
            {
              stage: "4. Диагностика и домашнее задание (10 мин)",
              time: "10 мин",
              teacher: "Проводит экспресс-опрос и даёт домашнее задание.",
              student: "Выбирает равносильные отношения.",
              visualAction: "Определить отношение по визуальной полоске.",
              activity: "Диагностика и домашнее задание."
            }
          ],
          guidingQuestions: [
            "Почему при умножении обоих членов отношения на одно и то же число оно остаётся равносильным?",
            "Зачем при делении числа $S$ в отношении $m : n$ сначала находить сумму $m + n$?",
            "Равносильны ли отношения $4 : 6$ и $6 : 9$?"
          ],
          commonErrors: [
            ["Деление $S$ только на $m$ или только на $n$ вместо суммы $m + n$", "Пересчитать все $m + n$ цветных блоков на визуальной ленте."],
            ["Нарушение порядка членов отношения ($3 : 2$ вместо $2 : 3$)", "Подписывать каждую величину перед составлением отношения."]
          ],
          homework: [
            "1. Распределить $150$ книг между двумя классами в отношении $2 : 3$.",
            "2. Записать 3 отношения, равносильных $3 : 5$."
          ]
        }
      }
    }
  ],

  hierarchy: [
    {
      grade: "5",
      textbooks: [
        {
          id: "g5-aha-p1",
          i18n: {
            kaa: { title: "«AHA! Matematika (1-bólim)»", subtitle: "5-klass • Tiykarǵı sabaqlıq (1-bólim)" },
            uz: { title: "«AHA! Matematika (1-qism)»", subtitle: "5-sinf • Asosiy darslik (1-qism)" },
            ru: { title: "«AHA! Математика (Часть 1)»", subtitle: "5 класс • Основной учебник (Часть 1)" }
          },
          chapters: [
            {
              id: "g5-ch1",
              num: "1",
              i18n: {
                kaa: { title: "1. Natural sanlar", desc: "100 000, 1 million, 10 millionǵa shekemgi sanlar hám ámeller tártibi" },
                uz: { title: "1. Natural sonlar", desc: "100 000, 1 million, 10 milliongacha sonlar va amallar tartibi" },
                ru: { title: "1. Натуральные числа", desc: "Числа до 100 000, 1 миллиона, 10 миллионов и порядок действий" }
              }
            },
            {
              id: "g5-ch2-ops",
              num: "2",
              i18n: {
                kaa: { title: "2. Sanlar ústinde tórt ámel", desc: "Sandı 10, 100, 1000-ǵa kóbeytiw hám bóliw, ámeller tártibi" },
                uz: { title: "2. Sonlar ustida to‘rt amal", desc: "Sonni 10, 100, 1000 ga ko‘paytirish va bo‘lish, amallar tartibi" },
                ru: { title: "2. Четыре действия над числами", desc: "Умножение и деление на 10, 100, 1000 и порядок действий" }
              }
            },
            {
              id: "g5-ch2",
              num: "3",
              i18n: {
                kaa: { title: "3. Ápiwayı bólshekler", desc: "Bólimlerdi salıstırıw hám qalǵan bólimniń bólimin tabıw" },
                uz: { title: "3. Oddiy kasrlar", desc: "Qismlarni taqqoslash va qolgan qismning qismini topish" },
                ru: { title: "3. Обыкновенные дроби", desc: "Сравнение долей и нахождение части от остатка" }
              }
            },
            {
              id: "g5-ch3",
              num: "4",
              i18n: {
                kaa: { title: "4. Úshmúyeshliktiń maydanı", desc: "Tiyanı, biyikligi hám sáykes tuwrı tórtmúyeshlik arqalı maydan tabıw" },
                uz: { title: "4. Uchburchak yuzi", desc: "Asos, balandlik va mos to‘g‘ri to‘rtburchak orqali yuzni topish" },
                ru: { title: "4. Площадь треугольника", desc: "Основание, высота и площадь через соответствующий прямоугольник" }
              }
            },
            {
              id: "g5-ch4",
              num: "5",
              i18n: {
                kaa: { title: "5. Kólem", desc: "Kuboid hám kubtıń kólemi (3D birlik kublar modeli)" },
                uz: { title: "5. Hajm", desc: "Kuboid va kubning hajmi (3D birlik kublar modeli)" },
                ru: { title: "5. Объём", desc: "Объём кубоида и куба (3D модель единичных кубов)" }
              }
            },
            {
              id: "g5-ch5",
              num: "6",
              i18n: {
                kaa: { title: "6. Qatnaslar", desc: "Teń kúshli qatnaslar hám muǵdardı berilgen qatnasta bóliw" },
                uz: { title: "6. Nisbatlar", desc: "Teng kuchli nisbatlar va miqdorni berilgan nisbatda bo‘lish" },
                ru: { title: "6. Отношения", desc: "Равносильные отношения и деление величины в заданном отношении" }
              }
            }
          ]
        }
      ]
    },
    {
      grade: "6",
      textbooks: [
        {
          id: "g6-math",
          i18n: {
            kaa: { title: "«Matematika (6-klass)»", subtitle: "6-klass • Tiykarǵı sabaqlıq" },
            uz: { title: "«Matematika (6-sinf)»", subtitle: "6-sinf • Asosiy darslik" },
            ru: { title: "«Математика (6 класс)»", subtitle: "6 класс • Основной учебник" }
          },
          chapters: [
            {
              id: "g6-ch1",
              num: "1",
              i18n: {
                kaa: { title: "1. Bólshekler hám procentler", desc: "Onlıq bólshekler, procentler hám proporciyalar" },
                uz: { title: "1. Kasrlar va foizlar", desc: "O‘nli kasrlar, foizlar va proporsiyalar" },
                ru: { title: "1. Дроби и проценты", desc: "Десятичные дроби, проценты и пропорции" }
              }
            },
            {
              id: "g6-ch2",
              num: "2",
              i18n: {
                kaa: { title: "2. Racional sanlar", desc: "Teris sanlar, koordinata tuwrısı hám modul" },
                uz: { title: "2. Ratsional sonlar", desc: "Manfiy sonlar, koordinata o‘qi va modul" },
                ru: { title: "2. Рациональные числа", desc: "Отрицательные числа, координатная прямая и модуль" }
              }
            }
          ]
        }
      ]
    },
    {
      grade: "7",
      textbooks: [
        {
          id: "g7-alg",
          i18n: {
            kaa: { title: "«Algebra (7-klass)»", subtitle: "7-klass • Funkciyalar hám teńlemeler" },
            uz: { title: "«Algebra (7-sinf)»", subtitle: "7-sinf • Funksiyalar va tenglamalar" },
            ru: { title: "«Алгебра (7 класс)»", subtitle: "7 класс • Функции и уравнения" }
          },
          chapters: [
            {
              id: "g7-ch1",
              num: "1",
              i18n: {
                kaa: { title: "1. Sızıqlı funkciya hám sistemalar", desc: "y = kx + b grafigi hám sızıqlı teńlemeler sisteması" },
                uz: { title: "1. Chiziqli funksiya va sistemalar", desc: "y = kx + b grafigi va chiziqli tenglamalar sistemasi" },
                ru: { title: "1. Линейная функция и системы", desc: "График y = kx + b и системы линейных уравнений" }
              }
            }
          ]
        }
      ]
    },
    {
      grade: "8",
      textbooks: [
        {
          id: "g8-alg-geo",
          i18n: {
            kaa: { title: "«Algebra hám Geometriya (8-klass)»", subtitle: "8-klass • Kvadrat funkciyalar hám Pifagor" },
            uz: { title: "«Algebra va Geometriya (8-sinf)»", subtitle: "8-sinf • Kvadrat funksiyalar va Pifagor" },
            ru: { title: "«Алгебра и Геометрия (8 класс)»", subtitle: "8 класс • Квадратичная функция и Пифагор" }
          },
          chapters: [
            {
              id: "g8-ch1",
              num: "1",
              i18n: {
                kaa: { title: "1. Kvadrat funkciya hám Pifagor teoremasi", desc: "Parabola y = ax² + bx + c hám a² + b² = c²" },
                uz: { title: "1. Kvadrat funksiya va Pifagor teoremasi", desc: "Parabola y = ax² + bx + c va a² + b² = c²" },
                ru: { title: "1. Квадратичная функция и теорема Пифагора", desc: "Парабола y = ax² + bx + c и a² + b² = c²" }
              }
            }
          ]
        }
      ]
    },
    {
      grade: "9",
      textbooks: [
        {
          id: "g9-math",
          i18n: {
            kaa: { title: "«Algebra hám Geometriya (9-klass)»", subtitle: "9-klass • Teńsizlikler hám vektorlar" },
            uz: { title: "«Algebra va Geometriya (9-sinf)»", subtitle: "9-sinf • Tengsizliklar va vektorlar" },
            ru: { title: "«Алгебра и Геометрия (9 класс)»", subtitle: "9 класс • Неравенства и векторы" }
          },
          chapters: [
            {
              id: "g9-ch1",
              num: "1",
              i18n: {
                kaa: { title: "1. Teńsizlikler hám progressiyalar", desc: "Konstruktorda 9-klass ushın sabaq qosıw yamasa tayın ssenariyler" },
                uz: { title: "1. Tengsizliklar va progressiyalar", desc: "Konstruktorda 9-sinf uchun dars qo‘shish yoki tayyor ssenariylar" },
                ru: { title: "1. Неравенства и прогрессии", desc: "Добавление уроков в Конструкторе и готовые сценарии" }
              }
            }
          ]
        }
      ]
    }
  ],

  methodMap: [
    {
      grade: "5",
      branch: "algebra",
      lessonId: "lesson-5-ch1-1",
      visualEnv: "g5ch1_place100k",
      accent: "blue",
      i18n: {
        kaa: { title: "1-bap • 1-tema: 1 millionǵa shekemgi sanlar", desc: "100 000–1 túymeleri, salıstırıw (43 029), izbe-izlik (74 395) hám jaqınlastırıw." },
        uz: { title: "1-bob • 1-mavzu: 1 milliongacha bo‘lgan sonlar", desc: "100 000–1 tugmalari, taqqoslash (43 029), ketma-ketlik (74 395) va yaxlitlash." },
        ru: { title: "Глава 1 • Тема 1: Числа до 1 миллиона", desc: "Кнопки 100 000–1, сравнение (43 029), ряд (74 395) и округление." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b1-t2-10million",
      visualEnv: "g5ch1_tenMillion",
      accent: "emerald",
      i18n: {
        kaa: { title: "1-bap • 2-tema: 10 millionǵa shekemgi sanlar", desc: "+1 000 000 sanaw, 7 xana, 0–9 kartochkaları hám Evropa kestesi." },
        uz: { title: "1-bob • 2-mavzu: 10 milliongacha bo‘lgan sonlar", desc: "+1 000 000 sanash, 7 xona, 0–9 kartochkalari va Yevropa jadvali." },
        ru: { title: "Глава 1 • Тема 2: Числа до 10 миллионов", desc: "Счёт по 1 млн, 7 разрядов, карточки 0–9 и таблица Европы." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b1-t3-mult10-100-1000",
      visualEnv: "orderOps",
      accent: "blue",
      i18n: {
        kaa: { title: "2-bap • 1-tema: Sandı 10, 100 hám 1000-ǵa kóbeytiw", desc: "Xana kestesinde jıljıw, noller qosılıwı hám avtobus–stadion máselesi." },
        uz: { title: "2-bob • 1-mavzu: Sonni 10, 100 va 1000 ga ko‘paytirish", desc: "Xona jadvalida siljish, nollar qo‘shilishi va avtobus–stadion masalasi." },
        ru: { title: "Глава 2 • Тема 1: Умножение числа на 10, 100 и 1000", desc: "Сдвиг в таблице разрядов, добавление нулей и задача про стадион." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b2-t2-div10-100-1000",
      visualEnv: "orderOps",
      accent: "blue",
      i18n: {
        kaa: { title: "2-bap • 2-tema: Sandı 10, 100 hám 1000-ǵa bóliw", desc: "1, 2 hám 3 nol qısqarıwı, sanlıq túymeler hám kóbeytiw menen tekseriw." },
        uz: { title: "2-bob • 2-mavzu: Sonni 10, 100 va 1000 ga bo‘lish", desc: "1, 2 va 3 ta nol qisqarishi, sonli tugmalar va ko‘paytirib tekshirish." },
        ru: { title: "Глава 2 • Тема 2: Деление числа на 10, 100 и 1000", desc: "Отбрасывание 1, 2 и 3 нулей, числовые диски и проверка умножением." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b2-t3-qavssiz-ifodalar",
      visualEnv: "orderOps",
      accent: "blue",
      i18n: {
        kaa: { title: "2-bap • 3-tema: Qawsız ańlatpalarda ámellerdi orınlaw tártibi", desc: "Shepten ońǵa qaǵıydası, × hám ÷ ústinligi, ámel belgisin tańlaw." },
        uz: { title: "2-bob • 3-mavzu: Qavssiz ifodalarda amallarni bajarish tartibi", desc: "Chapdan o‘ngga qoidasi, × va ÷ ustunligi, amal belgisini tanlash." },
        ru: { title: "Глава 2 • Тема 3: Порядок действий в выражениях без скобок", desc: "Правило слева направо, приоритет × и ÷, выбор знака действия." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b2-t4-qavsli-ifodalar",
      visualEnv: "orderOps",
      accent: "blue",
      i18n: {
        kaa: { title: "2-bap • 4-tema: Qawsli ańlatpalarda ámellerdi orınlaw tártibi", desc: "Qaws ishinde birinshi ámel, 3 basqıshlı tártip hám qáteni tabıw." },
        uz: { title: "2-bob • 4-mavzu: Qavsli ifodalarda amallarni bajarish tartibi", desc: "Qavs ichida birinchi amal, 3 bosqichli tartib va xatoni topish." },
        ru: { title: "Глава 2 • Тема 4: Порядок действий в выражениях со скобками", desc: "Первое действие в скобках, 3-шаговая схема и поиск ошибки." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "g5-b2-t5-tekstli-maseleler",
      visualEnv: "orderOps",
      accent: "blue",
      i18n: {
        kaa: { title: "2-bap • 5-tema: Tekstli máseleler", desc: "Chamalaw, kóp basqıshlı máseleler, jas parqı hám ańlatpa dúziw." },
        uz: { title: "2-bob • 5-mavzu: Matnli masalalar", desc: "Chamalash, ko‘p bosqichli masalalar, yosh farqi va ifoda tuzish." },
        ru: { title: "Глава 2 • Тема 5: Текстовые задачи", desc: "Прикидка, многошаговые задачи, разница в возрасте и составление выражений." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k1", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 1. Sanlardı bóliwdi bólshek túrinde ańlatıw", desc: "a ÷ b = a/b, pitca hám Bar Model sızbaları." },
        uz: { title: "3-bob • 1. Sonlarni bo‘lishni kasr ko‘rinishida ifodalash", desc: "a ÷ b = a/b, pitsa va Bar Model chizmalari." },
        ru: { title: "Глава 3 • 1. Запись деления в виде дроби", desc: "a ÷ b = a/b, модели пиццы и Bar Model." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k2", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 2. Ápiwayı bólshekti onlıq bólshekke aylandırıw", desc: "10, 100, 1000 bólim hám múyeshlik bóliw." },
        uz: { title: "3-bob • 2. Oddiy kasrni o‘nli kasrga aylantirish", desc: "10, 100, 1000 maxraj va burchakli bo‘lish." },
        ru: { title: "Глава 3 • 2. Перевод обыкновенной дроби в десятичную", desc: "Знаменатели 10, 100, 1000 и деление уголком." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k3", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 3. Aralas sanlardı qosıw hám alıw", desc: "Tolıqtırıw, qarız alıw hám sheńber bólekleri." },
        uz: { title: "3-bob • 3. Aralash sonlarni qo‘shish va ayirish", desc: "To‘ldirish, qarz olish va doira bo‘laklari." },
        ru: { title: "Глава 3 • 3. Сложение и вычитание смешанных чисел", desc: "Дополнение, заём единицы и доли круга." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k4", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 4. Durıs bólshekti natural sanǵa kóbeytiw", desc: "150 niń 2/3 bólimi hám qısqartıw usılı." },
        uz: { title: "3-bob • 4. To‘g‘ri kasrni natural songa ko‘paytirish", desc: "150 ning 2/3 qismi va qisqartirish usuli." },
        ru: { title: "Глава 3 • 4. Умножение правильной дроби на натуральное число", desc: "2/3 от 150 и способ сокращения." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k5", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 5. Nadurıs bólshekti natural sanǵa kóbeytiw", desc: "Aralas sanǵa keltiriw hám > 1 salıstırıw." },
        uz: { title: "3-bob • 5. Noto‘g‘ri kasrni natural songa ko‘paytirish", desc: "Aralash songa aylantirish va taqqoslash." },
        ru: { title: "Глава 3 • 5. Умножение неправильной дроби на натуральное число", desc: "Перевод в смешанное число и сравнение." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k6", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 6. Eke durıs bólshekti kóbeytiw", desc: "Qaǵaz búklew/shtrixlaw hám kvadrat maydanı." },
        uz: { title: "3-bob • 6. Ikkita to‘g‘ri kasrni ko‘paytirish", desc: "Qog‘oz shtrixlash modeli va kvadrat yuzi." },
        ru: { title: "Глава 3 • 6. Умножение двух правильных дробей", desc: "Модель штриховки и площадь квадрата." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k7", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 7. Durıs hám nadurıs bólsheklerdi kóbeytiw", desc: "Aldın qısqartıw hám 75-bet shınıǵıwları." },
        uz: { title: "3-bob • 7. To‘g‘ri va noto‘g‘ri kasrlarni ko‘paytirish", desc: "Oldin qisqartirish va 75-bet mashqlari." },
        ru: { title: "Глава 3 • 7. Умножение правильной и неправильной дробей", desc: "Сокращение до умножения и стр. 75." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k8", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 8. Eke nadurıs bólshekti kóbeytiw", desc: "Qısqartıw, aralas san hám kalkulyatorsız esaplaw." },
        uz: { title: "3-bob • 8. Ikkita noto‘g‘ri kasrni ko‘paytirish", desc: "Qisqartirish, aralash son va tezkor hisoblash." },
        ru: { title: "Глава 3 • 8. Умножение двух неправильных дробей", desc: "Сокращение, смешанное число и устный счёт." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k9", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 9. Aralas sandı natural sanǵa kóbeytiw", desc: "Kvadrat perimetri, chamalaw hám 81-bet." },
        uz: { title: "3-bob • 9. Aralash sonni natural songa ko‘paytirish", desc: "Kvadrat perimetri, chamalash va 81-bet." },
        ru: { title: "Глава 3 • 9. Умножение смешанного числа на натуральное число", desc: "Периметр квадрата, прикидка и стр. 81." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k10", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 10. Qalǵan bólimniń bólimi", desc: "Bar Model, Jahongir hám Sardardıń pulı, 480 oqıwshı." },
        uz: { title: "3-bob • 10. Qolgan qismning qismi", desc: "Bar Model, Jahongir va Sardor puli, 480 o‘quvchi." },
        ru: { title: "Глава 3 • 10. Часть от оставшейся части", desc: "Bar Model, задачи о деньгах и 480 учениках." }
      }
    },
    {
      grade: "5", branch: "algebra", lessonId: "g5-b3-k11", visualEnv: "fractionRem", accent: "emerald",
      i18n: {
        kaa: { title: "3-bap • 11. Bólsheklerge tiyisli tekstli máseleler", desc: "Bólekten pútin tabıw, 270 almurt, 32 km, 87-bet." },
        uz: { title: "3-bob • 11. Kasrlarga doir matnli masalalar", desc: "Qismdan butunni topish, 270 nok, 32 km, 87-bet." },
        ru: { title: "Глава 3 • 11. Текстовые задачи на дроби", desc: "Целое по части, 270 груш, 32 км, стр. 87." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "lesson-5-fractions",
      visualEnv: "fractionRem",
      accent: "emerald",
      i18n: {
        kaa: { title: "5-klass • Ápiwayı bólshekler: Qalǵan bólim", desc: "Qalǵan bólimniń bólimin tabıw (Scratch lenta modeli)." },
        uz: { title: "5-sinf • Oddiy kasrlar: Qolgan qism", desc: "Qolgan qismning qismini topish (Scratch lenta modeli)." },
        ru: { title: "5 класс • Обыкновенные дроби: Остаток", desc: "Дробь от оставшейся части (модель Scratch)." }
      }
    },
    {
      grade: "5", branch: "geometry", lessonId: "g5-b4-t1", visualEnv: "triangleArea", accent: "blue",
      i18n: {
        kaa: { title: "4-bap • 1. Úshmúyeshliktiń ultanı hám biyikligi", desc: "Súyir, tik hám keń múyeshli úshmúyeshlikler, Canvas laboratoriya." },
        uz: { title: "4-bob • 1. Uchburchakning asosi va balandligi", desc: "O‘tkir, to‘g‘ri va o‘tmas burchakli uchburchaklar, Canvas laboratoriya." },
        ru: { title: "Глава 4 • 1. Основание и высота треугольника", desc: "Остроугольные, прямоугольные и тупоугольные треугольники, Canvas." }
      }
    },
    {
      grade: "5", branch: "geometry", lessonId: "g5-b4-t2", visualEnv: "triangleArea", accent: "emerald",
      i18n: {
        kaa: { title: "4-bap • 2. Úshmúyeshliktiń maydanın tabıw", desc: "$S = \\frac{1}{2} \\cdot a \\cdot h$, tuwrı tórtmúyeshliktiń yarımı, Maydan Merganı." },
        uz: { title: "4-bob • 2. Uchburchakning yuzini topish", desc: "$S = \\frac{1}{2} \\cdot a \\cdot h$, to‘g‘ri to‘rtburchak yarmi, Yuza Mergani." },
        ru: { title: "Глава 4 • 2. Нахождение площади треугольника", desc: "$S = \\frac{1}{2} \\cdot a \\cdot h$, половина прямоугольника, мини-игра." }
      }
    },
    {
      grade: "5",
      branch: "geometry",
      lessonId: "lesson-5-triangle-area",
      visualEnv: "triangleArea",
      accent: "blue",
      i18n: {
        kaa: { title: "5-klass • Úshmúyeshliktiń maydanı", desc: "$S = \\frac{1}{2}ah$ hám sáykes tuwrı tórtmúyeshlik (GeoGebra)." },
        uz: { title: "5-sinf • Uchburchakning yuzi", desc: "$S = \\frac{1}{2}ah$ va mos to‘g‘ri to‘rtburchak (GeoGebra)." },
        ru: { title: "5 класс • Площадь треугольника", desc: "$S = \\frac{1}{2}ah$ и соответствующий прямоугольник (GeoGebra)." }
      }
    },
    {
      grade: "5",
      branch: "geometry",
      lessonId: "lesson-5-volume",
      visualEnv: "cuboid3d",
      accent: "emerald",
      i18n: {
        kaa: { title: "5-klass • Kuboid hám kubtıń kólemi", desc: "$V = a \\cdot b \\cdot c$ hám $V = a^3$ (GeoGebra 3D)." },
        uz: { title: "5-sinf • Kuboid va kubning hajmi", desc: "$V = a \\cdot b \\cdot c$ va $V = a^3$ (GeoGebra 3D)." },
        ru: { title: "5 класс • Объём кубоида и куба", desc: "$V = a \\cdot b \\cdot c$ и $V = a^3$ (GeoGebra 3D)." }
      }
    },
    {
      grade: "5",
      branch: "algebra",
      lessonId: "lesson-5-ratios",
      visualEnv: "ratioSplit",
      accent: "blue",
      i18n: {
        kaa: { title: "5-klass • Qatnaslar hám bóliw", desc: "Teń kúshli qatnaslar hám $m : n$ bóliw (Scratch / GeoGebra)." },
        uz: { title: "5-sinf • Nisbatlar va bo‘lish", desc: "Teng kuchli nisbatlar va $m : n$ bo‘lish (Scratch / GeoGebra)." },
        ru: { title: "5 класс • Отношения и деление", desc: "Равносильные отношения и деление $m : n$ (Scratch / GeoGebra)." }
      }
    },
    {
      grade: "7",
      branch: "algebra",
      lessonId: "lesson-linear-7",
      visualEnv: "linear",
      accent: "blue",
      i18n: {
        kaa: { title: "Sızıqlı funkciya $y = kx + b$", desc: "Múyeshlik koefficient $k$, $OY$ jıljıwı $b$, ósiw hám kemiw qásiyetleri." },
        uz: { title: "Chiziqli funksiya $y = kx + b$", desc: "Burchak koeffitsiyent $k$, $OY$ siljishi $b$, o‘sish va kamayish xossalari." },
        ru: { title: "Линейная функция $y = kx + b$", desc: "Угловой коэффициент $k$, сдвиг $b$, возрастание и убывание." }
      }
    },
    {
      grade: "7",
      branch: "algebra",
      lessonId: "lesson-system-7",
      visualEnv: "system",
      accent: "emerald",
      i18n: {
        kaa: { title: "Sızıqlı teńlemeler sisteması", desc: "Kesilisiw noqatı, parallel ($k_1 = k_2$) hám ústpe-úst sızıqlar mánisi." },
        uz: { title: "Chiziqli tenglamalar sistemasi", desc: "Kesishish nuqtasi, parallel ($k_1 = k_2$) va ustma-ust chiziqlar ma'nosi." },
        ru: { title: "Системы линейных уравнений", desc: "Точка пересечения, параллельность ($k_1 = k_2$) и совпадение прямых." }
      }
    },
    {
      grade: "8",
      branch: "algebra",
      lessonId: "lesson-quadratic-8",
      visualEnv: "quadratic",
      accent: "blue",
      i18n: {
        kaa: { title: "Kvadrat funkciya $y = ax^2 + bx + c$", desc: "Parabola tóbesi $x_0 = -\\frac{b}{2a}$, shaqalar baǵıtı hám diskriminant $D$." },
        uz: { title: "Kvadrat funksiya $y = ax^2 + bx + c$", desc: "Parabola uchi $x_0 = -\\frac{b}{2a}$, shoxlar yo‘nalishi va diskriminant $D$." },
        ru: { title: "Квадратичная функция $y = ax^2 + bx + c$", desc: "Вершина $x_0 = -\\frac{b}{2a}$, направление ветвей и дискриминант $D$." }
      }
    },
    {
      grade: "8",
      branch: "geometry",
      lessonId: "lesson-pythagoras-8",
      visualEnv: "pythagoras",
      accent: "emerald",
      i18n: {
        kaa: { title: "Pifagor teoremasi ($a^2 + b^2 = c^2$)", desc: "Katet hám gipotenuza kvadratları maydanlarınıń vizual balans modeli." },
        uz: { title: "Pifagor teoremasi ($a^2 + b^2 = c^2$)", desc: "Katet va gipotenuza kvadratlari yuzalarining vizual balans modeli." },
        ru: { title: "Теорема Пифагора ($a^2 + b^2 = c^2$)", desc: "Визуальная модель баланса площадей квадратов на сторонах треугольника." }
      }
    }
  ],

  questions: [
    {
      id: "q1",
      topic: "linear",
      bloom: "remember",
      correctIndex: 1,
      i18n: {
        kaa: {
          question: "$y = -3x + 4$ sızıqlı funkciyası haqqında qaysı pikir durıs?",
          options: [
            "Funkciya ósiwshi, $OY$ kósherin $(0; -3)$ noqatında kesedi",
            "Funkciya kemiwshi, $OY$ kósherin $(0; 4)$ noqatında kesedi",
            "Grafik $OX$ kósherine parallel",
            "Grafik koordinata baslanıwınan $(0; 0)$ ótedi"
          ],
          explanation: "$k = -3 < 0$ bolǵanlıqtan funkciya kemiwshi, al $b = 4$ bolǵanlıqtan $OY$ kósheri menen kesilisiw noqatı $(0; 4)$ boladı."
        },
        uz: {
          question: "$y = -3x + 4$ chiziqli funksiyasi haqida qaysi fikr to‘g‘ri?",
          options: [
            "Funksiya o‘suvchi, $OY$ o‘qini $(0; -3)$ nuqtada kesadi",
            "Funksiya kamayuvchi, $OY$ o‘qini $(0; 4)$ nuqtada kesadi",
            "Grafik $OX$ o‘qiga parallel",
            "Grafik koordinata boshidan $(0; 0)$ o‘tadi"
          ],
          explanation: "$k = -3 < 0$ bo‘lgani uchun funksiya kamayuvchi, $b = 4$ bo‘lgani uchun esa $OY$ o‘qi bilan kesishish nuqtasi $(0; 4)$ bo‘ladi."
        },
        ru: {
          question: "Какое утверждение верно для линейной функции $y = -3x + 4$?",
          options: [
            "Функция возрастает и пересекает ось $OY$ в точке $(0; -3)$",
            "Функция убывает и пересекает ось $OY$ в точке $(0; 4)$",
            "График параллелен оси $OX$",
            "График проходит через начало координат $(0; 0)$"
          ],
          explanation: "Так как $k = -3 < 0$, функция убывает, а свободный член $b = 4$ задаёт точку пересечения с осью $OY$: $(0; 4)$."
        }
      }
    },
    {
      id: "q2",
      topic: "linear",
      bloom: "apply",
      correctIndex: 2,
      i18n: {
        kaa: {
          question: "$y = 2x - 6$ funkciyasınıń grafigi $OX$ kósherin qaysı noqatta kesip ótedi?",
          options: ["$(0; -6)$", "$(-3; 0)$", "$(3; 0)$", "$(6; 0)$"],
          explanation: "$OX$ kósheri menen kesilisiw ushın $y = 0$ qoyamız: $2x - 6 = 0 \\Rightarrow x = \\frac{6}{2} = 3$. Demek, $(3; 0)$."
        },
        uz: {
          question: "$y = 2x - 6$ funksiyaning grafigi $OX$ o‘qini qaysi nuqtada kesib o‘tadi?",
          options: ["$(0; -6)$", "$(-3; 0)$", "$(3; 0)$", "$(6; 0)$"],
          explanation: "$OX$ o‘qi bilan kesishish uchun $y = 0$ deb olamiz: $2x - 6 = 0 \\Rightarrow x = \\frac{6}{2} = 3$. Demak, $(3; 0)$."
        },
        ru: {
          question: "В какой точке график функции $y = 2x - 6$ пересекает ось $OX$?",
          options: ["$(0; -6)$", "$(-3; 0)$", "$(3; 0)$", "$(6; 0)$"],
          explanation: "Для пересечения с осью $OX$ полагаем $y = 0$: $2x - 6 = 0 \\Rightarrow x = \\frac{6}{2} = 3$. Точка пересечения: $(3; 0)$."
        }
      }
    },
    {
      id: "q3",
      topic: "linear",
      bloom: "analyze",
      correctIndex: 0,
      i18n: {
        kaa: {
          question: "Qaysı juplıqtaǵı sızıqlı funkciyalardıń grafikleri óz-ara parallel?",
          options: [
            "$y = 2.5x - 1$ hám $y = 2.5x + 7$",
            "$y = 2x + 3$ hám $y = -2x + 3$",
            "$y = x + 4$ hám $y = 4x + 1$",
            "$y = -x$ hám $y = x$"
          ],
          explanation: "Eki tuwrı sızıq parallel bolıwı ushın olardıń múyeshlik koefficientleri teń ($k_1 = k_2 = 2.5$), al $b_1 \\neq b_2$ bolıwı shárt."
        },
        uz: {
          question: "Qaysi juftlikdagi chiziqli funksiyalarning grafiklari o‘zaro parallel?",
          options: [
            "$y = 2.5x - 1$ va $y = 2.5x + 7$",
            "$y = 2x + 3$ va $y = -2x + 3$",
            "$y = x + 4$ va $y = 4x + 1$",
            "$y = -x$ va $y = x$"
          ],
          explanation: "Ikki to‘g‘ri chiziq parallel bo‘lishi uchun ularning burchak koeffitsiyentlari teng ($k_1 = k_2 = 2.5$), $b_1 \\neq b_2$ bo‘lishi kerak."
        },
        ru: {
          question: "Графики какой пары линейных функций параллельны?",
          options: [
            "$y = 2.5x - 1$ и $y = 2.5x + 7$",
            "$y = 2x + 3$ и $y = -2x + 3$",
            "$y = x + 4$ и $y = 4x + 1$",
            "$y = -x$ и $y = x$"
          ],
          explanation: "Прямые параллельны при равенстве угловых коэффициентов ($k_1 = k_2 = 2.5$) и различных свободных членах ($b_1 \\neq b_2$)."
        }
      }
    },
    {
      id: "q4",
      topic: "linear",
      bloom: "apply",
      correctIndex: 3,
      i18n: {
        kaa: {
          question: "Eger grafik $(0; 2)$ hám $(2; 8)$ noqatlarınan ótse, $k$ koefficienti neshege teń?",
          options: ["$k = 1$", "$k = 2$", "$k = 4$", "$k = 3$"],
          explanation: "Qıyallıq formulasınan: $k = \\frac{\\Delta y}{\\Delta x} = \\frac{8 - 2}{2 - 0} = \\frac{6}{2} = 3$."
        },
        uz: {
          question: "Agar grafik $(0; 2)$ va $(2; 8)$ nuqtalardan o‘tsa, $k$ koeffitsiyenti nechaga teng?",
          options: ["$k = 1$", "$k = 2$", "$k = 4$", "$k = 3$"],
          explanation: "Qiyalik formulasidan: $k = \\frac{\\Delta y}{\\Delta x} = \\frac{8 - 2}{2 - 0} = \\frac{6}{2} = 3$."
        },
        ru: {
          question: "Если прямая проходит через точки $(0; 2)$ и $(2; 8)$, чему равен коэффициент $k$?",
          options: ["$k = 1$", "$k = 2$", "$k = 4$", "$k = 3$"],
          explanation: "По формуле углового коэффициента: $k = \\frac{\\Delta y}{\\Delta x} = \\frac{8 - 2}{2 - 0} = \\frac{6}{2} = 3$."
        }
      }
    },
    {
      id: "q5",
      topic: "functions",
      bloom: "analyze",
      correctIndex: 1,
      i18n: {
        kaa: {
          question: "$y = ax^2 + bx + c$ parabolası ushın $a < 0$ hám $D > 0$ bolsa, grafik qalay jaylasadı?",
          options: [
            "Shaqaları joqarıǵa qaragan, $OX$ kósherin kespeydi",
            "Shaqaları tómenge qaragan, $OX$ kósherin eki noqatta kesedi",
            "Shaqaları tómenge qaragan, $OX$ kósheri menen bir noqatta tiyisedi",
            "Shaqaları joqarıǵa qaragan, $OX$ kósherin eki noqatta kesedi"
          ],
          explanation: "$a < 0$ bolǵanda shaqalar tómenge qaraydı, al $D = b^2 - 4ac > 0$ bolsa kvadrat teńlemeniń eki túbiri ($OX$ penen 2 kesilisiw) boladı."
        },
        uz: {
          question: "$y = ax^2 + bx + c$ parabolasi uchun $a < 0$ va $D > 0$ bo‘lsa, grafik qanday joylashadi?",
          options: [
            "Shoxlari yuqoriga qaragan, $OX$ o‘qini kesmaydi",
            "Shoxlari pastga qaragan, $OX$ o‘qini ikki nuqtada kesadi",
            "Shoxlari pastga qaragan, $OX$ o‘qiga bir nuqtada urinadi",
            "Shoxlari yuqoriga qaragan, $OX$ o‘qini ikki nuqtada kesadi"
          ],
          explanation: "$a < 0$ bo‘lganda shoxlar pastga qaraydi, $D = b^2 - 4ac > 0$ esa $OX$ o‘qi bilan ikki kesishish nuqtasi mavjudligini bildiradi."
        },
        ru: {
          question: "Если для параболы $y = ax^2 + bx + c$ выполнено $a < 0$ и $D > 0$, как расположен график?",
          options: [
            "Ветви направлены вверх, ось $OX$ не пересекает",
            "Ветви направлены вниз, пересекает ось $OX$ в двух точках",
            "Ветви направлены вниз, касается оси $OX$ в одной точке",
            "Ветви направлены вверх, пересекает ось $OX$ в двух точках"
          ],
          explanation: "При $a < 0$ ветви направлены вниз, а $D = b^2 - 4ac > 0$ означает наличие двух корней — двух точек пересечения с осью $OX$."
        }
      }
    },
    {
      id: "q6",
      topic: "functions",
      bloom: "remember",
      correctIndex: 2,
      i18n: {
        kaa: {
          question: "Katetleri $a = 6$ sm hám $b = 8$ sm bolǵan tik múyeshli úshmúyeshliktiń gipotenuzası $c$ neshe?",
          options: ["$9$ sm", "$12$ sm", "$10$ sm", "$14$ sm"],
          explanation: "Pifagor teoremasına bola $c = \\sqrt{a^2 + b^2} = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$ sm."
        },
        uz: {
          question: "Katetlari $a = 6$ sm va $b = 8$ sm bo‘lgan to‘g‘ri burchakli uchburchakning gipotenuzasi $c$ necha sm?",
          options: ["$9$ sm", "$12$ sm", "$10$ sm", "$14$ sm"],
          explanation: "Pifagor teoremasiga ko‘ra $c = \\sqrt{a^2 + b^2} = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$ sm."
        },
        ru: {
          question: "Чему равна гипотенуза $c$ прямоугольного треугольника с катетами $a = 6$ см и $b = 8$ см?",
          options: ["$9$ см", "$12$ см", "$10$ см", "$14$ см"],
          explanation: "По теореме Пифагора $c = \\sqrt{a^2 + b^2} = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$ см."
        }
      }
    }
  ],
  games: [
    {
      id: "game-life-expedition",
      grade: "5–11",
      badge: "Canvas Ekspediciya",
      filePath: "./modules/kaa-sinaw/games/turmisliq_matematika_ekspediciyasi.html",
      i18n: {
        kaa: {
          title: "🧭 Turmıslıq Matematika Ekspediciyası",
          desc: "Ólshem birlikleri, qatnas, ortasha mánis hám búdjet boyınsha 4 bólimli, qálem hám Canvas sızılmalı oyın."
        },
        uz: {
          title: "🧭 Hayotiy Matematika Ekspeditsiyasi",
          desc: "O‘lchov birliklari, nisbat, o‘rtacha qiymat va byudjet bo‘yicha 4 bo‘limli, qalam va Canvas chizmali o‘yin."
        },
        ru: {
          title: "🧭 Экспедиция по жизненной математике",
          desc: "4-этапная игра с пером и Canvas-схемами: единицы измерения, пропорции, среднее и бюджет."
        }
      }
    },
    {
      id: "game-fraction-sprint",
      grade: "5–6",
      badge: "HTML5 Oyın",
      filePath: "./modules/kaa-sinaw/games/fraction_speed_game.html",
      i18n: {
        kaa: {
          title: "⚡ Bólshekler Jarıspası",
          desc: "Bólsheklerdi tez qosıw, alıw hám kóbeytiw boyınsha 10 raundlıq interaktiv jarıs."
        },
        uz: {
          title: "⚡ Kasrlar Musobaqasi",
          desc: "Kasrlarni tez qo‘shish, ayirish va ko‘paytirish bo‘yicha 10 bosqichli interaktiv musobaqa."
        },
        ru: {
          title: "⚡ Дробный Спринт",
          desc: "Интерактивный спринт из 10 раундов на сложение, вычитание и умножение дробей."
        }
      }
    },
    {
      id: "game-triangle-hunter",
      grade: "5–7",
      badge: "SVG Geometriya",
      filePath: "./modules/kaa-sinaw/games/triangle_area_hunter.html",
      i18n: {
        kaa: {
          title: "📐 Úshmúyeshlik Maydanı Merganı",
          desc: "Súyir, tik hám keń múyeshli úshmúyeshliklerdiń maydanın S = ½ah arqalı anıq tabıw oyını."
        },
        uz: {
          title: "📐 Uchburchak Yuzi Mergani",
          desc: "O‘tkir, to‘g‘ri va o‘tmas burchakli uchburchaklar yuzini S = ½ah orqali topish o‘yini."
        },
        ru: {
          title: "📐 Охотник за Площадью",
          desc: "Геометрическая игра на вычисление площади разных треугольников по формуле S = ½ah."
        }
      }
    },
    {
      id: "game-equation-balance",
      grade: "6–8",
      badge: "Algebra Kvesti",
      filePath: "./modules/kaa-sinaw/games/equation_balance_quest.html",
      i18n: {
        kaa: {
          title: "⚖️ Teńleme Tárezi Kvesti",
          desc: "Sızıqlı teńlemelerde belgisiz x mánisin tez tabıw hám matematikalıq tárezdi teńlestiriw."
        },
        uz: {
          title: "⚖️ Tenglama Tarozi Kvesti",
          desc: "Chiziqli tenglamalarda noma’lum x qiymatini topish va tarozini muvozanatlashtirish."
        },
        ru: {
          title: "⚖️ Квест Весы Уравнений",
          desc: "Решайте линейные уравнения и уравновешивайте математические весы."
        }
      }
    }
  ]
};
