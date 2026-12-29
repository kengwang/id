import { cardResponse, cardVary, wantsCard } from '../../shared/card'
export default defineEventHandler(event => {
  if (import.meta.prerender) return
  const base = useRuntimeConfig(event).app.baseURL
  const request = toWebRequest(event)
  if (new URL(request.url).pathname !== base || !['GET','HEAD'].includes(request.method)) return
  appendResponseHeader(event,'vary',cardVary)
  if (wantsCard(request.headers)) return cardResponse(request,base)
})
