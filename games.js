const R=a=>a[Math.random()*a.length|0], mix=a=>[...a].sort(()=>Math.random()-.5)
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
// "question=réponse" : ajoute librement tes questions ici
const Q={
culture:'Capitale du Japon ?=Tokyo;Combien de continents (modèle courant en France) ?=5|7;Plus grand océan ?=Pacifique',
anime:'Héros de Naruto ?=Naruto;Capitaine au chapeau de paille ?=Luffy;Dans quel anime trouve-t-on le Death Note ?=Death Note',
musique:'Qui est surnommé le roi de la pop ?=Michael Jackson;Combien de cordes a une guitare classique ?=6|six;Instrument à touches noires et blanches ?=piano',
foot:'Pays vainqueur du Mondial 2018 ?=France;Joueurs d\'une équipe sur le terrain ?=11|onze;Pays du joueur Pelé ?=Brésil',
sport:'Sport de Usain Bolt ?=athlétisme|sprint;Points d\'un panier derrière la ligne au basket ?=3|trois;Sport de Roland-Garros ?=tennis',
cinema:'Réalisateur de Titanic ?=James Cameron|Cameron;Sorcier à la cicatrice ?=Harry Potter;Film avec des dinosaures clonés ?=Jurassic Park',
series:'Série avec le Trône de fer ?=Game of Thrones;Professeur de chimie de Breaking Bad ?=Walter White;Série espagnole de braquage ?=La Casa de Papel',
disney:'Princesse à la pantoufle de verre ?=Cendrillon;Lionceau du Roi Lion ?=Simba;Reine des neiges ?=Elsa',
histoire:'Année de la Révolution française ?=1789;Premier homme sur la Lune ?=Neil Armstrong|Armstrong;Fin de la Seconde Guerre mondiale ?=1945',
geo:'Capitale du Canada ?=Ottawa;Fleuve qui traverse Paris ?=Seine;Capitale de la Côte d\'Ivoire ?=Yamoussoukro',
science:'Formule de l\'eau ?=H2O;Planète rouge ?=Mars;Organe qui pompe le sang ?=coeur',
litterature:'Auteur des Misérables ?=Victor Hugo|Hugo;Auteur du Petit Prince ?=Saint-Exupéry;Auteur de Roméo et Juliette ?=Shakespeare',
jeuxvideo:'Plombier à casquette rouge ?=Mario;Jeu de blocs à construire ?=Minecraft;Héroïne de Tomb Raider ?=Lara Croft',
emoji:'🦁👑=Le Roi Lion;🚢🧊💔=Titanic;🕷️👨=Spider-Man',
citation:'« Être ou ne pas être » : quelle pièce ?=Hamlet;« Vers l\'infini et au-delà » : qui ?=Buzz;« Je suis ton père » : qui parle ?=Dark Vador|Vador',
personnage:'Détective du 221B Baker Street ?=Sherlock Holmes|Sherlock;Pirate au chapeau qui s\'étire ?=Luffy;Éponge qui vit sous la mer ?=Bob',
drapeau:'🇧🇷=Brésil;🇨🇦=Canada;🇸🇳=Sénégal;🇨🇲=Cameroun',
enigme:'Plus je sèche, plus je suis mouillée ?=serviette;J\'ai des dents mais je ne mords pas ?=peigne;Je monte et descends sans bouger ?=escalier',
intrus:'Intrus : pomme, banane, carotte, mangue=carotte;Intrus : chien, chat, aigle, lion=aigle;Intrus : rouge, bleu, rond, vert=rond',
phrase:'Complète : Petit à petit, l\'oiseau fait son…=nid;Complète : Qui vivra…=verra;Complète : Après la pluie, le beau…=temps',
artiste:'Qui chante « Formidable » ?=Stromae;Qui chante « Hello » (2015) ?=Adele;Qui chante « Djadja » ?=Aya Nakamura|Aya'
}
const MOTS=['papillon','chocolat','princesse','ordinateur','bouquet','diamant','licorne','voyage','amitie','soleil']
const SOC={
verite:['Ta plus grande honte ?','Qui admires-tu ici ?','Ton dernier mensonge ?'],
defi:['Envoie un vocal en chantant.','Complimente la personne au-dessus.','Écris un message avec seulement des emojis.'],
prefere:['Tu préfères voler ou être invisible ?','Tu préfères la mer ou la montagne ?','Tu préfères perdre ton téléphone ou ta voix une journée ?'],
jamais:['Je n’ai jamais dormi en cours.','Je n’ai jamais envoyé un message à la mauvaise personne.','Je n’ai jamais ri au mauvais moment.'],
probable:['Qui est le plus susceptible de devenir célèbre ?','Qui est le plus susceptible d’arriver en retard ?','Qui est le plus susceptible d’oublier un anniversaire ?']
}
const NUIT=['loupgarou','mafia','traitre'], MOT=['imposteur','undercover','espion']
const PAIRES=[['chat','tigre'],['café','thé'],['plage','piscine'],['avion','hélicoptère']]
const S={}
const NOMS=[...Object.keys(Q),'pendu','melange','nombre','chaine','code','rapidite','morpion','pfc','de','pile',...Object.keys(SOC),...NUIT,...MOT]

