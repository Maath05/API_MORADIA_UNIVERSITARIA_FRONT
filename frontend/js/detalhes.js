const urlParams = new URLSearchParams(window.location.search);
const idImovel = urlParams.get('id');

function trocarFotoPrincipal(src, thumbEl) {
    document.getElementById('foto-principal').src = src;
    document.querySelectorAll('.galeria-thumbs img').forEach(img => img.classList.remove('ativa'));
    if (thumbEl) thumbEl.classList.add('ativa');
}

async function carregarDetalhes() {
    if (!idImovel) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/imoveis/${idImovel}`);
        const imovel = await resposta.json();

        if (!resposta.ok) {
            throw new Error(imovel.erro || 'Alojamento não encontrado.');
        }

        const fotos = imovel.fotos && imovel.fotos.length > 0
            ? imovel.fotos.map(f => urlImagem(f.Link_Foto))
            : [IMAGEM_PADRAO];

        const telLimpo = String(imovel.Contato_Anunciante || '').replace(/\D/g, '');
        const linkWhats = `https://wa.me/55${telLimpo}?text=${encodeURIComponent(`Olá! Vi o anúncio "${imovel.Nome_Alojamento}" no Residência Fundão.`)}`;

        document.getElementById('conteudo-imovel').innerHTML = `
            <img id="foto-principal" class="galeria-principal" src="${fotos[0]}" alt="${escapeHTML(imovel.Nome_Alojamento)}">
            ${fotos.length > 1 ? `
                <div class="galeria-thumbs">
                    ${fotos.map((src, idx) => `
                        <img src="${src}" class="${idx === 0 ? 'ativa' : ''}" onclick="trocarFotoPrincipal('${src}', this)" alt="Miniatura ${idx + 1}">
                    `).join('')}
                </div>
            ` : ''}

            <div style="margin-top: 1.5rem; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <h1>${escapeHTML(imovel.Nome_Alojamento)}</h1>
                    <p style="color: var(--muted); margin-top: 0.25rem;">📍 Vila Universitária do Fundão • Anunciado por <strong>${escapeHTML(imovel.Nome_Anunciante)}</strong></p>
                </div>
                <div class="card-price" style="font-size: 1.6rem;">${formatarMoeda(imovel.Valor)}/mês</div>
            </div>

            <div class="card-specs" style="margin: 1.25rem 0; font-size: 1rem;">
                <span>🛏️ <strong>${imovel.N_Quartos}</strong> Quarto(s)</span>
                <span>🍳 <strong>${imovel.N_Cozinhas}</strong> Cozinha(s)</span>
                <span>🚿 <strong>${imovel.N_Banheiros}</strong> Banheiro(s)</span>
            </div>

            <a href="${linkWhats}" target="_blank" rel="noopener" class="btn btn-whatsapp">
                Entrar em contato via WhatsApp (${escapeHTML(imovel.Contato_Anunciante)})
            </a>
        `;
    } catch (erro) {
        mostrarAlerta('mensagem-detalhes', erro.message, 'erro');
    }
}

async function carregarAvaliacoes() {
    const lista = document.getElementById('lista-avaliacoes');
    try {
        const resposta = await fetch(`${API_URL}/imoveis/${idImovel}/comentarios`);
        const avaliacoes = await resposta.json();

        if (avaliacoes.length === 0) {
            lista.innerHTML = '<p style="color: var(--muted);">Nenhuma avaliação ainda. Seja o primeiro a opinar!</p>';
            return;
        }

        lista.innerHTML = avaliacoes.map(av => {
            const autor = av.Nome_Cliente || av.autor_nome || 'Visitante';
            const nota = Number(av.Nota ?? av.nota ?? 5);
            const texto = av.Comentario || av.texto || '';
            const dataRaw = av.Data_Avaliacao || av.data_avaliacao || av.created_at;
            const dataFormatada = dataRaw ? new Date(dataRaw).toLocaleDateString('pt-BR') : '';

            return `
                <div class="avaliacao-item">
                    <div style="display: flex; justify-content: space-between;">
                        <strong>${escapeHTML(autor)}</strong>
                        <span class="estrelas">${'★'.repeat(nota)}${'☆'.repeat(5 - nota)} (${nota}/5)</span>
                    </div>
                    ${texto ? `<p style="margin-top: 0.4rem;">${escapeHTML(texto)}</p>` : ''}
                    ${dataFormatada ? `<small style="color: var(--muted);">${dataFormatada}</small>` : ''}
                </div>
            `;
        }).join('');
    } catch (erro) {
        lista.innerHTML = '<p>Erro ao carregar avaliações.</p>';
    }
}

document.getElementById('form-avaliacao').addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = typeof getToken === 'function' ? getToken() : localStorage.getItem('token');

    if (!token) {
        mostrarAlerta('mensagem-detalhes', 'Você precisa estar logado para avaliar um imóvel.', 'erro');
        return;
    }

    const textoComentario = document.getElementById('aval-comentario').value.trim();
    const payload = {
        nome_cliente: document.getElementById('aval-nome').value.trim() || 'Visitante',
        nota: Number(document.getElementById('aval-nota').value),
        comentario: textoComentario,
        texto: textoComentario
    };

    try {
        const resposta = await fetch(`${API_URL}/imoveis/${idImovel}/comentarios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || 'Erro ao enviar avaliação.');
        }

        document.getElementById('form-avaliacao').reset();
        mostrarAlerta('mensagem-detalhes', 'Avaliação publicada com sucesso!', 'sucesso');
        carregarAvaliacoes();
    } catch (erro) {
        mostrarAlerta('mensagem-detalhes', erro.message, 'erro');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    carregarDetalhes();
    carregarAvaliacoes();
});