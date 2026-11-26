const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ erro: 'Token de autenticação não fornecido.' });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ erro: 'Formato de token inválido.' });
    }

    const token = parts[1];

    try {
        const decoded = jwt.verify(token, authConfig.secret);
        req.usuarioId = decoded.id;
        req.usuarioTipo = decoded.tipo;
        return next();
    } catch (error) {
        return res.status(401).json({ erro: 'Token inválido ou expirado.' });
    }
}

module.exports = authMiddleware;