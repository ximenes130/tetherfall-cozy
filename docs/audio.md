# Áudio

Trilha lo-fi no espírito das playlists da Lofi Girl (jazz hop calmo, Rhodes, bateria boom bap preguiçosa, vinil e fita) e efeitos sonoros macios, afinados com a música. Tudo é gerado por síntese procedural em `scripts/gerar-audio.mjs`: nada é gravado à mão, a saída é determinística e cada ajuste é um parâmetro.

## Formato e geração

- WAV PCM 16 bit, mono, 22.050 Hz (os agudos acima de 11 kHz não fazem falta no lo-fi, e o arquivo cai a um quarto do estéreo 44,1 kHz).
- `npm run audio` gera `audio/musica/<id>.wav`, `audio/sfx/<id>.wav` e `audio/index.html` (página para ouvir cada faixa e disparar efeitos por cima). Leva menos de um minuto.
- `npm run audio -- --so <id>` gera um arquivo só. `npm run audio:verificar` confere formato, pico, duração e a emenda do loop.
- `audio/` não vai para o git. O workflow gera antes dos testes e antes de montar o site; `scripts/build-site.sh` copia a pasta.
- Sem Node no PATH: `ELECTRON_RUN_AS_NODE=1 "<VS Code>/Code.exe" scripts/gerar-audio.mjs`.

| Arquivo | Papel |
|---|---|
| `scripts/audio/dsp.mjs` | sorteio com semente, filtros, reverb (Freeverb), eco, fita (wow e flutter), saturação, vinil, sidechain, medidas |
| `scripts/audio/instrumentos.mjs` | Rhodes (FM), piano de feltro, baixo acústico e sintético, Karplus-Strong, pad, "aah", sino FM, marimba, vibrafone, flauta, bateria |
| `scripts/audio/teoria.mjs` | cifras, voicings com condução de vozes, swing, baixo, melodia por motivo |
| `scripts/audio/faixas.mjs` | tabela das faixas e níveis de mixagem (`MIX`) |
| `scripts/audio/compor.mjs` | forma, bateria, baixo, acordes, melodia, texturas, mixagem e master |
| `scripts/audio/efeitos.mjs` | receitas dos efeitos |
| `scripts/audio/wav.mjs` | leitura e gravação de WAV |

## Linguagem musical

- **Andamento** de 60 a 92 BPM, 4/4, swing de semicolcheia em 57%, caixa 15 ms atrasada, humanização de ±10 ms e ±12% de velocidade.
- **Harmonia**: acordes de 4 e 5 sons (maj7, m9, 9, 13, sus4), voicings sem fundamental no teclado entre D3 e D5, condução de vozes pelo menor movimento. Baixo na fundamental no tempo 1 e nota de aproximação (cromática ou quinta) no 4 e meio. Antecipação do acorde seguinte no "e" do 4 a cada dois compassos.
- **Tonalidades restritas** a Dó, Fá e Sol maiores e relativas (Lá, Ré e Mi menores, Ré dórico, Mi frígio, Sol mixolídio). A pentatônica de Dó (C D E G A) cabe em todas, e os efeitos tonais usam só essas notas: um efeito nunca desafina contra a música.
- **Forma** em 32 compassos: A (base, chimbal escuro), A' (entra a melodia), B (progressão substituta, 4 compassos só com bumbo e aro, contramelodia grave), A'' (melodia deslocada, virada no último compasso). As faixas de perigo têm 16 compassos: base e melodia.
- **Melodia**: motivo de 2 compassos, notas do acorde nos tempos fortes e escala nos fracos, pergunta e resposta a cada 4 compassos (a resposta termina na fundamental ou na 3ª, segurada).
- **Master lo-fi**: passa-altas 35 Hz, wow 0,35 Hz e flutter 5,5 Hz, saturação de fita, passa-baixas 5,5 kHz, vinil (estalos −34 dB, chiado −48 dB), sidechain de 3 dB do bumbo no teclado e nos pads, reverb por envio. RMS −20 dBFS, pico até −3 dBFS.
- **Loop sem emenda**: a cauda depois do último compasso volta para o início, e o master roda sobre duas voltas (fica a segunda, já em regime). Modulações (trêmolo, wow, vento) têm número inteiro de ciclos no loop.

