# Auditoria de monstros e balanceamento — V1.32

Base: commit `0f48be9`, regras 31 e gerador de hordas 6. Nenhum atributo foi alterado. Valores obtidos executando `createEnemy(...,31)` e `makeWave`, não apenas lendo os valores antigos em CONFIG. Velocidade em unidades do mundo por segundo (campo de 1200×700), intervalo em segundos.

## Todos os inimigos e chefes — Normal

| Inimigo | Bioma | HP | Dano | Velocidade | Ataque / intervalo | Recompensa | Habilidade |
|---|---|---:|---:|---:|---|---|---|
| Bacilo invasor | Pele, Intestino, Pulmões, Coração | 35 | 7 | 40 | Contato / 1.15 | 1 Nutriente; 10% de 1 Antígeno | Corpo a corpo; repulsão integral; após 4 aplicações de congelamento torna-se imune |
| Vírus | Pele, Intestino, Pulmões, Coração | 75 | 9 | 55 | Contato / 1 | 1 Nutriente; 10% de 1 Antígeno | Corpo a corpo; repulsão integral; após 4 aplicações de congelamento torna-se imune |
| Bactéria | Pele, Intestino, Pulmões, Coração | 225 | 20 | 35 | Contato / 1.6 | 1 Nutriente; 10% de 1 Antígeno | Repulsão dividida por 5; após 4 aplicações de congelamento torna-se imune |
| Fungo | Pele, Intestino, Pulmões, Coração | 75 | 11 | 34 | Projétil / 2.9 | 1 Nutriente; 10% de 1 Antígeno | Projétil à distância; após 4 aplicações de congelamento torna-se imune |
| Bacilo | Pele, Intestino, Pulmões, Coração | 35 | 3 | 150 | Contato / 1.15 | 1 Nutriente; 10% de 1 Antígeno | Alta velocidade; baixa vida; após 4 aplicações de congelamento torna-se imune |
| Patógeno Refratário | Intestino, Pulmões, Coração | 115 | 10 | 50 | Contato / 1.5 | 1 Nutriente; 10% de 1 Antígeno | Imune a dano de habilidades; aceita anticorpos e barreira; após 4 aplicações de congelamento torna-se imune |
| Cisto microbiano blindado | Pulmões, Coração | 150 | 11 | 45 | Contato / 1.6 | 1 Nutriente; 10% de 1 Antígeno | Imune a Oxidação, Neutrófilos e Febre; após 4 aplicações de congelamento torna-se imune |
| Bacilo Âncora | Pulmões, Coração | 300 | 5 | 40 | Contato / 1.6 | 1 Nutriente; 10% de 1 Antígeno | Imune a repulsão; pode ser congelado; após 4 aplicações de congelamento torna-se imune |
| Biofilme-Mãe | Pele | 2500 | 30 | 40 | Contato / 1.4 | 1 Nutriente; 10% de 1 Antígeno; primeiro abate Normal: 500 Nutrientes (substitui 1) | Repulsão /40; congelamento pela metade; imune após 4 congelamentos |
| Colosso Fúngico | Intestino | 5000 | 30 | 45 | Contato / 1.4 | 1 Nutriente; 10% de 1 Antígeno; primeiro abate Normal: 1000 Nutrientes (substitui 1) | Repulsão /40; congelamento pela metade; imune após 4 congelamentos |
| Célula-Fábrica | Pulmões | 8000 | 19 | 40 | Projétil / 2.6 | 1 Nutriente; 10% de 1 Antígeno; primeiro abate Normal: 2000 Nutrientes (substitui 1) | Projétil; repulsão /40; congelamento pela metade; imune após 4 congelamentos |
| Colônia Alfa | Coração | 15000 | 40 | 55 | Projétil / 2.6 | 1 Nutriente; 10% de 1 Antígeno; primeiro abate Normal: 5000 Nutrientes (substitui 1) | Projétil; repulsão /40; congelamento pela metade; imune após 4 congelamentos; invoca 2 a cada 12 s, máximo 8 vivos e 24 no total (imp/hound) |
| Bacilo invasor (invocado) | Coração | 35 | 7 | 40 | Contato / 1.15 | 0 Nutriente; 10% de 1 Antígeno | Corpo a corpo; repulsão integral; após 4 aplicações de congelamento torna-se imune; invocado pela Colônia Alfa |
| Vírus (invocado) | Coração | 75 | 9 | 55 | Contato / 1 | 0 Nutriente; 10% de 1 Antígeno | Corpo a corpo; repulsão integral; após 4 aplicações de congelamento torna-se imune; invocado pela Colônia Alfa |

