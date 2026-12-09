const postgres = require('postgres');

class Database {
  static #instancia = null;
  #sql;

  constructor() {
    this.#sql = postgres(process.env.DATABASE_URL, {
      ssl: 'require',
      prepare: false,
      max: 5,
    });
  }

  static getInstance() {
    if (!Database.#instancia) {
      Database.#instancia = new Database();
    }
    return Database.#instancia;
  }

  get sql() {
    return this.#sql;
  }
}

module.exports = Database;