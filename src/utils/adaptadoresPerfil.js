function adaptarGoogle(perfil) {
  return {
    proveedor: 'google',
    uid: String(perfil.sub),
    correo: perfil.email_verified ? perfil.email : null,
    nombre: perfil.name || perfil.email,
  };
}

function adaptarFacebook(perfil) {
  return {
    proveedor: 'facebook',
    uid: String(perfil.id),
    correo: perfil.email || null,
    nombre: perfil.name || perfil.email || 'Usuario',
  };
}

module.exports = { adaptarGoogle, adaptarFacebook };