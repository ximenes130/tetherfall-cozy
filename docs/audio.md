# Áudio

Trilha lo-fi no espírito das playlists da Lofi Girl, entre o jazz hop calmo (Rhodes, bateria boom bap preguiçosa, vinil e fita) e o synthwave chill do "synthwave radio" (ritmo reto, caixa gated, baixo em colcheias, arpejos, pads com chorus, melodia em gancho), numa dose diferente por faixa, e efeitos sonoros macios, afinados com a música. Tudo é gerado por síntese procedural em `scripts/gerar-audio.mjs`: nada é gravado à mão, a saída é determinística e cada ajuste é um parâmetro.

## Formato e geração

- WAV PCM 16 bit, mono, 22.050 Hz (os agudos acima de 11 kHz não fazem falta no lo-fi, e o arquivo cai a um quarto do estéreo 44,1 kHz).
- `npm run audio` gera `audio/musica/<id>.wav`, `audio/sfx/<id>.wav` e `audio/index.html` (página para ouvir cada faixa e disparar efeitos por cima). Leva menos de um minuto.
- `npm run audio -- --so <id>` gera um arquivo só. `npm run audio:verificar` confere formato, pico, duração e a emenda do loop.
- `audio/` não vai para o git. O workflow gera antes dos testes e antes de montar o site; `scripts/build-site.sh` copia a pasta.
- Sem Node no PATH: `ELECTRON_RUN_AS_NODE=1 "<VS Code>/Code.exe" scripts/gerar-audio.mjs`.

| Arquivo | Papel |
|---|---|
| `scripts/audio/dsp.mjs` | sorteio com semente, filtros, reverb (Freeverb), eco, fita (wow e flutter), chorus, saturação, vinil, sidechain, medidas |
| `scripts/audio/instrumentos.mjs` | Rhodes (FM), piano de feltro, baixo acústico e sintético, Karplus-Strong, pad, lead e pluck de sintetizador, "aah", sino FM, marimba, vibrafone, flauta, bateria (com caixa gated, palmas e tom eletrônico) |
| `scripts/audio/teoria.mjs` | cifras, voicings com condução de vozes, swing, baixo, ritmo de motivo (com swing ou reto), melodia por motivo ou gancho |
| `scripts/audio/faixas.mjs` | tabela das faixas (campos explicados no cabeçalho) e níveis de mixagem (`MIX`) |
| `scripts/audio/compor.mjs` | forma, bateria, baixo, acordes, melodia, arpejo, texturas, mixagem e master |
| `scripts/audio/efeitos.mjs` | receitas dos efeitos |
| `scripts/audio/wav.mjs` | leitura e gravação de WAV |

## Linguagem musical

- **Dose de synthwave por faixa**: baixa (doca, cemitério, vazio: swing leve ou bateria lo-fi, Rhodes ou feltro), média (gelo, nebulosa, gigante, chuva) e alta (ferro, íons, piratas: lead de sintetizador, bumbo reto, bombeado do sidechain).
- **Andamento** de 64 a 100 BPM, 4/4. Swing por faixa: 53% nas de dose baixa com bateria lo-fi, reto (50%) nas outras. Humanização de ±10 ms com swing e ±5 ms no reto, ±12% de velocidade. Caixa 15 ms atrasada no lo-fi, 4 ms no synthwave.
- **Bateria synthwave**: `synth` (bumbo em 1, "e" do 2 e 3, caixa gated e palmas em 2 e 4, chimbal em colcheias, aberto no "e" do 4), `synthMeio` (meio tempo, caixa no 3) e `synthAgit` (bumbo nos quatro tempos, chimbal em semicolcheias). Virada de toms eletrônicos descendentes no último compasso de cada bloco de 8. A caixa gated é corpo mais cauda de ruído que segura 180 ms e corta seco.
- **Harmonia**: tríades, sus2, sus4 e add9 nas faixas mais synthwave (Am F C G no ferro, Dm B♭ F C nos íons), acordes de 4 sons nas mais lo-fi. Voicings sem fundamental no teclado entre D3 e D5, condução de vozes pelo menor movimento. Antecipação do acorde seguinte no "e" do 4 a cada dois compassos.
- **Baixo**: `baixo` (acústico, fundamental no 1 e aproximação no 4 e meio), `sub`, `sint` (portamento), `oitavas` (colcheias alternando fundamental e oitava) e `pulso` (colcheias na fundamental, a última já no acorde seguinte).
- **Teclado**: Rhodes com trêmolo, feltro, pad e `juno` (pad mais claro com chorus de duas vozes, ciclos inteiros no loop); `x+juno` soma o pad ao Rhodes ou ao feltro.
- **Arpejo** (`arp`): colcheias ou semicolcheias subindo e descendo pelo acorde, uma oitava acima, em pluck de sintetizador, corda dedilhada ou guitarra abafada. O filtro do pluck abre ao longo de A.
- **Tonalidades restritas** a Dó, Fá e Sol maiores e relativas (Lá, Ré e Mi menores, Ré dórico, Mi frígio, Sol mixolídio). A pentatônica de Dó (C D E G A) cabe em todas, e os efeitos tonais usam só essas notas: um efeito nunca desafina contra a música.
- **Forma** em 32 compassos: A (base, chimbal escuro), A' (entra a melodia), B (progressão substituta, 4 compassos só com bumbo e aro, contramelodia grave), A'' (melodia deslocada, virada no último compasso). Com gancho, A'' repete A' dobrada uma oitava, e B fica só com o arpejo quando a faixa tem um. As faixas de perigo têm 16 compassos: base e melodia.
- **Melodia**: motivo de 2 compassos, notas do acorde nos tempos fortes e escala nos fracos, pergunta e resposta a cada 4 compassos (a resposta termina na fundamental ou na 3ª, segurada). Com `hook`, o ritmo é reto e legato e o primeiro motivo vira gancho: os seguintes repetem as mesmas alturas, reencaixadas no acorde que soa. Com `penta`, os tempos fracos ficam na pentatônica do tom.
- **Master lo-fi**: passa-altas 35 Hz, wow 0,35 Hz e flutter 5,5 Hz, saturação de fita, passa-baixas 5,5 kHz (6,5 a 7 kHz nas mais synthwave), vinil (estalos −34 dB, chiado −48 dB, 3 a 6 dB menos nas mais synthwave), sidechain do bumbo no teclado, nos pads e no arpejo (3 dB; 4 a 5 dB, também no baixo, nas mais synthwave), reverb por envio. RMS −20 dBFS, pico até −3 dBFS.
- **Loop sem emenda**: a cauda depois do último compasso volta para o início, e o master roda sobre duas voltas (fica a segunda, já em regime). Modulações (trêmolo, wow, chorus, vento) têm número inteiro de ciclos no loop.

