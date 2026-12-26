// SALVAMENTO: progresso em localStorage (com cópia de segurança) e fotos em IndexedDB (cabem mais dados).
import { normalize } from '../core/GameState.js';
const KEY = 'fashion.exe/save', BAK = KEY + '.bak';
export function save(s) { try { const t = JSON.stringify(s), old = localStorage.getItem(KEY); if (old && old !== t) localStorage.setItem(BAK, old); localStorage.setItem(KEY, t); return true; } catch { return false; } }
export function load() { for (const k of [KEY, BAK]) { try { const s = normalize(JSON.parse(localStorage.getItem(k))); if (s) return s; } catch { /* tenta a cópia */ } } return null; }
export const wipe = async () => { localStorage.removeItem(KEY); localStorage.removeItem(BAK); await Photos.clear(); };

let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('fashion.exe', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('fotos', m); let q; t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); try { q = f(t.objectStore('fotos')); } catch (e) { no(e); t.abort(); } }); }; // se algo falhar no meio, o banco desfaz tudo
export const Photos = { all: async () => (await tx('readonly', o => o.getAll())).sort((a, b) => (a.ordem ?? a.id) - (b.ordem ?? b.id)), put: p => tx('readwrite', o => o.put(p)), del: id => tx('readwrite', o => o.delete(id)), clear: () => tx('readwrite', o => o.clear()), trocar: l => tx('readwrite', o => { o.clear(); for (const p of l) o.put(p); }) };
export async function exportSave(s) { return JSON.stringify({ app: 'fashion.exe', versao: 1, estado: s, fotos: await Photos.all().catch(() => []) }); }
export async function importSave(text) {
  let o; try { o = JSON.parse(text); } catch { throw new Error('O arquivo não é um save válido.'); }
  const s = o?.app === 'fashion.exe' && normalize(o.estado); if (!s) throw new Error('Este arquivo não é um save do Fashion.exe.');
  // Fotos sem imagem válida ficam de fora; as que perderam o id ganham um novo.
  const fotos = (Array.isArray(o.fotos) ? o.fotos : []).filter(f => typeof f?.src === 'string' && f.src.startsWith('data:image/')).map((f, i) => ({ ...f, id: Number.isFinite(f.id) ? f.id : Date.now() + i }));
  await Photos.trocar(fotos); save(s); return s;
}