Invocados: Bacilo invasor e Vírus usam os mesmos HP/dano/velocidade do modo, mas rendem **0 Nutrientes**. A chance de Antígeno continua 10%. A Colônia Alfa invoca pares alternados a cada 12 s, até 8 vivos e 24 no total. Congelamento/atordoamento seguram a invocação. Os limites são compartilhados pela batalha; no Endless os invocados recebem a curva da geração atual.

Infecção Severa: HP ×5, dano ×10, velocidade ×2 e Nutrientes comuns ×5; intervalo de ataque e chance de Antígeno não mudam. Os quatro chefes têm linhas próprias Normal/Severa no CSV e na planilha. Recompensa de chefe especial só no primeiro abate Normal; repetidos rendem 1, Severa rende 5. Imunidades dependem da classificação (máximo 3 por fase, concedida apenas a diferença do recorde); a primeira vitória Severa concede 1 Adaptação.

Raio, parada para ataque à distância, velocidade de projétil e lista real de fases estão na tabela completa. `from` em CONFIG é legado e não determina a composição atual. Refratário já surge na fase 7 e Bacilo na 1 na composição V1.31. Todos recebem imunidade após quatro aplicações de congelamento, exceto Cisto, que já recusa a habilidade. Chefes ficam congelados pela metade do tempo e recebem repulsão /40; Bactéria recebe /5; Âncora não recebe repulsão.

## Escalonamento das 22 fases

HP, dano e velocidade de cada espécie são constantes na campanha Normal. Os campos `hpGrowth`, `speedGrowth` e `damageGrowth` valem zero. A progressão vem de quantidade, composição e chefes. A composição usa cotas por maior resto: piso(percentual × quantidade /100), distribui sobras por fração decrescente e intercala espécies nos slots existentes.

Quantidade de comuns por fase: 26, 42, 65, 95, 140, 190, 250, 325, 420, 540, 680, 850, 1050, 1300, 1600, 1950, 2350, 2800, 3300, 3900, 4600, 5400. Adiciona 1 chefe nas fases 5, 10, 16 e 22.

Tempo dos slots: `pack=min(70,3+floor(fase²/7))`; `gap=max(0.22,1.65−fase×0.065)`; `at=1.8+floor(i/pack)×gap+(i%pack)×0.018`. O chefe entra no instante do slot `floor(quantidade×0.62)`. O gerador atual preserva esses tempos.

| Fase | Bioma | Comuns + chefes | HP total Normal | Variação de HP | Último spawn (s) | Primeira chegada teórica (s) |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Pele | 26 + 0 | 910 | 0.0% | 14.498 | 15.4 |
| 2 | Pele | 42 + 0 | 2150 | 136.3% | 21.596 | 10.59 |
| 3 | Pele | 65 + 0 | 5665 | 163.5% | 25.08 | 9.06 |
| 4 | Pele | 95 + 0 | 9965 | 75.9% | 26.892 | 9.07 |
| 5 | Pele | 140 + 1 | 14960 | 50.1% | 32.293 | 9.09 |
| 6 | Intestino | 190 + 0 | 14250 | -4.8% | 30.87 | 20.06 |
| 7 | Intestino | 250 + 0 | 19230 | 34.9% | 30.642 | 20.06 |
| 8 | Intestino | 325 + 0 | 11375 | -40.8% | 32.31 | 9.04 |
| 9 | Intestino | 420 + 0 | 39900 | 250.8% | 32.919 | 20.04 |
| 10 | Intestino | 540 + 1 | 52520 | 31.6% | 33.016 | 9.04 |
| 11 | Pulmões | 680 + 0 | 81600 | 55.4% | 32.997 | 9.07 |
| 12 | Pulmões | 850 + 0 | 121625 | 49.0% | 33.498 | 20.06 |
| 13 | Pulmões | 1050 + 0 | 109180 | -10.2% | 32.804 | 20.02 |
| 14 | Pulmões | 1300 + 0 | 183950 | 68.5% | 32.644 | 20.04 |
| 15 | Pulmões | 1600 + 0 | 192400 | 4.6% | 32.607 | 20.08 |
| 16 | Pulmões | 1950 + 1 | 300350 | 56.1% | 32.374 | 9.04 |
| 17 | Coração | 2350 + 0 | 129210 | -57.0% | 30.991 | 9.04 |
| 18 | Coração | 2800 + 0 | 378000 | 192.6% | 29.544 | 9.07 |
| 19 | Coração | 3300 + 0 | 539550 | 42.7% | 27.654 | 20.01 |
| 20 | Coração | 3900 + 0 | 738855 | 36.9% | 25.262 | 23.57 |
| 21 | Coração | 4600 + 0 | 552000 | -25.3% | 22.35 | 20.02 |
| 22 | Coração | 5400 + 1 | 795300 | 44.1% | 19.762 | 20.04 |

