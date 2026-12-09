---
name: AgendaHC
description: Fila de marcação explicável da Central de Marcação do HC-UFPE, sobre o Framework SETISD.
colors:
  acao: "#1e56a0"
  acao-hover: "#184887"
  acao-suave: "#e3ecf7"
  lista-ink: "#0f5959"
  lista-bg: "#dcecec"
  espera-ink: "#7a4500"
  espera-bg: "#fbedd5"
  chegada-ink: "#56616b"
  chegada-bg: "#e9edf0"
  separar-ink: "#a33811"
  separar-bg: "#fbe4d9"
  ordem-ink: "#574887"
  ordem-bg: "#ebe7f5"
  agrupar-ink: "#1d5f7a"
  agrupar-bg: "#dff0f6"
  ok-ink: "#23663f"
  ok-bg: "#dff1e6"
  paper-bg: "#eef1f3"
  paper-sidebar: "#12222e"
  paper-active-link: "#1f3445"
  acima: "#b55a00"
  acima-ink: "#8a4700"
  faixa: "#eef1f3"
  faixa-ref: "#cddcea"
  surface: "#ffffff"
  surface-sunken: "#f6f8f9"
  ink: "#14181c"
  ink-muted: "#56616b"
  line: "#dde2e6"
  line-strong: "#b8c0c7"
  campo: "#8c877f"
  paper-disabled: "#e0e0e0"
  faixa-30: "#b5cbe0"
  faixa-60: "#5a82ab"
  faixa-90: "#d98a2b"
  faixa-90-mais: "#8a4700"
typography:
  figure-lg:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "1.875rem"
    fontWeight: 600
  figure:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 600
  headline:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
  position:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "1.125rem"
    fontWeight: 600
  title:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.375
  section:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
  body:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
  column-head:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.06em"
    textTransform: "uppercase"
  data:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
rounded:
  sm: "2px"
  default: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  cell-x: "8px"
  cell-y: "10px"
  gutter: "24px"
  panel: "20px"
components:
  button-acao:
    backgroundColor: "{colors.acao}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  button-acao-hover:
    backgroundColor: "{colors.acao-hover}"
  button-acao-disabled:
    backgroundColor: "{colors.paper-disabled}"
    textColor: "{colors.ink-muted}"
  button-secundario:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  motivo-lista:
    backgroundColor: "{colors.lista-bg}"
    textColor: "{colors.lista-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  motivo-espera:
    backgroundColor: "{colors.espera-bg}"
    textColor: "{colors.espera-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  motivo-chegada:
    backgroundColor: "{colors.chegada-bg}"
    textColor: "{colors.chegada-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  alerta-separar:
    backgroundColor: "{colors.separar-bg}"
    textColor: "{colors.separar-ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.default}"
    padding: "1px 6px"
  status-agendado:
    backgroundColor: "{colors.ok-bg}"
    textColor: "{colors.ok-ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.default}"
    padding: "1px 6px"
  fila-linha:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "10px 8px"
  fila-linha-selecionada:
    backgroundColor: "{colors.acao-suave}"
  fila-linha-subiu:
    backgroundColor: "{colors.lista-bg}"
  rail-item:
    textColor: "{colors.ink-muted}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
  rail-item-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  painel-detalhe:
    backgroundColor: "{colors.surface}"
    width: "352px (400px at 2xl)"
    padding: "16px 20px"
  sidebar:
    backgroundColor: "{colors.paper-sidebar}"
    width: "224px"
---

# Design System: AgendaHC

## Overview

**Creative North Star: "O laudo da fila"**

AgendaHC reads like a lab report (laudo) laid over a working queue. The Framework SETISD skeleton stays (sidebar shell, version in the sidebar footer, pt-BR), but the look is no longer the framework's: a deep ink-blue rail, a cool clinical gray ground instead of warm paper, IBM Plex Sans for words and IBM Plex Mono for every number a person compares. Structure comes from hairline rules and uppercase column heads, the way a laudo is ruled, not from cards.

