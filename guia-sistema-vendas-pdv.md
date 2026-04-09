# 🛒 Guia Completo: Sistema de Vendas e PDV
### Node.js + React + MySQL — Do Zero ao Funcionando!

> 📚 **Para quem é este guia?** Para estudantes de Análise e Desenvolvimento de Sistemas que estão começando a desenvolver sistemas web. Vamos explicar cada etapa com calma, como se estivéssemos em sala de aula!

---

## 📋 O que vamos construir?

Um **sistema básico de PDV (Ponto de Venda)** com:

- Lista de produtos vindos do banco de dados
- Carrinho de compras funcional (adicionar e remover itens)
- Cálculo automático de subtotal e total
- Finalização da venda com baixa no estoque
- Backend com Node.js respondendo as requisições do React

---

## 🗺️ Visão Geral do Sistema

Antes de codar, entenda o **fluxo**:

```
[USUÁRIO no Navegador]
        ↓
[REACT (Frontend)] → faz uma requisição HTTP (tipo: "me dê os produtos!")
        ↓
[NODE.JS + EXPRESS (Backend)] → recebe o pedido e consulta o banco
        ↓
[MYSQL (Banco de Dados)] → retorna os dados
        ↓
[NODE.JS] → manda os dados em formato JSON
        ↓
[REACT] → exibe os dados na tela para o usuário
```

> 💡 **JSON** é um formato de texto para trocar dados entre sistemas. Parece um dicionário do Python ou um objeto do JavaScript. Exemplo: `{ "nome": "Caneta", "preco": 2.50 }`

---

## 📁 PARTE 1 — Estrutura de Pastas

Vamos organizar o projeto em duas pastas principais: uma para o **backend** e outra para o **frontend**.

```
sistema-vendas/
│
├── backend/                  ← Aqui fica o Node.js
│   ├── node_modules/         ← Bibliotecas instaladas (não mexer!)
│   ├── src/
│   │   ├── database.js       ← Configuração da conexão com MySQL
│   │   ├── routes/
│   │   │   ├── produtos.js   ← Rota para listar produtos
│   │   │   └── vendas.js     ← Rota para criar vendas
│   │   └── server.js         ← Arquivo principal do servidor
│   ├── package.json          ← Lista de dependências do projeto
│   └── .env                  ← Variáveis de ambiente (senha do banco, etc.)
│
└── frontend/                 ← Aqui fica o React
    ├── node_modules/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── ListaProdutos.jsx   ← Componente que mostra os produtos
    │   │   └── Carrinho.jsx        ← Componente do carrinho de compras
    │   ├── App.jsx                 ← Componente principal
    │   ├── App.css                 ← Estilos do App
    │   └── index.js                ← Ponto de entrada do React
    └── package.json
```

> 📁 **Por que separar backend e frontend?** Para organização! Cada parte tem sua responsabilidade. O backend cuida dos dados, o frontend cuida da tela.

---

## 🗄️ PARTE 2 — Banco de Dados (MySQL)

### 2.1 — Criando o banco

Abra o MySQL Workbench (ou qualquer cliente MySQL) e execute:

```sql
-- Cria o banco de dados
CREATE DATABASE sistema_vendas;

-- Seleciona o banco para usar
USE sistema_vendas;
```

### 2.2 — Tabela de Produtos

```sql
CREATE TABLE produtos (
    id       INT AUTO_INCREMENT PRIMARY KEY, -- Número único de cada produto
    nome     VARCHAR(100) NOT NULL,           -- Nome do produto
    preco    DECIMAL(10, 2) NOT NULL,         -- Preço com 2 casas decimais (ex: 9.99)
    estoque  INT NOT NULL DEFAULT 0           -- Quantidade disponível em estoque
);
```

> 🔑 **PRIMARY KEY** = chave primária. É o identificador único de cada linha da tabela. O `AUTO_INCREMENT` faz o banco gerar esse número automaticamente (1, 2, 3...).

### 2.3 — Tabela de Vendas

```sql
CREATE TABLE vendas (
    id           INT AUTO_INCREMENT PRIMARY KEY, -- ID único da venda
    data_venda   DATETIME NOT NULL DEFAULT NOW(), -- Data e hora da venda
    total        DECIMAL(10, 2) NOT NULL          -- Valor total da venda
);
```

### 2.4 — Tabela de Itens da Venda

```sql
CREATE TABLE itens_venda (
    id          INT AUTO_INCREMENT PRIMARY KEY, -- ID único do item
    venda_id    INT NOT NULL,                   -- Qual venda pertence
    produto_id  INT NOT NULL,                   -- Qual produto foi vendido
    quantidade  INT NOT NULL,                   -- Quantas unidades
    preco_unit  DECIMAL(10, 2) NOT NULL,        -- Preço no momento da venda

    -- Relacionamentos: conecta com as outras tabelas
    FOREIGN KEY (venda_id)   REFERENCES vendas(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);
```

> 🔗 **FOREIGN KEY** (Chave Estrangeira) = é como uma "referência". O campo `venda_id` em `itens_venda` aponta para o `id` da tabela `vendas`. Isso garante que você não cadastre um item para uma venda que não existe!

