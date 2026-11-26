const db = require('../config/database'); // mantenha o mesmo require do seu imovelRepository.js

const comentarioController = {
    async criar(req, res) {
        try {
            const imovelId = req.params.id;
            const usuarioId = req.usuarioId;
            const nomeCliente = (req.body.nome_cliente || 'Visitante').trim();
            const nota = Number(req.body.nota);
            const texto = (req.body.texto || req.body.comentario || '').trim();

            if (!imovelId || !nota || !texto) {
                return res.status(400).json({ erro: 'Informe a nota e o comentário.' });
            }

            await db.query(
                'INSERT INTO comentarios (imovel_id, usuario_id, nome_cliente, nota, texto) VALUES (?, ?, ?, ?, ?)',
                [imovelId, usuarioId, nomeCliente, nota, texto]
            );

            return res.status(201).json({ mensagem: 'Avaliação publicada com sucesso!' });
        } catch (error) {
            console.error('Erro ao salvar avaliação:', error);
            return res.status(500).json({ erro: 'Erro interno ao salvar avaliação.' });
        }
    },

    async listarPorImovel(req, res) {
        try {
            const imovelId = req.params.id;
            const [rows] = await db.query(
                `SELECT 
                    id,
                    nome_cliente AS Nome_Cliente,
                    nota AS Nota,
                    texto AS Comentario,
                    data_avaliacao AS Data_Avaliacao
                 FROM comentarios
                 WHERE imovel_id = ?
                 ORDER BY id DESC`,
                [imovelId]
            );
            return res.json(rows);
        } catch (error) {
            console.error('Erro ao listar avaliações:', error);
            return res.status(500).json({ erro: 'Erro ao carregar avaliações.' });
        }
    }
};

module.exports = comentarioController;