// GET /api/ranking?f=0 lista a fase. POST grava o melhor tempo de quem escolheu aparecer; POST com {sai:1,id} apaga.
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { confere, junta, publico } from './_regras.js';
const nome = f => `ranking/fase${f}.json`;
async function le(f) {
  const r = await get(nome(f), { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return { L: [], etag: null };
  return { L: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag };
}
const grava = (f, L, etag) => put(nome(f), JSON.stringify(L), { access: 'private', contentType: 'application/json', addRandomSuffix: false, cacheControlMaxAge: 60, ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }) });
// muda a lista sem perder a gravação de outra pessoa que chegou ao mesmo tempo
async function muda(f, faz) {
  for (let i = 0; ; i++) {
    const { L, etag } = await le(f), N = faz(L);
    if (!N) return L;
    try { await grava(f, N, etag); return N } catch (e) {
      const corrida = e instanceof BlobPreconditionFailedError || /already exists|precondition/i.test(e?.message ?? '');
      if (!corrida || i >= 5) throw e;
      await new Promise(r => setTimeout(r, 60 + Math.random() * 200 * (i + 1)));
    }
  }
}
const vistos = new Map();
const demais = ip => { const h = Date.now(), v = (vistos.get(ip) ?? []).filter(x => h - x < 60000); v.push(h); vistos.set(ip, v); if (vistos.size > 2000) vistos.clear(); return v.length > 12 };
const sai = (o, s = 200, h = {}) => Response.json(o, { status: s, headers: { 'Cache-Control': 'no-store', ...h } });

export async function GET(req) {
  const f = Number(new URL(req.url).searchParams.get('f') ?? NaN);
  if (![0, 1, 2, 3].includes(f)) return sai({ erro: 'fase inválida' }, 400);
  try { return sai({ lista: publico((await le(f)).L) }, 200, { 'Cache-Control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=120' }) }
  catch (e) { console.error('ranking GET', e?.name, e?.message); return sai({ erro: 'fora do ar' }, 503) }
}
export async function POST(req) {
  if (demais(req.headers.get('x-real-ip') ?? '?')) return sai({ erro: 'calma' }, 429);
  let b; try { const t = await req.text(); if (t.length > 600) throw 0; b = JSON.parse(t) } catch { return sai({ erro: 'pedido inválido' }, 400) }
  try {
    if (b?.sai) {
      const id = String(b.id ?? ''); if (!/^[a-z0-9]{16,40}$/.test(id)) return sai({ erro: 'pedido inválido' }, 400);
      for (const f of [0, 1, 2, 3]) await muda(f, L => L.some(x => x.id === id) ? L.filter(x => x.id !== id) : null);
      return sai({ ok: 1 });
    }
    const d = confere(b); if (d.erro) return sai(d, 400);
    const L = await muda(d.f, L => junta(L, d));
    return sai({ pos: L.findIndex(x => x.id === d.id) + 1, lista: publico(L) });
  } catch (e) { console.error('ranking POST', e?.name, e?.message); return sai({ erro: 'fora do ar' }, 503) }
}
