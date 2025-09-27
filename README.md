# 💣 Campo Minado - AI Implementations Showcase

Este repositório apresenta **10 diferentes implementações do jogo Campo Minado (Minesweeper)** criadas por diversos agentes de inteligência artificial. Cada implementação demonstra diferentes abordagens, estilos de código e funcionalidades, oferecendo uma perspectiva única sobre como diferentes IAs interpretam e implementam o mesmo projeto.

## 🤖 Agentes de IA Participantes

| Agente | Pasta | Características Principais |
|--------|-------|----------------------------|
| **Claude Sonnet 3.5** | `claudesonnet35/` | Interface clean com emojis, timer e contador de minas |
| **Claude Sonnet 3.7** | `claudesonnet37/` | Versão aprimorada com melhor UX |
| **Claude Sonnet 4** | `claudesonnet4/` | Implementação mais robusta e otimizada |
| **Gemini 2.5 Pro** | `gemini25-pro/` | Foco em performance e algoritmos eficientes |
| **GPT-4.1** | `gpt41/` | Implementação modular com `minesweeper.js` |
| **GPT-4o** | `gpt4o/` | Interface moderna e responsiva |
| **GPT-5** | `gpt5/` | **Implementação mais completa** com múltiplas dificuldades, temas, acessibilidade e código modular |
| **GPT-5 Codex** | `gpt5-codex/` | Versão otimizada para performance |
| **GPT-5 Mini** | `gpt5-mini/` | Implementação minimalista e eficiente |
| **Grok CodeFast 1** | `grockcodefast1/` | Desenvolvimento rápido com foco em simplicidade |

## 🎮 Como Jogar

### Regras Básicas
1. **Objetivo**: Revelar todas as células sem minas
2. **Clique esquerdo**: Revela uma célula
3. **Clique direito**: Marca/desmarca bandeira
4. **Números**: Indicam quantas minas estão nas células adjacentes
5. **Primeira jogada**: Sempre segura (minas são colocadas após o primeiro clique)

### Controles Comuns
- **Enter/Espaço**: Revelar célula (quando suportado)
- **Setas**: Navegar pelo tabuleiro (quando suportado)
- **F**: Alternar bandeira (em algumas implementações)

## 🚀 Como Executar

### Pré-requisitos
- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Não requer instalação adicional

### Execução
1. Clone este repositório:
   ```bash
   git clone https://github.com/seu-usuario/campo-minado-ai.git
   cd campo-minado-ai
   ```

2. Navegue até a pasta do agente desejado:
   ```bash
   cd claudesonnet35/  # ou qualquer outra pasta
   ```

3. Abra o arquivo `index.html` no navegador:
   - Duplo clique no arquivo
   - Ou use um servidor local:
     ```bash
     python -m http.server 8000  # Python 3
     # ou
     npx serve .  # Node.js
     ```

## 📊 Comparação de Funcionalidades

| Funcionalidade | GPT-5 | Claude 3.5 | Gemini 2.5 | GPT-4o | Outras |
|----------------|-------|------------|------------|--------|---------|
| **Múltiplas Dificuldades** | ✅ | ✅ | ✅ | ✅ | ⚡ |
| **Timer** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Contador de Minas** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Primeiro Clique Seguro** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Salvamento de Recordes** | ✅ | ❌ | ❌ | ⚡ | ❌ |
| **Temas (Claro/Escuro)** | ✅ | ❌ | ❌ | ⚡ | ❌ |
| **Acessibilidade (ARIA)** | ✅ | ⚡ | ⚡ | ⚡ | ❌ |
| **Atalhos de Teclado** | ✅ | ⚡ | ⚡ | ⚡ | ⚡ |
| **Chord (Clique Médio)** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Código Modular** | ✅ | ✅ | ✅ | ✅ | ⚡ |

**Legenda**: ✅ Completo | ⚡ Parcial | ❌ Não implementado

## 🏆 Destaques por Implementação

