const Database = require('../config/db');
const Cuenta = require('../models/Cuenta');

class OAuthRepository {
  #sql = Database.getInstance().sql;

  async guardarState(state, proveedor) {
    await this.#sql`DELETE FROM authentication.oauth_state WHERE expira_en < NOW()`;
    await this.#sql`
      INSERT INTO authentication.oauth_state (state, proveedor, expira_en)
      VALUES (${state}, ${proveedor}, NOW() + INTERVAL '10 minutes')`;
  }

  // Se borra al usarlo: solo sirve una vez
  async consumirState(state, proveedor) {
    const filas = await this.#sql`
      DELETE FROM authentication.oauth_state
      WHERE state = ${state} AND proveedor = ${proveedor} AND expira_en > NOW()
      RETURNING state`;
    return filas.length > 0;
  }

  async buscarCuentaPorIdentidad(proveedor, uid) {
    const filas = await this.#sql`
      SELECT c.*
      FROM authentication.cuenta c
      JOIN authentication.identidad_proveedor i ON i.cuenta_id = c.id
      WHERE i.proveedor = ${proveedor} AND i.proveedor_uid = ${uid}`;
    return filas.length > 0 ? new Cuenta(filas[0], true) : null;
  }

  async crearCuentaVerificada(correo, nombre) {
    const filas = await this.#sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${correo}, ${nombre}, NULL, true)
      RETURNING id`;
    return filas[0].id;
  }

  // Si la cuenta no estaba verificada, se anula su contraseña
  async vincularYVerificar(cuentaId) {
    await this.#sql`
      UPDATE authentication.cuenta
      SET password_hash = CASE WHEN verificada THEN password_hash ELSE NULL END,
          verificada = true
      WHERE id = ${cuentaId}`;
  }

  async vincularIdentidad(cuentaId, proveedor, uid) {
    await this.#sql`
      INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_uid)
      VALUES (${cuentaId}, ${proveedor}, ${uid})
      ON CONFLICT (proveedor, proveedor_uid) DO NOTHING`;
  }

  async guardarCodigo(cuentaId, codigoHash) {
    await this.#sql`
      INSERT INTO authentication.codigo_oauth (cuenta_id, codigo_hash, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, NOW() + INTERVAL '5 minutes')`;
  }

  // Marca el código como usado y devuelve la cuenta, en una sola operación
  async consumirCodigo(codigoHash) {
    const filas = await this.#sql`
      UPDATE authentication.codigo_oauth
      SET usado = true
      WHERE codigo_hash = ${codigoHash} AND usado = false AND expira_en > NOW()
      RETURNING cuenta_id`;
    return filas.length > 0 ? filas[0].cuenta_id : null;
  }
}

module.exports = OAuthRepository;