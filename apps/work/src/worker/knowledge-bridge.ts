import type { Context } from 'hono'
import type { AppEnv } from './env'

// Mount only after requireAuth and, for the admin route, platform role and MFA middleware.
export function bridge(admin:boolean){
 return async (c:Context<AppEnv>)=>{
  const binding=(c.env as typeof c.env & {KNOWLEDGE?:Fetcher}).KNOWLEDGE
  if(!binding||c.get('authKind')!=='session'||!c.get('session'))return c.notFound()
  const u=new URL(c.req.url)
  const op=u.pathname.split('/').pop()||''
  if(!/^[a-z]+$/.test(op)||(!admin&&!['collections','search','ask'].includes(op)))return c.notFound()
  if(c.req.method==='GET'){
   if(!admin||op!=='callback')return c.notFound()
  }else if(c.req.method!=='POST'||c.req.header('Origin')!==u.origin||!c.req.header('Content-Type')?.startsWith('application/json')||Number(c.req.header('Content-Length')||Infinity)>65536)return c.notFound()
  return binding.fetch('https://knowledge.internal/'+op+(op==='callback'?u.search:''),{
   method:c.req.method,body:c.req.raw.body,redirect:'manual',
   headers:{'Content-Type':'application/json','X-Actor':c.get('user').id,'X-Admin':admin?'1':'0'}
  })
 }
}
