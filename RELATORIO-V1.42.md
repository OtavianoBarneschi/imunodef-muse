# IMUnoDEF V1.42

Incorpora o visual aprovado em e1221c3. A operação do ranking em produção continua na mesma API e no mesmo D1. Mecânicas, progressão, recompensas, regras 37, agenda 10 e formato dos saves permanecem da V1.40.

## Trilha original

As faixas foram compostas e sintetizadas para o jogo com o script scripts/compose142.py. Os MP3 distribuídos dispensam biblioteca externa ou gravação de terceiros.

| Contexto | Faixa |
|---|---|
| Entrada e configurações | Membrana |
| Mapa de campanha | Tecidos |
| Talentos, Arsenal e Adaptações | Sinapses |
| Fases normais ímpares | Homeostase |
| Fases normais pares | Fluxo |
| Fases de chefe no Normal | Biofilme |
| Infecção Severa | Severa |
| Endless | Infinito |

Em Configurações e na pausa, Música e Efeitos têm volumes independentes. A vitória usa fanfarra curta e um toque ascendente por estrela. Desbloqueios, conclusão da campanha e Adaptação inédita têm sinais adicionais. O aviso de início mostra fase, região e modo.

## Verificação

A evidência mobile usa Chromium com toque e viewport emulados. Hardware móvel físico fica fora da amostra.

- 135 testes automatizados e 264 recursos estáticos aprovados.
- Em 568×320 e 844×390, foram verificados HUD, aviso, pausa, controles, vitória e as oito faixas. Em 390×844, os controles de áudio foram verificados em retrato. O teste registrou a sequência de um, dois e três toques.
- A comparação controlada da Fase 5 preservou o estado de simulação. A mediana da amostra curta foi 16,7 ms por quadro em ambas as versões, com Chromium em desktop e mobile emulado.
