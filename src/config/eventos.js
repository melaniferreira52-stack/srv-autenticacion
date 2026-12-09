const Publicador = require('../utils/Publicador');
const { enviarVerificacion } = require('../services/correoService');

const eventos = new Publicador();

eventos.suscribir('verificacion.solicitada', enviarVerificacion);

module.exports = eventos;