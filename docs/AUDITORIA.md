# Auditoria e actualização do website — OKUTONDA Technologies

Outubro de 2026 · Âmbito: site principal (`index`, `contacto`, `privacidade`, `termos`) e os cinco sites de produto (`produtos/edu`, `erp`, `pos`, `crm`, `hr`).

As alterações à marca e os conteúdos que precisam de validação estão num documento separado: [PROPOSTAS-MARCA.md](PROPOSTAS-MARCA.md).

---

## 1. Resumo

O site tinha **três bases técnicas diferentes** (Tailwind via CDN em cinco páginas, Bootstrap 5.3 no Edu e CSS próprio em três páginas), cinco paletas, três combinações de fontes e três bibliotecas de ícones. Cada página repetia o seu próprio CSS e JavaScript.

Agora todas as páginas usam a mesma base:

| Ficheiro | Função |
|---|---|
| `assets/css/tokens.css` | Tokens documentados: cores (tema escuro e claro), tipografia, espaçamento, raios, sombras e movimento. Liga os tokens às variáveis do Bootstrap. |
| `assets/css/okutonda.css` | Um único padrão por componente (botões, cartões, ícones, formulários, navegação, rodapé…). |
| `assets/js/okutonda.js` | Comportamento partilhado: tema, navegação, formulários e animações com anime.js v4. |

Bibliotecas (CDN jsDelivr, com verificação de integridade SRI): Bootstrap 5.3.3, Bootstrap Icons 1.11.3 e anime.js 4.5.0.

**Peso transferido por página** (medido em Chrome, sem cache):

| Página | Antes | Depois |
|---|---|---|
| Página principal | 2145 KB | 682 KB (−68%) |
| Okutonda Edu | 1805 KB | 566 KB (−69%) |
| Okutonda ERP | 3155 KB | 564 KB (−82%) |
| Okutonda POS | 3160 KB | 563 KB (−82%) |
| Contacto | 435 KB | 452 KB (+4%: passa a carregar Bootstrap e anime.js partilhados) |

---

## 2. Inconsistências encontradas e como foram resolvidas

### Cores
| Encontrado | Resolução |
|---|---|
| 56 cores hexadecimais e 138 valores `rgba()` diferentes, escritos directamente no código. | Escala de primitivos da marca + tokens semânticos (`--color-bg`, `--color-surface`, `--color-text`, `--color-primary`, `--color-border`, estados…). Fora de `tokens.css` não fica nenhuma cor solta. |
| Cinco azuis "principais": `#2F7BFA` (início), `#3E8EF7` (contacto), `#0066CC` (ERP), `#07274A` (legais) e um verde `#10B981` usado como "primária" no Edu. | Uma cor principal da marca (`#2F7BFA` no escuro, navy `#134A94` no claro). As cores de cada produto passam a **acento** (`--accent`) e já não competem com a marca. |
| Nomes de tokens invertidos nas páginas legais (`--ink: #ffffff`, `--paper: #07274a`). | Substituídos pelos tokens comuns. |
| Texto secundário com contraste insuficiente (por exemplo, `#71839E` sobre `#131D33` = 4,27:1). | Todos os pares de texto/fundo verificados: ≥ 5,0:1 nos dois temas (os valores estão anotados em `tokens.css`). |

### Tipografia
| Encontrado | Resolução |
|---|---|
| Três combinações: Inter + Space Grotesk + IBM Plex Mono; Inter + Syne (legais); Inter + Space Grotesk (produtos). | Uma única combinação: **Space Grotesk** (títulos), **Inter** (texto) e **IBM Plex Mono** (etiquetas técnicas). A Syne foi removida. |
| Tamanhos arbitrários, com etiquetas de 8, 9 e 10 px. | Escala fluida com `clamp()` (`--fs-xs` a `--fs-3xl`); o mínimo é 12 px. |
| Mistura de *Title Case* e maiúsculas iniciais em títulos e botões. | Maiúscula só no início da frase, como é norma em português. |

### Espaçamento, raios, sombras e transições
| Encontrado | Resolução |
|---|---|
| Margens e paddings em valores avulsos (`py-[...]`, 11, 13, 18 px…). | Escala de base 4 px (`--space-1` a `--space-10`) e `--section-y` fluido para as secções. |
| 28 declarações de raio diferentes (8, 9, 10, 11, 14, 16, 18, 22, 24, 32 px…). | 5 raios: `sm` 8 · `md` 12 · `lg` 20 · `xl` 32 · `pill`. |
| Cerca de 10 sombras diferentes. | 4 sombras (`sm`, `md`, `lg`, `glow`), afinadas para cada tema. |
| Cerca de 25 durações (`.07s` a `1.2s`) e várias curvas. | 4 durações (150 / 250 / 400 / 700 ms) e 2 curvas, partilhadas entre o CSS e o anime.js. |

