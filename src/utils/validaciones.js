const AppError = require('./AppError');

function validarId(valor, campo = 'id') {
  const texto = String(valor);
  if (!/^[1-9]\d*$/.test(texto)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'Debe ser un entero positivo' },
    ]);
  }
  return Number(texto);
}

function textoObligatorio(valor, campo, max) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'Es obligatorio' },
    ]);
  }
  const limpio = valor.trim();
  if (limpio.length > max) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `No puede superar ${max} caracteres` },
    ]);
  }
  return limpio;
}

function textoOpcional(valor, campo, max) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    return null;
  }
  return textoObligatorio(valor, campo, max);
}

function acumularErrores(acciones) {
  const errores = [];
  for (const accion of acciones) {
    try {
      accion();
    } catch (error) {
      if (error instanceof AppError) errores.push(...error.detalles);
      else throw error;
    }
  }
  if (errores.length > 0) {
    throw new AppError(400, 'Datos inválidos', errores);
  }
}

function urlHttp(valor, campo, max) {
  const texto = textoObligatorio(valor, campo, max);
  if (!/^https?:\/\/\S+$/i.test(texto)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'Debe empezar por http:// o https://' },
    ]);
  }
  return texto;
}

function validarCorreo(valor) {
  const texto = String(valor ?? '').trim().toLowerCase();
  if (texto.length === 0 || texto.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'correo', mensaje: 'Correo no válido' },
    ]);
  }
  return texto;
}

function validarPassword(valor) {
  if (
    typeof valor !== 'string' ||
    valor.length < 8 ||
    valor.length > 100 ||
    !/[a-z]/.test(valor) ||
    !/[A-Z]/.test(valor) ||
    !/\d/.test(valor)
  ) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'password', mensaje: 'Mínimo 8 caracteres, con mayúscula, minúscula y número' },
    ]);
  }
  return valor;
}
module.exports = { validarId, textoObligatorio, textoOpcional, acumularErrores, urlHttp, validarCorreo, validarPassword };