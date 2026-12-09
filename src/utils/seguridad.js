const crypto = require('crypto');

function hashPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

function verificarPassword(password, almacenado) {
  if (!almacenado) return false;
  const [sal, hash] = almacenado.split(':');
  const calculado = crypto.scryptSync(password, sal, 64);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && crypto.timingSafeEqual(calculado, esperado);
}

function generarCodigo() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashCodigo(codigo) {
  return crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(String(codigo))
    .digest('hex');
}

function codigosIguales(a, b) {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

module.exports = { hashPassword, verificarPassword, generarCodigo, hashCodigo, codigosIguales };