### 2.5 — Inserindo produtos para teste

```sql
INSERT INTO produtos (nome, preco, estoque) VALUES
('Caneta Azul',    2.50,  50),
('Caderno 96fls',  15.90, 30),
('Borracha',       1.20,  100),
('Lápis HB',       0.90,  80),
('Régua 30cm',     3.50,  40);
```

### 2.6 — Visualizando o relacionamento

```
produtos (id, nome, preco, estoque)
    ↑
    | produto_id
itens_venda (id, venda_id, produto_id, quantidade, preco_unit)
    |
    | venda_id
    ↓
vendas (id, data_venda, total)
```

---

## ⚙️ PARTE 3 — Backend com Node.js

### 3.1 — Criando o projeto

No terminal, dentro da pasta `backend`:

```bash
# Inicia um projeto Node.js (cria o package.json)
npm init -y

# Instala as dependências necessárias
npm install express mysql2 cors dotenv

# Instala o nodemon como ferramenta de desenvolvimento
# (reinicia o servidor automaticamente quando você salva um arquivo)
npm install --save-dev nodemon
```

> 📦 **O que cada pacote faz?**
> - **express**: framework para criar o servidor web e as rotas
> - **mysql2**: permite conectar ao MySQL
> - **cors**: permite que o React (que roda em outra porta) acesse o backend
> - **dotenv**: carrega variáveis de ambiente do arquivo `.env`
> - **nodemon**: reinicia o servidor automaticamente durante o desenvolvimento

### 3.2 — Arquivo .env

Crie o arquivo `backend/.env`:

```env
# Dados de conexão com o banco de dados
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=sistema_vendas

# Porta onde o servidor vai rodar
PORT=3001
```

> 🔒 **Por que usar .env?** Para não deixar senhas diretamente no código! Se você publicar o código no GitHub, suas senhas ficam escondidas.

### 3.3 — Configurando o package.json

Abra o `backend/package.json` e adicione os scripts:

```json
{
  "name": "backend",
  "version": "1.0.0",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "mysql2": "^3.2.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

### 3.4 — Conexão com o Banco: `src/database.js`

```javascript
// database.js — Responsável por conectar ao MySQL

// Carrega as variáveis do arquivo .env
require('dotenv').config();

// Importa o pacote mysql2
const mysql = require('mysql2');

// Cria um "pool" de conexões com o banco
// Pool = um conjunto de conexões reutilizáveis (mais eficiente)
const pool = mysql.createPool({
  host:     process.env.DB_HOST,     // Endereço do servidor MySQL
  user:     process.env.DB_USER,     // Usuário do banco
  password: process.env.DB_PASSWORD, // Senha do banco
  database: process.env.DB_NAME,     // Nome do banco de dados
});

// Converte o pool para usar Promises (async/await)
// Promises facilitam trabalhar com operações assíncronas (que levam tempo)
const db = pool.promise();

// Exporta a conexão para usar em outros arquivos
module.exports = db;
```

> ⏳ **O que é assíncrono?** Quando você consulta o banco de dados, leva um tempo (milissegundos). Com `async/await`, seu código "espera" a resposta sem travar tudo. É como pedir uma pizza: você não fica parado esperando, faz outras coisas e pega quando estiver pronta.

### 3.5 — Rota de Produtos: `src/routes/produtos.js`

```javascript
// produtos.js — Define as rotas relacionadas a produtos

// Importa o Router do Express para criar rotas
const { Router } = require('express');

// Importa a conexão com o banco
const db = require('../database');

// Cria um "roteador" — um mini-servidor só para produtos
const router = Router();

// -------------------------------------------------------
// ROTA: GET /produtos
// Objetivo: Retornar todos os produtos do banco de dados
// -------------------------------------------------------
router.get('/', async (req, res) => {
  // 'async' porque vamos esperar a resposta do banco
  
  try {
    // Executa a consulta SQL e espera o resultado
    // O '[rows]' pega só a primeira parte do retorno (as linhas)
    const [rows] = await db.query('SELECT * FROM produtos');
    
    // Envia os produtos como resposta em formato JSON
    // O status 200 significa "OK, deu certo!"
    res.status(200).json(rows);

  } catch (erro) {
    // Se algo der errado, cai aqui
    console.error('Erro ao buscar produtos:', erro);
    
    // Status 500 = erro interno do servidor
    res.status(500).json({ mensagem: 'Erro ao buscar produtos.' });
  }
});

// Exporta o roteador para ser usado no server.js
module.exports = router;
```

### 3.6 — Rota de Vendas: `src/routes/vendas.js`

Esta é a parte mais importante do backend! Vamos explicar passo a passo:

```javascript
// vendas.js — Define as rotas de venda e faz a baixa no estoque

const { Router } = require('express');
const db = require('../database');

const router = Router();

