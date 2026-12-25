(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const shops = ['A', 'B']
  const fields = [
    ['price', '实付总价', '元', '0.00'],
    ['weight', '每包净重', '', '重量'],
    ['count', '包装数量', '包', '数量'],
    ['gift', '同款赠粮', '克', '选填']
  ]
  const columns = '<div></div><b class="food-a">A 款</b><b class="food-b">B 款</b>'
  el('matrix').innerHTML = columns + fields.map(([key, title, unit, hint]) =>
    '<div>' + title + '</div>' + shops.map(name => {
      const units = key === 'weight'
        ? '<select aria-label="' + name + ' 款重量单位" id="unit' + name + '"><option value="1">kg</option><option value="0">g</option></select>'
        : '<span>' + unit + '</span>'
      return '<div class="food-input"><input aria-label="' + name + ' 款' + title + (unit ? '，单位' + unit : '') + '" id="' + key + name +
        '" autocomplete="off" maxlength="10" inputmode="' + (['gift','count'].includes(key) ? 'numeric' : 'decimal') +
        '" placeholder="' + hint + '">' + units + '</div>'
    }).join('')
  ).join('')
  const metrics = [['kg', '每公斤'], ['total','总重量'], ['days','能吃多久'], ['cost','每天花费']]
  el('result').innerHTML = columns + metrics.map(([key, title]) =>
    '<div>' + title + '</div>' + shops.map(name => '<span id="' + key + name + '">—</span>').join('')
  ).join('')

  const example = [18900, 2500, 1, 1, 500, 6900, 1000, 1, 1, 0, 500]
  const blank = [null, null, 1, 1, 0, null, null, 1, 1, 0, 0]
  const format = (n, decimals = 0) => n.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const money = amount => amount > 0 && amount < 0.005 ? '< ¥0.01' : '¥' + format(amount, 2)
  const status = el('share-state')
  let shareUrl = ''
  function load(values, note, isExample = false) {
    shops.forEach((name, index) => {
      const [cents, grams, kg, count, gift] = values.slice(index * 5)
      el('price' + name).value = cents == null ? '' : cents / 100
      el('weight' + name).value = grams == null ? '' : grams / (kg ? 1000 : 1)
      el('unit' + name).value = kg
      el('count' + name).value = count
      el('gift' + name).value = gift || ''
    })
    el('ration').value = values[10] ? values[10] / 10 : ''
    compute(note, isExample)
  }
  function openLink() {
    const hash = location.hash.slice(1)
    if (!hash) return load(example, '正在展示示例，改数字就能算自己的。', true)
    const values = hash.split('-').map(Number)
    // Store money as cents and weights as whole grams, except tenths of grams for daily usage.
    const valid = [0, 5].every(i => {
      const [p, g, u, c, b] = values.slice(i)
      return p > 0 && p <= 9999999 && g > 0 && g <= 99999 && u <= 1 && c > 0 && c <= 999 && b <= 99999
    })
    if (!/^\d{1,7}(-\d{1,7}){10}$/.test(hash) || !valid || values[10] > 99999)
      return load(blank, '这条分享链接不完整，请重新填写。')
    load(values, '已填入分享的数字，可以继续改。')
  }
  function compute(note = '', isExample = false) {
    const problems = []
    function read(id, label, decimal, min, max, requirement, optional = false) {
      const field = el(id)
      const raw = field.value.trim().normalize('NFKC').replace(/。/g, '.')
      field.removeAttribute('aria-invalid')
      if (!raw) return optional ? 0 : null
      const value = Number(raw)
      const correct = decimal ? /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) && (raw.split('.')[1] || '').length <= decimal : /^\d+$/.test(raw)
      if (!correct || value < min || value > max) {
        field.setAttribute('aria-invalid', 'true')
        problems.push(label + '请填' + requirement)
        return null
      }
      return Math.round(value * 10 ** decimal)
    }
    const daily = read('ration', '每天用量', 1, 0.1, 9999.9, ' 0.1 至 9999.9 克，最多 1 位小数。', true)
    const data = []
    const [a, b] = shops.map(name => {
      const kg = +el('unit' + name).value
      const cents = read('price' + name, name + ' 款总价', 2, 0.01, 99999.99, ' 0.01 至 99999.99 元，最多 2 位小数。')
      const grams = kg
        ? read('weight' + name, name + ' 款净重', 3, 0.001, 99.999, ' 0.001 至 99.999 kg，最多 3 位小数。')
        : read('weight' + name, name + ' 款净重', 0, 1, 99999, ' 1 至 99999 的整数克数。')
      const count = read('count' + name, name + ' 款数量', 0, 1, 999, ' 1 至 999 的整数。')
      const gift = read('gift' + name, name + ' 款赠粮', 0, 0, 99999, ' 0 至 99999 的整数克数。', true)
      data.push(cents, grams, kg, count, gift)
      const total = grams && count && gift != null ? grams * count + gift : null
      const perKg = cents && total ? cents * 10 / total : null
      const days = total && daily ? total * 10 / daily : null
      el('kg' + name).textContent = perKg ? money(perKg) : '—'
      el('total' + name).textContent = total ? format(total) + ' 克' : '—'
      el('days' + name).textContent = days ? (days < 0.05 ? '< 0.1' : format(days, Number.isInteger(days) ? 0 : 1)) + ' 天' : '—'
      el('cost' + name).textContent = cents && days ? money(cents / 100 / days) : '—'
      return perKg
    })
    const ready = Boolean(a && b && !problems.length)
    el('message').textContent = problems[0] || note || (ready ? '' : '请填好两款的总价、净重和包数。')
    el('message').classList.toggle('error', problems.length > 0)
    el('verdict').textContent = a && b ? a === b ? '两款单价一样' : (a < b ? 'A' : 'B') + ' 款更划算' : '等你填好两款'
    const diff = Math.abs(a - b)
    el('gap').textContent = !a || !b ? '填写后自动比价' :
      a === b ? '每公斤都是 ' + money(a) : diff < 0.005 ? '每公斤差不到 0.01 元' : '每公斤省 ' + format(diff, 2) + ' 元'
    shareUrl = ready ? location.origin + location.pathname + '#' + [...data, daily].join('-') : ''
    el('share').disabled = !ready
    el('print-price').hidden = !ready
    el('stock').hidden = !ready || isExample
    status.textContent = ready ? '链接仅包含上面填写的数字' : ''
  }

  function clearLink() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  }
  const entry = document.querySelector('.food-entry')
  entry.addEventListener('input', () => {
    clearLink()
    compute()
  })
  entry.addEventListener('focusin', e => {
    if (e.target instanceof HTMLInputElement) e.target.select()
  })
  el('clear').onclick = () => {
    clearLink()
    load(blank, '填好价格和净重就能比，每款默认 1 包。')
    el('priceA').focus()
  }
  el('sample').onclick = () => {
    clearLink()
    openLink()
  }
  el('print-price').onclick = () => window.pdPrint(el('print-price'),{
    label:'宠粮比价小票',art:'/town/assets/editorial/food.webp',cover:true,tag:el('gap').textContent,title:el('verdict').textContent,
    lines:shops.map(s=>s+' 款    '+el('total'+s).textContent+'    '+el('kg'+s).textContent+' / kg'),
    tint:'#dceddb',action:'扫码看明细，接着比',url:shareUrl
  });
  el('share').onclick = async () => {
    if (!shareUrl) return
    const text = el('verdict').textContent + '，' + el('gap').textContent + '。'
    const result = await window.pdShare({title: 'Petter Days 宠粮比价器', text, url: shareUrl})
    if (result === 'copied') status.textContent = '比价链接已复制，可以发给朋友了。'
    if (result === 'shared') status.textContent = '已分享比价结果。'
  }
  window.addEventListener('hashchange', openLink)
  openLink()
})()
