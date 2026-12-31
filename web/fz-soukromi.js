/* Text cookie listy a odkazy na ochranu osobnich udaju: otevrou celou stranku /soukromi misto okna. Texty jsou v /app/soukromi.html */
(function(){"use strict";
function en(){return typeof fzLang!=="undefined"&&fzLang==="en"}
function lista(){var t=document.querySelector("#cookieBanner .cookie-text");if(!t)return;var k=en()?"en":"cs";if(t.dataset.k===k)return;t.dataset.k=k;t.setAttribute("data-noi18n","");t.innerHTML=en()?'We use no advertising or tracking cookies. Your browser only remembers your sign-in and settings, and we count visits without storing your IP address. More in the <a href="/soukromi">Privacy policy</a>. Our <a href="/podminky">Website and Discord terms</a> apply here.':'Nepoužíváme reklamní ani sledovací cookies. V prohlížeči si pamatujeme jen přihlášení a nastavení a návštěvy počítáme bez uložení IP adresy. Víc najdeš v <a href="/soukromi">Ochraně osobních údajů</a>. Na webu platí <a href="/podminky">Podmínky webu a Discordu</a>.'}
function pata(){document.querySelectorAll('.f-fcol a[href="/soukromi"]').forEach(function(a){var b=a.nextElementSibling;if(!b||b.getAttribute("href")!=="/podminky"){b=document.createElement("a");b.href="/podminky";b.setAttribute("data-noi18n","");a.after(b)}b.textContent=en()?"Website and Discord terms":"Podmínky webu a Discordu"})}
function vse(){lista();pata()}
vse();new MutationObserver(vse).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="/soukromi"],a[href="/podminky"]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();location.href=a.getAttribute("href")}},true);
var o=document.getElementById("privacyOverlay");if(o)new MutationObserver(function(){if(o.classList.contains("show"))location.href="/soukromi"}).observe(o,{attributes:true,attributeFilter:["class"]});
})();
