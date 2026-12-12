const fs=require('fs'),os=require('os'),path=require('path'),{execFile}=require('child_process')
const B=require('@whiskeysockets/baileys'), ffmpeg=require('ffmpeg-static'), {Q}=require('./games')
const run=(bin,args)=>new Promise((ok,ko)=>execFile(bin,args,{timeout:180000},e=>e?ko(e):ok()))
const T={}, mix=a=>a.sort(()=>Math.random()-.5)
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')

async function tournoi({j,c,cmd,user,text,admin,say,tag,point,save}){
 const t=T[j]
 if(cmd==='tournoi'){if(t)return say('Tournoi déjà ouvert'),true;T[j]={p:[user],host:user};await say('🏆 Tournoi ouvert : .inscrire puis .lancer');return true}
 if(cmd==='equipe'){const e=(text.split(/\s+/)[1]||'').toLowerCase();if(!['rose','violette'].includes(e))return say('.equipe rose ou violette'),true;(c.teams||={})[user]=e;save();await say('🎀 Équipe '+e);return true}
 if(cmd==='equipes'){const s=c.teamScores||{};await say(`🌸 Rose : ${s.rose||0}\n💜 Violette : ${s.violette||0}`);return true}
 if(!t)return false
 const clear=()=>clearTimeout(t.t)
 const question=async()=>{clear();const l=mix(Object.values(Q).join(';').split(';')),[q,r]=l[0].split('=');t.rep=r.split('|')
  await say(`⚔️ ${tag(t.duel[0])} contre ${tag(t.duel[1])}\n${q}`,t.duel)
  t.t=setTimeout(async()=>{try{if(++t.rate>=3){delete T[j];return await say('Tournoi annulé : aucune réponse')}await question()}catch(e){console.error(e.message)}},30000)}
 const suivant=()=>{if(t.p.length<2)t.p.push(...t.next.splice(0))
  if(t.p.length===1&&!t.next.length){delete T[j];point(t.p[0]);return say(`👑 Championne ou champion : ${tag(t.p[0])}`,[t.p[0]])}
  t.duel=t.p.splice(0,2);t.rate=0;return question()}
 if(cmd==='stoptournoi'&&(admin||user===t.host)){clear();delete T[j];await say('Tournoi annulé');return true}
 if(cmd==='inscrire'&&!t.duel&&!t.p.includes(user)&&t.p.length<16){t.p.push(user);await say(`✅ Inscription (${t.p.length})`);return true}
 if(cmd==='lancer'&&!t.duel&&(admin||user===t.host)){if(t.p.length<2)await say('Il faut 2 joueurs');else{mix(t.p);t.next=[];await suivant()}return true}
 if(!cmd&&t.rep&&t.duel?.includes(user)&&t.rep.some(r=>norm(r)===norm(text))){clear();t.rep=null;t.next.push(user);point(user);await say(`✅ ${tag(user)} se qualifie`,[user]);await suivant();return true}
 return false
}

