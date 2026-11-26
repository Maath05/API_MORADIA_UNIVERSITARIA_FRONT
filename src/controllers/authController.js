const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');
const { UsuarioRepository } = require('../repositories/repository');

const authController = {
    async cadastrar(req, res) {
        try {
            const { nome, cpf, email, senha, telefone, cep, logradouro, numero, complemento, bairro, cidade, estado } = req.body;

            if (!nome || !cpf || !email || !senha || !telefone) {
                return res.status(400).json({ erro: 'Preencha Nome, CPF, E-mail, Senha e Telefone.' });
            }

            const cpfLimpo = cpf.replace(/\D/g, '');
            if (cpfLimpo.length !== 11) {
                return res.status(400).json({ erro: 'CPF deve conter exatamente 11 dígitos.' });
            }

            if (await UsuarioRepository.buscarPorEmail(email)) {
                return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
            }

            if (await UsuarioRepository.buscarPorCpf(cpfLimpo)) {
                return res.status(409).json({ erro: 'Este CPF já está cadastrado.' });
            }

            const senhaHash = await bcrypt.hash(senha, 10);
            const novoUsuario = await UsuarioRepository.criar({
                nome, cpf: cpfLimpo, email, senhaHash, telefone,
                cep, logradouro, numero, complemento, bairro, cidade, estado
            });

            return res.status(201).json({ mensagem: 'Cadastro realizado com sucesso!', usuario: novoUsuario });
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },

    async login(req, res) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({ erro: 'Informe e-mail e senha.' });
            }

            const usuario = await UsuarioRepository.buscarPorEmail(email);
            if (!usuario) {
                return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
            }

            const senhaCorreta = await bcrypt.compare(senha, usuario.Senha_Hash);
            if (!senhaCorreta) {
                return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
            }

            const token = jwt.sign(
                { id: usuario.ID_Usuario, tipo: usuario.ID_Tipo_Usuario },
                authConfig.secret,
                { expiresIn: authConfig.expiresIn }
            );

            return res.json({
                mensagem: 'Login realizado com sucesso!',
                usuario: {
                    id: usuario.ID_Usuario,
                    tipo: usuario.ID_Tipo_Usuario,
                    nome: usuario.Nome,
                    email: usuario.Email
                },
                token
            });
        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    }
};

module.exports = authController;