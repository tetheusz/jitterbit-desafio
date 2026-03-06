/**
 * mapper.js
 * 
 * Módulo utilitário para transformação/mapeamento dos dados.
 * Converte os campos do JSON recebido na requisição (português)
 * para o formato armazenado no banco de dados (inglês).
 */

/**
 * Transforma o body da requisição (campos em português) para o formato
 * que será salvo no banco de dados (campos em inglês).
 * 
 * Mapeamento:
 *   numeroPedido    → orderId       (string)
 *   valorTotal      → value         (number)
 *   dataCriacao     → creationDate  (ISO string normalizado)
 *   items[].idItem          → productId (number)
 *   items[].quantidadeItem  → quantity  (number)
 *   items[].valorItem       → price     (number)
 * 
 * @param {Object} body - Corpo da requisição com campos em português
 * @returns {Object} Objeto transformado com campos em inglês
 */
function mapRequestToOrder(body) {
    const { numeroPedido, valorTotal, dataCriacao, items } = body;

    // Converte a data para formato ISO padronizado (UTC)
    const creationDate = new Date(dataCriacao).toISOString();

    // Mapeia os itens do pedido convertendo os nomes dos campos
    const mappedItems = Array.isArray(items)
        ? items.map((item) => ({
            productId: Number(item.idItem),
            quantity: Number(item.quantidadeItem),
            price: Number(item.valorItem),
        }))
        : [];

    return {
        orderId: numeroPedido,
        value: Number(valorTotal),
        creationDate,
        items: mappedItems,
    };
}

/**
 * Monta o objeto de resposta a partir dos registros do banco de dados.
 * Combina o pedido principal com seus itens associados.
 * 
 * @param {Object} order - Registro da tabela 'orders'
 * @param {Array} items  - Registros da tabela 'items' para este pedido
 * @returns {Object} Objeto formatado para resposta da API
 */
function mapOrderToResponse(order, items) {
    return {
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate,
        items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
        })),
    };
}

module.exports = { mapRequestToOrder, mapOrderToResponse };
