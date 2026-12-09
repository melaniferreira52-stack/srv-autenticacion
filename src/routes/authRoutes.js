const { Router } = require('express');
const controlador = require('../controllers/authController');
const verificarToken = require('../middleware/auth');

const router = Router();

router.post('/registro', controlador.registro);
router.post('/verificar', controlador.verificar);
router.post('/reenviar-verificacion', controlador.reenviar);
router.post('/login', controlador.login);
router.get('/perfil', verificarToken, controlador.perfil);

module.exports = router;