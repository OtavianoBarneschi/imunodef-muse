# V1.38 — validação 80/20 do ritmo

O tempo é o instante da última entrada **comum**, não a duração da batalha. A agenda nova mantém quantidade, tipo, posição e atributos de cada entrada V1.37; somente os instantes dos comuns mudam. Os chefes conservam seus horários V1.37.

| Fase | Comuns | V1.37 (s) | V1.38 (s) | Pico de entradas em 5 s, antes → depois |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 22 | 14,5 | 15 | — |
| 2 | 38 | 21,6 | 22 | — |
| 3 | 55 | 30 | 30 | 11 → 11 |
| 4 | 80 | 37 | 35 | — |
| 5 ★ | 100 | 60 | 40 | — |
| 6 | 170 | 46 | 40 | — |
| 7 | 225 | 50 | 40 | — |
| 8 | 285 | 55 | 40 | — |
| 9 | 250 | 80 | 40 | 17 → 34 |
| 10 ★ | 300 | 90 | 45 | 20 → 38 |
| 11 | 420 | 100 | 45 | — |
| 12 | 500 | 105 | 45 | — |
| 13 | 600 | 110 | 45 | — |
| 14 | 650 | 115 | 45 | 31 → 78 |
| 15 | 770 | 120 | 45 | — |
| 16 ★ | 900 | 130 | 50 | 36 → 96 |
| 17 | 1050 | 105 | 45 | — |
| 18 | 1200 | 125 | 45 | 51 → 143 |
| 19 | 1400 | 135 | 45 | 56 → 167 |
| 20 | 1650 | 145 | 45 | 61 → 198 |
| 21 | 1900 | 155 | 45 | 66 → 229 |
| 22 ★ | 2000 | 185 | 50 | 59 → 221 |

O pico é a maior contagem de entradas comuns em qualquer janela de 5 s da agenda determinística. É uma medida de pressão, não taxa de vitória.

## Verificações e riscos

- Os testes automatizados conferem as 22 últimas entradas, todas as quantidades e tipos, horários dos quatro chefes, atributos e economia, além de gerar todas as entradas no motor nas fases 3, 9–10, 14, 16 e 18–22. Checkpoints V1.37 e V1.38 foram validados.
- O chefe 5 continua em 37,274 s e coincide com o fim da horda. Os chefes 10, 16 e 22 continuam em 56,043 s, 81,092 s e 117,909 s, respectivamente; chegam cerca de 11, 31 e 68 s depois do último comum. Essa pausa de pressão é uma consequência de preservar seus horários, não uma mudança de mecânica.
- **Risco alto de dificuldade:** fases 18–22, sobretudo 20–22, pelo aumento de 2,8 a 3,75 vezes no pico de entradas. **Risco médio:** 9–10, 14 e 16. Fase 3 mantém o mesmo pico. Nenhuma quantidade, HP, dano ou recompensa foi ajustada para compensar.
- Em estresse sem abates no Chromium, aos 50 s da fase 22 havia 2.000 inimigos vivos. Três desenhos mediram aproximadamente 54/18/17 ms na V1.38, contra 50/4/3 ms na V1.37 com 497 inimigos aos 50 s. Esse é um pior caso artificial; aparelhos físicos e jogabilidade humana ainda precisam de validação. Não há percentual de vitória medido.

## Limitações

Os testes de pressão usam agendas e um estresse sem mira nem decisões humanas. Não demonstram que as fases finais sejam vencíveis ou impossíveis. Recomenda-se observar tentativas reais antes de qualquer ajuste adicional. O painel experimental permanece fora da produção.
