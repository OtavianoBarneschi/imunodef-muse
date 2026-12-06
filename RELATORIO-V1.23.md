# IMUnoDEF V1.23

Base V1.22; única nova versão V1.23. 20/20 arquivos encontrados. Dez substituições de personagens/emissor; cinco substituições de associações de talentos; Fragmentos e Portal substituem SVGs; três novas peças de prestígio (Suprema, recorde e ranking).

Registro central assets.js com IDs, dimensões e SHA-256. PNGs originais preservados em referencias/artes123 fora do runtime. Produção WebP quality94; alpha verdadeiro preservado, recorte pelo alpha com margem de 12 px quando disponível; proporções preservadas, tamanho máximo por função 256–768 px. Não houve geração de imagens ou substitutos. Originais 29.422.029 bytes; WebP 1.206.134 bytes.

| Original | Final em jogo/assets | Dimensões | Estado |
|---|---|---|---|
| Fragmentos antigênicos de membrana viva-1.png | interface/fragmentos.webp | [252, 256] | Integrada |
| Portal orgânico de profundidade infinita-2.png | interface/portal_endless.webp | [384, 381] | Integrada |
| Emblema supremo do anticorpo-3.png | interface/emblema_supremo.webp | [505, 512] | Integrada |
| Emblema celular do recorde infinito-4.png | interface/emblema_recorde.webp | [384, 380] | Integrada |
| Medalha de Escudo Celular Âmbar-5.png | interface/medalha_ranking.webp | [256, 256] | Integrada |
| Anticorpo robusto contra fragmento antigênico-6.png | interface/talento_strength.webp | [384, 384] | Integrada |
| Cadência secretora de anticorpos-7.png | interface/talento_agility.webp | [384, 383] | Integrada |
| Anticorpo encontra o ponto fraco-8.png | interface/talento_critChance.webp | [384, 384] | Integrada |
| Pulso protetor da barreira celular-9.png | interface/talento_wallPulse.webp | [384, 384] | Integrada |
| Barreira celular com dano de contato-10.png | interface/talento_wallDamage.webp | [382, 384] | Integrada |
| Biofilme-mãe colossal em camadas translúcidas-1.png | personagens/boss_biofilme_mae.webp | [640, 635] | Integrada |
| Colosso fúngico dos esporos-2.png | personagens/boss_colosso_fungico.webp | [640, 640] | Integrada |
| Célula-fábrica pulmonar violeta-3.png | personagens/boss_celula_fabrica.webp | [640, 640] | Integrada |
| Colônia Alfa_ núcleo carmim-4.png | personagens/boss_colonia_alfa.webp | [768, 768] | Integrada |
| Bacilo invasor em fundo transparente-6.png | personagens/bacilo_invasor.webp | [256, 249] | Integrada |
| Vírus espinhoso roxo-7.png | personagens/virus_espinhoso.webp | [256, 256] | Integrada |
| Bactéria encapsulada em gel turquesa-8.png | personagens/bacteria_encapsulada.webp | [256, 256] | Integrada |
| Fungo tóxico com sacos translúcidos-9.png | personagens/fungo_toxigenico.webp | [256, 246] | Integrada |
| Patógeno radial de seis lóbulos-10.png | personagens/patogeno_refratario.webp | [256, 254] | Integrada |
| Emissor IgG turquesa de perfil-11.png | emissores/emissor_igg.webp | [512, 508] | Integrada |

## Integração
Talentos: apenas strength/agility/critChance/wallPulse/wallDamage usam as cinco artes novas, inclusive nós, famílias e detalhes. Projetéis não foram substituídos por ícones de talentos. Fragmentos atualizados em todas as referências ativas. Portal mantém handler/bloqueio e área funcional. Supremo aparece na revelação da quinta evolução e no estado adquirido. Recorde somente em new-record118, sem atribuir posição global. Medalha nos acessos e título do ranking.

Inimigos e chefes mantêm IDs/tipos e orientação à esquerda. Renderer usa caixas visuais individuais com proporção real; cache foi ampliado para evitar cortes; barra CHEFE acima da silhueta. IgG remove a antiga compensação de rotação de 90 graus, preservando mira/origem de simulação. CSS object-fit mantém proporções.

## Testes e evidências
67 testes legados e check estático. Baselines visuais atualizadas explicitamente para os arquivos de apresentação e artes autorizados; não foram atualizadas fórmulas ou testes de regras. preservacao123.json verifica os arquivos de mecânica byte a byte contra V1.22.

Browser123: carregamento das 20 imagens, nenhum 404 de assets nem erro JS; quatro resoluções 1366×768/1920×1080/844×390/390×844; cinco inimigos, quatro chefes, cinco talentos, portal, Arsenal, Suprema e ranking. Combate nas capturas usa entidades reais em fixture sintética congelada, com freeze/flash; não é uma partida humana. Recorde Endless é fixture declarada, sem envio de score; confirmou ausência do emblema no resultado comum. Suprema adquirida por cinco transações reais; extra123 captura revelação real e vitória de chefe por simulação acelerada. Capturas em validacao/capturas-v123.

Comparação performance123: mesmo Chromium local headless, contextos isolados, 5 segundos por população estática de 1500/6000/11000 inimigos, com efeitos existentes. FPS V1.22: 97,4 / 36,0 / 23,4; V1.23: 117,4 / 36,6 / 24,2. Heap JS ~2,4–4,0 MiB versus ~2,5–4,1 MiB. Não há regressão relevante nessa amostra curta; não se atribui ganho garantido aos assets. JSON inclui carga, bytes e tempos. Não houve teste em celular físico ou GPU/VRAM.

Limites: sprites estáticos com transformações existentes, sem animações inventadas. Aparência auditada sobre os cenários reais; PNG original contém pequenos resíduos periféricos translúcidos que foram preservados para não apagar a arte. Não se alega ausência universal de halos em todo display. Memória decodificada depende das dimensões; JS heap não mede memória gráfica.

## Publicação
Estado será registrado em auditoria/STATUS-V123.json após push e confirmação.
