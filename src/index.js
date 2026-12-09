require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { rutaNoEncontrada, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const oauthRoutes = require('./routes/oauthRoutes');


const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'Microservicio de autenticación activo' });
});

app.use('/api/auth', authRoutes);
app.use('/api/auth', oauthRoutes);

app.use(rutaNoEncontrada);
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Autenticación en puerto ${PORT}`));