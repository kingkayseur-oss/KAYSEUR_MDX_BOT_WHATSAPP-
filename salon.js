const G=require('./games'), R=require('./roles'), ia=require('./ia')
const fs=require('fs'), DIX14=14*864e5
const charge=d=>{try{return JSON.parse(fs.readFileSync(d+'/questions.json'))}catch{return{vues:{},banque:{}}}}
const range=(d,h)=>fs.writeFileSync(d+'/questions.json',JSON.stringify(h))
const SUJETS=['histoire','records','personnages célèbres','dates','lieux','vocabulaire','objets','œuvres','inventions','anecdotes','chiffres','origines']
const genere=async(theme,n,dir)=>{
 const h=charge(dir),now=Date.now();for(const k in h.vues)if(now-h.vues[k]>DIX14)delete h.vues[k]
 const neuf=l=>l.filter(x=>!h.vues[norm(x.split('=')[0])]);let gen=[],err=''
 try{const t=await ia(`Crée ${n+6} questions de quiz en français sur le thème « ${theme} », variées, vérifiables et jamais banales. Varie les sous-thèmes (par exemple : ${mix(SUJETS).slice(0,3).join(', ')}). Graine aléatoire : ${Math.random().toString(36).slice(2,8)}. Réponds UNIQUEMENT avec les lignes, sans numérotation, au format exact : question=bonne réponse#fausse1#fausse2#fausse3 . Réponses courtes (1 à 4 mots). Aucun point-virgule ni signe = dans les textes.`,{max:4000})
  gen=neuf(t.split('\n').map(x=>x.replace(/^\s*(\d+[.)]|[-*])\s*/,'').trim()).filter(x=>/^[^=#]{8,}=[^=#]{1,40}(#[^=#]{1,40}){3}$/.test(x)))
  if(!gen.length)err='réponse de l’IA illisible'}catch(e){err=e.message;console.error('ia',err)}
 const b=h.banque[theme]||=[];for(const g of gen)if(!b.includes(g))b.push(g);if(b.length>300)b.splice(0,b.length-300)
 const liste=[...gen,...mix(neuf(b.filter(x=>!gen.includes(x))))].slice(0,n);range(dir,h)
 return{liste,ia:Math.min(gen.length,n),err}}
const SOCP={verite:'une question « vérité » amusante et pas gênante',defi:'un défi rigolo faisable sur WhatsApp',prefere:'une question « tu préfères… ? » drôle',jamais:'une phrase « Je n’ai jamais… » drôle',probable:'une question « qui est le plus susceptible de… ? » drôle'}
const mix=a=>[...a].sort(()=>Math.random()-.5)
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const QH={ // jeux cachés : visibles seulement avec .jeu
maths:'7x8 ?=56;Racine carrée de 81 ?=9;15+27 ?=42;100 divisé par 4 ?=25;Côtés d’un hexagone ?=6;12x12 ?=144',
animaux:'Plus grand animal terrestre ?=éléphant;Animal qui produit du miel ?=abeille;Roi de la jungle ?=lion;Animal terrestre le plus rapide ?=guépard;Animal qui change de couleur ?=caméléon;Mammifère qui vole ?=chauve-souris',
capitales:'Capitale de l’Italie ?=Rome;Capitale de l’Espagne ?=Madrid;Capitale du Sénégal ?=Dakar;Capitale du Maroc ?=Rabat;Capitale du Brésil ?=Brasilia;Capitale de l’Allemagne ?=Berlin',
proverbes:'L’habit ne fait pas le…=moine;Rien ne sert de courir, il faut partir à…=point;Chat échaudé craint l’eau…=froide;Pierre qui roule n’amasse pas…=mousse;Tel père, tel…=fils;Les bons comptes font les bons…=amis',
nourriture:'Fruit jaune et courbé ?=banane;Plat italien rond garni ?=pizza;Ingrédient principal du pain ?=farine;Fruit de la vigne ?=raisin;Boisson faite de grains torréfiés ?=café;Dessert glacé en cornet ?=glace',
vraifaux:'Le Soleil est une étoile.=Vrai;Les chauves-souris sont aveugles.=Faux;La Grande Muraille se voit à l’œil nu depuis la Lune.=Faux;L’eau bout à 100 °C au niveau de la mer.=Vrai;Les araignées sont des insectes.=Faux;La Terre tourne autour du Soleil.=Vrai',
onepiece:'Frère de Luffy mort à Marineford ?=Ace;Épéiste de l’équipage ?=Zoro;Navigatrice de l’équipage ?=Nami;Cuisinier de l’équipage ?=Sanji;Renne médecin ?=Chopper;Fruit de Luffy ?=Gomu Gomu|Gum-Gum',
naruto:'Démon scellé en Naruto ?=Kyubi|Kurama;Rival de Naruto ?=Sasuke;Village de Naruto ?=Konoha;Maître de l’équipe 7 ?=Kakashi;Technique emblématique de Naruto ?=Rasengan;Fille aux cheveux roses de l’équipe 7 ?=Sakura',
pokemon:'Pokémon électrique jaune ?=Pikachu;Starter feu de Kanto ?=Salamèche;Starter plante de Kanto ?=Bulbizarre;Starter eau de Kanto ?=Carapuce;Évolution de Pikachu ?=Raichu;Héros de l’animé ?=Sacha',
harrypotter:'Maison de Harry ?=Gryffondor;Meilleur ami roux de Harry ?=Ron;Grand ennemi de Harry ?=Voldemort;Directeur de Poudlard ?=Dumbledore;Sport en balai ?=Quidditch;Hibou de Harry ?=Hedwige',
marvel:'Alter ego d’Iron Man ?=Tony Stark;Dieu du tonnerre ?=Thor;Géant vert ?=Hulk;Pays de Black Panther ?=Wakanda;Méchant aux pierres d’infinité ?=Thanos;Super-héros au bouclier ?=Captain America',
dragonball:'Héros de la série ?=Sangoku|Goku;Prince des Saiyans ?=Vegeta;Nombre de boules de cristal ?=7|sept;Fils de Goku ?=Gohan;Tyran galactique ?=Freezer;Transformation dorée ?=Super Saiyan',
mythologie:'Dieu grec de la mer ?=Poséidon;Roi des dieux grecs ?=Zeus;Déesse grecque de la sagesse ?=Athéna;Monstre à tête de taureau ?=Minotaure;Dieu égyptien à tête de chacal ?=Anubis;Dieu romain de la guerre ?=Mars',
technologie:'WWW signifie World Wide… ?=Web;Fondateur de Microsoft ?=Bill Gates;Système mobile de Google ?=Android;Unité de 8 bits ?=octet;Cerveau de l’ordinateur ?=processeur;Écran tactile de poche ?=smartphone',
corps:'Organe de la respiration ?=poumon;Plus grand os de la cuisse ?=fémur;Dents d’un adulte ?=32;Organe qui filtre le sang ?=rein;Muscle qui bat ?=coeur;Organe de la vue ?=oeil',
art:'Auteur de la Joconde ?=Léonard de Vinci|De Vinci;Peintre de La Nuit étoilée ?=Van Gogh;Sculpteur du Penseur ?=Rodin;Musée de la Joconde ?=Louvre;Peintre de Guernica ?=Picasso;Pliage de papier japonais ?=origami',
orthographe:'Pluriel de cheval ?=chevaux;Féminin d’acteur ?=actrice;Contraire de grand ?=petit;Participe passé de prendre ?=pris;Synonyme de rapide ?=vite;Pluriel de bijou ?=bijoux',
afrique:'Plus long fleuve d’Afrique ?=Nil;Plus grand désert d’Afrique ?=Sahara;Capitale du Nigeria ?=Abuja;Capitale du Ghana ?=Accra;Capitale du Kenya ?=Nairobi;Capitale du Bénin (officielle) ?=Porto-Novo',
espace:'Étoile de notre système ?=Soleil;Planète aux anneaux ?=Saturne;Satellite de la Terre ?=Lune;Plus grande planète ?=Jupiter;Planète la plus proche du Soleil ?=Mercure;Notre galaxie ?=Voie lactée'}
const P=Object.fromEntries(Object.entries({...G.Q,...QH}).map(([k,v])=>[k,v.split(';')]));P.quiz=Object.values(P).flat()
const ROLES=[...G.NUIT,...G.MOT], MOTS=['pendu','melange','rapidite','nombre','code','chaine'], GC=['vote','voter','tuer','joueurs','regles_jeu']
const RG={quiz:'📜 RÈGLES\n• 1 seule réponse par question : 1, 2, 3 ou 4\n• Réponse en double = exclusion\n• Seuls les inscrits marquent des points\n• Pas d’aide extérieure ni de spam\n• L’admin passe à la suite avec .next',
roles:'📜 RÈGLES\n• Ton rôle est secret : ne le révèle jamais\n• Un seul vote par tour\n• Spam ou triche = exclusion par l’admin\n• Admin : .demarrer, .vote, .stop',
mots:'📜 RÈGLES\n• Seuls les inscrits peuvent répondre\n• Une proposition à la fois, pas de spam\n• Triche = exclusion par l’admin (.exclure @)\n• Admin : .demarrer puis .stop pour terminer'}
const JEUX=`╭─❀ 🎮 TOUS LES JEUX ❀─╮\n🎯 Parties avec inscription (admin : commande, .demarrer, .next, .stop)\n\n🧠 .quizia <thème> [nombre] : l’IA invente les questions\n\n❓ Quiz : ${Object.keys(P).map(x=>'.'+x).join(' ')}\n\n🔤 Mots : .pendu .melange .rapidite .nombre .code .chaine\n\n🎭 Rôles : ${ROLES.map(x=>'.'+x).join(' ')}\n\n⚡ Rapides : .verite .defi .prefere .jamais .probable .pfc .de .pile .morpion\n\n🎧 .blindtest .quizimage .enquete .tournoi\n╰───── ୨୧ ─────╯`
const kind=g=>P[g]||g==='quizia'?'quiz':ROLES.includes(g)?'roles':'mots', nom=g=>g[0].toUpperCase()+g.slice(1)
const bar=p=>'▰'.repeat(p/10)+'▱'.repeat(10-p/10)+' '+p+'%'
const SS={}
const F=async c=>{
 const {chat,user,cmd,args,text,say,edit,tag,admin}=c, t=text.trim(); let s=SS[chat]
 const dire=async(x,m)=>{await say(x,m);return true}, liste=a=>a.map(tag).join(' ')||'—'
 if(cmd==='jeu')return dire(JEUX)
 if(SOCP[cmd]){try{return await dire('🎀 '+(await ia(`Donne ${SOCP[cmd]}, en français, une seule phrase, sans introduction.`,{max:120})).trim().split('\n')[0].slice(0,300))}catch{return false}}
 if(cmd==='reglejeu')return dire(RG[kind(args[0]||s?.game||'quiz')])
 const lobby=()=>`╭─❀ 🎮 ${nom(s.game).toUpperCase()} ❀─╮\n${RG[s.kind]}\n\n✅ Inscrits (${s.players.length}) : ${liste(s.players)}\n❌ Refus : ${s.refus.length}\n\n1️⃣ ✅ Rejoindre la partie\n2️⃣ ❌ Ne pas rejoindre\n(écris 1 ou 2, tu peux changer d’avis)\n\n👑 Admin : .demarrer pour lancer · .stop pour annuler`
 const maj=async()=>{try{await edit(lobby(),s.key,s.players)}catch{s.key=(await say(lobby(),s.players)).key}}
 const pt=u=>{if(s?.players.includes(u))s.scores[u]=(s.scores[u]||0)+1;c.point(u)}
 const classement=async titre=>{if(SS[chat]!==s)return true
  clearInterval(s.t);clearTimeout(s.t);s.R?.stop();G.reset(chat);delete SS[chat]
  const l=s.players.map(u=>[u,s.scores[u]||0]).sort((a,b)=>b[1]-a[1]), m=['🥇','🥈','🥉']
  if(!l.length)return dire('🏁 Partie terminée, aucun participant')
  return dire(`🏁 ${titre}\n\n`+l.map(([u,p],i)=>`${m[i]||'🎀'} ${tag(u)} : ${p} pt${p>1?'s':''}`).join('\n')+(l[0][1]?`\n\n👑 Gagnant : ${tag(l[0][0])} 🎉`:'\n\nAucun point marqué')+(s.exclus.length?`\n🚫 Exclus : ${liste(s.exclus)}`:''),[...l.map(x=>x[0]),...s.exclus])}
 const fini=async()=>{clearInterval(s.t);const q=s.cur,bons=[],rates=[],non=[]
  for(const u of s.players){const r=q.rep[u];if(r===undefined)non.push(u);else if(r===q.idx){bons.push(u);pt(u)}else rates.push(u)}
  s.phase='attente';const last=s.i>=s.liste.length
  await say(`⏱️ Temps écoulé !\nBonne réponse : ${q.idx}. ${q.bonne}\n\n✅ Réussi : ${liste(bons)}\n❌ Raté : ${liste(rates)}\n😴 Sans réponse : ${liste(non)}\n\n`+(last?'🏁 Dernière question !':'👑 Admin : .next pour la suite'),s.players)
  if(last)return classement('FIN DU QUIZ')}
 const ronde=async()=>{
  const [q,r0]=s.liste[s.i++].split('='), [r,...fausses]=r0.split('#'), bonne=r.split('|')[0], rep=l=>l.map(x=>x.split('=')[1].split('|')[0])
  try{const h=charge(s.dir);h.vues[norm(q)]=Date.now();range(s.dir,h)}catch{}
  const vu=new Set([norm(bonne)]), autres=fausses.length>=3?fausses.slice(0,3):[...mix(rep(P[s.game]||P.quiz)),...mix(rep(P.quiz))].filter(x=>!/^(vrai|faux)$/i.test(x)&&!vu.has(norm(x))&&vu.add(norm(x))).slice(0,3)
  const o=/^(vrai|faux)$/i.test(bonne)?['Vrai','Faux']:mix([bonne,...autres]); s.cur={bonne,idx:o.indexOf(bonne)+1,rep:{}};s.phase='manche'
  const txt=p=>`❓ Question ${s.i}/${s.liste.length}\n\n${q}\n\n${o.map((x,k)=>`${k+1}️⃣ ${x}`).join('\n')}\n\n⏱️ ${bar(p)}`
  const m=await say(txt(0));let p=0
  s.t=setInterval(async()=>{p+=10;if(p>=100)return fini().catch(console.error);edit(txt(p),m.key).catch(()=>{})},3000)}
 if(P[cmd]||cmd==='quizia'||ROLES.includes(cmd)||MOTS.includes(cmd)){
  if(s)return dire('Une partie est déjà ouverte (.stop pour l’annuler)')
  if(!admin)return dire('⛔ Seuls les admins ouvrent une partie')
  s={dir:c.dir,game:cmd,kind:kind(cmd),args,host:user,players:[],refus:[],exclus:[],phase:'lobby',scores:{}};SS[chat]=s
  s.key=(await say(lobby())).key
  s.vote=async(oui,non)=>{if(s.phase!=='lobby')return
   for(const u of oui){s.refus=s.refus.filter(x=>x!==u);if(!s.players.includes(u)&&!s.exclus.includes(u))s.players.push(u)}
   for(const u of non){s.players=s.players.filter(x=>x!==u);if(!s.refus.includes(u))s.refus.push(u)}
   await maj()}
  await c.poll?.(`🎮 ${nom(cmd)} : tu participes ?`,[F.OUI,F.NON]);return true}
 if(!s)return false
 if(cmd==='stop'||cmd==='fin'){if(!admin&&user!==s.host)return dire('⛔ Admins uniquement')
  if(s.phase==='lobby'){clearTimeout(s.t);delete SS[chat];return dire('🛑 Partie annulée')}
  return classement('FIN DE LA PARTIE')}
 if(cmd==='exclure'){const u=c.mention;if(!admin)return dire('⛔ Admins uniquement')
  if(!u||!s.players.includes(u))return dire('Mentionne un joueur inscrit');s.players=s.players.filter(x=>x!==u);s.exclus.push(u);return dire(`🚫 ${tag(u)} exclu de la partie`,[u])}
 if(s.phase==='lobby'){
  const oui=cmd==='rejoindre'||(!cmd&&t==='1'), non=cmd==='refuser'||cmd==='quitter'||(!cmd&&t==='2')
  if(oui||non){s.players=s.players.filter(u=>u!==user);s.refus=s.refus.filter(u=>u!==user);(oui?s.players:s.refus).push(user);await maj();return true}
  if(cmd!=='demarrer')return false
  if(!admin)return dire('⛔ Admins uniquement')
  const mini=s.kind==='roles'?R.MIN[s.game]:1;if(s.players.length<mini)return dire(`Il faut au moins ${mini} inscrit(s)`)
  if(s.kind==='quiz'){const n=Math.min(+s.args.find(a=>/^\d+$/.test(a))||10,30), mots=s.args.filter(a=>!/^\d+$/.test(a)).join(' ').slice(0,60)
   const theme=s.game==='quizia'?(mots||'culture générale'):s.game==='quiz'?'culture générale variée':s.game
   await say('🧠 Je prépare les questions…');const r=s.game==='vraifaux'?{liste:[],ia:0,err:''}:await genere(theme,n,s.dir)
   s.liste=[...r.liste,...mix(P[s.game]||P.quiz)].slice(0,n);s.i=0
   await say(`🚀 C’est parti ! ${s.liste.length} questions (${r.ia} créées par l’IA) · 30 s chacune`,s.players)
   if(r.err)await say(`⚠️ IA indisponible : ${ia.cle()?r.err:'aucune clé IA configurée (ajoute ANTHROPIC_API_KEY ou AI_API_KEY dans Render)'}. Questions de secours utilisées.`)
   return ronde()}
  if(s.kind==='roles'){try{await say('🎬 '+(await ia(`Écris une intro dramatique de 3 phrases en français pour une partie de ${s.game} entre amis. Ne révèle aucun rôle ni indice.`,{max:300})).trim().slice(0,600),s.players)}catch{}}
  s.phase='jeu'
  if(s.kind==='roles'){s.end=()=>classement('FIN DE LA PARTIE');s.R=R(c,s,pt);await s.R.start();return true}
  await G.play({...c,point:pt,fin:()=>setTimeout(()=>classement('FIN DE LA PARTIE'),500),cmd:s.kind==='roles'?'demarrer':s.game,args:s.args})
  return G.actif(chat)?true:classement('FIN DE LA PARTIE')}
 if(s.kind==='quiz'){
  if(cmd==='next'||cmd==='suivant'){if(!admin)return dire('⛔ Admins uniquement');return s.phase==='attente'?ronde():dire('Attends la fin de la question')}
  if(s.phase==='manche'&&!cmd&&/^[1-4]$/.test(t)&&s.players.includes(user)){
   if(s.cur.rep[user]!==undefined){s.players=s.players.filter(x=>x!==user);s.exclus.push(user);return dire(`🚫 ${tag(user)} exclu : double réponse`,[user])}
   s.cur.rep[user]=+t;return s.players.every(u=>s.cur.rep[u]!==undefined)?fini():true}
  return false}
 if(s.R){if(cmd==='next'){if(!admin)return dire('⛔ Admins uniquement');await s.R.skip();return true}
  if(!s.players.includes(user))return false
  return s.R.msg(user,text,cmd,args,!!c.prive)}
 if(cmd==='next')return dire('Pas de question suivante dans ce jeu')
 if(cmd?!GC.includes(cmd):!s.players.includes(user))return !cmd
 await G.play({...c,point:pt,fin:()=>setTimeout(()=>classement('FIN DE LA PARTIE'),500)})
 return G.actif(chat)?true:classement('FIN DE LA PARTIE')
}
F.OUI='✅ Rejoindre la partie';F.NON='❌ Ne pas rejoindre'
F.vote=(chat,oui,non)=>SS[chat]?.vote?.(oui,non)
F.cherche=(ids,known)=>{const k=x=>known?.[x]||x;for(const [chat,s] of Object.entries(SS))if(s.R&&s.phase==='jeu'){const me=s.players.find(p=>ids.some(i=>k(i)===k(p)));if(me)return{chat,me}}}
module.exports=F
