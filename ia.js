// IA : Anthropic (ANTHROPIC_API_KEY) ou n'importe quelle IA compatible OpenAI (AI_API_KEY + AI_API_URL + AI_MODEL), sinon service gratuit
let jour='',n=0
const MAX=+process.env.IA_MAX_DAY||500
const f=async(prompt,{max=1500,sys='Tu es Manuelle, animatrice de jeux WhatsApp. Réponds en français.'}={})=>{
 const d=new Date().toDateString();if(d!==jour){jour=d;n=0}
 if(++n>MAX)throw new Error('limite quotidienne de '+MAX+' appels IA atteinte (IA_MAX_DAY)')
 const sig=AbortSignal.timeout(60000), J={'content-type':'application/json'}
 if(process.env.ANTHROPIC_API_KEY){
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:sig,headers:{...J,'x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
   body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:max,system:sys,messages:[{role:'user',content:prompt}]})})
  const d=await r.json();if(!r.ok)throw new Error('Anthropic '+r.status+' '+(d.error?.message||''));return d.content.map(b=>b.text||'').join('')}
 if(process.env.AI_API_KEY){
  const r=await fetch(process.env.AI_API_URL||'https://api.openai.com/v1/chat/completions',{method:'POST',signal:sig,headers:{...J,authorization:'Bearer '+process.env.AI_API_KEY},
   body:JSON.stringify({model:process.env.AI_MODEL||'gpt-4o-mini',max_tokens:max,messages:[{role:'system',content:sys},{role:'user',content:prompt}]})})
  const d=await r.json();if(!r.ok)throw new Error('IA '+r.status+' '+JSON.stringify(d.error||d).slice(0,160));return d.choices[0].message.content}
 const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt.slice(0,3000))+'?system='+encodeURIComponent(sys),{signal:sig})
 if(!r.ok)throw new Error('service gratuit '+r.status);return r.text()}
f.cle=()=>!!(process.env.ANTHROPIC_API_KEY||process.env.AI_API_KEY)
module.exports=f
