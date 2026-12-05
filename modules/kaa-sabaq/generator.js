/**
 * VizualMatematika — Offline 45-minutlıq sabaq islenbesi generatorı
 * Internetsiz hám API-siz shablonlar tiykarında KAA / O‘Z / RU tillerinde tolıq konspekt dúzedi.
 */
(function () {
  "use strict";

  const ENV_META = {
    GeoGebra: {
      badge: "GeoGebra",
      internalEnv: "linear",
      kaa: {
        action1: "GeoGebra «Graphics View» maydanın ashıw, koordinata torın (Grid) hám kósherlerdi (Axes) qosıw; «Input Bar» arqalı baslanǵısh mısallı obyektti kiritiw.",
        action2: "«Slider» (slayder) ásbabı járdeminde {params} parametrlerin jaratıw; «Move» ásbabı menen slayderdi jıljıtıp grafik/figura ózgerisin hám «Slope» yamasa «Intersect» noqatların baqlaw.",
        action3: "«Input» qatarına jańa shártlerdi kiritip salıstırıw, «Text» ásbabı arqalı áhmiyetli noqatlar koordinatasın ekranda bekkemlew hám dinamikalıq ózgerissiz qásiyetlerdi (invariantlardı) tekseriw.",
        action4: "GeoGebra faylındaǵı parametrlerdi jasırıp (Show/Hide Object), oqıwshılardan grafik boyınsha {params} mánisin anıqlawdı soraw hám juwaptı qaytadan ashıp tekseriw.",
        question: "GeoGebra slayderin ońǵa yamasa shepke jıljıtqanda qaysı geometriyalıq belgi ózgerdi, al qaysısı ózgerissiz qaldı?",
        errorHint: "GeoGebra «Algebra View» bólimindegi formulalıq jazıw menen ekrandaǵı grafikti bir waqıtta salıstırıp kórsetiw.",
        homework: "GeoGebra da {params} parametrleri ushın 3 túrli jaǵdaydı qurıp, skrinshot yamasa qısqa juwmaq jazıp keliw."
      },
      uz: {
        action1: "GeoGebra «Graphics View» oynasini ochish, koordinata to‘ri (Grid) va o‘qlarni (Axes) yoqish; «Input Bar» orqali boshlang‘ich modelni kiritish.",
        action2: "«Slider» (slayder) vositasi yordamida {params} parametrlarini yaratish; «Move» vositasi bilan slayderni surib grafik/shakl o‘zgarishini hamda «Slope» yoki «Intersect» nuqtalarini kuzatish.",
        action3: "«Input» satriga qo‘shimcha shartlarni kiritib taqqoslash, «Text» vositasi bilan muhim nuqta koordinatalarini ekranga chiqarish va o‘zgarmas xossalarni (invariantlarni) tekshirish.",
        action4: "GeoGebra loyihasida tenglama/parametr yozuvini yashirib (Show/Hide Object), o‘quvchilardan grafik asosida {params} qiymatini topishni so‘rash va darhol tekshirish.",
        question: "GeoGebra slayderini o‘ngga yoki chapga surganda grafikning qaysi xossasi o‘zgardi va qaysi nuqtasi joyida qoldi?",
        errorHint: "GeoGebra «Algebra View» oynasidagi formula yozuvini grafikdagi siljish bilan bir vaqtda solishtirib tushuntirish.",
        homework: "GeoGebra muhitida {params} parametrlari uchun 3 xil holatni yasab, natija va xulosani daftarga yozib kelish."
      },
      ru: {
        action1: "Открыть окно «Графический вид» (Graphics View) в GeoGebra, включить сетку и оси координат; ввести базовую модель через строку ввода (Input Bar).",
        action2: "С помощью инструмента «Ползунок» (Slider) задать параметры {params}; перемещать ползунок инструментом «Переместить», отслеживая изменение графика и точки «Пересечение» / «Наклон».",
        action3: "Добавить в «Input» контрольные выражения для сравнения, вывести координаты ключевых точек через инструмент «Текст» и проверить инвариантные свойства модели.",
        action4: "Скрыть алгебраическую запись объекта (Show/Hide Object) в GeoGebra, предложить учащимся определить {params} по готовому виду и затем открыть ответ для самопроверки.",
        question: "При перемещении ползунка в GeoGebra вправо или влево какое свойство модели изменилось, а какое осталось инвариантным?",
        errorHint: "Одновременно сопоставлять запись в панели «Алгебра» (Algebra View) с визуальным положением объекта на полотне.",
        homework: "Построить в GeoGebra 3 различных случая для параметров {params} и оформить краткий вывод в тетради."
      }
    },

    Desmos: {
      badge: "Desmos",
      internalEnv: "linear",
      kaa: {
        action1: "Desmos Graphing Calculator bólimin ashıw; 1-qatarǵa tiykarǵı ańlatpanı kiritip, koordinata tegisliginde dáslepki grafikti kórsetiw.",
        action2: "«Add slider» arqalı {params} slayderlerin qosıw, «Table» (keste) túymesin basıp x hám y mánisleriniń real waqıtta ózgerisin qatarma-qatar baqlaw.",
        action3: "Grafiktegi kesilisiw hám ekstremum noqatların tінтуір menen basıp (Trace / Click points) anıq koordinatalardı belgilew; eki grafikti hár túrli reńde salıstırıw.",
        action4: "Desmos ta qatarlardıń kórinish belgisin (Folder / Toggle) basıp, oqıwshılarǵa keste yamasa grafik boyınsha durıs formulanı tańlaw mini-sorawnamasın ótkeriw.",
        question: "Desmos kestesindegi (Table) sanlı mánisler ózgergende grafik sızıǵında qanday sáykeslik payda boldı?",
        errorHint: "Desmos «Table» bólimindegi x hám y qatarların grafiktegi noqatlar menen túrtip (Click) sáykeslestirip kórsetiw.",
        homework: "Desmos ta {params} parametrlerin ózgertip «Table» dúziw hám eki túrli grafiktiń kesilisiw noqatın anıqlap keliw."
      },
      uz: {
        action1: "Desmos Graphing Calculator muhitini ochish; 1-qatorga asosiy ifodani kiritib, koordinata tekisligida dastlabki grafikni namoyish etish.",
        action2: "«Add slider» orqali {params} slayderlarini qo‘shish, «Table» (jadval) rejimini yoqib qiymatlarning real vaqtda o‘zgarishini birgalikda kuzatish.",
        action3: "Grafikdagi kesishish va muhim nuqtalarni bosib (Click / Trace) aniq koordinatalarni belgilash; taqqoslash uchun qo‘shimcha qatorlarni har xil rangda chizish.",
        action4: "Desmos qatorlaridagi ko‘rinish belgisini (Toggle) yashirib, o‘quvchilarga grafik yoki jadval bo‘yicha mos formulani topish tezkor mashqini o‘tkazish.",
        question: "Desmos jadvalidagi (Table) qiymatlar o‘zgarganda grafikdagi nuqtalar va chiziq holati qanday bog‘lanishni ko‘rsatdi?",
        errorHint: "Desmos «Table» ustunidagi sonlarni grafikdagi belgilangan nuqtalar bilan bevosita bog‘lab ko‘rsatish.",
        homework: "Desmos da {params} parametrlarini o‘zgartirib jadval tuzish va grafikning o‘qlar bilan kesishish nuqtalarini topib kelish."
      },
      ru: {
        action1: "Открыть калькулятор Desmos; ввести в первую строку базовое выражение и вывести исходный график на координатной плоскости.",
        action2: "Добавить ползунки (Add slider) для параметров {params}, включить режим таблицы («Table») и наблюдать синхронное изменение чисел и графика.",
        action3: "Выделить кликом (Trace / Click) ключевые точки пересечения и экстремумов; построить в новой строке модель сравнения другим цветом.",
        action4: "Скрывать и открывать выражения в списке Desmos (Toggle), чтобы учащиеся по графику или таблице угадывали заданные параметры {params}.",
        question: "Какая связь прослеживается между строками таблицы значений (Table) в Desmos и положением точек на графике?",
        errorHint: "Совместить значения из таблицы Desmos с координатами подсвеченных точек на графике.",
        homework: "Построить в Desmos таблицу значений при разных {params} и найти координаты пересечения графика с осями."
      }
    },

    Scratch: {
      badge: "Scratch",
      internalEnv: "system",
      kaa: {
        action1: "Scratch sahnasında koordinata torı fonın (Xy-grid) tańlaw hám «Pen» (Qálem) keńeytpesin qosıp spraytın (0; 0) noqatına jaylastırıw.",
        action2: "«Variables» bóliminde {params} ózgeriwshilerin jaratıw (Slider rejiminde); «when green flag clicked» hám «go to x: y:» blokları arqalı sızıw skriptin júrgiziw.",
        action3: "«Operators» (+, *, -) blokları járdeminde formulanı jıynaw hám «repeat» ciklı arqalı sprayttıń traektoriyasın (grafik/figura) sızdırıp kórsetiw.",
        action4: "Scratch ta «ask ... and wait» hám «if ... else» blokları menen tayarlanǵan 3 sorawlı mini-oyında {params} mánisin tekserip kóriw.",
        question: "Scratch ta ózgeriwshi slayderin ózgertkenimizden keyin «go to x: y:» blokı sprayt jónelisin qalay ózgertti?",
        errorHint: "Scratch skriptindegi «Variables» mánislerin sahna ústinde kórsetip (checkbox), hárbir qádemde x hám y qalay esaplanıp atırǵanın baqlatıw.",
        homework: "Scratch ta {params} ózgeriwshilerin qollanıp, sızıqtıń yamasa figuranıń reńin ózgertetuǵın kishi skript dúzip keliw."
      },
      uz: {
        action1: "Scratch sahnasida koordinata to‘ri fonini (Xy-grid) tanlash va «Pen» (Qalam) kengaytmasini qo‘shib spraytni (0; 0) nuqtaga joylashtirish.",
        action2: "«Variables» bo‘limida {params} o‘zgaruvchilarini yaratish (Slider ko‘rinishida); «when green flag clicked» va «go to x: y:» bloklari orqali chizish skriptini ishga tushirish.",
        action3: "«Operators» (+, *, -) bloklari yordamida formulani yig‘ish va «repeat» sikli orqali spraytning harakat trayektoriyasini chizdirib ko‘rsatish.",
        action4: "Scratch da «ask ... and wait» hamda «if ... else» bloklari asosida tuzilgan 3 savolli mini-o‘yinda {params} qiymatlarini tekshirish.",
        question: "Scratch dagi o‘zgaruvchi slayderi o‘zgartirilganda «go to x: y:» bloki spraytning harakat chizig‘ini qanday o‘zgartirdi?",
        errorHint: "Scratch sahnasida barcha o‘zgaruvchilarni ko‘rinadigan qilib qo‘yish va «repeat» ichidagi hisoblash ketma-ketligini qadamma-qadam ko‘rsatish.",
        homework: "Scratch da {params} o‘zgaruvchilari asosida shakl yoki grafik chizuvchi kichik animatsiya bloklarini tuzib kelish."
      },
      ru: {
        action1: "Выбрать в Scratch фон координатной сетки (Xy-grid), подключить расширение «Перо» (Pen) и установить спрайт в точку (0; 0).",
        action2: "Создать в разделе «Переменные» (Variables) параметры {params} в режиме ползунка; запустить скрипт рисования с блоками «когда флажок нажат» и «перейти в x: y:».",
        action3: "Собрать формулу из блоков «Операторы» (+, *, -) и в цикле «повторить» построить траекторию движения спрайта по вычисленным точкам.",
        action4: "Провести в Scratch мини-викторину на блоках «спросить и ждать» и «если ... иначе» для проверки понимания параметров {params}.",
        question: "Как изменение переменной-ползунка в Scratch повлияло на координаты в блоке «перейти в x: y:» и форму траектории?",
        errorHint: "Включить отображение значений переменных на сцене Scratch и проследить вычисление координат на каждом шаге цикла.",
        homework: "Доработать скрипт в Scratch так, чтобы при изменении {params} менялись цвет пера и выводился ответ о типе графика/фигуры."
      }
    },

    Blockly: {
      badge: "Blockly",
      internalEnv: "pythagoras",
      kaa: {
        action1: "Blockly jumıs maydanın ashıw; «Variables» hám «Math» kategoriyalarınan {params} parametrlerin belgileyтуǵın bloklardı maydanǵa shıǵarıw.",
        action2: "«math_arithmetic» hám «variables_set» blokların bir-birine jalǵap (snap) parametrlerden nátiyje shıǵarıwshı algoritmdi jıynaw.",
        action3: "«Loops» hám «Logic» (if / compare) blokların qosıp, {params} nıń hár túrli mánisleri ushın nátiyjeni avtomat túrde esaplaw hám shıǵarıw («print»).",
        action4: "Blockly da qáte jıynalǵan bloklar izbe-izligin (bug) oqıwshılarǵa usınıp, durıs matematikalıq tártipti qayta jıynaw tapsırmasın ótkeriw.",
        question: "Blockly da bloklardıń qosılıw tártibin (ámeller izbe-izligin) ózgertsek, shıǵatuǵın nátiyje ne ushın ózgerdi?",
        errorHint: "Blockly daǵı ishki bloklar (nested math blocks) qaysı ámeldi birinshi esaplaytuǵının jeke-jeke ajıratıp kórsetiw.",
        homework: "Blockly da {params} parametrlerin qabıl etip, shártke qaray juwap shıǵaratuǵın (if-else) blok sxemasın jıynap keliw."
      },
      uz: {
        action1: "Blockly ishchi maydonini ochish; «Variables» va «Math» bo‘limlaridan {params} parametrlarini e'lon qiluvchi bloklarni joylashtirish.",
        action2: "«math_arithmetic» va «variables_set» bloklarini biriktirib, parametrlardan natija hisoblovchi algoritmik zanjirni yig‘ish.",
        action3: "«Loops» va «Logic» (if / compare) bloklarini qo‘shib, {params} ning turli qiymatlari uchun natijani avtomatik hisoblash va ekranga chiqarish («print»).",
        action4: "Blockly da ataylab xato yig‘ilgan bloklar ketma-ketligini (bug) ko‘rsatib, o‘quvchilardan amallar tartibini to‘g‘ri tiklashni so‘rash.",
        question: "Blockly da bloklarning ichma-ich joylashish tartibi o‘zgarganda yakuniy matematik natija nima uchun o‘zgardi?",
        errorHint: "Blockly dagi ichki bloklar avval bajarilishini ta'kidlab, qavslar va amallar tartibi bilan bog‘lab tushuntirish.",
        homework: "Blockly muhitida {params} parametrlarini kiritib, shartga qarab xulosa chiqaruvchi (if-else) blok dasturini tuzib kelish."
      },
      ru: {
        action1: "Открыть рабочее поле Blockly; вынести из категорий «Переменные» (Variables) и «Математика» (Math) блоки для параметров {params}.",
        action2: "Соединить блоки «math_arithmetic» и «variables_set», собрав пошаговый алгоритм вычисления значения по формуле.",
        action3: "Добавить блоки «Циклы» (Loops) и «Логика» (Logic / if-compare) для автоматического перебора значений {params} и вывода результата.",
        action4: "Предложить учащимся найти и исправить логическую ошибку (bug) в заранее неверно собранной цепочке блоков Blockly.",
        question: "Почему изменение порядка вложенности математических блоков в Blockly привело к другому результату вычислений?",
        errorHint: "Показать, что внутренние блоки в Blockly вычисляются первыми, проведя аналогию со скобками и порядком действий.",
        homework: "Собрать в Blockly алгоритм с ветвлением (if-else), который анализирует значения {params} и выводит математический вывод."
      }
    }
  };

  const DTS_SECTIONS = {
    functions: {
      kaa: "Funksiyalar hám grafikler",
      uz: "Funksiyalar va grafiklar",
      ru: "Функции и графики",
      errSpecific: {
        kaa: [
          ["Parametrlerdiń ($k, b$ yamasa $a, c$) wazıypasın aljastırıw", "Vizual ortalıqta bir parametrdi turaqlı qaldırıp, tek ekinshisin ózgertiw arqalı ayırmashılıqtı kórsetiw."],
          ["Koordinatalar tártibin $(x; y)$ aljastırıp belgilew", "Dáslep $OX$ (gorizontal), keyin $OY$ (vertikal) baǵıtında jıljıwdı sanlı mısalda bekkemlew."]
        ],
        uz: [
          ["Parametrlar ($k, b$ yoki $a, c$) vazifasini aralashtirib yuborish", "Vizual muhitda bitta parametrni o‘zgarmas qoldirib, faqat ikkinchisini o‘zgartirish orqali farqni ko‘rsatish."],
          ["Nuqta koordinatalari tartibini $(x; y)$ almashtirib qo‘yish", "Avval $OX$ (gorizontal), so‘ngra $OY$ (vertikal) yo‘nalishda siljishni vizual ko‘rsatish."]
        ],
        ru: [
          ["Путаница в роли параметров ($k, b$ или $a, c$)", "Зафиксировать в визуальной среде один параметр и изменять только второй для наглядного разделения их влияния."],
          ["Перестановка координат $(x; y)$ при отметке точки", "Отработать правило: сначала отсчёт по горизонтальной оси $OX$, затем по вертикальной $OY$."]
        ]
      }
    },
    equations: {
      kaa: "Teńlemeler hám teńsizlikler",
      uz: "Tenglamalar va tengsizliklar",
      ru: "Уравнения и неравенства",
      errSpecific: {
        kaa: [
          ["Teńliktiń ekinshi tárepine ótkergende belgisin ózgertpew", "Teńlemeniń balans modeli (tárezi) arqalı eki tárepke birdey ámel qollanıwdı kórsetiw."],
          ["Sheshimler sanın (1, 0 yamasa sheksiz) anıqlay almaw", "Grafikalıq kesilisiw noqatları sanı menen algebralıq shártti salıstırıw."]
        ],
        uz: [
          ["Hadni tenglikning narigi tomoniga o‘tkazganda ishorasini o‘zgartirmaslik", "Tenglama muvozanati (tarozi) modeli orqali ikkala tomonga bir xil amal bajarishni ko‘rsatish."],
          ["Yechimlar sonini (1, 0 yoki cheksiz) aniqlay olmaslik", "Grafik kesishish nuqtalari sonini algebraik shart bilan bevosita bog‘lab ko‘rsatish."]
        ],
        ru: [
          ["Ошибка со знаком при переносе слагаемого", "Продемонстрировать модель равновесия (весов) с одинаковым преобразованием обеих частей."],
          ["Ошибки при определении числа решений (1, 0 или $\\infty$)", "Сопоставить число точек пересечения на графике с алгебраическим критерием."]
        ]
      }
    },
    geometry: {
      kaa: "Geometriyalıq figuralar hám ólshemler",
      uz: "Geometrik shakllar va o‘lchamlar",
      ru: "Геометрические фигуры и измерения",
      errSpecific: {
        kaa: [
          ["Perimetr hám maydan formulaların aljastırıw", "Vizual ortalıqta figuranı birlik kvadratlarǵa bólip maydandı, sırtqı shegarasın bolsa perimetr retinde kórsetiw."],
          ["Múyeshler qosındısı yamasa tárepler qatnasında qáte jiberiw", "Tóbelerdi jıljıtqanda múyeshler qosındısı ózgerissiz qalıwın dinamikalıq kórsetiw."]
        ],
        uz: [
          ["Perimetr va yuza formulalarini aralashtirib yuborish", "Vizual muhitda shaklni birlik kvadratlarga bo‘lib yuzani, tashqi chegarasini esa perimetr sifatida ko‘rsatish."],
          ["Burchaklar yig‘indisi yoki tomonlar nisbatida xatolik", "Uchlarni surganda burchaklar yig‘indisi o‘zgarmas qolishini dinamik tarzda isbotlash."]
        ],
        ru: [
          ["Смешение понятий периметра и площади", "Разбить фигуру на единичные квадраты для площади и выделить контур для периметра."],
          ["Ошибки в сумме углов и соотношении сторон", "Перемещать вершины фигуры в динамической среде, показывая неизменность суммы углов."]
        ]
      }
    },
    numbers: {
      kaa: "Sanlar, procentler hám bólshekler",
      uz: "Sonlar, foizlar va kasrlar",
      ru: "Числа, проценты и дроби",
      errSpecific: {
        kaa: [
          ["Bólshektiń alımı hám bólimi mánisin durıs túsindirmew", "Pútin bóleklengen kesindi yamasa kvadrat modelinde ulıwma bólekler sanın kórsetiw."],
          ["Procentti onlıq bólshekke awdarıwda qáte", "San nurı hám 100 torlı kvadratta procenttiń úlesin vizual salıstırıw."]
        ],
        uz: [
          ["Kasrning surati va maxraji ma'nosini noto‘g‘ri talqin qilish", "Butunni teng bo‘laklarga bo‘lish modeli yordamida umumiy va olingan qismlarni ko‘rsatish."],
          ["Foizni o‘nli kasrga o‘tkazishda xatolik", "Son o‘qi va 100 katakli kvadratda foiz ulushini vizual taqqoslash."]
        ],
        ru: [
          ["Неверное понимание роли числителя и знаменателя", "Показать на модели деления целого, сколько частей взято и на сколько частей разделено целое."],
          ["Ошибки при переводе процентов в десятичную дробь", "Визуально сопоставить процент с долей на числовой прямой и сетке $10 \\times 10$."]
        ]
      }
    },
    statistics: {
      kaa: "Statistika, maǵlıwmatlar hám itimallıq",
      uz: "Statistika, ma'lumotlar va ehtimollik",
      ru: "Статистика, данные и вероятность",
      errSpecific: {
        kaa: [
          ["Ortasha arifmetik hám mediananı aljastırıw", "Maǵlıwmatlardı ósiw tártibinde jaylastırıp, eń shetki ózgeriwshi mánistiń ortashaǵa tásirin kórsetiw."],
          ["Diagramma shkalasın durıs oqımaw", "Kósher bólimleriniń qádemin (mashtabtı) tekseriwdi ámeliy kórsetiw."]
        ],
        uz: [
          ["O‘rta arifmetik va medianani aralashtirib yuborish", "Ma'lumotlarni o‘sish tartibida joylashtirib, chetki qiymatning o‘rtachaga ta'sirini ko‘rsatish."],
          ["Diagramma shkalasini noto‘g‘ri o‘qish", "O‘q bo‘linmalarining qadamini (masshtabni) avval aniqlashni mashq qildirish."]
        ],
        ru: [
          ["Смешение среднего арифметического и медианы", "Упорядочить ряд данных и показать, как выброс меняет среднее, но почти не меняет медиану."],
          ["Ошибки при чтении шкалы диаграмм", "Отработать обязательную проверку цены деления шкалы перед чтением значений."]
        ]
      }
    }
  };

  const LANG_TEMPLATES = {
    kaa: {
      planTitle: "45 minutlıq sabaq islenbesi (Metodikalıq konspekt)",
      passportHeading: "1. Sabaq pasportı",
      passportFields: {
        lang: "Sabaq tili",
        langName: "Qaraqalpaqsha (KAA)",
        grade: "Klass",
        gradeSuffix: "-klass",
        dts: "DTS bólimi",
        topic: "Tema atı",
        objective: "DTS oqıw maqseti",
        visual: "Visual ortalıq",
        params: "Tiykarǵı parametrler",
        duration: "Dawamlılıǵı",
        durationVal: "45 minut (5 + 15 + 15 + 10)"
      },
      timingHeading: "2. 45 minutlıq xronometraj kestesi",
      cols: {
        stage: "Basqısh hám waqıt",
        teacher: "Oqıtıwshı iskerligi",
        student: "Oqıwshı iskerligi",
        visual: "Visual ortalıqtaǵı háreket"
      },
      stages: [
        {
          name: "1-basqısh: Shólkemlestiriw, motivaciya hám problemalıq jaǵday (5 min)",
          teacher: "«{topic}» teması boyınsha kúndelikli turmısqa baylanıslı qısqa soraw qoyadı hám {objective} maqsetin járiyalaydı.",
          student: "Ótken bilimlerdi eske túsiredi, problemalıq jaǵday boyınsha dáslepki boljamların aytadı.",
          visualKey: "action1"
        },
        {
          name: "2-basqısh: Jańa temanı vizual izertlew hám parametrler analizi (15 min)",
          teacher: "{visual} ortalıǵında {params} parametrlerin basqıshpa-basqısh ózgertip kórsetedi, baǵdarlawshı sorawlar beredi.",
          student: "Ekrandaǵı ózgerislerdi baqlaydı, {params} ózgergende júzege keletuǵın nızamlılıqlardı dápterge jazıp baradı.",
          visualKey: "action2"
        },
        {
          name: "3-basqısh: Teoriyalıq bekkemlew hám ámeliy shınıǵıwlar (15 min)",
          teacher: "Oqıwshılardıń gúzetiwlerin ulıwmalastırıp, {topic} qa baylanıslı tiykarǵı qaǵıydanı formal túrde bekkemleydi; juplıq tapsırma beredi.",
          student: "Qáwenderlik astında ámeliy máselelerdi sheshedi, jup bolıp {params} boyınsha shártlerdi tekseredi.",
          visualKey: "action3"
        },
        {
          name: "4-basqısh: Ekspress-diagnostika, refleksiya hám úyge tapsırma (10 min)",
          teacher: "Qısqa vizual test yamasa awızsha tekseriw ótkeredi, ushırasqan qátelerdi talqılaydı hám úyge tapsırmanı túsindiredi.",
          student: "Berilgen sorawlarǵa juwap beredi, óz-ara bahalaydı hám refleksiya kartochkasın toltıradı.",
          visualKey: "action4"
        }
      ],
      guidingHeading: "3. Baǵdarlawshı sorawlar (Skaffolding)",
      guidingQuestions: [
        "Eger {params} parametrleriniń birin 0 ge teńlestirsek yamasa belgisini ózgertsek, nátiyje qalay ózgeredi?",
        "Ne ushın bul baylanıs «{topic}» dep ataladı hám onıń tiykarǵı ózgesheligi nede?",
        "Qaysı jaǵdaylarda {params} mánisleri óz-ara teń yamasa qarama-qarsı nátiyje beredi?",
        "{envQuestion}"
      ],
      errorsHeading: "4. Kóp ushırasatuǵın qáteler hám olardı dúzetiw",
      errorCols: { mistake: "Kóp ushırasatuǵın qáte", fix: "Dúzetiw jolı (Vizual metodika)" },
      commonErrorToolLabel: "Visual ortalıqta islew qátesi ({visual})",
      homeworkHeading: "5. Úyge tapsırma",
      homeworkItems: [
        "1. Teoriyalıq: «{topic}» teması boyınsha tiykarǵı formula hám anıqlamanı ({params}) dápterde mısal menen túsindirip jazıw.",
        "2. Ámeliy (Vizual): {envHomework}",
        "3. Dóretiwshilik: {dts} bólimine baylanıslı turmıslıq 1 másele dúzip keliw."
      ]
    },

    uz: {
      planTitle: "45 daqiqalik dars ishlanmasi (Metodik konspekt)",
      passportHeading: "1. Dars pasporti",
      passportFields: {
        lang: "Dars tili",
        langName: "O‘zbekcha (O‘Z)",
        grade: "Sinf",
        gradeSuffix: "-sinf",
        dts: "DTS bo‘limi",
        topic: "Mavzu nomi",
        objective: "DTS o‘quv maqsadi",
        visual: "Vizual muhit",
        params: "Asosiy parametrlar",
        duration: "Davomiyligi",
        durationVal: "45 daqiqa (5 + 15 + 15 + 10)"
      },
      timingHeading: "2. 45 daqiqalik xronometraj jadvali",
      cols: {
        stage: "Bosqich va vaqt",
        teacher: "O‘qituvchi faoliyati",
        student: "O‘quvchi faoliyati",
        visual: "Vizual muhitdagi harakat"
      },
      stages: [
        {
          name: "1-bosqich: Tashkiliy qism, motivatsiya va muammoli vaziyat (5 daq)",
          teacher: "«{topic}» mavzusi bo‘yicha hayotiy muammoli savol qo‘yadi va {objective} maqsadini e'lon qiladi.",
          student: "Tayanch bilimlarni eslaydi, muammoli vaziyat yuzasidan dastlabki farazlarini bildiradi.",
          visualKey: "action1"
        },
        {
          name: "2-bosqich: Yangi mavzuni vizual tadqiq qilish va parametrlar tahlili (15 daq)",
          teacher: "{visual} muhitida {params} parametrlarini bosqichma-bosqich o‘zgartirib ko‘rsatadi, yo‘naltiruvchi savollar beradi.",
          student: "Ekrandagi o‘zgarishlarni kuzatadi, {params} o‘zgarganda yuzaga keladigan qonuniyatlarni daftarga qayd etadi.",
          visualKey: "action2"
        },
        {
          name: "3-bosqich: Nazariy mustahkamlash va amaliy mashqlar (15 daq)",
          teacher: "O‘quvchilarning kuzatuvlarini umumlashtirib, {topic} ga oid asosiy xulosani formal shaklda mustahkamlaydi; juftlik topshirig‘i beradi.",
          student: "Yo‘riqnoma asosida amaliy mashqlarni bajaradi, juftlikda {params} bo‘yicha shartlarni tekshiradi.",
          visualKey: "action3"
        },
        {
          name: "4-bosqich: Ekspress-diagnostika, refleksiya va uyga vazifa (10 daq)",
          teacher: "Qisqa vizual test yoki tezkor savol-javob o‘tkazadi, yo‘l qo‘yilgan xatolarni tahlil qiladi va uyga vazifani tushuntiradi.",
          student: "Nazorat savollariga javob beradi, o‘z-o‘zini baholaydi va refleksiya fikrini bildiradi.",
          visualKey: "action4"
        }
      ],
      guidingHeading: "3. Yo‘naltiruvchi savollar (Skaffolding)",
      guidingQuestions: [
        "Agar {params} parametrlaridan birini 0 ga tenglashtirsak yoki ishorasini o‘zgartirsak, natija qanday o‘zgaradi?",
        "Nima uchun bu bog‘lanish «{topic}» deb nomlanadi va uning asosiy belgisi nimada?",
        "Qanday holatlarda {params} qiymatlari o‘zaro teng yoki qarama-qarshi natija beradi?",
        "{envQuestion}"
      ],
      errorsHeading: "4. Ko‘p uchraydigan xatolar va ularni tuzatish",
      errorCols: { mistake: "Ko‘p uchraydigan xato", fix: "Tuzatish yo‘li (Vizual metodika)" },
      commonErrorToolLabel: "Vizual muhitda ishlash xatosi ({visual})",
      homeworkHeading: "5. Uyga vazifa",
      homeworkItems: [
        "1. Nazariy: «{topic}» mavzusi bo‘yicha asosiy formula va ta'rifni ({params}) daftarda misol bilan izohlab yozish.",
        "2. Amaliy (Vizual): {envHomework}",
        "3. Ijodiy: {dts} bo‘limiga oid hayotiy mazmunli 1 ta masala tuzib kelish."
      ]
    },

    ru: {
      planTitle: "Разработка 45-минутного урока (Методический конспект)",
      passportHeading: "1. Паспорт урока",
      passportFields: {
        lang: "Язык урока",
        langName: "Русский (RU)",
        grade: "Класс",
        gradeSuffix: " класс",
        dts: "Раздел ГОС (DTS)",
        topic: "Тема урока",
        objective: "Учебная цель по ГОС",
        visual: "Визуальная среда",
        params: "Ключевые параметры",
        duration: "Длительность",
        durationVal: "45 минут (5 + 15 + 15 + 10)"
      },
      timingHeading: "2. Хронометраж урока (45 минут)",
      cols: {
        stage: "Этап и время",
        teacher: "Деятельность учителя",
        student: "Деятельность ученика",
        visual: "Действие в визуальной среде"
      },
      stages: [
        {
          name: "1 этап: Организация, мотивация и проблемная ситуация (5 мин)",
          teacher: "Формулирует практико-ориентированную задачу по теме «{topic}» и озвучивает цель: {objective}.",
          student: "Актуализирует опорные знания, выдвигает первичные гипотезы по проблемной ситуации.",
          visualKey: "action1"
        },
        {
          name: "2 этап: Визуальное исследование и анализ параметров (15 мин)",
          teacher: "Пошагово изменяет параметры {params} в среде {visual} и задаёт направляющие вопросы классу.",
          student: "Наблюдает изменения на экране, фиксирует в тетради закономерности при изменении {params}.",
          visualKey: "action2"
        },
        {
          name: "3 этап: Теоретическое обобщение и практикум (15 мин)",
          teacher: "Обобщает наблюдения учащихся, формализует ключевой вывод по теме «{topic}» и организует работу в парах.",
          student: "Выполняет тренировочные задания, проверяет в паре различные комбинации параметров {params}.",
          visualKey: "action3"
        },
        {
          name: "4 этап: Экспресс-диагностика, рефлексия и домашнее задание (10 мин)",
          teacher: "Проводит мини-тест по визуальным моделям, разбирает типичные ошибки и комментирует домашнее задание.",
          student: "Отвечает на диагностические вопросы, выполняет самооценку и записывает домашнее задание.",
          visualKey: "action4"
        }
      ],
      guidingHeading: "3. Направляющие вопросы (Скаффолдинг)",
      guidingQuestions: [
        "Если один из параметров {params} приравнять к 0 или сменить его знак, как изменится модель?",
        "Почему рассматриваемая закономерность называется «{topic}» и в чём её главный признак?",
        "При каких значениях {params} возникают особые или граничные случаи?",
        "{envQuestion}"
      ],
      errorsHeading: "4. Типичные ошибки и способы их коррекции",
      errorCols: { mistake: "Типичная ошибка", fix: "Способ исправления (Визуальная методика)" },
      commonErrorToolLabel: "Ошибка работы в визуальной среде ({visual})",
      homeworkHeading: "5. Домашнее задание",
      homeworkItems: [
        "1. Теоретическое: записать и проиллюстрировать примером основные формулы ({params}) по теме «{topic}».",
        "2. Практическое (Визуальное): {envHomework}",
        "3. Творческое: составить 1 прикладную задачу по разделу «{dts}»."
      ]
    }
  };

  function fillPlaceholders(tpl, map) {
    return String(tpl || "").replace(/\{(\w+)\}/g, (_, key) => (map[key] !== undefined ? map[key] : `{${key}}`));
  }

  function formatInlineParam(raw) {
    const clean = String(raw || "").trim();
    if (!clean) return "$x, y$";
    return clean.includes("$") ? clean : `$${clean}$`;
  }

  function generatePlan(input) {
    const lang = LANG_TEMPLATES[input.lang] ? input.lang : "kaa";
    const tpl = LANG_TEMPLATES[lang];
    const visualTool = ENV_META[input.visualTool] ? input.visualTool : "GeoGebra";
    const envBlock = ENV_META[visualTool][lang];
    const dtsKey = DTS_SECTIONS[input.dtsKey] ? input.dtsKey : "functions";
    const dtsSectionObj = DTS_SECTIONS[dtsKey];
    const dtsName = dtsSectionObj[lang];
    const grade = String(input.grade || "7");
    const topic = (input.topic || "").trim() || (lang === "ru" ? "Линейная функция $y = kx + b$" : lang === "uz" ? "Chiziqli funksiya $y = kx + b$" : "Sızıqlı funkciya $y = kx + b$");
    const objective = (input.objective || "").trim() || (lang === "ru"
      ? "объяснять влияние параметров на поведение модели и строить график"
      : lang === "uz"
      ? "parametrlarning grafik va modelga ta'sirini tushuntirish"
      : "parametrlerdiń grafik hám modelge tásirin túsindiriw");
    const rawParams = (input.params || "").trim() || "y = kx + b";
    const inlineParams = formatInlineParam(rawParams);

    const ctxMap = {
      topic,
      objective,
      visual: visualTool,
      params: inlineParams,
      dts: dtsName,
      envQuestion: envBlock.question,
      envHomework: fillPlaceholders(envBlock.homework, { params: inlineParams })
    };

    const passportRows = [
      [tpl.passportFields.lang, tpl.passportFields.langName],
      [tpl.passportFields.grade, `${grade}${tpl.passportFields.gradeSuffix}`],
      [tpl.passportFields.dts, dtsName],
      [tpl.passportFields.topic, topic],
      [tpl.passportFields.objective, objective],
      [tpl.passportFields.visual, visualTool],
      [tpl.passportFields.params, inlineParams],
      [tpl.passportFields.duration, tpl.passportFields.durationVal]
    ];

    const timelineRows = tpl.stages.map((st) => ({
      stage: st.name,
      teacher: fillPlaceholders(st.teacher, ctxMap),
      student: fillPlaceholders(st.student, ctxMap),
      visualAction: fillPlaceholders(envBlock[st.visualKey], ctxMap)
    }));

    const guidingQuestions = tpl.guidingQuestions.map((q) => fillPlaceholders(q, ctxMap));

    const domainErrors = dtsSectionObj.errSpecific[lang] || [];
    const commonErrors = [
      ...domainErrors,
      [fillPlaceholders(tpl.commonErrorToolLabel, ctxMap), fillPlaceholders(envBlock.errorHint, ctxMap)]
    ];

    const homework = tpl.homeworkItems.map((h) => fillPlaceholders(h, ctxMap));

    return {
      id: `gen-${Date.now()}`,
      lang,
      grade,
      branch: dtsKey === "geometry" ? "geometry" : "algebra",
      dtsKey,
      dtsName,
      topic,
      objective,
      visualTool,
      internalEnv: ENV_META[visualTool].internalEnv,
      rawParams,
      tpl,
      passportRows,
      timelineRows,
      guidingQuestions,
      commonErrors,
      homework
    };
  }

  function planToPlainText(plan) {
    const lines = [];
    lines.push(`=== ${plan.tpl.planTitle} ===`);
    lines.push("");
    lines.push(plan.tpl.passportHeading);
    plan.passportRows.forEach(([k, v]) => lines.push(`- ${k}: ${v}`));
    lines.push("");
    lines.push(plan.tpl.timingHeading);
    plan.timelineRows.forEach((row) => {
      lines.push(`[${row.stage}]`);
      lines.push(`  * ${plan.tpl.cols.teacher}: ${row.teacher}`);
      lines.push(`  * ${plan.tpl.cols.student}: ${row.student}`);
      lines.push(`  * ${plan.tpl.cols.visual}: ${row.visualAction}`);
    });
    lines.push("");
    lines.push(plan.tpl.guidingHeading);
    plan.guidingQuestions.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    lines.push("");
    lines.push(plan.tpl.errorsHeading);
    plan.commonErrors.forEach(([m, f], i) => lines.push(`${i + 1}. ${m} -> ${f}`));
    lines.push("");
    lines.push(plan.tpl.homeworkHeading);
    plan.homework.forEach((h) => lines.push(`- ${h}`));
    return lines.join("\n");
  }

  window.LessonGenerator = {
    DTS_SECTIONS,
    ENV_META,
    generatePlan,
    planToPlainText
  };
})();
