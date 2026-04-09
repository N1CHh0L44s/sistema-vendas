const { Router } = require('express');
const db = require('../database');
const router = Router();

router.post('/', async (req, res) => {
  const { itens, total } = req.body;
  if (!itens || itens.length === 0) {
    return res.status(400).json({ mensagem: 'Carrinho vazio!' });
  }
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();
    for (const item of itens) {
      const [produto] = await conexao.query(
        'SELECT estoque FROM produtos WHERE id = ?',
        [item.produto_id]
      );
      if (produto.length === 0) {
        throw new Error(`Produto ID ${item.produto_id} não encontrado.`);
      }
      if (produto[0].estoque < item.quantidade) {
        throw new Error(
          `Estoque insuficiente para o produto ID ${item.produto_id}. 
           Disponível: ${produto[0].estoque}, Solicitado: ${item.quantidade}`
        );
      }
    }
    const [resultadoVenda] = await conexao.query(
      'INSERT INTO vendas (total) VALUES (?)',
      [total]
    );
    const vendaId = resultadoVenda.insertId;
    for (const item of itens) {
      await conexao.query(
        `INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unit)
         VALUES (?, ?, ?, ?)`,
        [vendaId, item.produto_id, item.quantidade, item.preco_unit]
      );
      await conexao.query(
        'UPDATE produtos SET estoque = estoque - ? WHERE id = ?',
        [item.quantidade, item.produto_id]
      );
    }
    await conexao.commit();
    res.status(201).json({
      mensagem: 'Venda finalizada com sucesso!',
      vendaId: vendaId
    });
  } catch (erro) {
    await conexao.rollback();
    
    console.error('Erro ao finalizar venda:', erro.message);
    
    res.status(400).json({ mensagem: erro.message });

  } finally {
    conexao.release();
  }
});

module.exports = router;