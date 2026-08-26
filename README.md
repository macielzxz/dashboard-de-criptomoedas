# Dashboard de Criptomoedas

Dashboard simples que exibe preços de criptomoedas em tempo real, usando WebSocket conectado diretamente à Binance — sem backend, sem chave de API.

## O que ele faz

- Conecta a um único WebSocket público da Binance e acompanha várias moedas ao mesmo tempo.
- Atualiza preço e variação de 24h assim que a Binance envia um novo dado (não fica fazendo requisições em loop).
- Mostra um indicador de status (`ao vivo` / `reconectando...`) e reconecta sozinho se a conexão cair.
- Dá um "flash" verde ou vermelho na linha da moeda quando o preço sobe ou desce.

## Estrutura de arquivos

```
crypto-dashboard/
├── index.html   → estrutura da página
├── style.css    → visual do dashboard
└── script.js    → conexão com o WebSocket e atualização dos preços
```

## Como rodar

1. Baixe os três arquivos e coloque na mesma pasta.
2. Abra o `index.html` no navegador (duplo clique já funciona).
3. Os preços começam a atualizar sozinhos em poucos segundos.

Não precisa de servidor, instalação ou chave de API — o navegador se conecta direto à Binance.

## Moedas acompanhadas

Por padrão: Bitcoin (BTC), Ethereum (ETH), BNB, Solana (SOL), XRP e Cardano (ADA), todas cotadas em USDT.

Para adicionar ou remover moedas, edite a lista `MOEDAS` no início do `script.js`:

```javascript
const MOEDAS = [
  { par: 'btcusdt', nome: 'Bitcoin', simbolo: 'BTC' },
  // adicione outros pares aqui, no formato "moedausdt"
];
```

O `par` precisa existir na Binance (ex: `dogeusdt`, `avaxusdt`, `maticusdt`).

## Como funciona por dentro

- `montarUrlWebSocket()` monta uma única URL de stream combinado, juntando todas as moedas da lista `MOEDAS`.
- `socket.onmessage` recebe cada atualização e chama `atualizarLinha()`, que troca o texto do preço e da variação na tela.
- `socket.onclose` dispara `conectar()` de novo após 3 segundos, garantindo reconexão automática.
- `precosAnteriores` guarda o último preço de cada moeda só para decidir se o flash deve ser verde (subiu) ou vermelho (desceu).

## Trocando para polling (requisição periódica) em vez de WebSocket

Se em algum momento for preciso usar uma API que não oferece WebSocket (como a CoinGecko, por exemplo), o WebSocket em `script.js` pode ser trocado por um `setInterval` chamando `fetch()` a cada alguns segundos. A lógica de atualizar o DOM (`atualizarLinha`, o flash, o status) continua a mesma — muda só de onde o dado vem.

## Limitações conhecidas

- Depende da API pública da Binance estar disponível; se ela sair do ar, o dashboard fica tentando reconectar.
- Não guarda histórico de preços — mostra sempre o valor mais recente.
- Pensado para rodar localmente ou em qualquer hospedagem estática simples (não precisa de backend).
