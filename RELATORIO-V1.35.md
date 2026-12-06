# IMUnoDEF V1.34 → V1.35

O Cisto microbiano blindado recebe o dano direto da Febre e os 5 de dano por segundo durante 3 segundos da Adaptação Febre Persistente. A fórmula normal da habilidade e o redutor de dano direto da Infecção Severa são preservados. A imunidade à Oxidação e ao congelamento e a ausência de repulsão pela Febre são preservadas. A ajuda dentro do jogo reflete a nova regra.

A mudança vale para novas tentativas, batalhas retomadas e Endless. Nenhum valor de HP, dano por contato ou velocidade foi alterado.

## Evidências

- 135/135 testes Node. Os novos casos verificam os três modos, a Oxidação, o congelamento, a imunidade do Patógeno Refratário e a persistência do dano da Febre durante o carregamento de checkpoints.
- Validação estática de 242 arquivos. O manifesto de release registra os sete arquivos de runtime novos ou alterados.
- Chromium em 1366 × 768 e 568 × 320. Tecla 3 em desktop e toque no botão Febre em mobile emulado. Na fase 11, o Cisto foi de 150 para 135 HP no Normal e de 750 para 712,5 HP na Severa, sem melhorias de Febre. Os perfis e o avanço até o Cisto são instrumentados. As capturas usam o navegador real.

## Publicação

Repositório `OtavianoBarneschi/imunodef`, branch de trabalho `codex/v1.35`, produção `main`. Integração Git nativa com Cloudflare Pages `imunodef`, saída `jogo`. A confirmação do SHA, do deploy e do teste de produção acompanha o ZIP.
