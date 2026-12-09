(function () {
  "use strict";
  const $ = id=>document.getElementById(id);
  const id=Number(document.querySelector("[data-lab]").dataset.lab);
  const model=window.ArithmeticModels, content=window.ArithmeticContent, studio=window.KAALabStudio;
  const trials={3:[[-8,0],[0,0],[8,0]],4:[[-6,6],[-9,4],[0,0]],5:[[-8,-3],[4,4],[2,8,"natural"]]}[id];
  const initial=()=>({a:trials[0][0],b:trials[0][1],domain:"integers",descending:false,items:[3,-3,0,-7,2]});
  let state=initial(), locale, trial=0, dragFrom=null;
  const history=[];
  const format=n=>String(n).replace("-","−");
  const signed=n=>n>0?"+"+n:format(n);
  function make(tag,value) {
    const element=document.createElement(tag);
    element.textContent=value;
    return element;
  }
  studio.setupTabs(document.querySelector(".lab-tabs"));
  const renderQuiz=studio.assessment($("questions"),content.questions(id),(done,total)=>{
    $("quizCount").textContent=done+" / "+total;
    $("progress").value=done;
  });

  function drawLine(points, distance=false) {
    const line=$("line"), styles=getComputedStyle(line);
    const color=key=>styles.getPropertyValue(key).trim();
    const min=state.domain==="natural"?0:-20;
    const x=value=>28+(value-min)*584/(20-min);
    const ticks=[];
    for(let value=min;value<=20;value+=5) {
      ticks.push('<path d="M '+x(value)+' 91v13"/><text x="'+x(value)+'" y="128">'+format(value)+'</text>');
    }
    const unique=[...new Set(points)];
    const labels=unique.map((value,i)=>{
      const px=x(value), height=i%2===0?42:68, ink=color(value<0?"--negative":value>0?"--positive":"--lab-text");
      return '<path d="M '+px+' '+(height+4)+'V90" stroke="'+ink+'" stroke-dasharray="3 3"/>'+
        '<circle cx="'+px+'" cy="91" r="6" fill="'+ink+'"/><text x="'+px+'" y="'+height+'" fill="'+ink+'">'+signed(value)+'</text>';
    }).join("");
    const segment=distance && state.a!==0?'<path d="M '+x(0)+' 91H'+x(state.a)+'" stroke="'+color("--lab-blue")+'" stroke-width="6"/>':"";
    line.setAttribute("aria-label",locale.line+": "+unique.map(signed).join(", "));
    line.innerHTML='<g text-anchor="middle" font-size="18"><g fill="'+color("--lab-muted")+'" stroke="'+color("--lab-muted")+'"><path d="M28 91H612"/>'+ticks.join("")+'</g>'+segment+labels+'</g>';
  }
  function renderSort(focusIndex=-1, direction=0) {
    const list=$("sortList");
    list.replaceChildren(...state.items.map((n,i)=>{
      const tile=make("li",""), value=make("strong",format(n));
      value.draggable=true;
      value.ondragstart=e=>{
        dragFrom=i;
        e.dataTransfer.setData("text/plain",String(i));
        e.dataTransfer.effectAllowed="move";
      };
      tile.ondragend=()=>{dragFrom=null; list.querySelectorAll("[data-over]").forEach(el=>delete el.dataset.over);};
      tile.ondragover=e=>{if(dragFrom!==null){e.preventDefault();tile.dataset.over="";}};
      tile.ondragleave=()=>delete tile.dataset.over;
      tile.ondrop=e=>{
        e.preventDefault();
        if(dragFrom===null)return;
        const from=dragFrom;
        dragFrom=null;
        reorder(from,i);
      };
      const controls=make("div","");
      for(const delta of [-1,1]){
        const button=make("button",delta===-1?"←":"→");
        button.type="button";
        button.dataset.direction=delta;
        button.title=locale[delta===-1?"earlier":"later"]+": "+format(n);
        button.setAttribute("aria-label",button.title);
        button.disabled=i+delta<0 || i+delta>=state.items.length;
        button.onclick=()=>reorder(i,i+delta,delta);
        controls.append(button);
      }
      tile.append(value,controls);
      return tile;
    }));
    $("ascending").setAttribute("aria-pressed",String(!state.descending));
    $("descending").setAttribute("aria-pressed",String(state.descending));
    $("sortStatus").textContent=model.sorted(state.items,state.descending)?locale.sorted:locale.tryAgain;
    if(focusIndex>=0){
      const buttons=[...list.children[focusIndex].querySelectorAll("button:not(:disabled)")];
      (buttons.find(button=>Number(button.dataset.direction)===direction)||buttons[0])?.focus();
    }
  }
  function reorder(from,to,direction=0){
    state.items=model.move(state.items,from,to);
    renderSort(direction?to:-1,direction);
  }
  function render(syncInputs=true) {
    const {a,b,domain}=state;
    if(syncInputs){
      for(const key of ["a","b"]){
        if(!$(key))continue;
        for(const field of [$(key),$(key+"Range")]){
          field.min=domain==="natural"?1:-20;
          field.value=state[key];
        }
      }
      if($("domain"))$("domain").value=domain;
    }
    if(id===3){
      $("result").textContent=signed(a)+" · "+locale[model.classify(a)];
      $("temperature").textContent=signed(a)+" °C";
      $("elevation").textContent=signed(a)+" m";
      $("temperatureMeter").value=$("elevationMeter").value=a;
      $("direction").textContent=a===0?"● "+locale.stationary:(a<0?"← "+locale.left:"→ "+locale.right);
      drawLine([0,a]);
    } else if(id===4){
      const result=model.absolute(a,b);
      $("result").textContent="|"+format(a)+"| = "+result.distance;
      $("distance").textContent=result.distance;
      $("opposite").textContent=format(a)+" ↔ "+format(result.opposite);
      $("magnitude").textContent="|"+format(a)+"| "+result.sign+" |"+format(b)+"|";
      drawLine([0,a,result.opposite],true);
    } else {
      $("result").textContent=format(a)+" "+model.comparison(a,b,domain)+" "+format(b);
      drawLine([a,b]);
      renderSort();
    }
    $("history").replaceChildren(...history.map(item=>make("li",item)));
  }
  function setDomain(domain){
    if(domain!==state.domain){
      state.domain=domain;
      state.items=domain==="natural"?[8,2,15,1,4]:initial().items;
      if(domain==="natural"){state.a=Math.max(1,state.a);state.b=Math.max(1,state.b);}
    }
  }
  $("parameters").onsubmit=event=>{
    event.preventDefault();
    state.a=$("a").valueAsNumber;
    if($("b"))state.b=$("b").valueAsNumber;
    render();
  };
  for(const key of ["a","b"]){
    if($(key+"Range"))$(key+"Range").oninput=event=>{state[key]=event.target.valueAsNumber;render();};
  }
  if($("domain")){
    $("domain").onchange=()=>{setDomain($("domain").value);render();};
    $("ascending").onclick=()=>{state.descending=false;renderSort();};
    $("descending").onclick=()=>{state.descending=true;renderSort();};
    $("shuffle").onclick=()=>{
      const items=[...state.items];
      for(let i=items.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [items[i],items[j]]=[items[j],items[i]];
      }
      if(items.every((n,i)=>n===state.items[i]))items.push(items.shift());
      state.items=items;
      renderSort();
    };
  }
  $("reset").onclick=()=>{state=initial();trial=0;history.length=0;render();};
  $("nextTrial").onclick=()=>{
    const [a,b,domain="integers"]=trials[trial++%trials.length];
    setDomain(domain);
    Object.assign(state,{a,b});
    render();
    history.unshift($("result").textContent);
    if(history.length>20)history.pop();
    $("history").replaceChildren(...history.map(item=>make("li",item)));
    $("simulationTab").click();
    $("simulationTab").focus();
  };
  const origin=location.origin==="null"?"*":location.origin;
  $("returnLab").onclick=event=>{
    if(window.parent===window)return;
    event.preventDefault();
    window.parent.postMessage({type:"returnToOrigin",labId:"LAB-00"+id},origin);
  };
  document.querySelectorAll("[data-lang]").forEach(button=>{
    button.onclick=()=>window.postMessage({type:"setLang",lang:button.dataset.lang},origin);
  });
  window.KAALabShared.init(({lang})=>{
    locale=content.localize(id,lang);
    document.title=locale.title+" · MathKAA";
    document.querySelectorAll("[data-text]").forEach(el=>{el.textContent=locale[el.dataset.text];});
    document.querySelectorAll("[data-label]").forEach(el=>el.setAttribute("aria-label",locale[el.dataset.label]));
    document.querySelectorAll("[data-lang]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.lang===lang)));
    $("experimentSteps").replaceChildren(...locale.steps.map(step=>make("li",step)));
    renderQuiz(lang);
    render(false);
  });
  render();
  $("parameters").inert = false;
})();