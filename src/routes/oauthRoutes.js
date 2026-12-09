const { Router } = require('express');
const controlador = require('../controllers/oauthController');

const router = Router();

router.get('/google', controlador.iniciar('google'));
router.get('/google/callback', controlador.callback('google'));
router.get('/facebook', controlador.iniciar('facebook'));
router.get('/facebook/callback', controlador.callback('facebook'));
router.post('/oauth/token', controlador.token);
router.get('/oauth/resultado', controlador.resultado);

module.exports = router;