### 🥇 GPT-5 - A Mais Completa
**Pasta**: `gpt5/`
- **Estrutura modular** com 6 arquivos JavaScript separados
- **4 níveis de dificuldade** + modo customizado
- **Sistema de recordes** com localStorage
- **Tema claro/escuro** com persistência
- **Acessibilidade completa** com ARIA labels
- **Chord click** (clique médio para revelar vizinhos)
- **Atalhos de teclado** completos
- **Documentação detalhada**

### 🥈 Claude Sonnet 3.5 - Interface Elegante
**Pasta**: `claudesonnet35/`
- Interface limpa com **emojis expressivos**
- **Timer em tempo real**
- **Contador visual de minas**
- Código bem estruturado e legível

### 🥉 Gemini 2.5 Pro - Performance
**Pasta**: `gemini25-pro/`
- **Algoritmos otimizados** para performance
- **Flood-fill eficiente** para revelar áreas
- Foco em **velocidade de execução**

## 🎨 Estilos Visuais

Cada implementação possui seu próprio estilo visual:

- **GPT-5**: Interface moderna com suporte a temas
- **Claude**: Design minimalista e elegante
- **Gemini**: Foco na funcionalidade com visual clean
- **GPT-4 variants**: Diferentes abordagens de UI/UX
- **Grok**: Estilo rápido e direto

## 🔧 Estruturas de Código

### Abordagem Modular (GPT-5)
```
src/
├── game.js      # Lógica principal do jogo
├── ui.js        # Interface e interações
├── utils.js     # Funções utilitárias
├── storage.js   # Persistência de dados
├── styles.css   # Estilos e temas
└── tests.manual.js # Testes manuais
```

### Abordagem Simples (Maioria)
```
├── index.html   # Estrutura HTML
├── script.js    # Todo o JavaScript
└── style.css    # Estilos CSS
```

## 🧪 Características Técnicas Interessantes

### Algoritmos Implementados
- **Flood Fill**: Revelação automática de áreas vazias
- **Geração de Minas**: Diferentes estratégias de posicionamento
- **Detecção de Vitória**: Múltiplas abordagens
- **Chord Logic**: Revelação inteligente de vizinhos

### Padrões de Código
- **Event-driven**: Baseado em eventos do DOM
- **State Management**: Diferentes formas de gerenciar estado
- **Modularização**: Separação de responsabilidades
- **Performance**: Otimizações variadas

## 📱 Compatibilidade

| Navegador | Suporte | Notas |
|-----------|---------|-------|
| **Chrome 80+** | ✅ | Suporte completo |
| **Firefox 75+** | ✅ | Suporte completo |
| **Safari 13+** | ✅ | Suporte completo |
| **Edge 80+** | ✅ | Suporte completo |
| **Mobile** | ⚡ | Funciona, mas otimização varia |

## 🎯 Objetivos do Projeto

Este repositório serve como:

1. **Showcase de IA**: Demonstrar como diferentes IAs abordam o mesmo problema
2. **Estudo Comparativo**: Analisar diferentes implementações e padrões
3. **Aprendizado**: Código fonte disponível para estudo e modificação
4. **Benchmark**: Comparar performance e funcionalidades
5. **Inspiração**: Base para novos projetos e melhorias

## 🤝 Contribuições

Embora este seja um showcase de implementações de IA, contribuições são bem-vindas:

- **Bug reports**: Relate problemas encontrados
- **Melhorias**: Sugestões de otimização
- **Documentação**: Melhorias na documentação
- **Novas implementações**: Adicione versões de outras IAs

## 📝 Licença

Este projeto está sob a **Licença MIT** - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## 🏅 Ranking Pessoal (Opinião)

1. **🥇 GPT-5**: Implementação mais completa e profissional
2. **🥈 Claude Sonnet 3.5**: Melhor equilíbrio entre simplicidade e funcionalidade
3. **🥉 Gemini 2.5 Pro**: Excelente performance e algoritmos
4. **GPT-4o**: Boa interface e responsividade
5. **Demais**: Cada uma com seus pontos fortes específicos

---

**Criado por**: Diversos Agentes de IA  
**Curado por**: Walter  
**Data**: Setembro 2025

*Explore, compare, aprenda e se divirta! 🎮*