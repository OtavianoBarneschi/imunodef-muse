# IMUnoDEF V1.30 — implementação e validação

Data: 04/11/2026. Base V1.29 preservada em imunodef-main e no ZIP original. Não havia pastas DEFENDER V na raiz nem pasta OLD; a versão mais alta no pacote e no remoto era V1.29. Criada uma única pasta DEFENDER V1.30.

## Implementação

1. Adaptações mobile: a tela flex tinha overflow:hidden e a grade não ocupava um espaço limitado. A grade agora usa flex-basis:0 e overflow próprio, cartões sem encolhimento, safe area inferior e confirmação com preço/descrição. As dez compras foram verificadas por toque, inclusive a última. A rolagem é mantida ao voltar da confirmação.
2. Gelo/Fogo: pointerdown seleciona e captura, movimento superior a 10 pixels CSS define arraste; pointerup lança uma única vez. Toque usa o inimigo vivo mais próximo da barreira (borda de contato); arraste projeta coordenadas reais do canvas. Cancelamento e perda de captura limpam a interação. Sem alvos não há lançamento nem recarga. Desktop mantém seleção e clique no campo. Febre mantém a interação existente.
3. Lembrete: history.v130 contém purchased e losses (0–3), opcionais e validados. Compras bem-sucedidas de talento, Adaptação, equipamento novo ou especialização zeram o contador na mesma transação; equipar algo já comprado não zera. Falha de gravação não registra compra. Vitória zera; aviso nas derrotas sem primeira melhoria e nos blocos 3,6,9... após a primeira. Perfis antigos inferem compras pelos investimentos, equipamento, especializações e resgates. Aviso integrado à derrota leva a Talentos.
4. Distância: apenas projéteis caster causam 70% do dano ao atingir a barreira, Normal/Hard/Endless. HP, velocidade, frequência, dano cadastrado e atributos dos projéteis nos saves permanecem iguais, permitindo validar saves antigos. Projéteis já em voo também recebem a redução no impacto. Dragão e ataques corpo a corpo permanecem iguais.
5. Chefes: mantida a regra já existente de metade do congelamento de inimigos comuns, inclusive duração dupla e propagação. Math.max renova sem somar durações. Ambos os tipos e reaplicações foram testados.
6. Hordas: gerador 5 aplica a tabela aprovada às 22 fases por maior resto e intercala os arquétipos pelo déficit acumulado. Chefes, Cisto e Âncora mantêm posições/horários próprios. Totais, horários e posições de spawn preservados. Saves com geradores 1–4 e roster Endless permanecem no gerador anterior. Não houve aumento de quantidade.
7. Morte de chefe: evento independente da recompensa única, para boss e dragon em qualquer abate; dissolve ilustrado, arco dourado discreto e amostra CC0 existente boss, distinta de morte comum e vitória. Resultado da vitória espera até 600 ms para permitir o feedback final. Áudio respeita mute, limite de vozes e desbloqueio por gesto; sem osciladores ou novos assets.

## Ajuste adicional solicitado

Os talentos de Nutrientes mostram somente o nível atual (por exemplo 12); talentos de Imunidades mantêm nível/máximo. Alteração somente de apresentação, sem mudar limites, preços, saldo ou progressão. Validação nos 18 talentos de cada resolução/engine do QA.

## QA

95 testes Node aprovados, zero falhas; verificação estática: 210 arquivos. SHA256 canônico preserva 199 arquivos de runtime/backend/migrações e lista explicitamente os 13 alterados/novos. Todas as artes e sons preservados byte a byte.

Chromium/Firefox/WebKit: 27 cenários de 320×568, 360×800, 390×844, 430×932 e suas orientações horizontais, mais desktop 1366×768. Retrato mantém o bloqueio e orientação horizontal já existentes; não há gameplay vertical. Nas horizontais, compras das dez Adaptações, confirmação, derrota/lembrete, Talentos e mapa. Resultados em validacao/browser130.json. Gestos reais via protocolo touch do Chromium: toque, arraste, cancelamento, escala e ausência de alvo. Sem erros JavaScript nos cenários concluídos. Nenhum aparelho físico usado.

Áudio Chromium após gesto real: contexto running, amostra boss carregada, dois efeitos de chefe gerados; com áudio silenciado, zero reproduções e zero vozes ativas. Evidência: audio130.json. Capturas PNG na validação.

Performance: 120 chamadas síncronas de atualização/renderização por fase em emulação 844×390, sem limitar CPU; até 1.189 inimigos vivos na fase 22, mediana 1,5 ms e p95 5,0 ms nesta máquina. Não equivale a FPS de celular físico nem garante desempenho em todos os aparelhos.

## Balanceamento e decisão de design

