# IMUnoDEF V1.29

Base V1.28 preservada. Implementadas as oito melhorias solicitadas: iconografia dos recursos nas abas, logo original enviado, nomes padronizados, arte do Plasmócito Sentinela, Bacilo, pausa redesenhada, congelamento dos chefes reduzido à metade e Cisto microbiano blindado.

## Combate e progressão

| Inimigo | HP base | ATK base | Velocidade base | Introdução |
|---|---:|---:|---:|---|
| Bacilo | 39 | 3 | 112 | Fase 4 |
| Cisto microbiano blindado | 109 | 11 | 27 | Fase 11 |

Referência: seis inimigos comuns anteriores, excluindo chefes e ambos os novos. Cisto usa a média aritmética de HP/ATK, conforme confirmação do usuário, com arredondamento para cima. Bacilo usa mínimo HP, metade do mínimo ATK e dobro da maior velocidade, arredondados para baixo. Multiplicadores da dificuldade continuam aplicáveis.

Novos invasores substituem comuns nas ondas; quantidades, horários e chefes são preservados. Fases de introdução escolhidas para distribuição gradual. Campanha nova usa waveVersion 4. Batalhas salvas mantêm suas ondas anteriores; Endless mantém sua composição. Save schema 6, chave imunodef-v1.8 e identificadores internos de moedas preservados.

Cisto é imune a dano, congelamento e empurrão das três habilidades, inclusive efeitos derivados. Anticorpos, barreira e Sentinela continuam eficazes. Todos os chefes recebem metade do tempo de congelamento, dentro e fora da área de propagação.

Plasmócito Sentinela: primeira vitória contra o chefe da fase 5 concede a recompensa permanente. Aparece automaticamente nas batalhas seguintes; não exige compra ou equipamento. Seu DPS equivale a 20% do DPS calculado dos anticorpos. Ajuda do jogo explica o desbloqueio.

## Interface e artes

Talentos recebe ícones de Nutrientes e Imunidade; Arsenal, Antígenos; Adaptações, o ícone vermelho. Arsenal diferencia categoria do bônus e preço em Antígenos. Nomes de recursos, recompensas, reembolsos, dificuldade e contadores finais padronizados. Pausa usa painel ilustrado em tons de verde e dourado, hierarquia e controles adequados ao jogo.

Quatro PNGs fornecidos incorporados sem alterar os bytes. Hashes em artes129.json. Alterações de runtime e preservação auditadas por alteracoes129.json e preservacao129.json; release.json usa hashes canônicos de texto para compatibilidade CRLF/LF.

## Validação

88 testes automatizados aprovados; verificação estática de 208 arquivos aprovada. Chromium, Firefox e WebKit: seis cenários desktop/celular, pausa/retomada, abas, nomenclatura e artes, sem erros JavaScript. Capturas e resultados em validacao. Perfis de teste sintéticos. Não testado em aparelho físico; emulação não comprova desempenho ou áudio em dispositivos reais.

Publicação e verificação online registradas em PUBLICACAO-V1.29.md.
