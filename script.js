// Lista de moedas que vamos acompanhar (pares contra USDT na Binance)
const MOEDAS = [
  { par: 'btcusdt', nome: 'Bitcoin', simbolo: 'BTC' },
  { par: 'ethusdt', nome: 'Ethereum', simbolo: 'ETH' },
  { par: 'bnbusdt', nome: 'BNB', simbolo: 'BNB' },
  { par: 'solusdt', nome: 'Solana', simbolo: 'SOL' },
  { par: 'xrpusdt', nome: 'XRP', simbolo: 'XRP' },
  { par: 'adausdt', nome: 'Cardano', simbolo: 'ADA' },
];

const listEl = document.getElementById('coin-list');
const dotEl = document.getElementById('dot');
const statusTextEl = document.getElementById('status-text');
const lastUpdateEl = document.getElementById('last-update');

// Guarda o preço anterior de cada moeda, para saber se subiu ou desceu
const precosAnteriores = {};

// Monta a URL do stream combinado: um único WebSocket recebendo várias moedas
function montarUrlWebSocket() {
  const streams = MOEDAS.map(m => `${m.par}@ticker`).join('/');
  return `wss://stream.binance.com:9443/stream?streams=${streams}`;
}

// Cria a estrutura inicial da lista (com "carregando...") antes do primeiro dado chegar
function criarListaInicial() {
  listEl.innerHTML = '';
  MOEDAS.forEach(moeda => {
    const li = document.createElement('li');
    li.id = `linha-${moeda.par}`;

    li.innerHTML = `
      <div class="coin-name">
        <span class="coin-symbol">${moeda.simbolo}</span>
        <span class="coin-pair">${moeda.nome}</span>
      </div>
      <span class="coin-price" id="preco-${moeda.par}">carregando...</span>
      <span class="coin-change" id="variacao-${moeda.par}">--</span>
    `;

    listEl.appendChild(li);
  });
}

// Atualiza uma linha da tabela com os dados recebidos do WebSocket
function atualizarLinha(dados) {
  const par = dados.s.toLowerCase();
  const precoAtual = parseFloat(dados.c);
  const variacaoPercentual = parseFloat(dados.P);

  const linha = document.getElementById(`linha-${par}`);
  const precoEl = document.getElementById(`preco-${par}`);
  const variacaoEl = document.getElementById(`variacao-${par}`);

  if (!linha || !precoEl || !variacaoEl) return;

  const precoAnterior = precosAnteriores[par];

  // Formata o preço com 2 casas decimais (ou mais, se o valor for pequeno)
  const casasDecimais = precoAtual < 1 ? 4 : 2;
  precoEl.textContent = precoAtual.toLocaleString('pt-BR', {
    minimumFractionDigits: casasDecimais,
    maximumFractionDigits: casasDecimais
  });

  variacaoEl.textContent = (variacaoPercentual >= 0 ? '+' : '') + variacaoPercentual.toFixed(2) + '%';
  variacaoEl.className = 'coin-change ' + (variacaoPercentual >= 0 ? 'up' : 'down');

  // Efeito visual rápido de "piscada" quando o preço muda de direção
  if (precoAnterior !== undefined && precoAtual !== precoAnterior) {
    const classeFlash = precoAtual > precoAnterior ? 'flash-up' : 'flash-down';
    linha.classList.remove('flash-up', 'flash-down');
    void linha.offsetWidth; // força o navegador a "reiniciar" a animação
    linha.classList.add(classeFlash);
    setTimeout(() => linha.classList.remove(classeFlash), 600);
  }

  precosAnteriores[par] = precoAtual;

  lastUpdateEl.textContent = 'última atualização: ' + new Date().toLocaleTimeString('pt-BR');
}

function atualizarStatus(conectado) {
  if (conectado) {
    dotEl.className = 'dot connected';
    statusTextEl.textContent = 'ao vivo';
  } else {
    dotEl.className = 'dot disconnected';
    statusTextEl.textContent = 'reconectando...';
  }
}

let socket;
let tentativaReconexao;

function conectar() {
  socket = new WebSocket(montarUrlWebSocket());

  socket.onopen = () => {
    atualizarStatus(true);
    clearTimeout(tentativaReconexao);
  };

  socket.onmessage = (evento) => {
    const mensagem = JSON.parse(evento.data);
    if (mensagem.data) {
      atualizarLinha(mensagem.data);
    }
  };

  socket.onerror = () => {
    socket.close();
  };

  socket.onclose = () => {
    atualizarStatus(false);
    // Tenta reconectar automaticamente após 3 segundos
    tentativaReconexao = setTimeout(conectar, 3000);
  };
}

criarListaInicial();
conectar();