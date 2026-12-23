// Generated from content/diagnostics.json. Edit that and run: node scripts/build-content.mjs
window.KAA_DIAGNOSTICS = [
  {
    "id": "linear-7",
    "grade": 7,
    "title": {
      "kaa": "Sızıqlı funkciya",
      "uz": "Chiziqli funksiya",
      "ru": "Линейная функция"
    },
    "skills": [
      {
        "id": "slope-sign",
        "title": {
          "kaa": "Qıyalıq k belgisi",
          "uz": "k koeffitsiyenti ishorasi",
          "ru": "Знак коэффициента k"
        }
      },
      {
        "id": "oy-intercept",
        "title": {
          "kaa": "OY penen kesilisiw",
          "uz": "OY bilan kesishish",
          "ru": "Пересечение с OY"
        }
      },
      {
        "id": "two-points",
        "title": {
          "kaa": "Eki noqat boyınsha k",
          "uz": "Ikki nuqta bo‘yicha k",
          "ru": "k по двум точкам"
        }
      },
      {
        "id": "ox-intercept",
        "title": {
          "kaa": "OX penen kesilisiw",
          "uz": "OX bilan kesishish",
          "ru": "Пересечение с OX"
        }
      },
      {
        "id": "parallel",
        "title": {
          "kaa": "Parallel tuwrılar",
          "uz": "Parallel to‘g‘ri chiziqlar",
          "ru": "Параллельные прямые"
        }
      }
    ],
    "questions": [
      {
        "id": "lin7-01",
        "skill": "slope-sign",
        "bloom": "remember",
        "correctIndex": 1,
        "prompt": {
          "kaa": "$y=-3x+4$ funkciyası haqqında qaysı pikir durıs?",
          "uz": "$y=-3x+4$ funksiyasi haqida qaysi fikr to‘g‘ri?",
          "ru": "Какое утверждение о функции $y=-3x+4$ верно?"
        },
        "explanation": {
          "kaa": "$k=-3<0$, sonlıqtan funkciya kemiwshi.",
          "uz": "$k=-3<0$, shuning uchun funksiya kamayuvchi.",
          "ru": "$k=-3<0$, поэтому функция убывает."
        },
        "options": [
          {
            "text": {
              "kaa": "Funkciya ósiwshi",
              "uz": "Funksiya o‘suvchi",
              "ru": "Функция возрастает"
            },
            "cause": {
              "kaa": "$b=4$ oń san, biraq ósiw yamasa kemiwdi $k$ belgisi anıqlaydı.",
              "uz": "$b=4$ musbat, lekin o‘sish yoki kamayishni $k$ ishorasi belgilaydi.",
              "ru": "$b=4$ положительно, но возрастание или убывание определяет знак $k$."
            }
          },
          {
            "text": {
              "kaa": "Funkciya kemiwshi",
              "uz": "Funksiya kamayuvchi",
              "ru": "Функция убывает"
            }
          },
          {
            "text": {
              "kaa": "Grafik $OX$ kósherine parallel",
              "uz": "Grafik $OX$ o‘qiga parallel",
              "ru": "График параллелен оси $OX$"
            },
            "cause": {
              "kaa": "Bul tek $k=0$ bolǵanda durıs.",
              "uz": "Bu faqat $k=0$ bo‘lganda to‘g‘ri.",
              "ru": "Это верно только при $k=0$."
            }
          },
          {
            "text": {
              "kaa": "Grafik $(0;0)$ noqatınan ótedi",
              "uz": "Grafik $(0;0)$ nuqtadan o‘tadi",
              "ru": "График проходит через точку $(0;0)$"
            },
            "cause": {
              "kaa": "Bul tek $b=0$ bolǵanda durıs, bul jerde $b=4$.",
              "uz": "Bu faqat $b=0$ bo‘lganda to‘g‘ri, bu yerda $b=4$.",
              "ru": "Это верно только при $b=0$, а здесь $b=4$."
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -3,
              4
            ]
          ]
        }
      },
      {
        "id": "lin7-02",
        "skill": "slope-sign",
        "bloom": "apply",
        "correctIndex": 2,
        "prompt": {
          "kaa": "Qaysı funkciya kemiwshi?",
          "uz": "Qaysi funksiya kamayuvchi?",
          "ru": "Какая функция убывает?"
        },
        "explanation": {
          "kaa": "$y=5-2x$ ti $y=-2x+5$ dep jazamız: $k=-2<0$.",
          "uz": "$y=5-2x$ ni $y=-2x+5$ deb yozamiz: $k=-2<0$.",
          "ru": "Запишем $y=5-2x$ как $y=-2x+5$: $k=-2<0$."
        },
        "options": [
          {
            "text": {
              "kaa": "$y=4x-7$",
              "uz": "$y=4x-7$",
              "ru": "$y=4x-7$"
            },
            "cause": {
              "kaa": "Minus belgisi $b$ da turıptı, al $k=4$ oń san.",
              "uz": "Minus ishorasi $b$ da, $k=4$ esa musbat.",
              "ru": "Минус стоит у $b$, а $k=4$ положительно."
            },
            "graph": {
              "lines": [
                [
                  4,
                  -7
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-6$",
              "uz": "$y=-6$",
              "ru": "$y=-6$"
            },
            "cause": {
              "kaa": "Bul turaqlı funkciya: $k=0$. Ol óspeydi de, kemeymeydi de.",
              "uz": "Bu o‘zgarmas funksiya: $k=0$. U o‘smaydi ham, kamaymaydi ham.",
              "ru": "Это постоянная функция: $k=0$. Она не возрастает и не убывает."
            },
            "graph": {
              "lines": [
                [
                  0,
                  -6
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=5-2x$",
              "uz": "$y=5-2x$",
              "ru": "$y=5-2x$"
            }
          },
          {
            "text": {
              "kaa": "$y=0.5x$",
              "uz": "$y=0.5x$",
              "ru": "$y=0.5x$"
            },
            "cause": {
              "kaa": "$0.5$ birden kishi bolsa da, oń san. Funkciya ósiwshi.",
              "uz": "$0.5$ birdan kichik bo‘lsa ham, musbat. Funksiya o‘suvchi.",
              "ru": "$0.5$ меньше единицы, но положительно. Функция возрастает."
            },
            "graph": {
              "lines": [
                [
                  0.5,
                  0
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -2,
              5
            ]
          ]
        }
      },
      {
        "id": "lin7-03",
        "skill": "oy-intercept",
        "bloom": "apply",
        "correctIndex": 0,
        "prompt": {
          "kaa": "$y=5x-2$ grafigi $OY$ kósherin qaysı noqatta kesedi?",
          "uz": "$y=5x-2$ grafigi $OY$ o‘qini qaysi nuqtada kesadi?",
          "ru": "В какой точке график $y=5x-2$ пересекает ось $OY$?"
        },
        "explanation": {
          "kaa": "$x=0$ qoyamız: $y=5\\cdot 0-2=-2$.",
          "uz": "$x=0$ qo‘yamiz: $y=5\\cdot 0-2=-2$.",
          "ru": "Подставим $x=0$: $y=5\\cdot 0-2=-2$."
        },
        "options": [
          {
            "text": {
              "kaa": "$(0;-2)$",
              "uz": "$(0;-2)$",
              "ru": "$(0;-2)$"
            }
          },
          {
            "text": {
              "kaa": "$(0;5)$",
              "uz": "$(0;5)$",
              "ru": "$(0;5)$"
            },
            "cause": {
              "kaa": "$b$ ornına $k$ alınǵan.",
              "uz": "$b$ o‘rniga $k$ olingan.",
              "ru": "Вместо $b$ взято $k$."
            },
            "graph": {
              "points": [
                [
                  0,
                  5
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$(-2;0)$",
              "uz": "$(-2;0)$",
              "ru": "$(-2;0)$"
            },
            "cause": {
              "kaa": "Koordinatalar ornı almasqan. $OY$ kósherinde $x=0$ boladı.",
              "uz": "Koordinatalar o‘rni almashgan. $OY$ o‘qida $x=0$ bo‘ladi.",
              "ru": "Координаты переставлены. На оси $OY$ выполняется $x=0$."
            },
            "graph": {
              "points": [
                [
                  -2,
                  0
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$(\\frac{2}{5};0)$",
              "uz": "$(\\frac{2}{5};0)$",
              "ru": "$(\\frac{2}{5};0)$"
            },
            "cause": {
              "kaa": "Bul $OX$ kósheri menen kesilisiw noqatı.",
              "uz": "Bu $OX$ o‘qi bilan kesishish nuqtasi.",
              "ru": "Это точка пересечения с осью $OX$."
            },
            "graph": {
              "points": [
                [
                  0.4,
                  0
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              5,
              -2
            ]
          ],
          "points": [
            [
              0,
              -2
            ]
          ]
        }
      },
      {
        "id": "lin7-04",
        "skill": "oy-intercept",
        "bloom": "analyze",
        "correctIndex": 3,
        "prompt": {
          "kaa": "Tuwrı sızıq $OY$ kósherin $(0;3)$ noqatında kesedi hám $k=-2$. Onıń formulası qaysı?",
          "uz": "To‘g‘ri chiziq $OY$ o‘qini $(0;3)$ nuqtada kesadi va $k=-2$. Uning formulasi qaysi?",
          "ru": "Прямая пересекает ось $OY$ в точке $(0;3)$, и $k=-2$. Какова её формула?"
        },
        "explanation": {
          "kaa": "$k=-2$, $b=3$, demek $y=-2x+3$.",
          "uz": "$k=-2$, $b=3$, demak $y=-2x+3$.",
          "ru": "$k=-2$, $b=3$, значит $y=-2x+3$."
        },
        "options": [
          {
            "text": {
              "kaa": "$y=3x-2$",
              "uz": "$y=3x-2$",
              "ru": "$y=3x-2$"
            },
            "cause": {
              "kaa": "$k$ hám $b$ orınları almasqan.",
              "uz": "$k$ va $b$ o‘rinlari almashgan.",
              "ru": "$k$ и $b$ переставлены."
            },
            "graph": {
              "lines": [
                [
                  3,
                  -2
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=2x+3$",
              "uz": "$y=2x+3$",
              "ru": "$y=2x+3$"
            },
            "cause": {
              "kaa": "$k$ nıń minus belgisi túsip qalǵan.",
              "uz": "$k$ ning minus ishorasi tushib qolgan.",
              "ru": "Потерян минус у $k$."
            },
            "graph": {
              "lines": [
                [
                  2,
                  3
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-2x-3$",
              "uz": "$y=-2x-3$",
              "ru": "$y=-2x-3$"
            },
            "cause": {
              "kaa": "$b$ nıń belgisi qáte. Bul sızıq $(0;-3)$ noqatınan ótedi.",
              "uz": "$b$ ning ishorasi xato. Bu chiziq $(0;-3)$ nuqtadan o‘tadi.",
              "ru": "Неверный знак $b$. Эта прямая проходит через $(0;-3)$."
            },
            "graph": {
              "lines": [
                [
                  -2,
                  -3
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-2x+3$",
              "uz": "$y=-2x+3$",
              "ru": "$y=-2x+3$"
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -2,
              3
            ]
          ],
          "points": [
            [
              0,
              3
            ]
          ]
        }
      },
      {
        "id": "lin7-05",
        "skill": "two-points",
        "bloom": "apply",
        "correctIndex": 1,
        "prompt": {
          "kaa": "Tuwrı sızıq $(0;2)$ hám $(2;8)$ noqatlarınan ótedi. $k$ neshege teń?",
          "uz": "To‘g‘ri chiziq $(0;2)$ va $(2;8)$ nuqtalardan o‘tadi. $k$ nechaga teng?",
          "ru": "Прямая проходит через точки $(0;2)$ и $(2;8)$. Чему равен $k$?"
        },
        "explanation": {
          "kaa": "$k=\\frac{8-2}{2-0}=\\frac{6}{2}=3$",
          "uz": "$k=\\frac{8-2}{2-0}=\\frac{6}{2}=3$",
          "ru": "$k=\\frac{8-2}{2-0}=\\frac{6}{2}=3$"
        },
        "options": [
          {
            "text": {
              "kaa": "$\\frac{1}{3}$",
              "uz": "$\\frac{1}{3}$",
              "ru": "$\\frac{1}{3}$"
            },
            "cause": {
              "kaa": "Bólshek awdarılǵan: $\\Delta x$ ti $\\Delta y$ ke bólgen.",
              "uz": "Kasr teskari: $\\Delta x$ ni $\\Delta y$ ga bo‘lgan.",
              "ru": "Дробь перевёрнута: $\\Delta x$ разделено на $\\Delta y$."
            },
            "graph": {
              "lines": [
                [
                  0.3333333333,
                  2
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$3$",
              "uz": "$3$",
              "ru": "$3$"
            }
          },
          {
            "text": {
              "kaa": "$4$",
              "uz": "$4$",
              "ru": "$4$"
            },
            "cause": {
              "kaa": "Tek ekinshi noqat alınǵan: $8:2$. Birinshi noqattı alıw umıtılǵan.",
              "uz": "Faqat ikkinchi nuqta olingan: $8:2$. Birinchi nuqtani ayirish unutilgan.",
              "ru": "Взята только вторая точка: $8:2$. Первую точку забыли вычесть."
            },
            "graph": {
              "lines": [
                [
                  4,
                  2
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$6$",
              "uz": "$6$",
              "ru": "$6$"
            },
            "cause": {
              "kaa": "Tek $\\Delta y=6$ tabılǵan, $\\Delta x=2$ ge bólinbegen.",
              "uz": "Faqat $\\Delta y=6$ topilgan, $\\Delta x=2$ ga bo‘linmagan.",
              "ru": "Найдено только $\\Delta y=6$, не разделено на $\\Delta x=2$."
            },
            "graph": {
              "lines": [
                [
                  6,
                  2
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              3,
              2
            ]
          ],
          "points": [
            [
              0,
              2
            ],
            [
              2,
              8
            ]
          ]
        }
      },
      {
        "id": "lin7-06",
        "skill": "two-points",
        "bloom": "apply",
        "correctIndex": 2,
        "prompt": {
          "kaa": "Tuwrı sızıq $(1;5)$ hám $(3;1)$ noqatlarınan ótedi. $k$ neshege teń?",
          "uz": "To‘g‘ri chiziq $(1;5)$ va $(3;1)$ nuqtalardan o‘tadi. $k$ nechaga teng?",
          "ru": "Прямая проходит через точки $(1;5)$ и $(3;1)$. Чему равен $k$?"
        },
        "explanation": {
          "kaa": "$k=\\frac{1-5}{3-1}=\\frac{-4}{2}=-2$",
          "uz": "$k=\\frac{1-5}{3-1}=\\frac{-4}{2}=-2$",
          "ru": "$k=\\frac{1-5}{3-1}=\\frac{-4}{2}=-2$"
        },
        "options": [
          {
            "text": {
              "kaa": "$2$",
              "uz": "$2$",
              "ru": "$2$"
            },
            "cause": {
              "kaa": "Belgi joǵalǵan: $1-5=-4$. $x$ ósedi, $y$ kemeyedi, demek $k<0$.",
              "uz": "Ishora yo‘qolgan: $1-5=-4$. $x$ ortadi, $y$ kamayadi, demak $k<0$.",
              "ru": "Потерян знак: $1-5=-4$. $x$ растёт, $y$ убывает, значит $k<0$."
            },
            "graph": {
              "lines": [
                [
                  2,
                  3
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$-4$",
              "uz": "$-4$",
              "ru": "$-4$"
            },
            "cause": {
              "kaa": "Tek $\\Delta y=-4$ tabılǵan, $\\Delta x=2$ ge bólinbegen.",
              "uz": "Faqat $\\Delta y=-4$ topilgan, $\\Delta x=2$ ga bo‘linmagan.",
              "ru": "Найдено только $\\Delta y=-4$, не разделено на $\\Delta x=2$."
            },
            "graph": {
              "lines": [
                [
                  -4,
                  9
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$-2$",
              "uz": "$-2$",
              "ru": "$-2$"
            }
          },
          {
            "text": {
              "kaa": "$-\\frac{1}{2}$",
              "uz": "$-\\frac{1}{2}$",
              "ru": "$-\\frac{1}{2}$"
            },
            "cause": {
              "kaa": "Bólshek awdarılǵan: $\\Delta x$ ti $\\Delta y$ ke bólgen.",
              "uz": "Kasr teskari: $\\Delta x$ ni $\\Delta y$ ga bo‘lgan.",
              "ru": "Дробь перевёрнута: $\\Delta x$ разделено на $\\Delta y$."
            },
            "graph": {
              "lines": [
                [
                  -0.5,
                  5.5
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -2,
              7
            ]
          ],
          "points": [
            [
              1,
              5
            ],
            [
              3,
              1
            ]
          ]
        }
      },
      {
        "id": "lin7-07",
        "skill": "ox-intercept",
        "bloom": "apply",
        "correctIndex": 2,
        "prompt": {
          "kaa": "$y=2x-6$ grafigi $OX$ kósherin qaysı noqatta kesedi?",
          "uz": "$y=2x-6$ grafigi $OX$ o‘qini qaysi nuqtada kesadi?",
          "ru": "В какой точке график $y=2x-6$ пересекает ось $OX$?"
        },
        "explanation": {
          "kaa": "$y=0$ qoyamız: $2x-6=0$, $2x=6$, $x=3$.",
          "uz": "$y=0$ qo‘yamiz: $2x-6=0$, $2x=6$, $x=3$.",
          "ru": "Подставим $y=0$: $2x-6=0$, $2x=6$, $x=3$."
        },
        "options": [
          {
            "text": {
              "kaa": "$(0;-6)$",
              "uz": "$(0;-6)$",
              "ru": "$(0;-6)$"
            },
            "cause": {
              "kaa": "Bul $OY$ kósheri menen kesilisiw noqatı: $y=0$ ornına $x=0$ qoyılǵan.",
              "uz": "Bu $OY$ o‘qi bilan kesishish nuqtasi: $y=0$ o‘rniga $x=0$ qo‘yilgan.",
              "ru": "Это точка пересечения с осью $OY$: вместо $y=0$ подставлено $x=0$."
            },
            "graph": {
              "points": [
                [
                  0,
                  -6
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$(-3;0)$",
              "uz": "$(-3;0)$",
              "ru": "$(-3;0)$"
            },
            "cause": {
              "kaa": "Belgide qáte bar: $2x=6$ boladı, $2x=-6$ emes.",
              "uz": "Ishorada xato bor: $2x=6$ bo‘ladi, $2x=-6$ emas.",
              "ru": "Ошибка в знаке: $2x=6$, а не $2x=-6$."
            },
            "graph": {
              "points": [
                [
                  -3,
                  0
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$(3;0)$",
              "uz": "$(3;0)$",
              "ru": "$(3;0)$"
            }
          },
          {
            "text": {
              "kaa": "$(6;0)$",
              "uz": "$(6;0)$",
              "ru": "$(6;0)$"
            },
            "cause": {
              "kaa": "$2x=6$ durıs, biraq eki tárepin $2$ ge bóliw umıtılǵan.",
              "uz": "$2x=6$ to‘g‘ri, lekin ikki tomonni $2$ ga bo‘lish unutilgan.",
              "ru": "$2x=6$ верно, но забыли разделить обе части на $2$."
            },
            "graph": {
              "points": [
                [
                  6,
                  0
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              2,
              -6
            ]
          ],
          "points": [
            [
              3,
              0
            ]
          ]
        }
      },
      {
        "id": "lin7-08",
        "skill": "ox-intercept",
        "bloom": "apply",
        "correctIndex": 0,
        "prompt": {
          "kaa": "$x$ tıń qaysı mánisinde $y=-4x+8$ funkciyası nolge teń boladı?",
          "uz": "$x$ ning qaysi qiymatida $y=-4x+8$ funksiyasi nolga teng bo‘ladi?",
          "ru": "При каком значении $x$ функция $y=-4x+8$ равна нулю?"
        },
        "explanation": {
          "kaa": "$-4x+8=0$, $4x=8$, $x=2$.",
          "uz": "$-4x+8=0$, $4x=8$, $x=2$.",
          "ru": "$-4x+8=0$, $4x=8$, $x=2$."
        },
        "options": [
          {
            "text": {
              "kaa": "$x=2$",
              "uz": "$x=2$",
              "ru": "$x=2$"
            }
          },
          {
            "text": {
              "kaa": "$x=-2$",
              "uz": "$x=-2$",
              "ru": "$x=-2$"
            },
            "cause": {
              "kaa": "Belgide qáte bar: $-4x=-8$ teńlemesinen $x=2$ shıǵadı.",
              "uz": "Ishorada xato bor: $-4x=-8$ tenglamadan $x=2$ chiqadi.",
              "ru": "Ошибка в знаке: из $-4x=-8$ следует $x=2$."
            },
            "graph": {
              "points": [
                [
                  -2,
                  0
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$x=8$",
              "uz": "$x=8$",
              "ru": "$x=8$"
            },
            "cause": {
              "kaa": "Bul $b$ sanı, yaǵnıy $x=0$ bolǵandaǵı $y$ mánisi.",
              "uz": "Bu $b$ soni, ya’ni $x=0$ bo‘lgandagi $y$ qiymati.",
              "ru": "Это число $b$, то есть значение $y$ при $x=0$."
            },
            "graph": {
              "points": [
                [
                  8,
                  0
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$x=\\frac{1}{2}$",
              "uz": "$x=\\frac{1}{2}$",
              "ru": "$x=\\frac{1}{2}$"
            },
            "cause": {
              "kaa": "Bóliw tártibi almasqan: $8:4=2$, al $4:8=\\frac{1}{2}$.",
              "uz": "Bo‘lish tartibi almashgan: $8:4=2$, $4:8=\\frac{1}{2}$ esa xato.",
              "ru": "Перепутан порядок деления: нужно $8:4=2$, а не $4:8=\\frac{1}{2}$."
            },
            "graph": {
              "points": [
                [
                  0.5,
                  0
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -4,
              8
            ]
          ],
          "points": [
            [
              2,
              0
            ]
          ]
        }
      },
      {
        "id": "lin7-09",
        "skill": "parallel",
        "bloom": "analyze",
        "correctIndex": 3,
        "prompt": {
          "kaa": "Qaysı juptaǵı tuwrılar parallel?",
          "uz": "Qaysi juftlikdagi to‘g‘ri chiziqlar parallel?",
          "ru": "В какой паре прямые параллельны?"
        },
        "explanation": {
          "kaa": "$k_1=k_2=2.5$, al $-1\\neq 7$. Demek, tuwrılar parallel.",
          "uz": "$k_1=k_2=2.5$, $-1\\neq 7$. Demak, to‘g‘ri chiziqlar parallel.",
          "ru": "$k_1=k_2=2.5$ и $-1\\neq 7$. Значит, прямые параллельны."
        },
        "options": [
          {
            "text": {
              "kaa": "$y=2x+3$ hám $y=-2x+3$",
              "uz": "$y=2x+3$ va $y=-2x+3$",
              "ru": "$y=2x+3$ и $y=-2x+3$"
            },
            "cause": {
              "kaa": "Bul jerde $b$ teń, al $k$ hár qıylı. Tuwrılar $(0;3)$ noqatında kesilisedi.",
              "uz": "Bu yerda $b$ teng, $k$ esa har xil. To‘g‘ri chiziqlar $(0;3)$ nuqtada kesishadi.",
              "ru": "Здесь равны $b$, а $k$ различны. Прямые пересекаются в точке $(0;3)$."
            },
            "graph": {
              "lines": [
                [
                  2,
                  3
                ],
                [
                  -2,
                  3
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=x+4$ hám $y=4x+1$",
              "uz": "$y=x+4$ va $y=4x+1$",
              "ru": "$y=x+4$ и $y=4x+1$"
            },
            "cause": {
              "kaa": "Bir formuladaǵı $b=4$ ekinshisindegi $k=4$ penen salıstırılǵan. $k$ lar: $1$ hám $4$.",
              "uz": "Bir formuladagi $b=4$ ikkinchisidagi $k=4$ bilan solishtirilgan. $k$ lar: $1$ va $4$.",
              "ru": "$b=4$ одной формулы сравнили с $k=4$ другой. Коэффициенты $k$: $1$ и $4$."
            },
            "graph": {
              "lines": [
                [
                  1,
                  4
                ],
                [
                  4,
                  1
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-x$ hám $y=x$",
              "uz": "$y=-x$ va $y=x$",
              "ru": "$y=-x$ и $y=x$"
            },
            "cause": {
              "kaa": "$k$ belgileri qarama-qarsı: $-1$ hám $1$. Tuwrılar $(0;0)$ noqatında kesilisedi.",
              "uz": "$k$ ishoralari qarama-qarshi: $-1$ va $1$. To‘g‘ri chiziqlar $(0;0)$ nuqtada kesishadi.",
              "ru": "Знаки $k$ противоположны: $-1$ и $1$. Прямые пересекаются в точке $(0;0)$."
            },
            "graph": {
              "lines": [
                [
                  -1,
                  0
                ],
                [
                  1,
                  0
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=2.5x-1$ hám $y=2.5x+7$",
              "uz": "$y=2.5x-1$ va $y=2.5x+7$",
              "ru": "$y=2.5x-1$ и $y=2.5x+7$"
            }
          }
        ],
        "graph": {
          "lines": [
            [
              2.5,
              -1
            ],
            [
              2.5,
              7
            ]
          ]
        }
      },
      {
        "id": "lin7-10",
        "skill": "parallel",
        "bloom": "analyze",
        "correctIndex": 1,
        "prompt": {
          "kaa": "Qaysı tuwrı $y=-3x+2$ ge parallel hám $(0;5)$ noqatınan ótedi?",
          "uz": "Qaysi to‘g‘ri chiziq $y=-3x+2$ ga parallel va $(0;5)$ nuqtadan o‘tadi?",
          "ru": "Какая прямая параллельна $y=-3x+2$ и проходит через точку $(0;5)$?"
        },
        "explanation": {
          "kaa": "Parallel bolıwı ushın $k=-3$, al $(0;5)$ noqatınan $b=5$ shıǵadı.",
          "uz": "Parallel bo‘lishi uchun $k=-3$, $(0;5)$ nuqtadan esa $b=5$ chiqadi.",
          "ru": "Для параллельности $k=-3$, а из точки $(0;5)$ получаем $b=5$."
        },
        "options": [
          {
            "text": {
              "kaa": "$y=3x+5$",
              "uz": "$y=3x+5$",
              "ru": "$y=3x+5$"
            },
            "cause": {
              "kaa": "$k$ nıń belgisi ózgergen. Parallel tuwrılarda $k$ belgisi menen teń boladı.",
              "uz": "$k$ ning ishorasi o‘zgargan. Parallel to‘g‘ri chiziqlarda $k$ ishorasi bilan teng bo‘ladi.",
              "ru": "Изменён знак $k$. У параллельных прямых $k$ равны вместе со знаком."
            },
            "graph": {
              "lines": [
                [
                  3,
                  5
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-3x+5$",
              "uz": "$y=-3x+5$",
              "ru": "$y=-3x+5$"
            }
          },
          {
            "text": {
              "kaa": "$y=5x+2$",
              "uz": "$y=5x+2$",
              "ru": "$y=5x+2$"
            },
            "cause": {
              "kaa": "$5$ sanı $b$ ornına $k$ ǵa qoyılǵan.",
              "uz": "$5$ soni $b$ o‘rniga $k$ ga qo‘yilgan.",
              "ru": "Число $5$ поставлено вместо $k$, а не вместо $b$."
            },
            "graph": {
              "lines": [
                [
                  5,
                  2
                ]
              ]
            }
          },
          {
            "text": {
              "kaa": "$y=-3x+2$",
              "uz": "$y=-3x+2$",
              "ru": "$y=-3x+2$"
            },
            "cause": {
              "kaa": "Bul berilgen tuwrınıń ózi. Ol $(0;5)$ noqatınan ótpeydi.",
              "uz": "Bu berilgan to‘g‘ri chiziqning o‘zi. U $(0;5)$ nuqtadan o‘tmaydi.",
              "ru": "Это сама данная прямая. Она не проходит через точку $(0;5)$."
            },
            "graph": {
              "lines": [
                [
                  -3,
                  2
                ]
              ]
            }
          }
        ],
        "graph": {
          "lines": [
            [
              -3,
              2
            ],
            [
              -3,
              5
            ]
          ],
          "points": [
            [
              0,
              5
            ]
          ]
        }
      }
    ]
  }
];
