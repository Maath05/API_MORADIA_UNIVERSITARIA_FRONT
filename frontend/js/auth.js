document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-senha').value;

    try {
        const resposta = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || 'Falha no login.');
        }

        salvarSessao(dados.token, dados.usuario);
        window.location.href = 'painel.html';
    } catch (erro) {
        mostrarAlerta('mensagem-auth', erro.message, 'erro');
    }
});

document.getElementById('form-cadastro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        nome: document.getElementById('cad-nome').value.trim(),
        cpf: document.getElementById('cad-cpf').value.trim(),
        telefone: document.getElementById('cad-telefone').value.trim(),
        email: document.getElementById('cad-email').value.trim(),
        senha: document.getElementById('cad-senha').value
    };

    try {
        const resposta = await fetch(`${API_URL}/cadastro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || 'Erro ao cadastrar.');
        }

        document.getElementById('form-cadastro').reset();
        mostrarAlerta('mensagem-auth', 'Cadastro concluído! Faça login ao lado para anunciar.', 'sucesso');
    } catch (erro) {
        mostrarAlerta('mensagem-auth', erro.message, 'erro');
    }
});