The signature move is the reference range. A laudo prints each result next to its reference interval and flags what falls outside it; the queue prints each patient's wait next to the unit's limit as a small range bar, and flags ACIMA when the wait is over. The detail panel opens with a laudo-style identification block (prontuário, município, posição) in ruled rows.

**Key Characteristics:**
- Ink-blue rail (#12222e) with the white active item; cool gray ground; white work surfaces.
- One action color (laudo blue, acao) for buttons, links, focus and selection.
- Plex Sans for text, Plex Mono for positions, prontuários, dates, days and counts.
- The reference-range bar and the ACIMA flag in the Espera column.
- Ink-on-tint pairs as the semantic vocabulary, always with an icon and a text label.
- In-place re-rank motion with a persistent "subiu N" mark.

## Colors

Cool neutrals carry the structure. Color appears only as the laudo-blue action signal, the reference range and paired semantic chips.

### Primary
- **Ação Laudo Blue** (acao): every primary button, text link, focus outline, the active tab underline and the refresh control. Hover deepens to acao-hover. The pale tint acao-suave fills the selected queue row.

### Semantic pairs (ink on tint)
Each pair is used as dark text and icon on a light tint of the same hue. Every pair reaches at least 5.3:1.
- **Lista Teal** (lista-ink / lista-bg): the "Lista de prioridade" reason, the priority count in the summary strip, priority-list area names, and the "subiu N" re-rank mark and row wash.
- **Espera Amber** (espera-ink / espera-bg): the "Espera > N dias" reason, the median-wait figure and the over-60 total in Painel, and day counts in rows or unit cells that exceed the waiting limit.
- **Chegada Stone** (chegada-ink / chegada-bg): the "Ordem de chegada" reason and the Cancelado status. The tint alone, with ink text, backs the criteria pills in the ordering line.
- **Separar Vermilion** (separar-ink / separar-bg): conflict and failure. Used for the "Não no mesmo dia" combination alert, the combination-alert count, the Sem contato status, every error banner and inline error, the error toast, and the hover state of destructive Remover.
- **Ordem Violet** (ordem-ink / ordem-bg): the "Ordem obrigatória" combination alert only.
- **Agrupar Blue** (agrupar-ink / agrupar-bg): the "Agendar junto" combination alert and the Em contato status.
- **OK Green** (ok-ink / ok-bg): the Agendado no AGHU status and the scheduled-date line.

### Wait-band ramp
- **Faixas** (faixa-30, faixa-60, faixa-90, then faixa-90-mais, the dark waiting amber, for more than 90 days): the stacked wait-distribution bar and its legend in Painel. These values are inline in the bar component, not theme variables.

### Reference range
- **Faixa** (faixa) is the bar track and **Faixa Ref** (faixa-ref) the shaded reference zone, from zero to the unit limit, on a scale of 1.5 times the limit.
- **Acima** (acima, acima-ink): the marker, the day count and the ACIMA flag when a wait is over the limit. It belongs to the waiting family, never to errors.

### Neutral
- **Ground** (paper-bg, cool gray #eef1f3): app ground, the unit rail and the queue toolbar. Warm cream is retired on purpose.
- **Ink-blue Rail** (paper-sidebar), with paper-active-link for hover; the active item is solid white with rail-colored text.
- **Surface White** (surface): rows, the detail panel, the top bar, section panels and the login form side. **Sunken** (surface-sunken) for row hover and table heads.
- **Ink** (ink) for primary text. **Ink Muted** (ink-muted, cool gray, at least 5.5:1 on white) for secondary text, column heads and units.
- **Line** (line) for hairlines and rings. **Line Strong** (line-strong) for quiet dividers. **Campo** (campo) for input borders, at least 3:1 against white.

### Named Rules
**The Reason Owns the Color Rule.** A hue appears only because a reason or state named in text sits next to it. No color is decorative, and no chip or tag ships without its icon and label.

**The Amber Is Waiting Rule.** Amber is the waiting-time color. Summary figures and wait bands use it as a category color. In a row or per-unit cell, a day count turns amber only when it is over the unit rule's limit (or the 60-day Painel threshold), and stays in ink otherwise.

**The Vermilion Is Trouble Rule.** On chips, tags, text and alerts, vermilion means a conflict between exams or a failure that needs action, and never priority or waiting.

**The One Action Color Rule.** Acao (laudo blue) is the only action color. Lista teal is a reason, not a button.

## Typography

**Fonts:** IBM Plex Sans (400, 500, 600, 700) for text and IBM Plex Mono (500, 600) for data, both from Google Fonts, falling back to system sans and monospace.

**Character:** Plex is institutional and exact, with clear numerals; it separates AgendaHC from the rounded Nunito every other framework app keeps. Mono is not a costume here: it is used only where a laudo would print a value.

### Hierarchy
- **Figure large** (Mono 600, 30px): Painel totals.
- **Figure** (Mono 600, 20px): the summary strip above the queue.
- **Headline** (Sans 700, 20px, tight tracking): page title in the top bar, login heading.
- **Position** (Mono 600, 18px): queue position number.
- **Title** (Sans 700, 18px): patient name in the detail panel.
- **Section** (Sans 700, 16px): panel headings.
- **Body** (Sans 400 to 600, 14px): table cells; patient names 600.
- **Column head** (Sans 600, 11px, uppercase, 0.06em tracking): every table head, like the ruled columns of a laudo. This is the only uppercase in the product.
- **Data** (Mono 500/600, 12 to 14px): prontuários, request numbers, dates, day counts, version.

### Named Rules
**The Value Is Mono Rule.** Anything a person compares or copies (position, prontuário, solicitação, dates, days, counts, version) is set in Plex Mono. Words never are.

**The One Uppercase Rule.** Table column heads are the only uppercase text. No eyebrows, kickers or uppercase labels above headings.

## Layout

The shell is a full-height flex layout. The sidebar is 224px, collapses to 72px icons, and becomes an off-canvas drawer below md. Next to it are a 56px white top bar with the page title and the profile control, then a scrolling main area on paper.

The queue has three columns. On the left is a 240px unit rail (lg and up; below that it becomes a select). The center is the table section. On the right, a 352px (400px from 2xl) px detail panel opens only when a row is selected. While the panel is open the queue goes compact: the Combinação column folds into the Motivo cell, the summary collapses to one 12px line, the ordering line stops wrapping, and the rail is hidden. Each exam's name sits on its own line, with date, repeat count, unit and status on a second line.

The page gutter is 24px. Panel padding is 20px. Table cells are 8px wide by 10px tall in the queue and 12px tall in Painel. Vertical stacks use 4 to 12px gaps. Painel and Regras cap their content at 1280px. The queue table is fixed-layout with set widths for position, patient, wait, reason and combination, and the exams column takes the remaining space. Long lists render 60 patients, then offer "Mostrar mais 60".

**The Hairline Density Rule.** Rows are separated by 1px line borders, never by gaps or cards. Rows are top-aligned so a patient's stacked exams read as one row.

## Elevation & Depth

The system is flat and tonal. Depth comes from paper versus white surfaces, 1px line borders and 1px rings. The queue's sticky header uses paper at 95% with a small backdrop blur. Only two shadows exist:
- **Rail lift** (`0 1px 2px rgba(43,41,37,0.08)` with a 1px line ring): the active unit in the rail.
- **Toast** (`0 6px 20px -6px rgba(43,41,37,0.35)`): bottom-right toasts, ink background for success and info, with an inline "Desfazer" action after a priority inclusion or a final result (Agendado, Cancelado), vermilion for error, 8px radius, 14px/600 text.

The framework's `shadow-paper` (on its Card component) survives only on the inherited Login and Configurações screens. The Fila, Painel and Regras screens don't use it.

**The Ring, Not Shadow Rule.** Containers are surface white with a 1px line ring. A new shadow needs a state to justify it.

## Shapes

Corners are gently rounded and stay small. Bars use 2px. Status tags, alerts and icon buttons use 4px. Buttons, inputs, rail items and result options use 6px. Section panels and toasts use 8px. The fully rounded pill is reserved for the reason chip (MotivoChip), so a row's reason is the only rounded capsule on it.

## Components

### Buttons
- **Primary (acao):** white on acao, 14px/700, 6px radius, 6px × 12px padding (8px × 16px for "Salvar nova versão"). Hover turns acao-hover. Disabled uses the paper-disabled fill with ink-muted text.
- **Secondary:** surface with a 1px campo ring or border, ink 600 text, sunken on hover ("Incluir na lista de prioridade", "Mostrar mais 60").
- **Quiet:** muted text that darkens to ink on hover (Cancelar, Desfazer). **Text link:** acao 600–700, underline offset 2px, darkens on hover.
- **Destructive:** quiet muted text that gets a vermilion tint on hover only (Remover).

### Reason chip (MotivoChip)
A pill (full radius, 2px × 10px, 12px/700) with a 14px solid icon: list for Lista, clock for Espera. Ordem de chegada is the default reason, so it renders as plain ink-muted 600 text with its tray icon and no pill; pills mark the exceptions. Outside A chamar only the Lista pill stays, because the tab already says the rest. The title attribute carries the detailed reason. It appears in the row's Motivo column and in the detail-panel header.

### Status tag and combination alert
Small 4px-radius tags (1px × 6px, 12px/700) with a 12–14px icon. StatusTag stays hidden while an item is Pendente. Em contato, Sem contato, Agendado and Cancelado map to agrupar, separar, ok and chegada. AlertaCombinacao maps Separar, Ordem and Agrupar to their pairs, with the marcador guidance in its title. Pedido repetido (the same exam in two solicitações, RF015) is the one alert without a tint: white surface, ink text and a line-strong inset ring with a duplicate icon. It asks for a check, not an action, so it must not compete with Separar.

### Queue row
Surface white, sunken on hover, acao-suave when selected. A moved row is washed in lista-bg at 45% and keeps a "subiu N" tag (arrow up plus the count) next to its position. The tag stays until the next reload of the queue. The position is shown in 16px/800 tabular figures. The patient cell shows the name with the prontuário below it. Exams stack one per line with a short date, plus the unit when it differs from the current one.

### Contact tabs
Underline tabs sit on the bottom hairline of the queue header: A chamar, Em contato, Sem contato, Finalizados hoje. The active tab has a 2px acao underline and ink text, and each label carries its count in a 4px chegada tag. When anyone in Em contato has gone past the 24-hour answer window, a separar tag with "N > 24h" sits next to the count. Tabs filter the list but never renumber it: the position is always the patient's place in the whole queue, so gaps in A chamar mean someone is being contacted. Each tab except A chamar opens with a one-line sunken note that states its rule. In Em contato the Situação cell shows the hours waited, the hours left and who made the contact, and turns separar with "ofereça a vaga ao próximo" once the window is over.

### Slot cut line
With an exam filter on, a 64px number field "Vagas abertas" sits in the toolbar. In A chamar, a full-width row with a 2px dashed acao top border on acao-suave is inserted after the Nth patient: one slot per patient, because the same exam twice for one patient is flagged as Pedido repetido rather than counted as two slots. It reads "N vagas abertas acima desta linha", is announced by screen readers, and is skipped by the arrow-key row navigation. Zero slots does not draw a line. It shows an espera-tinted banner above the table instead, and every row stays visible.

### Patient message
When Em contato (with an offered date) or Agendado is chosen, the result form shows the ready-to-paste message in a sunken box with a "Copiar para o WhatsApp" button. The system never sends it. Example preparation texts are replaced by "[preparo a confirmar com a UDI]" until someone saves a reviewed text in Regras.

### Re-rank motion
Rows are keyed by patient and slide to their new index over 520ms with `cubic-bezier(0.16, 1, 0.3, 1)`. Entering rows fade in over 200ms and leaving rows fade out over 160ms. After a priority change, rows that moved up get the "subiu N" mark, a toast reports "Subiu de Xº para Yº", and the row scrolls into view. Positions are kept in sessionStorage so a re-rank made on another screen still animates when the queue opens. The detail panel enters with 180ms opacity and a 12px slide. Under `prefers-reduced-motion: reduce` the row slide, the row fades, the panel transition, the skeleton pulse and the refresh spinner are all removed.

### Inputs
Surface, 1px campo border, 6px radius, 14px ink text with ink-muted placeholder at full strength. Search has a 16px leading icon and on focus gets an acao border with a 2px acao ring at 20%. Result choices are radio cards (1px line ring, 2px acao ring when checked or keyboard-focused).

### Navigation
The charcoal sidebar uses gray-300 600 text with 20px outline icons and a 4px radius. Hover uses the active-link color at 70% with white text, and the active item gets solid paper-active-link with white text. The brand block shows AgendaHC 18px/800 with "Central de Marcação" 12px below it. The footer shows the app name and "Versão X | HC-UFPE", or "vX" when the sidebar is collapsed.

### Detail panel
A 400px white aside with a left hairline. It has a sticky header (name, prontuário, "Nº na fila" and the reason chip with its detail), then hairline-divided sections: alerts, exams with per-item "Registrar resultado", priority list, missing-data note and history. Each exam shows who requested it, the 24-hour contact status and attempt count, and a collapsible Preparo. A patient with two or more pending exams gets "Registrar para os N pendentes", which offers only Em contato, Sem contato and Cancelado. Scheduling stays per exam because each exam has its own date.

### Wait-band bar (BarraFaixas)
A stacked horizontal bar (10px, or 16px when tall, 2px radius, line track) with the four wait bands. It is exposed with `role="img"` and an aria-label listing every band.

## Do's and Don'ts

### Do:
- **Do** print the reason next to every colored mark: icon, text label, and a title for the detail.
- **Do** use acao for every action, link and focus state, and use acao-suave for selection.
- **Do** set every comparable number in tabular figures.
- **Do** say what is missing ("Sem prontuário no extrato", "sem dado") in ink-muted text instead of leaving a gap.
- **Do** keep keyboard paths: the roving-tabindex queue (arrow keys, Enter opens the panel and focuses its heading, Esc closes and returns focus to the row), a 2px acao focus-visible outline, sr-only labels on summary figures and search, and `role="alert"` on errors.
- **Do** keep re-rank motion in place and identity-preserving, and remove the slide under reduced motion.

### Don't:
- **Don't** color a row's day count amber when it is under the unit limit. Don't use vermilion chips, tags or text for anything that is not a conflict or a failure.
- **Don't** put a card inside a panel or separate rows with gaps. Use hairlines and rings.
- **Don't** use the framework's paper-primary/info/success/warning/danger fills for new actions. White text on them falls below 3:1.
- **Don't** add uppercase tracked labels or eyebrow text above headings.
- **Don't** convey state by tint alone. Every pair carries an icon and words.
- **Don't** glue facts together with a middle dot. Pick the separator for the job: a line break for a run of facts, parentheses for a qualifier, a comma between two clauses, a real column for logs, and `Intl.ListFormat` for lists ("data de retorno, município e telefone").
- **Don't** use a colon as a dramatic pause in a sentence ("Sem resposta há 31h: ofereça…"). Write two sentences.
- **Don't** put spec codes (RN, RF, D) or meeting dates on screen. They belong in the docs.
- **Don't** add a helper sentence that only describes the screen. Keep notes that state a rule the marcador must follow or say what is missing or example data.
