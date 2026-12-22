const G=require('./games')
const mix=a=>[...a].sort(()=>Math.random()-.5), R=a=>a[Math.random()*a.length|0]
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const T=n=>n*1000*(global.MM_SPEED||1)
const MIN={loupgarou:5,mafia:5,traitre:5,imposteur:3,undercover:4,espion:4}
const MOTS=[['chocolat','nourriture'],['guitare','musique'],['avion','transport'],['football','sport'],['éléphant','animal'],['château','bâtiment'],['pizza','nourriture'],['piscine','lieu']]
const PAIRES=[['chat','chien'],['café','thé'],['pomme','poire'],['avion','hélicoptère'],['football','rugby'],['plage','piscine']]
const LIEUX=['école','hôpital','plage','restaurant','aéroport','cinéma','banque','zoo','gare','supermarché']
const QS=Object.values(G.Q).join(';').split(';')
const ok2=(r,x)=>r.split('|').some(z=>norm(z)===norm(x))
const EP={
 code:()=>{const a=2+(Math.random()*5|0),b=1+(Math.random()*4|0);return{t:'🔢 Le code secret',q:`Complète la suite : ${[0,1,2,3].map(i=>a+i*b).join(', ')}, ? (écris le nombre)`,ok:x=>norm(x)===String(a+4*b)}},
 melange:()=>{const m=R(MOTS)[0];return{t:'🔀 Mot mélangé',q:'Remets les lettres dans l’ordre : '+mix([...m]).join(' '),ok:x=>norm(x)===norm(m)}},
 culture:()=>{const [q,r]=R(QS).split('=');return{t:'🧠 Culture générale',q,ok:x=>ok2(r,x)}},
 puzzle:()=>{const [q,r]=R([...G.Q.emoji.split(';'),...G.Q.drapeau.split(';')]).split('=');return{t:'🧩 Le puzzle',q:'Devine : '+q,ok:x=>ok2(r,x)}},
 memoire:()=>{const w=mix(['lune','vélo','pomme','clé','nuage','piano','sac','étoile']).slice(0,5),i=Math.random()*5|0;return{t:'👀 La mémoire',memo:w,q:`Quel était le mot n°${i+1} ?`,ok:x=>norm(x)===norm(w[i])}}}
