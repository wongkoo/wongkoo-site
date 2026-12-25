// Small original SVG portraits for the coat guide and the discovery shelf.
(() => {
  const white = '#fffdf5', charcoal = '#353437', orange = '#f0a14e';
  // Background coat, markings, iris, expression
  const palette = {
    calico: [white, charcoal, '#b5cc7a', 'wink'],
    ginger: ['#ffbb62', '#de7437', '#adcd82', 'smile'],
    tabby: ['#b9997b','#654537','#a7bf6d'],
    tuxedo: [charcoal,white,'#ebbf62'],
    blue: ['#8295a9','#647788','#ffc26f'],
    white: [white,white,'#83bfcb'],
    black: [charcoal, charcoal, '#e7c64d'],
    point: ['#f5e2c7','#624941','#83c7e1'],
    'orange-white': [orange,'#d87039','#b6c879'],
    tortie: ['#4c3933','#e89847','#d0be62'],
    silver: ['#ccd4da','#5c6773','#84b691'],
    'blue-white': ['#93a6b8',white,'#f8bc68','smile'],
    cream: ['#f9daa9','#f9daa9','#86c0ab'],
    spotted: ['#e4ad66','#7b482b','#bdba5e'],
    classic: ['#d3a173','#6b4334','#c8cc67']
  };
  const head = 'M28 76 Q17 16 28 9 Q35 3 69 38 Q99 29 131 38 Q167 4 174 10 Q183 18 172 76 C201 128 161 158 100 158 C40 158 0 128 28 76 Z';
  const mirror = html => html + '<g transform="translate(200) scale(-1 1)">' + html + '</g>';
  const path = (d,c) => '<path fill="'+c+'" d="'+d+'"/>';
  const whiskers = '<path d="M47 112L6 105M46 121L10 127M49 128L20 142" stroke-linecap="round" fill="none" stroke="#452e25" stroke-width="2.8"/>';
  const bib = 'M13 124Q32 116 56 118C98 121 86 68 100 63C116 69 101 119 148 116Q173 114 190 127L160 176H22Z';
  function patches(type, c) {
    const stripes = mirror(path('M77 26 Q76 48 90 68 L100 57 V45 L93 52 Q88 41 90 25 M56 33 Q58 58 72 65 Q66 53 69 37 M9 72 Q28 76 46 95 Q27 92 8 87 M7 100 Q39 105 44 110 Q29 114 9 113',c));
    switch(type) {
      case 'calico':
        return path('M16 69Q16 99 48 100Q67 100 76 74Q83 49 103 44L103 0H15Z',orange)+
          path('M104 0Q94 38 114 64C123 77 114 87 130 98Q151 114 192 83V0ZM37 136Q41 111 20 107L12 136Z',c)+
          path('M143 160Q139 138 166 128L186 153Z',orange);
      case 'tortie': return path('M22 0L51 17L47 32L60 56L45 68L51 75L28 89L12 61ZM71 32L86 54L80 71L99 76L104 100L131 105L123 80L145 66L134 51L154 31L116 25L110 48L97 31ZM22 97L53 107L42 127L55 136L45 157L10 129ZM161 87L196 100L194 123L184 145L162 151L170 126L147 124L168 113ZM72 156L79 146L101 133L113 139L127 143L114 162Z',c);
      case 'tuxedo':case 'blue-white':return path(bib,white);
      case 'orange-white':return stripes+path(bib,white);
      case 'point':return mirror(path('M9 4L22 83Q39 54 71 39L50 4Z',c))+
        path('M37 72Q45 49 75 64Q101 78 125 64Q156 49 163 72C185 120 127 152 100 152S15 120 37 72Z',c);
      case 'spotted': return stripes+mirror('<g fill="'+c+'"><circle cx="38" cy="65" r="6"/><circle cx="52" cy="78" r="4"/><circle cx="58" cy="57" r="3.5"/><ellipse cx="43" cy="135" rx="4" ry="6"/><ellipse cx="57" cy="123" rx="6" ry="4"/></g>');
      case 'classic':return stripes+mirror('<path d="M34 62C83 82 36 118 16 95Q5 125 38 125" stroke-width="9" fill="none" stroke="'+c+'"/>');
      case 'silver':case 'ginger':case 'tabby':return stripes;
      default:return '';
    }
  }
  function eyes(iris,mode) {
    const left = '<g stroke="#34271e" stroke-width="3"><circle cx="65" cy="92" r="14" fill="'+iris+'"/><ellipse cx="66" cy="92" rx="7.2" ry="11.5" fill="#242329" stroke="none"/><circle cx="62" cy="87" r="3.6" fill="white" stroke="none"/></g>';
    const closed = '<path d="M53 96Q65 81 77 96" stroke-width="5" fill="none" stroke-linecap="round" stroke="#35241e"/>';
    if(mode==='smile') return mirror(closed);
    if(mode==='wink')return left+'<path d="M122 95Q132 82 148 94" stroke-width="5" stroke-linecap="round" fill="none" stroke="#f9d8bb"/>';
    return mirror(left);
  }
  let serial = 0;
  window.coatCat = type => {
    if(!Object.hasOwn(palette,type)) type='calico';
    const [base,pattern,iris,mode] = palette[type], id='coatClip'+(++serial);
    const dark = ['point','black','tortie'].includes(type);
    const stroke = dark?'#fff0d5':'#4b3028';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" width="100%" aria-hidden="true" focusable="false">
      <defs><clipPath id="${id}"><path d="${head}"/></clipPath></defs>
      <path fill="${base}" d="${head}"/>
      <g clip-path="url(#${id})">${patches(type,pattern)}
        <path d="M11 107Q33 148 100 147T188 107V165H10Z" fill="#6d3319" opacity=".075"/>
        ${mirror(path('M36 60Q28 25 33 21Q38 20 57 43Q47 46 36 60Z',dark||type==='tuxedo'?'#cf8980':'#ffa796'))}
        <g opacity=".6">${mirror('<ellipse cx="53" cy="115" rx="11" ry="5.5" fill="#f28476"/>')}</g>
        ${eyes(iris,mode)}
        <ellipse cx="100" cy="122" rx="28" ry="20" fill="#ffedce" opacity="${dark?'.08':'.42'}"/>
        <path d="M100 115V121Q92 133 83 123M100 121Q108 133 117 123" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M93 110Q100 107 107 110Q109 113 100 119Q91 113 93 110Z" fill="#ec8773" stroke="${dark?'#f7c3ac':'#713a2c'}" stroke-width="1.5"/>
      </g>
      <path fill="none" stroke="#492c20" stroke-opacity=".23" stroke-width="2.3" d="${head}"/>
      ${mirror(whiskers)}
    </svg>`;
  };
})();
