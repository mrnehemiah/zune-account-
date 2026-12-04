/* ZUNE Account icon system — Lucide icons for all account modules */
(()=>{'use strict';
const icons={
'🔐':'shield-check','🔒':'lock','🔓':'lock-open','👤':'user-round','🧑':'user-round',
'📧':'mail','✉️':'mail','📩':'mail-open','🪪':'contact-round','🆔':'badge-check',
'✓':'check','✅':'circle-check','⚙️':'settings','⚙':'settings','🛡️':'shield-check','🛡':'shield-check',
'🔔':'bell','📱':'smartphone','🌐':'globe','🔗':'link-2','📍':'map-pin','🏠':'house',
'📦':'package','🎁':'gift','⭐':'star','🏆':'trophy','💬':'message-circle','❓':'circle-help',
'🆘':'life-buoy','♿':'accessibility','🗂️':'folder-kanban','📊':'chart-no-axes-combined',
'🧾':'receipt-text','🗑️':'trash-2','🚪':'log-out','👁️':'eye','👁':'eye','🔑':'key-round',
'🧭':'compass','🌙':'moon','☀️':'sun','◐':'contrast','📄':'file-text','💳':'credit-card',
'🔍':'search','✏️':'pencil','📷':'camera','🖼️':'image','🧑‍🤝‍🧑':'users-round',
'📥':'inbox','📤':'send','🔄':'refresh-cw','🛍️':'shopping-bag','♧':'shield-check',
'◇':'shield-check','✦':'sparkles','◎':'user-round','↗':'arrow-up-right'
};
const selectors='.setting-icon,.security-icon,.top-icon,.icon-box,.ico,.tile-icon,.icon-wrap,.service-icon,.float-icon,.choice-icon,.trust-icon';
function run(){
 if(!window.lucide)return;
 document.querySelectorAll(selectors).forEach(el=>{
  if(el.dataset.zaIconDone)return;
  const key=el.textContent.trim(),name=icons[key];
  if(!name)return;
  el.dataset.zaIconDone='1';el.replaceChildren();
  const icon=document.createElement('i');icon.setAttribute('data-lucide',name);icon.className='zune-lucide';el.appendChild(icon);
 });
 window.lucide.createIcons({attrs:{'stroke-width':1.8,'aria-hidden':'true'}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
const observer=new MutationObserver(()=>run());
observer.observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener('load',run,{once:true});
})();