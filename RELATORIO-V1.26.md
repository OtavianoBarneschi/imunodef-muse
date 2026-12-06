# IMUnoDEF V1.26 — Mobile Edition

Base numericamente mais recente: V1.25. Criada somente V1.26, sem editar as versões anteriores. Data: 03/11/2026, America/Sao_Paulo.

## Diagnóstico e implementação

A composição antiga usava `Math.min(largura/1200, altura/700)` para reduzir Canvas e HUD juntos. O enquadramento continha barras laterais, fontes ligadas a cqw, controles sobre a batalha e múltiplas regras mobile de versões diferentes. Uma regra V1.16 também ocultava a rotação sempre que existia um menu visível.

A nova apresentação tem shell próprio para toque e janelas compactas. Canvas ocupa a largura útil menos um trilho de habilidades de 76 CSS px e a altura útil menos 48 CSS px de HUD. Não há barras negras adicionadas pelo enquadramento. Safe areas e visualViewport limitam essa área. O desktop com ponteiro fino e janela normal mantém sua composição anterior.

O mundo continua 1200×700. A projeção ortográfica adapta separadamente a distribuição horizontal e vertical das posições; sua inversa continua sendo a conversão client→coordenadas lógicas. Criaturas, núcleo, emissores e projéteis recebem compensação isotrópica para preservar as proporções das artes. O cenário acompanha a proporção do campo. Indicadores geométricos de área acompanham a projeção do mundo. Nenhuma coordenada, hitbox, velocidade, distância lógica, dano, cooldown, preço ou recompensa da simulação é alterada. O DPR do buffer mobile é limitado a 2; resize só realoca quando necessário e invalida o cache de composição da barreira.

Integridade fica no topo esquerdo; progresso central, nutrientes e opções à direita. As três habilidades têm trilho exclusivo, artes originais, seleção e cooldown. Alvos de combate são ≥44 CSS px, inclusive nos viewports baixos de navegador. A mira usa Pointer Events/captura; arrastar continua funcionando, eventos cancelados limpam a seleção e um segundo dedo não pode lançar habilidade enquanto o primeiro mira. Oxidação/Neutrófilos continuam exigindo alvo; Febre continua imediata.

Mapa, preparação Normal/Hard, seis famílias de talentos, inspetor, Arsenal, especializações, estrelas vermelhas, configurações, ajuda, Endless, ranking e resultados reutilizam as ações existentes em painéis próprios para landscape. Listas e descrições extensas têm rolagem interna touch, sem scroll horizontal da página. Tooltips de title têm alternativa por toque; os hints do Arsenal já possuíam handlers de toque e foram mantidos.

## Entrada, orientação e PWA

JOGAR aparece também na vertical. Seu gesto solicita Fullscreen API e, quando existe, `screen.orientation.lock('landscape')`. A rejeição de qualquer API é tratada, sem impedir o jogo. Após a entrada, se o viewport continua vertical, aparece GIRE O CELULAR / Jogue na horizontal. A tela desaparece ao girar. Uma partida em andamento é pausada e salva; o retorno oferece Continuar e evita retomada acidental/dano. A renderização e a atualização ficam suspensas enquanto a entrada/rotação bloqueia o jogo. Blur/visibility mantêm a pausa existente.

Android usa os recursos efetivamente expostos pelo navegador; iOS/Safari recebe o mesmo feature detection e fallback, sem promessa de APIs inexistentes. O manifesto declara landscape/fullscreen, fallback standalone, identidade e ícones 192/512 derivados do logo existente; apple-touch-icon e metas Apple foram incluídos. Instalação é opcional. Sem service worker novo, cache offline novo, sincronização, alteração de backend ou de configuração Cloudflare.

Referências de compatibilidade: https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock ; https://bugs.webkit.org/show_bug.cgi?id=328773 . A detecção em runtime prevalece sobre listas de versões.

## Preservação e evidências

Persistência: mesma chave imunodef-v1.8, mesmo schema 6, release de save 1.16 e codecs existentes. Nenhuma migração nova. Não se lê nem exporta save pessoal nos testes; contextos Playwright isolados. Ao trocar a origem/pasta de file://, use Exportar/Importar se necessário: o isolamento de armazenamento do navegador já existia.

`preservacao126.json` compara a V1.25 com a V1.26. `validacao/mechanics125.json` fixa os hashes canônicos LF de todos os módulos fora da fronteira de apresentação, incluindo persistência e backend. `npm test` executa os testes existentes mais os de preservação V1.26. `npm run check` valida recursos locais e sintaxe. `validacao/mobile126.cjs`, `touch126.cjs`, `regressao126.cjs`, `comparacao126.cjs` e `performance126.cjs` registram resultados reproduzíveis; usam o Playwright já disponível neste ambiente.

As capturas são screenshots reais da aplicação renderizada. Batalhas e resultados de comparação usam fixtures sintéticas congeladas; não representam campanha completa jogada. A navegação, inputs, cooldowns, menus e persistência exercitados são os handlers reais. Ranking de regressão usa handler e SQLite em memória; nenhum recorde de QA é submetido à produção.

Resultados finais de navegador, performance e publicação estão nos respectivos JSONs e em PUBLICACAO-V1.26.md. Limites: emulação de Android/iOS não substitui aparelho físico; não houve medição térmica, de bateria ou FPS de smartphone real. WebKit de teste não equivale a uma versão específica do Safari iOS. A instalação pela tela inicial e safe areas de hardware exigem confirmação física. Não há garantia de 60 FPS em todo telefone ou tamanho arbitrário de horda.

QA WebKit revelou onload tardio em imagem removida ao navegar: adicionado null guard no loader visual assets.js. Nenhuma alteração no registro de artes ou nos assets.

Resultado final: 72/72 testes Node; check estático com 199 arquivos; 16 combinações navegador/viewport em Chromium, WebKit e Firefox sem erros de página ou 404. Resoluções Chromium: 568×260, 568×320, 667×375, 740×360, 844×390, 932×430, 960×440, 1024×768, 1366×768, 1920×1080 (contexto touch). WebKit/Firefox: 568×320, 844×390 e 1024×768. Desktop com ponteiro fino: 1366×768 e 1920×1080, cinco resultados por resolução e ranking isolado. FPS do renderizador no PC: 143 com 24/500, 62 com 3000 e 23 com 11000 inimigos. Stress do motor: cinco emissores, 60 segundos simulados cada, snapshots e recarga validados.
