const emailjs = require('@emailjs/nodejs');

async function enviarVerificacion({ correo, nombre, codigo }) {
  try {
    await emailjs.send(
      process.env.EMAILJS_SERVICE_ID,
      process.env.EMAILJS_TEMPLATE_ID,
      { to_email: correo, nombre, codigo },
      {
        publicKey: process.env.EMAILJS_PUBLIC_KEY,
        privateKey: process.env.EMAILJS_PRIVATE_KEY,
      }
    );
  } catch (error) {
    console.error('Fallo al enviar el correo de verificación:', error?.text || error?.message || error);
    throw new Error('No se pudo enviar el correo');
  }
}

module.exports = { enviarVerificacion };