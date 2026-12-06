# Entrega IMUnoDEF V1.34

## Comparativo

A comparação entre os anexos (1) e (2) encontrou seis campos alterados. Quatro são os valores por dificuldade em `editor_data.common_enemies.cyst`. Os outros dois repetem dano e velocidade do Normal em `stats.enemies.cyst`. Esta entrega aplica essa diferença às novas partidas da campanha.

| Atributo do Cisto microbiano blindado | V1.33 Normal | V1.34 Normal | V1.33 Severa | V1.34 Severa |
| --- | ---: | ---: | ---: | ---: |
| Dano por contato | 11 | 5 | 110 | 50 |
| Velocidade (px/s) | 45 | 30 | 90 | 60 |
| HP | 150 | 150 | 750 | 750 |
| Intervalo de ataque (s) | 1,6 | 1,6 | 1,6 | 1,6 |

Os HPs, intervalos, imunidades, agendas, recompensas e atributos dos demais inimigos permanecem. As divergências históricas do primeiro anexo continuam documentadas no [comparativo V1.33](BALANCEAMENTO-V1.33.md). O Endless permanece sob regras 31. Checkpoints V1.33 da campanha continuam sob regras 33, inclusive quando retomados.

## Validação

- 132/132 testes Node. Os novos casos validam deslocamento e ataque reais, imunidades, os dois modos, a retomada de checkpoints V1.33 e V1.34, as 22 agendas e os atributos dos outros inimigos e do Endless.
- Validação estática de 241 arquivos. A auditoria verificou os quatro arquivos alterados ou novos no runtime.
- Quatro casos no Chromium em 1366 × 768 e 568 × 320, com entrada pelo mapa na fase 11 nos dois modos. O perfil é sintético. A atualização do motor foi acelerada, a barreira foi protegida e o combate foi pausado para as capturas. O mobile foi emulado.

## Publicação

Repositório `OtavianoBarneschi/imunodef`, branch de trabalho `codex/v1.34`, produção `main`. Integração Git nativa com Cloudflare Pages `imunodef` e saída `jogo`. O ZIP contém a confirmação de SHA, deploy e validação no domínio canônico em `publicacao.json`.
