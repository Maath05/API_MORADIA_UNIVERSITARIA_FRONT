const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const routes = require('./src/routes');

const app = express();

app.use(cors());
app.use(express.json());

// Libera as fotos enviadas e as telas do front-end
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Rotas da API
app.use('/api', routes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor Residência Fundão rodando na porta ${PORT}`);
});