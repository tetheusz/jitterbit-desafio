/**
 * test.js - Script de teste para verificar todos os endpoints da API
 */
const http = require('http');

const BASE = 'http://localhost:3000';

function request(method, path, body) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method,
            headers: { 'Content-Type': 'application/json' },
        };
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => (data += chunk));
            res.on('end', () => {
                resolve({ status: res.statusCode, body: JSON.parse(data) });
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function runTests() {
    console.log('=== TESTE 1: POST /order (Criar pedido) ===');
    const r1 = await request('POST', '/order', {
        numeroPedido: 'v10089016vdb',
        valorTotal: 10000,
        dataCriacao: '2023-07-19T12:24:11.5299601+00:00',
        items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }],
    });
    console.log('Status:', r1.status, '| Body:', JSON.stringify(r1.body, null, 2));

    console.log('\n=== TESTE 2: GET /order/v10089016vdb (Obter por ID) ===');
    const r2 = await request('GET', '/order/v10089016vdb');
    console.log('Status:', r2.status, '| Body:', JSON.stringify(r2.body, null, 2));

    console.log('\n=== TESTE 3: GET /order/list (Listar todos) ===');
    const r3 = await request('GET', '/order/list');
    console.log('Status:', r3.status, '| Body:', JSON.stringify(r3.body, null, 2));

    console.log('\n=== TESTE 4: PUT /order/v10089016vdb (Atualizar) ===');
    const r4 = await request('PUT', '/order/v10089016vdb', {
        numeroPedido: 'v10089016vdb',
        valorTotal: 25000,
        dataCriacao: '2023-08-01T10:00:00.000Z',
        items: [
            { idItem: '2434', quantidadeItem: 3, valorItem: 5000 },
            { idItem: '9999', quantidadeItem: 2, valorItem: 5000 },
        ],
    });
    console.log('Status:', r4.status, '| Body:', JSON.stringify(r4.body, null, 2));

    console.log('\n=== TESTE 5: GET /order/v10089016vdb (Verificar atualização) ===');
    const r5 = await request('GET', '/order/v10089016vdb');
    console.log('Status:', r5.status, '| Body:', JSON.stringify(r5.body, null, 2));

    console.log('\n=== TESTE 6: DELETE /order/v10089016vdb (Deletar) ===');
    const r6 = await request('DELETE', '/order/v10089016vdb');
    console.log('Status:', r6.status, '| Body:', JSON.stringify(r6.body, null, 2));

    console.log('\n=== TESTE 7: GET /order/v10089016vdb (Confirmar exclusão - 404) ===');
    const r7 = await request('GET', '/order/v10089016vdb');
    console.log('Status:', r7.status, '| Body:', JSON.stringify(r7.body, null, 2));

    console.log('\n=== TESTE 8: POST /order (Dados inválidos - 400) ===');
    const r8 = await request('POST', '/order', { numeroPedido: 'test' });
    console.log('Status:', r8.status, '| Body:', JSON.stringify(r8.body, null, 2));

    console.log('\n=== TESTE 9: POST /order duplicado (409) ===');
    await request('POST', '/order', {
        numeroPedido: 'dup-test',
        valorTotal: 100,
        dataCriacao: '2023-07-19T12:00:00Z',
        items: [{ idItem: '1', quantidadeItem: 1, valorItem: 100 }],
    });
    const r9 = await request('POST', '/order', {
        numeroPedido: 'dup-test',
        valorTotal: 100,
        dataCriacao: '2023-07-19T12:00:00Z',
        items: [{ idItem: '1', quantidadeItem: 1, valorItem: 100 }],
    });
    console.log('Status:', r9.status, '| Body:', JSON.stringify(r9.body, null, 2));

    // cleanup
    await request('DELETE', '/order/dup-test');

    console.log('\n✅ Todos os testes concluídos!');
}

runTests().catch(console.error);
