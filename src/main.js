import QrCreator from 'qr-creator'

const content = document.querySelector('#content')
const canvas = document.querySelector('canvas')
const error = document.querySelector('#error')
const fileError = document.querySelector('#fileError')
const upload = document.querySelector('#logo')
const remove = document.querySelector('#remove')
const download = document.querySelector('#download')
const palette = {
  Black: '#171715', Navy: '#203c66', Blue: '#2659cb',
  Purple: '#743ac4', Green: '#087454', Red: '#bd3438',
}
let fill = palette.Black
let logo
let frame

for (const [name, color] of Object.entries(palette)) {
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'color'
  radio.checked = color === fill
  radio.style.setProperty('--ink', color)
  radio.setAttribute('aria-label', name)
  radio.title = name
  radio.onchange = () => {
    fill = color
    render()
  }
  document.querySelector('#colors').append(radio)
}

function render() {
  cancelAnimationFrame(frame)
  const text = content.value.trim() ? content.value : ''
  const size = canvas.width
  const ctx = canvas.getContext('2d')
  error.textContent = ''
  canvas.setAttribute('aria-label', text ? 'Your QR code' : 'Example QR code')
  // Version 40 at high error correction holds 1273 bytes in byte mode.
  if (new TextEncoder().encode(text).length > 1273) {
    ctx.clearRect(0, 0, size, size)
    error.textContent = 'Shorten your text to fit a QR code (1,273 bytes).'
    return
  }
  QrCreator.render({
    text: text || content.placeholder, size, fill, quiet: 4,
    ecLevel: 'H', radius: 0.26, background: '#fff',
  }, canvas)
  if (logo) {
    const scale = size * 0.14 / Math.max(logo.width, logo.height)
    const w = logo.width * scale
    const h = logo.height * scale
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.roundRect((size-w)/2-14, (size-h)/2-14, w+28, h+28, 16)
    ctx.fill()
    ctx.drawImage(logo, (size-w)/2, (size-h)/2, w, h)
  }
}

content.oninput = () => {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(render)
}

upload.onchange = async () => {
  const file = upload.files[0]
  if (!file) return
  fileError.textContent = ''
  download.disabled = true
  upload.disabled = true
  try {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error()
    logo = await createImageBitmap(file)
    upload.parentElement.hidden = true
    remove.hidden = false
    render()
  } catch {
    fileError.textContent = 'Choose a valid PNG, JPEG or WebP image.'
  } finally {
    upload.value = ''
    upload.disabled = download.disabled = false
  }
}

remove.onclick = () => {
  logo.close()
  logo = null
  remove.hidden = true
  upload.parentElement.hidden = false
  render()
  upload.focus()
}

download.onclick = () => {
  render()
  if (!content.value.trim()) error.textContent = 'Enter a link or text to download your QR code.'
  if (error.textContent) return content.focus()
  canvas.toBlob(blob => {
    if (!blob) {
      error.textContent = 'Could not save the PNG. Please try again.'
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'qrcode.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  })
}
render()
