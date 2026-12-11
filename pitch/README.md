# Apresentação final do AgendaHC

| Arquivo | O que é |
|---|---|
| `AgendaHC-pitch.pptx` | Deck editável, 14 slides, com o roteiro nas notas do apresentador. Importa no Google Slides. |
| `AgendaHC-pitch.pdf` | O mesmo deck em PDF. |
| `roteiro-fala.md` | Roteiro de fala cronometrado (cerca de 9min40s, sem o vídeo), com uma versão curta. |
| `demo/agendahc-demo.mp4` | Vídeo da demonstração: 1920×1080, 30 fps, 3min11s, sem áudio. |
| `demo/roteiro-video.md` | Fala para ler ao vivo sobre o vídeo, com os tempos de cada trecho. |
| `imagens/` | Telas do protótipo usadas nos slides, todas com dados sintéticos. |
| `fontes/` | IBM Plex Sans e IBM Plex Mono (licença OFL em `fontes/OFL.txt`). |

## Fontes

O deck usa IBM Plex Sans e IBM Plex Mono, mas não embute as fontes no `.pptx`. O Google Slides já tem as duas. No PowerPoint, instale os arquivos de `fontes/` antes de abrir, ou o texto cai numa fonte substituta. O PDF já sai com as fontes embutidas.

## Como regerar o deck

```bash
cd pitch
npm install
node gerar_deck.js
```

O tema de cores fica em `tema.json`. Para o PowerPoint mostrar essa paleta em Design, aplique o tema depois de gerar, com o `apply_theme.js` da skill de pptx, se você a tiver. O deck funciona sem isso, porque todas as cores estão nos próprios slides.

Para o PDF, converta com o LibreOffice tendo as fontes de `fontes/` instaladas:

```bash
soffice --headless --convert-to pdf AgendaHC-pitch.pptx
```

## Como regravar o vídeo

Veja a seção "Como regravar" em `demo/roteiro-video.md`.
