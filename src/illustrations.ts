import { CanvasTexture, SRGBColorSpace } from 'three'

export function texture(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function grain(ctx: CanvasRenderingContext2D, amount: number) {
  const { width, height } = ctx.canvas
  const pixels = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const shade = (Math.random() - 0.5) * amount
    for (let j = 0; j < 3; j++) pixels.data[i + j] += shade
  }
  ctx.putImageData(pixels, 0, 0)
}

export function oak(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#d6b28a'
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 1500; i++) {
    const y = Math.random() * 512
    ctx.strokeStyle = i % 3 ? '#71452522' : '#ffe4b04d'
    ctx.lineWidth = Math.random() * 1.5
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(
      370,
      y + Math.random() * 12,
      680,
      y - 10,
      1024,
      y + Math.random() * 6,
    )
    ctx.stroke()
  }
  grain(ctx, 13)
}

export function journal(
  ctx: CanvasRenderingContext2D,
  view = 0,
  preview = -1,
  compact = false,
) {
  ctx.fillStyle = '#f4e5ce'
  ctx.fillRect(0, 0, 800, 520)
  ctx.strokeStyle = '#877661'
  ctx.lineWidth = 2
  if (view === 2 && compact) {
    ctx.save()
    ctx.translate(400, 520)
    ctx.rotate(-Math.PI / 2)
    for (let i = 0; i < 10; i++) {
      const y = 45 + i * 17
      if (i === 3 || i === 4 || i === 8) {
        ctx.fillStyle = '#a6bb85a6'
        ctx.fillRect(38, y - 4, i === 4 ? 252 : 438, 13)
      }
      ctx.fillStyle = '#977f64'
      ctx.fillRect(42, y, i % 5 === 4 ? 245 : 434 - (i % 3) * 20, 3)
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(42, 238 + i * 27, 434, 1)
      if (i < 4) {
        ctx.fillRect(54, 250 + i * 27, 105, 3)
        ctx.fillRect(223, 250 + i * 27, 51, 3)
        ctx.fillRect(377, 250 + i * 27, 55, 3)
      }
    }
    for (const x of [42, 203, 347, 476]) ctx.fillRect(x, 238, 1, 108)
    ctx.restore()
  } else if (view === 2) {
    ctx.fillStyle = '#b8986930'
    ctx.fillRect(445, 63, 220, 14)
    for (let i = 0; i < 12; i++) {
      const y = 106 + 17 * i
      if (i === 3 || i === 4 || i === 9) {
        ctx.fillStyle = '#a6bb85a6'
        ctx.fillRect(442, y - 4, i === 4 ? 166 : 288, 14)
      }
      ctx.fillStyle = '#977f64'
      ctx.fillRect(445, y, i % 5 === 4 ? 160 : 285 - (i % 3) * 10, 3)
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(445, 335 + i * 23, 293, 1)
      if (i < 5) {
        ctx.fillRect(456, 345 + i * 23, 70, 3)
        ctx.fillRect(574, 345 + i * 23, 34, 3)
        ctx.fillRect(674, 345 + i * 23, 43, 3)
      }
    }
    for (const x of [445, 555, 649, 737]) ctx.fillRect(x, 335, 1, 115)
  } else if (view === 4 && preview >= 0) {
    ctx.fillStyle = '#38665f'
    ctx.font = 'bold 25px sans-serif'
    ctx.fillText(['Gift ideas', 'PDF Merger', 'Context'][preview], 63, 107)
    ctx.fillText(['A sketchbook', 'Merged PDF', 'Summary'][preview], 468, 107)
    ctx.lineWidth = 3
    for (let i = 0; i < 7; i++) {
      ctx.strokeRect(64, 155 + i * 36, 235 - (i % 3) * 25, 1)
    }
    ctx.strokeRect(475, 150, 224, 239)
    for (let i = 0; i < 4; i++) ctx.fillRect(503, 211 + i * 30, 156 - i * 8, 3)
  } else {
    ctx.strokeRect(75, 65, 250, 147)
    ctx.beginPath()
    ctx.moveTo(75, 65)
    ctx.lineTo(325, 212)
    ctx.moveTo(325, 65)
    ctx.lineTo(75, 212)
    ctx.stroke()
    for (let i = 0; i < 5; i++) {
      ctx.strokeRect(78, 250 + i * 36, 17, 17)
      ctx.fillStyle = '#978571'
      ctx.fillRect(120, 259 + i * 36, 145 - (i % 3) * 30, 2)
    }
    ctx.strokeRect(553, 75, 96, 44)
    ctx.strokeRect(455, 181, 96, 45)
    ctx.strokeRect(644, 181, 96, 45)
    ctx.beginPath()
    ctx.moveTo(601, 119)
    ctx.lineTo(601, 150)
    ctx.moveTo(503, 181)
    ctx.lineTo(503, 150)
    ctx.lineTo(692, 150)
    ctx.lineTo(692, 181)
    ctx.moveTo(467, 294)
    ctx.lineTo(467, 418)
    ctx.lineTo(738, 418)
    ctx.moveTo(480, 401)
    ctx.lineTo(538, 365)
    ctx.lineTo(590, 375)
    ctx.lineTo(637, 310)
    ctx.lineTo(678, 325)
    ctx.lineTo(726, 284)
    ctx.stroke()
  }
  const shade = ctx.createLinearGradient(345, 0, 455, 0)
  shade.addColorStop(0, 'transparent')
  shade.addColorStop(0.5, '#865e3888')
  shade.addColorStop(1, 'transparent')
  ctx.fillStyle = shade
  ctx.fillRect(345, 0, 110, 520)
  grain(ctx, 14)
}

