(function(){
'use strict';
const KEY='mansdarbs_zs_production_costs_v1',panel=document.getElementById('zsAccountingPanel'),anchor=document.getElementById('zsCategorySummary');
if(!panel||!anchor||document.getElementById('zsProductionCostMount'))return;
anchor.insertAdjacentHTML('afterend','<div id="zsProductionCostMount"></div>');
const root=document.getElementById('zsProductionCostMount');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'}).format(Number(n)||0);
const parse=s=>{const n=Number(String(s??'').trim().replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:NaN};
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch(_){return []}};
let rows=read(),editing=null;
root.innerHTML='<style>'+
'#zsProductionCostMount .zpc{margin:16px 0;padding:16px;border:1px solid var(--line);border-radius:15px;background:#fbfdfb}'+
'#zsProductionCostMount h3{margin:0 0 5px}#zsProductionCostMount .zpc-intro{font-size:13px;color:var(--muted);margin:0 0 13px}'+
'#zsProductionCostMount .zpc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#zsProductionCostMount .zpc-field{min-width:0}'+
'#zsProductionCostMount label{display:block;font-size:13px;font-weight:700;margin-bottom:5px}#zsProductionCostMount input{box-sizing:border-box;width:100%;min-width:0;border:1px solid #cbd8ce;border-radius:10px;padding:11px;background:white;color:var(--ink);font-size:16px}'+
'#zsProductionCostMount .zpc-sub{margin:14px 0 8px;font-size:14px;font-weight:800}#zsProductionCostMount .zpc-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}'+
'#zsProductionCostMount button{border:0;border-radius:10px;padding:11px 14px;font-weight:750;cursor:pointer}#zsProductionCostMount .zpc-primary{background:var(--green);color:white;flex:1}#zsProductionCostMount .zpc-secondary{background:#e9efea;color:var(--ink);font-size:13px}'+
'#zsProductionCostMount .zpc-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px}#zsProductionCostMount .zpc-result{background:#edf5ef;border-radius:10px;padding:11px;min-width:0}#zsProductionCostMount .zpc-result small{display:block;color:var(--muted);font-size:11px}#zsProductionCostMount .zpc-result strong{display:block;font-size:17px;margin-top:4px;overflow-wrap:anywhere}'+
'#zsProductionCostMount .zpc-row{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);font-size:13px}#zsProductionCostMount .zpc-muted{font-size:12px;color:var(--muted)}'+
'@media(max-width:600px){#zsProductionCostMount .zpc-grid{grid-template-columns:1fr 1fr}#zsProductionCostMount .zpc-results{grid-template-columns:1fr 1fr}}</style>'+
'<section class="zpc" aria-label="Ražošanas pašizmaksa"><h3>🌾 Ražošanas pašizmaksa</h3>'+
'<p class="zpc-intro">Aprēķini katras kultūras sezonas izmaksas un izmaksas uz hektāru. Šis aprēķins ir atsevišķs no nodokļu aprēķiniem.</p>'+
'<div class="zpc-grid"><div class="zpc-field"><label for="zpcCrop">Kultūra</label><input id="zpcCrop" maxlength="70" placeholder="Ziemas kvieši"></div>'+
'<div class="zpc-field"><label for="zpcSeason">Sezona / ražas gads</label><input id="zpcSeason" maxlength="20" placeholder="2026"></div>'+
'<div class="zpc-field"><label for="zpcArea">Platība (ha)</label><input id="zpcArea" inputmode="decimal" placeholder="100"></div>'+
'<div class="zpc-field"><label for="zpcYield">Novāktā raža (t), nav obligāti</label><input id="zpcYield" inputmode="decimal" placeholder="650"></div>'+
'<div class="zpc-field"><label for="zpcSalePrice">Vidējā realizācijas cena (€/t)</label><input id="zpcSalePrice" inputmode="decimal" placeholder="200"></div>'+
'<div class="zpc-field"><label for="zpcSupport">LAD un cits atbalsts (€)</label><input id="zpcSupport" inputmode="decimal" placeholder="0,00"></div></div>'+
'<div class="zpc-sub">Izmaksas (€)</div><div class="zpc-grid">'+
'<div class="zpc-field"><label for="zpcFuel">Degviela un eļļas</label><input id="zpcFuel" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcSeed">Sēklas</label><input id="zpcSeed" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcFertilizer">Mēslojums</label><input id="zpcFertilizer" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcProtection">Augu aizsardzība</label><input id="zpcProtection" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcRepairs">Remonts un tehnika</label><input id="zpcRepairs" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcDrying">Kaltēšana un glabāšana</label><input id="zpcDrying" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcRent">Zemes noma</label><input id="zpcRent" inputmode="decimal" placeholder="0,00"></div>'+
'<div class="zpc-field"><label for="zpcOther">Citas izmaksas</label><input id="zpcOther" inputmode="decimal" placeholder="0,00"></div></div>'+
'<div class="zpc-results" aria-live="polite"><div class="zpc-result"><small>Kopējās izmaksas</small><strong id="zpcTotal">0,00 €</strong></div>'+
'<div class="zpc-result"><small>Izmaksas / ha</small><strong id="zpcPerHa">—</strong></div><div class="zpc-result"><small>Izmaksas / tonna</small><strong id="zpcPerTon">—</strong></div>'+
'<div class="zpc-result"><small>Plānotie ieņēmumi</small><strong id="zpcRevenue">—</strong></div><div class="zpc-result"><small>Atlikums bez atbalsta</small><strong id="zpcMargin">—</strong></div><div class="zpc-result"><small>Atbalsta maksājumi</small><strong id="zpcSupportTotal">0,00 €</strong></div><div class="zpc-result"><small>Atlikums ar atbalstu</small><strong id="zpcMarginWithSupport">—</strong></div></div>'+
'<p class="zpc-intro">Atlikums bez atbalsta rāda ražas ieņēmumus mīnus ievadītās izmaksas. Atbalstu ievadi atsevišķi; PVN un nodokļi nav iekļauti.</p>'+
'<div class="zpc-actions"><button type="button" class="zpc-primary" id="zpcSave">Saglabāt sezonas aprēķinu</button><button type="button" class="zpc-secondary" id="zpcCancel" hidden>Atcelt labošanu</button><button type="button" class="zpc-secondary" id="zpcExport">CSV eksports</button></div>'+
'<div class="zpc-muted" id="zpcStatus" role="status" aria-live="polite"></div><div style="margin-top:12px" id="zpcList"></div></section>';
const $=id=>root.querySelector('#'+id),fields=['fuel','seed','fertilizer','protection','repairs','drying','rent','other'];
const labels={fuel:'Degviela un eļļas',seed:'Sēklas',fertilizer:'Mēslojums',protection:'Augu aizsardzība',repairs:'Remonts un tehnika',drying:'Kaltēšana un glabāšana',rent:'Zemes noma',other:'Citas izmaksas'};
const idFor=k=>'zpc'+k[0].toUpperCase()+k.slice(1);
const total=()=>fields.reduce((n,k)=>n+(parse($(idFor(k)).value)||0),0);
function calculate(){const sum=total(),area=parse($('zpcArea').value),yieldT=parse($('zpcYield').value),price=parse($('zpcSalePrice').value),support=parse($('zpcSupport').value)||0,valid=Number.isFinite(yieldT)&&yieldT>0&&Number.isFinite(price)&&price>=0,revenue=valid?yieldT*price:NaN,margin=valid?revenue-sum:NaN;$('zpcTotal').textContent=money(sum);$('zpcPerHa').textContent=Number.isFinite(area)&&area>0?money(sum/area):'—';$('zpcPerTon').textContent=Number.isFinite(yieldT)&&yieldT>0?money(sum/yieldT):'—';$('zpcRevenue').textContent=valid?money(revenue):'—';$('zpcMargin').textContent=valid?money(margin):'—';$('zpcSupportTotal').textContent=money(support);$('zpcMarginWithSupport').textContent=valid?money(margin+support):'—'}
root.addEventListener('input',calculate);
function reset(){editing=null;['Crop','Season','Area','Yield','SalePrice','Support'].concat(fields.map(k=>k[0].toUpperCase()+k.slice(1))).forEach(k=>{$('zpc'+k).value=''});$('zpcSave').textContent='Saglabāt sezonas aprēķinu';$('zpcCancel').hidden=true;calculate()}
function render(){
 $('zpcList').innerHTML=rows.length?'<div class="zpc-sub">Saglabātie sezonu aprēķini</div>'+rows.slice().sort((a,b)=>(b.season||'').localeCompare(a.season||'')||(a.crop||'').localeCompare(b.crop||'','lv')).map(r=>'<div class="zpc-row"><div><strong>'+esc(r.crop)+' · '+esc(r.season)+'</strong><div class="zpc-muted">'+r.area+' ha · '+money(r.total)+' kopā · '+money(r.perHa)+'/ha · atbalsts '+money((Number(r.support)||0)/(Number(r.area)||1))+'/ha</div></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="zpc-secondary" type="button" data-edit="'+esc(r.id)+'">Labot</button><button class="zpc-secondary" type="button" data-delete="'+esc(r.id)+'">Dzēst</button></div></div>').join(''):'<p class="zpc-muted">Vēl nav saglabātu ražošanas pašizmaksas aprēķinu.</p>';
 const groups={};
 rows.forEach(r=>{const crop=String(r.crop||'').trim(),season=String(r.season||'').trim(),key=crop.toLocaleLowerCase('lv')+'|'+season;if(!crop||!season)return;if(!groups[key])groups[key]={crop,season,area:0,total:0,yieldT:0};groups[key].area+=Number(r.area)||0;groups[key].total+=Number(r.total)||0;groups[key].yieldT+=Number(r.yieldT)||0});
 const byCrop={};Object.values(groups).forEach(g=>{(byCrop[g.crop.toLocaleLowerCase('lv')]??=[]).push(g)});
 const comparisons=Object.values(byCrop).map(list=>{list.sort((a,b)=>{const an=Number(a.season),bn=Number(b.season);return Number.isFinite(an)&&Number.isFinite(bn)?an-bn:a.season.localeCompare(b.season,'lv')});if(list.length<2)return '';const prev=list[list.length-2],cur=list[list.length-1],before=prev.area?prev.total/prev.area:0,now=cur.area?cur.total/cur.area:0,diff=now-before,pct=before?diff/before*100:null;return '<div class="zpc-row"><div><strong>'+esc(cur.crop)+'</strong><div class="zpc-muted">'+esc(prev.season)+' → '+esc(cur.season)+' · '+money(before)+'/ha → '+money(now)+'/ha</div></div><div style="text-align:right"><strong>'+ (diff>0?'+':'')+money(diff)+'/ha</strong><div class="zpc-muted">'+(pct===null?'nav bāzes salīdzinājumam':(pct>0?'+':'')+pct.toFixed(1).replace('.',',')+'%')+'</div></div></div>'}).filter(Boolean);
 $('zpcList').insertAdjacentHTML('beforeend',comparisons.length?'<div class="zpc-sub">Pašizmaksas izmaiņas starp pēdējām sezonām</div>'+comparisons.join(''):'');
 const profitability=Object.values(groups).map(g=>{
  const matching=rows.filter(r=>String(r.crop||'').trim().toLocaleLowerCase('lv')+'|'+String(r.season||'').trim()===g.crop.toLocaleLowerCase('lv')+'|'+g.season);
  let revenue=0,support=0,complete=true;
  matching.forEach(r=>{support+=Number(r.support)||0;const y=Number(r.yieldT),p=Number(r.salePrice);if(r.yieldT===null||r.yieldT===undefined||r.salePrice===null||r.salePrice===undefined||!Number.isFinite(y)||y<=0||!Number.isFinite(p)||p<0){complete=false;return}revenue+=y*p});
  if(!complete||!g.area)return null;
  const margin=revenue-g.total;
  return {crop:g.crop,season:g.season,revenue,total:g.total,margin,support,marginWithSupport:margin+support,perHa:margin/g.area,perHaWithSupport:(margin+support)/g.area};
 }).filter(Boolean).sort((a,b)=>b.perHa-a.perHa);
 const report=profitability.length?profitability.map((r,i)=>'<div class="zpc-row"><div><strong>'+ (i+1)+'. '+esc(r.crop)+' · '+esc(r.season)+'</strong><div class="zpc-muted">Ieņēmumi '+money(r.revenue)+' · izmaksas '+money(r.total)+' · atbalsts '+money(r.support)+'</div></div><div style="text-align:right"><strong>'+money(r.marginWithSupport)+'</strong><div class="zpc-muted">'+money(r.perHa)+'/ha bez atbalsta · '+money(r.perHaWithSupport)+'/ha ar atbalstu</div></div></div>').join(''):'<p class="zpc-muted">Nav pietiekamu datu salīdzinājumam. Ievadi ražas apjomu un realizācijas cenu katram sezonas aprēķinam.</p>';
 $('zpcList').insertAdjacentHTML('beforeend','<div class="zpc-sub">Kultūru rentabilitāte · atlikums pēc izmaksām</div>'+report);
}
$('zpcSave').addEventListener('click',()=>{
 const crop=$('zpcCrop').value.trim(),season=$('zpcSeason').value.trim(),area=parse($('zpcArea').value),yieldT=$('zpcYield').value.trim()===''?null:parse($('zpcYield').value),salePrice=$('zpcSalePrice').value.trim()===''?null:parse($('zpcSalePrice').value),support=$('zpcSupport').value.trim()===''?0:parse($('zpcSupport').value),costs={};
 fields.forEach(k=>{const v=$(idFor(k)).value.trim()===''?0:parse($(idFor(k)).value);costs[k]=v});
 if(!crop||!season||!Number.isFinite(area)||area<=0||Object.values(costs).some(v=>!Number.isFinite(v)||v<0)||(yieldT!==null&&(!Number.isFinite(yieldT)||yieldT<=0))||(salePrice!==null&&(!Number.isFinite(salePrice)||salePrice<0))||!Number.isFinite(support)||support<0){$('zpcStatus').textContent='Pārbaudi kultūru, sezonu, hektārus un izmaksu summas.';return}
 const sum=Object.values(costs).reduce((a,b)=>a+b,0),revenue=yieldT!==null&&salePrice!==null?Math.round(yieldT*salePrice*100)/100:null,item={id:editing||('zpc-'+Date.now()),crop,season,area,yieldT,salePrice,support,revenue,margin:revenue===null?null:Math.round((revenue-sum)*100)/100,marginWithSupport:revenue===null?null:Math.round((revenue-sum+support)*100)/100,costs,total:Math.round(sum*100)/100,perHa:Math.round(sum/area*100)/100,perTon:yieldT?Math.round(sum/yieldT*100)/100:null};
 const next=rows.slice(),idx=next.findIndex(x=>x.id===editing);if(idx>=0)next[idx]=item;else next.push(item);
 try{localStorage.setItem(KEY,JSON.stringify(next));rows=next}catch(_){$('zpcStatus').textContent='Neizdevās saglabāt pārlūkā.';return}
 $('zpcStatus').textContent='Sezonas pašizmaksa saglabāta.';reset();render();
});
$('zpcCancel').addEventListener('click',reset);
$('zpcList').addEventListener('click',e=>{
 const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');
 if(edit){const r=rows.find(x=>x.id===edit.dataset.edit);if(!r)return;editing=r.id;$('zpcCrop').value=r.crop;$('zpcSeason').value=r.season;$('zpcArea').value=r.area;$('zpcYield').value=r.yieldT??'';$('zpcSalePrice').value=r.salePrice??'';$('zpcSupport').value=r.support??0;fields.forEach(k=>{$(idFor(k)).value=r.costs[k]??0});$('zpcSave').textContent='Saglabāt izmaiņas';$('zpcCancel').hidden=false;calculate();$('zpcCrop').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(del){const next=rows.filter(x=>x.id!==del.dataset.delete);try{localStorage.setItem(KEY,JSON.stringify(next));rows=next;render();$('zpcStatus').textContent='Aprēķins dzēsts.'}catch(_){$('zpcStatus').textContent='Neizdevās dzēst aprēķinu.'}}
});
$('zpcExport').addEventListener('click',()=>{
 if(!rows.length){$('zpcStatus').textContent='Nav aprēķinu eksportam.';return}
 const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',head=['Kultūra','Sezona','Platība ha','Raža t','Cena EUR/t','Ieņēmumi EUR','Atlikums bez atbalsta EUR','Atbalsts EUR','Atlikums ar atbalstu EUR',...fields.map(k=>labels[k]),'Kopā EUR','EUR/ha','EUR/t'];
 const csv='\uFEFF'+[head,...rows.map(r=>[r.crop,r.season,r.area,r.yieldT??'',r.salePrice??'',r.revenue??'',r.margin??'',r.support??0,r.marginWithSupport??'',...fields.map(k=>r.costs[k]??0),r.total,r.perHa,r.perTon??''])].map(a=>a.map(q).join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='mansdarbs-zs-pasizmaksa.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
});
render();calculate();
})();