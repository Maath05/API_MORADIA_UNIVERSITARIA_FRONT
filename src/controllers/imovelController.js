const { ImovelRepository } = require('../repositories/repository');

const imovelController = {
    async listarCatalogo(req, res) {
        try {
            const filtros = {
                maxValor: req.query.maxValor ? Number(req.query.maxValor) : null,
                quartos: req.query.quartos ? Number(req.query.quartos) : null
            };
            const imoveis = await ImovelRepository.listar(filtros);
            return res.json(imoveis);
        } catch (error) {
            return res.status(500).json({ erro: error.message });
            console.error(error);
        }
    },

    async buscarDetalhes(req, res) {
        try {
            const imovel = await ImovelRepository.buscarPorId(req.params.id);
            if (!imovel) {
                return res.status(404).json({ erro: 'Alojamento não encontrado.' });
            }
            return res.json(imovel);
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },

    async criarAnuncio(req, res) {
        try {
            const { nome_alojamento, n_quartos, n_cozinhas, n_banheiros, valor } = req.body;
            const usuarioId = req.usuarioId;

            if (!nome_alojamento || !valor) {
                return res.status(400).json({ erro: 'Informe o nome do alojamento e o valor.' });
            }

            const caminhosFotos = req.files
                ? req.files.map(arquivo => `/uploads/${arquivo.filename}`)
                : [];

            const novoImovel = await ImovelRepository.criar({
                usuarioId,
                nomeAlojamento: nome_alojamento,
                nQuartos: Number(n_quartos) || 1,
                nCozinhas: Number(n_cozinhas) || 1,
                nBanheiros: Number(n_banheiros) || 1,
                valor: Number(valor),
                fotos: caminhosFotos
            });

            return res.status(201).json({ mensagem: 'Alojamento publicado!', imovel: novoImovel });
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },

    async editarAnuncio(req, res) {
        try {
            const { id } = req.params;
            const imovel = await ImovelRepository.buscarPorId(id);

            if (!imovel) {
                return res.status(404).json({ erro: 'Alojamento não encontrado.' });
            }

            if (imovel.ID_Usuario !== req.usuarioId) {
                return res.status(403).json({ erro: 'Sem permissão para editar este anúncio.' });
            }

            const { nome_alojamento, n_quartos, n_cozinhas, n_banheiros, valor } = req.body;
            const atualizado = await ImovelRepository.atualizar(id, {
                nomeAlojamento: nome_alojamento || imovel.Nome_Alojamento,
                nQuartos: n_quartos ? Number(n_quartos) : imovel.N_Quartos,
                nCozinhas: n_cozinhas ? Number(n_cozinhas) : imovel.N_Cozinhas,
                nBanheiros: n_banheiros ? Number(n_banheiros) : imovel.N_Banheiros,
                valor: valor ? Number(valor) : imovel.Valor
            });

            return res.json({ mensagem: 'Alojamento atualizado!', imovel: atualizado });
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },

    async excluirAnuncio(req, res) {
        try {
            const { id } = req.params;
            const imovel = await ImovelRepository.buscarPorId(id);

            if (!imovel) {
                return res.status(404).json({ erro: 'Alojamento não encontrado.' });
            }

            if (imovel.ID_Usuario !== req.usuarioId) {
                return res.status(403).json({ erro: 'Sem permissão para excluir este anúncio.' });
            }

            await ImovelRepository.excluir(id);
            return res.json({ mensagem: 'Alojamento excluído com sucesso.' });
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    }
};

module.exports = imovelController;