### Componentes
| Encontrado | Resolução |
|---|---|
| Botões em pílula no início, com raio de 10 px no contacto e com paddings diferentes em cada página. | Um botão: pílula, Space Grotesk 600, altura mínima de 48 px. Quatro variantes: `brand`, `ghost`, `whatsapp` e `on-brand`. |
| Cartões, ícones e etiquetas com estilos diferentes para a mesma função (incluindo emojis 📊💼📦 como ícones). | Um único cartão (`card-okt`), um único bloco de ícone (`icon-tile`, 48 px) e um único badge (`badge-okt`). |
| Três bibliotecas de ícones: Font Awesome 6.4, Bootstrap Icons e emojis. | Só **Bootstrap Icons**. Todos os nomes de ícones foram validados automaticamente. |

### Textos
| Encontrado | Resolução |
|---|---|
| Nome do produto escrito de 7 formas: "Okutonda Edu", "Okenda Edu", "Okenda.Edu", "Okutonda.Edu", "Okutonda**ERP**" (no logótipo), "OkuEdu" (README) e "OkuERP" (imagem). | "Okutonda Edu / ERP / POS / CRM / HR" em todo o site (ver propostas). |
| Ortografia mista: "faturação" e "facturar", "exatamente" e "actualizações", "Diretora" e "Director". | Unificada na norma usada em Angola e pela AGT: **factura, facturação, actual, projecto, sector, director, electrónico…** |
| Construções do português do Brasil: "Sua empresa…", "planilhas", "Nossa equipa", "arrastar e soltar", "esfrie", "Customizado", "Real-Time", "Made in Angola", "Demo". | "A sua empresa…", "folhas de cálculo", "A nossa equipa", "arrastar e largar", "arrefeça", "Personalizado", "Tempo real", "Feito em Angola", "Demonstração". |
| Gralhas: "resolver o seu **problem**.", "Tarefas **Comercial**", "O que dizem **quem** já usa". | Corrigidas. |
| Seis verbos diferentes para pedir uma demonstração (Solicitar Demo, Solicitar Apresentação, Agendar Demonstração…) e cinco para o WhatsApp. | Um CTA por acção: **Pedir demonstração** · **Falar connosco** · **Falar no WhatsApp** · **Conhecer o Okutonda X** · **Enviar pedido**. |
| Horário: "08h00–18h00 + sábado" no contacto e "08h00–20h00" nas páginas legais. | Uniformizado pelo horário da página de contacto (**a confirmar**, ver propostas). |

### Código
| Encontrado | Resolução |
|---|---|
| Tailwind carregado via CDN (script de execução, desaconselhado em produção) e configurado de forma diferente em cada página. | Removido; o CSS é estático. |
| Os formulários do **contacto** e do **Edu** mostravam "Pedido enviado ✓" **sem enviar nada**: os pedidos perdiam-se. O contacto usava `name="modulo"`, que o PHP ignorava. | Todos os formulários enviam para `salvar-pedido.php`, com validação acessível. O PHP aceita agora campos opcionais (`produto`, `organizacao`, `alunos`, `tipo_ensino`). Foi acrescentado um formulário de demonstração ao ERP, CRM, HR e POS. |
| 32 `!important` (23 só no Edu). | 3, todos justificados em comentário (um utilitário de texto, o campo anti-spam e os estilos de impressão). |
| CSS e JavaScript repetidos em cada página (scroll, reveals, menu…). | Um ficheiro de JS partilhado; o comportamento é activado por atributos `data-*`. |
| Ficheiros mortos: `index - Copia.html`, `produtos/edu/index copy.html`. | Removidos (ficam no histórico do git). |
| 5 imagens duplicadas, byte a byte, de outras (`img/produtos/edu.png`, `erp.png` e `partners/partner1`, `3`, `6`). | Removidas. |
| Referências a imagens inexistentes (`erp-screenshot.png`, `edu-screenshot.png`) escondidas com `onerror`. | Removidas; o mockup passou a ser CSS e o Edu usa capturas reais. |
| Ligações partidas: `index.html#plataformas` (contacto) e `index.html#contact` (legais). | Corrigidas. Todas as ligações, âncoras e referências ARIA foram validadas automaticamente. |
| Páginas internas abertas em separador novo (`target="_blank"`). | Navegação no mesmo separador. O separador novo fica só para ligações externas. |

### Animações
| Encontrado | Resolução |
|---|---|
| O briefing referia o anime.js, mas **o anime.js não existia no projecto**, nem as timelines, os botões magnéticos ou o tilt 3D. | Implementados com anime.js v4: timeline de entrada no hero, revelação em cascata no scroll, contadores, botões magnéticos (deslocação máxima de 6 px) e tilt 3D (3° nos cartões de produto). |
| Pré-carregador de até 1,8 s em todas as visitas. | Só na primeira visita da sessão, com cerca de 0,35 s, e nunca com movimento reduzido. |
| O cursor personalizado escondia o cursor nativo. | Anel discreto e o cursor nativo mantém-se; desactivado em ecrãs táteis e com movimento reduzido. |
| As animações SVG do hub ignoravam `prefers-reduced-motion`. | Ficam em pausa. Com movimento reduzido, não corre nenhuma animação decorativa. |
| — | Melhoria progressiva: sem JavaScript, ou se o CDN do anime.js falhar, todo o conteúdo fica visível (testado). |

