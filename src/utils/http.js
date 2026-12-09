const AppError = require('./AppError');

async function peticionJson(url, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(10000) });
  } catch (error) {
    throw new AppError(502, 'No se pudo comunicar con el proveedor de inicio de sesión');
  }

  let cuerpo = null;
  try {
    cuerpo = await respuesta.json();
  } catch (error) {
    cuerpo = null;
  }

  if (!respuesta.ok) {
    console.error('Respuesta de error del proveedor:', respuesta.status, cuerpo);
    throw new AppError(400, 'El proveedor rechazó la solicitud de inicio de sesión');
  }
  return cuerpo;
}

module.exports = { peticionJson };