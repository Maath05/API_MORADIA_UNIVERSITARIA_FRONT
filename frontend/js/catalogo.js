async function carregarCatalogo(params = {}) {
    const container = document.getElementById('lista-imoveis');
    container.innerHTML = '<p>Carregando alojamentos...</p>';

    const query = new URLSearchParams();
    if (params.maxValor) query.append('maxValor', params.maxValor);
    if (params.quartos) query.append('quartos', params.quartos);

    try {
        const resposta = await fetch(`${API_URL}/imoveis?${query.toString()}`);
        const imoveis = await resposta.json();

        if (!resposta.ok) {
            throw new Error(imoveis.erro || 'Erro ao carregar catálogo.');
        }

        if (imoveis.length === 0) {
            container.innerHTML = '<p>Nenhum alojamento encontrado com esses filtros.</p>';
            return;
        }

        container.innerHTML = imoveis.map(item => `
            <article class="card">
                <img src="${urlImagem(item.foto_capa)}" alt="${escapeHTML(item.Nome_Alojamento)}">
                <div class="card-body">
                    <h3 class="card-title">${escapeHTML(item.Nome_Alojamento)}</h3>
                    <div class="card-price">${formatarMoeda(item.Valor)} <span style="font-size: 0.85rem; font-weight: 400; color: var(--muted);">/mês</span></div>
                    <div class="card-specs">
                        <span>🛏️ ${item.N_Quartos} quarto(s)</span>
                        <span>🍳 ${item.N_Cozinhas} cozinha(s)</span>
                        <span>🚿 ${item.N_Banheiros} banh.</span>
                    </div>
                    <div class="card-footer">
                        <a href="detalhes.html?id=${item.ID_Alojamento}" class="btn btn-primary" style="width: 100%;">Ver Detalhes</a>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (erro) {
        container.innerHTML = '';
        mostrarAlerta('mensagem-catalogo', erro.message, 'erro');
    }
}

document.getElementById('form-filtros').addEventListener('submit', (e) => {
    e.preventDefault();
    const maxValor = document.getElementById('filtro-valor').value;
    const quartos = document.getElementById('filtro-quartos').value;
    carregarCatalogo({ maxValor, quartos });
});

document.getElementById('btn-limpar').addEventListener('click', () => {
    document.getElementById('form-filtros').reset();
    carregarCatalogo();
});

document.addEventListener('DOMContentLoaded', () => carregarCatalogo());