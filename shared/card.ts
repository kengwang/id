import { site } from '../content/site'

export const cardVary = 'Accept, User-Agent'
export function wantsCard(headers: Headers) {
  const accept = headers.get('accept') || ''
  if (/text\/html/i.test(accept)) return false
  return /text\/plain/i.test(accept) || ((!accept || accept.includes('*/*')) && /^curl\//i.test(headers.get('user-agent') || ''))
}
export function profileCard(base:string) {
  const root = base.replace(/\/$/, '')
  return [
    '  '+site.name+'.', '  C# / .NET Developer', '',
    '  GitHub     '+site.github, '  Blog       '+site.blog, '  Email      '+site.email, '',
    '  Projects   '+root+'/projects/', '  SSH        '+root+'/keys/ssh.pub',
    '  OpenPGP    '+root+'/keys/gpg.asc', '  JSON       '+root+'/site.json','',
  ].join('\n')
}
export function cardResponse(request: Request,base:string) {
  return new Response(request.method==='HEAD'?null:profileCard(base),{
    headers:{ 'Content-Type':'text/plain; charset=utf-8', Vary:cardVary, 'Cache-Control':'no-store' }
  })
}
