// Gemeinsame Helfer: Regeln-Dialog, "Neu" mit Nachfrage, lokales Speichern (nur Spielstand, keine Personendaten)
if(!window.structuredClone)window.structuredClone=o=>JSON.parse(JSON.stringify(o));
window.Spiel={
  rules(){const h=document.getElementById('help'),b=document.getElementById('rules'),c=document.getElementById('close');if(b&&h){b.onclick=()=>h.hidden=false;c.onclick=()=>h.hidden=true;}},
  reset(btn,needAsk,fn){btn.dataset.label=btn.textContent;btn.onclick=()=>{if(!needAsk()||btn.dataset.sure){delete btn.dataset.sure;btn.textContent=btn.dataset.label||'Neu';fn();}else{btn.dataset.sure=1;btn.textContent='Sicher?';setTimeout(()=>{delete btn.dataset.sure;btn.textContent=btn.dataset.label||'Neu'},2500);}}},
  load(k){try{return JSON.parse(localStorage.getItem('spielzeit-'+k)||'null')}catch(e){return null}},
  save(k,v){try{localStorage.setItem('spielzeit-'+k,JSON.stringify(v))}catch(e){}}
};
