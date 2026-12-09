const AppError = require('../utils/AppError');
const GoogleStrategy = require('./GoogleStrategy');
const FacebookStrategy = require('./FacebookStrategy');

const ESTRATEGIAS = {
  google: GoogleStrategy,
  facebook: FacebookStrategy,
};

function crearEstrategia(proveedor) {
  const Clase = ESTRATEGIAS[proveedor];
  if (!Clase) throw new AppError(404, 'Proveedor no soportado');
  return new Clase();
}

module.exports = { crearEstrategia };