const { peticionJson } = require('../utils/http');
const { adaptarGoogle } = require('../utils/adaptadoresPerfil');

class GoogleStrategy {
  get nombre() {
    return 'google';
  }

  #redirectUri() {
    return `${process.env.BASE_URL}/api/auth/google/callback`;
  }

  urlAutorizacion(state) {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: this.#redirectUri(),
      response_type: 'code',
      scope: 'openid email profile',
      state,
    }).toString();
    return url.toString();
  }

  async obtenerPerfil(codigo) {
    const token = await peticionJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: codigo,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: this.#redirectUri(),
        grant_type: 'authorization_code',
      }),
    });

    const perfil = await peticionJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    return adaptarGoogle(perfil);
  }
}

module.exports = GoogleStrategy;