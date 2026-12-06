# IMUnoDEF V1.28 — progressão e fluidez

Base numericamente mais recente V1.27, enumerada na raiz e OLD. Uma única nova pasta V1.28; anteriores preservadas.

| Melhoria | Incremento por nível adquirido | Bônus máximo das estrelas |
|---|---|---|
| Oxidação — Dano | 1–10: +5; 11–20: +3 | +80 dano |
| Oxidação — Área | 1–5: +5; 6–10: +4; 11–20: +3 | +75 px |
| Neutrófilos — Duração | 1–5: +0,3; 6–10: +0,2; 11–20: +0,1 | +3,5 s |
| Neutrófilos — Propagação | 1–10: +10% de chance de propagação; 11–20: +10% de chance de duração dupla | 100% em cada chance |
| Febre — Repulsão | 1–10: +2 px | +20 px |

Propagação já era composta por duas chances sequenciais. Mantidos o congelamento fora da área com um terço da duração e o efeito de duração dupla; nenhum percentual ultrapassa 100%. A curva ocupa 20 níveis, sem criar efeitos ou saturar metade dos níveis. Ganhos nominais de equipamentos permanecem separados: +15 dano, +15 px de Oxidação, +0,9 s, +60% de Propagação/duração dupla e +3 px de Repulsão. Especializações legadas mantêm a ordem de aplicação. Extras da Oxidação, área dos Neutrófilos, potência da Febre, custos, recompensas, IA, economia e demais sistemas preservados.

Os atributos são derivados dos níveis e não são gravados como bônus acumulados. Mesmo schema 6, chave imunodef-v1.8, codecs, investimentos e backups. Perfil V1.27 e batalha real pausada foram carregados, retomados e salvos sem perder valores. Saves V1.12 com Propagação 20 agora conservam esses 20 níveis na migração existente; o antigo limite 10 permanece somente em Extras e Repulsão, com a devolução histórica correspondente. Batalhas com regras explícitas até V1.18 conservam as curvas antigas; regras atuais 19 e menus usam a nova curva. Não há migração ou resgate automático em saves V1.27.

Botões de fase conservam a centralização em hover/focus/active, com brilho discreto. Removida a mensagem de plasmócito pronto. Hard bloqueado informa a exigência por tooltip em hover, foco ou toque, sem mudar o layout ou iniciar partida. Escape fecha primeiro o tooltip. Ao abrir uma fase pelo mapa, três estrelas selecionam Hard; selecionar Normal manualmente continua funcionando na mesma tela. Batalhas em andamento não mudam de modo.

Som ligado em perfis novos. Saves com sound=false e preferências de áudio existentes continuam respeitados. O áudio aguarda interação confiável e as permissões do navegador; nenhum popup adicionado. Regiões mobile: fonte 11→10 px, faixa 48→44 px, placa 44→32 px, toque de pelo menos 44 px. Mesmas cores e arte; dimensões desktop comparadas em 1366 e 1920 px, sem mudança.

Validação local concluída: 83 testes Node e check de 202 recursos aprovados; 15 linhas de aceitação em Chromium/WebKit/Firefox, seis comparações antes/depois, regressão desktop/ranking SQLite em duas resoluções e 60 combinações de resultado mobile sem scroll inicial. Falhas intermediárias de expectativas antigas e de scripts de QA foram corrigidas; execução final sem erros de página.

Evidências: validacao/testes128.txt, browser128.json, compare128.json, regressao128.json, mobile128.json; capturas reais em validacao/capturas-v128 e galeria de auditoria. Testes cobrem os níveis 1, 5, 6, 10, 11, 15, 20, transições, compra até Propagação 20, custos, saves sintéticos antigos e preferência de áudio. Regressão de ranking usa SQLite em memória, sem enviar recordes de QA à produção.

Limitações: sem smartphone físico ou avaliação auditiva humana. WebKit de QA no Windows não expõe Web Audio; preferência e interação foram verificadas, reprodução efetiva verificada no Chromium/Firefox. A orientação vertical continua exibindo a tela de rotação já existente; as larguras 320/375/390/430 foram testadas com mapa e tooltip em 260 px de altura, além da orientação vertical em 740 px. Não houve alteração dessa regra de orientação.

Build inicial de produção falhou por CRLF/LF em _headers no novo teste de hash; normalização corrigida, exportação do Git validada e deployment seguinte aprovado.

Publicação e resultados finais estão em PUBLICACAO-V1.28.md e auditoria/STATUS-V128.json. Os manifests preservacao128.json e alteracoes128.json registram os hashes da base e as 14 alterações autorizadas no runtime, incluindo um novo CSS.
