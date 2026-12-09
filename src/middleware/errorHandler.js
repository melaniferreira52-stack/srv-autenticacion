const AppError = require('../utils/AppError');

function rutaNoEncontrada(req, res, next) {
  next(new AppError(404, 'Ruta no encontrada'));
}

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido', detalles: [] });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'Registro duplicado', detalles: [] });
  }

  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referencia inexistente', detalles: [] });
  }

  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = { rutaNoEncontrada, errorHandler };