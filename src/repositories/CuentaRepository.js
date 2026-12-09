const Database = require('../config/db');
const Cuenta = require('../models/Cuenta');

class CuentaRepository {
  #sql = Database.getInstance().sql;

  async buscarPorCorreo(correo) {
    const filas = await this.#sql`
      SELECT * FROM authentication.cuenta WHERE correo = ${correo}`;
    return filas.length > 0 ? new Cuenta(filas[0], true) : null;
  }

  async buscarPorId(id) {
    const filas = await this.#sql`
      SELECT * FROM authentication.cuenta WHERE id = ${id}`;
    return filas.length > 0 ? new Cuenta(filas[0], true) : null;
  }

  async crear(cuenta) {
    const filas = await this.#sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${cuenta.correo}, ${cuenta.nombre}, ${cuenta.passwordHash}, false)
      RETURNING id`;
    return filas[0].id;
  }

  // Anula los códigos anteriores y guarda el nuevo (vence en 15 minutos)
  async guardarCodigo(cuentaId, codigoHash) {
    await this.#sql.begin(async (tx) => {
      await tx`
        UPDATE authentication.codigo_verificacion SET usado = true
        WHERE cuenta_id = ${cuentaId} AND usado = false`;
      await tx`
        INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, expira_en)
        VALUES (${cuentaId}, ${codigoHash}, NOW() + INTERVAL '15 minutes')`;
    });
  }

  async obtenerCodigoVigente(cuentaId) {
    const filas = await this.#sql`
      SELECT id, codigo_hash, intentos
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND usado = false AND expira_en > NOW()
      ORDER BY id DESC
      LIMIT 1`;
    return filas.length > 0 ? filas[0] : null;
  }

  async registrarIntentoFallido(codigoId) {
    await this.#sql`
      UPDATE authentication.codigo_verificacion
      SET intentos = intentos + 1 WHERE id = ${codigoId}`;
  }

  async confirmarVerificacion(cuentaId, codigoId) {
    await this.#sql.begin(async (tx) => {
      await tx`
        UPDATE authentication.codigo_verificacion SET usado = true WHERE id = ${codigoId}`;
      await tx`
        UPDATE authentication.cuenta SET verificada = true WHERE id = ${cuentaId}`;
    });
  }
}

module.exports = CuentaRepository;