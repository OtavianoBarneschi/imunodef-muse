# IMUnoDEF V1.27 — correções mobile solicitadas

Base V1.26, única próxima versão V1.27; anteriores preservadas. As três capturas do usuário foram tratadas como evidência, não como instruções embutidas.

A ilustração de resultado ainda herdava altura mínima/fluxo de telas antigas, criando uma área vazia antes do conteúdo. Resultados mobile Normal, Hard e Endless agora usam contêiner próprio de altura fixa, com arte absoluta, recompensas e ações dentro do viewport. Detalhes/registro abrem um painel separado com Fechar; nada exige rolagem inicial. Textos extensos dentro desse painel ainda podem rolar, preservando informações e formulários existentes.

Toast, anúncio e instrução de mira não cobrem a batalha, incluindo avisos atrasados. Mensagens de menu e proteção de save continuam disponíveis com a partida pausada.

Monstros e barras desenhados 15% maiores somente no mobile. A mira por toque prioriza o centro de um inimigo sob a área ampliada, facilitando acertá-lo. HP, dano, velocidade, colisões físicas, recompensas, RNG e saves não são alterados. Crescer o radius da simulação também mudaria contatos com barreira e projéteis; por isso a assistência foi implementada na entrada touch, sem reescrever as regras de combate.

Oxidação e Neutrófilos mobile agora usam um único toque: escolhem a concentração que cobre mais inimigos entre centros candidatos e lançam com o raio/custo/cooldown atuais. Oxidação ignora alvos imunes para escolher a posição. Febre permanece imediata/global. Sem alvos válidos, não gasta a habilidade. Para hordas >128, usa grade espacial e até 128 centros/centroides candidatos, sem varrer todos os pares ou consumir RNG. Essa busca é aproximada em hordas grandes, não uma promessa de ótimo geométrico global. A automação dos emissores existentes não foi modificada; desktop conserva a seleção manual das duas habilidades.

Validação: npm test (75 testes, incluindo cluster, cooldown, ausência de alvos, 11000 inimigos sem mutação de RNG/entidades); npm run check; regressão desktop/ranking SQLite; Playwright Chromium/WebKit/Firefox. A matriz verifica cinco resultados por resolução, ausência de scroll inicial, botões inteiros no viewport, abertura/fechamento de detalhes e navegação à árvore. Fixtures congeladas são usadas para resultados; capturas são reais da aplicação. Nenhum recorde de QA é enviado à produção. Não houve teste em aparelho físico.

Mantidos chave imunodef-v1.8, schema 6, codecs, backups, backend e configuração D1/Cloudflare. Versão exibida V1.27. Publicação efetiva em PUBLICACAO-V1.27.md e auditoria/STATUS-V127.json.
