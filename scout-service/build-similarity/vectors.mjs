// Local build adapter only. The search Worker never accepts corpus batches.
export default {
  async fetch(request, env) {
    const h = request.headers
    if (request.method !== 'POST' || request.url !== 'http://127.0.0.1:19429/' ||
        h.has('Origin') || h.get('X-Local-Build') !== '1' ||
        h.get('Content-Type') !== 'application/json') return new Response(null, {status: 404})
    const size = Number(h.get('Content-Length'))
    if (!size || size > 192000) return new Response(null, {status: 400})
    const {text} = await request.json().catch(() => null) || {}
    if (!Array.isArray(text) || !text.length || text.length > 24 ||
        !text.every(s => typeof s === 'string' && s.length > 0 && [...s].length <= 620)) {
      return new Response(null, {status: 400})
    }
    try {
      const {data} = await env.AI.run('@cf/baai/bge-m3', {text})
      return Response.json({data})
    } catch {
      return new Response(null, {status: 503})
    }
  }
}
