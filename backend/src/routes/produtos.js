const { Router } = require('express');
const db = require('../database');
const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM produtos');
    res.status(200).json(rows);
  } catch (erro) {
    console.error('Erro ao buscar produtos:', erro);
    res.status(500).json({ mensagem: 'Erro ao buscar produtos.' });
  }
});

module.exports = router;