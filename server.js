const fs=require('fs'),http=require('http'),crypto=require('crypto'),QR=require('qrcode'),creer=require('./session')
const ROOT=(process.env.DATA_DIR||(fs.existsSync('/var/data')?'/var/data':'./data'))+'/sessions', MAX=+process.env.MAX_SESSIONS||100
fs.mkdirSync(ROOT,{recursive:true})
const S=new Map(), jetons=new Map(), essais=new Map()
function ouvrir(num,mode){
 const etat={mode}, x={etat}
 const fini=()=>{x.stop?.();S.delete(num);fs.rmSync(ROOT+'/'+num,{recursive:true,force:true})}
 S.set(num,x);x.stop=creer(num,ROOT,etat,fini)
 if(mode)setTimeout(()=>{if(S.get(num)===x&&!etat.ok)fini()},180000)
}
// reprise des sessions déjà liées, une toutes les 2 secondes
fs.readdirSync(ROOT).filter(n=>fs.existsSync(`${ROOT}/${n}/ok`)).forEach((n,i)=>setTimeout(()=>ouvrir(n),i*2000))
const json=(r,c,o)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))}
const fichiers={'/':['public/index.html','text/html; charset=utf-8'],'/fond.jpg':['public/fond.jpg','image/jpeg']}
http.createServer(async(q,r)=>{try{
 const u=new URL(q.url,'http://x')
 if(q.method==='GET'&&fichiers[u.pathname]){const [f,t]=fichiers[u.pathname];if(!fs.existsSync(f))return json(r,404,{});r.writeHead(200,{'content-type':t});return r.end(fs.readFileSync(f))}
 if(u.pathname==='/api/etat'){const j=jetons.get(u.searchParams.get('t')), e=j&&S.get(j)?.etat
  if(!e)return json(r,404,{erreur:'Demande expirée, recommence'})
  return json(r,200,{ok:!!e.ok,code:e.code,qr:e.mode==='qr'&&e.qr?await QR.toDataURL(e.qr):null})}
 if(u.pathname==='/api/connecter'&&q.method==='POST'){
  let b='';for await(const m of q){b+=m;if(b.length>500)return q.destroy()}
  const d=JSON.parse(b), num=String(d.numero||'').replace(/\D/g,'')
  const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0]
  const l=(essais.get(ip)||[]).filter(t=>Date.now()-t<600000);l.push(Date.now());essais.set(ip,l)
  if(l.length>5)return json(r,429,{erreur:'Trop d’essais, attends 10 minutes'})
   if(!/^\d{8,15}$/.test(num))return json(r,400,{erreur:'Numéro avec indicatif, ex : 2250700000000'})
  if(S.has(num))return json(r,409,{erreur:'Ce numéro est déjà connecté ou en cours'})
  if(S.size>=MAX||[...S.values()].filter(x=>!x.etat.ok&&x.etat.mode).length>=10)return json(r,503,{erreur:'Serveur plein, réessaie plus tard'})
  ouvrir(num,d.mode==='qr'?'qr':'code')
  const t=crypto.randomUUID();jetons.set(t,num);setTimeout(()=>jetons.delete(t),200000)
  return json(r,200,{t})}
 json(r,404,{})
}catch(e){console.error(e.message);json(r,400,{erreur:'Requête invalide'})}}).listen(process.env.PORT||3000)

process.on('uncaughtException',e=>console.error('erreur',e.message))
process.on('unhandledRejection',e=>console.error('erreur',e?.message||e))
// évite la mise en veille de Render
const URL_SITE=process.env.RENDER_EXTERNAL_URL
if(URL_SITE)setInterval(()=>fetch(URL_SITE).catch(()=>{}),600000)