## Faixas

| id | Quando toca | Tom / BPM | Progressão A | Progressão B | Voz e textura |
|---|---|---|---|---|---|
| `doca` | abertura, doca, Hangar, Oficina, mapa, árvore, fim | Dó maior / 72 | Fmaj9, Em7, Dm9, G13sus4 G13 | Am9, D9, Fmaj7, G7sus4 | Rhodes com trêmolo, baixo acústico, vassourinha |
| `gelo` | Campo de gelo | Sol maior / 78 | Cmaj9, Bm7, Em9, Am11 D9 | Cmaj7, D6, Bm7, Em9 | caixinha de música com eco, vento |
| `nebulosa` | Nebulosa densa | Ré dórico / 70 | Dm9, G13, Dm9, Fmaj7 Em7 | Bbmaj7, Am7, Gm9, C9sus4 | Rhodes e pad, "aah" formante |
| `ferro` | Cinturão de ferro | Lá menor / 84 | Am9, Fmaj7, Dm9, E7b9 | Cmaj7, G6, Fmaj7, E7sus4 E7 | guitarra abafada, bumbo mais cheio |
| `cemiterio` | Cemitério de naves | Mi menor / 68 | Em9, Cmaj7, Am9, B7sus4 B7 | Gmaj7, D/F#, Cmaj7, B7 | piano de feltro, fita mais gasta, rádio distante |
| `gigante` | Órbita de gigante | Fá maior / 66 | Fmaj9, Am7, Bbmaj7, C9sus4 | Dm9, Gm7, Bbmaj7, C13 | flauta, meio tempo, pads largos |
| `vazio` | Vazio profundo | Lá menor / 60 | Am(add9), Fmaj7#11, Am(add9), Em7 | Dm9, Fmaj7, Em7, Am(add9) | pad, sinos esparsos, só bumbo e chocalho, sub grave |
| `ions` | Tempestade de íons | Ré menor / 88 | Dm9, Bbmaj7, Gm9, A7sus4 A7 | Fmaj7, C9, Bbmaj7, A7 | vibrafone, chimbal em semicolcheias |
| `piratas` | onda pirata, do aviso até não restar pirata ativo | Mi frígio, pedal de Mi / 92 | Em(add9), Fmaj7/E, Em9, Dsus2/E | | baixo sintético com portamento, Rhodes saturado, caixa no meio tempo, toms |
| `chuva` | chuva de meteoros | Sol mixolídio, pedal de Sol / 80 | Gsus2, F/G, Cmaj7/G, Fmaj7/G | | arpejo dedilhado com eco pontuado, sinos de vento, prato invertido, estática |

Total de cerca de 40 MB, mas o jogo só baixa a faixa que vai tocar (2 a 5,4 MB cada).

## Comportamento no jogo (`js/jogo/audio.js`)

