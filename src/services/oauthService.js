const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { validarCorreo } = require('../utils/validaciones');
const { hashCodigo } = require('../utils/seguridad');
const { crearEstrategia } = require('../strategies');
const OAuthRepository = require('../repositories/OAuthRepository');
const CuentaRepository = require('../repositories/CuentaRepository');
const { crearToken } = require('./tokenService');

class OAuthService {
  #oauth = new OAuthRepository();
  #cuentas = new CuentaRepository();

  async iniciar(proveedor) {
    const estrategia = crearEstrategia(proveedor);
    const state = crypto.randomBytes(24).toString('hex');
    await this.#oauth.guardarState(state, estrategia.nombre);
    return estrategia.urlAutorizacion(state);
  }

  async completar(proveedor, consulta = {}) {
    if (consulta.error) {
      throw new AppError(400, 'El inicio de sesión fue cancelado o rechazado');
    }
    if (typeof consulta.code !== 'string' || typeof consulta.state !== 'string') {
      throw new AppError(400, 'Faltan parámetros en la respuesta del proveedor');
    }

    const estrategia = crearEstrategia(proveedor);
    const stateValido = await this.#oauth.consumirState(consulta.state, estrategia.nombre);
    if (!stateValido) throw new AppError(400, 'State inválido o vencido');

    const perfil = await estrategia.obtenerPerfil(consulta.code);
    const cuenta = await this.#resolverCuenta(perfil);

    // Código de un solo uso: el cliente lo cambia por el JWT
    const codigo = crypto.randomBytes(32).toString('hex');
    await this.#oauth.guardarCodigo(cuenta.id, hashCodigo(codigo));
    return codigo;
  }

  async #resolverCuenta(perfil) {
    if (!perfil.correo) {
      throw new AppError(400, 'El proveedor no entregó un correo verificado');
    }
    const correo = validarCorreo(perfil.correo);

    let cuenta = await this.#oauth.buscarCuentaPorIdentidad(perfil.proveedor, perfil.uid);
    if (cuenta) return cuenta;

    // Una sola cuenta por correo: si ya existe, se vincula la identidad
    cuenta = await this.#cuentas.buscarPorCorreo(correo);
    if (cuenta) {
      await this.#oauth.vincularYVerificar(cuenta.id);
    } else {
      const nombre = String(perfil.nombre || correo).slice(0, 100);
      const id = await this.#oauth.crearCuentaVerificada(correo, nombre);
      cuenta = await this.#cuentas.buscarPorId(id);
    }

    await this.#oauth.vincularIdentidad(cuenta.id, perfil.proveedor, perfil.uid);
    return cuenta;
  }

  async canjear(datos = {}) {
    const codigo = String(datos.codigo ?? '').trim();
    const mensaje = 'Código inválido, usado o vencido';
    if (!/^[0-9a-f]{64}$/.test(codigo)) throw new AppError(401, mensaje);

    const cuentaId = await this.#oauth.consumirCodigo(hashCodigo(codigo));
    if (!cuentaId) throw new AppError(401, mensaje);

    const cuenta = await this.#cuentas.buscarPorId(cuentaId);
    if (!cuenta) throw new AppError(401, mensaje);
    return { token: crearToken(cuenta), tipo: 'Bearer' };
  }
}

module.exports = OAuthService;