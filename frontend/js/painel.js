const usuarioLogado = getUsuario();
const token = getToken();

if (!usuarioLogado || !token) {
    window.location.href = 'login.html';
}

async function carregarMeusImoveis() {
    const container = document.getElementById('meus-imoveis');
    try {
        const resposta = await fetch(`${API_URL}/imoveis`);
        const todos = await resposta.json();
        const meus = todos.filter(item => item.ID_Usuario === usuarioLogado.id);

        if (meus.length === 0) {
            container.innerHTML = '<p>Você ainda não publicou nenhum alojamento.</p>';
            return;
        }

        container.innerHTML = meus.map(item => `
            <article class="card">
                <img src="${urlImagem(item.foto_capa)}" alt="${escapeHTML(item.Nome_Alojamento)}">
                <div class="card-body">
                    <h3 class="card-title">${escapeHTML(item.Nome_Alojamento)}</h3>
                    <div class="card-price">${formatarMoeda(item.Valor)}/mês</div>
                    <div class="card-specs">
                        <span>🛏️ ${item.N_Quartos} qto(s)</span>
                        <span>🍳 ${item.N_Cozinhas} coz.</span>
                        <span>🚿 ${item.N_Banheiros} banh.</span>
                    </div>
                    <div class="card-footer" style="display: flex; gap: 0.5rem;">
                        <a href="detalhes.html?id=${item.ID_Alojamento}" class="btn btn-secondary btn-sm">Ver</a>
                        <button onclick='prepararEdicao(${JSON.stringify(item)})' class="btn btn-primary btn-sm">Editar</button>
                        <button onclick="excluirAnuncio(${item.ID_Alojamento})" class="btn btn-danger btn-sm">Excluir</button>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (erro) {
        mostrarAlerta('mensagem-painel', 'Erro ao carregar seus anúncios.', 'erro');
    }
}

function prepararEdicao(item) {
    document.getElementById('titulo-form-anuncio').textContent = 'Editar Alojamento';
    document.getElementById('anuncio-id').value = item.ID_Alojamento;
    document.getElementById('anuncio-nome').value = item.Nome_Alojamento;
    document.getElementById('anuncio-valor').value = item.Valor;
    document.getElementById('anuncio-quartos').value = item.N_Quartos;
    document.getElementById('anuncio-cozinhas').value = item.N_Cozinhas;
    document.getElementById('anuncio-banheiros').value = item.N_Banheiros;

    document.getElementById('grupo-fotos').style.display = 'none';
    document.getElementById('btn-salvar-anuncio').textContent = 'Salvar Alterações';
    document.getElementById('btn-cancelar-edicao').style.display = 'inline-block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetarFormulario() {
    document.getElementById('form-anuncio').reset();
    document.getElementById('anuncio-id').value = '';
    document.getElementById('titulo-form-anuncio').textContent = 'Publicar Novo Alojamento';
    document.getElementById('grupo-fotos').style.display = 'flex';
    document.getElementById('btn-salvar-anuncio').textContent = 'Publicar Anúncio';
    document.getElementById('btn-cancelar-edicao').style.display = 'none';
}

document.getElementById('btn-cancelar-edicao').addEventListener('click', resetarFormulario);

document.getElementById('form-anuncio').addEventListener('submit', async (e) => {
    e.preventDefault();
    const idEdicao = document.getElementById('anuncio-id').value;

    try {
        let resposta;

        if (idEdicao) {
            // Atualização (PUT JSON)
            const payload = {
                nome_alojamento: document.getElementById('anuncio-nome').value.trim(),
                valor: document.getElementById('anuncio-valor').value,
                n_quartos: document.getElementById('anuncio-quartos').value,
                n_cozinhas: document.getElementById('anuncio-cozinhas').value,
                n_banheiros: document.getElementById('anuncio-banheiros').value
            };

            resposta = await fetch(`${API_URL}/imoveis/${idEdicao}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
        } else {
            // Criação com upload de fotos (POST FormData)
            const formData = new FormData();
            formData.append('nome_alojamento', document.getElementById('anuncio-nome').value.trim());
            formData.append('valor', document.getElementById('anuncio-valor').value);
            formData.append('n_quartos', document.getElementById('anuncio-quartos').value);
            formData.append('n_cozinhas', document.getElementById('anuncio-cozinhas').value);
            formData.append('n_banheiros', document.getElementById('anuncio-banheiros').value);

            const arquivos = document.getElementById('anuncio-fotos').files;
            for (let i = 0; i < arquivos.length; i++) {
                formData.append('fotos', arquivos[i]);
            }

            resposta = await fetch(`${API_URL}/imoveis`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
        }

        const dados = await resposta.json();
        if (!resposta.ok) {
            throw new Error(dados.erro || 'Erro ao salvar anúncio.');
        }

        resetarFormulario();
        mostrarAlerta('mensagem-painel', dados.mensagem, 'sucesso');
        carregarMeusImoveis();
    } catch (erro) {
        mostrarAlerta('mensagem-painel', erro.message, 'erro');
    }
});

async function excluirAnuncio(id) {
    if (!confirm('Tem certeza que deseja excluir este alojamento?')) return;

    try {
        const resposta = await fetch(`${API_URL}/imoveis/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || 'Erro ao excluir.');
        }

        mostrarAlerta('mensagem-painel', dados.mensagem, 'sucesso');
        carregarMeusImoveis();
    } catch (erro) {
        mostrarAlerta('mensagem-painel', erro.message, 'erro');
    }
}

document.addEventListener('DOMContentLoaded', carregarMeusImoveis);