const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function verificarToken(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const [tipo, token] = cabecera.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'Token requerido'));
  }

  try {
    req.cuenta = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    next();
  } catch (error) {
    next(new AppError(401, 'Token inválido o expirado'));
  }
}

module.exports = verificarToken;