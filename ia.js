// IA : clé Anthropic si présente, sinon service gratuit sans clé (Pollinations)
module.exports=async(prompt,{max=1500,sys='Tu es Manuelle, animatrice de jeux WhatsApp. Réponds en français.'}={})=>{
 if(process.env.ANTHROPIC_API_KEY){
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(45000),headers:{'x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
   body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:max,system:sys,messages:[{role:'user',content:prompt}]})})
  const d=await r.json();if(!r.ok)throw new Error('IA '+r.status);return d.content.map(b=>b.text||'').join('')}
 const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt.slice(0,3000))+'?system='+encodeURIComponent(sys),{signal:AbortSignal.timeout(45000)})
 if(!r.ok)throw new Error('IA '+r.status);return r.text()}