async function media(x){
 const {j,m,msg,cmd,rest,send,say,c,admin,save}=x
 if(cmd==='tts'||cmd==='imagine'){
  if(!rest)return say(`.${cmd} ton texte`),true
  try{const sig=AbortSignal.timeout(30000)
   if(cmd==='imagine'){const r=await fetch('https://image.pollinations.ai/prompt/'+encodeURIComponent(rest.slice(0,300))+'?nologo=true&width=768&height=768',{signal:sig});if(!r.ok)throw 0;await send(j,{image:Buffer.from(await r.arrayBuffer()),caption:'🎨'})}
   else{const r=await fetch('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=fr&q='+encodeURIComponent(rest.slice(0,190)),{signal:sig});if(!r.ok)throw 0
    const d=fs.mkdtempSync(path.join(os.tmpdir(),'mm-'));try{fs.writeFileSync(d+'/a.mp3',Buffer.from(await r.arrayBuffer()));await run(ffmpeg,['-i',d+'/a.mp3','-c:a','libopus','-b:a','32k',d+'/a.ogg']);await send(j,{audio:fs.readFileSync(d+'/a.ogg'),mimetype:'audio/ogg; codecs=opus',ptt:true})}finally{fs.rmSync(d,{recursive:true,force:true})}}
  }catch{await say('❌ Service gratuit indisponible, réessaie plus tard')}
  return true}
 if(cmd==='iamode'){if(!admin)return say('⛔ Admins'),true;c.ia=rest==='on';save();await say('IA '+(c.ia?'activée':'désactivée'));return true}
 if(cmd==='ia'){
  if(!c.ia)return say('IA désactivée (.iamode on)'),true
  if(!process.env.ANTHROPIC_API_KEY){if(!rest)return say('.ia ta question'),true
  try{const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(rest.slice(0,1500))+'?system='+encodeURIComponent('Tu es Manuelle, assistante WhatsApp. Réponds en français, brièvement.'),{signal:AbortSignal.timeout(30000)});if(!r.ok)throw 0;await say((await r.text()).slice(0,3000))}catch{await say('❌ IA gratuite indisponible')}
  return true}
  const jour=new Date().toDateString();if(c.iaJour!==jour){c.iaJour=jour;c.iaN=0}
  if(!rest||c.iaN>=30)return say(rest?'Limite du jour atteinte':'.ia ta question'),true
  c.iaN++;save()
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
   body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:1000,system:'Tu es Manuelle, assistante d’un groupe WhatsApp. Réponds en français, brièvement.',messages:[{role:'user',content:rest.slice(0,2000)}]})})
  const d=await r.json();await say(r.ok?d.content.map(b=>b.text||'').join(''):'❌ IA indisponible');return true}
 if(!['musique','video','sticker','toimg'].includes(cmd))return false
 if(global.busy)return say('⏳ Un traitement est en cours'),true
 const dl=cmd==='musique'||cmd==='video'
 if(dl&&!rest)return say(`.${cmd} titre ou lien`),true
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mm-'));global.busy=true
 try{
  if(dl){
   let q='ytsearch1:'+rest
   try{const u=new URL(rest);if(u.protocol==='https:'&&/(^|\.)(youtube\.com|youtu\.be|tiktok\.com)$/.test(u.hostname))q=rest}catch{}
   await say('⏳ Téléchargement…')
   await run('./yt-dlp',['--js-runtimes','node','--no-playlist','--max-filesize','45M','-f',cmd==='musique'?'bestaudio[ext=m4a]':'best[ext=mp4][height<=480]/best[ext=mp4]','-o',path.join(dir,'f.%(ext)s'),'--',q])
   const f=fs.readdirSync(dir).find(n=>/\.(m4a|mp4)$/.test(n));if(!f)throw new Error('fichier absent ou trop lourd')
   const buf=fs.readFileSync(path.join(dir,f))
   await send(j,cmd==='musique'?{audio:buf,mimetype:'audio/mp4'}:{video:buf,mimetype:'video/mp4'})
  }else{
   const q=msg.extendedTextMessage?.contextInfo?.quotedMessage||msg
   const k=cmd==='toimg'?'stickerMessage':q.videoMessage?'videoMessage':'imageMessage'
   if(!q[k]||q[k].seconds>10||+q[k].fileLength>10e6)return await say(cmd==='toimg'?'Réponds à un sticker':'Réponds à une image ou vidéo (10 s max)'),true
   const src=path.join(dir,'in'),out=path.join(dir,cmd==='toimg'?'o.png':'o.webp')
   fs.writeFileSync(src,await B.downloadMediaMessage({key:m.key,message:{[k]:q[k]}},'buffer',{}))
   await run(ffmpeg,['-i',src,...(cmd==='toimg'?['-frames:v','1']:['-vf','fps=12,scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:-1:-1:color=#00000000','-t','8','-an','-loop','0','-c:v','libwebp','-q:v','45']),out])
   await send(j,cmd==='toimg'?{image:fs.readFileSync(out)}:{sticker:fs.readFileSync(out)})
  }
 }catch(e){console.error(e.message);await say('❌ Échec : fichier trop lourd, format non pris en charge ou plateforme bloquée')}
 finally{global.busy=false;fs.rmSync(dir,{recursive:true,force:true})}
 return true
}
async function gif(send,j,ep){if(!ep)return
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'mm-'))
 try{const a=(await(await fetch('https://nekos.best/api/v2/'+ep,{signal:AbortSignal.timeout(10000)})).json()).results[0], g=await fetch(a.url,{signal:AbortSignal.timeout(15000)}), b=Buffer.from(await g.arrayBuffer());if(b.length>8e6)return
  fs.writeFileSync(d+'/a.gif',b);await run(ffmpeg,['-i',d+'/a.gif','-movflags','faststart','-pix_fmt','yuv420p','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2',d+'/a.mp4'])
  await send(j,{video:fs.readFileSync(d+'/a.mp4'),gifPlayback:true,caption:a.anime_name||''})}
 catch(e){console.error('gif',e.message)}finally{fs.rmSync(d,{recursive:true,force:true})}}
const f=async x=>(await tournoi(x))||media(x);f.gif=gif;module.exports=f
