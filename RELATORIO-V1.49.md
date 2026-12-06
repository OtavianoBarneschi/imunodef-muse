# IMUnoDEF V1.49

A Câmara tem uma ilustração original em cada uma das 28 peças e usa o cadeado orgânico aprovado nos nichos selados. Os filtros são Todas, Conquistadas e Em Andamento. A ficha de um nicho selado mostra só o cadeado.

As dependências abrangem os marcos acumulativos de estrelas, vitórias na Infecção Severa, eliminações, talentos e Nutrientes. A próxima missão aparece assim que seu pré-requisito é conquistado. Chefes e desafios independentes mantêm suas próprias condições. O histórico e os requisitos da V1.48 são preservados. Um save que já satisfaz vários marcos recebe os marcos em sequência ao carregar.

As 28 peças foram geradas individualmente com ImageGen integrado, com os emblemas do IMUnoDEF como referências visuais. Os 29 sprites da Câmara estão em `jogo/assets/conquistas` em WebP transparente. Os prompts completos constam da auditoria.

Validação com `npm test`, `npm run check`, `npm run test:interface` e `node validacao/trofeus148.cjs`. O teste da Câmara cobre nomes e requisitos ocultos, arte exclusiva, desbloqueio em sequência, filtros e saves anteriores em Chromium e WebKit.