async function play(c){
 const {chat,user,cmd,args,text,say,tag,point,dm}=c, g=S[chat]
 const stop=()=>{clearTimeout(S[chat]?.t);delete S[chat];c.fin?.()}
 const timer=(sec,fn)=>{clearTimeout(S[chat].t);S[chat].t=setTimeout(()=>fn().catch(console.error),sec*1000)}
 const quiz=async()=>{const q=S[chat];if(!q.liste.length){stop();return say('🏁 Quiz terminé ! Tape .top')}
  const [txt,rep]=q.liste.pop().split('=');q.rep=rep.split('|');await say(`❓ ${txt}\n⏱️ 30 secondes`)
  timer(30,async()=>{await say('⌛ Réponse : '+q.rep[0]);await quiz()})}
 if(cmd==='stop'&&g){stop();return say('🛑 Partie annulée')}
 if(cmd==='regles_jeu')return say('Quiz : le premier qui répond gagne 1 point.\nRôles : .rejoindre, .demarrer, puis .vote et .voter numéro.\nLa nuit, le tueur écrit .tuer numéro en privé au bot.')
 if(SOC[cmd])return say('🎀 '+R(SOC[cmd]))
 if(cmd==='de')return say('🎲 '+(1+(Math.random()*6|0)))
 if(cmd==='pile')return say('🪙 '+R(['Pile','Face']))
 if(cmd==='pfc'){const o=['pierre','feuille','ciseaux'],a=o.indexOf(norm(args[0]||'')),b=Math.random()*3|0
  if(a<0)return say('Écris .pfc pierre, feuille ou ciseaux');if((a-b+3)%3===1)point(user)
  return say(`Moi : ${o[b]} → ${['Égalité','Gagné 🎉','Perdu'][(a-b+3)%3]}`)}
 if(NOMS.includes(cmd)){
  if(g)return say('Une partie est en cours (.stop)')
  if(Q[cmd]){const l=mix(Q[cmd].split(';')).slice(0,+args[0]||3);S[chat]={type:'quiz',liste:l,host:user};return quiz()}
  if(cmd==='pendu'){S[chat]={type:cmd,mot:R(MOTS),l:[],vies:7};return say('🪢 '+'_ '.repeat(S[chat].mot.length)+'\nPropose une lettre')}
  if(cmd==='melange'||cmd==='rapidite'){const m=R(MOTS);S[chat]={type:'quiz',liste:[],rep:[m]};timer(30,async()=>{stop();await say('⌛ Mot : '+m)});return say(cmd==='melange'?'🔀 Remets en ordre : '+mix([...m]).join(' '):'⚡ Recopie le premier : '+[...m].reverse().join('')+' (à l’envers !)')}
  if(cmd==='nombre'){S[chat]={type:cmd,n:1+(Math.random()*100|0)};return say('🔢 Devine entre 1 et 100')}
  if(cmd==='code'){S[chat]={type:cmd,n:String(100+(Math.random()*900|0))};return say('🔐 Trouve le code à 3 chiffres')}
  if(cmd==='chaine'){S[chat]={type:cmd,last:'a',vus:[]};return say('🔗 Donne un mot commençant par A')}
  if(cmd==='morpion'){if(!c.mention)return say('.morpion @adversaire');S[chat]={type:cmd,p:[user,c.mention],tour:0,b:[1,2,3,4,5,6,7,8,9],host:user};return say(`❌ ${tag(user)} contre ⭕ ${tag(c.mention)}\n123\n456\n789\nJoue un chiffre`,[user,c.mention])}
  S[chat]={type:'roles',jeu:cmd,p:[user],host:user,phase:'lobby'};return say(`🎭 Partie ${cmd} créée\n.rejoindre puis .demarrer (4 à 12 joueurs)`)
 }
 if(!g)return
 if(g.type==='roles'){
  const liste=()=>g.p.map((p,i)=>`${i+1}. ${tag(p)}`).join('\n')
  if(cmd==='joueurs')return say(liste(),g.p)
  if(cmd==='rejoindre'&&g.phase==='lobby'&&!g.p.includes(user)&&g.p.length<12){g.p.push(user);return say(`✅ ${tag(user)} (${g.p.length})`,[user])}
  if(cmd==='quitter'&&g.phase==='lobby'){g.p=g.p.filter(p=>p!==user);return say('👋 Retiré de la partie')}
  const fin=async()=>{const vivant=g.p.includes(g.k), gagne=!vivant?'les innocents':g.p.length<=2?'le camp caché':null
   if(!gagne)return false
   ;(vivant?[g.k]:g.p).forEach(point);stop();await say(`🏆 Victoire : ${gagne}\nRôle caché : ${tag(g.k)}`,[g.k]);return true}
  const nuit=async()=>{g.phase='nuit';await dm(g.k,'🌙 Choisis avec .tuer numéro\n'+liste(),g.p);await say('🌙 La nuit tombe (60 s)')
   timer(60,async()=>{g.phase='jour';await say('☀️ Personne n’est mort. Discutez puis .vote')})}
  if(cmd==='demarrer'&&g.phase==='lobby'&&user===g.host){
   if(g.p.length<4)return say('Il faut au moins 4 joueurs')
   g.k=R(g.p);const [a,b]=R(PAIRES)
   for(const p of g.p){const cache=p===g.k
    const role=NUIT.includes(g.jeu)?(cache?{loupgarou:'Loup-Garou 🐺',mafia:'Mafia 🔫',traitre:'Traître 🗡️'}[g.jeu]:'Innocent'):cache?(g.jeu==='undercover'?'Mot : '+b:'Tu es l’imposteur/espion'):'Mot : '+a
    await dm(p,'🤫 '+role)}
   if(NUIT.includes(g.jeu))return nuit()
   g.phase='jour';return say('💬 Donnez un indice chacun, puis .vote\n'+liste(),g.p)}
  if(cmd==='vote'&&g.phase==='jour'){g.phase='vote';g.v={};await say('🗳️ .voter numéro (60 s)\n'+liste(),g.p)
   return timer(60,async()=>{const n={};Object.values(g.v).forEach(x=>n[x]=(n[x]||0)+1);const t=Object.entries(n).sort((a,b)=>b[1]-a[1])
    if(!t.length||t[0][1]===t[1]?.[1]){await say('Égalité, personne ne sort')}else{g.p=g.p.filter(p=>p!==t[0][0]);await say(`❌ ${tag(t[0][0])} est éliminé`,[t[0][0]]);if(await fin())return}
    if(NUIT.includes(g.jeu))return nuit();g.phase='jour';await say('💬 Nouvelle manche, puis .vote')})}
  if(cmd==='voter'&&g.phase==='vote'&&g.p.includes(user)){const x=g.p[args[0]-1];if(x){g.v[user]=x;return say('✅ Vote reçu')}}
  if(cmd==='tuer'&&g.phase==='nuit'&&user===g.k){const x=g.p[args[0]-1];if(!x||x===user)return
   clearTimeout(g.t);g.p=g.p.filter(p=>p!==x);await say(`☀️ ${tag(x)} a été éliminé cette nuit`,[x]);if(await fin())return;g.phase='jour';return say('Discutez puis .vote')}
  return
 }
 if(cmd)return
 const t=norm(text);if(!t)return
 const win=async m=>{point(user);await say(`🎉 ${tag(user)} ${m||'gagne !'}`,[user])}
 if(g.type==='quiz'&&g.rep?.some(r=>norm(r)===t)){clearTimeout(g.t);g.rep=null;await win('+1 point');if(g.liste.length)return quiz();return stop()}
 if(g.type==='pendu'&&/^[a-z]$/.test(t)&&!g.l.includes(t)){g.l.push(t);if(!g.mot.includes(t))g.vies--
  const v=[...g.mot].map(x=>g.l.includes(x)?x:'_').join(' ')
  if(!v.includes('_')){await win('trouve '+g.mot);return stop()}
  if(!g.vies){const m=g.mot;stop();return say('💀 Perdu : '+m)}
  return say(`${v}\n❤️ ${g.vies}`)}
 if((g.type==='nombre'||g.type==='code')&&/^\d+$/.test(t)){if(+t===+g.n){await win();return stop()}
  return say(g.type==='nombre'?(+t<g.n?'⬆️ Plus grand':'⬇️ Plus petit'):`✅ ${[...t].filter((x,i)=>x===g.n[i]).length} chiffre(s) bien placé(s)`)}
 if(g.type==='chaine'&&t.length>1&&t[0]===g.last&&!g.vus.includes(t)){g.vus.push(t);g.last=t.at(-1);await win(`→ lettre ${g.last.toUpperCase()}`)}
 if(g.type==='morpion'&&user===g.p[g.tour]&&typeof g.b[t-1]==='number'){g.b[t-1]=g.tour?'⭕':'❌'
  const grille=[0,3,6].map(i=>g.b.slice(i,i+3).join(' ')).join('\n')
  if(['012','345','678','036','147','258','048','246'].some(l=>[...l].every(i=>g.b[i]===g.b[t-1]))){await say(grille);await win();return stop()}
  if(g.b.every(x=>typeof x==='string')){stop();return say(grille+'\nÉgalité')}
  g.tour^=1;return say(grille)}
}
const salon=u=>Object.keys(S).find(k=>S[k].type==='roles'&&S[k].k===u&&S[k].phase==='nuit')
module.exports={actif:c=>!!S[c],reset:c=>{clearTimeout(S[c]?.t);delete S[c]},seed:(c,o)=>{S[c]=o},play,salon,NOMS,Q,SOC,NUIT,MOT}