- Voo: faixa do bioma do trecho (`G.sec.vis.bk`); com a flag `scene` desligada, uma faixa por índice do trecho. Demais telas: `doca`. Pausa, ajuda, configurações e contêiner mantêm a faixa atual. Anúncio: silêncio.
- Troca com crossfade de 3 s. De um bioma para outro, só depois de 2 s estável no trecho novo. Cada faixa guarda a posição: ao voltar da doca ou do perigo, o bioma continua de onde parou. A primeira entrada começa num compasso sorteado.
- Perigo (flag `musPerigo`): pirata tem prioridade sobre chuva; entrada em 1,5 s, já no aviso da onda; volta ao bioma 4 s depois do fim do perigo. Desligada, o bioma segue com passa-baixas em 1,8 kHz.
- Pausa (flag `musDuck`): passa-baixas em 600 Hz e 40% do volume. `sorte3`, `nave_destruida` e `cinturao_fim` abaixam a música para 60% por 1,5 s.
- Carga: efeitos no primeiro toque (cerca de 2 MB); música sob demanda, com o bioma do trecho pré-carregado (inclusive na doca) e as faixas de perigo logo depois. Ficam decodificadas só `doca`, o bioma atual e as de perigo.
- O contexto de áudio roda a 22.050 Hz quando o navegador aceita (metade da memória e do processamento). Destrava no primeiro toque ou tecla e suspende com a aba escondida.
- Celular (`audUnlock`): o toque só conta como gesto no `pointerup`, `touchend` ou `click`, então todos esses tentam destravar, e qualquer gesto retoma o contexto enquanto ele não estiver rodando (o iOS fica em `interrupted` depois de ligação ou tela bloqueada). Dentro do gesto toca um buffer mudo, exigência do iOS antigo. Com a flag `audPlay` (padrão ligada), `navigator.audioSession.type='playback'` faz o som sair com a chave de silencioso do iPhone ligada (iOS 17+); o custo é pausar a música de outros apps.
- Configurações: botão "Música", flags `sfxWav`, `musPerigo`, `musDuck` e `audPlay`, volumes `musVol` e `sfxVol`.

## Efeitos

Regras: timbres redondos (seno, triângulo, sino FM, ruído filtrado, corda dedilhada), nada de onda quadrada crua; passa-baixas em 7 kHz; ataque de 2 ms e saída de 15 ms; pico −6 dBFS; notas tonais na pentatônica de Dó.

No jogo, `sfx(id)` toca o arquivo e devolve `false` se não puder (som ou flag desligados, arquivo ainda não carregado); toda chamada é `sfx('id')||snd(...)`, e o bipe antigo fica de reserva. `SFXL` (`js/dados/audio.js`) dá o ganho, o máximo de vozes, a variação de ±3% de altura e se o efeito abaixa a música.

| Grupo | ids |
|---|---|
| Interface | `ui_toque`, `ui_confirma`, `ui_negado`, `ui_abre`, `ui_volta`, `compra` |
| Reboque | `gancho`, `gancho_extra`, `soltar`, `trinca`, `cabo_rompe`, `entrega`, `entrega_rara`, `ancora`, `capsula`, `nano_descarga`, `ima` |
| Nave | `impacto`, `dano`, `combustivel1`, `combustivel2`, `reparo`, `nave_destruida` |
| Armas | `tiro`, `tiro_arpao`, `tiro_drone`, `missil`, `critico`, `feixe`, `pulso`, `investida`, `golpe`, `quebra`, `quebra_suja`, `fluxo`, `bloqueio` |
| Piratas | `alerta_onda`, `tiro_pirata`, `missil_pirata`, `laser_carga`, `laser_dispara`, `pirata_cai`, `explosao`, `cabo_cortado` |
| Mundo | `chuva_inicio`, `meteoro`, `meteorito`, `trecho_novo` |
| Sorte e prêmios | `sorte1`, `sorte2`, `sorte3`, `caixa_abre`, `premio` (sobe na pentatônica a cada prêmio), `iridio` |
| Telas | `anuncio_pronto`, `anuncio_ok`, `posto`, `viagem`, `cinturao_fim` (IV, V, I em Dó, 4 s) |

## Como afinar

- Faixa nova ou mudança de tom, andamento, progressão, voz: uma linha em `scripts/audio/faixas.mjs` (e em `MUS` de `js/dados/audio.js`, com o mesmo `bpm` e `bars`). Mantenha o tom compatível com a pentatônica de Dó.
- Equilíbrio entre instrumentos: `MIX` em `faixas.mjs` (dBFS de RMS por barramento).
- Efeito novo: receita em `scripts/audio/efeitos.mjs`, linha em `SFXL` e a chamada `sfx('id')||snd(...)` no ponto do jogo.
- Depois de mudar, `npm run audio`, `npm run audio:verificar` e ouvir em `http://localhost:8080/audio/index.html`.
