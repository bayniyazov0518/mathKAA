/**
 * MathKAA: KAABaha diagnostika sorawları hám KAAOyın oyınlar dizimi (KAA / O‘Z / RU)
 * Barlıq formulalar LaTeX ($...$) formatında jazılǵan hám MathEngine arqalı kórsetiledi.
 */
window.APP_DATA = {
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
      id: "oyin-maydan",
      grade: "5–6",
      filePath: "./modules/kaa-oyin/games/maydan/index.html",
      i18n: {
        kaa: { title: "Maydan iyelew", desc: "Tárepleri, maydanı yamasa perimetri boyınsha tuwrı tórtmúyeshlik sızıp, qarsılasıńızdan kóbirek ketekshe iyeleń. Kompyuterge qarsı yamasa eki oyınshı." },
        uz: { title: "Maydon egallash", desc: "Tomonlari, yuzi yoki perimetri bo‘yicha to‘g‘ri to‘rtburchak chizib, raqibingizdan ko‘proq katak egallang. Kompyuterga qarshi yoki ikki o‘yinchi." },
        ru: { title: "Захват площади", desc: "Чертите прямоугольники по сторонам, площади или периметру и займите больше клеток, чем соперник. Против компьютера или вдвоём." }
      }
    },
    {
      id: "oyin-grafik",
      grade: "7–11",
      filePath: "./modules/kaa-oyin/games/grafik/index.html",
      i18n: {
        kaa: { title: "Juldızlı grafik", desc: "Funkciyanıń parametrlerin tańlap, grafikti barlıq juldızdan ótkeriń: tuwrı sızıq, parabola, kórsetkishli funkciya hám sinus. 25 basqısh." },
        uz: { title: "Yulduzli grafik", desc: "Funksiya parametrlarini tanlab, grafikni barcha yulduzlardan o‘tkazing: to‘g‘ri chiziq, parabola, ko‘rsatkichli funksiya va sinus. 25 bosqich." },
        ru: { title: "Звёздный график", desc: "Подберите параметры функции, чтобы график прошёл через все звёзды: прямая, парабола, показательная функция и синус. 25 уровней." }
      }
    }
  ]
};
