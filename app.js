'use strict'
const key='avicole-v1:'+location.pathname.replace(/index\.html$/,'')
const blank=()=>({version:1,lots:[],ops:[],rules:[],done:[],rates:[{date:'2000-01-01',amount:0}]})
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
 if(config&&new Blob([JSON.stringify(next)]).size>849900)throw Error('Limite de synchronisation atteinte. Exportez votre ferme.')
 if(localStorage.getItem(key)!==raw)throw Error('Rechargez cette page, des données ont changé ailleurs.')
 next.modified=Date.now();let json=JSON.stringify(next);localStorage.setItem(key,json);raw=json
 }catch(e){alert('Impossible de sauvegarder. '+e.message);return}
 data=next;modal.close();render();pump()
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
function totals(id='',m=''){
 let expense=0,sales=0,unassigned=0
 for(let o of data.ops){
 if(!o.date.startsWith(m))continue
 let ls=o.lot?[lot(o.lot)]:data.lots.filter(l=>range(l,o.date))
 if(!ls.length)unassigned+=o.amount
 if(id&&!ls.some(l=>l.id==id))continue
 let amount=o.amount/(id?ls.length:1)
 if(o.kind==='Vente')sales+=amount;else expense+=amount
 }
 return {expense,sales,cost:expense,unassigned}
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
function todayPrice(l,t=totals(l.id)){
 const w=measurements(l)[0], birds=Math.min(l.count,l.forSale??l.count)
 const kg=birds*(w?.weight||0),left=Math.max(0,t.cost-t.sales)
 const eggs=(l.logs||[]).reduce((a,r)=>a+r.laid-r.lost,0)
 const ceil=n=>Math.ceil(n-1e-8)
 return {w,birds,kg,left,eggs,min:kg?ceil(left/kg):null,perBird:birds?ceil(left/birds):null,
 target:kg?ceil(left*(1+l.markup/100)/kg):null,eggCost:eggs?ceil(t.cost/eggs):null,plate:eggs?ceil(t.cost*30/eggs):null}
}
function displayPrice(l,t=totals(l.id)){
 const p=todayPrice(l,t)
 let out=''
 if(l.goal!=='Œufs'){
 out=small('Pour couvrir le solde du lot aujourd’hui')
 if(!p.left)out+='<h3>'+(t.cost?'Frais déjà couverts':'Aucune charge enregistrée')+'</h3>'
 else if(!p.birds)out+='<h3>Aucun poulet à vendre</h3>'
 else if(!p.w)out+=btn('Saisir le poids moyen','weigh('+l.id+')','primary')
 else out+='<div style="font-size:25px;font-weight:750">'+money(p.min)+' / kg vif</div>'+
 (l.markup?line('Avec +'+num(l.markup)+' %',money(p.target)+' / kg'):'')+
 line('Minimum par poulet',money(p.perBird))
 if(p.kg)out+=small(num(p.birds)+' poulets × '+num(p.w.weight)+' kg = '+num(p.kg)+' kg vifs · pesée du '+date(p.w.date))
 if(l.count)out+=btn((l.forSale==null?'Tout le lot':'Sélection')+' · '+num(p.birds)+' à vendre ›','pickBirds('+l.id+')','link')
 }
 if(l.goal!=='Viande'){
 let b=p.eggs?line('Par œuf utilisable',money(p.eggCost))+line('Plateau de 30',money(p.plate))+
 small('Total des charges ÷ '+num(p.eggs)+' œufs utilisables cumulés. Les ventes ne sont pas soustraites.')+
 (l.goal===mixed?small('Scénario séparé si les œufs seuls couvrent toutes les charges. Ne pas additionner au seuil viande.'):''):
 small('Ajoutez les œufs collectés dans le relevé du jour pour calculer le coût moyen.')
 out+=l.goal===mixed?'<details><summary>Si les œufs couvrent tout</summary>'+b+'</details>':'<h3>Coût moyen des œufs</h3>'+b
 }
 return out
}
function pickBirds(id){
 let l=lot(id)
 show('Poulets à vendre',small('Si vous gardez les pondeuses, indiquez uniquement les poulets destinés à la vente. Utilisez leur poids moyen.')+
 number('Combien sur '+l.count+' ?','birds',Math.min(l.count,l.forSale??l.count))+
 btn('Utiliser tout le lot','allBirds('+id+')','link'),v=>{
 if(v.birds>l.count)return alert('Ce nombre dépasse l’effectif vivant.')
 save(d=>{d.lots.find(x=>x.id===id).forSale=v.birds})})
}
function allBirds(id){save(d=>{delete d.lots.find(x=>x.id===id).forSale})}
function weigh(id){
 const l=lot(id),old=measurements(l)[0]
 show('Poids · '+esc(l.name),number('Poids moyen par poulet (kg)','weight','',0.001,0.001)+
 small('Exemple pour 850 g, saisir 0,850 kg. Pour la vente, pesez les sujets concernés.')+
 dt('Date de pesée','date')+(old?small('Dernière pesée · '+num(old.weight)+' kg le '+date(old.date)):''),
 v=>{
 if(!range(l,v.date))return alert('Choisissez une date à partir de l’arrivée.')
 let r=(l.logs||[]).find(x=>x.date===v.date)
 if(r?.weight&&!confirm('Remplacer la pesée de ce jour ?'))return
 save(d=>writeWeight(d,id,v))
 })
}
function writeWeight(d,id,v){
 const l=d.lots.find(x=>x.id===id)
 if(!l.logs)l.logs=[]
 let r=l.logs.find(x=>x.date===v.date)
 if(r)r.weight=v.weight
 else l.logs.push({id:uid(),feed:0,water:0,dead:0,laid:0,lost:0,note:'',...v})
}
let selectedLot=''
function shortcut(lots){
 if(!lots.length)return ''
 const l=lots.find(x=>x.id==selectedLot)||lots[0]
 const t=totals(l.id)
 return panel((lots.length>1?select('Lot du jour','focusLot',lots.map(x=>[x.id,x.name]),l.id,'onchange="selectedLot=this.value;render()"'):flex('<h2>'+esc(l.name)+'</h2>',small(num(l.count)+' poulets')))+
 '<div class="pair">'+btn('+ Dépense','operation(0,false,'+l.id+')','primary')+btn('+ Poids moyen','weigh('+l.id+')','active')+'</div>'+
 '<div class="chips">'+btn('+ Vente','operation(0,true,'+l.id+')','link')+btn('Relevé du jour','dailyLog('+l.id+')','link')+'</div>'+
 line('Dépenses du jour',ar(data.ops.filter(o=>o.lot==l.id&&o.date===day()&&o.kind!=='Vente').reduce((s,o)=>s+o.amount,0)))+
 small('Dépenses directes du lot uniquement')+
 '<div class="price">'+displayPrice(l,t)+'</div>'+btn('Voir le calcul','go(4,'+l.id+')','link'))
}
function dailyLog(id){recordDay(id,(lot(id).logs||[]).find(x=>x.date===day())?.id)}

function pricing(l){
 const t=totals(l.id),left=Math.max(0,t.cost-t.sales)
 const [w,prev]=measurements(l)
 const rows=l.logs||[],sum=k=>rows.reduce((s,x)=>s+x[k],0)
 const block=displayPrice(l,t)

 return panel(flex('<h2>'+esc(l.name)+'</h2>',btn('Modifier','editLot('+l.id+')','link'))+
 small(esc(l.breed)+' · '+l.goal+' · '+(l.end?'Vendu le '+date(l.end):num(l.count)+' sujets'))+
 '<div class="facts">'+line(l.end?'Âge à la vente':'Âge actuel',ageText(l))+(w?line('Poids moyen · '+date(w.date),num(w.weight)+' kg')+(prev?small('Écart depuis le '+date(prev.date)+' · '+num((w.weight-prev.weight)*1000)+' g'):''):'')+
 (rows.length?small('Journal cumulé · '+num(sum('dead'))+' morts · '+num(sum('feed'))+' kg d’aliment · '+num(sum('water'))+' L d’eau')+(l.goal!=='Viande'?small(num(sum('laid'))+' œufs collectés · '+num(sum('lost'))+' écartés · '+num(sum('laid')-sum('lost'))+' utilisables'):''):'')+'</div>'+
 '<div class="chips">'+btn('Journal et pesées','journal('+l.id+')','active')+(!l.end?btn('Relevé du jour','dailyLog('+l.id+')','primary'):'')+'</div>'+
 (l.end?'<h3>Résultat · '+ar(t.sales-t.cost)+'</h3>':'<div class="price">'+block+'</div>')+
 '<details '+(page===4?'open':'')+'><summary>Détail du calcul</summary>'+line('Dépenses saisies',ar(t.expense))+line('Ventes encaissées',ar(t.sales))+
 (l.end?'':line('Reste à couvrir',ar(left)))+'</details>'+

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
 badgeCloud()
 $('nav').innerHTML=titles.map((p,i)=>btn(icon(icons[i])+p,'go('+i+')',page===i?'active':'')).join('')
 let lots=active(),all=data.lots.filter(l=>!lotFilter||l.id==lotFilter)
 if(!page){
 let t=totals(),tasks=agenda(day(365)).filter(t=>!t.done),due=tasks.filter(t=>t.date<=day()).length
 main.innerHTML='<section class="hero"><div class="upper">'+new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</div><h1>Ma ferme avicole</h1>'+btn(icon(6)+' Ajouter','choose()','primary')+'</section>'+
 flex(small('Version 5.0'),btn('Transfert','exchange()','link'))+shortcut(lots)+'<div class="grid">'+card(2,'Poulets',num(lots.reduce((s,l)=>s+l.count,0)),lots.length+' lot(s) actif(s)')+card(4,'Dépenses',ar(t.cost),'saisies')+card(5,'À faire',due,'à ce jour')+'</div>'+
 (!data.lots.length?panel(flex('<div><h3>Bienvenue !</h3>'+small('Créez un lot pour démarrer.')+'</div>',btn('Premier lot','editLot()','primary'))+btn('Explorer la démo','switchDemo()','link')):'')+
 '<div class="cols">'+panel(flex('<h2>Prochains rappels</h2>',btn('Agenda','go(3)','link'))+(tasks.slice(0,4).map(task).join('')||empty('Aucune tâche prévue sur un an.'))+btn('+ Programmer','rule()','active'))+
 panel(flex('<h2>Bilan cumulé</h2>',btn('Caisse','go(2)','link'))+line('Ventes',ar(t.sales))+line('Dépenses',ar(t.expense))+'<div class="price">'+line('Résultat',ar(t.sales-t.cost))+'</div>'+btn('Prix de vente minimum','go(4)','active'))+'</div>';return}
 let html=flex('<h1>'+titles[page]+'</h1>',page===4?'':btn(icon(6)+' Ajouter',['','editLot()','operation()','rule()'][page],'primary'))
 if(page!==1)html+=select('Filtrer par lot','filter',[['','Tous les lots'],...data.lots.map(l=>[l.id,l.name])],lotFilter,'onchange="lotFilter=this.value;render()"')
 if(page===1||page===4){
 if(page===4)html+=panel('<h3>Prix au poids vif</h3><p class="muted">Dépenses saisies cumulées moins toutes les ventes du lot, y compris les œufs. Le solde est divisé par le poids des poulets à vendre. Pour garder les pondeuses, touchez « Tout le lot ». Ce seuil couvre les frais à ce jour. Il ne donne ni le prix du marché ni le prix de la viande abattue.</p>')
 html+=all.map(pricing).join('')||panel(btn('Créer un lot','editLot()','primary'))
 }
 if(page===2){
 let t=totals(lotFilter,month)
 html+=flex('<label class="grow">Mois<input type="month" min="2000-01" max="2099-12" value="'+month+'" onchange="month=this.value;render()"></label>',btn('Tout','month=String();render()','link'))+
 panel(line('Total dépenses',ar(t.cost))+line('Ventes',ar(t.sales))+line('Résultat',ar(t.sales-t.cost))+small('Les charges communes sont partagées à parts égales entre les lots présents à la date de la dépense.'+(t.unassigned?' Charges hors lot non réparties dans les prix : '+ar(t.unassigned):''))+
 '<div class="chips">'+btn('+ Vente','operation(0,true)','active')+btn('Export CSV','csv()','link')+'</div>')+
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
 show(id?'Modifier le lot':'Nouveau lot',field('Nom du lot','name',l.name)+field('Race (facultatif)','breed',l.breed,'text','')+select('Objectif','goal',['Viande','Œufs',mixed],l.goal||mixed)+dt('Arrivée à la ferme','start',l.start)+number('Combien de poulets vivants ?','count',l.count)+'<details><summary>Âge, poids à l’arrivée et majoration (facultatif)</summary>'+
 '<div class="pair">'+field('Âge à l’arrivée (sem.)','weeks',a==null?'':Math.floor(a/7),'number','min="0" max="5200" placeholder="Facultatif"')+field('Jours en plus','days',a==null?'':a%7,'number','min="0" max="6" placeholder="0 à 6"')+'</div>'+
 small('Âge inconnu ? Laissez les deux cases vides. Pour un poussin du jour, inscrivez 0.')+
 number('Poids à l’arrivée en kg (0 si inconnu)','initialWeight',l.initialWeight??0,0,0.001)+

 number('Majoration souhaitée (%)','markup',l.markup??0,0,0.1)+'</details>'+(l.end?dt('Vendu le','end',l.end)+btn('Réactiver le lot','reopen('+id+')','link'):'')+del('lots',id),v=>{
 if(data.lots.some(x=>x.id!==id&&x.name===v.name))return alert('Nom déjà utilisé.')
 if(v.end&&v.start>v.end||data.ops.some(o=>o.lot==id&&!range(v,o.date))||data.rules.some(r=>r.lot==id&&r.date<v.start)||(l.logs||[]).some(r=>!range(v,r.date)))return alert('Dates incompatibles avec les enregistrements du lot.')
 if(l.forSale!=null)v.forSale=Math.min(v.count,l.forSale)
 v.age=v.weeks==null&&v.days==null?null:(v.weeks||0)*7+(v.days||0);delete v.weeks;delete v.days
 v.logs=l.logs||[]
 put('lots',id,v)})
}

function reopen(id){if(confirm('Reprendre les rappels de ce lot ?'))save(d=>delete d.lots.find(l=>l.id===id).end)}
function sell(id){
 let l=lot(id)
 show('Clôturer le lot',small('Arrête tous les rappels et le calcul des charges après cette date. Les ventes déjà saisies restent enregistrées.')+dt('Date de vente','end')+number('Dernière vente à ajouter (0 si déjà saisie)','amount',0),v=>{
 if(v.end<l.start||(l.logs||[]).some(r=>r.date>v.end)||data.ops.some(o=>o.lot==id&&o.date>v.end))return alert('Date incompatible avec les opérations ou l’arrivée.')
 save(d=>{d.lots.find(x=>x.id===id).end=v.end;if(v.amount)d.ops.unshift({id:uid(),lot:String(id),date:v.end,title:'Vente finale',kind:'Vente',amount:v.amount})})})
}
function operation(id,sale=false,chosen){
 if(sale&&!data.lots.length)return alert('Créez un lot pour lui attribuer une vente.')
 let o=data.ops.find(x=>x.id===id)||{}
 show(id?'Modifier':sale?'Vente':'Dépense',select('Catégorie','kind',['Aliment','Salaire','Achat de volailles','Achat de poussins','Litière','Emballage','Main-d’œuvre ponctuelle','Soins','Transport','Matériel','Eau et énergie','Autre dépense','Vente'],o.kind||(sale?'Vente':'Aliment'))+field('Note (facultatif)','title',o.title,'text','')+number('Montant total (Ar)','amount',o.amount,1)+dt('Date','date',o.date)+chooseLot(o.lot??chosen??(lotFilter||((sale||active().length===1)?active()[0]?.id:'')),true)+small('Pour un salaire partagé, choisissez « Charge commune ». Après vente de poulets, corrigez l’effectif et le nombre à vendre.')+del('ops',id),v=>{
 if(!v.lot&&v.kind==='Vente'||v.lot&&!range(lot(v.lot),v.date))return alert('Choisissez un lot présent à cette date.')
 v.title=v.title||v.kind;put('ops',id,v)})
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
function settings(){show('Réglages',btn('Synchronisation','syncMenu()','active')+btn('Transfert et sauvegarde','exchange()','active')+
 btn(demo?'Quitter la démo':'Explorer la démo','switchDemo()','link')+
 small('La copie locale reste sur cet appareil. Exportez régulièrement le fichier JSON et gardez-le hors de GitHub. Les données de démo disparaissent à la fermeture.')+'<p id="offline" class="muted"></p>')
 if(navigator.serviceWorker?.controller){$('#offline').textContent='Version 5.0 · Mode hors connexion disponible.';modal.insertAdjacentHTML('beforeend',btn('Vérifier les mises à jour','checkVersion()','link'))}}
function switchDemo(){
 demo=!demo;data=demo?blank():JSON.parse(raw)||blank()
 if(demo){
 data.lots=[{id:1,name:'Kombo A',breed:'Kombo',start:day(-28),goal:mixed,age:28,initialWeight:0.55,count:20,forSale:8,markup:15,logs:[{id:7,date:day(),weight:2,feed:0,dead:0,water:0,laid:0,lost:0,note:''}]},{id:2,name:'Pondeuses B',breed:'Poule rousse',start:day(-40),goal:'Œufs',age:140,count:35,markup:10}]
 data.ops=[{id:3,lot:'1',kind:'Aliment',title:'Aliment croissance',date:day(-3),amount:82500},{id:4,lot:'2',kind:'Vente',title:'Œufs',date:day(-1),amount:65000}]
 data.rules=[{id:5,lot:'1',title:'Pesée du lot',date:day(),every:1,unit:'Semaines',follow:'',delay:0},{id:6,lot:'2',title:'Inventaire des œufs',date:day(1),every:2,unit:'Jours',follow:'',delay:0}]
 }go(0)
}
function download(filename,text,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=(demo?'DEMO-':'')+filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function backup(){download('Mahaliana-'+day()+'-'+new Date().toTimeString().slice(0,8).replaceAll(':','')+'.json',JSON.stringify(data,null,2),'application/json')}
function valid(d){
 const str=v=>typeof v==='string'&&v.length<=120,dt=v=>str(v)&&/^20\d\d-\d\d-\d\d$/.test(v)&&plus(v,0)===v,n=v=>Number.isFinite(v)&&v>=0&&v<=1e12,integer=v=>Number.isSafeInteger(v)&&v>=0
 return d.version===1&&[d.lots,d.ops,d.rules,d.rates,d.done].every(Array.isArray)&&[d.lots,d.ops,d.rules].every(a=>a.every(x=>integer(x.id)&&x.id>0)&&new Set(a.map(x=>x.id)).size===a.length)&&
 d.lots.every(l=>str(l.name)&&str(l.breed)&&dt(l.start)&&(!l.end||dt(l.end)&&l.end>=l.start)&&['Viande','Œufs',mixed].includes(l.goal)&&(l.age==null||integer(l.age))&&(l.initialWeight==null||n(l.initialWeight))&&(l.forSale==null||integer(l.forSale))&&
 (l.logs===undefined||Array.isArray(l.logs)&&l.logs.every(r=>integer(r.id)&&dt(r.date)&&range(l,r.date)&&n(r.weight)&&n(r.feed)&&n(r.water)&&integer(r.dead)&&integer(r.laid)&&integer(r.lost)&&r.lost<=r.laid&&str(r.note)&&integer(r.adjusted??0)))&&integer(l.count)&&n(l.markup))&&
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
 '<p class="muted">Conservez ce fichier hors de GitHub. Avec la synchronisation active, l’import modifie aussi la ferme partagée.</p>'+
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
 if(!confirm((older?'Attention, la copie importée est plus ancienne ou non datée.\n\n':'')+'Sur cet appareil : '+summaryOf(data)+'\nFichier à importer : '+summaryOf(d)+'\n\nRemplacer les données locales et, si la synchronisation est activée, la copie partagée ?'))return
 if(localStorage.getItem(key)!==raw)return alert('Données modifiées ailleurs. Rechargez la page.')
 const next=JSON.stringify(d)
 if(config&&new Blob([next]).size>850000)throw Error()
 if(next===raw)return alert('Les données sont déjà identiques.')
 if(raw)localStorage.setItem(previousKey,raw)
 localStorage.setItem(key,next);raw=next;data=d;go(0);pump();alert('Import terminé. Vous pouvez travailler sur cet appareil.')
}
async function restore(file){
 if(!file)return
 try{applyTransfer(JSON.parse(await file.text()))}catch(e){alert('Import impossible. Vérifiez le fichier et l’espace de stockage disponible.')}
}
function csv(){let rows=[['Date','Lot','Catégorie','Libellé','Montant Ar'],...data.ops.map(o=>[o.date,lot(o.lot)?.name||'Commun',o.kind,o.title,o.amount])]
 download('operations.csv','\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv')}
function calendar(){
 let a=agenda(plus(day(),12,'Mois'),day()).filter(t=>!t.done)
 if(!a.length)return alert('Aucun rappel à exporter sur 12 mois.')
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mahaliana//Ferme//FR']
 for(let t of a){
 let summary='SUMMARY:'+(t.name+' - '+t.title).replace(/([\\,;])/g,'\\$1').replace(/[\r\n]/g,' ')
 lines.push('BEGIN:VEVENT','UID:'+t.code+'@mahaliana.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+t.date.replaceAll('-','')+'T080000','DURATION:PT15M',...summary.match(/.{1,18}/gu).map((s,i)=>(i?' ':'')+s),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Rappel avicole','END:VALARM','END:VEVENT')}
 download('agenda.ics',lines.concat('END:VCALENDAR','').join('\r\n'),'text/calendar')}
// Synchronisation facultative. Le JSON local reste utilisable sans le SDK.
const cfgKey=key+':firebase-v5',baseKey=key+':base-v5'
let config=null,base=null,remote=null,authSDK,fireSDK,fa,storeDB,refFarm,userCloud,stopCloud
let activePush=false,netOK=false,warning='',loadingCloud=false,linking=false
try{config=JSON.parse(localStorage.getItem(cfgKey));base=JSON.parse(localStorage.getItem(baseKey))}catch{}
function parseConfig(text){
 if(/private_key|service_account|BEGIN PRIVATE/i.test(text))throw Error()
 const c={}
 for(const k of ['apiKey','projectId','appId']){
 let m=text.match(new RegExp('["\x27]?'+k+'["\x27]?\\s*:\\s*["\x27]([^"\x27]+)["\x27]'))
 if(!m)throw Error()
 c[k]=m[1]
 }
 if(!/^[a-z][a-z0-9-]{4,29}$/.test(c.projectId)||!/^[A-Za-z0-9_-]{20,100}$/.test(c.apiKey)||!/^1:[0-9]+:web:[a-z0-9]+$/i.test(c.appId))throw Error()
 return c
}
function compactConfig(){return JSON.stringify({apiKey:config.apiKey,projectId:config.projectId,appId:config.appId})}
function localFarm(){return raw||JSON.stringify(blank())}
function syncPlan(local,anchor,cloud){
 if(!cloud)return 'wait'
 if(!anchor)return 'first'
 if(!cloud.rev&&anchor.rev>0)return 'conflict'
 if(local===cloud.json)return 'equal'
 if(local===anchor.json&&cloud.rev>anchor.rev)return 'receive'
 if(cloud.rev===anchor.rev&&cloud.json===anchor.json)return 'send'
 return 'conflict'
}
function modeSync(){return syncPlan(localFarm(),base,remote)}
function syncLabel(){
 if(!config)return 'Activer la synchronisation'
 if(!navigator.onLine)return 'Hors connexion · copie locale'
 if(warning)return warning
 if(loadingCloud)return 'Connexion…'
 if(!userCloud)return 'Se connecter'
 if(!remote||!netOK)return 'Connexion en attente'
 if(activePush)return 'Envoi en cours…'
 return {first:'Choisir la première copie',conflict:'Deux copies à comparer',send:'Modifications en attente',receive:'Mise à jour en attente',equal:'Synchronisé',wait:'Vérification…'}[modeSync()]
}
function badgeCloud(){
 if(demo)return
 let b=$('#banner')
 if(b){b.style.cssText='display:flex;justify-content:center;padding:6px;background:#f6f7f1';b.innerHTML=btn('☁  '+esc(syncLabel()),'syncMenu()',syncLabel()==='Synchronisé'?'link':'active')}
}
function errorCloud(e){
 const code=e?.code||''
 warning=code==='permission-denied'?'Vérifier les règles Firestore':code.startsWith('auth/')?'Vérifier le compte et le projet':code==='resource-exhausted'?'Quota atteint':code==='size'?'Copie trop volumineuse':code==='local'?'Autre onglet actif · recharger':code==='invalid'?'Format en ligne incompatible':'Synchronisation interrompue'
 badgeCloud()
}
function syncMenu(){
 if(demo)return alert('Quittez la démo avant de vous connecter.')
 const help='<p class="muted">Sur vos appareils personnels uniquement. Les données de la ferme restent accessibles dans ce navigateur. Gardez une sauvegarde JSON.</p>'
 if(!config){
 show('Synchronisation',help+'<p class="space">Commencez sur l’ordinateur contenant vos données. Créez un projet Firebase dédié, activez E-mail / Mot de passe et créez Firestore en mode production.</p><label>Collez le bloc firebaseConfig de votre application Web ou le code du premier appareil<textarea name="cfg" required rows="5" placeholder="const firebaseConfig = { … }"></textarea></label>'+small('Aucune clé privée ni mot de passe ici. La configuration est enregistrée sur cet appareil.'),v=>{
 try{const c=parseConfig(v.cfg);localStorage.setItem(cfgKey,JSON.stringify(c));config=c;modal.close();startLink(true)}
 catch{alert('Bloc non reconnu. Copiez le bloc Web firebaseConfig avec apiKey, projectId et appId.')}});return
 }
 const c=small('Projet · '+esc(config.projectId))+'<p class="space">'+esc(syncLabel())+'</p>'
 if(!userCloud){
 if(loadingCloud)return show('Synchronisation',c)
 show('Se connecter',c+'<label>Adresse e-mail<input type="email" name="email" required autocomplete="username"></label><label>Mot de passe du compte de la ferme<input type="password" name="password" required autocomplete="current-password"></label>'+small('Utilisez le compte créé dans Firebase Authentication. Le bouton Enregistrer ouvre la session.')+btn('Changer de projet','unlinkCloud()','link'),v=>loginFarm(v.email,v.password));return
 }
 let p=modeSync(),html=c+small(esc(userCloud.email))+'<p class="space">Cet appareil</p>'+small(esc(summaryOf(data)))+btn('Exporter cette copie','backup()','active')
 if(remote&&remote.rev)html+='<p class="space">En ligne · version '+remote.rev+'</p>'+small(esc(summaryOf(JSON.parse(remote.json))))+btn('Exporter la copie en ligne','downloadRemote()','active')
 if(remote&&netOK&&!activePush&&(p==='first'||p==='conflict')){
 const rev=remote.rev
 if(p==='conflict'||rev&&localFarm()!==remote.json&&raw)html+='<p class="red">Les copies diffèrent. Exportez les deux avant de choisir. Aucune fusion automatique.</p>'
 if(rev)html+=btn('Utiliser la copie en ligne','chooseCopy(false,'+rev+')','primary')
 if(!rev||raw&&localFarm()!==remote.json)html+=btn(rev?'Remplacer la copie en ligne':'Envoyer ma ferme en ligne','chooseCopy(true,'+rev+')',rev?'red':'primary')
 }
 html+=btn('Code du deuxième appareil','pairCode()','link')+btn('Règles Firestore','showRules()','link')+
 btn('Réessayer','location.reload()','link')+btn('Déconnecter cet appareil','unlinkCloud()','red')+help
 show('<span id="syncTitle">Synchronisation</span>',html)
}
function downloadRemote(){if(remote?.rev)download('Mahaliana-en-ligne-'+day()+'.json',remote.json,'application/json')}
function copyDialog(title,txt,note){
 show(title,small(note)+'<textarea readonly rows="7" id="copyCloud">'+esc(txt)+'</textarea>'+btn('Copier','copyCloudText()','primary')+btn('Retour','syncMenu()','link'))
}
async function copyCloudText(){
 let area=$('#copyCloud');area.select()
 try{await navigator.clipboard.writeText(area.value);alert('Copié.')}catch{alert('Copiez le texte sélectionné.')}
}
function pairCode(){copyDialog('Deuxième appareil',compactConfig(),'Transmettez ce bloc à votre téléphone, puis collez-le dans Synchronisation. Il ne contient ni mot de passe ni données de ferme. Utilisez le même compte.')}
function ruleText(uid){
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid))throw Error()
 return ["rules_version = '2';","service cloud.firestore {"," match /databases/{database}/documents {","  match /fermes/"+uid+" {","   function moi() { return request.auth != null && request.auth.uid == '"+uid+"'; }","   function correct() {","    return request.resource.data.keys().hasOnly(['rev','json'])","     && request.resource.data.rev is int","     && request.resource.data.json is string","     && request.resource.data.json.size() <= 850000;","   }","   allow get: if moi();","   allow create: if moi() && correct() && request.resource.data.rev == 1;","   allow update: if moi() && correct() && request.resource.data.rev == resource.data.rev + 1;","  }"," }","}"].join('\n')
}
function showRules(){copyDialog('Règles Firestore',ruleText(userCloud.uid),'Dans votre nouveau projet dédié uniquement, remplacez le contenu de Firestore Database → Règles par ce texte et publiez. Revenez ensuite dans l’application et rechargez.')}
async function unlinkCloud(){
 if(activePush||loadingCloud)return alert('Attendez la fin de la connexion ou de l’envoi.')
 if(!confirm('Arrêter la synchronisation ? Vos données restent sur cet appareil. Les modifications en attente ne seront plus envoyées.'))return
 stopCloud?.();if(fa)await authSDK.signOut(fa)
 localStorage.removeItem(cfgKey);localStorage.removeItem(baseKey);location.reload()
}
async function startLink(prompt=false){
 if(!config||loadingCloud||fa||!navigator.onLine)return
 loadingCloud=true;warning='';badgeCloud()
 try{
 const root='https://www.gstatic.com/firebasejs/13.4.0/'
 const [app,a,f]=await Promise.all(['app','auth','firestore'].map(k=>import(root+'firebase-'+k+'.js')))
 authSDK=a;fireSDK=f
 const project=app.initializeApp({apiKey:config.apiKey,appId:config.appId,projectId:config.projectId,authDomain:config.projectId+'.firebaseapp.com'},'mahaliana-'+config.projectId)
 fa=a.getAuth(project);storeDB=f.getFirestore(project)
 await fa.authStateReady()
 loadingCloud=false
 if(fa.currentUser&&config.owner===fa.currentUser.uid)watchFarm(fa.currentUser)
 else if(prompt)syncMenu()
 }catch(e){loadingCloud=false;errorCloud(e)}
 badgeCloud()
}
async function loginFarm(email,password){
 if(linking)return
 linking=true
 try{
 if(!fa)await startLink()
 if(!fa)throw Error()
 let result=await authSDK.signInWithEmailAndPassword(fa,email.trim(),password)
 if(config.owner&&config.owner!==result.user.uid){await authSDK.signOut(fa);return alert('Utilisez le même compte que lors de la première connexion.')}
 config.owner=result.user.uid;localStorage.setItem(cfgKey,JSON.stringify(config))
 watchFarm(result.user);syncMenu()
 }catch(e){errorCloud(e);alert('Connexion impossible. Vérifiez le réseau, le projet et vos identifiants.')}
 finally{linking=false}
}
function assertCloud(x){
 if(!Number.isSafeInteger(x.rev)||x.rev<0||!valid(JSON.parse(x.json)))throw {code:'invalid'}
 return x
}
function watchFarm(user){
 userCloud=user;warning=''
 if(base&&(base.uid!==user.uid||base.projectId!==config.projectId))base=null
 refFarm=fireSDK.doc(storeDB,'fermes',user.uid)
 stopCloud?.()
 stopCloud=fireSDK.onSnapshot(refFarm,{includeMetadataChanges:true},snap=>{
 if(snap.metadata.hasPendingWrites)return
 if(snap.metadata.fromCache){netOK=false;badgeCloud();return}
 try{
 let x=snap.exists()?assertCloud(snap.data()):{rev:0,json:JSON.stringify(blank())}
 remote=x
 netOK=true;warning='';pump()
 if(modal.open&&$('#syncTitle'))syncMenu()
 }catch(e){errorCloud(e)}
 },e=>{netOK=false;errorCloud(e);if(modal.open&&$('#syncTitle'))syncMenu()})
 badgeCloud()
}
function anchor(x){
 const b={...x,uid:userCloud.uid,projectId:config.projectId}
 localStorage.setItem(baseKey,JSON.stringify(b));base=b
}
function requireFresh(){
 if(localStorage.getItem(key)!==raw||localStorage.getItem(cfgKey)!==JSON.stringify(config))throw {code:'local'}
}
function pullFarm(x,backupOld=false){
 requireFresh()
 if(backupOld&&raw)localStorage.setItem(previousKey,raw)
 const d=JSON.parse(x.json)
 localStorage.setItem(key,x.json);raw=x.json;data=d;anchor(x)
 if(lotFilter&&!lot(lotFilter))lotFilter=''
 render()
}
function chooseCopy(send,rev){
 if(demo||activePush||!remote||remote.rev!==rev||!netOK||!navigator.onLine)return alert('La copie a changé ou la connexion est interrompue. Rouvrez Synchronisation.')
 if(!confirm(send?(rev?'Remplacer les données en ligne par celles de cet appareil ?':'Envoyer cette ferme dans votre projet Firebase ?'):'Remplacer les données de cet appareil par la copie en ligne ?'))return
 try{
 requireFresh();modal.close()
 if(send){anchor(remote);pushFarm(true)}
 else pullFarm(remote,true)
 badgeCloud()
 }catch(e){errorCloud(e)}
}
async function commitFarm(sent,expected){
 return fireSDK.runTransaction(storeDB,async tx=>{
 const snap=await tx.get(refFarm)
 const before=snap.exists()?assertCloud(snap.data()):{rev:0,json:JSON.stringify(blank())}
 if(before.rev&&before.json===sent)return before
 if(before.rev!==expected.rev||before.json!==expected.json)return before
 const next={rev:before.rev+1,json:sent}
 tx.set(refFarm,next);return next
 })
}
async function pushFarm(force=false){
 if(activePush||!base||!remote||!netOK||!navigator.onLine||demo)return
 const sent=localFarm()
 if(!force&&modeSync()!=='send')return
 if(!valid(JSON.parse(sent)))return errorCloud({code:'invalid'})
 if(new Blob([sent]).size>850000)return errorCloud({code:'size'})
 activePush=true;badgeCloud()
 try{
 requireFresh()
 const result=await commitFarm(sent,base)
 requireFresh()
 if(!remote||result.rev>=remote.rev)remote=result
 if(result.rev&&result.json===sent)anchor(result)
 warning=''
 }catch(e){errorCloud(e)}
 finally{activePush=false;badgeCloud()}
 if(!warning&&modeSync()!=='conflict')setTimeout(pump,0)
}
function pump(){
 if(!config||demo)return
 try{
 if(remote&&netOK&&navigator.onLine&&!activePush&&base){
 requireFresh()
 let mode=modeSync()
 if(mode==='equal'&&remote.rev!==base.rev)anchor(remote)
 if(mode==='receive'&&!modal.open)pullFarm(remote)
 if(mode==='send'&&!warning)pushFarm()
 }}catch(e){errorCloud(e)}
 badgeCloud()
}
function initLink(){
 badgeCloud()
 if(typeof window==='undefined')return
 modal.addEventListener('close',pump)
 window.addEventListener('online',()=>{warning='';if(!fa&&warning!=='Vérifier le compte et le projet')startLink();else pump()})
 window.addEventListener('offline',badgeCloud)
 window.addEventListener('storage',e=>{if([key,cfgKey,baseKey].includes(e.key)){warning='Autre onglet actif · recharger';badgeCloud()}})
 setInterval(()=>{if(config&&!demo&&!document.hidden&&navigator.onLine){
 if(warning==='Synchronisation interrompue')warning=''
 if(!fa&&warning!=='Vérifier le compte et le projet')startLink();else pump()
 }},20000)
 startLink()
}

render()
initLink()
setInterval(()=>{if(clock!==day()){clock=day();render()}},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open){render();pump()}})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Mode hors ligne indisponible'))

async function checkVersion(){
 try{
 let reg=await navigator.serviceWorker.getRegistration()
 if(!reg)return alert('Ouvrez le site GitHub Pages en ligne.')
 await reg.update()
 let worker=reg.installing||reg.waiting
 if(!worker)return alert('Aucune nouvelle version détectée. Si vous venez de publier, attendez quelques minutes puis rouvrez l’application.')
 const check=()=>{
 if(worker.state==='activated')location.reload()
 if(worker.state==='redundant')alert('Mise à jour non installée. Réessayez en ligne.')
 }
 worker.addEventListener('statechange',check);check()
 }catch{alert('Vérification impossible. Vérifiez la connexion.')}
}
