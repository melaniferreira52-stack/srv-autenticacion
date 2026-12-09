const { peticionJson } = require('../utils/http');
const { adaptarFacebook } = require('../utils/adaptadoresPerfil');

class FacebookStrategy {
  get nombre() {
    return 'facebook';
  }

  #version() {
    return process.env.FACEBOOK_API_VERSION || 'v21.0';
  }

  #redirectUri() {
    return `${process.env.BASE_URL}/api/auth/facebook/callback`;
  }

  urlAutorizacion(state) {
    const url = new URL(`https://www.facebook.com/${this.#version()}/dialog/oauth`);
    url.search = new URLSearchParams({
      client_id: process.env.FACEBOOK_APP_ID,
      redirect_uri: this.#redirectUri(),
      response_type: 'code',
      scope: 'email,public_profile',
      state,
    }).toString();
    return url.toString();
  }

  async obtenerPerfil(codigo) {
    const base = `https://graph.facebook.com/${this.#version()}`;

    const token = await peticionJson(
      `${base}/oauth/access_token?` +
        new URLSearchParams({
          client_id: process.env.FACEBOOK_APP_ID,
          client_secret: process.env.FACEBOOK_APP_SECRET,
          redirect_uri: this.#redirectUri(),
          code: codigo,
        }).toString()
    );

    const perfil = await peticionJson(
      `${base}/me?` +
        new URLSearchParams({
          fields: 'id,name,email',
          access_token: token.access_token,
        }).toString()
    );
    return adaptarFacebook(perfil);
  }
}

module.exports = FacebookStrategy;