# IMUnoDEF V1.48

A Câmara de Troféus fica no mapa e nas Configurações. A coleção tem 28 peças, filtros de estado e uma ficha com requisito e progresso. Novos feitos aparecem nos resultados ou após compras, com acesso à peça conquistada.

## Progresso e compatibilidade

- Os feitos têm IDs estáveis para uma futura edição Steam.
- O campo opcional de histórico preserva os desbloqueios, recordes e chefes derrotados. Saves anteriores recuperam os feitos comprováveis. O sistema não reconstrói recordes antigos de habilidades ou níveis já resgatados sem evidência.
- Níveis de talento usam o maior total investido simultaneamente na árvore. Resgates e novas compras não somam níveis já resgatados.
- Oxidação conta baixas diretas da mesma ativação, incluindo as explosões extras. Rede conta inimigos vivos imobilizados simultaneamente. Febre conta inimigos que efetivamente perdem vida na aplicação imediata. Resposta Coordenada conta as três ativações manuais aceitas em até três segundos de combate, inclusive se uma tentativa salva for retomada dentro da janela.
- A peça é permanente no perfil e no backup. Importações preservam feitos já registrados, além dos dados de campanha preservados pela regra anterior. O reinício cria um perfil novo pelo fluxo de backup existente.

## Validação

Regressões do jogo em `npm test`. Verificação estática em `npm run check`. Navegação e interface existente em `npm run test:interface`. A validação `node validacao/trofeus148.cjs` cobre Chromium e WebKit, a vitrine e seus filtros, a arte, o foco ao fechar, reconhecimento de saves anteriores, troféus após reembolso e importação, e os desafios de habilidade em condições controladas. As capturas de resultados usam um perfil de teste.