`fases.csv` contém também Severa, DPS potencial de todos os inimigos e composição exata. Primeira chegada = spawn + distância até parada / velocidade, sem controles, bloqueios ou abates. DPS potencial = soma(dano/intervalo), hipótese de todos atacando simultaneamente; não representa dano efetivamente sofrido. HP total exclui invocados. Esses indicadores não substituem partida humana.

## Endless

A geração distribui 1, 2, 3, 5, 8, 13, 21, 34, 55 e 89 comuns por segundo nos primeiros dez segundos; mantém 89/s depois. Alterna as oito espécies. Chefes das fases 5, 10, 16 e 22 são adicionais aos 10, 30, 50 e 70 segundos. Para geração `s`, `t=max(0,s−10)`:

- HP: `min(1e6,1+0.08t+0.0008t²)`.
- Dano: `min(1e4,1+0.06t)`.
- Velocidade: `2×(1+0.75t/(t+90))`.
- Intervalo de ataque inalterado; comuns usam a base V1.31 e chefes usam a base da própria identidade. Recompensa base de 1 Nutriente por não invocado e 10% de Antígeno, sem multiplicador de Severa.

`endless.csv` apresenta amostras da curva. Batalhas legadas preservam `rulesVersion` e `waveVersion`: não são convertidas para esses atributos. Testes herdados verificam retomada determinística e saves anteriores.

## Diagnóstico e sugestões para aprovação posterior

1. **Fases 8 e 17:** 8 é 100% Bacilo (325 ×35 HP, velocidade150); 17 tem 75% Bacilo e 25% Refratário. HP total cai 40,8% na 8 e 57,0% na 17. A velocidade150 antecipa contato para cerca de 9 s; queda de HP não prova que sejam fáceis. Sugestão: medir taxa de vitória, tempo de abate e pressão inicial com o mesmo perfil antes de ajustar cotas.
2. **Saltos 8→9 e 17→18:** HP aumenta 250,8% e 192,6%, respectivamente. Sugestão: suavizar composição entre essas fases, se testes com perfis equivalentes confirmarem barreiras de progressão.
3. **Fases 6, 13 e 21:** HP cai 4,7%, 10,2% e 25,3%. Na 21 há 60% Cisto e 40% Fungo, então imunidade a habilidades pode compensar parte da queda. Sugestão: avaliar com builds de habilidades e de anticorpos separadamente.
4. **Recompensa por resistência:** Bacilo (35 HP) e Âncora (300 HP) rendem 1 Nutriente e 10% de Antígeno. Bactéria (225 HP), Refratário (115 HP) e Cisto (150 HP) também rendem 1. A eficiência de HP por Nutriente varia até 8,57× entre comuns. Sugestão: comparar tempo real por recompensa antes de propor recompensa diferenciada.
5. **Quatro biomas:** Pele (1–5) encerra com chefe2500 HP; Intestino (6–10),5000; Pulmões (11–16),8000; Coração (17–22),15000. A transição Pulmões→Coração cai de300350 para129210 HP total; a composição explica o recuo. Sugestão: testar transições com o perfil típico ao entrar em cada bioma, sem exigir monotonicidade em toda fase.
6. **Bacilo:** velocidade150 versus34–55 na maioria dos comuns, mas dano3 e HP35. Em Severa chega a300 de velocidade e30 de dano. Sugestão: medir legibilidade e tempo de reação mobile antes de decidir por redução de velocidade.
7. **Congelamento:** imunidade após quatro aplicações somada à imunidade inicial de Cisto pode reduzir muito builds focadas em controle em fases longas. Sugestão: medir diversidade de builds e registrar quantos inimigos atingem o limite.

Nenhuma dessas sugestões foi aplicada. Não há telemetria de jogadores nem dispositivos físicos nesta auditoria.
