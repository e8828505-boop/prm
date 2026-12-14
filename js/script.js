/* ============================================================
   CASE #0417 — CLASSIFIED ARCHIVE
   script.js — scene engine, effects, confetti
   ============================================================ */
(function(){
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  /* ---------------------------------------------------------
     SCENE MANAGER
  --------------------------------------------------------- */
  const scenes = ["boot","dossier","financial","board","decrypt","twist","finale"];
  function goTo(name){
    scenes.forEach(s=>{
      const el = document.getElementById("scene-"+s);
      if(!el) return;
      if(s === name){
        el.classList.add("active");
      } else {
        el.classList.remove("active");
      }
    });
  }

  /* ---------------------------------------------------------
     SCENE 0 — BOOT TERMINAL
  --------------------------------------------------------- */
  async function typeLine(container, text, cls){
    const line = document.createElement("div");
    if(cls) line.className = cls;
    container.appendChild(line);
    let out = "";
    for(let i=0;i<text.length;i++){
      out += text[i];
      line.textContent = out;
      await sleep(14 + Math.random()*10);
    }
    return line;
  }

  async function runBoot(){
    const term = $("#boot-terminal");
    term.innerHTML = "";
    const fill = $("#boot-progress");
    const pct = $("#boot-pct");
    const btn = $("#btn-enter-archive");
    btn.disabled = true;
    fill.style.width = "0%";
    pct.textContent = "0%";

    await typeLine(term, "> установка защищённого соединения...", "line-dim");
    await sleep(500);
    await typeLine(term, "  соединение установлено [OK]");
    await sleep(400);
    await typeLine(term, "> проверка допуска: уровень 5", "line-dim");
    await sleep(500);
    await typeLine(term, "  доступ предоставлен");
    await sleep(400);
    await typeLine(term, "> загрузка архива «золотое перо»...", "line-dim");
    await sleep(300);

    // progress bar
    let p = 0;
    await new Promise(resolve=>{
      const t = setInterval(()=>{
        p += 1.3 + Math.random()*2.6;
        if(p >= 100){ p = 100; clearInterval(t); resolve(); }
        fill.style.width = p+"%";
        pct.textContent = Math.round(p)+"%";
      }, 110);
    });

    await sleep(400);
    btn.disabled = false;
  }

  /* ---------------------------------------------------------
     SCENE 1 — DOSSIER (forced reading pause)
  --------------------------------------------------------- */
  async function runDossier(){
    const btn = $("#btn-open-case");
    btn.disabled = true;
    await sleep(4800);
    btn.disabled = false;
  }

  /* ---------------------------------------------------------
     SCENE 2 — FINANCIAL TRAIL (chart + ticker)
  --------------------------------------------------------- */
  const tickerData = [
    {d:"17.03", t:"Перевод ", amt:"$2 400 000", rest:" → счёт ", red:"CH-•••892"},
    {d:"22.03", t:"Приобретение: ", amt:"частный остров", rest:" — локация скрыта", red:""},
    {d:"25.03", t:"Платёж: ", amt:"сигарный дом «Monte Reserva»", rest:" — $18 500", red:""},
    {d:"28.03", t:"Аренда: ", amt:"частный борт", rest:" — направление: ", red:"[DATA EXPUNGED]"},
    {d:"02.04", t:"Поступление: ", amt:"$94 000 000", rest:" — источник: ", red:"[REDACTED]"}
  ];

  function drawChart(){
    const canvas = $("#chart-canvas");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio||1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr,dpr);
    const w = rect.width, h = rect.height;

    // base grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for(let i=1;i<4;i++){
      const y = h - (h*i/4);
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
    }

    // jagged rising line with a steep spike near the end
    const points = [];
    const n = 24;
    for(let i=0;i<=n;i++){
      const x = (w/n)*i;
      const prog = i/n;
      let y;
      if(prog < 0.72){
        y = h - (h*0.08) - (prog/0.72) * (h*0.28) + Math.sin(i*1.3)*6;
      } else {
        const spikeProg = (prog-0.72)/0.28;
        y = h - (h*0.36) - Math.pow(spikeProg,1.6) * (h*0.56);
      }
      points.push([x,y]);
    }

    let frame = 0;
    const totalFrames = 60;
    function animate(){
      ctx.clearRect(0,0,w,h);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      for(let i=1;i<4;i++){
        const y = h - (h*i/4);
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
      }
      const upto = Math.floor((frame/totalFrames) * points.length);
      ctx.beginPath();
      ctx.strokeStyle = "#ff3b3b";
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      for(let i=0;i<=upto && i<points.length;i++){
        const [x,y] = points[i];
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();

      // fill under curve
      if(upto>1){
        ctx.lineTo(points[Math.min(upto,points.length-1)][0], h);
        ctx.lineTo(points[0][0], h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,"rgba(255,59,59,0.28)");
        grad.addColorStop(1,"rgba(255,59,59,0)");
        ctx.fillStyle = grad;
        ctx.fill();
      }

      frame++;
      if(frame<=totalFrames){
        requestAnimationFrame(animate);
      }
    }
    animate();
  }

  async function runFinancial(){
    drawChart();
    const list = $("#ticker-list");
    list.innerHTML = "";
    for(let i=0;i<tickerData.length;i++){
      const it = tickerData[i];
      const row = document.createElement("div");
      row.className = "ticker-item";
      row.style.animationDelay = (i*0.28)+"s";
      row.innerHTML = `<span>${it.d}</span><span><b>${it.t}${it.amt}</b>${it.rest}${it.red ? `<span class="redacted">${it.red}</span>`:""}</span>`;
      list.appendChild(row);
      await sleep(430);
    }
    await sleep(700);
    $("#financial-note").style.transition = "opacity .8s ease";
    $("#financial-note").style.opacity = "1";
    await sleep(1700);
    $("#btn-financial-next").disabled = false;
  }

  /* ---------------------------------------------------------
     SCENE 3 — EVIDENCE BOARD
  --------------------------------------------------------- */
  async function runBoard(){
    const stamp = $("#board-stamp");
    stamp.classList.remove("show");
    $("#btn-board-next").disabled = true;
    await sleep(2800);
    stamp.classList.add("show");
    await sleep(1700);
    $("#btn-board-next").disabled = false;
  }

  /* ---------------------------------------------------------
     SCENE 4 — DECRYPT / BREACH
  --------------------------------------------------------- */
  const decryptWarnings = [
    {at:18, text:"ОШИБКА ДОСТУПА К ЗАЩИЩЁННОМУ СЕГМЕНТУ"},
    {at:42, text:"ОБНАРУЖЕН НЕИЗВЕСТНЫЙ ПРОТОКОЛ ШИФРОВАНИЯ"},
    {at:67, text:"ЦЕЛОСТНОСТЬ ДАННЫХ НАРУШЕНА"},
    {at:88, text:"SYSTEM FAILURE"}
  ];

  async function runDecrypt(){
    const fill = $("#decrypt-fill");
    const pct = $("#decrypt-pct");
    const warn = $("#decrypt-warnings");
    const wrap = $(".decrypt-wrap");
    const reveal = $("#breach-reveal");
    wrap.classList.remove("hide");
    reveal.classList.remove("show");
    fill.style.width = "0%";
    pct.textContent = "00%";
    warn.innerHTML = "";

    let shown = new Set();
    let p = 0;
    await new Promise(resolve=>{
      const t = setInterval(()=>{
        p += 1.05 + Math.random()*1.7;
        if(p>100) p=100;
        fill.style.width = p+"%";
        pct.textContent = String(Math.round(p)).padStart(2,"0")+"%";
        decryptWarnings.forEach(wItem=>{
          if(p>=wItem.at && !shown.has(wItem.text)){
            shown.add(wItem.text);
            const d = document.createElement("div");
            d.textContent = "⚠ "+wItem.text;
            warn.appendChild(d);
          }
        });
        if(p>=100){ clearInterval(t); resolve(); }
      }, 95);
    });

    await sleep(500);
    wrap.classList.add("hide");
    await sleep(250);
    reveal.classList.add("show");
    await sleep(3200);

    // hard cut to black, then move to twist
    document.body.style.transition = "none";
    await sleep(120);
    goTo("twist");
    runTwist();
  }

  /* ---------------------------------------------------------
     SCENE 5 — TWIST (blackout reveal)
  --------------------------------------------------------- */
  const twistLines = [
    {text:"доступ восстановлен.", cls:""},
    {text:"пересчёт данных дела №0417...", cls:""},
    {text:"это не расследование ущерба.", cls:""},
    {text:"это восстановление архива другого типа.", cls:""},
    {text:"миссия «золотое перо» заморожена 365 дней назад.", cls:""},
    {text:"причина заморозки:", cls:""},
    {text:"секретная операция «день рождения»", cls:"highlight"}
  ];

  async function runTwist(){
    const wrap = $("#twist-wrap");
    wrap.innerHTML = "";
    for(const line of twistLines){
      const d = document.createElement("div");
      d.className = "twist-line" + (line.cls ? " "+line.cls : "");
      d.textContent = line.text;
      wrap.appendChild(d);
      await sleep(850);
    }
    await sleep(900);
    await goldBurstTransition();
  }

  async function goldBurstTransition(){
    const burst = document.createElement("div");
    burst.className = "gold-burst";
    document.body.appendChild(burst);
    await sleep(30);
    burst.classList.add("burst");
    await sleep(550);
    goTo("finale");
    startConfetti();
    await sleep(700);
    burst.remove();
  }

  /* ---------------------------------------------------------
     SCENE 6 — FINALE CONFETTI
  --------------------------------------------------------- */
  let confettiRunning = false;
  function startConfetti(){
    if(confettiRunning) return;
    confettiRunning = true;
    const canvas = $("#confetti-canvas");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio||1, 2);

    function resize(){
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth+"px";
      canvas.style.height = window.innerHeight+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#f3cf6a","#ffe9a8","#c9922e","#2fae8a","#e04a4a","#ffffff"];
    const W = ()=> window.innerWidth;
    const H = ()=> window.innerHeight;

    function makePiece(){
      return {
        x: Math.random()*W(),
        y: -20 - Math.random()*H()*0.5,
        r: 4 + Math.random()*5,
        speedY: 1.4 + Math.random()*2.6,
        speedX: (Math.random()-0.5)*1.6,
        rot: Math.random()*360,
        rotSpeed: (Math.random()-0.5)*8,
        color: colors[Math.floor(Math.random()*colors.length)],
        shape: Math.random() > 0.5 ? "rect" : "circle"
      };
    }

    let pieces = [];
    const count = Math.min(90, Math.floor(W()/5));
    for(let i=0;i<count;i++){
      const piece = makePiece();
      piece.y = Math.random()*H();
      pieces.push(piece);
    }

    function draw(){
      if(!confettiRunning) return;
      ctx.clearRect(0,0,W(),H());
      pieces.forEach(p=>{
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y*0.01)*0.6;
        p.rot += p.rotSpeed;
        if(p.y > H()+20){
          Object.assign(p, makePiece());
          p.y = -20;
        }
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.rotate(p.rot*Math.PI/180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.9;
        if(p.shape === "rect"){
          ctx.fillRect(-p.r, -p.r*0.4, p.r*2, p.r*0.8);
        } else {
          ctx.beginPath();
          ctx.arc(0,0,p.r*0.6,0,Math.PI*2);
          ctx.fill();
        }
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------------------------------------------------------
     WIRE UP BUTTONS
  --------------------------------------------------------- */
  function init(){
    goTo("boot");
    runBoot();

    $("#btn-enter-archive").addEventListener("click", ()=>{
      goTo("dossier");
      runDossier();
    });

    $("#btn-open-case").addEventListener("click", ()=>{
      goTo("financial");
      runFinancial();
    });

    $("#btn-financial-next").addEventListener("click", ()=>{
      goTo("board");
      runBoard();
    });

    $("#btn-board-next").addEventListener("click", ()=>{
      goTo("decrypt");
      runDecrypt();
    });

    $("#btn-replay").addEventListener("click", ()=>{
      window.location.reload();
    });

    // prevent accidental double-tap zoom / pull-to-refresh quirks
    document.addEventListener("touchmove", function(e){
      if(e.scale !== 1){ e.preventDefault(); }
    }, {passive:false});
  }

  document.addEventListener("DOMContentLoaded", init);
})();
