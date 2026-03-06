/**
 * orderRoutes.js
 * 
 * Define os endpoints REST para gerenciamento de pedidos.
 * Cada rota realiza a transformação dos dados e interage com o banco SQLite.
 * 
 * Endpoints:
 *   POST   /order            - Cria um novo pedido
 *   GET    /order/list        - Lista todos os pedidos
 *   GET    /order/:orderId    - Obtém um pedido pelo ID
 *   PUT    /order/:orderId    - Atualiza um pedido pelo ID
 *   DELETE /order/:orderId    - Remove um pedido pelo ID
 */

const express = require('express');
const router = express.Router();
const { db } = require('../database');
const { mapRequestToOrder, mapOrderToResponse } = require('../utils/mapper');

// ============================================================
// Prepared Statements (otimização de performance)
// ============================================================
const insertOrder = db.prepare(
    'INSERT INTO orders (orderId, value, creationDate) VALUES (?, ?, ?)'
);
const insertItem = db.prepare(
    'INSERT INTO items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)'
);
const selectOrderById = db.prepare(
    'SELECT * FROM orders WHERE orderId = ?'
);
const selectItemsByOrderId = db.prepare(
    'SELECT * FROM items WHERE orderId = ?'
);
const selectAllOrders = db.prepare(
    'SELECT * FROM orders'
);
const updateOrder = db.prepare(
    'UPDATE orders SET value = ?, creationDate = ? WHERE orderId = ?'
);
const deleteItemsByOrderId = db.prepare(
    'DELETE FROM items WHERE orderId = ?'
);
const deleteOrder = db.prepare(
    'DELETE FROM orders WHERE orderId = ?'
);

// ============================================================
// POST /order - Criar um novo pedido
// ============================================================
/**
 * @swagger
 * /order:
 *   post:
 *     summary: Cria um novo pedido
 *     description: Recebe os dados do pedido em português, transforma para inglês e salva no banco de dados.
 *     tags: [Pedidos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - numeroPedido
 *               - valorTotal
 *               - dataCriacao
 *               - items
 *             properties:
 *               numeroPedido:
 *                 type: string
 *                 example: "v10089015vdb-01"
 *               valorTotal:
 *                 type: number
 *                 example: 10000
 *               dataCriacao:
 *                 type: string
 *                 format: date-time
 *                 example: "2023-07-19T12:24:11.5299601+00:00"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     idItem:
 *                       type: string
 *                       example: "2434"
 *                     quantidadeItem:
 *                       type: integer
 *                       example: 1
 *                     valorItem:
 *                       type: number
 *                       example: 1000
 *     responses:
 *       201:
 *         description: Pedido criado com sucesso
 *       400:
 *         description: Dados inválidos na requisição
 *       409:
 *         description: Pedido com este ID já existe
 *       500:
 *         description: Erro interno do servidor
 */
router.post('/', (req, res) => {
    try {
        // Valida os campos obrigatórios do body
        const { numeroPedido, valorTotal, dataCriacao, items } = req.body;

        if (!numeroPedido || valorTotal === undefined || !dataCriacao || !items) {
            return res.status(400).json({
                error: 'Dados inválidos',
                message: 'Os campos numeroPedido, valorTotal, dataCriacao e items são obrigatórios.',
            });
        }

        // Verifica se o pedido já existe
        const existing = selectOrderById.get(numeroPedido);
        if (existing) {
            return res.status(409).json({
                error: 'Conflito',
                message: `Pedido com ID "${numeroPedido}" já existe.`,
            });
        }

        // Transforma os dados do formato de entrada para o formato do banco
        const order = mapRequestToOrder(req.body);

        // Insere o pedido e seus itens dentro de uma transação
        const insertTransaction = db.transaction((order) => {
            insertOrder.run(order.orderId, order.value, order.creationDate);

            for (const item of order.items) {
                insertItem.run(order.orderId, item.productId, item.quantity, item.price);
            }
        });

        insertTransaction(order);

        // Retorna o pedido criado no formato transformado
        res.status(201).json({
            message: 'Pedido criado com sucesso.',
            order,
        });
    } catch (error) {
        console.error('Erro ao criar pedido:', error.message);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: 'Não foi possível criar o pedido.',
        });
    }
});

