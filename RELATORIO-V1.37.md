# V1.37 — validação e publicação

- **Base:** V1.36, maior versão encontrada nas pastas da raiz e de `OLD`.
- **Preset A:** dados V1.36 sem alteração. **B:** curva candidata da auditoria anterior. **C:** curva pedida para V1.37, com ATK 25 só no chefe 10 e Nutrientes 1/2/3/5 por faixa.
- **Compatibilidade:** o save experimental usa chave separada; uma cópia inicial do save antigo preserva o original. Batalhas V1.36 retomadas continuam em regras 35/onda 7. Novas batalhas de campanha usam regras 36/onda 8. Endless mantém as regras existentes.
- **Validação:** testes automatizados para 22 agendas em A/B/C, edição de parâmetros, chefe isolado, economia, prêmio único e checkpoint com recompensa personalizada. Na cópia local, teste Chromium de painel, JSON, CSV, vitória, derrota e isolamento de save. A produção é verificada sem o painel. `npm run check` valida os arquivos estáticos.
- **Limites:** o usuário informou ter feito e aprovado o playtest; a amostra e as métricas não foram fornecidas para auditoria independente. O painel e os resultados locais permanecem apenas na cópia experimental. Teste visual em Chromium desktop e largura móvel; aparelhos físicos não testados.
- **Suíte histórica:** sete testes `*-preservation.test.cjs` de V1.29–V1.33 exigem hashes exatos das versões antigas e falham sobre alterações intencionais da V1.37. Permanecem nos arquivos históricos; o `npm test` V1.37 executa 130 testes funcionais, incluindo os seis testes novos. `npm run check` e `npm run test:browser` também passaram.
- **Entrega:** usuário informou ter feito o playtest, aprovou a curva e autorizou a publicação em produção. O deploy e a URL serão registrados após verificação.
