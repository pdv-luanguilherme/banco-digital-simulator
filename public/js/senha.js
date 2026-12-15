$('#root').innerHTML = `<form class="auth"><h1>Nova senha</h1>${field('password', 'Nova senha', 'password', 'required minlength="8"')}<button>Salvar senha</button><p id="msg" role="status"></p><a href="/">Ir para o login</a></form>`;
$('form').onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.auth.updateUser({ password: e.target.password.value });
  $('#msg').textContent = error ? 'Link inválido ou expirado, ou senha recusada. Peça um novo link.' : 'Senha alterada.';
};