## Faixas

| id | Quando toca | Tom / BPM | Progressão A | Progressão B | Voz e textura |
|---|---|---|---|---|---|
| `doca` | abertura, doca, Hangar, Oficina, mapa, árvore, fim | Dó maior / 76 | Fmaj7, Em7, Am(add9), Gsus4 G | Dm7, Em7, Fmaj7, Gsus2 G | dose baixa, sem melodia (é fundo para quem passa muito tempo nos menus): Rhodes com trêmolo e pad juno, baixo acústico, vassourinha, pluck bem baixo |
| `gelo` | Campo de gelo | Sol maior / 84 | Cmaj7, D(add9), Em7, Bm7 | Am7, Cmaj7, D, Em | dose média: caixinha de música com eco, baixo em oitavas, arpejo em semicolcheias, bateria synth, vento |
| `nebulosa` | Nebulosa densa | Ré dórico / 76 | Dm7, G(add9), Dm7, Csus2 C | Bbmaj7, F, Gm7, Csus4 C | dose média: pad juno, "aah" formante, meio tempo, baixo pulsado, pluck com eco pontuado |
| `ferro` | Cinturão de ferro | Lá menor / 92 | Am, F, C, G | Dm7, Am, F, Esus4 E | dose alta: lead de sintetizador, guitarra abafada em semicolcheias, baixo em oitavas, bumbo mais cheio |
| `cemiterio` | Cemitério de naves | Mi menor / 72 | Em, Cmaj7, G, D/F# | Am7, Em, Cmaj7, Bsus4 B7 | dose baixa: piano de feltro e pad juno, meio tempo com caixa gated, fita mais gasta, rádio distante |
| `gigante` | Órbita de gigante | Fá maior / 72 | Fmaj7, Am, Bbmaj7, Csus4 C | Dm7, Am7, Bbmaj7, C | dose média: flauta, meio tempo, pad juno largo, baixo pulsado, pluck lento |
| `vazio` | Vazio profundo | Lá menor / 64 | Am(add9), Fmaj7#11, C, Em7 | Dm7, Fmaj7, Em7, Am(add9) | dose baixa: pad juno, sinos esparsos, só bumbo e chocalho, sub grave, pluck quase inaudível |
| `ions` | Tempestade de íons | Ré menor / 96 | Dm, Bb, F, C | Gm7, Dm, Bbmaj7, Asus4 A7 | dose alta: lead de sintetizador, bumbo nos quatro tempos, chimbal em semicolcheias, baixo em oitavas |
| `piratas` | onda pirata, do aviso até não restar pirata ativo | Mi frígio, pedal de Mi / 100 | Em(add9), Fmaj7/E, Em9, Dsus2/E | | dose alta: baixo sintético com portamento, Rhodes saturado, lead saturado, bumbo nos quatro tempos, toms |
| `chuva` | chuva de meteoros | Sol mixolídio, pedal de Sol / 88 | Gsus2, F/G, Cmaj7/G, Fmaj7/G | | dose média: arpejo dedilhado com eco pontuado, sinos de vento, bateria synth, prato invertido, estática |

Total de cerca de 37 MB, mas o jogo só baixa a faixa que vai tocar (1,6 a 5 MB cada).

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
