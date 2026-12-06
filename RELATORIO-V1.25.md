# IMUnoDEF V1.25

Base V1.24; versões anteriores preservadas. Sem alteração de arte, campanha, preços, balanceamento, schema D1 ou formato do save. Comparação em preservacao125.json e hashes normalizados em alteracoes125.json.

## Ranking

A cópia local usava /api/endless relativo ao arquivo/servidor estático; isso não alcançava o backend. file:// e loopback HTTP agora usam o endpoint de produção existente. Pages Function responde preflight e CORS apenas para origem null (arquivos locais) e localhost/127.0.0.1/[::1]; sites externos continuam rejeitados. Autenticação por token, regras de temporada, limites, validação do relógio e pontuação continuam ativos. Nenhum save é enviado. O launcher existente permanece inalterado.

A validação foi centralizada no início da batalha e cobre Tentar novamente e reinício, sem depender do botão do menu. Identidade inválida é renovada após 401. Falhas de rede são exibidas em português; jogo offline continua disponível. Recorde pessoal offline é preservado e uma tentativa online menor pode ser enviada separadamente. Resposta atrasada atualiza somente os registros da própria tentativa, sem restaurar snapshot de batalha terminada.

A captura online enviada pelo usuário mostrava uma consulta bem-sucedida com temporada vazia, enquanto a local mostrava falha de rede. Não foram inseridas pontuações de QA no ranking de produção. Tentativas antigas sem ticket não recebem validação retroativa.

## Ciclo de progressão e Hard

Melhorar talentos é a ação principal de vitória/derrota Normal, Hard e Endless e abre sempre a árvore de talentos, inclusive quando a aba anterior era Arsenal ou estrelas vermelhas. Repetir/continuar e mapa permanecem disponíveis.

O evento de prêmio de chefe agora depende da concessão do prêmio único real, em vez de qualquer recompensa maior que 1. Inimigos comuns no Hard continuam dando 5 nutrientes, sem aviso/som de chefe. O prêmio único normal do chefe continua sendo concedido e salvo. Avisos expiram limpando classe e texto, e são limpos ao trocar de tela.

## Validação

70 testes Node e check estático; regressão Chromium em 1920×1080, 1366×768, 844×390 e 390×844, cinco cenários de resultado por resolução. Clique real na ação principal abre a árvore. Handler real com SQLite em memória verifica início, envio, posição, repetição, renovação de identidade e resposta atrasada; falha de rede e origem file:// exercitadas. Evidências em validacao/browser125.json, testes125.txt e capturas-v125. As partidas e pontuações são fixtures isoladas; não houve campanha completa jogada ou teste em aparelho físico.

## Uso local e preservação

Abra Abrir-IMUnoDEF.cmd da V1.25; é necessária internet para o ranking global. Os arquivos antigos não são alterados. O armazenamento do navegador pode variar por caminho/origem: ao trocar da pasta antiga, exporte o backup no menu e importe na V1.25 se o navegador não apresentar seu progresso. Nenhum dado pessoal foi incluído neste pacote. Publicação e verificação em PUBLICACAO-V1.25.md.