---

## 3. Requisitos técnicos — verificação

Testes automáticos em Chrome, nas 9 páginas, a 360 / 768 / 1280 / 1920 px e nos dois temas (72 combinações):

- **Responsivo:** zero páginas com scroll horizontal.
- **Acessibilidade:**
  - um único `h1` por página e títulos sem saltos de nível;
  - todas as imagens com `alt` e dimensões;
  - todos os botões de ícone com `aria-label`;
  - foco visível em todos os elementos;
  - ligação "Saltar para o conteúdo";
  - menu, FAQ, separadores e modal navegáveis por teclado (Esc fecha e devolve o foco);
  - contraste AA verificado por cálculo.
- **Performance:**
  - imagens em WebP com `srcset` (25–100 KB em vez de 470–650 KB);
  - `loading="lazy"` abaixo da dobra e pré-carregamento da imagem do hero;
  - todo o JavaScript com `defer`;
  - animações apenas com `transform` e `opacity` (excepção: a abertura do accordion do Bootstrap anima a altura).
- **SEO:**
  - `title` e `meta description` únicos em cada página;
  - Open Graph em todas as páginas, com imagem 1200×630 (`img/og-okutonda.jpg`);
  - `canonical` em todas as páginas;
  - JSON-LD (`Organization`, `ContactPage`, `SoftwareApplication`);
  - favicon e apple-touch-icon;
  - `lang="pt-AO"`;
  - `sitemap.xml` actualizado (faltava o contacto).
- **Interacção (testado):**
  - tema alterna e persiste;
  - FAQ;
  - validação e envio dos formulários;
  - menu móvel (fecha, salta para a secção e move o foco);
  - separadores e lightbox do Edu;
  - painel de sucesso após o envio.

---

## 4. Mantido intencionalmente

- **Logótipo, nome "OKUTONDA Technologies" e tom institucional.** Logótipo branco no escuro e navy no claro (ficheiros originais, apenas convertidos para WebP).
- **Paleta principal:** navy `#0B2F63` / `#134A94` e azul `#2F7BFA` / `#8FCBFF`. Os fundos escuros `#070B14` a `#131D33` são os mesmos de antes.
- **Tema escuro por defeito**, como na página principal. O modo claro é uma opção; sem escolha guardada, segue o sistema operativo (alterável numa linha no `<head>`).
- **Estrutura e ordem das secções** de todas as páginas: hero, números, parceiros, sobre, soluções, produtos, metodologia, sectores, FAQ, CTA, contacto e rodapé. Nos produtos: desafios, solução, funcionalidades, sectores e planos (POS) e, no Edu, as secções próprias. A única secção nova é **Clientes e testemunhos**, com placeholders.
- **Elementos identitários:** o hub de produtos animado do hero, a grelha e os blobs de fundo, o padrão "blueprint", as etiquetas em letra mono ("OKT · EDU") e a banda CTA em navy.
- **Mensagens-chave e textos**, com revisão apenas de ortografia, gramática e clareza. Os textos jurídicos mantêm o conteúdo; só foram feitos ajustes linguísticos (por exemplo, "senha" → "palavra-passe", "logs" → "registos", "browser" → "navegador").
- **Contactos, redes sociais e preços do POS**, exactamente como estavam.
- **Cores de cada produto** (verde Edu, azul ERP, âmbar POS, roxo CRM, rosa HR), agora como acento com contraste AA nos dois temas.
- **`salvar-pedido.php`:** mesmo funcionamento; só foram acrescentados campos opcionais.

---

## 5. Como manter

- **Mudar uma cor, fonte ou espaçamento:** editar só `assets/css/tokens.css`.
- **Novo componente:** reutilizar as classes de `okutonda.css` (`card-okt`, `icon-tile`, `btn btn-brand`…) e não escrever CSS dentro do HTML.
- **Animar um bloco:** acrescentar `data-reveal` (o próprio elemento) ou `data-reveal-group` (os filhos, em cascata). Botões magnéticos: `data-magnetic`. Tilt: `data-tilt="3"` dentro de `.tilt-scope`.
- **Placeholders:** procurar `[PREENCHER]` no projecto. Enquanto não houver dados, uma secção pode ser ocultada com o atributo `hidden`.
- **Imagens originais:** os PNG continuam em `img/` como originais de trabalho, mas já não são usados pelas páginas e podem ficar fora do servidor de produção.
