'use strict';

// Funciona em Chrome, Edge e nos navegadores Android baseados em Chromium (Edge, Lemur, Quetta, Vivaldi).
const api = typeof browser !== 'undefined' ? browser : chrome;
const PAINEL = 'https://painel.smokingstore.shop/accounts#adicionar';
const NOME_COOKIE = '.ROBLOSECURITY';

const el = (id) => document.getElementById(id);
const avisar = (texto, tipo = '') => {
  const a = el('aviso');
  a.textContent = texto;
  a.className = 'aviso' + (tipo ? ' ' + tipo : '');
};

// api.cookies usa callback no Chrome/Edge e promessa no Firefox; isto aceita os dois.
function chamar(fn, arg) {
  return new Promise((resolve, reject) => {
    try {
      const r = fn(arg, (res) => {
        const e = api.runtime && api.runtime.lastError;
        e ? reject(new Error(e.message)) : resolve(res);
      });
      if (r && typeof r.then === 'function') r.then(resolve, reject);
    } catch (e) {
      reject(e);
    }
  });
}

const pegarCookie = () =>
  chamar(api.cookies.get.bind(api.cookies), { url: 'https://www.roblox.com', name: NOME_COOKIE });

let cookieAtual = '';
let copiado = false;
let sairArmado = false;

async function carregar() {
  let cookie;
  try {
    cookie = await pegarCookie();
  } catch (e) {
    avisar('Não consegui ler os cookies. Abra o roblox.com e tente de novo.', 'erro');
    return;
  }
  if (!cookie || !cookie.value) {
    avisar('Nenhuma conta conectada. Entre no roblox.com neste navegador e reabra aqui.', 'erro');
    return;
  }
  cookieAtual = cookie.value;
  el('copiar').disabled = false;
  el('sair').disabled = false;
  avisar('Conta conectada. Copie o cookie e cole no painel.', 'ok');
  mostrarConta();
}

// Mostra quem está logado, só para a pessoa conferir a conta. Usa o cookie do navegador.
async function mostrarConta() {
  try {
    const r = await fetch('https://users.roblox.com/v1/users/authenticated', { credentials: 'include' });
    if (!r.ok) return;
    const u = await r.json();
    el('conta-nome').textContent = u.displayName || u.name || 'Conta Roblox';
    el('conta-id').textContent = '@' + (u.name || '') + ' · ID ' + u.id;
    el('conta').hidden = false;
    const t = await fetch(
      'https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=' + u.id + '&size=48x48&format=Png&isCircular=false',
      { credentials: 'include' },
    );
    const d = await t.json();
    const url = d && d.data && d.data[0] && d.data[0].imageUrl;
    if (url) el('conta-foto').src = url;
  } catch (e) {
    /* sem o nome/foto a cópia funciona igual */
  }
}

async function copiar() {
  if (!cookieAtual) return;
  try {
    await navigator.clipboard.writeText(cookieAtual);
    copiado = true;
    avisar('Cookie copiado! Agora cole no painel, em Adicionar contas.', 'ok');
  } catch (e) {
    // Alguns navegadores de celular bloqueiam a cópia automática: mostra para copiar à mão.
    const campo = el('manual-campo');
    el('manual').hidden = false;
    campo.value = cookieAtual;
    campo.focus();
    campo.select();
    copiado = true; // o valor está na tela para a pessoa copiar
    avisar('Não deu para copiar sozinho. Selecione o texto abaixo e copie.', '');
  }
}

function urlDoCookie(c) {
  const dominio = c.domain.replace(/^\./, '');
  return (c.secure ? 'https://' : 'http://') + dominio + c.path;
}

function desarmarSair() {
  sairArmado = false;
  el('sair').textContent = 'Sair com segurança';
  el('sair').classList.remove('armado');
}

// Dois toques: o primeiro avisa, o segundo sai de verdade. Diálogos de popup falham em alguns navegadores.
function sairClick() {
  if (!cookieAtual) return;
  if (!sairArmado) {
    sairArmado = true;
    el('sair').classList.add('armado');
    if (copiado) {
      el('sair').textContent = 'Confirmar: sair mesmo';
      avisar('Toque de novo para confirmar a saída.', '');
    } else {
      el('sair').textContent = 'Copie o cookie primeiro! Tocar de novo sai assim mesmo';
      avisar('Você ainda não copiou o cookie. Se sair agora sem ter salvo, vai precisar entrar de novo para pegá-lo.', 'erro');
    }
    setTimeout(desarmarSair, 6000);
    return;
  }
  desarmarSair();
  sairSeguro();
}

// Sair com segurança: apaga os cookies do Roblox SÓ deste navegador. Não chama o site,
// então o cookie continua valendo e dá para entrar em outra conta sem derrubar esta.
async function sairSeguro() {
  el('sair').disabled = true;
  try {
    // O principal primeiro, para nunca ficar logado pela metade.
    await chamar(api.cookies.remove.bind(api.cookies), { url: 'https://www.roblox.com', name: NOME_COOKIE });
    const cookies = await chamar(api.cookies.getAll.bind(api.cookies), { domain: 'roblox.com' });
    for (const c of cookies) {
      await chamar(api.cookies.remove.bind(api.cookies), { url: urlDoCookie(c), name: c.name });
    }
    // Confere de verdade: só diz "pronto" se o cookie realmente saiu.
    const sobrou = await pegarCookie();
    if (sobrou && sobrou.value) {
      avisar('Não consegui sair totalmente. Tente de novo.', 'erro');
      el('sair').disabled = false;
      return;
    }
    cookieAtual = '';
    copiado = false;
    el('copiar').disabled = true;
    el('conta').hidden = true;
    el('manual').hidden = true;
    el('manual-campo').value = '';
    avisar('Pronto. Este navegador saiu da conta, e o cookie segue valendo. Já pode entrar em outra.', 'ok');
    // Recarrega a aba do Roblox, se houver, para mostrar a tela de entrada.
    try {
      const abas = await chamar(api.tabs.query.bind(api.tabs), { url: '*://*.roblox.com/*' });
      for (const t of abas) api.tabs.reload(t.id);
    } catch (e) { /* sem acesso às abas: tudo bem */ }
  } catch (e) {
    avisar('Não consegui sair agora. Tente de novo.', 'erro');
    el('sair').disabled = false;
  }
}

el('copiar').addEventListener('click', copiar);
el('sair').addEventListener('click', sairClick);
el('painel').addEventListener('click', () => {
  api.tabs ? api.tabs.create({ url: PAINEL }) : window.open(PAINEL, '_blank');
});

carregar();