// -------------------------------------------------------
// ROTA: POST /vendas
// Objetivo: Registrar uma nova venda no banco de dados
//
// O que o frontend vai enviar (body da requisição):
// {
//   "itens": [
//     { "produto_id": 1, "quantidade": 2, "preco_unit": 2.50 },
//     { "produto_id": 3, "quantidade": 1, "preco_unit": 1.20 }
//   ],
//   "total": 6.20
// }
// -------------------------------------------------------
router.post('/', async (req, res) => {
  
  // Pega os dados enviados pelo frontend
  const { itens, total } = req.body;

  // --- VALIDAÇÃO BÁSICA ---
  // Verifica se vieram itens e se a lista não está vazia
  if (!itens || itens.length === 0) {
    return res.status(400).json({ mensagem: 'Carrinho vazio!' });
    // Status 400 = "Bad Request" (requisição inválida)
  }

  // --- TRANSAÇÃO SQL ---
  // O que é uma transação? É um grupo de operações SQL que
  // devem ALL acontecer juntas, ou nenhuma acontece.
  //
  // Exemplo: Ao finalizar uma venda, precisamos:
  //   1. Inserir na tabela 'vendas'
  //   2. Inserir os itens na tabela 'itens_venda'
  //   3. Reduzir o estoque de cada produto
  //
  // Se a etapa 2 falhar, a transação desfaz a etapa 1 também!
  // Isso se chama "ROLLBACK" — desfazer tudo que foi feito.
  // Se tudo der certo, fazemos "COMMIT" — salvar de verdade.

  // Pega uma conexão individual do pool para a transação
  const conexao = await db.getConnection();

  try {
    // Inicia a transação (começa o "modo seguro")
    await conexao.beginTransaction();

    // PASSO 1: Verifica se todos os produtos têm estoque suficiente
    for (const item of itens) {
      const [produto] = await conexao.query(
        'SELECT estoque FROM produtos WHERE id = ?',
        [item.produto_id]
      );

      // Se o produto não foi encontrado
      if (produto.length === 0) {
        throw new Error(`Produto ID ${item.produto_id} não encontrado.`);
      }

      // Se não tem estoque suficiente
      if (produto[0].estoque < item.quantidade) {
        throw new Error(
          `Estoque insuficiente para o produto ID ${item.produto_id}. 
           Disponível: ${produto[0].estoque}, Solicitado: ${item.quantidade}`
        );
      }
    }

    // PASSO 2: Insere a venda na tabela 'vendas'
    const [resultadoVenda] = await conexao.query(
      'INSERT INTO vendas (total) VALUES (?)',
      [total]
    );

    // Pega o ID da venda que acabou de ser criada
    // (o banco gera automaticamente pelo AUTO_INCREMENT)
    const vendaId = resultadoVenda.insertId;

    // PASSO 3: Insere cada item da venda e reduz o estoque
    for (const item of itens) {
      // 3a: Insere o item na tabela 'itens_venda'
      await conexao.query(
        `INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unit)
         VALUES (?, ?, ?, ?)`,
        [vendaId, item.produto_id, item.quantidade, item.preco_unit]
      );

      // 3b: Reduz o estoque do produto
      // O SET estoque = estoque - ? é mais seguro que calcular no JavaScript
      // porque acontece direto no banco, evitando problemas se duas vendas
      // acontecerem ao mesmo tempo
      await conexao.query(
        'UPDATE produtos SET estoque = estoque - ? WHERE id = ?',
        [item.quantidade, item.produto_id]
      );
    }

    // PASSO 4: Tudo deu certo! Confirma (salva) a transação
    await conexao.commit();

    // Responde com sucesso
    res.status(201).json({
      mensagem: 'Venda finalizada com sucesso!',
      vendaId: vendaId
    });
    // Status 201 = "Created" (algo foi criado com sucesso)

  } catch (erro) {
    // Se qualquer coisa der errado, DESFAZ tudo (rollback)!
    await conexao.rollback();
    
    console.error('Erro ao finalizar venda:', erro.message);
    
    res.status(400).json({ mensagem: erro.message });

  } finally {
    // O 'finally' sempre executa, independente de erro ou sucesso
    // Devolve a conexão para o pool (importante para não vazar conexões)
    conexao.release();
  }
});

module.exports = router;
```

> 🔄 **Resumo da Transação:**
> - `beginTransaction()` → "Vou fazer várias coisas, segura tudo"
> - `commit()` → "Deu certo! Pode salvar tudo de verdade"
> - `rollback()` → "Deu errado! Cancela tudo que fiz"
> - `release()` → "Terminei, devolve a conexão"

### 3.7 — Servidor Principal: `src/server.js`

```javascript
// server.js — O coração do backend! Inicia o servidor.

// Carrega as variáveis de ambiente do .env
require('dotenv').config();

// Importa o Express
const express = require('express');

// Importa o CORS — permite que o React (porta 3000) acesse o backend (porta 3001)
const cors = require('cors');

// Importa as rotas que criamos
const rotaProdutos = require('./routes/produtos');
const rotaVendas   = require('./routes/vendas');

// Cria a aplicação Express
const app = express();

// --- CONFIGURAÇÕES (Middlewares) ---
// Middleware = código que executa antes de chegar na rota

