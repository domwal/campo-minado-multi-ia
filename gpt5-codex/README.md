# Campo Minado em JavaScript

Uma implementação moderna do clássico jogo Campo Minado, construída com HTML, CSS e JavaScript puro.

## ✨ Recursos

- Três níveis de dificuldade pré-configurados (Fácil, Médio, Difícil)
- Geração de tabuleiro com garantia de primeiro clique seguro
- Contador de minas restantes com feedback visual ao exceder o limite de bandeiras
- Cronômetro automático que inicia no primeiro clique
- Marcação de bandeiras com o botão direito ou toque longo em dispositivos móveis
- Acessibilidade aprimorada com descrições por célula e avisos de status

## 🕹️ Como jogar

1. Selecione uma dificuldade e clique em **Novo jogo** (opcional — o jogo já carrega com um tabuleiro pronto).
2. Clique com o botão esquerdo para revelar uma célula.
3. Clique com o botão direito (ou longo toque) para marcar/desmarcar uma bandeira.
4. Revele todas as células seguras para vencer. Se uma mina for revelada, a partida termina.

## 🚀 Executando localmente

Nenhuma dependência adicional é necessária. Basta abrir o arquivo `index.html` em qualquer navegador moderno.

### Servindo com um servidor estático (opcional)

Usar um servidor local evita avisos de segurança em alguns navegadores. No Windows PowerShell, dentro da pasta do projeto, execute:

```powershell
python -m http.server 8080
```

Depois, acesse [http://localhost:8080](http://localhost:8080) e abra o arquivo `index.html`.

## 📁 Estrutura do projeto

```
.
├─ index.html      # Marcações e layout do aplicativo
├─ styles.css      # Estilos e tema do jogo
├─ script.js       # Lógica principal do Campo Minado
└─ README.md       # Este guia
```

## 🧪 Teste rápido

1. Inicie um jogo em **Fácil**.
2. Clique em qualquer célula — o cronômetro deverá começar em 000 e subir a cada segundo.
3. Marque e desmarque uma célula com o botão direito — o contador de minas deve ajustar imediatamente.
4. Revele todas as células para confirmar a mensagem de vitória e a marcação automática das minas restantes.

## 📄 Licença

Você é livre para usar, modificar e distribuir este projeto. Basta manter a atribuição ao compartilhar.
