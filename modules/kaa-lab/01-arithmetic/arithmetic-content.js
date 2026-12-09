(function () {
  "use strict";
  const keys = "grade theory simulation experiment tasks assessment teacher objective parameters apply reset line return nextTrial first second quantity temperature elevation direction directionRule distance opposite magnitude domain integers natural sort sortHelp ascending descending shuffle sorted tryAgain negative neutral positive left right stationary earlier later".split(" ");
  const common = {
    kaa:"Klass|Teoriya|Simulyaciya|Tájiriybe|Tapsırmalar|Bilimdi tekseriw|Muǵallimge|Maqset|Parametrler|Kórsetiw|Qayta|San tuwrısı|Laboratoriyalarǵa qaytıw|Keyingi mısal|Birinshi san|Ekinshi san|Muǵdar|Temperatura|Teńiz betinen biyiklik|Baǵıt|Nol — baslanǵısh noqat.|Nolden aralıq|Qarama-qarsı san|Modullerdi salıstırıw|Sanlar jıyını|Pútin sanlar|Natural sanlar|Retlew|Kartalardı súyrep aparıń yamasa kórsetki túymelerin basıń.|Ósiw retinde|Kemeyiw retinde|Aralastırıw|Durıs ret!|Jáne sınap kóriń.|Teris|Nol|Oń|Shepke|Ońǵa|Jıljımaydı|Aldınǵı orınǵa|Keyingi orınǵa",
    uz:"Sinf|Nazariya|Simulyatsiya|Tajriba|Topshiriqlar|Bilimni tekshirish|O‘qituvchiga|Maqsad|Parametrlar|Ko‘rsatish|Qayta|Sonlar o‘qi|Laboratoriyalarga qaytish|Keyingi misol|Birinchi son|Ikkinchi son|Miqdor|Harorat|Dengiz sathidan balandlik|Yo‘nalish|Nol — boshlang‘ich nuqta.|Noldan masofa|Qarama-qarshi son|Modullarni taqqoslash|Sonlar to‘plami|Butun sonlar|Natural sonlar|Tartiblash|Kartalarni sudrang yoki strelka tugmalarini bosing.|O‘sish tartibida|Kamayish tartibida|Aralashtirish|To‘g‘ri tartib!|Yana urinib ko‘ring.|Manfiy|Nol|Musbat|Chapga|O‘ngga|Siljimaydi|Oldingi o‘ringa|Keyingi o‘ringa",
    ru:"Класс|Теория|Симуляция|Эксперимент|Задания|Проверка знаний|Учителю|Цель|Параметры|Показать|Сбросить|Числовая прямая|Вернуться к лабораториям|Следующий пример|Первое число|Второе число|Величина|Температура|Высота над уровнем моря|Направление|Ноль — точка отсчёта.|Расстояние от нуля|Противоположное число|Сравнение модулей|Множество чисел|Целые числа|Натуральные числа|Упорядочивание|Перетащите карточки или нажимайте кнопки со стрелками.|По возрастанию|По убыванию|Перемешать|Верный порядок!|Попробуйте ещё раз.|Отрицательное|Ноль|Положительное|Влево|Вправо|Без движения|На позицию раньше|На позицию позже"
  };
  const lessons = {
    3:{
      kaa:["Oń hám teris sanlar","6","Tańba arqalı nolden joqarı, tómen yamasa nolde ekenin anıqlań.","Oń sanlar nolden úlken, teris sanlar nolden kishi. Nol — oń da, teris te emes.","−8 di muzlaw noqatına hám teńiz betine salıstırıń.|0 di tańlap, úsh modelde baslanǵısh noqatın tabıń.|+8 di tańlap, baǵıttı salıstırıń.","−3 °C, teńiz betinde 0 m hám +5 m mısalların klassifikaciyalań.","Hár modelde noldiń neni bildiretuǵının oqıwshılardan sorań."],
      uz:["Musbat va manfiy sonlar","6","Ishoraga qarab miqdorning noldan yuqori, past yoki nol ekanini aniqlang.","Musbat sonlar noldan katta, manfiy sonlar noldan kichik. Nol musbat ham, manfiy ham emas.","−8 ni muzlash nuqtasi va dengiz sathiga taqqoslang.|0 ni tanlab, uch modelda tayanch nuqtani toping.|+8 ni tanlab, yo‘nalishni taqqoslang.","−3 °C, dengiz sathida 0 m va +5 m misollarini tasniflang.","Har bir modelda nol nimani anglatishini o‘quvchilardan so‘rang."],
      ru:["Положительные и отрицательные числа","6","Определяйте положение величины относительно нуля по её знаку.","Положительные числа больше нуля, отрицательные — меньше. Ноль не является ни положительным, ни отрицательным.","Сравните −8 с точкой замерзания и уровнем моря.|Выберите 0 и найдите начало отсчёта в трёх моделях.|Выберите +8 и сравните направление.","Классифицируйте −3 °C, 0 м на уровне моря и +5 м.","Спросите учеников, что означает ноль в каждой модели."]
    },
    4:{
      kaa:["Sannıń moduli","6–7","Moduldi nolden aralıq retinde tabıń hám salıstırıń.","|a| — a sanınan nolge shekemgi aralıq. a hám −a nolge salıstırǵanda simmetriyalı. |0| = 0.","−6 hám 6 noqatların belgileń.|−9 hám 4 modullerin salıstırıń.|0 di tańlap, onıń qarama-qarsı sanın tabıń.","|−12|, |7| hám |0| dı esaplań. −12 hám 7 sanların da salıstırıń.","Sanlardı salıstırıw menen olardıń modullerin salıstırıw ayırmasın talqılań."],
      uz:["Sonning moduli","6–7","Modulni noldan masofa sifatida toping va taqqoslang.","|a| — a sonidan nolgacha masofa. a va −a nolga nisbatan simmetrik. |0| = 0.","−6 va 6 nuqtalarini belgilang.|−9 va 4 modullarini taqqoslang.|0 ni tanlab, unga qarama-qarshi sonni toping.","|−12|, |7| va |0| ni hisoblang. −12 va 7 sonlarini ham taqqoslang.","Sonlarni taqqoslash bilan ularning modullarini taqqoslash farqini muhokama qiling."],
      ru:["Модуль числа","6–7","Находите модуль как расстояние от нуля и сравнивайте модули.","|a| — расстояние от a до нуля. Точки a и −a симметричны относительно нуля. |0| = 0.","Отметьте −6 и 6.|Сравните модули чисел −9 и 4.|Выберите 0 и найдите противоположное число.","Вычислите |−12|, |7| и |0|. Сравните также сами числа −12 и 7.","Обсудите разницу между сравнением чисел и сравнением их модулей."]
    },
    5:{
      kaa:["Sanlardı salıstırıw","5–6","San tuwrısı arqalı eki sandı salıstırıń hám sanlar dizimin retleń.","San tuwrısında sheptegi san kishi. Natural sanlar 1 den baslanadı, pútin sanlar teris sanlardı hám noldi de qamtıydı.","−8 hám −3 noqatların salıstırıń.|Eki birdey san ushın teńlikti tekseriń.|Natural sanlarǵa ótip, kartalardı eki baǵıtta retleń.","−7, 2, 0 hám −3 sanların ósiw, soń kemeyiw retinde jaylastırıń.","Eki teris sandı salıstırǵanda olardıń san tuwrısındaǵı ornın dálil retinde paydalanıń."],
      uz:["Sonlarni taqqoslash","5–6","Sonlar o‘qida ikki sonni taqqoslang va sonlar ro‘yxatini tartiblang.","Sonlar o‘qida chapdagi son kichik. Natural sonlar 1 dan boshlanadi, butun sonlarga manfiy sonlar va nol ham kiradi.","−8 va −3 nuqtalarini taqqoslang.|Ikkita bir xil son uchun tenglikni tekshiring.|Natural sonlarga o‘tib, kartalarni ikki yo‘nalishda tartiblang.","−7, 2, 0 va −3 ni o‘sish va kamayish tartibida joylashtiring.","Ikki manfiy sonni taqqoslashda sonlar o‘qidagi joylashuvini dalil sifatida ishlating."],
      ru:["Сравнение чисел","5–6","Сравнивайте два числа на числовой прямой и упорядочивайте наборы.","На числовой прямой число слева меньше. Натуральные числа начинаются с 1, а целые включают также отрицательные числа и ноль.","Сравните точки −8 и −3.|Проверьте равенство двух одинаковых чисел.|Перейдите к натуральным числам и упорядочьте карточки в обоих направлениях.","Расположите −7, 2, 0 и −3 по возрастанию, затем по убыванию.","При сравнении двух отрицательных чисел попросите обосновать ответ их положением на прямой."]
    }
  };
  const prompts = {
    3:{
      kaa:["−5 qanday san?","0 qanday san?","+7 qanday san?","Teńiz betinen 4 m tómen?","−3 qaysı baǵıttı kórsetedi?"],
      uz:["−5 qanday son?","0 qanday son?","+7 qanday son?","Dengiz sathidan 4 m past?","−3 qaysi yo‘nalishni bildiradi?"],
      ru:["Какой знак у −5?","Как классифицируется 0?","Какой знак у +7?","Как обозначить 4 м ниже уровня моря?","Куда указывает −3?"]
    },
    4:{
      kaa:["|−7| neshe?","−8 ge qarama-qarsı san?","|0| neshe?","|−9| hám |4| arasındaǵı belgi?","|−6| hám |6| arasındaǵı belgi?"],
      uz:["|−7| nechaga teng?","−8 ga qarama-qarshi son?","|0| nechaga teng?","|−9| va |4| orasidagi belgi?","|−6| va |6| orasidagi belgi?"],
      ru:["Чему равен |−7|?","Какое число противоположно −8?","Чему равен |0|?","Какой знак между |−9| и |4|?","Какой знак между |−6| и |6|?"]
    },
    5:{
      kaa:["−8 hám −3 arasındaǵı belgi?","0 hám −1 arasındaǵı belgi?","5 hám 5 arasındaǵı belgi?","Ósiw retin tańlań.","Kemeyiw retin tańlań."],
      uz:["−8 va −3 orasidagi belgi?","0 va −1 orasidagi belgi?","5 va 5 orasidagi belgi?","O‘sish tartibini tanlang.","Kamayish tartibini tanlang."],
      ru:["Какой знак между −8 и −3?","Какой знак между 0 и −1?","Какой знак между 5 и 5?","Выберите порядок возрастания.","Выберите порядок убывания."]
    }
  };
  function localize(id,lang) {
    const shared = Object.fromEntries(common[lang].split("|").map((value,i)=>[keys[i],value]));
    const [title,grade,goal,concept,steps,practice,guidance]=lessons[id][lang];
    return {...shared,title,grade:grade+" · "+shared.grade,goal,concept,steps:steps.split("|"),practice,guidance};
  }
  function questions(id) {
    return Object.fromEntries(Object.entries(prompts[id]).map(([lang,list])=>{
      const t=localize(id,lang), signs=["<","=",">"], classes=[t.negative,t.neutral,t.positive];
      const details={
        3:[[classes,0,"−5 < 0 → "+t.negative],[classes,1,"0 → "+t.neutral],[classes,2,"+7 > 0 → "+t.positive],
          [["−4 m","0 m","+4 m"],0,"−4 < 0"],[[t.left,t.stationary,t.right],0,"−3 < 0 → "+t.left]],
        4:[[["−7","0","7"],2,"|−7| = 7"],[["−8","8","0"],1,"−8 + 8 = 0"],[["1","0","−1"],1,"|0| = 0"],
          [signs,2,"|−9| = 9 > 4 = |4|"],[signs,1,"|−6| = 6 = |6|"]],
        5:[[signs,0,"−8 < −3"],[signs,2,"0 > −1"],[signs,1,"5 = 5"],
          [["2, 0, −3","−3, 0, 2","0, −3, 2"],1,"−3 < 0 < 2"],[["2, 4, 8","4, 8, 2","8, 4, 2"],2,"8 > 4 > 2"]]
      }[id];
      return [lang,list.map((prompt,i)=>[prompt,...details[i]])];
    }));
  }
  window.ArithmeticContent={localize,questions};
})();