
# IMUnoDEF V1.41 Preview

Polimento visual da V1.40 no worktree da branch teste. A direção Tecido em camadas mantém as artes aprovadas e separa cenário, barreira, inimigos e projéteis com gradação, sombras e contornos localizados.

- Batalha: recuo e pulso no emissor, rastros discretos, impactos diferenciados, menos textos e barras comuns sob carga, habilidades mais transparentes e retrato com vida própria para o chefe. O HUD de toque ocupa uma faixa menor.
- Interface: Como Jogar com três cenas ilustradas e referência recolhível, rota da campanha visível, níveis e confirmação de compra em Talentos, amostra de disparo e comparação no Arsenal, resumo da tentativa e acabamento do Endless, pausa e configurações.
- A configuração atual de Talentos mantém as compras independentes. O mapa, a simulação, o RNG, o balanceamento, a agenda, os recursos, os arquivos de arte e o formato de save são os da V1.40.
- Somente na prévia, o cliente usa recordes de Endless no navegador. O middleware bloqueia o ranking antes do handler de D1. O arquivo de configuração do Cloudflare e as migrações permanecem na revisão-base.

## Validação local

- 136 testes automatizados aprovados, incluindo o bloqueio na borda e as regressões de regras, economia, perfil e checkpoints. A checagem estática validou 254 arquivos.
- Comparação em Chromium a 1920×1080 e a 844×390 com toque emulado. Na Fase 1, disparos e impactos reais. Na Fase 5, Biofilme-Mãe e Febre com 68 inimigos; a fixture elevou a integridade para manter a cena reproduzível. A V1.40 e a prévia concordaram em HP, RNG, inimigos, eliminações e recargas.
- A 1366×768, navegação pela campanha, três ilustrações da ajuda, compra e reload de Talentos, comparação de Arsenal, vitória, derrota e Endless local. Em retrato 390×844, Talentos e ajuda aberta. Em paisagem 844×390, campo de 782×342, mira e disparo por toque. Sem erros de página ou falhas de carregamento registradas.
- Em 75 intervalos de um cenário controlado da Fase 5, ambas as versões tiveram mediana de 16,7 ms. O P95 do intervalo foi 33,4 ms nas duas amostras desktop e 16,8 ms nas duas amostras mobile emuladas. A checagem é curta e cobre o mesmo cenário em Chromium. Aparelhos físicos e sessões prolongadas demandam avaliação própria.
