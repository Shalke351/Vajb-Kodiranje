
const $=id=>document.getElementById(id);
const cats={expense:['Hrana','Stanovanje','Prevoz','Računi','Zdravlje','Zabava','Kupovina','Ostalo'],income:['Plata','Honorari','Poklon','Investicije','Ostalo']};
const localDate=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>localDate(new Date());
let data={currency:'RSD',items:[]},period='month',view='dashboard',editing=null;
try{let s=JSON.parse(localStorage.getItem('saldo-finance-v1'));if(s&&Array.isArray(s.items)){data=s}}catch(e){}
function save(){try{localStorage.setItem('saldo-finance-v1',JSON.stringify(data))}catch(e){notice('Čuvanje u pregledaču nije dostupno. Izvezite rezervnu kopiju.')}}
function notice(s){$('status').textContent=s;$('status').classList.remove('hidden');clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('status').classList.add('hidden'),4500)}
const money=n=>new Intl.NumberFormat('sr-Latn-RS',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+' '+data.currency;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('date').value=today();$('currency').value=data.currency;
function matches(t){return t.date.slice(0,period==='day'?10:period==='month'?7:4)===$('date').value.slice(0,period==='day'?10:period==='month'?7:4)}
function render(){
let list=data.items.filter(matches),sum=(a,type)=>a.filter(t=>t.type===type).reduce((v,t)=>v+Math.round(t.amount*100),0)/100;
let inc=sum(list,'income'),exp=sum(list,'expense');$('balance').textContent=money(inc-exp);$('income').textContent=money(inc);$('expense').textContent=money(exp);
let groups={};list.filter(t=>t.type==='expense').forEach(t=>groups[t.category]=(groups[t.category]||0)+t.amount);
$('categories').innerHTML=Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="barrow"><div class="barlabel"><span>'+esc(k)+'</span><b>'+money(v)+'</b></div><div class="track"><div class="fill" style="width:'+Math.min(100,v/exp*100)+'%"></div></div></div>').join('')||'<div class="empty">Nema rashoda u ovom periodu.</div>';
draw(list);
let q=$('search').value.toLowerCase();let rows=(view==='transactions'?data.items:list).filter(t=>[t.description,t.category,t.date].join(' ').toLowerCase().includes(q)||view!=='transactions').sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
$('rows').innerHTML=rows.map(t=>'<tr><td>'+esc(t.date.split('-').reverse().join('.'))+'.</td><td>'+esc(t.description)+'</td><td><span class="tag '+(t.type==='expense'?'expense':'')+'">'+esc(t.category)+'</span></td><td style="color:'+(t.type==='income'?'#25613d':'#a64d39')+';font-weight:650">'+(t.type==='income'?'+':'−')+money(t.amount)+'</td><td class="actions"><button data-edit="'+esc(t.id)+'">Izmeni</button><button data-delete="'+esc(t.id)+'">Obriši</button></td></tr>').join('')||'<tr><td colspan="5" class="empty">Nema transakcija. Dodajte prvu transakciju.</td></tr>';
}
function draw(list){
let labels=[],keys=[],d=$('date').value;
if(period==='year'){for(let i=1;i<=12;i++){keys.push(d.slice(0,4)+'-'+String(i).padStart(2,'0'));labels.push(['Jan','Feb','Mar','Apr','Maj','Jun','Jul','Avg','Sep','Okt','Nov','Dec'][i-1])}}
else if(period==='month'){let n=new Date(+d.slice(0,4),+d.slice(5,7),0).getDate();for(let i=1;i<=n;i++){keys.push(d.slice(0,7)+'-'+String(i).padStart(2,'0'));labels.push(String(i))}}
else{keys=[d];labels=['Danas / izabrani dan']}
let vals=keys.map(k=>['income','expense'].map(type=>list.filter(t=>t.date.startsWith(k)&&t.type===type).reduce((a,t)=>a+t.amount,0)));
let max=Math.max(1,...vals.flat()),w=440/keys.length,svg='';
for(let i=0;i<4;i++){let y=15+i*53;svg+='<line x1="48" x2="490" y1="'+y+'" y2="'+y+'" stroke="#e3e9e3"/><text x="42" y="'+(y+4)+'" text-anchor="end" fill="#708077" font-size="10">'+new Intl.NumberFormat('sr',{notation:'compact',maximumFractionDigits:1}).format(max*(3-i)/3)+'</text>'}
vals.forEach((v,i)=>{let bw=Math.min(22,w*.36),x=49+i*w+(w-2*bw)/2;v.forEach((a,j)=>{let h=a/max*159;svg+='<rect x="'+(x+j*bw)+'" y="'+(174-h)+'" width="'+Math.max(2,bw-1)+'" height="'+h+'" rx="2" fill="'+(j?'#d58a69':'#387b52')+'"/>'});if(keys.length<=12||i%5===0)svg+='<text x="'+(49+(i+.5)*w)+'" y="193" text-anchor="middle" font-size="10" fill="#708077">'+labels[i]+'</text>'});$('chart').innerHTML=svg;
}
function updateCats(){ $('category').innerHTML=cats[$('type').value].map(c=>'<option>'+c+'</option>').join('') }
function openEntry(id){editing=id||null;let t=data.items.find(x=>x.id===id);$('formTitle').textContent=t?'Izmeni transakciju':'Nova transakcija';$('type').value=t?t.type:'expense';updateCats();$('category').value=t?t.category:cats.expense[0];$('amount').value=t?t.amount:'';$('entryDate').value=t?t.date:today();$('description').value=t?t.description:'';$('modal').showModal()}
$('type').onchange=updateCats;$('add').onclick=()=>openEntry();$('cancel').onclick=()=>$('modal').close();
$('entry').onsubmit=e=>{e.preventDefault();let t={id:editing||crypto.randomUUID(),type:$('type').value,amount:Math.round(Number($('amount').value)*100)/100,date:$('entryDate').value,category:$('category').value,description:$('description').value.trim()};if(!t.description||!Number.isFinite(t.amount)||t.amount<=0)return;if(editing)data.items=data.items.map(x=>x.id===editing?t:x);else data.items.push(t);save();$('modal').close();render();notice('Transakcija je sačuvana.')};
$('rows').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.edit)openEntry(b.dataset.edit);if(b.dataset.delete&&confirm('Obrisati ovu transakciju?')){data.items=data.items.filter(t=>t.id!==b.dataset.delete);save();render()}};
$('tabs').onclick=e=>{let b=e.target.closest('[data-period]');if(!b)return;period=b.dataset.period;document.querySelectorAll('[data-period]').forEach(x=>x.classList.toggle('active',x===b));render()};
$('date').onchange=()=>{if(!$('date').value)$('date').value=today();render()};
function shift(n){let d=new Date($('date').value+'T12:00:00');if(period==='day')d.setDate(d.getDate()+n);else{let day=d.getDate();d.setDate(1);if(period==='month')d.setMonth(d.getMonth()+n);else d.setFullYear(d.getFullYear()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}$('date').value=localDate(d);render()}
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===b));$('overview').classList.toggle('hidden',view!=='dashboard');$('ledger').classList.toggle('hidden',view==='settings');$('settings').classList.toggle('hidden',view!=='settings');$('search').classList.toggle('hidden',view!=='transactions');$('search').value='';$('heading').textContent={dashboard:'Finansijski pregled',transactions:'Sve transakcije',settings:'Podešavanja'}[view];$('ledgerTitle').textContent=view==='transactions'?'Evidencija':'Transakcije u periodu';render()});
$('search').oninput=render;$('currency').onchange=()=>{data.currency=$('currency').value;save();render()};
function download(name,content,type){let u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('export').onclick=()=>download('saldo-backup.json',JSON.stringify(data,null,2),'application/json');
$('csv').onclick=()=>{let quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';download('saldo.csv','\ufeffDatum;Vrsta;Kategorija;Opis;Iznos;Valuta\n'+data.items.map(t=>[t.date,t.type,t.category,t.description,t.amount,data.currency].map(quote).join(';')).join('\n'),'text/csv;charset=utf-8')};
$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{try{let s=JSON.parse(await $('file').files[0].text());if(!['RSD','EUR','USD','BAM','CHF','MKD'].includes(s.currency)||!Array.isArray(s.items)||!s.items.every(t=>t&&cats[t.type]&&cats[t.type].includes(t.category)&&typeof t.description==='string'&&Number.isFinite(t.amount)&&t.amount>0&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&!isNaN(Date.parse(t.date))))throw Error();if(confirm('Zameniti postojeće podatke uvezenom kopijom?')){data={currency:s.currency,items:s.items.map(t=>({...t,id:crypto.randomUUID()}))};$('currency').value=data.currency;save();render();notice('Uvoz je završen.')}}catch(e){notice('Neispravna rezervna kopija.')}finally{$('file').value=''}};
$('clear').onclick=()=>{if(confirm('Trajno obrisati sve transakcije iz ove aplikacije?')){data.items=[];save();render();notice('Transakcije su obrisane.')}};
updateCats();render();

