const $=id=>document.getElementById(id);
let balance=1000, positions=[], history=[], prices={"BTC/USDT":null,"EUR/USD":null};
const money=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
function render(){
 $("balance").textContent=money(balance);
 $("positionCount").textContent=positions.length+" open";
 $("positions").innerHTML=positions.length?positions.map(p=>`<div class="position"><div><b>${p.pair} · ${p.side}</b><br><span class="muted">Demo size ${money(p.size)} at ${p.entry}</span></div><button onclick="closeTrade('${p.id}')">Close</button></div>`).join(""):'<div class="empty">No open demo positions yet.</div>';
 $("history").innerHTML=history.length?history.slice().reverse().map(h=>`<div class="history-row"><span>${h.text}<br><small>${h.when}</small></span><b>${h.result}</b></div>`).join(""):'<div class="empty">Your simulated trades will appear here.</div>';
}
async function refresh(){
 $("btcStatus").textContent="Updating…"; $("eurStatus").textContent="Updating…";
 try{let r=await fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT");if(!r.ok)throw Error();let d=await r.json();prices["BTC/USDT"]=Number(d.price);$("btcPrice").textContent="$"+prices["BTC/USDT"].toLocaleString("en-US",{maximumFractionDigits:2});$("btcStatus").textContent="Binance public price";}
 catch(e){$("btcPrice").textContent="Unavailable";$("btcStatus").textContent="Check internet / try refresh";}
 try{let r=await fetch("https://api.frankfurter.app/latest?from=EUR&to=USD");if(!r.ok)throw Error();let d=await r.json();prices["EUR/USD"]=Number(d.rates.USD);$("eurPrice").textContent=prices["EUR/USD"].toFixed(4);$("eurStatus").textContent="Daily reference · "+d.date;}
 catch(e){$("eurPrice").textContent="Unavailable";$("eurStatus").textContent="Check internet / try refresh";}
 $("signalText").textContent="Prices updated. Generate a demo signal to practise, or open a simulated trade. No prediction is guaranteed.";
}
function openTrade(pair,side="BUY"){
 let price=prices[pair];if(!price){alert("Refresh market prices first.");return}
 let size=100;if(balance<size){alert("Not enough virtual balance.");return}
 balance-=size;let id=String(Date.now());positions.push({id,pair,side,size,entry:pair==="BTC/USDT"?price.toFixed(2):price.toFixed(4)});history.push({text:"Opened "+side+" "+pair,result:"−"+money(size),when:new Date().toLocaleString()});render();
}
window.closeTrade=id=>{let p=positions.find(x=>x.id===id);if(!p)return;let price=prices[p.pair]||Number(p.entry);balance+=p.size;positions=positions.filter(x=>x.id!==id);history.push({text:"Closed "+p.pair+" demo position",result:"Returned "+money(p.size),when:new Date().toLocaleString()});render();};
document.querySelectorAll(".trade").forEach(b=>b.addEventListener("click",()=>openTrade(b.dataset.pair)));
$("refresh").addEventListener("click",refresh);
$("signalBtn").addEventListener("click",()=>{let pair=prices["BTC/USDT"]?"BTC/USDT":"EUR/USD";$("signalText").textContent="DEMO SIGNAL: Watch "+pair+". This starter app does not calculate a validated predictive model. Use the open-demo-trade button only to practise the simulator.";});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();refresh();