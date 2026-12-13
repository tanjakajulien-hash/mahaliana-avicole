'use strict'
const key='avicole-v1:'+location.pathname.replace(/index\.html$/,'')
const blank=()=>({version:1,lots:[],ops:[],rules:[],done:[],rates:[{date:'2000-01-01',amount:200000}]})
let data=blank(),raw=null,demo=false,page=0,lotFilter='',month='',view=0,horizon=90,limit=60,clock=day()
try{raw=localStorage.getItem(key);if(raw)data=JSON.parse(raw)}catch{alert('Stockage indisponible. Vérifiez votre navigateur.')}
const uid=()=>Date.now(), lot=id=>data.lots.find(l=>l.id==id),active=()=>data.lots.filter(l=>!l.end)
const btn=(s,a,c='',label='')=>'<button type="button" class="'+c+'" onclick="'+a+'" '+(label?'aria-label="'+label+'"':'')+'>'+s+'</button>'
const small=s=>'<small>'+s+'</small>',empty=s=>'<p class="empty">'+s+'</p>',panel=s=>'<section class="panel">'+s+'</section>',flex=(a,b)=>'<div class="flex">'+a+b+'</div>'
const badge=i=>'<span class="badge b'+i+'">'+icon(i)+'</span>'
const line=(a,b)=>flex('<span>'+a+'</span>','<b>'+b+'</b>')
function save(fn){
 let next=JSON.parse(JSON.stringify(data));fn(next)
 if(!demo)try{
 if(localStorage.getItem(key)!==raw)throw Error('Rechargez cette page, des données ont changé ailleurs.')
 next.modified=Date.now();let json=JSON.stringify(next);localStorage.setItem(key,json);raw=json
 }catch(e){alert('Impossible de sauvegarder. '+e.message);return}
 data=next;modal.close();render()
}
function go(n,id=''){page=n;lotFilter=String(id);view=0;month='';limit=60;modal.close();render();scrollTo(0,0)}
const iso=d=>d.toISOString().slice(0,10)
function plus(s,n,unit='Jours'){
 let d=new Date(s+'T00:00:00Z'),a=d.getUTCDate()
 if(unit==='Mois'){d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);d.setUTCDate(Math.min(a,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))}
 else d.setUTCDate(a+n*(unit==='Semaines'?7:1))
 return iso(d)
}
function agenda(end=day(horizon),start=''){
 let result=[],done=new Set(data.done)
 for(let r of data.rules){
 let l=lot(r.lot);if(!l||l.end||lotFilter&&l.id!=lotFilter)continue
 for(let n=0;;n++){
 let d=plus(r.date,n*r.every,r.unit)
 if(d>end)break
 function add(dt,title,k){
 let code=r.id+'-'+d+'-'+k
 if(dt>=start&&dt<=end)result.push({date:dt,title,code,id:r.id,name:l.name,done:done.has(code)})}
 add(d,r.title,0)
 if(r.follow)add(plus(d,r.delay),r.follow,1)
 if(!r.every)break
 }}
 return result.sort((a,b)=>a.date.localeCompare(b.date))
}
const range=(l,d)=>l.start<=d&&(!l.end||l.end>=d)
const rate=d=>data.rates.filter(x=>x.date<=d).sort((a,b)=>b.date.localeCompare(a.date))[0]?.amount||0
function totals(id='',m=''){
 let pay=0,expense=0,sales=0,unassigned=0
 let from=data.lots.map(l=>l.start).sort()[0]||day(),to=day()
 if(m){if(from<m+'-01')from=m+'-01';let last=plus(plus(m+'-01',1,'Mois'),-1);if(last<to)to=last}
 for(let d=from;d<=to;d=plus(d,1)){
 let ls=data.lots.filter(l=>range(l,d))
 if(!ls.length||id&&!ls.some(l=>l.id==id))continue
 pay+=rate(d)/new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),0)).getUTCDate()/(id?ls.length:1)
 }
 for(let o of data.ops){
 if(!o.date.startsWith(m))continue
 let ls=o.lot?[lot(o.lot)]:data.lots.filter(l=>range(l,o.date))
 if(!ls.length)unassigned+=o.amount
 if(id&&!ls.some(l=>l.id==id))continue
 let amount=o.amount/(id?ls.length:1)
 if(o.kind==='Vente')sales+=amount;else expense+=amount
 }
 return {pay,expense,sales,cost:expense+pay,unassigned}
}
const ar=n=>money(Math.round(n))
const mixed='Œufs et viande'
function ageText(l){
 if(l.age==null)return 'Âge non renseigné'
 let n=l.age+Math.round((Date.parse(l.end||day())-Date.parse(l.start))/86400000)
 return Math.floor(n/7)+' sem. '+n%7+' j'
}
function measurements(l){
 const rows=(l.logs||[]).filter(x=>x.weight>0).sort((a,b)=>b.date.localeCompare(a.date))
 if(l.initialWeight)rows.push({date:l.start,weight:l.initialWeight})
 return rows
}
function estimate(l,left){
 const w=measurements(l)[0]?.weight||0
 let eggs=l.goal==='Œufs'?l.units:l.goal===mixed?l.eggs:0,meat=l.goal==='Œufs'?0:l.units
 let share=l.goal==='Œufs'?1:l.goal===mixed?l.share/100:0
 let eggCost=left*share,meatCost=left-eggCost
 let result=[]
 function add(title,qty,cost){if(qty>0)result.push({title,qty,cost,min:Math.ceil(cost/qty-1e-8),target:Math.ceil(cost*(1+l.markup/100)/qty-1e-8)})}
 add('œuf',eggs,eggCost);add('plateau de 30',eggs/30,eggCost)
 if(meat){
 if(l.unit==='kg')add('kg saisi',meat,meatCost)
 else {add('poulet',meat,meatCost);if(w)add('kg vif estimé',meat*w,meatCost)}
 }
 return {result,eggCost,meatCost,missing:(share>0&&!eggs)||(share<1&&!meat)}
}
function pricing(l){
 const t=totals(l.id),left=Math.max(0,t.cost+l.budget-t.sales),p=estimate(l,left)
 const [w,prev]=measurements(l)
 const rows=l.logs||[],sum=k=>rows.reduce((s,x)=>s+x[k],0)
 const block=p.missing?'Indiquez les volumes restants ou ajustez la répartition.':
 line('Unité','Minimum · +'+num(l.markup)+' %')+p.result.map(x=>line(x.title,money(x.min)+' · '+money(x.target))).join('')+
 (l.unit==='poulet'&&w&&l.units?small(num(l.units)+' × '+num(w.weight)+' kg = '+num(l.units*w.weight)+' kg vifs estimés au dernier poids moyen. Hors rendement carcasse.'):'')
 return panel(flex('<h2>'+esc(l.name)+'</h2>',btn('Modifier','editLot('+l.id+')','link'))+
 small(esc(l.breed)+' · '+l.goal+' · '+(l.end?'Vendu le '+date(l.end):num(l.count)+' sujets'))+
 '<div class="facts">'+line(l.end?'Âge à la vente':'Âge actuel',ageText(l))+(w?line('Poids moyen · '+date(w.date),num(w.weight)+' kg')+(prev?small('Écart depuis le '+date(prev.date)+' · '+num((w.weight-prev.weight)*1000)+' g'):''):'')+
 (rows.length?small('Journal cumulé · '+num(sum('dead'))+' morts · '+num(sum('feed'))+' kg d’aliment · '+num(sum('water'))+' L d’eau')+(l.goal!=='Viande'?small(num(sum('laid'))+' œufs collectés · '+num(sum('lost'))+' écartés · '+num(sum('laid')-sum('lost'))+' utilisables'):''):'')+'</div>'+
 '<div class="chips">'+btn('Journal et pesées','journal('+l.id+')','active')+(!l.end?btn('+ Relevé','recordDay('+l.id+')','primary'):'')+'</div>'+
 (l.end?'<h3>Résultat · '+ar(t.sales-t.cost)+'</h3>':'<div class="price">'+block+'</div>')+
 '<details '+(page===4?'open':'')+'><summary>Détail du calcul</summary>'+line('Dépenses hors salaires',ar(t.expense))+line('Salaires',ar(t.pay))+line('Ventes encaissées',ar(t.sales))+
 (l.end?'':line('Frais futurs',money(l.budget))+line('Reste à couvrir',ar(left))+
 (l.goal===mixed?line('Œufs · '+num(l.share)+' %',ar(p.eggCost))+line('Viande · '+num(100-l.share)+' %',ar(p.meatCost))+line('Œufs restants',num(l.eggs)):'')+line('Volume restant',num(l.units)+' × '+l.unit))+'</details>'+
 '<div class="chips">'+btn('Opérations','go(2,'+l.id+')','active')+(l.end?'':btn('Agenda','go(3,'+l.id+')','active')+btn('Lot vendu','sell('+l.id+')','link'))+'</div>')
}
function journal(id){
 let l=lot(id)
 show('Journal · '+esc(l.name),small('Arrivée le '+date(l.start)+(l.initialWeight?' · '+num(l.initialWeight)+' kg par sujet':''))+
 (!l.end?btn('Ajouter un relevé','recordDay('+id+')','primary'):'')+
 ((l.logs||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>btn('<span class="grow">'+date(r.date)+(r.weight?' · '+num(r.weight)+' kg / sujet':'')+small(num(r.dead)+' morts · '+num(r.feed)+' kg d’aliment · '+num(r.water)+' L d’eau')+small(num(r.laid)+' œufs · '+num(r.lost)+' écartés')+small(esc(r.note))+'</span>'+icon(10),'recordDay('+id+','+r.id+')','row')).join('')||empty('Aucun relevé.')))
}
function recordDay(id,rid){
 let l=lot(id),r=(l.logs||[]).find(x=>x.id===rid)||{}
 show('Relevé · '+esc(l.name),dt('Date du relevé','date',r.date,l.end||day())+
 small('Un relevé par jour. Les champs à zéro peuvent être laissés tels quels. Poids 0 = pas de pesée.')+
 number('Poids vif moyen par sujet (kg)','weight',r.weight||0,0,0.001)+
 number('Aliment consommé (kg)','feed',r.feed||0,0,0.001)+number('Eau consommée (L)','water',r.water||0,0,0.01)+
 number('Décès du jour','dead',r.dead||0)+small('Déduits automatiquement de l’effectif. Ne les déduisez pas une seconde fois.')+
 number('Œufs collectés, y compris les écarts','laid',r.laid||0)+number('Dont cassés ou écartés','lost',r.lost||0)+field('Observations','note',r.note,'text','')+
 (rid?btn('Supprimer le relevé','deleteDay('+id+','+rid+')','red'):''),v=>{
 if(v.date<l.start||v.lost>v.laid)return alert('Vérifiez la date et le nombre d’œufs écartés.')
 if((l.logs||[]).some(x=>x.id!==rid&&x.date===v.date))return alert('Modifiez le relevé existant dans le journal.')
 if(l.count+(r.dead||0)<v.dead)return alert('Décès supérieurs à l’effectif.')
 updateDay(id,r,{...v,id:rid||uid()})
 })
}
function deleteDay(id,rid){if(confirm('Supprimer ce relevé et rétablir les décès déduits ?'))updateDay(id,lot(id).logs.find(x=>x.id===rid))}
function updateDay(id,old,v){
 save(d=>{
 let l=d.lots.find(x=>x.id===id)
 l.count+=(old.dead||0)-(v?.dead||0)
 l.logs=(l.logs||[]).filter(x=>x.id!==old.id)
 if(v)l.logs.push(v)
 if(l.unit==='poulet'){
 let before=l.units+(old.adjusted||0)
 l.units=Math.min(l.count,before)
 if(v)v.adjusted=before-l.units
 }
 })
}
const titles=['Accueil','Mes lots','Caisse','Agenda','Prix'],icons=[0,2,4,5,3]
function task(t){return '<div class="row">'+btn(t.done?icon(9):'','toggle(\''+t.code+'\')','check',t.done?'Rouvrir':'Terminer')+btn('<span class="grow '+(t.done?'done':'')+'">'+esc(t.title)+small(esc(t.name)+' · <span class="'+(!t.done&&t.date<day()?'red':'')+'">'+(t.date===day()?'Aujourd’hui':date(t.date))+'</span>')+'</span>'+icon(10),'rule('+t.id+')','grow item')+'</div>'}
function toggle(code){save(d=>d.done=d.done.includes(code)?d.done.filter(x=>x!==code):d.done.concat(code))}
function card(i,title,value,sub){return btn(flex(title,badge(i))+'<strong>'+value+'</strong>'+small(sub),'go('+icons.indexOf(i)+')','card')}
function choose(){show('Ajouter', ['Un lot','Une dépense','Une vente','Un rappel'].map((s,i)=>btn(s,['editLot()','operation()','operation(0,true)','rule()'][i],'active')).join(''))}
function render(){
 $('#tools').innerHTML=btn(icon(11),'exchange()','','Transfert et sauvegarde')+btn(icon(8),'settings()','','Réglages')
 $('#banner').innerHTML=demo?'<div class="demo">Données fictives '+btn('Quitter la démo','switchDemo()')+'</div>':''
 $('nav').innerHTML=titles.map((p,i)=>btn(icon(icons[i])+p,'go('+i+')',page===i?'active':'')).join('')
 let lots=active(),all=data.lots.filter(l=>!lotFilter||l.id==lotFilter)
 if(!page){
 let t=totals(),tasks=agenda(day(365)).filter(t=>!t.done),due=tasks.filter(t=>t.date<=day()).length
 main.innerHTML='<section class="hero"><div class="upper">'+new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</div><h1>Ma ferme avicole</h1>'+btn(icon(6)+' Ajouter','choose()','primary')+'</section>'+
 flex(small('Données sur cet appareil'),btn('Transfert','exchange()','link'))+'<div class="grid">'+card(2,'Poulets',num(lots.reduce((s,l)=>s+l.count,0)),lots.length+' lot(s) actif(s)')+card(4,'Dépenses',ar(t.cost),'salaires inclus')+card(5,'À faire',due,'à ce jour')+'</div>'+
 (!data.lots.length?panel(flex('<div><h3>Bienvenue !</h3>'+small('Créez un lot pour démarrer.')+'</div>',btn('Premier lot','editLot()','primary'))+btn('Explorer la démo','switchDemo()','link')):'')+
 '<div class="cols">'+panel(flex('<h2>Prochains rappels</h2>',btn('Agenda','go(3)','link'))+(tasks.slice(0,4).map(task).join('')||empty('Aucune tâche prévue sur un an.'))+btn('+ Programmer','rule()','active'))+
 panel(flex('<h2>Bilan cumulé</h2>',btn('Caisse','go(2)','link'))+line('Ventes',ar(t.sales))+line('Autres dépenses',ar(t.expense))+line('Salaires',ar(t.pay))+'<div class="price">'+line('Résultat',ar(t.sales-t.cost))+'</div>'+btn('Prix de vente minimum','go(4)','active'))+'</div>';return}
 let html=flex('<h1>'+titles[page]+'</h1>',page===4?'':btn(icon(6)+' Ajouter',['','editLot()','operation()','rule()'][page],'primary'))
 if(page!==1)html+=select('Filtrer par lot','filter',[['','Tous les lots'],...data.lots.map(l=>[l.id,l.name])],lotFilter,'onchange="lotFilter=this.value;render()"')
 if(page===1||page===4){
 if(page===4)html+=panel('<h3>Seuil de rentabilité</h3><p class="muted">Dépenses et salaires à ce jour + coûts futurs prévus − ventes encaissées, divisés par le volume restant à vendre. En mixte, le montant est d’abord réparti entre les deux productions selon votre pourcentage. Minimum arrondi au prochain ariary, sans perte prévue supplémentaire. Actualisez le volume et le budget après chaque vente ou dépense. Le seuil est une estimation, pas un prix du marché.</p>')
 html+=all.map(pricing).join('')||panel(btn('Créer un lot','editLot()','primary'))
 }
 if(page===2){
 let t=totals(lotFilter,month)
 html+=flex('<label class="grow">Mois<input type="month" min="2000-01" max="2099-12" value="'+month+'" onchange="month=this.value;render()"></label>',btn('Tout','month=String();render()','link'))+
 panel(line('Achats et charges',ar(t.expense))+line('Salaires calculés',ar(t.pay))+line('Total dépenses',ar(t.cost))+line('Ventes',ar(t.sales))+line('Résultat',ar(t.sales-t.cost))+small('Salaires calculés chaque jour avec au moins un lot. Les charges communes et salaires sont partagés à parts égales entre les lots présents ce jour-là.'+(t.unassigned?' Charges hors lot non réparties dans les prix : '+ar(t.unassigned):''))+
 '<div class="chips">'+btn('Salaires','salary()','active')+btn('+ Vente','operation(0,true)','active')+btn('Export CSV','csv()','link')+'</div>')+
 panel('<h2>Opérations saisies</h2>'+small('Les charges communes apparaissent ici pour leur montant total.')+data.ops.filter(o=>o.date.startsWith(month)&&(!lotFilter||o.lot==lotFilter||!o.lot&&range(lot(lotFilter),o.date))).sort((a,b)=>b.date.localeCompare(a.date)).map(o=>btn('<span class="grow">'+esc(o.title)+small(date(o.date)+' · '+esc(lot(o.lot)?.name||'Commun')+' · '+esc(o.kind))+'</span><b class="'+(o.kind==='Vente'?'green">+':'red">−')+money(o.amount)+'</b>','operation('+o.id+')','row')).join(''))
 }
 if(page===3){
 let a=agenda(),entries=a.filter(t=>t.done===!!view);if(view)entries.reverse()
 html+='<div class="chips">'+['À faire','Faites','Programmes'].map((s,i)=>btn(s,'view='+i+';render()',view===i?'active':'')).join('')+'</div>'
 if(view===2)html+=panel(data.rules.filter(r=>!lotFilter||r.lot==lotFilter).map(r=>btn(esc(r.title)+' · '+esc(lot(r.lot).name)+(lot(r.lot).end?' · Arrêté':r.every?' · '+r.every+' '+r.unit.toLowerCase():' · Une fois'),'rule('+r.id+')','row')).join('')||empty('Aucun programme.'))
 else html+=panel(flex('<h3>Jusqu’au '+date(day(horizon))+'</h3>',btn('+ 1 an','horizon+=365;render()','link'))+(entries.slice(0,limit).map(task).join('')||empty('Aucun rappel sur cette période.'))+(entries.length>limit?btn('Afficher plus','limit+=60;render()','link'):''))
 html+=panel('<h3>Alertes sur le téléphone</h3>'+small('Les rappels apparaissent à l’ouverture. Pour les alertes hors application, importez les 12 prochains mois dans un calendrier dédié. Supprimez cet ancien calendrier avant de réimporter après une modification ou une vente. Vérifiez ses notifications.')+btn('Exporter le calendrier (.ics)','calendar()','link'))
 }
 main.innerHTML=html
}
function show(title,body,submit){
 modal.innerHTML=flex('<h2>'+title+'</h2>',btn(icon(7),'modal.close()','close','Fermer'))+(submit?'<form>'+body+'<button class="primary">Enregistrer</button></form>':body)
 if(submit)$('form').onsubmit=e=>{e.preventDefault();let f=e.target,v=Object.fromEntries(new FormData(f));for(let el of f.elements){if(el.type==='number')v[el.name]=el.value===""?null:+el.value;if(el.type==='text'){v[el.name]=el.value.trim();if(el.required&&!v[el.name])return alert('Champ vide.')}}submit(v)}
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
const field=(title,name,value='',type='text',attrs='required')=>'<label>'+title+'<input type="'+type+'" name="'+name+'" maxlength="90" value="'+esc(value)+'" '+attrs+'></label>'
const number=(t,n,v,min=0,step=1)=>field(t,n,v,'number','required min="'+min+'" step="'+step+'" max="999999999999"')
const dt=(t,n,v=day(),max=day())=>field(t,n,v,'date','required min="2000-01-01" max="'+max+'"')
function select(t,n,options,v,attrs=''){return '<label>'+t+'<select name="'+n+'" '+attrs+'>'+options.map(o=>{let [a,b]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(a)+'" '+(a==v?'selected':'')+'>'+esc(b)+'</option>'}).join('')+'</select></label>'}
const chooseLot=(v,common=false)=>select('Lot','lot',[...(common?[['','Charge commune']]:[]),...data.lots.map(l=>[l.id,l.name+(l.end?' (vendu)':'')])],v??lotFilter)
const del=(table,id)=>id?btn('Supprimer','removeItem(\''+table+'\','+id+')','red'):''
function removeItem(table,id){
 if(table==='lots'&&(lot(id).logs?.length||[...data.ops,...data.rules].some(x=>x.lot==id)))return alert('Ce lot a des opérations ou des rappels. Marquez-le vendu pour conserver son historique.')
 if(confirm('Supprimer cette fiche et ses éventuelles répétitions ?'))save(d=>{d[table]=d[table].filter(x=>x.id!==id);if(table==='rules')d.done=d.done.filter(s=>!s.startsWith(id+'-'));if(table==='lots')lotFilter=''})}
function put(table,id,v){save(d=>{let i=d[table].findIndex(x=>x.id===id);if(i<0)d[table].unshift({...v,id:uid()});else d[table][i]={...v,id}})}
function editLot(id){
 let l=lot(id)||{},a=l.age
 show(id?'Modifier le lot':'Nouveau lot',field('Nom du lot','name',l.name)+field('Type ou race','breed',l.breed)+select('Objectif','goal',['Viande','Œufs',mixed],l.goal,'onchange="changeUnit(this.value)"')+dt('Arrivée à la ferme','start',l.start)+
 '<div class="pair">'+field('Âge à l’arrivée (sem.)','weeks',a==null?'':Math.floor(a/7),'number','min="0" max="5200" placeholder="Facultatif"')+field('Jours en plus','days',a==null?'':a%7,'number','min="0" max="6" placeholder="0 à 6"')+'</div>'+
 small('Âge inconnu ? Laissez les deux cases vides. Pour un poussin du jour, inscrivez 0.')+
 number('Effectif actuel','count',l.count)+number('Poids moyen à l’arrivée (kg, 0 si inconnu)','initialWeight',l.initialWeight??0,0,0.001)+
 select('Unité de vente principale','unit',l.goal==='Œufs'?['œuf']:['poulet','kg'],l.unit)+number('Volume restant dans cette unité','units',l.units,0,0.001)+small('En mode poulet, la dernière pesée sert aussi à estimer le prix par kg vif. En mode kg, indiquez directement le poids total vendable prévu.')+
 '<fieldset id="mix" '+(l.goal===mixed?'':'hidden disabled')+'><legend>Deux productions</legend>'+number('Œufs restant à vendre','eggs',l.eggs??0)+field('Part à couvrir par les œufs (%)','share',l.share,'number','required min="0" max="100" step="0.1"')+small('La viande couvre le complément. Définissez cette hypothèse selon votre stratégie de vente.')+'</fieldset>'+
 number('Frais futurs estimés (Ar)','budget',l.budget??0)+small('Incluez les salaires futurs et réduisez ce budget à mesure que les dépenses sont saisies.')+
 number('Majoration souhaitée (%)','markup',l.markup??0,0,0.1)+(l.end?dt('Vendu le','end',l.end)+btn('Réactiver le lot','reopen('+id+')','link'):'')+del('lots',id),v=>{
 if(data.lots.some(x=>x.id!==id&&x.name===v.name))return alert('Nom déjà utilisé.')
 if(v.end&&v.start>v.end||data.ops.some(o=>o.lot==id&&!range(v,o.date))||data.rules.some(r=>r.lot==id&&r.date<v.start)||(l.logs||[]).some(r=>!range(v,r.date)))return alert('Dates incompatibles avec les enregistrements du lot.')
 if(v.unit!=='kg'&&!Number.isInteger(v.units)||v.unit==='poulet'&&v.units>v.count)return alert('Vérifiez le nombre entier à vendre et l’effectif.')
 v.age=v.weeks==null&&v.days==null?null:(v.weeks||0)*7+(v.days||0);delete v.weeks;delete v.days
 v.logs=l.logs||[]
 put('lots',id,v)})
}
function changeUnit(goal){
 let m=$('#mix');m.disabled=m.hidden=goal!==mixed
 let u=$('select[name=unit]')
 if((u.value==='œuf')!==(goal==='Œufs')){
 u.innerHTML=(goal==='Œufs'?['œuf']:['poulet','kg']).map(x=>'<option>'+x+'</option>').join('');$('input[name=units]').value=''}
}
function reopen(id){if(confirm('Reprendre les rappels et le calcul du salaire sans interruption ?'))save(d=>delete d.lots.find(l=>l.id===id).end)}
function sell(id){
 let l=lot(id)
 show('Clôturer le lot',small('Arrête tous les rappels et le calcul des charges après cette date. Les ventes déjà saisies restent enregistrées.')+dt('Date de vente','end')+number('Dernière vente à ajouter (0 si déjà saisie)','amount',0),v=>{
 if(v.end<l.start||(l.logs||[]).some(r=>r.date>v.end)||data.ops.some(o=>o.lot==id&&o.date>v.end))return alert('Date incompatible avec les opérations ou l’arrivée.')
 save(d=>{d.lots.find(x=>x.id===id).end=v.end;if(v.amount)d.ops.unshift({id:uid(),lot:String(id),date:v.end,title:'Vente finale',kind:'Vente',amount:v.amount})})})
}
function operation(id,sale=false){
 if(sale&&!data.lots.length)return alert('Créez un lot pour lui attribuer une vente.')
 let o=data.ops.find(x=>x.id===id)||{}
 show('Opération',select('Catégorie','kind',['Aliment','Achat de volailles','Achat de poussins','Litière','Emballage','Main-d’œuvre ponctuelle','Soins','Transport','Matériel','Eau et énergie','Autre dépense','Vente'],o.kind||(sale?'Vente':'Aliment'))+field('Libellé','title',o.title)+number('Montant total (Ar)','amount',o.amount,1)+dt('Date','date',o.date)+chooseLot(o.lot??(lotFilter||(sale?active()[0]?.id:'')),true)+small('Pour une vente, choisissez un lot. Les salaires sont déjà calculés séparément. Après une vente partielle, modifiez le volume restant dans Mes lots.')+del('ops',id),v=>{
 if(!v.lot&&v.kind==='Vente'||v.lot&&!range(lot(v.lot),v.date))return alert('Choisissez un lot présent à cette date.')
 put('ops',id,v)})
}
function salary(){
 show('Salaires',small('Total mensuel de tout le personnel en ariary. Chaque nouveau montant prend effet à la date choisie. Utilisez la même date pour corriger un montant.')+
 data.rates.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>line(r.date==='2000-01-01'?'Base':date(r.date),money(r.amount))).join('')+number('Total mensuel (Ar)','amount',rate(day()))+dt('Applicable à partir du','date',day(),'2099-12-31'),v=>save(d=>d.rates=d.rates.filter(r=>r.date!==v.date).concat(v)))
}
function rule(id){
 if(!active().length&&!id)return alert('Créez d’abord un lot actif dans Mes lots.')
 let r=data.rules.find(x=>x.id===id)||{}
 show(id?'Programme du lot':'Nouveau rappel',chooseLot(r.lot||lotFilter||active()[0].id)+field('Tâche (ex. vaccin)','title',r.title)+dt('Première date','date',r.date,'2099-12-31')+
 number('Répéter tous les… (0 = une fois)','every',r.every??0)+select('Intervalle','unit',['Jours','Semaines','Mois'],r.unit||'Mois')+
 field('Suite facultative (ex. vitamines)','follow',r.follow,'text','')+number('Jours après chaque date prévue','delay',r.delay??0)+small('La suite dépend de la date programmée, même si la tâche reste à cocher. Définissez les soins avec votre vétérinaire. Modifier ce programme change toute la série.')+del('rules',id),v=>{
 let l=lot(v.lot)
 if(l.end||v.date<l.start||v.every>999||v.delay>3650)return alert('Vérifiez le lot actif, la première date et les délais (intervalle ≤ 999, suite ≤ 3650 jours).')
 if(id&&['lot','date','every','unit','delay','follow','title'].some(k=>r[k]!==v[k])&&data.done.some(c=>c.startsWith(id+'-'))){
 if(!confirm('Modifier la série effacera ses coches. Continuer ?'))return
 return save(d=>{d.done=d.done.filter(c=>!c.startsWith(id+'-'));Object.assign(d.rules.find(x=>x.id===id),v)})}
 put('rules',id,v)})
}
function settings(){show('Réglages',btn('Salaires · '+money(rate(day()))+' / mois','salary()','active')+btn('Transfert et sauvegarde','exchange()','active')+
 btn(demo?'Quitter la démo':'Explorer la démo','switchDemo()','link')+
 small('Données locales sur cet appareil. Exportez régulièrement le fichier JSON et gardez-le hors de GitHub. Les données de démo disparaissent à la fermeture.')+'<p id="offline" class="muted"></p>')
 if(navigator.serviceWorker?.controller)$('#offline').textContent='Mode hors connexion disponible.'}
