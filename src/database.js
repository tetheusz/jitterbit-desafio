/**
 * database.js
 * 
 * Módulo responsável pela conexão e inicialização do banco de dados SQLite.
 * Cria as tabelas 'orders' e 'items' automaticamente caso não existam.
 * As tabelas são criadas no momento do carregamento do módulo para garantir
 * que existam antes de qualquer prepared statement ser criado.
 */

const Database = require('better-sqlite3');
const path = require('path');

// Caminho do arquivo do banco de dados SQLite
const DB_PATH = path.join(__dirname, '..', 'data', 'orders.db');

// Cria a instância do banco de dados
const db = new Database(DB_PATH);

// Habilita o modo WAL para melhor performance em operações concorrentes
db.pragma('journal_mode = WAL');

// Habilita chaves estrangeiras para garantir integridade referencial
db.pragma('foreign_keys = ON');

/**
 * Inicializa as tabelas do banco de dados.
 * - Tabela 'orders': armazena os dados principais do pedido.
 * - Tabela 'items': armazena os itens de cada pedido com chave estrangeira.
 * 
 * Executada automaticamente ao carregar o módulo.
 */
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    orderId     TEXT PRIMARY KEY,
    value       REAL NOT NULL,
    creationDate TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId     TEXT NOT NULL,
    productId   INTEGER NOT NULL,
    quantity    INTEGER NOT NULL,
    price       REAL NOT NULL,
    FOREIGN KEY (orderId) REFERENCES orders(orderId) ON DELETE CASCADE
  );
`);

console.log('✅ Banco de dados inicializado com sucesso.');

// Exporta a instância do banco
module.exports = { db };