// Habilita o CORS para qualquer origem (em produção, seria mais restrito)
app.use(cors());

// Permite que o Express entenda JSON no corpo das requisições
// Sem isso, o req.body seria undefined!
app.use(express.json());

// --- ROTAS ---
// Define que tudo que começa com /produtos vai para rotaProdutos
app.use('/produtos', rotaProdutos);

// Define que tudo que começa com /vendas vai para rotaVendas
app.use('/vendas', rotaVendas);

// --- ROTA INICIAL (apenas para testar se o servidor está no ar) ---
app.get('/', (req, res) => {
  res.json({ mensagem: 'Servidor de Vendas rodando!' });
});

// --- INICIA O SERVIDOR ---
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`✅ Servidor rodando na porta ${PORT}`);
  console.log(`   Acesse: http://localhost:${PORT}`);
});
```

### 3.8 — Testando o Backend

No terminal, dentro da pasta `backend`:

```bash
npm run dev
```

Você deve ver:
```
✅ Servidor rodando na porta 3001
   Acesse: http://localhost:3001
```

Para testar, abra o navegador e acesse `http://localhost:3001/produtos`. Você deve ver a lista de produtos em JSON!

---

## 💻 PARTE 4 — Frontend com React

### 4.1 — Criando o projeto React

No terminal, na pasta raiz `sistema-vendas`:

```bash
# Cria o projeto React
npx create-react-app frontend

# Entra na pasta
cd frontend

# Instala o axios (para fazer requisições HTTP de forma mais simples)
npm install axios
```

### 4.2 — Limpando o projeto

Substitua o conteúdo de `frontend/src/App.css` por:

```css
/* App.css — Estilos gerais do sistema */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box; /* Faz o tamanho dos elementos ser mais previsível */
}

body {
  font-family: Arial, sans-serif;
  background-color: #f0f2f5;
  color: #333;
}

/* Cabeçalho da página */
.cabecalho {
  background-color: #2c3e50;
  color: white;
  padding: 15px 20px;
  text-align: center;
  font-size: 1.5rem;
}

/* Layout principal: lado a lado */
.container-principal {
  display: flex;       /* Coloca os filhos lado a lado */
  gap: 20px;          /* Espaço entre eles */
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;     /* Centraliza na página */
}

/* Lista de produtos ocupa 60% da tela */
.secao-produtos {
  flex: 3;
}

/* Carrinho ocupa 40% da tela */
.secao-carrinho {
  flex: 2;
}

/* Títulos das seções */
.secao-produtos h2,
.secao-carrinho h2 {
  margin-bottom: 15px;
  color: #2c3e50;
  border-bottom: 2px solid #2c3e50;
  padding-bottom: 8px;
}

/* Grade de produtos */
.grade-produtos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 15px;
}

/* Card de cada produto */
.card-produto {
  background: white;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  text-align: center;
}

.card-produto h3 {
  font-size: 1rem;
  margin-bottom: 8px;
}

.card-produto .preco {
  font-size: 1.2rem;
  font-weight: bold;
  color: #27ae60;
  margin-bottom: 5px;
}

.card-produto .estoque {
  font-size: 0.85rem;
  color: #888;
  margin-bottom: 10px;
}

.card-produto .estoque.sem-estoque {
  color: #e74c3c;
  font-weight: bold;
}

/* Botão de adicionar ao carrinho */
.btn-adicionar {
  background-color: #27ae60;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  width: 100%;
  font-size: 0.9rem;
}

.btn-adicionar:hover {
  background-color: #219a52;
}

.btn-adicionar:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

/* Carrinho */
.box-carrinho {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  position: sticky; /* Fica fixo enquanto você scrolla a página */
  top: 20px;
}

/* Mensagem de carrinho vazio */
.carrinho-vazio {
  text-align: center;
  color: #888;
  padding: 20px;
  font-style: italic;
}

/* Item dentro do carrinho */
.item-carrinho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
  gap: 10px;
}

.item-carrinho .nome-item {
  flex: 1;
  font-size: 0.9rem;
}

/* Controles de quantidade (- número +) */
.controles-quantidade {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-quantidade {
  background-color: #ecf0f1;
  border: 1px solid #bdc3c7;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
}

.btn-quantidade:hover {
  background-color: #dfe6e9;
}

.subtotal-item {
  font-size: 0.9rem;
  font-weight: bold;
  min-width: 60px;
  text-align: right;
}

/* Área do total */
.area-total {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 2px solid #2c3e50;
}

.linha-total {
  display: flex;
  justify-content: space-between;
  font-size: 1.2rem;
  font-weight: bold;
  color: #2c3e50;
}

/* Botão de finalizar venda */
.btn-finalizar {
  background-color: #2980b9;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  width: 100%;
  font-size: 1rem;
  margin-top: 15px;
  font-weight: bold;
}

.btn-finalizar:hover {
  background-color: #2471a3;
}

.btn-finalizar:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

/* Mensagens de feedback */
.mensagem-sucesso {
  background-color: #d5f5e3;
  color: #27ae60;
  padding: 10px;
  border-radius: 5px;
  margin-top: 10px;
  text-align: center;
}

.mensagem-erro {
  background-color: #fde8e8;
  color: #e74c3c;
  padding: 10px;
  border-radius: 5px;
  margin-top: 10px;
  text-align: center;
}

/* Loading */
.carregando {
  text-align: center;
  padding: 40px;
  color: #888;
  font-size: 1.1rem;
}
```

