# Publicação V1.27

Código c5f5e085d83a99083fbfff1edab71b2288eee902; main; origin https://github.com/OtavianoBarneschi/imunodef.git. Push sem force confirmado. Fluxo Git/Cloudflare Pages existente, sem mudança em configuração de produção/D1.

Deployment 59045e2d-1f1a-4d30-8a32-b8213b61b073, ambiente production, etapa deploy success confirmada na API Cloudflare. URL https://59045e2d.imunodef.pages.dev; domínio https://imunodef.pages.dev/ servido com V1.27.

Smoke online em 1366×768 e 844×390: mapa, popup, combate real, disparo automático, mira, um toque em Neutrófilos/Oxidação/Febre com cooldown aplicado, rotação com pausa, retorno e reload preservando batalha, manifesto. Habilidades de área só foram testadas após existir alvo dentro do campo; uma tentativa sem alvo válido corretamente não gasta recarga. Nenhum recorde de QA enviado à produção. Zero erros de página na execução final.

75 testes Node e check de 201 recursos aprovados, inclusive no ZIP extraído. Playwright: 60 combinações de resultado (Normal/Hard vitória/derrota e Endless), resoluções 568×260, 568×320, 667×375, 740×360, 844×390, 932×430, 960×440, 1024×768 em Chromium; WebKit e Firefox em 568×320 e 844×390. Medidas reais comprovam botões visíveis e ausência de scroll inicial. Desktop/ranking SQLite em 1366×768 e 1920×1080 aprovados.

Screenshots de fixtures e capturas antes enviadas pelo usuário estão identificadas na galeria. Smoke de produção usa perfil isolado e partida real. Sem teste em smartphone físico. Arquivo auditoria/STATUS-V127.json registra SHA/deployment final do commit posterior de documentação, que não modifica o runtime.
