const fs=require('fs'),http=require('http'),pino=require('pino')
const B=require('@whiskeysockets/baileys')
const frais=n=>{delete require.cache[require.resolve(n)];return require(n)}
module.exports=function(OWNER,ROOT,etat,fini){
const G=frais('./games'), extras=frais('./extras'), plus=frais('./plus'), salon=frais('./salon')
const DIR=ROOT+'/'+OWNER, NOM=process.env.OWNER_NAME||'MR King Kaiser', P='.'
let stop=false,h
fs.mkdirSync(DIR,{recursive:true})
let db={};try{db=JSON.parse(fs.readFileSync(DIR+'/db.json'))}catch(e){if(e.code!=='ENOENT')throw e}
const save=()=>fs.writeFileSync(DIR+'/db.json',JSON.stringify(db))
const DW='*⋆｡°✩ WELCOME TO {groupe} ✩°｡⋆*\n\nBienvenue dans *{groupe}*\n\n_🃏🎭 Avant de commencer, nous aimerions mieux vous connaître. Remplis simplement cette petite fiche de présentation_\n\n━━━━━━━━━━━━━━━━━━\n𓆩♡𓆪 ABOUT YOU — PRÉSENTATION\n\n• 📸 Photo :\n• Nom & Prénom :\n• Âge :\n• Pseudo :\n• Ville :\n\n━━━━━━━━━━━━━━━━━━\n𓆩♡𓆪 ANIME CORNER — POUR LES FANS D’ANIMÉS\n\nTes 3 genres préférés :\nTes 3 personnages préférés :\nTes 3 antagonistes préférés :\n\n━━━━━━━━━━━━━━━━━━\n𓆩♡𓆪 GEEK CORNERS — POUR LES NON FANS D’ANIMÉS\n\nTrois films / séries que tu as déjà regardés :\nCite ce qui te passionne en dehors des animés :\nQu’est-ce que tu nous proposes en dehors de la culture otaku ?\n\n━━━━━━━━━━━━━━━━━━\n𓆩♡𓆪 ONE WORD ABOUT YOU — UN MOT SUR TOI\n\n*…*\n\n_🎉 WELCOME TO FUN HOUSE ! 🎉_\nAvec ou sans passion pour les animés, tu as ta place parmi nous. Ici, on partage, on discute, on fait connaissance et surtout, on s’amuse ! Sens-toi à l’aise et amuse-toi bien parmi nous ! 🃏❤️',DB='*⋆｡°✩ GOODBYE ✩°｡⋆*\n\n{membre} a quitté *{groupe}* 🥀\n_Merci pour le temps passé avec nous. Les portes de la Fun House te restent ouvertes._ 🃏❤️'
const conf=id=>{const c=db[id]||=NEUF();if(c.v!==2){c.welcome=c.goodbye=true;c.v=2}if(c.ia===undefined)c.ia=true;return c}
const NEUF=()=>({welcome:true,goodbye:true,v:2,mention:true,total:false,nom:false,image:false,wtxt:DW,btxt:DB,regles:'Aucune règle définie',antilink:false,antispam:false,antiflood:false,antiinsulte:false,mots:['idiot','connard'],max:3,warns:{},scores:{}})
const tag=j=>'@'+j.split('@')[0].split(':')[0]
const gras=s=>s.split('\n').map(l=>l.trim()?`*${l.replace(/\*/g,'').trim()}*`:l).join('\n')
const polls=new Map(), vus=new Set(), mine=new Set(), flood={}
let sock
const send=async(j,c)=>{const m=await sock.sendMessage(j,c);mine.add(m.key.id);if(mine.size>500)mine.delete(mine.values().next().value);return m}
const say=(j,t,mentions=[])=>send(j,{text:gras(t),mentions})
const sondeur=async(j,name,values)=>{const m=await send(j,{poll:{name,values,selectableCount:1}});polls.set(m.key.id,{chat:j,msg:m.message});if(polls.size>200)polls.delete(polls.keys().next().value)}
const edit=(j,t,key,mentions=[])=>sock.sendMessage(j,{text:gras(t),mentions,edit:key})

const REA=Object.fromEntries('hug:🤗:fait un câlin à,kiss:💋:envoie un bisou à,pat:🥰:tapote la tête de,slap:👋:met une petite claque à,poke:👉:embête,bonk:🔨:donne un bonk à,smile:😊:sourit à,wave:🙋‍♀️:salue,wink:😉:fait un clin d’œil à,dance:💃:danse avec,cry:😭:pleure avec,happy:🥳:partage sa joie avec,blush:😊:rougit devant,highfive:🙌:tape dans la main de,love:💞:envoie de l’amour à,rose:🌹:offre une rose à,couronne:👑:couronne,bouder:😤:boude,rire:🤣:rit avec,coeur:💖:donne son cœur à'.split(',').map(x=>{const [k,...v]=x.split(':');return [k,v]}))
const GIF={hug:'hug',kiss:'kiss',pat:'pat',slap:'slap',poke:'poke',bonk:'punch',smile:'smile',wave:'wave',wink:'wink',dance:'dance',cry:'cry',happy:'happy',blush:'blush',highfive:'highfive',love:'cuddle',bouder:'pout',rire:'laugh'}
const menu=()=>{const bloc=(t,l)=>`╭─❀ 🎀 ${t} 🎀 ❀─╮\n${l.map(x=>'│ ♡ '+P+x).join('\n')}\n╰───── ୨୧ ─────╯`
 return ['🌸 MANUELLE MINI BOT 🌸',
 bloc('GÉNÉRAL',['menu','ping','runtime','calc','top','regles']),
 bloc('PROPRIÉTAIRE',['bot on/off']),
 bloc('GROUPE',['add','kick','promote','demote','admins','tagall','tagadmins','annonce','lien','resetlien','nom','desc','photo','ouvrir','fermer','lockinfo','unlockinfo','infos','demandes','accepter','refuser','sondage','setregles','del']),
 bloc('SÉCURITÉ',['antilink on/off','antispam on/off','antiflood on/off','antiinsulte on/off','addmot','delmot','warn','unwarn','warns','setmax']),
 bloc('ACCUEIL',['welcome on/off','goodbye on/off','setwelcome','setgoodbye','setimage','wmention on/off','wtotal on/off','wnom on/off','wimage on/off','config']),
 bloc('PARTIES',['jeu','quizia','refuser','next','exclure','reglejeu']),
 bloc('QUIZ',Object.keys(G.Q)),
 bloc('JEUX',['pendu','melange','rapidite','nombre','code','chaine','morpion','pfc','de','pile',...Object.keys(G.SOC)]),
 bloc('RÔLES',[...G.NUIT,...G.MOT,'rejoindre','quitter','joueurs','demarrer','vote','voter','stop','regles_jeu']),
 bloc('COMPÉTITION',['equipe rose/violette','equipes','tournoi','inscrire','lancer','stoptournoi']),
 bloc('BLIND TEST & ENQUÊTE',['ajoutson','blindtest','ajoutimage','quizimage','enquete','indice','stopquiz']),
 bloc('PLANNING & RÔLES',['programmer','programmes','deprogrammer','setco','delco','setmod','delmod']),
 bloc('MÉDIAS & IA',['musique','video','sticker','toimg','ia','iamode on/off','tts','imagine']),
 bloc('RÉACTIONS',Object.keys(REA)),
 bloc('SESSION',['deconnexion']),
 `👑 Powered by ${NOM} 👑`].join('\n\n')}

async function onMsg(m){
 const j=m.key.remoteJid, id=m.key.id; if(!m.message||mine.has(id)||j==='status@broadcast')return
 const msg=m.message.ephemeralMessage?.message||m.message
 const text=(msg.conversation||msg.extendedTextMessage?.text||msg.imageMessage?.caption||msg.videoMessage?.caption||'').trim()
 const ctx=msg.extendedTextMessage?.contextInfo
 const isCmd=text.startsWith(P), parts=isCmd?text.slice(1).split(/\s+/):[], cmd=(parts.shift()||'').toLowerCase(), args=parts, rest=args.join(' ')
 const isG=j.endsWith('@g.us')
 const user=B.jidNormalizedUser(m.key.fromMe?sock.user.id:(m.key.participant||j))
 const owner=m.key.fromMe||[user,m.key.participantPn,m.key.senderPn].some(x=>x?.split('@')[0]===OWNER)
 if(cmd==='deconnexion'&&m.key.fromMe){await say(j,'👋 Bot déconnecté');return sock.logout()}
 const io=chat=>({chat,user,cmd,args,text,tag,mention:ctx?.mentionedJid?.[0],say:(t,x)=>say(chat,t,x),dm:(u,t,x)=>say(u,t,x),
  point:u=>{const s=conf(chat).scores;s[u]=(s[u]||0)+1;const d=conf(chat),e=d.teams?.[u];if(e){d.teamScores||={};d.teamScores[e]=(d.teamScores[e]||0)+1}save()}})
 if(!isG&&cmd==='tuer'){const g=G.salon(user);if(g){const r=await salon({...io(g),admin:false,edit:(t,k,x)=>edit(g,t,k,x)});if(!r)await G.play(io(g));return}}
 const c=conf(j)
 if(cmd==='bot'&&(owner||db._co?.includes(user))){c.off=args[0]!=='on';save();return say(j,'Bot '+(c.off?'désactivé ⛔':'activé ✅')+' ici')}
 if(c.off)return
 if(isCmd&&(menu().match(/\.[a-z_]+/g)||[]).includes(P+cmd))await send(j,{react:{text:'🎀',key:m.key}}).catch(e=>console.error(e.message))
 const meta=isG?await sock.groupMetadata(j):{participants:[]}
 const estAdmin=u=>meta.participants.some(p=>p.admin&&[p.id,p.lid,p.jid].includes(u))
 const mod=c.mods?.includes(user)
 const admin=owner||estAdmin(user)||db._co?.includes(user)||(mod&&['warn','unwarn','warns','del','tagadmins'].includes(cmd))
 const botAdmin=[sock.user.id,sock.user.lid].filter(Boolean).some(x=>estAdmin(B.jidNormalizedUser(x)))
 const warn=async(u,why)=>{(c.warns[u]||=[]).push(why);const n=c.warns[u].length;save();await say(j,`⚠️ ${tag(u)} ${n}/${c.max} : ${why}`,[u])
  if(n>=c.max&&!estAdmin(u)&&botAdmin){await sock.groupParticipantsUpdate(j,[u],'remove');delete c.warns[u];save()}}
 if(!admin&&!mod&&botAdmin&&text){
  const now=Date.now(), f=(flood[j+user]||=[]);f.push({now,text});while(f[0]&&now-f[0].now>8000)f.shift()
  const why=c.antilink&&/(https?:\/\/|www\.|chat\.whatsapp\.com|wa\.me)/i.test(text)?'lien interdit':
   c.antiinsulte&&text.toLowerCase().split(/\s+/).some(w=>c.mots.includes(w))?'insulte':
   c.antiflood&&f.length>6?'flood':c.antispam&&text.length>3&&f.filter(x=>x.text===text).length>=3?'spam':null
  if(why){await send(j,{delete:m.key});return warn(user,why)}
 }
 const s=u=>say(j,u)
 if(cmd==='menu'){const cap=gras(menu());return send(j,fs.existsSync('menu.png')?{image:fs.readFileSync('menu.png'),caption:cap}:{text:cap})}
 if(cmd==='ping')return s(`╭─❀ 🎀 PING 🎀 ❀─╮\n│ 💖 Je suis là, ma belle\n│ ⚡ ${Math.max(0,Date.now()-m.messageTimestamp*1000)} ms\n│ 🌸 En ligne depuis ${Math.floor(process.uptime()/60)} min\n│ 👑 Powered by ${NOM}\n╰───── ୨୧ ─────╯`)
 if(cmd==='runtime')return s(`⏱️ ${Math.floor(process.uptime()/60)} min`)
 if(cmd==='calc')return /^[\d\s+\-*/().]{1,60}$/.test(rest)&&!rest.includes('**')?s('🧮 '+Function('"use strict";try{return('+rest+')}catch{return "erreur"}')()):s('Exemple : .calc 5*8')
 if(cmd==='regles')return s('📜 '+c.regles)
 if(cmd==='top'){const t=Object.entries(c.scores).sort((a,b)=>b[1]-a[1]).slice(0,10);return say(j,'🏆 Classement\n'+(t.map(([u,n],i)=>`${i+1}. ${tag(u)} : ${n}`).join('\n')||'Vide'),t.map(x=>x[0]))}
 if(REA[cmd]){const v=ctx?.mentionedJid?.[0]||ctx?.participant;await say(j,`${REA[cmd][0]} ${tag(user)} ${REA[cmd][1]} ${v?tag(v):'tout le monde'} 🎀`,[user,v].filter(Boolean));return extras.gif(send,j,GIF[cmd])}
 const ADMIN='add kick promote demote admins tagall tagadmins annonce lien resetlien nom desc photo ouvrir fermer lockinfo unlockinfo infos demandes accepter refuser sondage setregles del antilink antispam antiflood antiinsulte addmot delmot warn unwarn warns setmax welcome goodbye setwelcome setgoodbye setimage wmention wtotal wnom wimage config'.split(' ')
 if(ADMIN.includes(cmd)){
  if(!isG)return s('🎀 Cette commande marche seulement dans un groupe')
  if(!admin)return s('⛔ Réservé aux admins')
  const brut=text.replace(/^\S+\s*/,'')
  const cible=ctx?.mentionedJid?.[0]||ctx?.participant
  const acts={kick:'remove',promote:'promote',demote:'demote'}
  const besoin=[...Object.keys(acts),'add','lien','resetlien','nom','desc','photo','ouvrir','fermer','lockinfo','unlockinfo','demandes','accepter','refuser','del']
  if(besoin.includes(cmd)&&!botAdmin)return s('Je dois être administratrice 🥺')
  const image=async()=>{const q=ctx?.quotedMessage?.imageMessage||msg.imageMessage;if(!q)return null
   return B.downloadMediaMessage({key:m.key,message:{imageMessage:q}},'buffer',{})}
  if(acts[cmd]){if(!cible)return s('Mentionne ou réponds à un membre');if(cmd==='kick'&&estAdmin(cible))return s('Je ne retire pas un admin');await sock.groupParticipantsUpdate(j,[cible],acts[cmd]);return s('✅ Fait')}
  if(cmd==='add'){const n=rest.replace(/\D/g,'');if(!n)return s('.add 2250700000000');const r=await sock.groupParticipantsUpdate(j,[n+'@s.whatsapp.net'],'add');return s(r[0].status==='200'?'✅ Ajouté':'❌ Ajout refusé par WhatsApp, envoie le lien')}
  const all=meta.participants.map(p=>p.id), adm=meta.participants.filter(p=>p.admin).map(p=>p.id)
  if(cmd==='admins'||cmd==='tagadmins')return say(j,'👑 Admins\n'+adm.map(tag).join('\n'),adm)
  if(cmd==='tagall')return say(j,(rest||'📢 Tout le monde')+'\n'+all.map(tag).join('\n'),all)
  if(cmd==='annonce')return say(j,'📢 '+brut,all)
  if(cmd==='lien')return s('https://chat.whatsapp.com/'+await sock.groupInviteCode(j))
  if(cmd==='resetlien'){await sock.groupRevokeInvite(j);return s('✅ Lien réinitialisé')}
  if(cmd==='nom'&&rest){await sock.groupUpdateSubject(j,rest);return s('✅ Nom modifié')}
  if(cmd==='desc'){await sock.groupUpdateDescription(j,rest);return s('✅ Description modifiée')}
  if(cmd==='photo'){const i=await image();if(!i)return s('Réponds à une image');await sock.updateProfilePicture(j,i);return s('✅ Photo modifiée')}
  const reg={ouvrir:'not_announcement',fermer:'announcement',lockinfo:'locked',unlockinfo:'unlocked'}
  if(reg[cmd]){await sock.groupSettingUpdate(j,reg[cmd]);return s('✅ Fait')}
  if(cmd==='infos')return s(`🌸 ${meta.subject}\nMembres : ${all.length}\nAdmins : ${adm.length}`)
  if(['demandes','accepter','refuser'].includes(cmd)){const l=(await sock.groupRequestParticipantsList(j)).map(x=>x.jid)
   if(cmd==='demandes'||!l.length)return say(j,`Demandes : ${l.length}\n${l.map(tag).join('\n')}`,l)
   await sock.groupRequestParticipantsUpdate(j,l,cmd==='accepter'?'approve':'reject');return s('✅ Demandes traitées')}
  if(cmd==='sondage'){const [name,...values]=rest.split('|').map(x=>x.trim());return values.length>1?send(j,{poll:{name,values,selectableCount:1}}):s('.sondage Question | Oui | Non')}
  if(cmd==='del'){if(!ctx?.stanzaId)return s('Réponds au message');return send(j,{delete:{remoteJid:j,id:ctx.stanzaId,participant:ctx.participant}})}
  if(cmd==='warn')return cible&&!estAdmin(cible)?warn(cible,args.filter(a=>!a.startsWith('@')).join(' ')||'non précisée'):s('Mentionne un membre non admin')
  if(cmd==='unwarn'){c.warns[cible]?.pop()}
  else if(cmd==='warns'){const l=Object.entries(c.warns).filter(x=>x[1].length);return say(j,l.map(([u,w])=>`${tag(u)} : ${w.join(', ')}`).join('\n')||'Aucun avertissement',l.map(x=>x[0]))}
  else if(cmd==='setmax')c.max=Math.max(1,parseInt(rest)||3)
  else if(cmd==='addmot'&&rest)c.mots.push(rest.toLowerCase())
  else if(cmd==='delmot')c.mots=c.mots.filter(w=>w!==rest.toLowerCase())
  else if(cmd==='setregles'&&brut)c.regles=brut
  else if(cmd==='setwelcome'&&brut)c.wtxt=brut
  else if(cmd==='setgoodbye'&&brut)c.btxt=brut
  else if(cmd==='setimage'){const i=await image();if(!i)return s('Réponds à une image');fs.writeFileSync(`${DIR}/${j}.jpg`,i);c.image=true}
  else if(cmd==='config')return s(Object.entries(c).filter(([,v])=>typeof v!=='object').map(([k,v])=>`${k} : ${v}`).join('\n'))
  else if(cmd==='setwelcome'||cmd==='setgoodbye')return s('Écris le texte juste après la commande. Variables : {membre} {groupe} {total} {date}')
  else {const k={wmention:'mention',wtotal:'total',wnom:'nom',wimage:'image'}[cmd]||cmd;if(!['on','off'].includes(args[0]))return s(`.${cmd} on/off`);c[k]=args[0]==='on'}
  save();return s('✅ Enregistré pour ce groupe')
 }
 if(await salon({...io(j),admin,edit:(t,k,x)=>edit(j,t,k,x),poll:(n,v)=>sondeur(j,n,v)}))return
 if(await plus.cmds({j,c,db,m,msg,cmd,args,rest,user,text,admin,owner,tag,save,send,dir:DIR,say:(t,x)=>say(j,t,x),point:io(j).point}))return
 if(await extras({j,c,m,msg,cmd,rest,user,text,admin,tag,save,send,say:(t,x)=>say(j,t,x),point:io(j).point}))return
 return G.play(io(j))
}

async function onPart({id,participants,action}){
 const c=conf(id), add=action==='add';if(c.off||!(add?c.welcome:action==='remove'&&c.goodbye))return
 const meta=await sock.groupMetadata(id)
 for(const p of participants){const u=p.id||p
  const T=add?c.wtxt:c.btxt, n=meta.participants.length
  let t=T.replaceAll('{membre}',tag(u)).replaceAll('{groupe}',meta.subject).replaceAll('{total}',n).replaceAll('{date}',new Date().toLocaleDateString('fr-FR'))
  if(c.mention&&!T.includes('{membre}'))t=tag(u)+'\n'+t
  if(c.nom&&!T.includes('{groupe}'))t='🎀 '+meta.subject+'\n'+t
  if(c.total&&!T.includes('{total}'))t+='\n👭 Membres : '+n
  const f=`${DIR}/${id}.jpg`, mentions=[u]
  await send(id,add&&c.image&&fs.existsSync(f)?{image:fs.readFileSync(f),caption:t,mentions}:{text:t,mentions})}
}

async function bienvenueBot(){
 const d=new Date(), o={timeZone:process.env.TZ_NAME||'Africa/Abidjan'}
 const t=gras(['╭─❀ 🎀 BOT CONNECTÉ 🎀 ❀─╮','│ 💖 MANUELLE MINI BOT','│ 👤 Nom : '+(sock.user.name||'—'),'│ 📱 Numéro : '+OWNER,
  '│ 📅 Date : '+d.toLocaleDateString('fr-FR',o),'│ ⏰ Heure : '+d.toLocaleTimeString('fr-FR',o),
  '│ 💾 RAM utilisée par le serveur : '+Math.round(process.memoryUsage().rss/1048576)+' Mo','│ 🖥️ Node : '+process.version,'│ ✨ Préfixe : '+P,
  '│ 🌸 Écris .menu pour commencer','╰───── ୨୧ ─────╯','👑 Powered by MR King Kaiser 👑'].join('\n'))
 const f=['public/connecte.jpg','menu.png'].find(x=>fs.existsSync(x))
 await send(B.jidNormalizedUser(sock.user.id),f?{image:fs.readFileSync(f),caption:t}:{text:t})
}
let relance
const relancer=()=>{clearTimeout(relance);relance=setTimeout(()=>start().catch(e=>{console.error(e.message);relancer()}),5000)}
async function start(){
 if(stop)return
 const {state,saveCreds}=await B.useMultiFileAuthState(DIR+'/auth')
 const {version}=await B.fetchLatestBaileysVersion()
 if(stop)return
 sock=B.default({version,auth:state,logger:pino({level:'silent'}),browser:B.Browsers.ubuntu('Chrome'),getMessage:async k=>polls.get(k.id)?.msg})
 let asked=false
 sock.ev.on('creds.update',saveCreds)
 sock.ev.on('connection.update',async({connection,lastDisconnect,qr})=>{try{
  if(qr){etat.qr=qr;if(etat.mode==='code'&&!asked&&!state.creds.registered){asked=true;etat.code=await sock.requestPairingCode(OWNER)}}
  if(connection==='open'){if(sock.user.id.split(/[:@]/)[0]!==OWNER)return await sock.logout()
   etat.ok=true;etat.qr=etat.code=null
   fs.writeFileSync(DIR+'/ok','1')
   if(!fs.existsSync(DIR+'/salue'))setTimeout(()=>bienvenueBot().then(()=>fs.writeFileSync(DIR+'/salue','1')).catch(e=>console.error('accueil',e.message)),8000)}
  if(connection==='close'&&!stop){if(lastDisconnect?.error?.output?.statusCode===B.DisconnectReason.loggedOut)fini()
   else{console.log(OWNER,'connexion fermée, code',lastDisconnect?.error?.output?.statusCode);relancer()}}
 }catch(e){console.error(e.message)}})
 sock.ev.on('messages.upsert',async({messages,type})=>{for(const m of messages){
  if(vus.has(m.key.id)||(type!=='notify'&&Date.now()/1000-Number(m.messageTimestamp)>60))continue
  vus.add(m.key.id);if(vus.size>1000)vus.delete(vus.values().next().value)
  await onMsg(m).catch(e=>console.error(e.message))}})
 sock.ev.on('messages.update',async ups=>{for(const {key,update} of ups){const p=polls.get(key.id);if(!p||!update.pollUpdates)continue
  try{const ag=B.getAggregateVotesInPollMessage({message:p.msg,pollUpdates:update.pollUpdates},sock.user.id), v=n=>(ag.find(x=>x.name===n)?.voters||[]).map(B.jidNormalizedUser)
   await salon.vote(p.chat,v(salon.OUI),v(salon.NON))}catch(e){console.error('vote',e.message)}}})
 sock.ev.on('group-participants.update',e=>onPart(e).catch(x=>console.error(x.message)))
}
h=plus.horloge(say,db,save)
start().catch(e=>{console.error(e.message);relancer()})
return ()=>{stop=true;clearInterval(h);try{sock?.end()}catch{}}
}
