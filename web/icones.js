/* Ícones do Entre Nós: um traço só, desenhados aqui (sem biblioteca e sem rede).
 *
 * As telas e o núcleo em Python continuam escrevendo emoji ("🎂 Aniversário"). Este arquivo troca, na
 * página, o emoji da interface pelo desenho correspondente. O texto da pessoa nunca é tocado:
 * citações, textos de registro e campos ficam exatamente como foram escritos.
 */
'use strict';

(() => {
  const SVG = 'http://www.w3.org/2000/svg';

  // Grade de 24, traço de 1.75. Um "." no começo do caminho = preenchido.
  const DESENHOS = {
    coracao: ['M12 20C6 16 3 12.6 3 8.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.9C21 12.6 18 16 12 20Z'],
    partido: ['M12 20C6 16 3 12.6 3 8.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.9C21 12.6 18 16 12 20Z', 'M12 7l-2 3.5 3.5 2L12 16'],
    aliancas: ['M8.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z', 'M15.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z'],
    marcador: ['M7 4h10v16l-5-4-5 4V4Z'],
    caneta: ['M4 20l1-4.5L16 4.5a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19 4 20Z', 'M14 6.5l3.5 3.5'],
    tulipa: ['M7 4.5c0 0 2 .6 2.8 2L12 3.5l2.2 3c.8-1.4 2.8-2 2.8-2V9a5 5 0 0 1-10 0V4.5Z', 'M12 14v7', 'M12 20c-3.5 0-5.5-1.8-6-5 3 0 5.5 1.5 6 5Z'],
    broto: ['M12 21v-9', 'M12 12C12 8 9 5.5 4.5 5.5 4.5 9.5 7.5 12 12 12Z', 'M12 15c0-3.5 2.5-5.5 7-5.5 0 3.5-2.5 5.5-7 5.5Z'],
    calendario: ['M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z', 'M4 10h16', 'M8.5 3v4M15.5 3v4'],
    lupa: ['M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z', 'M15.5 15.5 20.5 20.5'],
    livro: ['M12 6.5C10 5 7 4.5 3.5 4.5V18c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5Z', 'M12 6.5V20'],
    ajustes: ['M4 8h7M17 8h3M4 16h3M13 16h7', 'M14 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z', 'M10 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z'],
    cadeado: ['M6.5 11h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5v-6A1.5 1.5 0 0 1 6.5 11Z', 'M8 11V8a4 4 0 0 1 8 0v3'],
    fala: ['M5.5 5h13A1.5 1.5 0 0 1 20 6.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 4v-4h-1A1.5 1.5 0 0 1 4 14.5v-8A1.5 1.5 0 0 1 5.5 5Z'],
    presente: ['M4 9h16v4H4Z', 'M5.5 13v7h13v-7', 'M12 9v11', 'M12 9C9 9 7 7.8 7 6a2 2 0 0 1 2-2c1.8 0 3 2 3 5ZM12 9c3 0 5-1.2 5-3a2 2 0 0 0-2-2c-1.8 0-3 2-3 5Z'],
    relogio: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 8v4.5l3 1.8'],
    espelho: ['M12 3c3.3 0 5.5 3 5.5 6.5S15.3 16 12 16s-5.5-3-5.5-6.5S8.7 3 12 3Z', 'M12 16v5M8.5 21h7', 'M9.5 9.5c0-1.5.8-2.8 2-3.2'],
    brilho: ['M12 3.5c.6 5 3 7.6 8 8.5-5 .9-7.4 3.5-8 8.5-.6-5-3-7.6-8-8.5 5-.9 7.4-3.5 8-8.5Z'],
    lampada: ['M9 17.5c0-2.5-3-4-3-7.8a6 6 0 0 1 12 0c0 3.8-3 5.3-3 7.8Z', 'M10 21h4'],
    certo: ['M5 12.5l4.5 4.5L19 7'],
    xis: ['M6 6l12 12M18 6 6 18'],
    lixeira: ['M4.5 7h15M9.5 7V4.5h5V7', 'M6.5 7l.8 13h9.4l.8-13', 'M10.5 11v5.5M13.5 11v5.5'],
    lugar: ['M12 21c-4-4-6.5-7.3-6.5-11a6.5 6.5 0 0 1 13 0c0 3.7-2.5 7-6.5 11Z', 'M12 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z'],
    estrela: ['M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.8Z'],
    alerta: ['M12 4.5 21 19.5H3L12 4.5Z', 'M12 10v4.5M12 17v.1'],
    repetir: ['M5 11a7 7 0 0 1 12.3-3.5L19.5 10M19.5 5v5h-5', 'M19 13a7 7 0 0 1-12.3 3.5L4.5 14M4.5 19v-5h5'],
    pessoa: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M4.5 20c.7-3.5 3.5-5.5 7.5-5.5s6.8 2 7.5 5.5'],
    pessoas: ['M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z', 'M2.5 19.5c.6-3.2 3-5 6.5-5s5.9 1.8 6.5 5', 'M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.8 3.1 2.4 3.5 4.7'],
    nuvem: ['M7 18.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7.5A3.8 3.8 0 0 1 17 18.5H7Z'],
    chuva: ['M7 15a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7.5A3.8 3.8 0 0 1 17 15H7Z', 'M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5'],
    bolo: ['M5 12.5h14V20H5Z', 'M5 16c1.2 0 1.2 1 2.3 1s1.2-1 2.4-1 1.1 1 2.3 1 1.2-1 2.3-1 1.2 1 2.4 1 1.2-1 2.3-1', 'M12 12.5V8.5M12 6V4'],
    salvar: ['M12 4v10.5M7.5 10.5 12 15l4.5-4.5', 'M4.5 16v3.5h15V16'],
    enviar: ['M12 15V4.5M7.5 8.5 12 4l4.5 4.5', 'M4.5 16v3.5h15V16'],
    caixa: ['M4 8l8-4 8 4v8.5l-8 4-8-4V8Z', 'M4 8l8 4 8-4M12 12v8.5'],
    camadas: ['M12 4l8.5 4.5L12 13 3.5 8.5 12 4Z', 'M3.5 13 12 17.5l8.5-4.5'],
    carta: ['M4 6h16v12.5H4Z', 'M4 7l8 6.5L20 7'],
    nao: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M6.5 6.5l11 11'],
    mais: ['M12 5v14M5 12h14'],
    lua: ['M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z'],
    xicara: ['M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z', 'M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16', 'M8.5 3.5v2.5M12.5 3.5v2.5'],
    mala: ['M5 8h14a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V9.5A1.5 1.5 0 0 1 5 8Z', 'M9 8V5h6v3', 'M3.5 13h17'],
    casa: ['M4 11.5 12 4.5l8 7', 'M6 10v9.5h12V10', 'M10 19.5V14h4v5.5'],
    predio: ['M5.5 20V5h8v15M13.5 10h5v10', 'M3.5 20h17', 'M8.5 8.5h2M8.5 12h2M8.5 15.5h2'],
    elo: ['M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    olho: ['M2.5 12C5 7.8 8 5.8 12 5.8s7 2 9.5 6.2c-2.5 4.2-5.5 6.2-9.5 6.2S5 16.2 2.5 12Z', 'M12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z'],
    semVer: ['M3 9.5c2.3 3.2 5.2 4.8 9 4.8s6.7-1.6 9-4.8', 'M12 14.5V18M6.5 13 4.8 16M17.5 13l1.7 3'],
    alvo: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z'],
    talher: ['M7.5 3.5V21M4.5 3.5V8a3 3 0 0 0 6 0V3.5', 'M17 21v-7.5M17 13.5c-2 0-3-1.5-3-4.5 0-3.5 1.5-5.5 3-5.5v10Z'],
    filme: ['M4 9h16v11H4Z', 'M4 9l-.5-3.5L19 3.5l.5 3L4 9ZM9 4.8l2 3M14 4.2l2 3'],
    pergunta: ['M8.5 9a3.5 3.5 0 1 1 5.5 2.9c-1.3.9-2 1.6-2 3.1', 'M12 18.5v.1'],
    balanca: ['M12 4v16M8 20h8M5 7.5h14', 'M5 7.5 2.5 14h5L5 7.5ZM19 7.5 16.5 14h5L19 7.5Z'],
    globo: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M4 12h16M12 4c2.5 2.2 3.5 5 3.5 8s-1 5.8-3.5 8c-2.5-2.2-3.5-5-3.5-8s1-5.8 3.5-8Z'],
    curativo: ['M13.5 5a4 4 0 0 1 5.5 5.5L10.5 19A4 4 0 0 1 5 13.5L13.5 5Z', 'M9.5 9l5.5 5.5', 'M12 11.9v.1'],
    sino: ['M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5Z', 'M10 21h4'],
    paleta: ['M12 4a8 8 0 1 0 0 16c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18c1.3 0 2-1 2-2.5C20 7.5 16.5 4 12 4Z', 'M8 11v.1M11 8v.1M15 8.5v.1'],
    sair: ['M13 4.5H5.5v15H13', 'M10 12h10M16.5 8.5 20 12l-3.5 3.5'],
    taca: ['M6.5 4h11l-1 6a4.6 4.6 0 0 1-9 0l-1-6Z', 'M12 14v6M8.5 20h7'],
    sorvete: ['M7 11a5 5 0 1 1 10 0Z', 'M7.5 11 12 21l4.5-10'],
    sol: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4'],
    arvore: ['M12 3 6 11h3l-4 6h14l-4-6h3L12 3Z', 'M12 17v4'],
    folha: ['M5 19C4 10 9 5 19.5 4.5 20 15 14.5 19.5 7.5 17', 'M5 19.5C7.5 15 10.5 12 14 10'],
    quadro: ['M4 5h16v14H4Z', 'M4 16l5-5 4 4 2.5-2.5L20 17', 'M15.5 8.5v.1'],
    musica: ['M9 17.5V5.5l10-2v12', 'M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 2.5-2.5A2.5 2.5 0 0 0 6.5 15ZM16.5 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 2.5-2.5 2.5 2.5 0 0 0-2.5-2.5Z'],
    sacola: ['M5.5 8.5h13l1 11.5h-15l1-11.5Z', 'M9 11V7a3 3 0 0 1 6 0v4'],
    tomada: ['M7 9h10v3a5 5 0 0 1-10 0V9Z', 'M9.5 9V4.5M14.5 9V4.5M12 17v4'],
    folhaPapel: ['M6.5 3.5h7.5L18.5 8v12.5h-12v-17Z', 'M13.5 3.5V8.5h5', 'M9.5 13h6M9.5 16.5h4'],
    chip: ['M7 7h10v10H7Z', 'M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5'],
    escudo: ['M12 3.5 19 6v5.5c0 4.5-2.8 7.3-7 9-4.2-1.7-7-4.5-7-9V6l7-2.5Z'],
    chave: ['M8 11.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M11 12.7 19.5 4.5M16 8l2.5 2.5'],
    celular: ['M8 3.5h8A1.5 1.5 0 0 1 17.5 5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5Z', 'M11 17.5h2'],
    pular: ['M5 6l8 6-8 6V6Z', 'M18 6v12'],
    saude: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 8.5v7M8.5 12h7'],
    festa: ['M12 3.5c3 0 5 2.2 5 5.2 0 3.3-2.3 6.3-5 6.3s-5-3-5-6.3c0-3 2-5.2 5-5.2Z', 'M12 15c-1.5 2 1.5 3.5 0 6'],
    rosto1: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M9 10.5v.1M15 10.5v.1'],
    rosto2: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M9 10v.1M15 10v.1M8.5 16c2-2 5-2 7 0'],
    rosto3: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M9 10v.1M15 10v.1M9 15h6'],
    rosto4: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M9 10v.1M15 10v.1M8.5 14c2 2 5 2 7 0'],
    rosto5: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M8 10.5c.5-1 1.5-1 2 0M14 10.5c.5-1 1.5-1 2 0M8 13.5h8c-.5 2.5-2 3.5-4 3.5s-3.5-1-4-3.5Z'],
    // A certeza se lê pela forma, não só pela cor: cheio, metade, vazio, interrogação.
    confirmado: ['.M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z'],
    observado: ['M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', '.M12 5a7 7 0 0 0 0 14Z'],
    inferencia: ['M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z'],
    incerto: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M10 10.2a2 2 0 1 1 3.1 1.7c-.7.5-1.1.9-1.1 1.7M12 16.3v.1'],
  };

  const NOMES = {
    coracao: '💙💚💛❤💞💘🫶', partido: '💔', aliancas: '💑🤝', caneta: '✍✏📝', tulipa: '🌷', broto: '🌱',
    calendario: '📅📆🗓', lupa: '🔎🔍', livro: '📖📚🎓', ajustes: '⚙', cadeado: '🔒🔐', fala: '💬🗨🗣💭🤔',
    presente: '🎁🎀', relogio: '🕰🕘⏱⏰⏳', espelho: '🪞', brilho: '✨', lampada: '💡', certo: '✔✅', xis: '❌',
    lixeira: '🗑', lugar: '📍', marcador: '📌', estrela: '⭐🌠', alerta: '⚠', repetir: '🔁🔄', pessoa: '👤🙋🧑👩',
    pessoas: '👥👪👨🫂', nuvem: '☁', chuva: '🌧🌦', bolo: '🎂', salvar: '💾📥⬇', enviar: '📤', caixa: '📦🗂',
    camadas: '🧩🧹', carta: '💌', nao: '🚫🙅✋', mais: '➕', lua: '🌙', xicara: '☕', mala: '🧳✈💼', casa: '🏠',
    predio: '🏙🏨', elo: '🔗🧷', olho: '👀🔭', semVer: '🙈', alvo: '🎯🧭', talher: '🍽', filme: '🎬📺',
    pergunta: '❔❓', balanca: '⚖', globo: '🌐', curativo: '🩹', sino: '🔔', paleta: '🎨', sair: '👋', taca: '🍻',
    sorvete: '🍦', sol: '🏖', arvore: '🌳🎄', folha: '🍃🕊', quadro: '🖼📸', musica: '🎶🎵', sacola: '🛍', tomada: '🔌',
    folhaPapel: '📄', chip: '🤖', escudo: '🛡🛟', chave: '🔑', celular: '📱📲', pular: '⏭', saude: '🩺',
    festa: '🎉🎈🐣🧸', rosto1: '😶', rosto2: '😕😟😣🫣', rosto3: '😐', rosto4: '🙂😊', rosto5: '🥰',
    confirmado: '🟢', observado: '🟡', inferencia: '🔵', incerto: '🔴',
  };
  const POR_EMOJI = new Map(Object.entries(NOMES).flatMap(([nome, emojis]) => [...emojis].map((e) => [e, nome])));

  // Um emoji inteiro, com variação e sequências ligadas ("👨‍👩‍👧" é um só).
  const UM = '\\p{Extended_Pictographic}\\uFE0F?(?:\\u200D(?:\\p{Extended_Pictographic}|[\\u2640\\u2642])\\uFE0F?)*';
  const TODOS = new RegExp(UM, 'gu');
  const TEM = /\p{Extended_Pictographic}/u;

  const DA_PESSOA = '.texto-livre, .citacao, .texto-registro, blockquote, textarea, input, script, style, svg';
  const SO_ICONE = '[aria-hidden="true"], [role="img"]';
  const ROTULOS = 'button, .botao, summary, legend, label, h1, h2, h3, h4, .chip, .selo, .saudacao, .alerta-texto, .aviso-texto, .numero-linha, .portao p';
  const SINAIS = new Set(['🟢', '🟡', '🔵', '🔴', '🔒', '✨', '☁', '📅', '⭐', '✔', '👥', '💬', '🪞',
    '😶', '😕', '🙂', '😊', '🥰']);      // podem vir no meio de uma explicação

  function icone(nome) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', `icone icone-${nome}`);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (const d of DESENHOS[nome]) {
      const p = document.createElementNS(SVG, 'path');
      const cheio = d.startsWith('.');
      p.setAttribute('d', cheio ? d.slice(1) : d);
      if (cheio) p.setAttribute('class', 'cheio');
      svg.appendChild(p);
    }
    return svg;
  }

  function trocarTexto(no) {
    const pai = no.parentElement;
    if (!pai || !TEM.test(no.data) || pai.closest(DA_PESSOA)) return;
    if (pai.tagName === 'OPTION') {          // <option> só aceita texto: fica sem o emoji
      if (pai.hasAttribute('value')) no.data = no.data.replace(new RegExp(`^\\s*${UM}\\s*`, 'u'), '');
      return;
    }
    const soIcone = Boolean(pai.closest(SO_ICONE));
    const rotulo = !soIcone && Boolean(pai.closest(ROTULOS));
    const pedacos = [];
    let fim = 0;
    for (const m of no.data.matchAll(TODOS)) {
      const emoji = [...m[0]][0];
      const naPonta = !no.data.slice(0, m.index).trim() || !no.data.slice(m.index + m[0].length).trim();
      const nome = POR_EMOJI.get(emoji);
      if (!nome || !(soIcone || (rotulo && naPonta) || SINAIS.has(emoji))) continue;
      pedacos.push(no.data.slice(fim, m.index), icone(nome));
      fim = m.index + m[0].length;
    }
    if (!pedacos.length) return;
    pedacos.push(no.data.slice(fim));
    no.replaceWith(...pedacos.filter((p) => p !== ''));
  }

  function trocar(raiz) {
    if (raiz.nodeType === Node.TEXT_NODE) {
      trocarTexto(raiz);
      return;
    }
    if (raiz.nodeType !== Node.ELEMENT_NODE) return;
    const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (andar.nextNode()) nos.push(andar.currentNode);
    nos.forEach(trocarTexto);
  }

  // O observador roda antes de a tela ser pintada: o emoji não chega a aparecer.
  new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === 'characterData') trocar(m.target);
      else m.addedNodes.forEach(trocar);
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
  trocar(document.body);
})();