function switchDemo(){
 demo=!demo;data=demo?blank():JSON.parse(raw)||blank()
 if(demo){
 data.lots=[{id:1,name:'Kombo A',breed:'Kombo',start:day(-28),goal:mixed,age:28,initialWeight:0.55,eggs:800,share:60,count:20,units:20,unit:'poulet',budget:210000,markup:15},{id:2,name:'Pondeuses B',breed:'Poule rousse',start:day(-40),goal:'Œufs',age:140,count:35,unit:'œuf',units:2700,budget:750000,markup:10}]
 data.ops=[{id:3,lot:'1',kind:'Aliment',title:'Aliment croissance',date:day(-3),amount:82500},{id:4,lot:'2',kind:'Vente',title:'Œufs',date:day(-1),amount:65000}]
 data.rules=[{id:5,lot:'1',title:'Pesée du lot',date:day(),every:1,unit:'Semaines',follow:'',delay:0},{id:6,lot:'2',title:'Inventaire des œufs',date:day(1),every:2,unit:'Jours',follow:'',delay:0}]
 }go(0)
}
function download(filename,text,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=(demo?'DEMO-':'')+filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function backup(){download('Mahaliana-'+day()+'-'+new Date().toTimeString().slice(0,8).replaceAll(':','')+'.json',JSON.stringify(data,null,2),'application/json')}
function valid(d){
 const str=v=>typeof v==='string'&&v.length<=120,dt=v=>str(v)&&/^20\d\d-\d\d-\d\d$/.test(v)&&plus(v,0)===v,n=v=>Number.isFinite(v)&&v>=0&&v<=1e12,integer=v=>n(v)&&Number.isInteger(v)
 return d.version===1&&[d.lots,d.ops,d.rules,d.rates,d.done].every(Array.isArray)&&[d.lots,d.ops,d.rules].every(a=>a.every(x=>integer(x.id)&&x.id>0)&&new Set(a.map(x=>x.id)).size===a.length)&&
 d.lots.every(l=>str(l.name)&&str(l.breed)&&dt(l.start)&&(!l.end||dt(l.end)&&l.end>=l.start)&&['Viande','Œufs',mixed].includes(l.goal)&&(l.age==null||integer(l.age))&&(l.initialWeight==null||n(l.initialWeight))&&(l.goal!==mixed||(integer(l.eggs)&&n(l.share)&&l.share<=100&&l.unit!=='œuf'))&&
 (l.logs===undefined||Array.isArray(l.logs)&&l.logs.every(r=>integer(r.id)&&dt(r.date)&&range(l,r.date)&&n(r.weight)&&n(r.feed)&&n(r.water)&&integer(r.dead)&&integer(r.laid)&&integer(r.lost)&&r.lost<=r.laid&&str(r.note)&&integer(r.adjusted??0)))&&['kg','poulet','œuf'].includes(l.unit)&&integer(l.count)&&[l.units,l.budget,l.markup].every(n))&&
 d.ops.every(o=>str(o.title)&&str(o.kind)&&dt(o.date)&&n(o.amount)&&(o.lot===''||d.lots.some(l=>l.id==o.lot&&range(l,o.date))))&&
 d.rules.every(r=>str(r.title)&&str(r.follow)&&dt(r.date)&&integer(r.every)&&r.every<=999&&integer(r.delay)&&r.delay<=3650&&['Jours','Semaines','Mois'].includes(r.unit)&&d.lots.some(l=>l.id==r.lot))&&
 d.rates.length&&d.rates.every(x=>dt(x.date)&&n(x.amount))&&d.done.every(str)
}
const previousKey=key+':avant-import'
function stamp(d){
 return Number.isSafeInteger(d.modified)&&d.modified>0?new Date(d.modified).toLocaleString('fr-FR'):'date inconnue'
}
function summaryOf(d){
 return d.lots.length+' lot(s), '+d.ops.length+' opération(s), '+d.rules.length+' programme(s) · '+stamp(d)
}
function exchange(){
 if(demo)return alert('Quittez la démo pour transférer les données de votre ferme.')
 let prev=false
 try{prev=!!localStorage.getItem(previousKey)}catch{}
 show('Transfert entre appareils',
 '<p class="space">Sur cet appareil</p>'+small(summaryOf(data))+
 btn('Exporter ma ferme (.json)','backup()','primary')+
 '<p class="muted">Copiez ce fichier par câble USB ou Bluetooth. Sur l’autre appareil, ouvrez ce même menu.</p>'+
 '<label>Importer ma ferme<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label>'+
 small('L’import remplace les données de cet appareil sans fusion. Travaillez sur un seul appareil à la fois. Conservez le fichier en lieu sûr.')+
 (prev?btn('Récupérer la copie avant import','undoTransfer()','active'):''))
}
function undoTransfer(){
 try{applyTransfer(JSON.parse(localStorage.getItem(previousKey)))}catch{alert('Copie indisponible.')}
}
function applyTransfer(d){
 if(demo||!valid(d))throw Error()
 const older=Number.isSafeInteger(data.modified)&&(!Number.isSafeInteger(d.modified)||d.modified<data.modified)
 if(!confirm((older?'Attention, la copie importée est plus ancienne ou non datée.\n\n':'')+'Sur cet appareil : '+summaryOf(data)+'\nFichier à importer : '+summaryOf(d)+'\n\nRemplacer les données de cet appareil ?'))return
 if(localStorage.getItem(key)!==raw)return alert('Données modifiées ailleurs. Rechargez la page.')
 const next=JSON.stringify(d)
 if(next===raw)return alert('Les données sont déjà identiques.')
 if(raw)localStorage.setItem(previousKey,raw)
 localStorage.setItem(key,next);raw=next;data=d;go(0);alert('Import terminé. Vous pouvez travailler sur cet appareil.')
}
async function restore(file){
 if(!file)return
 try{applyTransfer(JSON.parse(await file.text()))}catch(e){alert('Import impossible. Vérifiez le fichier et l’espace de stockage disponible.')}
}
function csv(){let rows=[['Date','Lot','Catégorie','Libellé','Montant Ar (hors salaires)'],...data.ops.map(o=>[o.date,lot(o.lot)?.name||'Commun',o.kind,o.title,o.amount])]
 download('operations.csv','\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv')}
function calendar(){
 let a=agenda(plus(day(),12,'Mois'),day()).filter(t=>!t.done)
 if(!a.length)return alert('Aucun rappel à exporter sur 12 mois.')
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mahaliana//Ferme//FR']
 for(let t of a){
 let summary='SUMMARY:'+(t.name+' - '+t.title).replace(/([\\,;])/g,'\\$1').replace(/[\r\n]/g,' ')
 lines.push('BEGIN:VEVENT','UID:'+t.code+'@mahaliana.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+t.date.replaceAll('-','')+'T080000','DURATION:PT15M',...summary.match(/.{1,18}/gu).map((s,i)=>(i?' ':'')+s),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Rappel avicole','END:VALARM','END:VEVENT')}
 download('agenda.ics',lines.concat('END:VCALENDAR','').join('\r\n'),'text/calendar')}
render()
setInterval(()=>{if(clock!==day()){clock=day();render()}},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open)render()})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Mode hors ligne indisponible'))