export function screen(ctx: CanvasRenderingContext2D, view: number) {
  const mint = '#6db7a5'
  const silver = '#657473'
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 5,
  ) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function title(text: string, x: number, y: number, size = 30) {
    ctx.font = '500 ' + size + 'px sans-serif'
    ctx.fillStyle = '#f1ede2'
    ctx.fillText(text, x, y)
  }
  function lines(x: number, y: number, n: number, scale = 1) {
    for (let i = 0; i < n; i++)
      rect(
        x,
        y + i * 29,
        scale * (i % 3 === 0 ? 130 : 210 - (i % 4) * 24),
        7,
        i % 5 === 0 ? mint : silver,
      )
  }
  rect(0, 0, 1024, 576, '#232c2d', 0)
  rect(0, 0, 1024, 55, '#384140', 0)
  for (let i = 0; i < 3; i++) rect(26 + i * 19, 23, 10, 10, '#97a5a1')
  if (view === 1) {
    title('Subscriptions', 68, 132, 38)
    rect(70, 184, 884, 307, '#333e3d', 16)
    rect(105, 220, 218, 232, '#d8b88f', 12)
    rect(159, 285, 110, 136, '#574231', 10)
    rect(167, 325, 94, 50, '#f3dfb9')
    title('Coffee subscription', 386, 277)
    lines(386, 312, 3)
    rect(770, 243, 136, 47, '#305c52', 24)
    title('Active', 804, 274, 23)
    title('Next delivery', 386, 434, 24)
    title('Every 2 weeks', 726, 434, 24)
  } else if (view === 2) {
    rect(65, 87, 530, 462, '#f3ede0')
    for (let i = 0; i < 16; i++)
      rect(
        102,
        116 + 25 * i,
        i % 4 === 0 ? 240 : 450,
        8,
        i === 5 || i === 6 ? '#72ad98' : '#ada99f',
      )
    for (let i = 0; i < 4; i++) rect(102, 365 + i * 36, 450, 2, '#777e79')
    for (let i = 0; i < 4; i++) rect(102 + i * 150, 365, 2, 108, '#777e79')
    title('Technical report', 655, 160)
    lines(655, 224, 8, 1.3)
  } else if (view === 3) {
    rect(0, 0, 1024, 576, '#202b2b', 0)
    for (let i = 0; i < 2; i++) {
      const x = 330 + i * 360
      ctx.lineWidth = 2
      ctx.strokeStyle = mint
      for (let j = 0; j < 3; j++) {
        ctx.beginPath()
        ctx.ellipse(x, 164 + 28 * j, 61, 18, 0, 0, Math.PI * 2)
        ctx.stroke()
      }
      title(['13', '17'][i], x - 14, 276, 25)
    }
    ctx.strokeStyle = '#a2c6b9'
    ctx.beginPath()
    ctx.moveTo(420, 190)
    ctx.lineTo(597, 190)
    ctx.lineTo(584, 177)
    ctx.moveTo(597, 190)
    ctx.lineTo(584, 203)
    ctx.stroke()
    for (let i = 0; i < 90; i++) {
      rect(i * 12, 308, 1, 92 + 45 * Math.sin(i * 0.33), '#344343', 0)
    }
  } else {
    rect(0, 55, 232, 521, '#303839', 0)
    rect(22, 155, 189, 38, '#36564f')
    for (let i = 0; i < 8; i++) {
      rect(36, 91 + i * 38, 11, 11, i === 2 ? mint : silver)
      rect(61, 92 + i * 38, 54 + (i % 3) * 24, 8, i === 2 ? mint : silver)
    }
    rect(267, 90, 183, 12, '#434c4c')
    for (let i = 0; i < 15; i++) {
      const x = 294 + (i % 4) * 21
      rect(266, 148 + i * 25, 6, 6, '#485151')
      rect(
        x,
        148 + i * 25,
        65 + ((i * 67) % 250),
        7,
        i % 5 === 0 ? mint : silver,
      )
    }
    rect(757, 86, 232, 216, '#2c3837')
    lines(779, 115, 2, 0.65)
    ctx.strokeStyle = mint
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(780, 266)
    ctx.bezierCurveTo(818, 265, 838, 185, 876, 222)
    ctx.bezierCurveTo(916, 258, 937, 157, 974, 182)
    ctx.stroke()
    lines(775, 345, 6, 0.83)
  }
}
