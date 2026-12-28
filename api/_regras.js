// Regras do ranking: o que é aceito e como a lista de cada fase é montada.
export const MIN = [80, 80, 78, 84], MAX = 900, TETO = 100;
const FEIAS = /PUTA|PUTO|CARALH|BUCET|VIAD|CUZAO|MERDA|FODA|FODE|PORRA|PIROCA|NAZI|HITLER|MACACO|ESTUPR/;
export const limpa = t => String(t ?? '').normalize('NFD').replace(/[^a-zA-Z0-9 ]/g, '').toUpperCase().trim().slice(0, 10);
export function confere(b) {
  if (!b || typeof b !== 'object') return { erro: 'pedido inválido' };
  const f = Number(b.f), t = Math.round(Number(b.t) * 100) / 100, p = Math.round(Number(b.p)), n = limpa(b.n), id = String(b.id ?? '');
  if (![0, 1, 2, 3].includes(f)) return { erro: 'fase inválida' };
  if (!(t >= MIN[f] && t <= MAX)) return { erro: 'tempo inválido' };
  if (!(p >= 0 && p <= 150000)) return { erro: 'pontos inválidos' };
  if (!/^[a-z0-9]{16,40}$/.test(id)) return { erro: 'pedido inválido' };
  if (n.length < 2 || n === 'PILOTO') return { erro: 'nome' };
  if (FEIAS.test(n.replace(/0/g, 'O').replace(/1/g, 'I').replace(/3/g, 'E').replace(/4/g, 'A').replace(/ /g, ''))) return { erro: 'nome' };
  return { f, t, p, n, id };
}
// devolve a lista nova, ou null quando não há o que gravar
export function junta(lista, d) {
  const a = lista.find(x => x.id === d.id);
  if (a && a.t <= d.t && a.n === d.n) return null;
  const novo = a && a.t <= d.t ? { ...a, n: d.n } : { id: d.id, n: d.n, t: d.t, p: d.p, q: Date.now() };
  const L = [...lista.filter(x => x.id !== d.id), novo].sort((x, y) => x.t - y.t || x.q - y.q);
  if (L.indexOf(novo) >= TETO) return null;
  return L.slice(0, TETO);
}
export const publico = L => L.map(({ n, t, p }) => ({ n, t, p }));
