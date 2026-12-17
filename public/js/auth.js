const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  eye: svg('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.7"/>'),
  off: svg('<path d="M3 3l18 18"/><path d="M10.6 6a9.8 9.8 0 0 1 1.4-.1c6.4 0 10 6.1 10 6.1a17 17 0 0 1-3.1 3.8M6.5 7.6A17 17 0 0 0 2 12s3.6 6.5 10 6.5a9.6 9.6 0 0 0 4-.9"/><path d="M9.9 10a2.7 2.7 0 0 0 3.7 3.7"/>'),
  theme: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  lock: svg('<rect x="4" y="10.5" width="16" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>')
};
const LOGO = '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#01AB8E"/><path d="M13 10v20h8.5a5.5 5.5 0 0 0 0-11H13m0 0h7.5a4.5 4.5 0 0 0 0-9H13" fill="none" stroke="#03231c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const inp = (id, label, type, attrs) => `<div class="fld"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${attrs}></div>`;

function show(mode = 'login') {
  const signup = mode === 'signup', reset = mode === 'reset', admin = area === 'admin';
  const title = signup ? 'Abrir conta PF' : reset ? 'Recuperar senha' : admin ? 'Acesso administrativo' : 'Acesse sua conta';
  const sub = signup ? 'Leva menos de um minuto.' : reset ? 'Enviaremos um link para o seu e-mail.' : admin ? 'Área restrita a administradores.' : 'Use seu e-mail e sua senha.';
  const label = signup ? 'Abrir conta' : reset ? 'Enviar link' : 'Entrar';
  $('#root').innerHTML = `<div class="login">
  <aside class="brand"><div class="name">${LOGO}<span>Banco Digital <small>Simulator</small></span></div>
    <div class="copy"><h2>${admin ? 'Painel administrativo' : 'Seu banco, direto ao ponto.'}</h2><p>${admin ? 'Acesso restrito à equipe autorizada.' : 'Uma conta digital simples para simular o dia a dia financeiro.'}</p></div>
    <small>Ambiente de simulação. Nenhum dinheiro real.</small></aside>
  <section class="panel"><button type="button" class="icon-btn" id="theme" aria-label="Alternar modo claro e escuro">${ICON.theme}</button>
  <form class="card" novalidate>
    <h1>${title}</h1><p class="sub">${sub}</p>
    ${signup ? inp('full_name', 'Nome completo', 'text', 'required autocomplete="name"') + inp('cpf', 'CPF (só números)', 'text', 'required pattern="\\d{11}" maxlength="11" inputmode="numeric" autocomplete="off"') : ''}
    ${inp('email', 'E-mail', 'email', 'required inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false"')}
    ${reset ? '' : `<div class="fld"><label for="password">Senha</label><div class="pw"><input id="password" name="password" type="password" required minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}"><button type="button" class="eye" aria-label="Mostrar senha" aria-pressed="false">${ICON.eye}</button></div></div>`}
    <button class="go" id="go">${label}</button><p id="msg" class="msg" role="status" aria-live="polite"></p>
    <div class="links">${mode !== 'login' ? '<button type="button" class="link" data-go="login">Voltar ao login</button>' : `<button type="button" class="link" data-go="reset">Esqueci a senha</button>${admin ? '' : '<button type="button" class="link" data-go="signup">Abrir conta</button>'}`}</div>
    <p class="trust">${ICON.lock}<span>Conexão criptografada. Nunca pedimos sua senha por e-mail ou telefone.</span></p>
  </form></section></div>`;
  $('#theme').onclick = toggle;
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
  const eye = $('.eye');
  if (eye) eye.onclick = () => {
    const i = $('#password'), on = i.type === 'password';
    i.type = on ? 'text' : 'password';
    eye.setAttribute('aria-pressed', on); eye.setAttribute('aria-label', on ? 'Ocultar senha' : 'Mostrar senha'); eye.innerHTML = on ? ICON.off : ICON.eye;
  };
  const cpf = $('#cpf');
  if (cpf) cpf.oninput = () => cpf.value = cpf.value.replace(/\D/g, '').slice(0, 11);
  $('form').onsubmit = async e => {
    e.preventDefault();
    const form = e.target, go = $('#go'), msg = (t, err) => { const m = $('#msg'); m.textContent = t; m.classList.toggle('err', !!err); };
    if (!form.reportValidity()) return;
    const v = Object.fromEntries(new FormData(form));
    go.disabled = true; go.setAttribute('aria-busy', 'true'); go.innerHTML = `<span class="spin" aria-hidden="true"></span>Aguarde…`; msg('');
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
      const isAdm = await isAdmin();
      if (admin && !isAdm) { await db.auth.signOut(); return msg('Esta conta não tem acesso administrativo.', true); }
      location.href = panel[isAdm ? 'admin' : 'user'];
    } catch { msg(signup ? 'Não foi possível abrir a conta. Confira os dados; o CPF ou e-mail pode já estar em uso.' : reset ? 'Não foi possível enviar o link. Tente novamente.' : 'Não foi possível concluir. Confira e-mail e senha.', true); }
    finally { go.disabled = false; go.removeAttribute('aria-busy'); go.textContent = label; }
  };
}
show();
