(function () {
  "use strict";
  const t = {
    kaa: { eyebrow:"KAALab · 01-arithmetic · LAB-001",title:"Natural sanlar",intro:"Sanlardı xana birlikleri arqalı izertleń.",number:"Natural san",apply:"Kórsetiw",random:"Tosınanlı",undo:"↶ Artqa",redo:"↷ Aldıǵa",reset:"Qayta",model:"Xana birlikleri modeli",hundreds:"Júzlik",tens:"Onlıq",units:"Birlik",placeValue:"Xana mánisleri",unbundle:"Ashıw",guided:"Baǵdarlı izertlew",step1:"Birliklerdi sanap, 10 bolǵanda onlıqqa toparlań.",step2:"Onlıqlardı sanap, 10 bolǵanda júzlikke toparlań.",next:"Keyingi qádem",challenge:"Tapsırma",challengeAction:"Juwap tekseriw",tasks:"Ámeliy tapsırmalar",taskText:"Bir san oylap, onı júzlik, onlıq hám birliklerge ajıratıń. Keri qurap tekseriń.",teacher:"Muǵallimge",teacherText:"Xana birliklerin jıljıtıp, onlıq sistema negizin kórsetiń.",theory:"Teoriya hám formula",theoryText:"Natural san 1-den baslanadı. Úsh xanalı san H × 100 + T × 10 + U qosındısı.",assessment:"Bilimdi tekseriw",log:"Tájiriybe tariyxı",csv:"CSV eksport",png:"PNG saqlaw",return:"Laboratoriyaǵa qaytıw",fullscreen:"⛶ Tolıq ekran",feedback:"Juwap durıs!",invalid:"1–999 aralıǵında pútin san kiritiń.",drag:"Jıljıtıp keltiriń"},
    uz: { eyebrow:"KAALab · 01-arifmetika · LAB-001",title:"Natural sonlar",intro:"Sonlarni xona birliklari orqali o‘rganing.",number:"Natural son",apply:"Ko‘rsatish",random:"Tasodifiy",undo:"↶ Ortga",redo:"↷ Oldinga",reset:"Qayta",model:"Xona birliklari modeli",hundreds:"Yuzlik",tens:"O‘nlik",units:"Birlik",placeValue:"Xona qiymatlari",unbundle:"Ajratish",guided:"Bosqichma-bosqich",step1:"Birliklarni sanab, 10 bo‘lganda o‘nlikka guruhlang.",step2:"O‘nliklarni sanab, 10 bo‘lganda yuzlikka guruhlang.",next:"Keyingi qadam",challenge:"Topshiriq",challengeAction:"Javobni tekshirish",tasks:"Amaliy topshiriqlar",taskText:"Son o‘ylang, uni yuzlik, o‘nlik va birliklarga ajrating. Teskari yig‘ib tekshiring.",teacher:"O‘qituvchiga",teacherText:"Xona birliklarini siljitib, o‘nlik sanoq tizimini ko‘rsating.",theory:"Nazariya va formula",theoryText:"Natural son 1 dan boshlanadi. Uch xonali son H × 100 + T × 10 + U yig‘indisi.",assessment:"Bilimni tekshirish",log:"Tajriba jurnali",csv:"CSV eksport",png:"PNG saqlash",return:"Laboratoriyaga qaytish",fullscreen:"⛶ To‘liq ekran",feedback:"Javob to‘g‘ri!",invalid:"1–999 oralig‘ida butun son kiriting.",drag:"Sudrab olib keling"},
    ru: { eyebrow:"KAALab · 01-арифметика · LAB-001",title:"Натуральные числа",intro:"Исследуйте числа с помощью разрядных единиц.",number:"Натуральное число",apply:"Показать",random:"Случайное",undo:"↶ Назад",redo:"↷ Вперёд",reset:"Сбросить",model:"Модель разрядов",hundreds:"Сотни",tens:"Десятки",units:"Единицы",placeValue:"Разрядные значения",unbundle:"Разложить",guided:"Пошаговое исследование",step1:"Считайте единицы и объединяйте каждые десять в десяток.",step2:"Считайте десятки и объединяйте десять в сотню.",next:"Следующий шаг",challenge:"Задача",challengeAction:"Проверить ответ",tasks:"Практические задания",taskText:"Загадайте число, разложите его на сотни, десятки и единицы. Соберите обратно.",teacher:"Учителю",teacherText:"Покажите десятичную систему через перемещение разрядных блоков.",theory:"Теория и формула",theoryText:"Натуральный ряд начинается с 1. Трёхзначное число равно H × 100 + T × 10 + U.",assessment:"Проверка знаний",log:"Журнал опыта",csv:"Экспорт CSV",png:"Сохранить PNG",return:"Вернуться в лабораторию",fullscreen:"⛶ Полный экран",feedback:"Верный ответ!",invalid:"Введите целое число от 1 до 999.",drag:"Перетащите сюда"}
  };
  const placeNames = ["hundreds", "tens", "units"];
  const copy = {
    kaa: ["Simulyaciya", "Tájiriybe", "Laboratoriya bólimleri", "San tuwrısı", "Abakus", "10 birlik = 1 onlıq, 10 onlıq = 1 júzlik. Natural sanlar 1-den baslanadı.", "10 birlik neshe onlıq boladı?", "4 júzliktiń mánisi neshe?", "209 sanınıń onlıqlar xanasında qaysı cifr tur?", "10 onlıq neshe júzlik boladı?", "582 sanınıń keńeytilgen jazıwı qanday?", "209-da 20 tolıq onlıq bar, al onlıqlar xanasındaǵı cifr — 0.", "Úlkeytiw", "Azaytıw"],
    uz: ["Simulyatsiya", "Tajriba", "Laboratoriya bo‘limlari", "Sonlar o‘qi", "Abak", "10 birlik = 1 o‘nlik, 10 o‘nlik = 1 yuzlik. Natural sonlar 1 dan boshlanadi.", "10 birlik nechta o‘nlik bo‘ladi?", "4 yuzlikning qiymati qancha?", "209 sonining o‘nliklar xonasida qaysi raqam turibdi?", "10 o‘nlik nechta yuzlik bo‘ladi?", "582 sonining yoyiq yozuvi qanday?", "209 da 20 ta to‘liq o‘nlik bor, o‘nliklar xonasidagi raqam esa 0.", "Oshirish", "Kamaytirish"],
    ru: ["Симуляция", "Эксперимент", "Разделы лаборатории", "Числовая прямая", "Абак", "10 единиц = 1 десяток, 10 десятков = 1 сотня. Натуральный ряд начинается с 1.", "Сколько десятков в 10 единицах?", "Каково значение 4 сотен?", "Какая цифра стоит в разряде десятков числа 209?", "Сколько сотен в 10 десятках?", "Как разложить 582 по разрядам?", "В 209 содержится 20 полных десятков, а цифра в разряде десятков — 0.", "Увеличить", "Уменьшить"]
  };
  const copyKeys = ["simulation", "experiment", "sections", "numberLine", "abacus", "theoryText", "q0", "q1", "q2", "q3", "q4", "tensExplanation", "increase", "decrease"];
  for (const lang of Object.keys(copy)) {
    copyKeys.forEach((key, i) => { t[lang][key] = copy[lang][i]; });
  }
  const quiz = [
    { a:"1", options:["1","10","100"], explanation:"10 × 1 = 1 × 10" },
    { a:"400", options:["40","400","4"], explanation:"4 × 100 = 400" },
    { a:"0", options:["0","2","9"], explanationKey:"tensExplanation" },
    { a:"1", options:["10","1","100"], explanation:"10 × 10 = 1 × 100" },
    { a:"500 + 80 + 2", options:["500 + 80 + 2","5 + 8 + 2","50 + 800 + 2"], explanation:"5 × 100 + 8 × 10 + 2 = 582" }
  ];
  function blockGraphic(place) {
    const columns = place === "hundreds" ? 10 : 1;
    const rows = place === "units" ? 1 : 10;
    const point = (x, y) => [6 * (x - y), 3 * (x + y)];
    const [a,b,c,d] = [point(0,0),point(columns,0),point(columns,rows),point(0,rows)];
    const down = ([x,y]) => [x,y+5];
    const face = (points, name) => '<polygon class="'+name+'" points="'+points.map(p=>p.join(",")).join(" ")+'"/>';
    const grid = [];
    for (let x=1;x<columns;x++) grid.push([point(x,0),point(x,rows)]);
    for (let y=1;y<rows;y++) grid.push([point(0,y),point(columns,y)]);
    const lines = grid.map(([u,v])=>'<path d="M '+u.join(" ")+' L '+v.join(" ")+'"/>').join("");
    return '<svg aria-hidden="true" viewBox="'+[-6*rows-1,-1,6*(columns+rows)+2,3*(columns+rows)+7].join(" ")+'">'+
      face([d,c,down(c),down(d)],"side")+face([b,c,down(c),down(b)],"end")+face([a,b,c,d],"top")+lines+'</svg>';
  }
  const graphics = Object.fromEntries(placeNames.map(place=>[place,blockGraphic(place)]));
  const $ = id => document.getElementById(id), state = { value:326, history:[], future:[], log:[], step:0, lang:"kaa" };
  function snapshot() { state.history.push(state.value); if (state.history.length>100) state.history.shift(); state.future=[]; }
  function render() {
    const canonical=NaturalNumbersLab.decompose(state.value),p=state.preview || canonical; $("numberInput").value=state.value; $("numberLine").value=state.value;
    [["hundreds",p.hundreds],["tens",p.tens],["units",p.units]].forEach(([place,count])=>{
      const box=$(place==="hundreds"?"hundredBlocks":place==="tens"?"tenBlocks":"unitBlocks"); box.replaceChildren();
      for(let i=0;i<count;i++){const b=document.createElement("button");b.type="button";b.className="block "+(place==="hundreds"?"hundred":place==="tens"?"ten":"unit");b.draggable=true;b.dataset.place=place;b.innerHTML=graphics[place];b.setAttribute("aria-label",t[state.lang][place]+" "+(i+1));b.title=place==="units"?t[state.lang][place]:t[state.lang].unbundle+": "+t[state.lang][place];b.onclick=()=>{if(place!=="units")unbundle(place)};b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(place!=="units")unbundle(place)}});b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",place));box.append(b);}
    });
    $("outH").value=p.hundreds;$("outT").value=p.tens;$("outU").value=p.units;$("abH").textContent=p.hundreds;$("abT").textContent=p.tens;$("abU").textContent=p.units;
    placeNames.forEach((place,i)=>{
      $("beads"+i).replaceChildren(...Array.from({length:p[place]},()=>document.createElement("i")));
    });
    document.querySelector(".abacus").setAttribute("aria-label",t[state.lang].abacus+": "+placeNames.map(place=>t[state.lang][place]+" "+p[place]).join(", "));
    $("expanded").textContent=[canonical.hundreds? canonical.hundreds*100:null,canonical.tens?canonical.tens*10:null,canonical.units||null].filter(x=>x!==null).join(" + ");
    $("formula").textContent=state.value+" = "+$("expanded").textContent;
    $("undoBtn").disabled=!state.history.length;$("redoBtn").disabled=!state.future.length;
    $("hundredBlocks").ondragover=$("tenBlocks").ondragover=$("unitBlocks").ondragover=e=>e.preventDefault();
    $("hundredBlocks").ondrop=$("tenBlocks").ondrop=$("unitBlocks").ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain"),to=e.currentTarget.id==="hundredBlocks"?"hundreds":e.currentTarget.id==="tenBlocks"?"tens":"units";if(from!==to)unbundle(from);};
  }
  function set(value,log=true){try{NaturalNumbersLab.decompose(value);snapshot();state.preview=null;$("exchange").textContent="";state.value=value;$("message").textContent="";if(log)record("value",value);render()}catch{$("message").textContent=t[state.lang].invalid}}
  function record(action,result){state.log.unshift({time:new Date().toISOString(),action,result});$("log").replaceChildren(...state.log.slice(0,30).map(x=>{const li=document.createElement("li");li.textContent=x.time+" · "+x.action+" · "+x.result;return li}))}
  function unbundle(place) {
    try {
      const parts=NaturalNumbersLab.decompose(state.value);
      const exchanged=NaturalNumbersLab.regroup(parts,place,"unbundle");
      snapshot();
      state.preview=exchanged;
      $("message").textContent="";
      record("unbundle "+place,state.value);
      render();
      showExchange(place,false);
    } catch {
      $("message").textContent=t[state.lang].tryAgain;
    }
  }
  document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{const msg={type:"setLang",lang:b.dataset.lang};window.postMessage(msg,"*");if(window.parent&&window.parent!==window)window.parent.postMessage(msg,"*");});
  $("applyBtn").onclick=()=>set(Number($("numberInput").value));$("numberInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("applyBtn").click()});
  $("numberLine").oninput=()=>set(Number($("numberLine").value),false);
  $("randomBtn").onclick=()=>set(1+Math.floor(Math.random()*999));$("resetBtn").onclick=()=>set(1);
  document.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>{const p=NaturalNumbersLab.decompose(state.value),place=b.dataset.place,n={...p,[place]:p[place]+Number(b.dataset.delta)};try{let next,exchange=false;try{next=NaturalNumbersLab.compose(n)}catch{if(b.dataset.delta==="1"&&n[place]===10&&place!=="hundreds"){next=NaturalNumbersLab.compose(NaturalNumbersLab.regroup(n,place,"regroup"));exchange=true}else throw new Error()}set(next);if(exchange)showExchange(place,true)}catch{}});
  document.querySelectorAll("[data-unbundle]").forEach(b=>b.onclick=()=>unbundle(b.dataset.unbundle));
  $("undoBtn").onclick=()=>{if(state.history.length){state.preview=null;$("exchange").textContent="";state.future.push(state.value);state.value=state.history.pop();render()}};
  $("redoBtn").onclick=()=>{if(state.future.length){state.preview=null;$("exchange").textContent="";state.history.push(state.value);state.value=state.future.pop();render()}};
  $("fullscreenBtn").hidden=window.parent!==window || !document.fullscreenEnabled;
  $("fullscreenBtn").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
  $("returnBtn").onclick=()=>{if(window.parent===window){window.location.href="../../../index.html#visuals";return;}window.parent.postMessage({type:"returnToOrigin",labId:"LAB-001"},"*");};
  $("nextStep").onclick=()=>{$("stepStatus").textContent=state.step++%2===0?t[state.lang].step1:t[state.lang].step2};
  let challengeFeedback = null;
  for (const [lang, label] of Object.entries({kaa:"Jáne bir ret sınap kóriń.",uz:"Yana bir bor urinib ko‘ring.",ru:"Попробуйте ещё раз."})) t[lang].tryAgain = label;
  $("challengeBtn").onclick=()=>{
    challengeFeedback=state.value===Number($("challengeText").dataset.answer);
    $("challengeStatus").textContent=t[state.lang][challengeFeedback?"feedback":"tryAgain"];
  };
  const challenge=1+Math.floor(Math.random()*999);
  const target=NaturalNumbersLab.decompose(challenge);
  $("challengeText").textContent=[target.hundreds*100,target.tens*10,target.units].join(" + ")+" = ?";
  $("challengeText").dataset.answer=String(challenge);
  const tabs=[...document.querySelectorAll('[role="tab"]')];
  function showTab(tab, focus=false) {
    for (const button of tabs) {
      const active=button===tab;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex=active?0:-1;
      $(button.getAttribute("aria-controls")).hidden=!active;
    }
    if(focus) tab.focus();
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>showTab(tab);
    tab.onkeydown=event=>{
      const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();showTab(tabs[next],true);
    };
  });
  $("quiz").replaceChildren(...quiz.map((item,i)=>{
    const card=document.createElement("section"),heading=document.createElement("h3"),choices=document.createElement("div"),feedback=document.createElement("p");
    card.className="quiz-card"; heading.id="question-"+i; heading.dataset.i18n="q"+i;
    choices.className="quiz-choices";choices.setAttribute("role","radiogroup");choices.setAttribute("aria-labelledby",heading.id);
    feedback.id="answer-"+i;feedback.setAttribute("role","status");
    item.options.forEach(option=>{
      const label=document.createElement("label"),radio=document.createElement("input");
      radio.type="radio";radio.name="q"+i;radio.value=option;
      label.append(radio,document.createTextNode(option));choices.append(label);
    });
    card.append(heading,choices,feedback);return card;
  }));
  function updateQuiz() {
    let answered=0;
    quiz.forEach((item,i)=>{
      const selected=$("quiz").querySelector('input[name="q'+i+'"]:checked');
      if(!selected)return;
      answered++;
      const correct=selected.value===item.a;
      $("answer-"+i).textContent=(correct?"✓ ":"✗ ")+(item.explanation || t[state.lang][item.explanationKey]);
    });
    $("quizProgress").value=answered;
    $("quizFeedback").textContent=answered+" / "+quiz.length;
  }
  $("quiz").onchange=updateQuiz;
  function showExchange(place, forward) {
    const index=placeNames.indexOf(place);
    const neighbor=placeNames[index+(forward?-1:1)];
    if(!neighbor)return;
    const small=forward?place:neighbor,large=forward?neighbor:place;
    const exchange=$("exchange");
    exchange.dataset.place=place;
    exchange.textContent=forward?"10 "+t[state.lang][small]+" → 1 "+t[state.lang][large]:"1 "+t[state.lang][large]+" → 10 "+t[state.lang][small];
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      exchange.getAnimations().forEach(animation=>animation.cancel());
      exchange.animate([{opacity:.3,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:260});
      for(const part of [place,neighbor]) {
        const lane=document.querySelector('[data-lane="'+part+'"]');
        lane.animate([{filter:"brightness(1.27)",transform:"scale(.97)"},{filter:"none",transform:"scale(1)"}],{duration:320});
      }
    }
  }
  window.KAALabShared.init(({lang,theme})=>{state.lang=lang;document.documentElement.setAttribute("data-theme",theme);document.querySelectorAll("[data-i18n]").forEach(el=>{const v=t[lang][el.dataset.i18n];if(v)el.textContent=v});document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));document.querySelectorAll("[data-label]:not(.abacus)").forEach(el=>el.setAttribute("aria-label",t[lang][el.dataset.label]));
    document.querySelectorAll("button[data-place],button[data-unbundle]").forEach(button=>{
      const place=button.dataset.place || button.dataset.unbundle;
      const action=button.dataset.unbundle ? "unbundle" : button.dataset.delta==="1" ? "increase" : "decrease";
      button.title=t[lang][action]+": "+t[lang][place];
      button.setAttribute("aria-label",button.title);
    });
    if (state.preview && $("exchange").dataset.place) showExchange($("exchange").dataset.place,false);
    if (challengeFeedback !== null) $("challengeStatus").textContent=challengeFeedback?t[lang].feedback:t[lang].tryAgain;
    if (state.step) $("stepStatus").textContent=state.step%2?t[lang].step1:t[lang].step2;
    updateQuiz();render()});
  $("csvBtn").onclick=()=>download("lab-001-log.csv","text/csv","time,action,result\n"+state.log.map(x=>[x.time,x.action,x.result].join(",")).join("\n"));
  $("pngBtn").onclick=async()=>{const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="220"><rect width="100%" height="100%" fill="white"/><text x="30" y="55" font-size="28">LAB-001 Natural Numbers · '+state.value+'</text><text x="30" y="110" font-size="24">'+$("expanded").textContent+'</text></svg>',blob=new Blob([svg],{type:"image/svg+xml"}),url=URL.createObjectURL(blob),img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=900;c.height=220;c.getContext("2d").drawImage(img,0,0);c.toBlob(b=>download("lab-001.png","image/png",b))};img.src=url};
  function download(name,type,data){const blob=data instanceof Blob?data:new Blob([data],{type}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  render();
})();
