# Publicação V1.28

Código ff7cd639dd1a1a04bb500a2fe319546a0ad29f10; branch main; origin https://github.com/OtavianoBarneschi/imunodef.git. Push sem force confirmado. Projeto Cloudflare Pages existente imunodef, integração Git, saída jogo. D1 e configurações de produção preservados.

Deployment 5c5f6eb0-ce8e-4fd2-96c8-86fe76ca57ce, production, deploy success confirmado na API Cloudflare. URL https://5c5f6eb0.imunodef.pages.dev; domínio https://imunodef.pages.dev/ servido com V1.28. Os 14 arquivos alterados do runtime foram obtidos do domínio e seus hashes conferem com alteracoes128.json.

Smoke real online em 1366×768 e 844×390: mapa, popup da fase, início manual, disparo automático, mira touch, uso de Neutrófilos/Oxidação/Febre, rotação com pausa, retorno/reload da batalha e manifesto. Zero erros de página. Perfil isolado, sem envio de recordes de QA. Evidências em validacao/online128.json, hash-online128.json e capturas-v128/online128*.png.

83 testes Node, check de 202 recursos, 15 linhas de aceitação em três navegadores, seis comparações antes/depois, regressão desktop/ranking SQLite e 60 combinações de resultado mobile aprovados. Áudio iniciou após interação confiável em Chromium e Firefox. WebKit de QA no Windows não expõe Web Audio; sem teste em aparelho físico.

O primeiro deployment (5953a401-f7ea-48d1-bc8c-821af69a9273) falhou somente no teste de hash do arquivo textual _headers: CRLF do Windows versus LF do Git/Linux. Normalização corrigida sem alterar o arquivo de produção. Exportação real do Git testada com 83/83 e check antes do segundo push; build corrigido aprovado pelo Cloudflare. Log da falha preservado em auditoria/build-failure128.json.

O commit posterior de documentação e seu deployment final estão registrados em auditoria/STATUS-V128.json; não modificam o runtime.
