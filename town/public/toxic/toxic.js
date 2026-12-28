(() => {
  'use strict'
  const query = document.getElementById('query')
  const rows = [...document.querySelectorAll('#food-table tbody tr')]
  const count = document.getElementById('count')
  const empty = document.getElementById('empty')
  const printBtn = document.getElementById('print-fridge')
  let pet = 'all'
  let level = 'all'

  function apply() {
    const q = query.value.trim().toLowerCase()
    let shown = 0
    for (const row of rows) {
      const cat = row.dataset.cat
      const dog = row.dataset.dog
      const text = (row.textContent + ' ' + (row.dataset.keys || '')).toLowerCase()
      const matchQuery = !q || text.includes(q)
      let matchLevel = true
      if (level !== 'all') {
        if (pet === 'cat') matchLevel = cat === level
        else if (pet === 'dog') matchLevel = dog === level
        else matchLevel = cat === level || dog === level
      }
      const visible = matchQuery && matchLevel
      row.hidden = !visible
      if (visible) shown++
    }
    empty.hidden = shown > 0
    count.textContent = shown === rows.length ? `共收录 ${rows.length} 项常见食物与植物` : `已筛选出 ${shown} / ${rows.length} 项`
  }

  document.querySelectorAll('[data-pet]').forEach(btn => {
    btn.onclick = () => {
      pet = btn.dataset.pet
      document.querySelectorAll('[data-pet]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      apply()
    }
  })
  document.querySelectorAll('[data-level]').forEach(btn => {
    btn.onclick = () => {
      level = btn.dataset.level
      document.querySelectorAll('[data-level]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      apply()
    }
  })
  query.addEventListener('input', apply)

  async function renderFridgeCard() {
    await document.fonts.load('700 40px "Petter Days Rounded"').catch(() => {})
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1440
    const c = canvas.getContext('2d')
    const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill() }
    const text = (s, x, y, px, color = '#1d3a32', align = 'left', max = 920) => {
      c.font = `700 ${px}px "Petter Days Rounded", "PingFang SC", system-ui, sans-serif`
      c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, max)
    }

    box(0, 0, 1080, 1440, 0, '#f8efe4')
    box(46, 44, 988, 1352, 48, '#fffdf8')

    box(92, 92, 260, 50, 25, '#fde4de')
    text('厨房冰箱贴备忘', 222, 117, 26, '#a12c1a', 'center', 230)
    text('猫狗绝对不能吃什么？', 92, 198, 56, '#1c3a32', 'left', 896)
    text('高危禁食清单 · 误食请立即联系兽医，勿自行催吐', 92, 256, 26, '#7a4b34', 'left', 896)

    const dangerItems = [
      ['葡萄 / 葡萄干', '猫狗严禁 · 极少量即可致急性肾损伤'],
      ['洋葱 / 大蒜 / 韭菜 / 葱', '猫狗严禁 · 破坏红细胞致贫血，熟食同样危险'],
      ['巧克力 / 咖啡 / 浓茶', '猫狗严禁 · 可可碱与咖啡因伤心率与神经'],
      ['木糖醇（无糖食品/口香糖）', '狗极高危 · 急性低血糖与肝损伤，猫亦避免'],
      ['百合花 / 萱草（含花粉花水）', '猫剧毒致命 · 极易致急性肾衰竭，勿摆室内'],
      ['酒精 / 生酵母面团', '猫狗严禁 · 低血糖、胃扩张与中枢抑制'],
      ['熟鸡鸭骨 / 果核 / 夏威夷果', '易碎裂刺伤胃肠、果核含氰苷、夏威夷果毒狗'],
    ]

    dangerItems.forEach(([title, desc], i) => {
      const y = 304 + i * 102
      box(92, y, 896, 86, 22, '#fff5f2')
      box(112, y + 22, 12, 42, 6, '#d94e34')
      text(title, 144, y + 32, 31, '#263832', 'left', 820)
      c.font = '600 22px "PingFang SC", system-ui, sans-serif'
      c.fillStyle = '#73584f'; c.textAlign = 'left'; c.textBaseline = 'middle'
      c.fillText(desc, 144, y + 65, 820)
    })

    box(92, 1028, 896, 112, 26, '#edf6f0')
    text('通常安全的少量白水加餐（不加盐油、去骨去籽）', 124, 1064, 26, '#186145', 'left', 832)
    c.font = '600 24px "PingFang SC", system-ui, sans-serif'
    c.fillStyle = '#335247'; c.textAlign = 'left'; c.textBaseline = 'middle'
    c.fillText('熟鸡胸肉 · 熟去刺三文鱼 · 熟鸡蛋 · 蒸南瓜 · 蓝莓 · 熟胡萝卜', 124, 1108, 832)

    text('Petter Days', 92, 1228, 52, '#175c48', 'left', 600)
    text('扫码查完整 24 项猫狗食物清单', 92, 1292, 34, '#223b33', 'left', 620)
    text('参考 ASPCA / Pet Poison Helpline · 仅供日常科普', 92, 1344, 23, '#63766c', 'left', 620)
    window.pdQR(c, '/town/toxic/', 766, 1166, 212)
    return canvas.toDataURL('image/png')
  }

  printBtn.onclick = async () => {
    const label = printBtn.textContent
    printBtn.disabled = true
    printBtn.textContent = '正在画图…'
    try {
      const src = await renderFridgeCard()
      window.pdPoster(src, '猫狗禁食冰箱贴速查卡')
    } finally {
      printBtn.disabled = false
      printBtn.textContent = label
    }
  }
})()