Decisão delegada pelo usuário: a coluna Bacilo usa imp (Bacilo invasor, HP 39, velocidade 44, dano 7). O Bacilo veloz bacillus mantém as aparições especiais existentes desde a fase 4. Rápido = hound, Resistente = brute, Distância = caster, Imune = refractory. Chefes, Cisto, Âncora e Bacilo veloz são excluídos das cotas por preservarem regras independentes. Assim, as identidades aprovadas variam sem antecipar excessivamente o início.

O modelo analítico em balance130.json compara contagens, HP, dano potencial sem oposição, primeiras/últimas chegadas, duração dos spawns e estimativa de DPS/níveis. Trata-se de aproximação, sem modelar escolhas humanas. Os imunes têm HP 115 e velocidade 36, abaixo dos resistentes (HP 157, velocidade 28); não foram considerados automaticamente mais fortes.

| Fase | HP antes | HP depois | Razão de dano potencial | Primeira chegada antes/depois (s) |
|---|---:|---:|---:|---:|
| 1 | 1014 | 1014 | 1.00 | 26.5 / 26.5 |
| 2 | 2046 | 2216 | 1.05 | 22.8 / 21.2 |
| 3 | 3667 | 4851 | 1.14 | 21.2 / 21.2 |
| 4 | 6053 | 9453 | 1.19 | 19.9 / 19.9 |
| 5 | 11862 | 13212 | 1.00 | 20.8 / 19.6 |
| 6 | 10856 | 13802 | 1.29 | 19.6 / 20.4 |
| 7 | 16098 | 21020 | 1.06 | 20.8 / 19.6 |
| 8 | 21461 | 29211 | 1.05 | 19.6 / 19.6 |
| 9 | 26566 | 42150 | 1.18 | 19.1 / 19.1 |
| 10 | 38058 | 47584 | 1.05 | 18.8 / 18.8 |
| 11 | 44106 | 74414 | 1.07 | 19.2 / 19.2 |
| 12 | 58314 | 86952 | 1.09 | 19.4 / 19.4 |
| 13 | 72752 | 107556 | 1.02 | 19.1 / 19.1 |
| 14 | 89268 | 181028 | 1.05 | 17.6 / 17.6 |
| 15 | 110686 | 148938 | 1.04 | 17.6 / 17.6 |
| 16 | 145128 | 172710 | 1.02 | 17.6 / 17.6 |
| 17 | 167304 | 235090 | 1.11 | 17.4 / 17.4 |
| 18 | 205956 | 245744 | 1.17 | 17.1 / 17.1 |
| 19 | 244484 | 356616 | 0.98 | 16.0 / 16.0 |
| 20 | 293092 | 373600 | 0.93 | 15.6 / 15.6 |
| 21 | 345000 | 466002 | 1.05 | 15.2 / 15.2 |
| 22 | 424722 | 488830 | 1.00 | 14.8 / 14.8 |

Simulação determinística real do motor: 22 fases com níveis zero e primeiras 11 com Dano/Velocidade/Integridade 10, mira no inimigo mais avançado e habilidades assim que prontas, passos de 50 ms e limite de 180 s. Perfis sintéticos, não saves pessoais. Dados em simulation130.json. Sem melhorias, o bot perdeu todas as fases nas duas versões; isso não comprova dificuldade adequada. Com níveis 10, as fases 1 e 2 mantiveram vitória; fase 1: 28,1 → 28,1 s, fase 2: 42,2 → 44,0 s. Fases 3–11 continuaram com derrotas do bot; há diferenças de tempo, sem alteração no resultado. A composição aprovada eleva bastante o HP de algumas fases (9 e 11 em especial), aumentando a necessidade de melhorias. Não se afirma que um bot mede diversão ou representa todos os jogadores.

Variações +5%, +10%, +15% de quantidade foram estimadas no modelo das fases 4/6/9/17/18; nenhuma adotada diante do aumento de HP e da pressão já detectada. Não houve teste de diversão com humanos.

## Git e publicação

Repositório existente clonado em publicacao/imunodef; origin https://github.com/OtavianoBarneschi/imunodef.git, base main 831baf2 confirmado, compatível com o ZIP. Trabalho em codex/v1.30-mobile-gameplay; publicação pelo fast-forward em main após QA. Nenhum force-push, alteração de banco ou deploy manual paralelo. Resultado efetivo de commit/push/deploy será registrado em ENTREGA-V1.30.md após a operação.

## Reproduzir

Node >=22. npm.cmd test e npm.cmd run check. npm.cmd start abre http://127.0.0.1:4173. QA usa Playwright instalado separadamente em %TEMP%/imunodef-qa: npm.cmd install --prefix %TEMP%/imunodef-qa playwright e playwright install chromium firefox webkit. Executar node validacao/browser130.cjs, node validacao/gestures130.cjs e node validacao/mobile130.cjs. Scripts de versões anteriores conservam caminhos históricos e não são o comando de QA atual.
