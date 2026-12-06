# Entrega V1.38 → V1.39

## Alterações

A faixa de resgates foi movida para um menu de 44 px mínimos no cabeçalho existente. Os mesmos botões, handlers e modais de confirmação continuam em uso. Menu fecha por Escape ou toque fora; não fecha no focusout, evitando perda de cliques em WebKit. Em telas estreitas, o ícone tem nome acessível e as moedas podem truncar visualmente valores longos sem sobreposição.

Em 844×390, a árvore começa em y=96 (antes 154) e tem 286 px (antes 228): +58 px / +25,4%. Cabeçalho permanece 44 px. Retrato tem árvore acima do painel do talento; mapa/combate mantêm a regra anterior de paisagem. O bloqueio de orientação é dispensado apenas em Talentos, resgates e configurações.

## Chefes

O motor usa uma lista ordenada por `at`, consumida por cursor `spawned` a cada update. O cálculo usa metade do tempo entre início da batalha e última entrada comum. Não depende de mortes. Apenas o `at` dos chefes muda; a lista é reordenada, sem inserir ou remover entradas. Regras 37 mantidas; nova agenda 10 distingue checkpoints da agenda 9.

| Fase | Chefe | Entrada | Último comum | Percentual | Comuns posteriores |
|---|---|---:|---:|---:|---:|
| 5 | Biofilme-Mãe | 20 s | 40 s | 50% | 52 |
| 10 | Célula-Fábrica | 22,5 s | 45 s | 50% | 158 |
| 16 | Colosso Fúngico | 25 s | 50 s | 50% | 466 |
| 22 | Colônia Alfa | 25 s | 50 s | 50% | 1041 |

Os mesmos horários se aplicam ao modo normal e severo. Checkpoints anteriores continuam nos horários antigos. Atributos, habilidades, quantidades, recompensas, progressão e Endless permanecem iguais.

## Evidências e limites

`auditoria/v139/tests.txt`: 136 testes aprovados. `bosses.json`: oito combinações fase/modo, coexistência, spawns posteriores, um único chefe, retomada após spawn, bloqueio de vitória com inimigos ou fragmentação pendentes e vitória final sem duplicação. `preservation.json`: 244 arquivos de runtime idênticos; seis arquivos alterados/adicionados. Nenhuma arte ou dado de balanceamento modificado.

`browser139.json`: verificações automatizadas de Chromium, Firefox e WebKit em 844×390, 390×844, 320×640, 568×320 e desktop 1440×900. Capturas antes/depois e menu. Confirmações dos três resgates executadas em perfis sintéticos, orientação alternada, áreas de toque e limites da viewport verificados. Não houve teste em aparelho físico.

ZIP de auditoria contém código da versão, evidências, documentação e testes, sem caches, dependências, saves pessoais ou versões anteriores completas. Status final de commit, push, deployment e teste online será registrado em `PUBLICACAO-V1.39.json` no pacote após a publicação.
