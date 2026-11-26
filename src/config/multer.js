const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Aponta para backend/uploads
        cb(null, path.resolve(__dirname, '..', '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        // Gera um nome único com timestamp e remove espaços do nome original
        const nomeLimpo = file.originalname.replace(/\s+/g, '-');
        cb(null, `${Date.now()}-${nomeLimpo}`);
    }
});

const fileFilter = (req, file, cb) => {
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
    
    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Formato de arquivo inválido. Envie apenas JPG, PNG ou WEBP.'), false);
    }
};

module.exports = {
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Limite máximo de 5MB por foto
    }
};