# Smoking Delivery - Cookie (extensão)

Extensão para pegar o cookie (`.ROBLOSECURITY`) da conta do Roblox e colar no painel do
Smoking Delivery. Feita principalmente para quem usa o **celular**, onde copiar o cookie à mão é difícil.

Tem dois botões:

- **Copiar cookie**: copia o cookie da conta que está logada no navegador.
- **Sair com segurança**: desconecta a conta **só deste navegador**, sem avisar o Roblox.
  Assim o cookie continua valendo no painel e dá para entrar em outra conta na sequência.
  **Nunca** use o "Sair" do próprio Roblox: ele derruba o cookie.

Ela **não** usa o botão de sair do Roblox, não manda o cookie para lugar nenhum e só lê a conta
que já está aberta no navegador.

## Como usar

1. Entre na conta no `roblox.com`, pelo mesmo navegador.
2. Abra a extensão e toque em **Copiar cookie**.
3. Toque em **Abrir o painel para colar** e cole em **Contas → Adicionar contas**.
4. Para trocar de conta, toque em **Sair com segurança**, entre na próxima e repita.

## Instalar

### Celular (Android)

O Chrome do Android **não** instala extensões. Use o **Microsoft Edge** (o principal), ou como
alternativa o **Lemur Browser**, o **Quetta** ou o **Vivaldi** (versão recente).

1. Baixe o arquivo `extensao-smoking.zip` e descompacte numa pasta.
2. No navegador escolhido, abra a página de extensões e ligue o **Modo do desenvolvedor**.
3. Escolha **Carregar sem compactação** (ou "Load unpacked") e aponte para a pasta.

> **iPhone / iPad:** provavelmente **não funciona**. O iOS bloqueia a API de cookies que a extensão
> usa, e o único navegador com extensões (Orion, da Kagi) instala só pela loja do Chrome, onde a nossa
> não está publicada. No iPhone, pegue o cookie **pelo computador** e cole no painel (ou peça ajuda no
> nosso Discord).

### Computador (Chrome, Edge, Brave)

1. Descompacte o `extensao-smoking.zip` numa pasta.
2. Abra `chrome://extensions` (ou `edge://extensions`).
3. Ligue o **Modo do desenvolvedor** e clique em **Carregar sem compactação**, apontando para a pasta.

## Arquivos

- `manifest.json`: permissões (`cookies` e acesso a `roblox.com`).
- `popup.html`, `popup.css`, `popup.js`: a telinha e a lógica.
- `icones/`: ícones 16, 48 e 128.
