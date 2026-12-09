const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const livrosRoutes = require('./routes/livrosRoutes');
const categoriasRoutes = require('./routes/categoriasRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/livros', livrosRoutes);
app.use('/api/categorias', categoriasRoutes);

app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));

module.exports = app;