### 4.3 — Componente de Lista de Produtos: `src/components/ListaProdutos.jsx`

```jsx
// ListaProdutos.jsx — Exibe os produtos disponíveis para venda

// Importa o React (necessário para usar JSX)
import React from 'react';

// Este componente recebe duas "props" (propriedades):
// - produtos: a lista de produtos vinda do banco de dados
// - aoAdicionarAoCarrinho: função que será chamada quando clicar em "Adicionar"
function ListaProdutos({ produtos, aoAdicionarAoCarrinho }) {
  
  return (
    <div className="secao-produtos">
      <h2>🛍️ Produtos Disponíveis</h2>

      {/* grade-produtos = layout em grade (tipo uma grelha) */}
      <div className="grade-produtos">
        
        {/* 
          .map() percorre cada produto do array e retorna um elemento visual.
          É como um "para cada produto, crie um card".
          O 'key' é obrigatório no React para identificar cada elemento da lista.
        */}
        {produtos.map(produto => (
          <div key={produto.id} className="card-produto">
            
            {/* Nome do produto */}
            <h3>{produto.nome}</h3>
            
            {/* 
              toFixed(2) formata o número com 2 casas decimais
              Exemplo: 2.5 vira "2.50"
            */}
            <p className="preco">
              R$ {parseFloat(produto.preco).toFixed(2)}
            </p>
            
            {/* Mostra o estoque com cor diferente se estiver zerado */}
            <p className={`estoque ${produto.estoque === 0 ? 'sem-estoque' : ''}`}>
              {produto.estoque > 0
                ? `Estoque: ${produto.estoque}`
                : 'Sem estoque'
              }
            </p>
            
            {/* 
              Botão de adicionar ao carrinho.
              disabled={produto.estoque === 0} desabilita o botão se não tiver estoque.
              onClick chama a função passada pela prop, enviando o produto como argumento.
            */}
            <button
              className="btn-adicionar"
              disabled={produto.estoque === 0}
              onClick={() => aoAdicionarAoCarrinho(produto)}
            >
              {produto.estoque === 0 ? 'Sem estoque' : '+ Adicionar'}
            </button>

          </div>
        ))}

      </div>
    </div>
  );
}

export default ListaProdutos;
```

### 4.4 — Componente do Carrinho: `src/components/Carrinho.jsx`

```jsx
// Carrinho.jsx — Exibe os itens do carrinho e permite finalizar a venda

import React from 'react';

// Props que este componente recebe:
// - itens: array com os itens do carrinho
// - aoRemoverDoCarrinho: função para remover (ou reduzir) um item
// - aoFinalizarVenda: função chamada ao clicar em "Finalizar Venda"
// - mensagem: mensagem de sucesso ou erro após finalizar
// - finalizando: booleano que indica se a venda está sendo processada
function Carrinho({ itens, aoRemoverDoCarrinho, aoAdicionarAoCarrinho, aoFinalizarVenda, mensagem, finalizando }) {

  // Calcula o total geral do carrinho
  // .reduce() percorre o array e vai acumulando um valor
  // Para cada item, soma: (preço unitário × quantidade) ao acumulador
  const total = itens.reduce((acumulador, item) => {
    return acumulador + (item.preco * item.quantidade);
  }, 0); // O '0' é o valor inicial do acumulador

  return (
    <div className="secao-carrinho">
      <h2>🛒 Carrinho</h2>

      <div className="box-carrinho">
        
        {/* 
          Renderização condicional:
          Se não tiver itens, mostra mensagem. Se tiver, mostra a lista.
          O operador ternário funciona assim: condição ? seVerdade : seFalso
        */}
        {itens.length === 0 ? (
          <p className="carrinho-vazio">Carrinho vazio. Adicione produtos!</p>
        ) : (
          <>
            {/* Lista de itens do carrinho */}
            {itens.map(item => (
              <div key={item.id} className="item-carrinho">
                
                {/* Nome do produto */}
                <span className="nome-item">{item.nome}</span>
                
                {/* Controles: botão de remover, quantidade, botão de adicionar */}
                <div className="controles-quantidade">
                  
                  {/* 
                    Botão de diminuir (-):
                    Chama aoRemoverDoCarrinho passando o ID do produto.
                    Se a quantidade for 1, vai remover o item completamente.
                    Se for mais de 1, vai diminuir a quantidade.
                  */}
                  <button
                    className="btn-quantidade"
                    onClick={() => aoRemoverDoCarrinho(item.id)}
                  >
                    −
                  </button>
                  
                  {/* Quantidade atual */}
                  <span>{item.quantidade}</span>
                  
                  {/* Botão de aumentar (+) */}
                  <button
                    className="btn-quantidade"
                    onClick={() => aoAdicionarAoCarrinho(item)}
                  >
                    +
                  </button>

                </div>
                
                {/* Subtotal do item: preço × quantidade */}
                <span className="subtotal-item">
                  R$ {(item.preco * item.quantidade).toFixed(2)}
                </span>

              </div>
            ))}

            {/* Total geral */}
            <div className="area-total">
              <div className="linha-total">
                <span>Total:</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>

              {/* 
                Botão de finalizar venda.
                disabled={finalizando} desabilita enquanto a requisição está sendo feita
                para evitar cliques duplos acidentais.
              */}
              <button
                className="btn-finalizar"
                onClick={aoFinalizarVenda}
                disabled={finalizando}
              >
                {finalizando ? 'Processando...' : '✅ Finalizar Venda'}
              </button>

            </div>
          </>
        )}

        {/* Mensagem de retorno (sucesso ou erro) */}
        {mensagem && (
          <p className={mensagem.tipo === 'sucesso' ? 'mensagem-sucesso' : 'mensagem-erro'}>
            {mensagem.texto}
          </p>
        )}

      </div>
    </div>
  );
}

export default Carrinho;
```

