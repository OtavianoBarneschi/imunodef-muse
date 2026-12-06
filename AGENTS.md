# IMUnoDEF — governança permanente

Enumere numericamente as pastas DEFENDER V<major>.<minor> na raiz e em OLD. Crie a próxima versão a partir da maior; preserve integralmente as anteriores. Preserve artes aprovadas, campanha, saves, backups, compras e recompensas únicas. Documente migrações, testes e limitações com evidências reais. Entregue ZIP de auditoria sem dependências, caches, saves pessoais ou versões anteriores completas.

## Revisão de design

Para sugestões de melhoria visual, prepare comparativos locais de antes e depois para revisão. Use a mesma cena e, quando aplicável, o mesmo enquadramento e ritmo. Prefira uma galeria HTML com controles para alternar, arrastar a divisão ou reproduzir as opções lado a lado. Identifique cada proposta para permitir aprovações separadas e aguarde a aprovação explícita dos itens que entrarão em produção.

## Entrega e publicação

Nas entregas autorizadas para produção, implemente o escopo aprovado, teste, documente, revise git status e git diff, confirme git remote -v e branch e faça commit descritivo somente dos arquivos necessários. Faça push sem force e acompanhe o deploy até a verificação online. As propostas em revisão ficam disponíveis localmente até a aprovação.

O repositório publicável existente é publicacao/imunodef. Confirme sua configuração a cada entrega; a raiz do workspace é um repositório separado sem remoto, não é o alvo de produção. Fluxo verificado nesta sessão: origin https://github.com/OtavianoBarneschi/imunodef.git, main, Cloudflare Pages imunodef, saída jogo. A integração nativa com Git dispara deployment após push; acompanhe sem duplicar deploy. Reutilize o projeto, nunca force-push nem publique segredos, saves reais, caches, node_modules ou pacotes de auditoria no runtime.

Só declarar concluída/publicada depois de confirmar commit, push, status do deployment e abrir/testar https://imunodef.pages.dev/ com a versão esperada e pop-up do mapa. Considere CDN/cache. Se testes falharem ou faltar acesso/autenticação, pare na etapa segura e preserve as alterações. Relatório: versão local, SHA curto, branch, remoto, push, método/status do deploy, URL, validação visual/funcional e limitações. Nunca invente resultados.
