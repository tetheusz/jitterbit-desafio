# Order Management API

API REST para gerenciamento de pedidos com CRUD completo e transformação de dados.

## Tecnologias

- **Node.js** com **Express.js**
- **SQLite** (via better-sqlite3)
- **Swagger** para documentação interativa

## Instalação

```bash
npm install
```

## Executar

```bash
# Produção
npm start

# Desenvolvimento (com hot-reload)
npm run dev
```

O servidor inicia em `http://localhost:3000`.

## Documentação

Documentação interativa disponível em: `http://localhost:3000/api-docs`

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/order` | Criar um novo pedido |
| `GET` | `/order/list` | Listar todos os pedidos |
| `GET` | `/order/:orderId` | Obter pedido por ID |
| `PUT` | `/order/:orderId` | Atualizar pedido por ID |
| `DELETE` | `/order/:orderId` | Deletar pedido por ID |

## Exemplo de Uso

### Criar Pedido

```bash
curl --location 'http://localhost:3000/order' \
--header 'Content-Type: application/json' \
--data '{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}'
```

### Transformação dos Dados

A API realiza a transformação dos campos ao salvar no banco:

| Campo Entrada | Campo Banco |
|---------------|-------------|
| `numeroPedido` | `orderId` |
| `valorTotal` | `value` |
| `dataCriacao` | `creationDate` |
| `items[].idItem` | `items[].productId` |
| `items[].quantidadeItem` | `items[].quantity` |
| `items[].valorItem` | `items[].price` |

## Estrutura do Projeto

```
desafio/
├── data/                    # Banco de dados SQLite (criado automaticamente)
├── src/
│   ├── routes/
│   │   └── orderRoutes.js   # Endpoints CRUD
│   ├── utils/
│   │   └── mapper.js        # Transformação de dados
│   ├── database.js          # Conexão e inicialização do banco
│   ├── server.js            # Ponto de entrada da aplicação
│   └── swagger.js           # Configuração do Swagger
├── package.json
└── README.md
```
