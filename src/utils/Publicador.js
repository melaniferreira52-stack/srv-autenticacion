class Publicador {
  #suscriptores = new Map();

  suscribir(evento, manejador) {
    const lista = this.#suscriptores.get(evento) || [];
    lista.push(manejador);
    this.#suscriptores.set(evento, lista);
  }

  async emitir(evento, datos) {
    const lista = this.#suscriptores.get(evento) || [];
    return Promise.allSettled(lista.map(async (manejador) => manejador(datos)));
  }
}

module.exports = Publicador;