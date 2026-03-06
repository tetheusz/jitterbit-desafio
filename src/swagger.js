/**
 * swagger.js
 * 
 * Configuração do Swagger/OpenAPI para documentação interativa da API.
 * A documentação fica disponível em http://localhost:3000/api-docs
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Order Management API',
            version: '1.0.0',
            description: 'API REST para gerenciamento de pedidos com CRUD completo e transformação de dados.',
            contact: {
                name: 'Desafio Jitterbit',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor de desenvolvimento',
            },
        ],
    },
    // Caminho para os arquivos com anotações JSDoc do Swagger
    apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