### 4.5 — Componente Principal: `src/App.jsx`

Este é o "cérebro" do frontend. Aqui ficam os estados e a lógica principal:

```jsx
// App.jsx — Componente principal: conecta tudo junto

import React, { useState, useEffect } from 'react';
import axios from 'axios';                       // Para fazer requisições HTTP
import ListaProdutos from './components/ListaProdutos';
import Carrinho from './components/Carrinho';
import './App.css';

// URL base do backend — tudo vai começar com isso
const API_URL = 'http://localhost:3001';

function App() {

  // =====================================================
  // ESTADOS (useState)
  // Estados são variáveis especiais do React.
  // Quando um estado muda, o componente se redesenha automaticamente.
  // Sintaxe: const [valor, funcaoParaMudar] = useState(valorInicial);
  // =====================================================

  // Lista de produtos vinda do banco de dados
  const [produtos, setProdutos] = useState([]);

  // Itens que estão no carrinho
  const [carrinho, setCarrinho] = useState([]);

  // Mensagem de feedback (sucesso ou erro)
  const [mensagem, setMensagem] = useState(null);

  // Controla se está carregando os produtos
  const [carregando, setCarregando] = useState(true);

  // Controla se a venda está sendo finalizada (para desabilitar o botão)
  const [finalizando, setFinalizando] = useState(false);


  // =====================================================
  // useEffect — Executa código quando o componente carrega
  // É como o "onLoad" do JavaScript puro.
  // O array vazio [] significa: execute apenas uma vez, quando a página abrir.
  // =====================================================
  useEffect(() => {
    buscarProdutos();
  }, []); // [] = dependências. Vazio = executa só uma vez


  // =====================================================
  // FUNÇÃO: Buscar produtos do backend
  // =====================================================
  async function buscarProdutos() {
    try {
      setCarregando(true);
      
      // Faz uma requisição GET para http://localhost:3001/produtos
      const resposta = await axios.get(`${API_URL}/produtos`);
      
      // resposta.data contém o JSON retornado pelo backend
      setProdutos(resposta.data);

    } catch (erro) {
      console.error('Erro ao buscar produtos:', erro);
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar produtos. Verifique se o servidor está rodando.' });
    } finally {
      setCarregando(false);
    }
  }


  // =====================================================
  // FUNÇÃO: Adicionar produto ao carrinho
  // =====================================================
  function adicionarAoCarrinho(produto) {
    
    // Verifica se o produto já está no carrinho
    // .find() procura no array e retorna o item encontrado (ou undefined)
    const itemExistente = carrinho.find(item => item.id === produto.id);

    if (itemExistente) {
      // PRODUTO JÁ ESTÁ NO CARRINHO → apenas aumenta a quantidade

      // .map() percorre o carrinho e retorna um novo array modificado
      // Para o item com o mesmo ID, aumenta a quantidade. Os outros ficam igual.
      setCarrinho(carrinho.map(item =>
        item.id === produto.id
          ? { ...item, quantidade: item.quantidade + 1 }
          //  ^^^^^^^^^^^
          // O spread (...item) copia todas as propriedades do item
          // e sobrescreve apenas o 'quantidade' com o novo valor
          : item // Outros itens ficam iguais
      ));

    } else {
      // PRODUTO NOVO NO CARRINHO → adiciona com quantidade 1

      // [...carrinho, novoItem] cria um novo array com todos os itens
      // anteriores mais o novo
      setCarrinho([...carrinho, { ...produto, quantidade: 1 }]);
    }
  }


  // =====================================================
  // FUNÇÃO: Remover produto do carrinho (ou reduzir quantidade)
  // =====================================================
  function removerDoCarrinho(produtoId) {
    
    // Encontra o item no carrinho
    const item = carrinho.find(i => i.id === produtoId);

    if (!item) return; // Segurança: se não encontrar, não faz nada

    if (item.quantidade > 1) {
      // SE QUANTIDADE > 1 → apenas diminui a quantidade

      setCarrinho(carrinho.map(i =>
        i.id === produtoId
          ? { ...i, quantidade: i.quantidade - 1 }
          : i
      ));

    } else {
      // SE QUANTIDADE = 1 → remove o item completamente do carrinho

      // .filter() retorna apenas os itens que passam na condição
      // Aqui: retorna todos os itens EXCETO o que tem o produtoId
      setCarrinho(carrinho.filter(i => i.id !== produtoId));
    }
  }


  // =====================================================
  // FUNÇÃO: Finalizar a venda
  // =====================================================
  async function finalizarVenda() {
    
    if (carrinho.length === 0) return; // Não faz nada se carrinho vazio

    setFinalizando(true);
    setMensagem(null); // Limpa mensagens antigas

    // Calcula o total
    const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);

    // Monta o objeto que será enviado para o backend
    const dadosDaVenda = {
      itens: carrinho.map(item => ({
        produto_id: item.id,
        quantidade: item.quantidade,
        preco_unit: item.preco
      })),
      total: total
    };

    try {
      // Faz uma requisição POST para http://localhost:3001/vendas
      // O segundo argumento é o "body" da requisição (os dados)
      const resposta = await axios.post(`${API_URL}/vendas`, dadosDaVenda);

      // VENDA FINALIZADA COM SUCESSO!
      setMensagem({
        tipo: 'sucesso',
        texto: `✅ ${resposta.data.mensagem} (ID: ${resposta.data.vendaId})`
      });

      // Limpa o carrinho
      setCarrinho([]);

      // Recarrega os produtos para atualizar o estoque na tela
      buscarProdutos();

    } catch (erro) {
      // Se o backend retornar um erro (ex: estoque insuficiente)
      const mensagemErro = erro.response?.data?.mensagem || 'Erro ao finalizar venda.';
      // erro.response?.data?.mensagem usa "optional chaining" (?.)
      // É uma forma segura de acessar propriedades que podem não existir
      
      setMensagem({ tipo: 'erro', texto: `❌ ${mensagemErro}` });
    } finally {
      setFinalizando(false);
    }
  }


  // =====================================================
  // RENDERIZAÇÃO — O que aparece na tela
  // =====================================================
  return (
    <div>
      
      {/* Cabeçalho */}
      <header className="cabecalho">
        🏪 Sistema de Vendas — PDV
      </header>

      {/* Conteúdo principal */}
      <main className="container-principal">

        {/* Se estiver carregando, mostra mensagem */}
        {carregando ? (
          <p className="carregando">⏳ Carregando produtos...</p>
        ) : (
          <>
            {/* Lista de produtos */}
            <ListaProdutos
              produtos={produtos}
              aoAdicionarAoCarrinho={adicionarAoCarrinho}
            />

            {/* Carrinho */}
            <Carrinho
              itens={carrinho}
              aoRemoverDoCarrinho={removerDoCarrinho}
              aoAdicionarAoCarrinho={adicionarAoCarrinho}
              aoFinalizarVenda={finalizarVenda}
              mensagem={mensagem}
              finalizando={finalizando}
            />
          </>
        )}

      </main>
    </div>
  );
}

export default App;
```

