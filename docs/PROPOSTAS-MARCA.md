# Propostas e pontos para aprovação

Este documento separa o que **precisa de uma decisão da OKUTONDA** do trabalho técnico já feito ([AUDITORIA.md](AUDITORIA.md)). Nada disto foi aplicado sem estar marcado como provisório.

---

## A. Urgente — fora do âmbito visual, mas encontrado na auditoria

### A1. `.htaccess` na raiz pode bloquear o site inteiro
O ficheiro `.htaccess` na raiz contém `Require all denied`. O comentário diz que deveria proteger a pasta `/pedidos`, mas, colocado na raiz de um servidor Apache, **bloqueia todo o site**. O `salvar-pedido.php` já cria um `.htaccess` próprio dentro de `/pedidos`.
**Proposta:** remover o `.htaccess` da raiz ou movê-lo para `/pedidos/`. Não alterei este ficheiro porque depende da configuração do alojamento.

### A2. Os pedidos do contacto e do Edu perdiam-se
Os formulários dessas páginas mostravam "Pedido enviado ✓" sem enviar nada. Isto já está corrigido. **Convém confirmar no servidor** que a pasta `/pedidos` recebe os ficheiros após o deploy.

---

## B. Alterações à marca para aprovação

### B1. Nome dos produtos: "Okutonda Edu" ou "OkuEdu"? — *decidido: Okutonda Edu*
O site usa agora **Okutonda Edu, Okutonda ERP, Okutonda POS, Okutonda CRM e Okutonda HR**, como pediram. Há, no entanto, materiais que usam outra convenção:
- a imagem `img/hero/slider3.png` mostra "**Oku Platform**" com "OkuERP, OkuPOS, OkuHR, OkuCRM, OkuDocs, OkuPay, OkuBI e OkuLibrary";
- o `produtos/edu/README.md` chama-se "OkuEdu_website".

**Proposta:** decidir uma única convenção e alinhar estes materiais. Se a marca de família for "Oku Platform", o site pode passar a usá-la com uma alteração de texto (os nomes estão centralizados nos títulos, nos cartões e no rodapé).

### B2. Logótipo "Okenda.Edu"
Existe um logótipo próprio, `img/produtos/edu/logo/logotipo.png` ("Okenda.Edu — O caminho digital da educação", em laranja e azul), que o site do Edu não usava (mostrava o logótipo OKUTONDA com o texto "Okenda Edu"). Agora o site do Edu usa o logótipo OKUTONDA + a etiqueta "Edu", como os outros produtos.
**Pergunta:** "Okenda" é uma marca a manter ou um nome antigo a abandonar? O ficheiro continua no projecto até haver decisão.

### B3. Modo claro
Foi acrescentado um modo claro, construído com os mesmos tokens. O escuro continua a ser a identidade principal. Hoje, um visitante cujo sistema esteja em modo claro vê o site claro na primeira visita.
**Alternativa, se preferirem o escuro sempre por defeito:** no `<head>` de cada página, trocar `t || (m('(prefers-color-scheme: light)') ? 'light' : 'dark')` por `t || 'dark'`.

### B4. Sites de produto passam a escuro por defeito
Antes, os cinco sites de produto eram claros e o site principal escuro. Agora todos seguem o mesmo tema (escuro por defeito, com modo claro). Cada produto mantém a sua cor como acento.

### B5. Parceiros
Três dos sete "parceiros" da faixa eram o próprio logótipo OKUTONDA, com o texto "Parceiro". Foram removidos. Ficam Angola Cables, Host2Africa, GitHub e GitHub Actions, em silhueta monocromática para coerência nos dois temas. **Confirmar** se estas quatro relações devem aparecer como "parceiros" (o título da faixa é "Tecnologia e parceiros").

### B6. Ortografia
Todo o site segue a ortografia anterior ao Acordo de 1990 (factura, actual, projecto, director), que é a norma usada em Angola e nos documentos da AGT. O site anterior misturava as duas. Se a empresa preferir o Acordo de 1990, a mudança é mecânica.

