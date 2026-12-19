const meal = document.createElement('video')
meal.src = 'eat.mp4'
meal.playsInline = true
meal.preload = 'auto'

function eatText(text, origin, done) {
  const canvas = document.querySelector('#snack')
  const ctx = canvas.getContext('2d')
  let frame
  function finish() {
    cancelAnimationFrame(frame)
    canvas.hidden = true
    done()
  }

  function paint() {
    const t = meal.currentTime
    const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
    }
    const scale = Math.min(w/940,h/620,1.25)
    const ox = w/2 - 558*scale, oy = h/2 - 320*scale
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.translate(ox,oy)
    ctx.scale(scale,scale)
    ctx.drawImage(meal,0,0,1280,720)
    ctx.restore()

    // Mouth centres measured in the 1280 x 720 clip.
    const path = [[0,510,268],[4.6,510,268],[4.8,482,259],[5,466,250],
      [5.2,460,247],[6.4,458,241],[6.8,465,234],[7.2,478,231]]
    const bite = Math.min(1,Math.max(0,(t-4.83)/2.03))
    if (bite < 1) {
      const i = path.findIndex(point => point[0] > t)
      const [a,x,y] = path[i-1], [b,u,v] = path[i]
      const mx = ox + scale*(x+(u-x)*(t-a)/(b-a))
      const my = oy + scale*(y+(v-y)*(t-a)/(b-a))
      const lift = Math.min(1,t/3.9)
      const ease = lift*lift*(3-2*lift)
      const font = Math.min(44,56*scale)
      ctx.font = 'bold '+font+'px "Microsoft YaHei",sans-serif'
      ctx.fillStyle = '#211d16'
      ctx.textBaseline = 'middle'
      const width = ctx.measureText(text).width
      const left = origin.x + (origin.width-Math.min(width,origin.width))/2
      const tx = left + (ox+595*scale-left)*ease
      const ty = origin.y+origin.height/2
      ctx.save()
      if (bite > 0) {
        ctx.beginPath()
        ctx.rect(mx,0,w,h)
        ctx.clip()
      }
      ctx.fillText(text,tx+(mx-width-tx)*bite*bite,ty+(my-ty)*ease)
      ctx.restore()
    }
    frame = requestAnimationFrame(paint)
  }
  meal.currentTime = 0
  meal.onended = finish
  meal.play().then(() => {
    canvas.hidden = false
    paint()
  }).catch(finish)
}
