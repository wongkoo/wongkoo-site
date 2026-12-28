(() => {
  'use strict'
  const byId = id => document.getElementById(id)
  const form = byId('water-form')
  const factors = {
    cat: { neutered: [1.2, '已绝育成年'], intact: [1.4, '未绝育成年'], young: [2.0, '幼猫成长期'], weightloss: [0.8, '体重管理'], senior: [1.1, '老年 / 低活动'] },
    dog: { neutered: [1.6, '已绝育成年'], intact: [1.8, '未绝育成年'], young: [2.0, '幼犬成长期'], weightloss: [1.0, '体重管理'], senior: [1.4, '老年 / 低活动'] }
  }
  let animal = 'cat'
  let latest = null

  function compute() {
    const w = parseFloat(byId('weight').value.trim().normalize('NFKC'))
    const kcalRaw = byId('kcal').value.trim().normalize('NFKC')
    const kcal = kcalRaw ? parseFloat(kcalRaw) : 3800
    const err = byId('w-err')
    if (!Number.isFinite(w) || w < 0.3 || w > 90) {
      err.textContent = '体重请填 0.3 到 90 之间的数字（单位：公斤 kg）。'
      err.hidden = false
      return null
    }
    if (!Number.isFinite(kcal) || kcal < 1500 || kcal > 6000) {
      err.textContent = '主粮代谢能一般为 2500–4500 kcal/kg，请检查输入值。'
      err.hidden = false
      return null
    }
    err.hidden = true
    const stageKey = byId('stage').value
    const [factor, stageLabel] = factors[animal][stageKey]
    const rer = 70 * Math.pow(w, 0.75)
    const der = rer * factor
    const waterMin = Math.round(w * 40)
    const waterMax = Math.round(w * 60)
    const grams = Math.round(der / (kcal / 1000))
    const animalLabel = animal === 'cat' ? '猫咪' : '狗狗'
    latest = { animal, animalLabel, weight: w, stageLabel, rer: Math.round(rer), der: Math.round(der), waterMin, waterMax, grams, kcal: Math.round(kcal) }
    byId('res-label').textContent = `${animalLabel} · ${w} kg · ${stageLabel}`
    byId('res-water').textContent = `${waterMin} – ${waterMax} ml`
    byId('res-der').textContent = `${latest.der} kcal`
    byId('res-rer').textContent = `基础静息 RER ≈ ${latest.rer} kcal`
    byId('res-grams').textContent = `${grams} g / 天`
    byId('res-meals').textContent = `分两顿约 ${Math.round(grams / 2)} g / 顿（按 ${latest.kcal} kcal/kg）`
    return latest
  }

  form.querySelectorAll('[data-animal]').forEach(btn => {
    btn.onclick = () => {
      animal = btn.dataset.animal
      form.querySelectorAll('[data-animal]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      compute()
    }
  })
  form.addEventListener('input', compute)
  form.addEventListener('change', compute)
  form.onsubmit = e => { e.preventDefault(); compute() }

  async function renderCard(r) {
    await document.fonts.load('700 40px "Petter Days Rounded"').catch(() => {})
    const art = new Image()
    art.src = '/town/assets/' + (r.animal === 'cat' ? 'cat-sitting-v3.svg' : 'dog-sitting.svg')
    await art.decode().catch(() => {})
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1440
    const c = canvas.getContext('2d')
    const box = (x, y, w, h, rad, fill) => { c.beginPath(); c.roundRect(x, y, w, h, rad); c.fillStyle = fill; c.fill() }
    const text = (s, x, y, px, color = '#1c3a32', align = 'left', max = 900) => {
      c.font = `700 ${px}px "Petter Days Rounded", "PingFang SC", system-ui, sans-serif`
      c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, max)
    }

    box(0, 0, 1080, 1440, 0, '#e3f1ee')
    box(48, 46, 984, 1348, 48, '#fffdf8')

    box(96, 98, 286, 52, 26, '#175c48')
    text('每日饮水与食量卡', 239, 124, 28, '#fffdf8', 'center', 250)
    text(`${r.animalLabel} · ${r.weight} kg · ${r.stageLabel}`, 96, 212, 46, '#1c3a32', 'left', 640)
    if (art.complete && art.naturalWidth) c.drawImage(art, 748, 86, 236, 236)

    box(96, 336, 888, 224, 34, '#e6f4f1')
    text('每日总水分参考（含湿粮水分）', 136, 392, 30, '#1f6457', 'left', 800)
    text(`${r.waterMin} – ${r.waterMax} ml`, 136, 474, 82, '#143c33', 'left', 800)
    c.font = '600 24px "PingFang SC", system-ui, sans-serif'; c.fillStyle = '#4e6f65'; c.textAlign = 'left'
    c.fillText('按 40–60 ml / kg / 天估算，湿粮约含 70%–80% 水分', 136, 532, 800)

    box(96, 594, 428, 250, 34, '#f7f5ee')
    text('每日参考热量 (DER)', 132, 650, 28, '#536c61', 'left', 360)
    text(`${r.der} kcal`, 132, 730, 62, '#1c3a32', 'left', 360)
    c.fillStyle = '#62766d'; c.fillText(`基础静息 RER ≈ ${r.rer} kcal`, 132, 798, 360)

    box(556, 594, 428, 250, 34, '#fdf1e4')
    text('全天主粮估算', 592, 650, 28, '#93522d', 'left', 360)
    text(`${r.grams} g / 天`, 592, 730, 62, '#1c3a32', 'left', 360)
    c.fillStyle = '#7e5a44'; c.fillText(`分两顿约 ${Math.round(r.grams / 2)} g · ${r.kcal} kcal/kg`, 592, 798, 360)

    box(96, 884, 888, 178, 30, '#f4f7f2')
    text('日常观察小贴士', 136, 934, 28, '#175c48', 'left', 800)
    c.font = '600 25px "PingFang SC", system-ui, sans-serif'; c.fillStyle = '#365047'
    c.fillText('• 计算值仅作起点，每两周称一次体重观察体况变化更准', 136, 984, 808)
    c.fillText('• 若突然暴饮暴尿或持续拒食，请及时联系兽医排查', 136, 1026, 808)

    text('Petter Days', 96, 1218, 52, '#175c48', 'left', 600)
    text('扫码算算你家毛孩子的饮水与食量', 96, 1284, 34, '#223b33', 'left', 620)
    text('参考 WSAVA / OSU 营养公式 · 非医疗建议', 96, 1340, 23, '#63766c', 'left', 620)
    window.pdQR(c, '/town/water/', 766, 1158, 212)
    return canvas.toDataURL('image/png')
  }

  byId('print-water').onclick = async () => {
    const r = compute()
    if (!r) return
    const btn = byId('print-water')
    const label = btn.textContent
    btn.disabled = true; btn.textContent = '正在画图…'
    try {
      window.pdPoster(await renderCard(r), '饮水与食量备忘卡')
    } finally {
      btn.disabled = false; btn.textContent = label
    }
  }

  compute()
})()
