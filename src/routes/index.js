const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const imovelRoutes = require('./imovelRoutes');

router.use(authRoutes);
router.use(imovelRoutes);

module.exports = router;