---

## 🔄 PARTE 5 — Integração Frontend ↔ Backend

### 5.1 — Como funciona a comunicação?

```
REACT (porta 3000)                    NODE.JS (porta 3001)
      |                                       |
      | GET http://localhost:3001/produtos    |
      |-------------------------------------->|
      |                                       | Consulta o MySQL
      |                                       | SELECT * FROM produtos
      |    [{ id:1, nome:"Caneta"... }, ...]  |
      |<--------------------------------------|
      |                                       |
      | Exibe na tela                         |
```

### 5.2 — Resumo das requisições do sistema

| Ação | Tipo | URL | O que faz |
|------|------|-----|-----------|
| Listar produtos | GET | `/produtos` | Retorna todos os produtos |
| Finalizar venda | POST | `/vendas` | Cria a venda e baixa o estoque |

### 5.3 — Rodando o sistema completo

Você vai precisar de **dois terminais abertos ao mesmo tempo**:

**Terminal 1 — Backend:**
```bash
cd sistema-vendas/backend
npm run dev
# Saída: ✅ Servidor rodando na porta 3001
```

**Terminal 2 — Frontend:**
```bash
cd sistema-vendas/frontend
npm start
# Abre automaticamente em http://localhost:3000
```

---

## ⚠️ PARTE 6 — Tratamento de Erros

### 6.1 — Erros que o sistema já trata

**Backend — estoque insuficiente:**
```javascript
// Em vendas.js, já implementado:
if (produto[0].estoque < item.quantidade) {
  throw new Error(`Estoque insuficiente para o produto ID ${item.produto_id}.`);
}
```

**Frontend — exibe a mensagem de erro:**
```jsx
// Em App.jsx, ao capturar o erro:
const mensagemErro = erro.response?.data?.mensagem || 'Erro ao finalizar venda.';
setMensagem({ tipo: 'erro', texto: `❌ ${mensagemErro}` });
```

