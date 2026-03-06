/**
 * server.js
 * 
 * Ponto de entrada principal da API de gerenciamento de pedidos.
 * Configura o Express, middleware, rotas e inicializa o banco de dados.
 */

const express = require('express');
const swaggerUi = require('swagger-ui-express');
// O módulo database.js inicializa as tabelas automaticamente ao ser importado
require('./database');
const orderRoutes = require('./routes/orderRoutes');
const swaggerSpec = require('./swagger');

// Inicializa o aplicativo Express
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// Middleware
// ============================================================

// Habilita o parsing de JSON no body das requisições
app.use(express.json());

// Log simples das requisições (útil para desenvolvimento)
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ============================================================
// Rotas
// ============================================================

// Documentação da API via Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas de pedidos
app.use('/order', orderRoutes);

// Rota raiz - informações da API
app.get('/', (req, res) => {
    res.status(200).json({
        name: 'Order Management API',
        version: '1.0.0',
        description: 'API REST para gerenciamento de pedidos',
        endpoints: {
            'POST /order': 'Criar um novo pedido',
            'GET /order/list': 'Listar todos os pedidos',
            'GET /order/:orderId': 'Obter um pedido pelo ID',
            'PUT /order/:orderId': 'Atualizar um pedido pelo ID',
            'DELETE /order/:orderId': 'Deletar um pedido pelo ID',
        },
        documentation: 'http://localhost:3000/api-docs',
    });
});

// ============================================================
// Tratamento de Erros Global
// ============================================================

// Rota não encontrada (404)
app.use((req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        message: `A rota ${req.method} ${req.url} não existe nesta API.`,
    });
});

// Middleware de erro global (500)
app.use((err, req, res, next) => {
    console.error('Erro não tratado:', err.stack);
    res.status(500).json({
        error: 'Erro interno do servidor',
        message: 'Ocorreu um erro inesperado. Tente novamente mais tarde.',
    });
});

// ============================================================
// Inicialização
// ============================================================

// Inicia o servidor (o banco de dados já foi inicializado ao carregar o módulo)
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📚 Documentação Swagger: http://localhost:${PORT}/api-docs\n`);
});
