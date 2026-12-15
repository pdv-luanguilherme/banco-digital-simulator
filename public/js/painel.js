(async () => {
  const { data: { user } } = await db.auth.getUser();
  if (!user) return location.replace(home[area]);
  const admin = await isAdmin();
  if (admin !== (area === 'admin')) return location.replace(panel[admin ? 'admin' : 'user']);
  const { data: me, error } = await db.from('profiles').select('full_name,cpf').eq('id', user.id).single();
  if (error) throw error;
  const items = area === 'admin' ? { inicio: 'Dashboard', config: 'Configurações' } : { inicio: 'Início', perfil: 'Perfil', config: 'Configurações' };
  $('#root').innerHTML = `<div class="shell"><nav><strong id="who"></strong><small>${admin ? 'Administrador' : 'Conta PF'}</small>
    ${Object.entries(items).map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}<button id="out">Sair</button></nav><section></section></div>`;
  $('#who').textContent = me.full_name || user.email;
  $('#out').onclick = async () => { await db.auth.signOut(); location.replace(home[area]); };
  async function render() {
    const key = items[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio', s = $('section');
    document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + key));
    s.innerHTML = `<h1>${items[key]}</h1><div></div><p id="msg" role="status"></p>`;
    const box = s.querySelector('div'), msg = t => $('#msg').textContent = t;
    if (key === 'inicio' && admin) {
      const { data, error } = await db.rpc('admin_total_usuarios');
      box.textContent = error ? 'Não foi possível carregar.' : `Clientes cadastrados: ${data}`;
    } else if (key === 'inicio') box.textContent = 'Sua conta está aberta. Os serviços financeiros ainda não estão disponíveis.';
    else if (key === 'perfil') {
      box.innerHTML = `<p id="info"></p><form>${field('full_name', 'Nome completo')}<button>Salvar nome</button></form>`;
      $('#info').textContent = `${user.email} · CPF ${me.cpf || 'não informado'}`;
      $('[name=full_name]').value = me.full_name;
      $('section form').onsubmit = async e => {
        e.preventDefault(); const full_name = e.target.full_name.value.trim();
        const { error } = await db.from('profiles').update({ full_name }).eq('id', user.id);
        if (!error) { me.full_name = full_name; $('#who').textContent = full_name; }
        msg(error ? 'Não foi possível salvar.' : 'Nome salvo.');
      };
    } else {
      box.innerHTML = `<button id="theme">Mudar tema</button><form>${field('password', 'Nova senha', 'password', 'required minlength="8"')}<button>Alterar senha</button></form>`;
      $('#theme').onclick = toggle;
      $('section form').onsubmit = async e => { e.preventDefault(); const { error } = await db.auth.updateUser({ password: e.target.password.value }); msg(error ? 'Não foi possível alterar a senha.' : 'Senha alterada.'); };
    }
  }
  addEventListener('hashchange', render); render();
})().catch(() => $('#root').textContent = 'Erro ao carregar. Atualize a página.');