**No CSS, o erro aparece em vermelho:**
```css
.mensagem-erro {
  background-color: #fde8e8;
  color: #e74c3c;
}
```

### 6.2 — Tabela de erros comuns

| Erro | Causa | Solução |
|------|-------|---------|
| `ECONNREFUSED` | Backend não está rodando | Execute `npm run dev` na pasta backend |
| `ER_ACCESS_DENIED_ERROR` | Senha do MySQL errada | Verifique o arquivo `.env` |
| `Cannot read property 'map'` | produtos é undefined | Verifique se o GET /produtos está funcionando |
| `CORS error` | Faltou configurar CORS | Verifique se o `app.use(cors())` está no server.js |

---

## 🧪 PARTE 7 — Simulando uma Venda Completa

Vamos testar o sistema passo a passo!

### Passo 1: Verificar o estoque inicial

```sql
SELECT * FROM produtos;
-- Resultado:
-- id | nome             | preco | estoque
-- 1  | Caneta Azul      | 2.50  | 50
-- 2  | Caderno 96fls    | 15.90 | 30
```

### Passo 2: Abrir o sistema no navegador

Acesse `http://localhost:3000`. Você deve ver os produtos na tela.

### Passo 3: Adicionar produtos ao carrinho

- Clique em "+ Adicionar" na Caneta Azul (2x)
- Clique em "+ Adicionar" no Caderno (1x)

**Carrinho deve mostrar:**
```
Caneta Azul    -  2  +    R$ 5.00
Caderno 96fls  -  1  +    R$ 15.90
─────────────────────────────────
Total:                    R$ 20.90
```

### Passo 4: Finalizar a venda

Clique em "✅ Finalizar Venda".

**O que acontece por baixo dos panos:**

1. React envia para o Node:
```json
POST /vendas
{
  "itens": [
    { "produto_id": 1, "quantidade": 2, "preco_unit": 2.50 },
    { "produto_id": 2, "quantidade": 1, "preco_unit": 15.90 }
  ],
  "total": 20.90
}
```

2. Node verifica o estoque (ok!)
3. Node inicia uma transação SQL
4. Node insere em `vendas`: `INSERT INTO vendas (total) VALUES (20.90)`
5. Node insere em `itens_venda`: 2 linhas (uma por produto)
6. Node atualiza o estoque: `UPDATE produtos SET estoque = estoque - 2 WHERE id = 1`
7. Node faz COMMIT (salva tudo)
8. Node responde: `{ mensagem: "Venda finalizada com sucesso!", vendaId: 1 }`
9. React exibe a mensagem de sucesso e limpa o carrinho

### Passo 5: Verificar o banco após a venda

```sql
-- Verifica se o estoque foi reduzido
SELECT * FROM produtos WHERE id IN (1, 2);
-- Caneta Azul: estoque era 50, agora deve ser 48
-- Caderno: estoque era 30, agora deve ser 29

-- Verifica a venda registrada
SELECT * FROM vendas;
-- id | data_venda          | total
-- 1  | 2024-01-15 10:30:00 | 20.90

-- Verifica os itens da venda
SELECT * FROM itens_venda WHERE venda_id = 1;
-- id | venda_id | produto_id | quantidade | preco_unit
-- 1  | 1        | 1          | 2          | 2.50
-- 2  | 1        | 2          | 1          | 15.90
```

---

## 📝 RESUMO FINAL — O que você aprendeu

| Conceito | Onde usamos |
|----------|-------------|
| `useState` | Guardar produtos, carrinho, mensagens |
| `useEffect` | Buscar produtos quando a página carrega |
| `props` | Passar dados entre componentes React |
| `.map()` | Exibir listas de produtos e itens do carrinho |
| `.filter()` | Remover item do carrinho |
| `.reduce()` | Calcular o total do carrinho |
| `axios.get()` | Buscar produtos do backend |
| `axios.post()` | Enviar a venda para o backend |
| `Express Router` | Organizar as rotas do backend |
| `async/await` | Lidar com operações que levam tempo |
| `try/catch` | Tratar erros |
| Transação SQL | Garantir que todas as operações do banco funcionem juntas |
| `FOREIGN KEY` | Relacionar tabelas no banco de dados |
| `CORS` | Permitir comunicação entre frontend e backend |

---

## 🚀 Próximos Passos (para quando quiser evoluir!)

1. **Autenticação**: Adicionar login para o sistema (JWT)
2. **Relatórios**: Tela de histórico de vendas
3. **Cadastro de produtos**: Formulário para adicionar novos produtos
4. **Impressão**: Gerar cupom fiscal simples
5. **Validações**: Melhorar as validações de formulário
6. **Deploy**: Publicar o sistema online (Vercel + Railway)

---

> 💬 **Dica final:** Se algo não funcionar, leia a mensagem de erro com calma. Erros têm pistas! Pesquise a mensagem de erro no Google ou Cole em alguma ferramenta de IA. Programar é resolver problemas um de cada vez. Boa sorte! 🎉