// ============================================================
// GET /order/list - Listar todos os pedidos
// ============================================================
/**
 * @swagger
 * /order/list:
 *   get:
 *     summary: Lista todos os pedidos
 *     description: Retorna uma lista com todos os pedidos e seus itens.
 *     tags: [Pedidos]
 *     responses:
 *       200:
 *         description: Lista de pedidos retornada com sucesso
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/list', (req, res) => {
    try {
        const orders = selectAllOrders.all();

        // Para cada pedido, busca seus itens e monta o objeto de resposta
        const result = orders.map((order) => {
            const items = selectItemsByOrderId.all(order.orderId);
            return mapOrderToResponse(order, items);
        });

        res.status(200).json({
            message: 'Pedidos listados com sucesso.',
            total: result.length,
            orders: result,
        });
    } catch (error) {
        console.error('Erro ao listar pedidos:', error.message);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: 'Não foi possível listar os pedidos.',
        });
    }
});

// ============================================================
// GET /order/:orderId - Obter um pedido pelo ID
// ============================================================
/**
 * @swagger
 * /order/{orderId}:
 *   get:
 *     summary: Obtém um pedido pelo ID
 *     description: Retorna os dados de um pedido específico com seus itens.
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único do pedido
 *         example: v10089015vdb-01
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *       404:
 *         description: Pedido não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;

        // Busca o pedido no banco de dados
        const order = selectOrderById.get(orderId);

        if (!order) {
            return res.status(404).json({
                error: 'Não encontrado',
                message: `Pedido com ID "${orderId}" não foi encontrado.`,
            });
        }

        // Busca os itens do pedido
        const items = selectItemsByOrderId.all(orderId);

        res.status(200).json(mapOrderToResponse(order, items));
    } catch (error) {
        console.error('Erro ao buscar pedido:', error.message);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: 'Não foi possível buscar o pedido.',
        });
    }
});

// ============================================================
// PUT /order/:orderId - Atualizar um pedido pelo ID
// ============================================================
/**
 * @swagger
 * /order/{orderId}:
 *   put:
 *     summary: Atualiza um pedido pelo ID
 *     description: Atualiza os dados de um pedido existente. Recebe o body no formato português e transforma para inglês.
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do pedido a ser atualizado
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               numeroPedido:
 *                 type: string
 *               valorTotal:
 *                 type: number
 *               dataCriacao:
 *                 type: string
 *                 format: date-time
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     idItem:
 *                       type: string
 *                     quantidadeItem:
 *                       type: integer
 *                     valorItem:
 *                       type: number
 *     responses:
 *       200:
 *         description: Pedido atualizado com sucesso
 *       400:
 *         description: Dados inválidos na requisição
 *       404:
 *         description: Pedido não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.put('/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;

        // Verifica se o pedido existe
        const existing = selectOrderById.get(orderId);
        if (!existing) {
            return res.status(404).json({
                error: 'Não encontrado',
                message: `Pedido com ID "${orderId}" não foi encontrado.`,
            });
        }

        // Valida os campos obrigatórios
        const { valorTotal, dataCriacao, items } = req.body;
        if (valorTotal === undefined || !dataCriacao || !items) {
            return res.status(400).json({
                error: 'Dados inválidos',
                message: 'Os campos valorTotal, dataCriacao e items são obrigatórios para atualização.',
            });
        }

        // Transforma os dados preservando o orderId original da URL
        const order = mapRequestToOrder({ ...req.body, numeroPedido: orderId });

        // Atualiza o pedido e seus itens dentro de uma transação
        const updateTransaction = db.transaction((order) => {
            // Atualiza os dados do pedido
            updateOrder.run(order.value, order.creationDate, order.orderId);

            // Remove os itens antigos e insere os novos
            deleteItemsByOrderId.run(order.orderId);
            for (const item of order.items) {
                insertItem.run(order.orderId, item.productId, item.quantity, item.price);
            }
        });

        updateTransaction(order);

        // Retorna o pedido atualizado
        res.status(200).json({
            message: 'Pedido atualizado com sucesso.',
            order,
        });
    } catch (error) {
        console.error('Erro ao atualizar pedido:', error.message);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: 'Não foi possível atualizar o pedido.',
        });
    }
});

// ============================================================
// DELETE /order/:orderId - Deletar um pedido pelo ID
// ============================================================
/**
 * @swagger
 * /order/{orderId}:
 *   delete:
 *     summary: Deleta um pedido pelo ID
 *     description: Remove um pedido e todos os seus itens do banco de dados.
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do pedido a ser deletado
 *     responses:
 *       200:
 *         description: Pedido deletado com sucesso
 *       404:
 *         description: Pedido não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.delete('/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;

        // Verifica se o pedido existe antes de deletar
        const existing = selectOrderById.get(orderId);
        if (!existing) {
            return res.status(404).json({
                error: 'Não encontrado',
                message: `Pedido com ID "${orderId}" não foi encontrado.`,
            });
        }

        // Deleta o pedido e seus itens dentro de uma transação
        // Os itens são deletados automaticamente pelo CASCADE, mas fazemos explicitamente por segurança
        const deleteTransaction = db.transaction((orderId) => {
            deleteItemsByOrderId.run(orderId);
            deleteOrder.run(orderId);
        });

        deleteTransaction(orderId);

        res.status(200).json({
            message: `Pedido "${orderId}" deletado com sucesso.`,
        });
    } catch (error) {
        console.error('Erro ao deletar pedido:', error.message);
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: 'Não foi possível deletar o pedido.',
        });
    }
});

module.exports = router;
