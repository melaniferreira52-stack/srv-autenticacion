const AppError = require('../utils/AppError');
const OAuthService = require('../services/oauthService');

const servicio = new OAuthService();

const iniciar = (proveedor) => async (req, res, next) => {
  try {
    res.redirect(await servicio.iniciar(proveedor));
  } catch (error) {
    next(error);
  }
};

const callback = (proveedor) => async (req, res, next) => {
  try {
    const codigo = await servicio.completar(proveedor, req.query);
    // El JWT nunca viaja en la URL: solo el código de un solo uso
    const destino = new URL(process.env.APP_REDIRECT_URL);
    destino.searchParams.set('codigo', codigo);
    res.redirect(destino.toString());
  } catch (error) {
    next(error);
  }
};

async function token(req, res, next) {
  try {
    res.json(await servicio.canjear(req.body));
  } catch (error) {
    next(error);
  }
}

function resultado(req, res, next) {
  try {
    if (typeof req.query.codigo !== 'string') {
      throw new AppError(400, 'No se recibió ningún código');
    }
    res.json({
      mensaje: 'Código recibido. Cámbialo por el token con POST /api/auth/oauth/token',
      codigo: req.query.codigo,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { iniciar, callback, token, resultado };