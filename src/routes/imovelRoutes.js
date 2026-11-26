const express = require('express');
const router = express.Router();
const imovelController = require('../controllers/imovelController');
const comentarioController = require('../controllers/comentarioController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Rotas públicas
router.get('/imoveis', imovelController.listarCatalogo);
router.get('/imoveis/:id', imovelController.buscarDetalhes);
router.get('/imoveis/:id/comentarios', comentarioController.listarPorImovel);

// Rotas protegidas (exigem login via token JWT)
router.post('/imoveis', authMiddleware, upload.array('fotos', 5), imovelController.criarAnuncio);
router.put('/imoveis/:id', authMiddleware, imovelController.editarAnuncio);
router.delete('/imoveis/:id', authMiddleware, imovelController.excluirAnuncio);
router.post('/imoveis/:id/comentarios', authMiddleware, comentarioController.criar);

module.exports = router;