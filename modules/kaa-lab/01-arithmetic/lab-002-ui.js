(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const keys = ["title","grade","theory","simulation","experiment","tasks","assessment","teacher","undo","redo","reset","random","parameters","operation","add","subtract","apply","step","numberLine","counters","cancel","temperature","elevator","ground","opposite","absolute","comparison","distance","return","invalid","movement","pairs","theoryText","rules","experimentText","taskText","teacherText"];
  const strings = {
    kaa: ["Pútin sanlar","6-klass","Teoriya","Simulyaciya","Tájiriybe","Tapsırmalar","Bilimdi tekseriw","Muǵallimge","↶ Artqa","↷ Aldıǵa","Qayta","Tosınanlı","Parametrler","Ámel","Qosıw","Alıw","Kórsetiw","Bir qádem","San tuwrısı","Oń hám teris fishkalar","Nol jupların alıw","Temperatura","Lift","0 — jer qáweti","Qarama-qarsı san","Absolyut mánis","Salıstırıw","Aralıq","Laboratoriyalarǵa qaytıw","−20 dan 20 ǵa shekem pútin san kiritiń.","Jıljıw","Nol jupları","Pútin sanlar teris sanlardan, nolden hám oń sanlardan turadı. San tuwrısında ońǵa qaray sanlar úlkeyedi.","Alıw ushın qarama-qarsı sandı qosıń. |a| — a sanınan nolge shekemgi aralıq, |a − b| — eki sannıń aralıǵı.","−4 ten baslań, 7 ni qosıń. Bir qádemnen jıljıp, nol jupların alıp taslań. Sol sanlar menen alıwdı sınap, nátiyjelerdi salıstırıń.","−12 + 5, 5 − (−12) hám −20 − 20 ańlatpaların aldın esaplań, keyin modeller menen tekseriń.","Liftte 0 jer qáweti ekenin anıqlań. Oqıwshılardan −5 − (−3) ámelin san tuwrısı hám fishkalar menen túsindiriwin sorań."],
    uz: ["Butun sonlar","6-sinf","Nazariya","Simulyatsiya","Tajriba","Topshiriqlar","Bilimni tekshirish","O‘qituvchiga","↶ Ortga","↷ Oldinga","Qayta","Tasodifiy","Parametrlar","Amal","Qo‘shish","Ayirish","Ko‘rsatish","Bir qadam","Sonlar o‘qi","Musbat va manfiy fishkalar","Nol juftlarini olib tashlash","Harorat","Lift","0 — yer qavati","Qarama-qarshi son","Absolyut qiymat","Taqqoslash","Masofa","Laboratoriyalarga qaytish","−20 dan 20 gacha butun son kiriting.","Siljish","Nol juftlari","Butun sonlar manfiy sonlar, nol va musbat sonlardan iborat. Sonlar o‘qida o‘ng tomonga sonlar ortib boradi.","Ayirish uchun qarama-qarshi sonni qo‘shing. |a| — a dan nolgacha masofa, |a − b| — ikki son orasidagi masofa.","−4 dan boshlang va 7 ni qo‘shing. Bir qadamdan siljib, nol juftlarini olib tashlang. Xuddi shu sonlar bilan ayirishni sinab ko‘ring.","−12 + 5, 5 − (−12) va −20 − 20 ifodalarini avval hisoblang, keyin modellar bilan tekshiring.","Liftda 0 yer qavati ekanini aniqlang. O‘quvchilardan −5 − (−3) amalini son o‘qi va fishkalar yordamida tushuntirishlarini so‘rang."],
    ru: ["Целые числа","6 класс","Теория","Симуляция","Эксперимент","Задания","Проверка знаний","Учителю","↶ Назад","↷ Вперёд","Сбросить","Случайно","Параметры","Действие","Сложение","Вычитание","Показать","Один шаг","Числовая прямая","Положительные и отрицательные фишки","Убрать нулевые пары","Температура","Лифт","0 — уровень земли","Противоположное число","Модуль","Сравнение","Расстояние","Вернуться к лабораториям","Введите целое число от −20 до 20.","Перемещение","Нулевые пары","Целые числа — это отрицательные числа, ноль и положительные числа. На числовой прямой числа увеличиваются вправо.","Чтобы вычесть число, прибавьте противоположное. |a| — расстояние от a до нуля, |a − b| — расстояние между числами.","Начните с −4 и прибавьте 7. Двигайтесь по одному шагу и уберите нулевые пары. Попробуйте вычитание с теми же числами и сравните результаты.","Сначала вычислите −12 + 5, 5 − (−12) и −20 − 20, затем проверьте ответы на моделях.","Уточните, что этаж 0 находится на уровне земли. Попросите объяснить −5 − (−3) с помощью прямой и фишек."]
  };
  const prompts = {
    kaa: ["−6 ǵa qarama-qarsı san qaysı?", "|−8| neshe?", "−5 + 3 neshe?", "−5 − (−3) neshe?", "−4 hám 6 arasındaǵı aralıq neshe?"],
    uz: ["−6 ga qarama-qarshi son qaysi?", "|−8| nechaga teng?", "−5 + 3 nechaga teng?", "−5 − (−3) nechaga teng?", "−4 va 6 orasidagi masofa qancha?"],
    ru: ["Какое число противоположно −6?", "Чему равен |−8|?", "Чему равно −5 + 3?", "Чему равно −5 − (−3)?", "Каково расстояние между −4 и 6?"]
  };
  const options = [["−6","0","6"],["−8","8","0"],["−2","2","−8"],["−8","−2","2"],["2","10","−10"]];
  const correct = [2,1,0,1,1];
  const explanations = ["−6 + 6 = 0","|−8| = 8","−5 + 3 = −(5 − 3) = −2","−5 − (−3) = −5 + 3 = −2","|6 − (−4)| = 10"];
  const questions = Object.fromEntries(Object.entries(prompts).map(([lang, list]) =>
    [lang, list.map((prompt, i) => [prompt, options[i], correct[i], explanations[i]])]));
  const studio = window.KAALabStudio;
  studio.setupTabs(document.querySelector(".lab-tabs"));
  const renderQuiz = studio.assessment($("questions"), questions, (answered, total) => {
    $("progress").value = answered;
    $("quizProgress").textContent = answered + " / " + total;
  });

  const initial = { a:-4, b:7, operation:"add", steps:7, cancelled:false };
  let state = initial;
  let labels;
  const history = [], future = [], log = [];
  const calculate = ({a,b,operation}) => IntegerLab.calculate(a,b,operation);
  const number = n => String(n).replace("-", "−");
  const signed = n => n > 0 ? "+" + n : number(n);
  const position = n => 26 + (n + 40) * 7.35;
  const zero = 76;
  let previous = initial.a + initial.b;
  function line(model, value, animate) {
    const svg = $("numberLine");
    const theme = getComputedStyle(svg);
    const color = name => theme.getPropertyValue(name).trim();
    const axis = color("--lab-muted"), blue = color("--lab-blue");
    const surface = color("--lab-bg");
    const marks = Array.from({length:9}, (_, i) => i * 10 - 40).map(n =>
      '<path d="M '+position(n)+' 68v16"/><text x="'+position(n)+'" y="108">'+number(n)+'</text>').join("");
    const start = position(model.a), end = position(value);
    const arrow = start === end ? "" : '<path d="M '+start+' 48H'+end+'m'+(end>start?-9:9)+' -7L'+end+' 48l'+(end>start?-9:9)+' 7" fill="none" stroke="'+blue+'" stroke-width="3"/>';
    svg.setAttribute("aria-label", labels.numberLine + ": " + number(model.a) + " → " + number(value));
    svg.innerHTML = '<rect width="640" height="138" rx="12" fill="'+surface+'"/><g stroke="'+axis+'" fill="'+axis+'" text-anchor="middle" font-size="16"><path d="M26 '+zero+'H614"/>'+marks+'</g>'+arrow+
      '<circle cx="'+start+'" cy="'+zero+'" r="5" fill="'+axis+'"/><circle id="marker" cx="'+end+'" cy="'+zero+'" r="8" fill="'+blue+'"/>'+
      '<text x="'+end+'" y="29" fill="'+blue+'" font-size="19" font-weight="700" text-anchor="middle">'+signed(value)+'</text>';
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      $("marker").animate([{transform:"translateX("+(position(previous)-end)+"px)"},{transform:"translateX(0)"}], {duration:240, easing:"ease-out"});
    }
    previous = value;
  }

  function render(animate=false, syncInputs=true) {
    const model = calculate(state);
    const delta = Math.sign(model.delta) * state.steps;
    const value = model.a + delta;
    const operation = state.operation === "add" ? "+" : "−";
    const positive = Math.max(0, model.a) + Math.max(0, delta);
    const negative = Math.max(0, -model.a) + Math.max(0, -delta);
    const pairs = Math.min(positive, negative);
    if (syncInputs) {
      for (const key of ["a","b"]) $(key).value = $(key+"Range").value = state[key];
      $("operation").value = state.operation;
      $("inputError").textContent = "";
    }
    $("undo").disabled = history.length === 0;
    $("redo").disabled = future.length === 0;
    $("step").disabled = model.delta === 0;
    $("cancelPairs").disabled = pairs === 0 || state.cancelled;
    $("equation").textContent = number(model.a) + " " + operation + " (" + number(model.b) + ") = " + number(model.result);
    line(model, value, animate);
    $("movement").textContent = labels.movement + ": " + number(model.a) + " → " + number(value) + "  (" + state.steps + "/" + Math.abs(model.delta) + ")";
    $("temperatureValue").textContent = signed(value) + " °C";
    $("temperatureScale").value = value;
    $("temperatureScale").setAttribute("aria-label", labels.temperature);
    $("floorValue").textContent = signed(value);
    $("cabin").style.setProperty("--position", (value+40)/.8 + "%");
    $("pairSummary").textContent = "+ " + (positive - (state.cancelled ? pairs : 0)) + " · − " + (negative - (state.cancelled ? pairs : 0)) +
      " · " + labels.pairs + ": " + pairs + (state.cancelled ? " ✓" : "");
    const chips = [];
    for (const [symbol, count] of [["+",positive],["−",negative]]) {
      for (let i=state.cancelled ? pairs : 0; i<count; i++) {
        const chip=document.createElement("span");
        chip.className="chip"+(symbol==="−"?" minus":"")+(i<pairs?" pair":"");
        chip.textContent=symbol;
        chips.push(chip);
      }
    }
    $("chips").replaceChildren(...chips);
    $("opposite").textContent = labels.opposite + ": " + number(model.opposite);
    $("absolute").textContent = labels.absolute + ": |" + number(model.a) + "| = " + model.absolute;
    $("comparison").textContent = labels.comparison + ": " + number(model.a) + " " + model.comparison + " " + number(model.b);
    $("distance").textContent = labels.distance + ": " + model.distance;
    $("log").replaceChildren(...log.map(entry=>{
      const li=document.createElement("li");
      li.textContent=entry.time+" · "+number(entry.a)+" "+(entry.operation==="add"?"+":"−")+" ("+number(entry.b)+") → "+number(entry.value)+(entry.cancelled?" ✓":"");
      return li;
    }));
  }
  function commit(next) {
    history.push(state);
    if (history.length > 100) history.shift();
    future.length = 0;
    state = next;
    const model = calculate(state);
    log.unshift({...state,time:new Date().toISOString(),value:model.a + Math.sign(model.delta) * state.steps});
    if (log.length > 100) log.pop();
    render(true);
  }
  function apply(a,b,operation) {
    try {
      const model = IntegerLab.calculate(a,b,operation);
      commit({a,b,operation,steps:Math.abs(model.delta),cancelled:false});
    } catch {
      $("inputError").textContent=labels.invalid;
    }
  }
  $("operands").onsubmit = event => {
    event.preventDefault();
    apply($("a").valueAsNumber,$("b").valueAsNumber,$("operation").value);
  };
  for (const key of ["a","b"]) {
    $(key+"Range").oninput = () => {
      $(key).value = $(key+"Range").value;
      apply($("a").valueAsNumber,$("b").valueAsNumber,$("operation").value);
    };
  }
  $("step").onclick = () => {
    const limit = Math.abs(calculate(state).delta);
    if (limit) commit({...state,steps:state.steps>=limit?0:state.steps+1,cancelled:false});
  };
  $("cancelPairs").onclick = () => commit({...state,cancelled:true});
  $("undo").onclick = () => { if(history.length) { future.push(state); state=history.pop(); render(true); } };
  $("redo").onclick = () => { if(future.length) { history.push(state); state=future.pop(); render(true); } };
  $("reset").onclick = () => commit(initial);
  $("random").onclick = () => apply(Math.floor(Math.random()*41)-20,Math.floor(Math.random()*41)-20,Math.random()<.5?"add":"subtract");
  $("csv").onclick = () => studio.download("lab-002-experiments.csv","text/csv","time,a,operation,b,steps,value,cancelled\n"+
    log.map(row=>[row.time,row.a,row.operation,row.b,row.steps,row.value,row.cancelled].join(",")).join("\n"));
  $("png").onclick = async () => {
    const svg = $("numberLine").cloneNode(true);
    svg.setAttribute("width","1280");
    svg.setAttribute("height","276");
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}));
    try {
      const image = new Image();
      image.src=url;
      await image.decode();
      const canvas=document.createElement("canvas");
      canvas.width=1280;canvas.height=276;
      canvas.getContext("2d").drawImage(image,0,0);
      canvas.toBlob(blob=>{if(blob) studio.download("lab-002-number-line.png","image/png",blob);});
    } finally { URL.revokeObjectURL(url); }
  };
  const targetOrigin = location.origin === "null" ? "*" : location.origin;
  $("returnLab").onclick = event => {
    if (window.parent === window) return;
    event.preventDefault();
    window.parent.postMessage({type:"returnToOrigin",labId:"LAB-002"},targetOrigin);
  };
  document.querySelectorAll("[data-lang]").forEach(button=>{
    button.onclick=()=>window.postMessage({type:"setLang",lang:button.dataset.lang},targetOrigin);
  });
  window.KAALabShared.init(({lang})=>{
    labels=Object.fromEntries(keys.map((key,i)=>[key,strings[lang][i]]));
    document.title=labels.title+" · MathKAA";
    document.querySelectorAll("[data-text]").forEach(el=>{el.textContent=labels[el.dataset.text];});
    document.querySelectorAll("[data-lang]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.lang===lang)));
    renderQuiz(lang);
    render(false,false);
  });
})();
