# Campo Minado (JavaScript Puro)

Implementação de Campo Minado em JavaScript, HTML e CSS, sem frameworks.

## Funcionalidades
- Dificuldades: Iniciante, Intermediário, Perito e Customizada
- Geração adiada: minas só são posicionadas após o primeiro clique (primeira jogada sempre segura e área 3x3 protegida)
- Contador de tempo e minas restantes
- Registro de melhor tempo por dificuldade (localStorage)
- Marcação de bandeiras (clique direito ou tecla "F")
- Flood fill para abrir áreas vazias
- Chord (clique do meio) abre vizinhos se número de bandeiras confere
- Tema claro/escuro com persistência na sessão
- Atalhos de teclado: Setas para mover foco, Enter/Espaço revela, F bandeira
- Acessibilidade básica ARIA e foco por teclado
- Código modular e comentado

## Estrutura
```
index.html
src/
  styles.css
  utils.js
  game.js
  ui.js
  storage.js
  tests.manual.js
```

## Executar
Basta abrir `index.html` em um navegador moderno (Edge, Chrome, Firefox).

## Customização
Altere variáveis CSS em `styles.css` (ex: `--cell-size`, cores). Para limitar tamanhos máximos, ajuste atributos `min`/`max` dos inputs custom.

## Próximas Melhorias (ideias)
- Animação de pressione/solte (efeito) nos botões
- Som opcional
- Modo toque otimizado para mobile longo toque = bandeira
- Internacionalização

## Licença
Uso livre para fins educacionais.