const LAB={loup:'🐺 Loup-garou',voyante:'🔮 Voyante',villageois:'🌾 Villageois',maf:'🔫 Mafieux',det:'🕵️ Détective',cit:'🏙️ Citoyen',civil:'🙂 Civil',uc:'🕶️ Undercover',mw:'⬜ Mr White'}
const ia=require('./ia'), recents=[]
const noter=x=>{recents.push(...x);if(recents.length>40)recents.splice(0,recents.length-40)}
const un=async(prompt,k)=>{try{const t=(await ia(prompt+' Évite : '+recents.join(', ')+'. Réponds uniquement avec le format demandé, sur une seule ligne.',{max:80})).trim().split('\n')[0].split('|').map(x=>x.replace(/[*"«»]/g,'').trim());return t.length>=k&&t.slice(0,k).every(x=>x&&x.length<30)?t.slice(0,k):null}catch{return null}}
const narr=async t=>{if(!ia.cle())return '';try{return '\n📖 '+(await ia('Écris UNE phrase dramatique en français (sans révéler de rôle) : '+t,{max:120})).trim().split('\n')[0].slice(0,250)}catch{return ''}}
const top=v=>{const n={};Object.values(v).forEach(x=>n[x]=(n[x]||0)+1);const m=Math.max(0,...Object.values(n));return Object.keys(n).filter(k=>n[k]===m)}
const F=(c,s,pt)=>{
 const {say,dm,tag}=c, game=s.game, P=[...s.players], n=P.length
 let alive=[...P], role={}, st={}, col=null, timer=null
 const nums=l=>l.map((u,i)=>`${i+1}. ${tag(u)}`).join('\n'), lst=(l,u)=>l.filter(x=>x!==u)
 const wait=(sec,f)=>{clearTimeout(timer);st.after=f;timer=setTimeout(()=>{st.after=null;f().catch(console.error)},T(sec))}
 const end=async()=>{const o=col;if(!o)return;col=null;clearTimeout(o.t);await o.done(o.v)}
 const ask=(who,msg,sec,parse,done)=>{if(!who.length)return done({})
  const o={who:new Set(who),v:{},parse,done};col=o;who.forEach(u=>dm(u,msg(u)));o.t=setTimeout(()=>end().catch(console.error),T(sec));st.after=null}
 const choisir=(who,l,titre,sec,done)=>ask(who,u=>`${titre}\nRéponds avec .vote numéro\n${nums(lst(l,u))}`,sec,(u,a)=>lst(l,u)[parseInt(a)-1],done)
 const stop=()=>{clearTimeout(timer);if(col)clearTimeout(col.t);col=null;st.tour=null}
 const fini=async(camp,winners)=>{stop();winners.forEach(pt);await say(`🏆 Victoire : ${camp}\n\n`+P.map(u=>`${tag(u)} : ${LAB[role[u]]||role[u]}`).join('\n'),P);s.end();return true}
 const parler=(l,consigne,valide,done,i=0)=>{if(i>=l.length){st.tour=null;return Promise.resolve(done()).catch(console.error)}
  const u=l[i],suite=()=>parler(l,consigne,valide,done,i+1);st.tour={u,valide,suite:()=>{clearTimeout(timer);suite()}}
  say(`🎤 ${tag(u)} : ${consigne} (20 s)`,[u]);wait(20,async()=>{await say(`⏭️ ${tag(u)} passe son tour`,[u]);suite()})}
 const jouer=async(ep,qui,sab,done)=>{
  await say(`${ep.t}\n🎯 Objectif : ${ep.memo?'retenir 5 mots':ep.q}\n📩 ${qui.map(tag).join(' ')} : réponds en PRIVÉ au bot (45 s).`+(sab.size?'\n🕶️ Quelqu’un peut saboter en secret…':''),qui)
  if(ep.memo){await say('👀 Retenez : '+ep.memo.join(' · '));await new Promise(r=>setTimeout(r,T(8)));await say('🙈 Mots cachés ! '+ep.q)}
  ask(qui,u=>`${ep.t}\n${ep.q}\nÉcris ta réponse ici.`+(sab.has(u)?'\n🕶️ Ou écris .saboter pour faire échouer l’épreuve.':''),45,(u,a,cmd)=>cmd==='saboter'?(sab.has(u)?{s:1}:undefined):a?{a}:undefined,
   async v=>done({sabo:Object.values(v).filter(x=>x.s).length,bons:qui.filter(u=>v[u]?.a&&ep.ok(v[u].a))}))}
 const roleDM=async(txt)=>{for(const u of P)await dm(u,'🤫 '+txt(u))}
 const J={}
 // ---------- LOUP-GAROU
 J.loupgarou=()=>{const L={loup:'🐺 Loup-garou',voyante:'🔮 Voyante',villageois:'🌾 Villageois'},W=u=>role[u]==='loup'
  const k=n<=6?1:n<=9?2:n<=12?3:4;mix(P).forEach((u,i)=>role[u]=i<k?'loup':i===k?'voyante':'villageois')
  const camp=()=>{const w=alive.filter(W).length;if(!w)return fini('les villageois 🌾',P.filter(u=>!W(u)));if(w>=alive.length-w)return fini('les loups-garous 🐺',P.filter(W))}
  const elim=async x=>{if(x){alive=alive.filter(y=>y!==x);await say(`⚰️ ${tag(x)} est éliminé. Rôle : ${L[role[x]]}`,[x])}else await say('🤝 Personne n’est éliminé');if(await camp())return;nuit()}
  const vote=async()=>{await say('🗳️ Votez en privé au bot (45 s)');choisir(alive,alive,'🗳️ Qui éliminer ?',45,async v=>{const t=top(v)
   if(t.length>1){await say('⚖️ Égalité, nouveau vote entre : '+t.map(tag).join(' '),t);return choisir(alive,t,'⚖️ Départage',30,async w=>{const t2=top(w);await elim(t2.length===1?t2[0]:null)})}
   await elim(t[0]||null)})}
  const jour=async x=>{await say('☀️ Le soleil se lève.');if(x){alive=alive.filter(y=>y!==x);await say(`💀 ${tag(x)} a été éliminé cette nuit. Rôle : ${L[role[x]]}`+await narr('un villageois est retrouvé mort au lever du soleil'),[x])}else await say('😌 Personne n’est mort cette nuit.')
   if(await camp())return;await say(`💬 Discutez 2 minutes. Vivants :\n${nums(alive)}\n(Admin : .next pour passer au vote)`,alive);wait(120,vote)}
  const nuit=async()=>{await say('🌙 La nuit tombe. Tout le monde se repose.');const loups=alive.filter(W),cibles=alive.filter(u=>!W(u))
   choisir(loups,cibles,'🌙 Choisis la victime de la nuit',30,async v=>{const t=top(v),vic=t.length===1?t[0]:null
    const voy=alive.filter(u=>role[u]==='voyante');ask(voy,u=>`🔮 Sonde un joueur : .sonder numéro\n${nums(lst(alive,u))}`,30,(u,a)=>lst(alive,u)[parseInt(a)-1],async w=>{
     for(const [u,x] of Object.entries(w))await dm(u,`🔮 ${tag(x)} est : ${W(x)?'Loup-garou':'Non-loup-garou'}`,[x]);await jour(vic)})})}
  return async()=>{await roleDM(u=>`Ton rôle : ${L[role[u]]}`+(W(u)&&k>1?'\nTes complices : '+P.filter(x=>W(x)&&x!==u).map(tag).join(' '):''));nuit()}}
 // ---------- MAFIA
 J.mafia=()=>{const L={maf:'🔫 Mafieux',det:'🕵️ Détective',cit:'🏙️ Citoyen'},M=u=>role[u]==='maf',k=n<=6?1:n<=9?2:3,ORD=['code','melange','culture','puzzle','memoire'];let c=0,m=0
  mix(P).forEach((u,i)=>role[u]=i<k?'maf':i===k?'det':'cit')
  const mission=async()=>{await say(`📋 Mission ${c+m+1} · citoyens ${c}/3 · mafieux ${m}/3`)
   choisir(alive,alive,'👑 Vote pour le chef de mission',30,async v=>{const t=top(v),chef=R(t.length?t:alive),q=n<=6?2:n<=9?3:4
    await say(`👑 Chef de mission : ${tag(chef)}. Il choisit ${q} participants.`,[chef])
    ask([chef],()=>`Choisis ${q} participants (toi inclus si tu veux) : .equipe 1 3\n${nums(alive)}`,45,(u,a)=>{const ix=[...new Set(a.split(/[\s,]+/).map(x=>parseInt(x)-1))].filter(i=>alive[i]);return ix.length===q?ix.map(i=>alive[i]):undefined},async w=>{
     const eq=w[chef]||mix(alive).slice(0,q);await say(`👥 Équipe : ${eq.map(tag).join(' ')}`,eq)
     jouer(EP[ORD[(c+m)%5]](),eq,new Set(eq.filter(M)),async r=>{const win=!r.sabo&&r.bons.length===eq.length
      await say((win?'✅ Mission réussie !':'❌ Mission échouée !')+await narr(win?'la mission secrète a réussi':'la mission secrète a mystérieusement échoué'));win?c++:m++
      if(c>=3)return fini('les citoyens 🏙️',P.filter(u=>!M(u)));if(m>=3)return fini('les mafieux 🔫',P.filter(M));mission()})})})}
  st.enq=(u,a)=>{if(role[u]!=='det'||st.used)return dm(u,st.used?'Tu as déjà enquêté.':'Réservé au détective.');const x=lst(P,u)[parseInt(a)-1];if(!x)return dm(u,'❌ Numéro invalide');st.used=1;return dm(u,`🕵️ ${tag(x)} est : ${M(x)?'mafieux':'citoyen'}`,[x])}
  return async()=>{await roleDM(u=>`Ton rôle : ${L[role[u]]}`+(role[u]==='det'?'\nUne enquête : .enquete numéro, quand tu veux.\n'+nums(lst(P,u)):'')+(M(u)&&k>1?'\nComplices : '+P.filter(x=>M(x)&&x!==u).map(tag).join(' '):''));mission()}}
 // ---------- TRAÎTRE
 J.traitre=()=>{const tr=R(P),ORD=['melange','culture','code','memoire','code'];let ok=0,ko=0,i=0;P.forEach(u=>role[u]=u===tr?'🗡️ Traître':'🛡️ Fidèle')
  const fin=()=>ok>=4?fini('les fidèles 🛡️',P.filter(u=>u!==tr)):ko>=3?fini('le traître 🗡️',[tr]):null
  const epr=async()=>{jouer(EP[ORD[i]](),P,new Set([tr]),async r=>{const f=P.filter(u=>u!==tr),win=!r.sabo&&r.bons.filter(u=>u!==tr).length>=Math.ceil(f.length/2)
   await say(`${win?'✅ Épreuve réussie':'❌ Épreuve échouée'} (${i+1}/5)`+await narr(win?'l’épreuve a été réussie':'quelque chose a fait échouer l’épreuve'));win?ok++:ko++;i++
   if(await fin())return
   if(i===3){await say('💬 Discussion de 90 secondes : qui est le traître ?');return wait(90,async()=>choisir(P,P,'🗳️ Qui est le traître ?',30,async v=>{const t=top(v)
    if(t.length===1&&t[0]===tr)return fini('les fidèles 🛡️',P.filter(u=>u!==tr));await say('🙅 Ce n’est pas le traître désigné… la partie continue !');epr()}))}
   epr()})}
  return async()=>{await roleDM(u=>u===tr?'Tu es le TRAÎTRE 🗡️. À chaque épreuve tu peux écrire .saboter en privé.':'Tu es FIDÈLE 🛡️. Réussis les épreuves et démasque le traître.');await say('🎬 5 épreuves vous attendent. Un vote aura lieu après la 3e.');epr()}}
 // ---------- IMPOSTEUR
 J.imposteur=()=>{let [mot,cat]=R(MOTS);const spy=R(P);P.forEach(u=>role[u]=u===spy?'🕵️ Imposteur':'😇 Innocent')
  const vote=()=>choisir(alive,alive,'🗳️ Qui est l’imposteur ?',45,async v=>{const t=top(v),x=t.length===1?t[0]:null
   if(x!==spy){await say(x?`❌ ${tag(x)} n’était pas l’imposteur`:'🤝 Égalité, personne n’est éliminé');return fini('l’imposteur 🕵️',[spy])}
   await say(`🎯 ${tag(spy)} était l’imposteur ! Dernière chance : 30 s pour deviner le mot.`,[spy])
   ask([spy],()=>'🕵️ Écris le mot secret (une seule réponse).',30,(u,a)=>a||undefined,async w=>w[spy]&&norm(w[spy])===norm(mot)?fini('l’imposteur 🕵️',[spy]):fini('les innocents 😇',P.filter(u=>u!==spy)))})
  const tour=r=>parler(alive,'donne UN mot indice',(u,t)=>/\s/.test(t.trim())?'⚠️ Un seul mot !':norm(t)===norm(mot)?'⚠️ Interdit de dire le mot secret !':null,()=>r<2?(say('🔁 Deuxième tour : un nouvel indice !'),tour(r+1)):vote())
  return async()=>{[mot,cat]=(await un('Donne un mot concret très connu et sa catégorie, format exact : mot|catégorie.',2))||[mot,cat];noter([mot]);await roleDM(u=>u===spy?`Tu es l’IMPOSTEUR 🕵️. Catégorie du mot : ${cat}. Fais semblant de le connaître !`:`Mot secret : ${mot}`);await say('🎬 Premier tour : un seul mot chacun, sans dire le mot secret.');tour(1)}}
 // ---------- UNDERCOVER
 J.undercover=()=>{let w=R(PAIRES);const nu=n<=9?1:2,mw=n>=7,L={civil:'🙂 Civil',uc:'🕶️ Undercover',mw:'⬜ Mr White'}
  mix(P).forEach((u,i)=>role[u]=i<nu?'uc':(mw&&i===nu)?'mw':'civil')
  const mot=u=>role[u]==='civil'?w[0]:role[u]==='uc'?w[1]:null
  const camp=async()=>{const inf=alive.filter(u=>role[u]!=='civil').length,civ=alive.length-inf
   if(!inf)return fini('les civils 🙂',P.filter(u=>role[u]==='civil'));if(inf>=civ)return fini('les infiltrés 🕶️',P.filter(u=>role[u]!=='civil'))}
  const tour=()=>parler(alive,'décris ton mot en 5 à 15 mots',(u,t)=>{const k=t.trim().split(/\s+/).length;return k<5||k>15?'⚠️ Entre 5 et 15 mots !':mot(u)&&norm(t).includes(norm(mot(u)))?'⚠️ N’écris pas ton mot !':null},()=>choisir(alive,alive,'🗳️ Qui est l’infiltré ?',45,async v=>{
   const t=top(v),x=t.length===1?t[0]:null;if(!x){await say('🤝 Égalité, personne n’est éliminé');return tour()}
   alive=alive.filter(y=>y!==x);await say(`⚰️ ${tag(x)} est éliminé. Rôle : ${L[role[x]]}`,[x])
   if(role[x]==='mw'){await say('⬜ Mr White a 30 s pour deviner le mot des civils.');return ask([x],()=>'⬜ Écris le mot des civils.',30,(u,a)=>a||undefined,async g=>g[x]&&norm(g[x])===norm(w[0])?fini('Mr White ⬜',[x]):(await camp()||tour()))}
   if(await camp())return;tour()}))
  return async()=>{w=(await un('Donne deux mots proches mais différents, format exact : mot1|mot2.',2))||w;noter(w);await roleDM(u=>mot(u)?`Ton mot : ${mot(u)}`:'Tu es MR WHITE ⬜ : tu n’as aucun mot, devine celui des civils.');await say(`🎬 ${nu} undercover${mw?' et Mr White':''} se cachent parmi vous.`);tour()}}
 // ---------- ESPION
 J.espion=()=>{let lieu=R(LIEUX);const spy=R(P);let essais=2;P.forEach(u=>role[u]=u===spy?'🕵️ Espion':'🧑‍✈️ Agent')
  const vote=()=>{st.disc=false;choisir(P,P,'🗳️ Qui est l’espion ?',45,async v=>{const t=top(v);if(t.length===1&&t[0]===spy)return fini('les agents 🧑‍✈️',P.filter(u=>u!==spy));await say(t.length===1?`❌ ${tag(t[0])} n’était pas l’espion`:'🤝 Égalité',t);fini('l’espion 🕵️',[spy])})}
  st.dev=async(u,a)=>{if(u!==spy||!st.disc)return false;if(norm(a)===norm(lieu))return fini('l’espion 🕵️ (lieu deviné)',[spy]);essais--;await dm(u,essais>0?`❌ Raté. Il te reste ${essais} essai.`:'❌ Raté. Plus d’essai.');return true}
  const manche=r=>{say(`❓ Tour ${r}/2 : posez-vous des questions dans le groupe (90 s). Admin : .next pour passer.`);wait(90,async()=>r<2?manche(2):vote())}
  return async()=>{lieu=(await un('Donne un lieu public connu (1 à 2 mots), format exact : lieu.',1))?.[0]||lieu;noter([lieu]);await roleDM(u=>u===spy?'Tu es l’ESPION 🕵️. Découvre le lieu ! Tu peux tenter .deviner lieu (2 essais).':`Le lieu secret : ${lieu}`);st.disc=true;await say('🎬 Un espion ignore le lieu. Interrogez-vous sans citer le lieu !');manche(1)}}
 // ---------- ENTRÉES
 const msg=async(u,text,cmd,args,prive)=>{
  if(!prive){if(['vote','sonder','saboter','equipe','enquete','enqueter','deviner'].includes(cmd)){await say('🔒 Envoie ça en PRIVÉ au bot, pas dans le groupe.');return true}
   if(st.tour&&st.tour.u===u&&!cmd){const e=st.tour.valide(u,text);if(e){await say(e);return true}st.tour.suite();return true}
   return false}
  const arg=text.replace(/^\.\w+\s*/,'').trim()
  if(game==='mafia'&&(cmd==='enquete'||cmd==='enqueter')){await st.enq(u,arg);return true}
  if(game==='espion'&&cmd==='deviner')return st.dev(u,arg)
  if(col?.who.has(u)){const v=col.parse(u,arg,cmd);if(v===undefined){await dm(u,'❌ Choix invalide, réessaie');return true}
   const nv=!(u in col.v);col.v[u]=v;await dm(u,'🔒 Choix enregistré');if(nv)await say(`🔒 Choix enregistré (${Object.keys(col.v).length}/${col.who.size})`)
   if(Object.keys(col.v).length===col.who.size)await end();return true}
  return false}
 const skip=async()=>{if(st.tour)return st.tour.suite();if(col)return end();if(st.after){const f=st.after;st.after=null;clearTimeout(timer);await f()}}
 const run=J[game]()
 return{start:run,msg,skip,stop}}
F.MIN=MIN
module.exports=F
