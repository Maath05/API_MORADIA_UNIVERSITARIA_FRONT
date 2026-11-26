const db = require('../config/database');

const UsuarioRepository = {
    async buscarPorEmail(email) {
        const [rows] = await db.execute(
            'SELECT * FROM Usuario WHERE Email = ?',
            [email]
        );
        return rows[0] || null;
    },

    async buscarPorCpf(cpf) {
        const [rows] = await db.execute(
            'SELECT * FROM Usuario WHERE CPF = ?',
            [cpf]
        );
        return rows[0] || null;
    },

    async criar(dados) {
        const {
            nome, cpf, email, senhaHash, telefone,
            cep = null, logradouro = null, numero = null,
            complemento = null, bairro = null, cidade = null, estado = null
        } = dados;

        // ID_Tipo_Usuario = 2 ('vendedor' / morador anunciante)
        const [result] = await db.execute(
            `INSERT INTO Usuario 
            (ID_Tipo_Usuario, Nome, CPF, Email, Senha_Hash, Telefone, CEP, Logradouro, Numero, Complemento, Bairro, Cidade, Estado) 
            VALUES (2, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [nome, cpf, email, senhaHash, telefone, cep, logradouro, numero, complemento, bairro, cidade, estado]
        );

        return {
            ID_Usuario: result.insertId,
            ID_Tipo_Usuario: 2,
            Nome: nome,
            Email: email,
            Telefone: telefone
        };
    }
};

const ImovelRepository = {
    async listar({ maxValor, quartos }) {
        let sql = `
            SELECT 
                a.*,
                (SELECT f.Link_Foto 
                 FROM Foto_Alojamento f 
                 WHERE f.ID_Alojamento = a.ID_Alojamento 
                 ORDER BY f.Eh_Capa DESC, f.Ordem ASC 
                 LIMIT 1) AS foto_capa
            FROM Alojamento a
            WHERE 1=1
        `;
        const params = [];

        if (maxValor) {
            sql += ' AND a.Valor <= ?';
            params.push(maxValor);
        }

        if (quartos) {
            sql += ' AND a.N_Quartos >= ?';
            params.push(quartos);
        }

        sql += ' ORDER BY a.Data_Criacao DESC';

        const [rows] = await db.execute(sql, params);
        return rows;
    },

    async buscarPorId(id) {
        const [rows] = await db.execute(
            `SELECT a.*, u.Nome AS Nome_Anunciante, u.Telefone AS Contato_Anunciante
             FROM Alojamento a
             JOIN Usuario u ON a.ID_Usuario = u.ID_Usuario
             WHERE a.ID_Alojamento = ?`,
            [id]
        );

        if (!rows[0]) return null;

        const [fotos] = await db.execute(
            `SELECT ID_Foto, Link_Foto, Eh_Capa, Ordem 
             FROM Foto_Alojamento 
             WHERE ID_Alojamento = ? 
             ORDER BY Eh_Capa DESC, Ordem ASC`,
            [id]
        );

        return {
            ...rows[0],
            fotos
        };
    },

    async criar({ usuarioId, nomeAlojamento, nQuartos, nCozinhas, nBanheiros, valor, fotos }) {
        const [result] = await db.execute(
            `INSERT INTO Alojamento (ID_Usuario, Nome_Alojamento, N_Quartos, N_Cozinhas, N_Banheiros, Valor)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [usuarioId, nomeAlojamento, nQuartos, nCozinhas, nBanheiros, valor]
        );

        const idAlojamento = result.insertId;

        if (fotos && fotos.length > 0) {
            for (let i = 0; i < fotos.length; i++) {
                await db.execute(
                    `INSERT INTO Foto_Alojamento (ID_Alojamento, Link_Foto, Eh_Capa, Ordem)
                     VALUES (?, ?, ?, ?)`,
                    [idAlojamento, fotos[i], i === 0, i + 1]
                );
            }
        }

        return this.buscarPorId(idAlojamento);
    },

    async atualizar(id, { nomeAlojamento, nQuartos, nCozinhas, nBanheiros, valor }) {
        await db.execute(
            `UPDATE Alojamento 
             SET Nome_Alojamento = ?, N_Quartos = ?, N_Cozinhas = ?, N_Banheiros = ?, Valor = ?
             WHERE ID_Alojamento = ?`,
            [nomeAlojamento, nQuartos, nCozinhas, nBanheiros, valor, id]
        );

        return this.buscarPorId(id);
    },

    async excluir(id) {
        // O ON DELETE CASCADE do seu SQL apaga automaticamente as fotos e avaliações vinculadas
        await db.execute('DELETE FROM Alojamento WHERE ID_Alojamento = ?', [id]);
    }
};

const ComentarioRepository = {
    async listarPorImovel(idAlojamento) {
        const [rows] = await db.execute(
            `SELECT * FROM Avaliacao 
             WHERE ID_Alojamento = ? 
             ORDER BY Data_Avaliacao DESC`,
            [idAlojamento]
        );
        return rows;
    },

    async criar({ idAlojamento, nomeCliente, nota, comentario }) {
        const [result] = await db.execute(
            `INSERT INTO Avaliacao (ID_Alojamento, Nome_Cliente, Nota, Comentario)
             VALUES (?, ?, ?, ?)`,
            [idAlojamento, nomeCliente || 'Visitante', nota, comentario || null]
        );

        const [rows] = await db.execute(
            'SELECT * FROM Avaliacao WHERE ID_Avaliacao = ?',
            [result.insertId]
        );
        return rows[0];
    }
};

module.exports = {
    UsuarioRepository,
    ImovelRepository,
    ComentarioRepository
};