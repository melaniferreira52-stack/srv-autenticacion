const AuthService = require('../services/authService');

const servicio = new AuthService();

async function registro(req, res, next) {
  try {
    res.status(201).json(await servicio.registrar(req.body));
  } catch (error) {
    next(error);
  }
}

async function verificar(req, res, next) {
  try {
    res.json(await servicio.verificar(req.body));
  } catch (error) {
    next(error);
  }
}

async function reenviar(req, res, next) {
  try {
    res.json(await servicio.reenviar(req.body));
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    res.json(await servicio.login(req.body));
  } catch (error) {
    next(error);
  }
}

async function perfil(req, res, next) {
  try {
    res.json(await servicio.perfil(req.cuenta.id));
  } catch (error) {
    next(error);
  }
}

module.exports = { registro, verificar, reenviar, login, perfil };