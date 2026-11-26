require('dotenv').config();

module.exports = {
    secret: process.env.JWT_SECRET || 'residencia-fundao-chave-secreta-dev',
    expiresIn: '7d' // O token de login expira em 7 dias
};