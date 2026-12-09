const jwt = require('jsonwebtoken');

function crearToken(cuenta) {
  return jwt.sign(
    { id: cuenta.id, correo: cuenta.correo },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

module.exports = { crearToken };