const { validarId, validarCorreo, validarPassword, textoObligatorio, acumularErrores } = require('../utils/validaciones');
const { hashPassword } = require('../utils/seguridad');

class Cuenta {
  #id = null;
  #correo;
  #nombre;
  #passwordHash = null;
  #verificada = false;

  // desdeBD = true: se reconstruye una cuenta ya guardada, sin volver a validar
  constructor(datos = {}, desdeBD = false) {
    if (desdeBD) {
      this.#id = datos.id;
      this.#correo = datos.correo;
      this.#nombre = datos.nombre;
      this.#passwordHash = datos.password_hash;
      this.#verificada = datos.verificada;
      return;
    }
    acumularErrores([
      () => { this.correo = datos.correo; },
      () => { this.nombre = datos.nombre; },
      () => { this.password = datos.password; },
    ]);
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = validarId(valor); }

  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = validarCorreo(valor); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = textoObligatorio(valor, 'nombre', 100); }

  get passwordHash() { return this.#passwordHash; }
  set password(valor) { this.#passwordHash = hashPassword(validarPassword(valor)); }

  get verificada() { return this.#verificada; }

  // Nunca incluye la contraseña ni su hash
  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
    };
  }
}

module.exports = Cuenta;