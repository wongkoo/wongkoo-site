(() => {
  'use strict'
  const byId = id => document.getElementById(id)
  const form = byId('age-form')
  const card = byId('age-card')
  const tplBar = byId('templates')
  const day = 86400000
  const dates = ['birth', 'owner-birth', 'met']
  const fmt = d => new Date(d).toISOString().slice(0, 10)
  const localDay = () => {
    const d = new Date()
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  }
  const yearsAgo = (today, y, m = 0) => {
    const d = new Date(today)
    const targetY = d.getUTCFullYear() - y
    const targetM = d.getUTCMonth() - m
    const last = new Date(Date.UTC(targetY, targetM + 1, 0)).getUTCDate()
    return Date.UTC(targetY, targetM, Math.min(d.getUTCDate(), last))
  }
  // Source tables linked in “同岁的时间是怎么算的？”. [pet months, equivalent human years].
  const annually = numbers => numbers.map((age, index) => [12 * (index + 1), age])
  const tables = {
    cat: [[1,1], [3,4], [6,10], [12,15], [24,24], [300,116]],
    small: [[3,6], [6,12], ...annually([17,23,27,32,37,41,46,50,55,59,64,68,73,78,82,87,92,96])],
    large: [[3,3], [6,8], ...annually([12,24,30,37,43,50,57,63,70,77,83,90,97])]
  }
  const templateNames = {
    same: '同岁纪念卡',
    timeline: '成长时间轴纪念卡',
    profile: '毛孩子人类档案卡',
    letter: '陪伴明信片'
  }
  let animal = 'cat'
  let size = 'small'
  let birthMode = true
  let ownerBirthMode = true
  let template = 'same'
  let revision = 0
  let lastResult = null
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
  function daysToNextBirthday(birth, today) {
    const b = new Date(birth), t = new Date(today)
    const nextFor = year => {
      const last = new Date(Date.UTC(year, b.getUTCMonth() + 1, 0)).getUTCDate()
      return Date.UTC(year, b.getUTCMonth(), Math.min(b.getUTCDate(), last))
    }
    let next = nextFor(t.getUTCFullYear())
    if (next < today) next = nextFor(t.getUTCFullYear() + 1)
    return Math.round((next - today) / day)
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
  function lifeStage(human) {
    if (human < 13) return { tag: '幼年好奇期', role: '每天都在认识世界的小朋友', tip: '趁现在多拍点小奶照，长得太快啦' }
    if (human < 23) return { tag: '活力少年期', role: '精力永远满格的半大小伙', tip: '跑酷和撒娇都是头等大事，陪它多玩一会儿' }
    if (human < 38) return { tag: '黄金青年期', role: '和你并肩过日子的好搭档', tip: '正是胃口和精神最好的时候，记得留好体检记录' }
    if (human < 56) return { tag: '沉稳壮年期', role: '已经懂你所有作息的大人', tip: '慢慢开始偏爱晒太阳和发呆，体重和喝水值得常看' }
    if (human < 72) return { tag: '温柔熟龄期', role: '家里越来越稳重的小前辈', tip: '脚步放慢一点没关系，定期体检、多抱抱它' }
    return { tag: '珍贵长辈期', role: '陪你走了很久的老朋友', tip: '每一个平稳吃喝的日常，都是最珍贵的礼物' }
  }

  function calculate() {
    const invalid = (id, message) => ({id, message})
    const read = id => byId(id).value.trim().normalize('NFKC')
    const numeric = id => /^\d+$/.test(read(id))
    const today = localDay()
    const kind = animal === 'cat' ? 'cat' : size
    const table = tables[kind]
    const birth = byId('birth').valueAsNumber
    const ownerBirth = byId('owner-birth').valueAsNumber
    const start = byId('met').valueAsNumber
    dates.forEach(id => byId(id).max = fmt(today))
    let months
    let nextBday = null
    if (birthMode) {
      if (byId('birth').validity.badInput || !Number.isFinite(birth) || birth > today || birth < Date.UTC(1900,0))
        return invalid('birth', '请填一个有效的生日，最晚是今天。')
      months = ageInMonths(birth, today)
      nextBday = daysToNextBirthday(birth, today)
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
    let ownerYears
    let owner
    if (ownerBirthMode) {
      if (byId('owner-birth').validity.badInput || !Number.isFinite(ownerBirth) || ownerBirth > today || ownerBirth < Date.UTC(1900,0))
        return invalid('owner-birth', '请填一个有效的生日，最晚是今天。')
      ownerYears = ageInMonths(ownerBirth, today) / 12
      owner = Math.floor(ownerYears)
      if (owner < 1 || owner > 120) return invalid('owner-birth', '你的年龄需在 1 到 120 岁之间。')
    } else {
      owner = +read('owner')
      if (!numeric('owner') || owner < 1 || owner > 120) return invalid('owner', '你的周岁数请填 1 到 120 之间的整数。')
      ownerYears = owner
    }
    if (byId('met').validity.badInput || (Number.isFinite(start) && start > today)) return invalid('met', '请填一个有效的见面日期，最晚是今天。')
    if (Number.isFinite(start)) {
      if (start < Date.UTC(1900,0) || (birthMode ? start < birth : ageInMonths(start, today) >= months + 1))
        return invalid('met', '见面时它还没出生呢。请检查它的年龄和见面日期。')
      if (ownerBirthMode ? start < ownerBirth : ageInMonths(start, today) >= (owner + 1) * 12)
        return invalid('met', '见面时你还没出生呢。请检查你的年龄和见面日期。')
    }
    const together = Number.isFinite(start) ? Math.round((today - start) / day) + 1 : null
    // At the crossing, equivalentAge(m) - m/12 = ownerToday - petYearsToday.
    // The left side increases over each supported interval, so invert the piecewise line.
    const crossing = interpolate(table.map(([m, y]) => [y - m / 12, m]), ownerYears - months / 12)
    const delta = crossing == null ? null : (crossing - months) / 12
    const pet = monthsText(Math.floor(months))
    const human = Math.round(converted)
    const same = crossing == null ? null : Math.round(ownerYears + delta)
    const thisYear = new Date(today).getUTCFullYear()
    const sameYear = delta == null ? null : Math.round(thisYear + delta)
    const when = same === null ? '今天的我们' : Math.abs(delta) < 0.5 ? '就在今年' :
      '大约 ' + (Math.round(Math.abs(delta) * 2) / 2) + ' 年' + (delta < 0 ? '前' : '后')
    const stage = same === null ? '参考表内找不到同岁的时间' : '那时它约 ' + monthsText(Math.round(crossing))
    const headline = same === null ? stage : when + '，我们' + (delta < -0.5 ? '曾经同岁' : delta >= 0.5 ? '就同岁了' : '差不多同岁')
    const days = together ? '相伴第 ' + together.toLocaleString('zh-CN') + ' 天' : ''
    const nextYearHuman = interpolate(table, Math.min(max, months + 12))
    const pace = nextYearHuman != null && months + 12 <= max
      ? Math.max(1, Math.round(nextYearHuman - converted))
      : Math.max(1, Math.round((table.at(-1)[1] - table.at(-2)[1]) / ((table.at(-1)[0] - table.at(-2)[0]) / 12)))
    const futureYears = Math.min(5, Math.max(1, Math.floor((max - months) / 12)))
    const futureHuman = interpolate(table, Math.min(max, months + futureYears * 12))
    const stageInfo = lifeStage(human)
    const gap = human - owner
    const relation = Math.abs(gap) <= 1 ? '现在正好是同龄人' : gap > 0 ? '它现在比你大 ' + gap + ' 岁' : '你还比它大 ' + (-gap) + ' 岁'
    return {
      animal, label, owner, pet, human, same, sameYear, delta, when, headline, stage, days, together,
      nextBday, pace, futureYears, futureHuman: futureHuman == null ? human : Math.round(futureHuman),
      futureOwner: owner + futureYears, stageInfo, relation, months
    }
  }

  function updateSwitches() {
    byId('sizes').hidden = animal === 'cat'
    byId('birth').hidden = !birthMode
    byId('pet-age').hidden = birthMode
    byId('pet-label').textContent = birthMode ? '它的生日' : '它的年龄'
    byId('mode').textContent = birthMode ? '改填年龄' : '改填生日'
    byId('owner-birth').hidden = !ownerBirthMode
    byId('owner-age').hidden = ownerBirthMode
    byId('owner-label').textContent = ownerBirthMode ? '你的生日' : '你的年龄'
    byId('owner-mode').textContent = ownerBirthMode ? '改填年龄' : '改填生日'
    byId('waiting').querySelector('img').src = art[animal].src
    form.querySelectorAll('[data-animal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.animal === animal))
    form.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size))
    tplBar.querySelectorAll('[data-template]').forEach(b => b.setAttribute('aria-pressed', b.dataset.template === template))
  }

  function syncPetInputWhenToggling() {
    const today = localDay()
    if (!birthMode) {
      const birth = byId('birth').valueAsNumber
      if (Number.isFinite(birth) && birth <= today && birth >= Date.UTC(1900,0)) {
        const m = Math.floor(ageInMonths(birth, today))
        byId('years').value = Math.floor(m / 12)
        byId('months').value = m % 12 || ''
      }
    } else if (!byId('birth').value) {
      const y = parseInt(byId('years').value, 10) || 0
      const m = parseInt(byId('months').value, 10) || 0
      if (y > 0 || m > 0) byId('birth').value = fmt(yearsAgo(today, y, m))
    }
  }

  function syncOwnerInputWhenToggling() {
    const today = localDay()
    if (!ownerBirthMode) {
      const birth = byId('owner-birth').valueAsNumber
      if (Number.isFinite(birth) && birth <= today && birth >= Date.UTC(1900,0)) {
        const y = Math.floor(ageInMonths(birth, today) / 12)
        if (y >= 1 && y <= 120) byId('owner').value = y
      }
    } else if (!byId('owner-birth').value) {
      const y = parseInt(byId('owner').value, 10)
      if (y >= 1 && y <= 120) byId('owner-birth').value = fmt(yearsAgo(today, y))
    }
  }

  let timer
  async function drawCurrent(result, current, jump) {
    try {
      await Promise.all([fontReady, art[result.animal].decode()])
      if (current !== revision) return
      card.src = poster(result, template)
      card.alt = templateNames[template] + '。' + result.headline + '。' + result.stage + '。点击查看大图'
      tplBar.hidden = byId('save').hidden = card.hidden = false
    } catch {
      if (current === revision) byId('failed').hidden = false
    }
    if (jump && current === revision) {
      byId('result').focus({preventScroll:true})
      byId('result').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'})
    }
  }

  function refresh({jump = false, example = false, clear = false} = {}) {
    const current = ++revision
    clearTimeout(timer)
    const result = calculate()
    const invalid = Boolean(result.message)
    lastResult = invalid ? null : result
    const hint = byId('hint'), error = byId('error')
    hint.hidden = invalid && !clear
    hint.textContent = example ? '这里填了一组示例，可以直接改。' : '年龄按参考表估算，同岁时间只是大概。'
    error.hidden = !invalid || clear
    error.textContent = invalid && !clear ? result.message : ''
    form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'))
    byId('waiting').hidden = !invalid
    byId('failed').hidden = true
    tplBar.hidden = byId('save').hidden = card.hidden = true
    byId('moment').textContent = invalid ? '' : result.headline
    byId('today').textContent = invalid ? '' : result.label + ' ' + result.pet + '，约相当于人的 ' + result.human + ' 岁。' +
      (result.days ? '\n' + result.days : '')
    if (invalid) {
      card.removeAttribute('src')
      if (!clear) byId(result.id).setAttribute('aria-invalid', 'true')
      if (jump) byId(result.id).focus()
      return
    }
    if (jump || example) drawCurrent(result, current, jump)
    else timer = setTimeout(() => drawCurrent(result, current, false), 140)
  }

  form.querySelectorAll('[data-animal],[data-size],#mode,#owner-mode').forEach(b => b.onclick = () => {
    if (b.id === 'mode') {
      birthMode = !birthMode
      syncPetInputWhenToggling()
    }
    if (b.id === 'owner-mode') {
      ownerBirthMode = !ownerBirthMode
      syncOwnerInputWhenToggling()
    }
    if (b.dataset.animal) animal = b.dataset.animal
    if (b.dataset.size) size = b.dataset.size
    updateSwitches()
    const emptyBirth = (b.id === 'mode' && birthMode && !byId('birth').value) ||
      (b.id === 'owner-mode' && ownerBirthMode && !byId('owner-birth').value)
    refresh({clear: emptyBirth})
  })
  tplBar.querySelectorAll('[data-template]').forEach(b => b.onclick = () => {
    template = b.dataset.template
    updateSwitches()
    if (lastResult) {
      const current = ++revision
      drawCurrent(lastResult, current, false)
    }
  })
  form.addEventListener('input', () => refresh())
  form.addEventListener('focusin', e => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'text') e.target.select()
  })
  form.onsubmit = e => {e.preventDefault();refresh({jump:true})}
  function reset(clear, includeMeeting = false) {
    animal = 'cat'
    size = 'small'
    birthMode = true
    ownerBirthMode = true
    form.reset()
    const today = localDay()
    if (!clear) {
      byId('birth').value = fmt(yearsAgo(today, 3, 2))
      byId('owner-birth').value = fmt(yearsAgo(today, 31, 4))
      if (includeMeeting) byId('met').value = fmt(today - 887 * day)
    }
    updateSwitches()
    refresh({example:!clear,clear})
  }
  byId('example').onclick = () => reset(false,true)
  byId('clear').onclick = () => {reset(true);byId(birthMode ? 'birth' : 'years').focus()}
  byId('enlarge').onclick = card.onclick = () => {
    if (!card.hidden) window.pdPoster(card.src, templateNames[template])
  }
  card.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();card.click()}
  }
  if (document.body.classList.contains('pd-pointer')) byId('save').querySelector('span').textContent = '打开后可下载图片'
  reset(false)

  function createHelpers(c) {
    c.lineCap = 'round'
    const shape = (color,path) => { c.fillStyle = color; c.fill(new Path2D(path)) }
    const box = (x,y,w,h,rad,color) => {
      c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=color;c.fill()
    }
    const strokeBox = (x,y,w,h,rad,color,width=3) => {
      c.beginPath();c.roundRect(x,y,w,h,rad);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    const dot = (x,y,r,color) => {
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
    }
    const line = (x,y,x2,y2,width,color) => {
      c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    const text = (s,x,y,px,color='#183f37',limit=980,align='center') => {
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
      do {c.font='700 '+px--+'px "Petter Days Rounded", "PingFang SC", system-ui, sans-serif'} while(c.measureText(s).width>limit && px>20)
      c.fillText(s,x,y)
    }
    const bodyText = (s,x,y,px,color='#476359',limit=900,align='center') => {
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
      do {c.font='600 '+px--+'px "PingFang SC", system-ui, sans-serif'} while(c.measureText(s).width>limit && px>18)
      c.fillText(s,x,y)
    }
    const star = (x,y,sz,color) => {
      c.save()
      c.translate(x,y);c.scale(sz/40,sz/40)
      shape(color,'M0 -44 Q7 -6 36 0 Q5 6 0 44 Q-8 7 -36 0 Q-5 -5 0 -44')
      c.restore()
    }
    const cloud = (x,y,scale) => {
      c.save();c.translate(x,y);c.scale(scale,scale)
      shape('#fffdf2c7','M-135 4 C-142 -27 -117 -56 -79 -51 C-52 -139 53 -136 72 -66 C118 -77 155 -38 148 4Z')
      c.restore()
    }
    const footer = (bg, accent, ink, muted, subtitle) => {
      box(0,1178,1080,262,0,bg)
      text('Petter Days',68,1244,62,accent,620,'left')
      text(subtitle,68,1322,40,ink,640,'left')
      text('年龄仅为趣味估算 · 不展示具体生日',68,1388,28,muted,620,'left')
      window.pdQR(c,'/town/age/',787,1190,240)
    }
    return {shape,box,strokeBox,dot,line,text,bodyText,star,cloud,footer}
  }

  function drawSameCard(c, h, r) {
    const green = '#194b42', ink = '#183f37', cream = '#fffdf0', tan = '#97512f'
    const sky = c.createLinearGradient(0,0,0,840)
    sky.addColorStop(0,'#bee3e9');sky.addColorStop(.67,'#fff1c5');sky.addColorStop(1,'#ffe1b6')
    h.box(0,0,1080,1440,0,sky)
    h.cloud(24,370,1.22); h.cloud(996,444,1.03); h.cloud(231,545,.6)
    h.star(135,150,22,cream);h.star(92,212,13,cream);h.star(931,140,32,cream);h.star(972,111,10,cream)
    h.text('时 间 研 究 所',540,85,36,green)
    h.line(332,84,391,84,3,green);h.line(689,84,748,84,3,green)
    h.text(r.when,540,186,82,ink,785)
    h.text(r.same === null ? '一起长大，快慢都好' : '我们都是 ' + r.same + ' 岁',540,294,96,ink,930)
    c.save()
    c.translate(454,629);c.rotate(-.14)
    h.dot(0,13,246,'#d88449');h.dot(0,0,246,'#ffb477');h.dot(0,0,217,'#fffdf0')
    for(let i=0;i<60;i++){
      const major=i%5===0
      h.line(0,-196,0,major?-171:-191,major?11:4,major?green:'#bdc6af')
      c.rotate(Math.PI/30)
    }
    h.line(0,0,-100,-77,20,green)
    h.line(0,0,114,-114,15,'#f78355')
    h.shape('#de6547','M0 32 Q-55 -5 -27 -22 Q-12 -30 0 -16 Q15 -31 28 -22 Q52 -2 0 32')
    c.restore()
    h.shape('#c5dbac','M0 643 C259 756 421 797 660 699 S963 574 1080 581 V1160 H0Z')
    h.shape('#87b79b','M0 760 Q436 804 758 738 T1080 718 V1175 H0Z')
    h.shape('#4b846b','M0 851 Q384 757 689 816 T1080 771 V1190 H0Z')
    for(const [x,y] of [[82,770],[146,802],[980,740],[995,817],[563,792],[44,818]]) {
      h.line(x,y,x-8,y-20,7,green);h.line(x+5,y,x+15,y-15,7,green)
    }
    h.star(770,414,31,'#ee8554');h.star(842,447,17,'#e99642');h.star(116,520,36,'#f6a465')
    c.beginPath();c.ellipse(727,831,168,15,0,0,Math.PI*2);c.fillStyle='#27584371';c.fill()
    c.drawImage(art[r.animal],472,405,510,510)
    h.box(56,878,968,268,48,'#fffdf1')
    h.text('今天的我',290,940,39,green,380)
    h.text(r.owner+' 岁',290,1027,77,ink,380)
    h.line(540,923,540,1053,3,'#dbdfd0')
    h.text(r.label + ' · ' + r.pet,786,940,39,green,420)
    h.text('约合 '+r.human+' 岁',786,1027,64,ink,405)
    h.text(r.days && r.same !== null ? r.stage + '  ·  ' + r.days : r.days || r.stage,540,1100,38,tan,904)
    h.footer(cream, green, ink, '#58746c', '扫码算算你们什么时候同岁')
  }

  function drawTimelineCard(c, h, r) {
    const bg = '#f7f1e3', cardBg = '#fffdf8', green = '#1f5446', ink = '#1c3a32', orange = '#d96b38', muted = '#63766c'
    h.box(0,0,1080,1440,0,bg)
    // Subtle notebook grid lines
    c.strokeStyle = '#e7decb'; c.lineWidth = 2
    for (let y = 72; y < 1160; y += 56) { c.beginPath(); c.moveTo(40,y); c.lineTo(1040,y); c.stroke() }
    h.box(52,52,976,1090,46,cardBg)
    h.strokeBox(52,52,976,1090,46,'#e2d8c5',3)

    h.box(102,102,250,52,26,'#e2efe8')
    h.text('成长时间轴',227,128,28,green,220)
    h.text(r.label + ' · ' + r.pet,970,128,30,muted,420,'right')

    h.text(r.relation,102,226,64,ink,870,'left')
    h.bodyText('它每长大 1 岁，大约相当于人类走过 ' + r.pace + ' 年',102,294,32,orange,870,'left')

    // Three milestone nodes on a vertical double-track timeline
    const milestones = []
    if (r.same !== null && r.delta < -0.5) {
      milestones.push({ badge: '曾经交汇 · ' + r.sameYear + ' 年', title: '我们都是 ' + r.same + ' 岁', sub: r.stage + '，那段时间你和它正好同龄', accent: orange, highlight: true })
      milestones.push({ badge: '就是今天', title: '你 ' + r.owner + ' 岁 · 它约合 ' + r.human + ' 岁', sub: r.stageInfo.tag + ' · ' + r.stageInfo.role, accent: green, highlight: false })
      milestones.push({ badge: r.futureYears + ' 年后', title: '你 ' + r.futureOwner + ' 岁 · 它约合 ' + r.futureHuman + ' 岁', sub: '它已经悄悄走在你前面，成了家里的小长辈', accent: '#6d8a7a', highlight: false })
    } else if (r.same !== null && r.delta >= 0.5) {
      milestones.push({ badge: '就是今天', title: '你 ' + r.owner + ' 岁 · 它约合 ' + r.human + ' 岁', sub: r.stageInfo.tag + ' · ' + r.stageInfo.role, accent: green, highlight: false })
      milestones.push({ badge: '同岁之约 · ' + r.sameYear + ' 年', title: '我们都是 ' + r.same + ' 岁', sub: r.when + '，' + r.stage + '，它就会追上你的岁数', accent: orange, highlight: true })
      milestones.push({ badge: r.futureYears + ' 年后', title: '你 ' + r.futureOwner + ' 岁 · 它约合 ' + r.futureHuman + ' 岁', sub: '时间过得很快，值得把每个平常日子留下来', accent: '#6d8a7a', highlight: false })
    } else {
      milestones.push({ badge: '就是今天 · 同龄时刻', title: '你 ' + r.owner + ' 岁 · 它约合 ' + r.human + ' 岁', sub: r.same === null ? r.stageInfo.role : '就在今年，你们站在同一段人生刻度上', accent: orange, highlight: true })
      milestones.push({ badge: '生命阶段', title: r.stageInfo.tag, sub: r.stageInfo.tip, accent: green, highlight: false })
      milestones.push({ badge: r.futureYears + ' 年后', title: '你 ' + r.futureOwner + ' 岁 · 它约合 ' + r.futureHuman + ' 岁', sub: '再过 ' + r.futureYears + ' 年，它会比今天更需要你的陪伴', accent: '#6d8a7a', highlight: false })
    }

    h.line(150,418,150,860,6,'#d8dfd2')
    milestones.forEach((m, i) => {
      const y = 372 + i * 200
      h.box(204,y,774,170,28,m.highlight ? '#fff4e6' : '#f6f8f4')
      if (m.highlight) h.strokeBox(204,y,774,170,28,'#f0b37e',3)
      h.dot(150,y + 85,22,m.accent)
      h.dot(150,y + 85,10,'#fffdf8')
      h.text(m.badge,242,y + 44,28,m.accent,690,'left')
      h.text(m.title,242,y + 94,42,ink,700,'left')
      h.bodyText(m.sub,242,y + 138,26,muted,700,'left')
    })

    // Bottom pet cameo & companionship pill
    c.drawImage(art[r.animal],760,910,230,230)
    const note = r.days || (r.nextBday === 0 ? '今天就是它的生日！' : r.nextBday != null ? '距离下次生日还有 ' + r.nextBday + ' 天' : '成长速度不同，爱一直同步')
    h.box(102,996,610,92,46,'#ebf2ed')
    h.text(note,407,1042,34,green,560)
    h.footer('#fffdf8', green, ink, muted, '扫码画出你们的成长时间轴')
  }

  function drawProfileCard(c, h, r) {
    const bg = '#dff0ea', panel = '#fffdf8', green = '#194b42', ink = '#173830', warm = '#b45a2d', muted = '#587269'
    h.box(0,0,1080,1440,0,bg)
    h.star(96,100,26,'#fffdf8'); h.star(986,132,32,'#fffdf8'); h.star(930,90,14,'#fffdf8')
    h.box(52,58,976,1086,52,panel)

    // Header badge
    h.box(100,106,306,56,28,green)
    h.text('毛孩子人类档案',253,134,30,'#fffdf8',270)
    h.text('PETTER DAYS · NO.' + String(r.human).padStart(2, '0'),978,134,28,muted,380,'right')

    // Portrait frame + huge human-age hero
    h.box(100,196,420,450,40,'#fdf3df')
    c.drawImage(art[r.animal],118,224,384,384)
    h.box(176,580,268,46,23,'#fffdf8')
    h.text(r.label + ' · ' + r.pet,310,603,28,green,244)

    h.text('当前约合人类',566,246,34,muted,400,'left')
    h.text(r.human + ' 岁',562,366,132,ink,420,'left')
    h.box(562,466,276,56,28,'#fde6d2')
    h.text(r.stageInfo.tag,700,494,32,warm,240)
    h.bodyText(r.stageInfo.role,562,566,30,ink,416,'left')
    h.bodyText('成长速度：1 年 ≈ 人类 ' + r.pace + ' 年',562,618,27,muted,416,'left')

    // 3 Stat Tiles
    const stats = [
      ['与你的关系', r.same === null ? r.relation : '同岁：' + r.same + ' 岁', r.same === null ? '慢慢陪伴' : r.when],
      ['人类年龄对照', '你 ' + r.owner + ' 岁', r.relation],
      [r.days ? '相伴记录' : '生日倒计时', r.days ? r.together.toLocaleString('zh-CN') + ' 天' : (r.nextBday === 0 ? '今天生日！' : r.nextBday != null ? r.nextBday + ' 天' : '按参考表算'), r.days ? '相遇那天算第 1 天' : (r.nextBday != null ? '距离下次生日' : '填生日可看倒计时')]
    ]
    stats.forEach(([k, v, sub], i) => {
      const x = 100 + i * 300
      h.box(x,684,280,224,30,'#f4f7f3')
      h.text(k,x + 140,730,26,muted,248)
      h.text(v,x + 140,798,42,ink,250)
      h.bodyText(sub,x + 140,862,24,warm,248)
    })

    // Care note banner
    h.box(100,944,880,152,32,'#eef5f0')
    h.text('给这个阶段的小提醒',142,992,28,green,780,'left')
    h.bodyText(r.stageInfo.tip,142,1048,34,ink,796,'left')

    h.footer('#fffdf8', green, ink, muted, '扫码领取你家毛孩子的人类档案')
  }

  function drawLetterCard(c, h, r) {
    const night = c.createLinearGradient(0,0,0,1178)
    night.addColorStop(0,'#1f433c'); night.addColorStop(1,'#2f5d51')
    h.box(0,0,1080,1440,0,night)
    h.star(120,120,24,'#ffe09e'); h.star(200,174,12,'#fff3cf'); h.star(952,138,30,'#ffe09e'); h.star(890,94,13,'#fff3cf')

    // Postcard paper
    h.box(64,84,952,1044,44,'#fffaf0')
    h.strokeBox(90,110,900,992,30,'#e8dcc7',3)

    // Stamp on top-right
    h.box(756,144,196,216,20,'#f6e5cb')
    h.strokeBox(768,156,172,192,14,'#d9b484',3)
    c.drawImage(art[r.animal],780,166,148,148)
    h.text(r.label,854,328,24,'#7a4a2a',150)

    // Left title
    h.text('致 陪 我 长 大 的 你',136,184,32,'#8f5732',560,'left')
    h.text(r.days || '我们一起走过的日子',136,262,62,'#193e35',580,'left')
    h.bodyText('你长大一岁，它悄悄走过了好几个春夏。',136,334,30,'#5d746b',580,'left')

    h.line(136,396,944,396,3,'#e7dcc8')

    // Center quote card
    const mainLine = r.same === null
      ? '今天它 ' + r.pet + '，约合人类 ' + r.human + ' 岁'
      : (r.delta < -0.5 ? '大约在 ' + r.sameYear + ' 年，我们都曾是 ' + r.same + ' 岁' : r.delta >= 0.5 ? '等到了 ' + r.sameYear + ' 年，我们都会是 ' + r.same + ' 岁' : '就在今年，我们正好都是 ' + r.same + ' 岁')
    const secondLine = r.same === null
      ? '不管快慢，每段同行的日子都算数。'
      : (r.delta < -0.5 ? '那以后，它悄悄长成了陪在我身边的小前辈。' : r.delta >= 0.5 ? '在那之前和之后，都想把它的日常好好记下来。' : '一辈子只有这一次同岁，值得认真留个纪念。')

    h.box(136,442,808,292,34,'#f8efe0')
    h.text(mainLine,540,544,48,'#193e35',740)
    h.bodyText(secondLine,540,636,32,'#6e5642',740)
    h.text(r.stageInfo.tag + '  ·  ' + r.relation,540,694,28,'#9d542d',740)

    // Signature strip
    h.box(136,784,386,258,30,'#eef4ef')
    h.text('此刻的我',329,844,30,'#3b6959',330)
    h.text(r.owner + ' 岁',329,926,72,'#193e35',330)
    h.bodyText(r.days || '还在继续同行',329,996,26,'#5d746b',330)

    h.box(558,784,386,258,30,'#fdf0e2')
    h.text('此刻的它',751,844,30,'#9d542d',330)
    h.text('约 ' + r.human + ' 岁',751,926,66,'#193e35',330)
    h.bodyText(r.label + ' · ' + r.pet,751,996,26,'#7a543c',330)

    h.footer('#fffdf6', '#194b42', '#183f37', '#58746c', '扫码写一张你们的陪伴明信片')
  }

  function poster(r, tpl = 'same') {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1440
    const c = canvas.getContext('2d')
    const h = createHelpers(c)
    if (tpl === 'timeline') drawTimelineCard(c, h, r)
    else if (tpl === 'profile') drawProfileCard(c, h, r)
    else if (tpl === 'letter') drawLetterCard(c, h, r)
    else drawSameCard(c, h, r)
    return canvas.toDataURL('image/png')
  }
})()
