const $ = s => document.querySelector(s);
const area = document.body.dataset.area;
const db = supabase.createClient(window.CONFIG.url, window.CONFIG.key);
const home = { user: '/', admin: '/admin/' };
const panel = { user: '/app.html', admin: '/admin/painel.html' };
function theme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} }
let saved; try { saved = localStorage.getItem('theme'); } catch {}
theme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
const toggle = () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
const field = (name, label, type = 'text', extra = 'required') => `<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
// papel vem sempre do banco, nunca do navegador
async function isAdmin() { const { data, error } = await db.rpc('is_admin'); if (error) throw error; return data; }
