(() => {
  'use strict'
  const byId = id => document.getElementById(id)
  const form = byId('age-form')
  const card = byId('age-card')
  const day = 86400000
  const dates = ['birth', 'met']
  const fmt = d => new Date(d).toISOString().slice(0, 10)
  const localDay = () => {
    const d = new Date()
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  }
  // Source tables linked in “同岁的时间是怎么算的？”. [pet months, equivalent human years].
  const annually = numbers => numbers.map((age, index) => [12 * (index + 1), age])
  const tables = {
    cat: [[1,1], [3,4], [6,10], [12,15], [24,24], [300,116]],
    small: [[3,6], [6,12], ...annually([17,23,27,32,37,41,46,50,55,59,64,68,73,78,82,87,92,96])],
    large: [[3,3], [6,8], ...annually([12,24,30,37,43,50,57,63,70,77,83,90,97])]
  }
  let animal = 'cat'
  let size = 'small'
  let birthMode = false
  let revision = 0
  const art = {}
  for (const type of ['cat','dog']) {
    art[type] = new Image()
    art[type].src = '/town/assets/' + (type === 'cat' ? 'cat-sitting-v3.svg' : 'dog-sitting.svg')
  }
  const fontReady = document.fonts.load('700 42px "Petter Days Rounded"').catch(() => {})

  // Calendar-month anniversaries clamp to the last day of shorter months.
  function ageInMonths(from, to) {
    const start = new Date(from), finish = new Date(to)
    const y = start.getUTCFullYear(), m = start.getUTCMonth()
    function anniversary(n) {
      const last = new Date(Date.UTC(y, m + n + 1, 0)).getUTCDate()
      return Date.UTC(y, m + n, Math.min(start.getUTCDate(), last))
    }
    let months = (finish.getUTCFullYear() - y) * 12 + finish.getUTCMonth() - m
    if (anniversary(months) > to) months--
    const floor = anniversary(months)
    return months + (to - floor) / (anniversary(months + 1) - floor)
  }
  function monthsText(n) {
    const years = Math.floor(n / 12), months = n % 12
    return (years ? years + ' 岁' : '') + (months ? (years ? ' ' : '') + months + ' 个月' : '')
  }
  function interpolate(points, x) {
    if (x < points[0][0] || x > points.at(-1)[0]) return null
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1], [x1, y1] = points[i]
      if (x <= x1) return y0 + (x - x0) * (y1 - y0) / (x1 - x0)
    }
  }

  function calculate() {
    const invalid = (id, message) => ({id, message})
    const read = id => byId(id).value.trim().normalize('NFKC')
    const numeric = id => /^\d+$/.test(read(id))
    const today = localDay()
    const kind = animal === 'cat' ? 'cat' : size
    const table = tables[kind]
    const birth = byId('birth').valueAsNumber
    const start = byId('met').valueAsNumber
    dates.forEach(id => byId(id).max = fmt(today))
    let months
    if (birthMode) {
      if (!Number.isFinite(birth) || birth > today || birth < Date.UTC(1900,0))
        return invalid('birth', '请填一个有效的生日，最晚是今天。')
      months = ageInMonths(birth, today)
    } else {
      if (!read('years') && !read('months')) return invalid('years', '请填它的年龄，未满一岁可以只填月数。')
      if (read('years') && !numeric('years')) return invalid('years', '岁数填非负整数，零头填在月份里。')
      if (read('months') && (!numeric('months') || +read('months') > 11)) return invalid('months','月份请填 0 到 11 的整数，每满 12 个月算 1 岁。')
      months = +read('years') * 12 + +read('months')
    }
    const min = table[0][0], max = table.at(-1)[0]
    const label = { cat:'猫咪', small:'中小型犬', large:'大型犬' }[kind]
    const converted = interpolate(table, months)
    if (converted === null) {
      return invalid(birthMode ? 'birth' : 'years', label + '的参考表只覆盖 ' + monthsText(min) + '到 ' + monthsText(max) + '，这个年龄还无法换算。')
    }
    const owner = +read('owner')
    if (!numeric('owner') || owner < 1 || owner > 120) return invalid('owner', '你的周岁数请填 1 到 120 之间的整数。')
    if (byId('met').validity.badInput || (Number.isFinite(start) && start > today)) return invalid('met', '请填一个有效的见面日期，最晚是今天。')
    if (Number.isFinite(start)) {
      if (start < Date.UTC(1900,0) || (birthMode ? start < birth : ageInMonths(start, today) >= months + 1))
        return invalid('met', '见面时它还没出生呢。请检查它的年龄和见面日期。')
      if (ageInMonths(start, today) >= (owner + 1) * 12)
        return invalid('met', '见面时你还没出生呢。请检查你的年龄和见面日期。')
    }
    const together = Number.isFinite(start) ? (today - start) / day + 1 : null
    // At the crossing, equivalentAge(m) - m/12 = ownerToday - petYearsToday.
    // The left side increases over each supported interval, so invert the piecewise line.
    const crossing = interpolate(table.map(([m, y]) => [y - m / 12, m]), owner - months / 12)
    const delta = crossing == null ? null : (crossing - months) / 12
    const pet = monthsText(Math.floor(months))
    const human = Math.round(converted)
    const same = crossing == null ? null : Math.round(owner + delta)
    const when = same === null ? '今天的我们' : Math.abs(delta) < 0.5 ? '就在最近' :
      '大约 ' + (Math.round(Math.abs(delta) * 2) / 2) + ' 年' + (delta < 0 ? '前' : '后')
    const stage = same === null ? '参考表内找不到同岁的时间' : '那时它约 ' + monthsText(Math.round(crossing))
    const headline = same === null ? stage : when + '，我们' + (delta < -0.5 ? '曾经同岁' : delta >= 0.5 ? '就同岁了' : '差不多同岁')
    const days = together ? '相伴第 ' + together.toLocaleString('zh-CN') + ' 天' : ''
    return {animal, label, owner, pet, human, same, when, headline, stage, days}
  }

  function updateSwitches() {
    byId('sizes').hidden = animal === 'cat'
    byId('birth').hidden = !birthMode
    byId('pet-age').hidden = birthMode
    byId('pet-label').textContent = birthMode ? '它的生日' : '它的年龄'
    byId('mode').textContent = birthMode ? '改填年龄' : '改填生日'
    byId('mascot').src = byId('waiting').querySelector('img').src = art[animal].src
    form.querySelectorAll('[data-animal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.animal === animal))
    form.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size))
  }

  let timer
  function refresh({jump = false, example = false, clear = false} = {}) {
    const current = ++revision
    clearTimeout(timer)
    const result = calculate()
    const invalid = Boolean(result.message)
    const hint = byId('hint'), error = byId('error')
    hint.hidden = invalid && !clear
    hint.textContent = example ? '这里填了一组示例，可以直接改。' : '年龄按参考表估算，同岁时间只是大概。'
    error.hidden = !invalid || clear
    error.textContent = invalid && !clear ? result.message : ''
    form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'))
    byId('waiting').hidden = !invalid
    byId('failed').hidden = true
    byId('save').hidden = card.hidden = true
    byId('moment').textContent = invalid ? '' : result.headline
    byId('today').textContent = invalid ? '' : result.label + ' ' + result.pet + '，约相当于人的 ' + result.human + ' 岁。' +
      (result.days ? '\n' + result.days : '')
    if (invalid) {
      card.removeAttribute('src')
      if (!clear) byId(result.id).setAttribute('aria-invalid', 'true')
      if (jump) byId(result.id).focus()
      return
    }
    async function render() {
      try {
        await Promise.all([fontReady, art[result.animal].decode()])
        if (current !== revision) return
        card.src = poster(result)
        card.alt = '我们的同龄纪念卡。' + result.headline + '。' + result.stage + '。点击查看大图'
        byId('save').hidden = card.hidden = false
      } catch {
        if (current === revision) byId('failed').hidden = false
      }
      if (jump && current === revision) {
        byId('result').focus({preventScroll:true})
        byId('result').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'})
      }
    }
    if (jump || example) render()
    else timer = setTimeout(render, 160)
  }

  form.querySelectorAll('[data-animal],[data-size],#mode').forEach(b => b.onclick = () => {
    if (b.id === 'mode') birthMode = !birthMode
    if (b.dataset.animal) animal = b.dataset.animal
    if (b.dataset.size) size = b.dataset.size
    updateSwitches()
    refresh({clear:b.id === 'mode' && birthMode && !byId('birth').value})
  })
  form.addEventListener('input', () => refresh())
  form.addEventListener('focusin', e => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'text') e.target.select()
  })
  form.onsubmit = e => {e.preventDefault();refresh({jump:true})}
  function reset(clear, includeMeeting = false) {
    animal = 'cat'
    size = 'small'
    birthMode = false
    form.reset()
    if (!clear) {
      byId('years').value = 3
      byId('owner').value = 31
      if (includeMeeting) byId('met').value = fmt(localDay() - 887 * day)
    }
    updateSwitches()
    refresh({example:!clear,clear})
  }
  byId('example').onclick = () => reset(false,true)
  byId('clear').onclick = () => {reset(true);byId('years').focus()}
  byId('enlarge').onclick = card.onclick = () => {
    if (!card.hidden) window.pdPoster(card.src, '我们的同龄纪念卡')
  }
  card.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();card.click()}
  }
  if (document.body.classList.contains('pd-pointer')) byId('save').querySelector('span').textContent = '打开后可下载图片'
  reset(false)

  function poster(r) {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1440
    const c = canvas.getContext('2d')
    const green = '#194b42', ink = '#183f37', cream = '#fffdf0', tan = '#97512f'
    c.lineCap = 'round'
    const shape = (color,path) => { c.fillStyle = color; c.fill(new Path2D(path)) }
    function box(x,y,w,h,rad,color) {
      c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=color;c.fill()
    }
    function dot(x,y,r,color) {
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
    }
    function line(x,y,x2,y2,width,color) {
      c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function text(s,x,y,px,color=ink,limit=980,align='center') {
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
      do {c.font='700 '+px--+'px "Petter Days Rounded", "PingFang SC", system-ui, sans-serif'} while(c.measureText(s).width>limit && px>22)
      c.fillText(s,x,y)
    }
    function star(x,y,size,color) {
      c.save()
      c.translate(x,y);c.scale(size/40,size/40)
      shape(color,'M0 -44 Q7 -6 36 0 Q5 6 0 44 Q-8 7 -36 0 Q-5 -5 0 -44')
      c.restore()
    }
    function cloud(x,y,scale) {
      c.save();c.translate(x,y);c.scale(scale,scale)
      shape('#fffdf2c7','M-135 4 C-142 -27 -117 -56 -79 -51 C-52 -139 53 -136 72 -66 C118 -77 155 -38 148 4Z')
      c.restore()
    }
    const sky = c.createLinearGradient(0,0,0,840)
    sky.addColorStop(0,'#bee3e9');sky.addColorStop(.67,'#fff1c5');sky.addColorStop(1,'#ffe1b6')
    box(0,0,1080,1440,0,sky)
    cloud(24,370,1.22); cloud(996,444,1.03); cloud(231,545,.6)
    star(135,150,22,cream);star(92,212,13,cream);star(931,140,32,cream);star(972,111,10,cream)
    text('时 间 研 究 所',540,85,36,green)
    line(332,84,391,84,3,green);line(689,84,748,84,3,green)
    text(r.when,540,186,82,ink,785)
    text(r.same === null ? '一起长大，快慢都好' : '我们都是 ' + r.same + ' 岁',540,294,96,ink,930)
    // The two clock hands meet at the heart. They are decorative, not a time of day.
    c.save()
    c.translate(454,629);c.rotate(-.14)
    dot(0,13,246,'#d88449');dot(0,0,246,'#ffb477');dot(0,0,217,'#fffdf0')
    for(let i=0;i<60;i++){
      const major=i%5===0
      line(0,-196,0,major?-171:-191,major?11:4,major?green:'#bdc6af')
      c.rotate(Math.PI/30)
    }
    line(0,0,-100,-77,20,green)
    line(0,0,114,-114,15,'#f78355')
    shape('#de6547','M0 32 Q-55 -5 -27 -22 Q-12 -30 0 -16 Q15 -31 28 -22 Q52 -2 0 32')
    c.restore()
    shape('#c5dbac','M0 643 C259 756 421 797 660 699 S963 574 1080 581 V1160 H0Z')
    shape('#87b79b','M0 760 Q436 804 758 738 T1080 718 V1175 H0Z')
    shape('#4b846b','M0 851 Q384 757 689 816 T1080 771 V1190 H0Z')
    for(const [x,y] of [[82,770],[146,802],[980,740],[995,817],[563,792],[44,818]]) {
      line(x,y,x-8,y-20,7,green);line(x+5,y,x+15,y-15,7,green)
    }
    star(770,414,31,'#ee8554');star(842,447,17,'#e99642');star(116,520,36,'#f6a465')
    c.beginPath();c.ellipse(727,831,168,15,0,0,Math.PI*2);c.fillStyle='#27584371';c.fill()
    c.drawImage(art[r.animal],472,405,510,510)
    box(56,878,968,268,48,'#fffdf1')
    text('今天的我',290,940,39,green,380)
    text(r.owner+' 岁',290,1027,77,ink,380)
    line(540,923,540,1053,3,'#dbdfd0')
    text(r.label + ' · ' + r.pet,786,940,39,green,420)
    text('约合 '+r.human+' 岁',786,1027,64,ink,405)
    text(r.days && r.same !== null ? r.stage + '  ·  ' + r.days : r.days || r.stage,540,1100,38,tan,904)
    box(0,1178,1080,270,0,cream)
    text('Petter Days',68,1247,65,green,625,'left')
    text('扫码算算你们什么时候同岁',68,1327,43,ink,645,'left')
    text('年龄仅为趣味估算',68,1392,31,'#58746c',600,'left')
    window.pdQR(c,'/town/age/',787,1190,240)
    return canvas.toDataURL('image/png')
  }
})()
