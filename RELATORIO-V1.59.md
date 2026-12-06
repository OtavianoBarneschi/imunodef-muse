# IMUnoDEF V1.59 · Barreira e mapa

Publicação do tratamento visual aprovado para Pele, Intestino, Pulmões e Coração. A base é a V1.56 restaurada (`1a2c5a5`). O recorte reto atrás da Barreira dá lugar a uma sombra suave em um contorno irregular. A pulsação, a resposta aos impactos e as três texturas de integridade aparecem sobre a arte de cada arena.

No mapa, a arte de cada região ocupa também a área atrás da navegação e dos recursos. Um degradê escurece apenas o necessário para ler os controles. Os arquivos de imagem das quatro regiões são os já utilizados pelo jogo.

O mapa continua usando as regras de progresso da V1.56. O Colosso Fúngico usa a animação de referência dessa mesma versão. A alteração visual usa o Canvas 2D existente. A sombra da borda é calculada uma vez e reaproveitada. O efeito de pulsação respeita a preferência de movimento reduzido.

A preferência de revisar sugestões de design com comparativos antes e depois está em `AGENTS.md`. O comparativo desta entrega mostra a mesma cena na V1.56 e na V1.59, com seleção de região e divisão arrastável.

A validação cobre as quatro regiões no mapa e em batalha. A seleção de fase usa os controles normais do jogo. A checagem de navegador cobre Chromium em desktop e emulação móvel em Chromium e WebKit. O pacote de auditoria inclui os resultados de regressão, capturas e o comprovante da publicação.
