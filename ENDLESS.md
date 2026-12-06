# V1.31

Nova temporada endless31-1, oito espécies 12,5% por ciclo; chefes adicionais aos 10/30/50/70 s e reforços separados. Taxa e curva atuais preservadas. Ver REGRAS-V1.31.md. Seções históricas abaixo descrevem suas respectivas versões, não os números atuais.

# V1.19

Spawns, curva e recompensas preservados. Portal no mapa; temporada endless19-1 para o novo balanceamento, com endless18-1 preservada e consultável.

[Relatório V1.19](RELATORIO-ENTREGA-V1.19.md)

# V1.18

As regras e evidências atuais desta versão estão em [RELATORIO-ENTREGA-V1.18.md](RELATORIO-ENTREGA-V1.18.md). Conteúdo anterior abaixo mantido como histórico.

# Endless V1.16

Desbloqueio confirmado: vencer a fase 3. Usa `ratings[2] > 0`; derrotas/tentativas/reloads não concedem acesso e não há contador novo. Importações preservam classificações máximas existentes. Campanha Normal/Hard e seus prêmios não são avançados pelo Endless.

## Gerações

| Segundo | Spawns | Bônus HP/dano/velocidade |
|---:|---:|---:|
| 1 | 1 | 0% |
| 2 | 2 | 0% |
| 3 | 3 | 0% |
| 4 | 5 | 0% |
| 5 | 8 | 0% |
| 6 | 13 | 0% |
| 7 | 21 | 0% |
| 8 | 34 | 0% |
| 9 | 55 | 0% |
| 10 | 89 | 0% |
| 11 | 144 | 0% |
| 12 | 233 | 0% |
| 13 | 377 | 0% |
| 14 | 610 | 0% |
| 15 | 987 | 0% |
| 16 | 987 | 1% |
| 17 | 987 | 2% |
| 18 | 987 | 3% |
| 19 | 987 | 5% |
| 20 | 987 | 8% |
| 21 | 987 | 13% |
| 22 | 987 | 21% |
| 23 | 987 | 34% |
| 24 | 987 | 55% |
| 25 | 987 | 89% |
| 30 | 987 | 987% |

Fibonacci dos atributos continua enquanto a batalha durar. Para o segundo t, multiplicador M = 1 antes do 16, depois 1 + Fibonacci(t−16)/100, sequência inicial 1,2. HP = base×M; dano = base×M; velocidade = base×2×M. Sem arredondamento adicional e sem multiplicar a geração anterior. Cada inimigo conserva sua geração.

Cada intervalo recebe a taxa inteira solicitada, em instantes uniformes `(posição + 0,5)/taxa`. Agenda calculada por índice; não armazena o futuro infinito. A horda da fase 3 é repetida na composição existente; não há novos tipos, chefes ou comportamentos.

Delta time integral no Endless, subdividido em passos de até 50 ms; nenhum tempo de frame é descartado. Pausa por blur/aba oculta e retomada explícita, sem contabilizar o período pausado como tempo de combate. Grade de colisão e limpeza de projéteis/mortos mantidas. LOD visual usa sprites reais e contador dos ocultos, sem remover/agrupar entidades simuladas.

Codec de armazenamento guarda origem e campos dinâmicos, reconstruindo atributos estáticos pela mesma fórmula. Timers usam dicionário de números exatos, sem arredondar. O export continua sendo o perfil completo legível; imports aceitam também o envelope compacto. Falha de gravação pausa Endless e mantém progresso em memória exportável, preservando o último checkpoint gravado.

## Limitações verificadas

Teste Node executou 120 s simulados sem eliminar inimigos: 106217 gerados, exatamente o previsto. Chromium testou cargas sintéticas equivalentes e atualização/renderização/spawns/gravação reais durante a janela de medição. São métodos distintos; o teste do navegador não é uma partida humana de 120 s.

Na maior carga do Chromium, ~109 mil vivos, FPS médio ~34, atualização mediana ~16,7 ms, percentil 95 ~69,8 ms, renderização percentil 95 ~7,5 ms e gravação isolada ~260,5 ms. Save ~2,2 MB e restauração exata. Memória ~140 MB. Picos podem causar travadas; desempenho depende da máquina. Os números do Node VM são mais lentos e constam separadamente, sem serem chamados de FPS.

O Fibonacci ilimitado ultrapassa a representação numérica finita do motor em sobrevivências extremas. Antes de gerar atributos não finitos, há pausa explícita com aviso/exportação; não há truncamento silencioso de bônus, taxa ou população. Isso é um limite técnico, não uma vitória ou um teto de balanceamento. Não foram testadas partidas de duração ilimitada, celulares físicos ou todos os navegadores.
