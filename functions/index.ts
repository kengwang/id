import { cardResponse, cardVary, wantsCard } from '../shared/card'

// Cloudflare Pages routes this function only at the site root.
export async function onRequest({ request,next }: {request:Request; next:()=>Promise<Response>}) {
  if (['GET','HEAD'].includes(request.method) && wantsCard(request.headers)) return cardResponse(request,'/')
  const original = await next()
  const res = new Response(original.body,original)
  res.headers.append('Vary',cardVary)
  return res
}
