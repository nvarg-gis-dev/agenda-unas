// Genera los íconos PNG de la PWA a partir de public/icon.svg
import sharp from 'sharp'
const src = 'public/icon.svg'
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(src).resize(size, size).png().toFile(`public/${name}`)
}
console.log('íconos generados')