---

## C. Conteúdos marcados com [PREENCHER]

Não foram inventados dados. Os números e nomes do site anterior que não têm origem verificável foram substituídos por placeholders visíveis. **Pesquisar `[PREENCHER]` no projecto.**

| Onde | O que estava | Porquê |
|---|---|---|
| Edu — hero | "+200 escolas parceiras", "+50k alunos geridos", "98% satisfação" | Sem fonte; contrasta com o tom prudente do site principal. |
| Edu — faixa de clientes | "Colégio ABC", "Escola Nova", "CFPAH", "Ens. Futura", "Colégio Elite" | Nomes aparentemente fictícios. |
| Edu — testemunhos | Maria Santos, António Ferreira, Clara Neto | Sem origem verificável ("Maria Santos" era também o exemplo do formulário). Publicar testemunhos falsos é um risco legal e reputacional. |
| Edu — benefícios | "80% menos tarefas manuais", "99% uptime garantido", "Resultados reais medidos em escolas" | Sem fonte; o "99% garantido" **contradiz os Termos de Uso §8** ("não garante disponibilidade ininterrupta"). |
| POS — solução | "+47% média de aumento nas vendas", "−80% tempo de fecho de caixa" | Sem fonte. |
| Todas — nova secção "Clientes e testemunhos" | — | Prova social pedida no briefing; aguarda clientes e testemunhos reais, autorizados por escrito. |

---

## D. Afirmações alteradas para coerência — confirmar

| Antes | Agora | Motivo |
|---|---|---|
| "Homologado pela AGT", "Certificado pela AGT", "Certificação AGT" (ERP, POS) | "Em conformidade com os requisitos da AGT" / "Conformidade AGT" | O site principal já usava a formulação prudente. **Se existir certificação formal, indiquem o número do certificado** e repomos "Certificado pela AGT" com essa referência. |
| POS: "24/7 Suporte técnico local" | "Local — Suporte técnico em Luanda" | Contradizia o horário publicado (segunda a sábado). |
| Edu: "encriptação ponta a ponta" | "dados cifrados em trânsito e em repouso" | Alinhado com a Política de Privacidade §5. |
| Edu: "dezenas de instituições confiam…" | "Seis razões para confiar…" | Sem fonte. |
| POS: "✓ Mais escolhido" (plano Pro) | "Recomendado" | "Mais escolhido" é uma afirmação de dados. |
| Horário nas páginas legais: "segunda a sexta, 08h00–20h00" | "segunda a sexta, 08h00–18h00; sábado, 09h00–13h00" | Uniformizado com a página de contacto. **Confirmar qual está certo.** |
| Preços do POS (15.000 e 35.000 Kz/mês) | Mantidos | **Confirmar** se continuam em vigor e se incluem IVA. |
| "Última actualização: Janeiro de 2025" (legais) | Mantido | O conteúdo jurídico não mudou. Se o horário (acima) for o correcto, actualizar a data. |

---

## E. Sugestões opcionais (não aplicadas)

1. **Capturas reais do ERP, POS, CRM e HR:** hoje mostram um mockup ilustrativo em CSS. Basta colocar a imagem dentro da `.browser-frame` (o sítio está comentado no HTML).
2. **Subconjunto do Bootstrap Icons:** a fonte completa pesa cerca de 127 KB e o site usa cerca de 95 ícones. Um subconjunto auto-alojado poupa cerca de 110 KB por página.
3. **Email próprio do domínio** (por exemplo, `geral@okutonda.com`) em vez de `okutonda@gmail.com`, para reforçar a credibilidade institucional.
4. **Remover do servidor de produção** as imagens que as páginas já não referenciam (9,3 MB no total): os PNG originais, de onde saíram as versões WebP, e ainda `img/logo/ChatGPT Image…png` (2 MB), `img/portfolio/*`, `img/images/wa.link_ud2wvm.png`, `img/partners/GitHubAction*.png`, `host2africa1.png`, `img/logo/logo-header.png` e `img/produtos/edu/hero/slider11.png`.
