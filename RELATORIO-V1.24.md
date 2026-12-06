# IMUnoDEF V1.24 — cenários aprovados

Base: V1.23. Única nova versão: V1.24.

Pele V2 (fases 1–5), Intestino V2 (6–10), Pulmões V1 (11–16), Coração V2 (17–22). Fundos extraídos exclusivamente dos painéis superiores das pranchas aprovadas, sem geração adicional. Retângulos e hashes em manifest-cenarios124.json. Não há HUD, unidades ou projéteis ilustrados nos fundos.

Mapa ilustrado atualizado nos quatro quadrantes; coordenadas de fases, IDs internos, chefes, contagens, desbloqueios e saves preservados. campaign.js difere exclusivamente nos quatro nomes. Demais fontes de lógica são idênticas à V1.23. Sombra curta escura aplicada apenas ao desenho dos sprites de combate/projéteis, sem mudar hitboxes, física ou comportamento.

Validação: npm test e npm run check. O primeiro teste de preservação detectou hashes de apresentação antigos; baseline atualizado apenas para arquivos autorizados após comparação com V1.23. As capturas são do renderizador real com fixtures sintéticas congeladas (4/48 inimigos); não representam campanha inteira jogada. Matriz: quatro regiões, 1920×1080, 1366×768, 844×390 e 390×844. JSON registra erros de página e assets ausentes. Comparativo antes/novo em validacao/capturas-v124.

Contraste: vinheta e escurecimento já existentes preservados; sombra curta acrescenta separação de projéteis claros nos Pulmões e criaturas no Coração. A Pele conserva a lesão luminosa; Intestino mantém o centro escuro e as pregas periféricas. Conferência visual documentada nas capturas.

Publicação: consultar PUBLICACAO-V1.24.md para SHA, push e verificação real. Pendências devem ser registradas ali sem declarar sucesso não verificado.
