require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rotaProdutos = require('./routes/produtos');
const rotaVendas   = require('./routes/vendas');
const app = express();

app.use(cors());
app.use(express.json());
app.use('/produtos', rotaProdutos);
app.use('/vendas', rotaVendas);
app.get('/', (req, res) => {
  res.json({ mensagem: 'Servidor de Vendas rodando!' });
});

// --- INICIA O SERVIDOR ---
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`✅ Servidor rodando na porta ${PORT}`);
  console.log(`   Acesse: http://localhost:${PORT}`);
});