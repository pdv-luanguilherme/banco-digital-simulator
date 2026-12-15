function show(mode = 'login') {
  const signup = mode === 'signup', reset = mode === 'reset';
  const title = signup ? 'Abrir conta PF' : reset ? 'Recuperar senha' : area === 'admin' ? 'Acesso administrativo' : 'Entrar na sua conta';
  $('#root').innerHTML = `<form class="auth"><h1>${title}</h1>
  ${signup ? field('full_name', 'Nome completo') + field('cpf', 'CPF (só números)', 'text', 'required pattern="\\d{11}" inputmode="numeric"') : ''}
  ${field('email', 'E-mail', 'email')}
  ${reset ? '' : field('password', 'Senha', 'password', 'required minlength="8"')}
  <button>${signup ? 'Abrir conta' : reset ? 'Enviar link' : 'Entrar'}</button><p id="msg" role="status"></p>
  ${mode !== 'login' ? '<button type="button" class="link" data-go="login">Voltar ao login</button>' : `<button type="button" class="link" data-go="reset">Esqueci a senha</button>${area === 'user' ? '<button type="button" class="link" data-go="signup">Abrir conta</button>' : ''}`}
  <button type="button" class="link" id="theme">Mudar tema</button></form>`;
  $('#theme').onclick = toggle;
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
  $('form').onsubmit = async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target)), msg = t => $('#msg').textContent = t;
    msg('Aguarde…');
    try {
      if (reset) {
        const { error } = await db.auth.resetPasswordForEmail(v.email, { redirectTo: location.origin + '/senha.html' });
        if (error) throw error;
        return msg('Se o e-mail estiver cadastrado, você receberá um link.');
      }
      const { data, error } = signup
        ? await db.auth.signUp({ email: v.email, password: v.password, options: { data: { full_name: v.full_name, cpf: v.cpf }, emailRedirectTo: location.origin } })
        : await db.auth.signInWithPassword({ email: v.email, password: v.password });
      if (error) throw error;
      if (!data.session) return msg('Confirme o cadastro pelo link enviado ao seu e-mail.');
      const admin = await isAdmin();
      if (area === 'admin' && !admin) { await db.auth.signOut(); return msg('Esta conta não tem acesso administrativo.'); }
      location.href = panel[admin ? 'admin' : 'user'];
    } catch { msg(signup ? 'Não foi possível abrir a conta. Confira os dados; o CPF ou e-mail pode já estar em uso.' : 'Não foi possível concluir. Confira e-mail e senha.'); }
  };
}
show();
