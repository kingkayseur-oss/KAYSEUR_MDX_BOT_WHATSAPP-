const fs=require('fs'), B=require('@whiskeysockets/baileys')
const TZ=process.env.TZ_NAME||'Africa/Abidjan', S={}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const ENQ=[
 {h:'Le gâteau de la fête a disparu. Suspects : Awa, Koffi, Léa.',i:['Awa chantait sur scène toute la soirée.','Léa est allergique au chocolat, et le gâteau était au chocolat.','Koffi a une trace brune sur sa manche.'],r:'koffi'},
 {h:'Un bijou manque dans la loge. Suspects : Nina, Paul, Sarah.',i:['Paul est arrivé après la découverte du vol.','Nina n’avait pas la clé de la loge.','Sarah dit n’être jamais entrée, mais son foulard y était.'],r:'sarah'},
 {h:'Le vase du salon est cassé. Suspects : Marc, Inès, le chat.',i:['Marc était au travail.','La fenêtre était fermée et Inès dormait chez une amie.','Il y a des poils sur l’étagère.'],r:'chat'}]

function horloge(say,db,save){
 return setInterval(async()=>{
  const d=new Date(), h=d.toLocaleTimeString('fr-FR',{timeZone:TZ,hour:'2-digit',minute:'2-digit'}), jour=d.toLocaleDateString('fr-FR',{timeZone:TZ})
  for(const [j,c] of Object.entries(db))for(const p of (!c.off&&c.prog)||[])if(p.h===h&&p.last!==jour){
   p.last=jour;save();await say(j,'⏰ '+p.m).catch(e=>console.error(e.message))}
 },20000)
}

async function cmds(x){
 const {j,c,db,m,msg,cmd,args,rest,user,text,admin,owner,dir,say,send,point,save,tag}=x
 const dit=async t=>{await say(t);return true}
 const q=S[j], stop=()=>{clearTimeout(S[j]?.t);delete S[j]}
 if(['setco','delco','setmod','delmod'].includes(cmd)){
  if(!owner)return dit('⛔ Propriétaire uniquement')
  const u=msg.extendedTextMessage?.contextInfo?.mentionedJid?.[0];if(!u)return dit('Mentionne une personne')
  const co=cmd.endsWith('co'), liste=co?(db._co||=[]):(c.mods||=[])
  const i=liste.indexOf(u);if(i>=0)liste.splice(i,1);if(cmd.startsWith('set'))liste.push(u)
  save();return dit('✅ Rôles mis à jour')}
 if(['programmer','programmes','deprogrammer','ajoutson','ajoutimage'].includes(cmd)){
  if(!admin)return dit('⛔ Réservé aux admins')
  c.prog||=[]
  if(cmd==='programmes')return dit(c.prog.map((p,i)=>`${i+1}. ${p.h} ${p.m}`).join('\n')||'Aucun message programmé')
  if(cmd==='deprogrammer'){c.prog.splice(args[0]-1,args[0]>0?1:0);save();return dit('✅ Fait')}
  if(cmd==='programmer'){const h=args[0],t=args.slice(1).join(' ')
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(h)||!t||c.prog.length>=10)return dit('.programmer 08:00 Bonjour (10 maximum)')
   c.prog.push({h,m:t});save();return dit('✅ Chaque jour à '+h)}
  const type=cmd==='ajoutson'?'audioMessage':'imageMessage'
  const media=msg.extendedTextMessage?.contextInfo?.quotedMessage?.[type]||msg[type]
  const rep=cmd==='ajoutimage'?rest:args.join(' ')
  if(!media||!rep||+media.fileLength>5e6)return dit(`Réponds à ${type==='audioMessage'?'un audio':'une image'} avec .${cmd} réponse (5 Mo max)`)
  const f=`${dir}/q_${Date.now()}`
  fs.writeFileSync(f,await B.downloadMediaMessage({key:m.key,message:{[type]:media}},'buffer',{}))
  ;(c[type]||=[]).push({f,rep,mime:media.mimetype});save()
  await send(j,{delete:m.key}).catch(()=>{})
  return dit('✅ Ajouté. Supprime aussi le média d’origine pour ne pas révéler la réponse')}
 if(cmd==='stopquiz'){stop();return dit('🛑 Arrêté')}
 if(['blindtest','quizimage','enquete'].includes(cmd)){
  if(q)return dit('Déjà en cours (.stopquiz)')
  if(cmd==='enquete'){const e=ENQ[Math.random()*ENQ.length|0];S[j]={rep:e.r,i:[...e.i]};return dit(`🕵️‍♀️ ${e.h}\nTape .indice ou écris le nom du coupable (un essai par personne)`)}
  const type=cmd==='blindtest'?'audioMessage':'imageMessage', l=c[type]||[]
  if(!l.length)return dit(`Banque vide : ajoute avec .${cmd==='blindtest'?'ajoutson':'ajoutimage'}`)
  const e=l[Math.random()*l.length|0], buf=fs.readFileSync(e.f)
  await send(j,type==='audioMessage'?{audio:buf,mimetype:e.mime}:{image:buf})
  S[j]={rep:e.rep,t:setTimeout(()=>{delete S[j];say('⌛ Réponse : '+e.rep).catch(()=>{})},30000)}
  return dit('🎧 Qui trouve ? 30 secondes')}
 if(cmd==='indice')return q?.i?dit('🔎 '+(q.i.shift()||'Plus d’indices')):false
 if(!cmd&&q&&text){
  if(q.i){const n=norm(text);if(!['awa','koffi','lea','nina','paul','sarah','marc','ines','chat'].includes(n))return false
   if((q.vus||=[]).includes(user))return true;q.vus.push(user)}
  if(norm(text)!==norm(q.rep))return false
  stop();point(user);await say(`🎉 ${tag(user)} a trouvé !`,[user]);return true}
 return false
}
module.exports={cmds,horloge}
