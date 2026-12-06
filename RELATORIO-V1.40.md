# Endless V1.40

Ao encerrar, a tela envia a pontuação usando a identidade e o nome existentes. O primeiro envio usa “Defensor” por padrão. O jogador pode editar esse nome no ranking. A colocação da partida aparece em destaque junto ao tempo e às eliminações. Se a tentativa ficar abaixo do melhor resultado, a posição do recorde aparece separadamente.

A inspiração no Megabonk foi o retorno de colocação no fim da partida e a leitura rápida de posição e pontuação. [Anúncios do desenvolvedor no Steam](https://steamcommunity.com/app/3405340/allnews/) e [relato do fluxo de resultado](https://www.reddit.com/r/MegabonkOfficial/comments/1o1pb4l/i_think_i_can_confidently_say_i_am_the_worst_at/).

A leitura global seleciona por jogador a maior pontuação histórica. Empates no quadro são ordenados por data do recorde e identificador. Uma tentativa abaixo do recorde é comparada aos recordes dos outros jogadores, com pontuações iguais já existentes à frente. Os registros antigos permanecem no D1. Novos recordes passam a usar a mesma chave global, e a API aceita tickets históricos ainda válidos. Não é necessária migração no D1.

O placar aparece após confirmação da API. Em falha temporária, partidas com ticket são enfileiradas no navegador e reenviadas quando a conexão volta, ao abrir o jogo ou o ranking. Partidas iniciadas sem validação online ficam com pontuação local. Um reenvio idêntico pode atualizar a posição se o quadro tiver mudado, mas não cria outro recorde. O resultado e a classificação têm fundo próprio. Canvas e HUD voltam a aparecer ao iniciar outra batalha.

Os testes do projeto passaram com 135 casos, incluindo SQLite para consolidação histórica, pontuação inferior, empate, repetição e top 100. A checagem visual e funcional usou o Chrome em desktop 1440×900 e mobile em paisagem 844×390 e 568×320. As respostas do ranking no navegador são sintéticas e o banco dos testes de API é SQLite em memória. Evidências em auditoria/v140.
