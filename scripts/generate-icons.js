#!/usr/bin/env node
/**
 * Generates simple colored PNG icons using raw BMP→PNG Buffer writing.
 * Zero external dependencies required.
 */

const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

function createPNG(size) {
  // Colors for the icon (a warm bookmark-style gradient effect)
  const bgR = 30, bgG = 30, bgB = 46      // dark navy background
  const fgR = 139, fgG = 92, fgB = 246    // purple accent

  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR chunk
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(size, 0)    // width
  ihdrData.writeUInt32BE(size, 4)    // height
  ihdrData[8] = 8                    // bit depth
  ihdrData[9] = 2                    // color type: RGB
  ihdrData[10] = 0                   // compression
  ihdrData[11] = 0                   // filter
  ihdrData[12] = 0                   // interlace
  const ihdr = makeChunk('IHDR', ihdrData)

  // Raw image data (IDAT)
  const rawData = []
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.35

  for (let y = 0; y < size; y++) {
    rawData.push(0) // filter byte
    for (let x = 0; x < size; x++) {
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)

      // Rounded rectangle background
      const rx = Math.abs(x - cx)
      const ry = Math.abs(y - cy)
      const radius = size * 0.2
      const hw = size * 0.42
      const hh = size * 0.42

      let inRect = false
      if (rx <= hw && ry <= hh) {
        if (rx <= hw - radius || ry <= hh - radius) {
          inRect = true
        } else {
          const cornerDx = rx - (hw - radius)
          const cornerDy = ry - (hh - radius)
          inRect = Math.sqrt(cornerDx * cornerDx + cornerDy * cornerDy) <= radius
        }
      }

      if (inRect) {
        // Draw a simple bookmark shape inside
        const relX = (x - (cx - size * 0.15)) / (size * 0.3)
        const relY = (y - (cy - size * 0.2)) / (size * 0.4)

        if (relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1) {
          // Bookmark notch at bottom
          const notchY = 0.75
          if (relY > notchY) {
            const notchDelta = (relY - notchY) / (1 - notchY)
            const notchWidth = notchDelta * 0.5
            if (relX < notchWidth || relX > 1 - notchWidth) {
              rawData.push(bgR, bgG, bgB)
              continue
            }
          }
          rawData.push(fgR, fgG, fgB)
        } else {
          rawData.push(bgR, bgG, bgB)
        }
      } else {
        // Transparent-ish border (same as background for simplicity)
        rawData.push(bgR - 10, bgG - 10, bgB - 20)
      }
    }
  }

  const compressed = zlib.deflateSync(Buffer.from(rawData))
  const idat = makeChunk('IDAT', compressed)

  // IEND chunk
  const iend = makeChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdr, idat, iend])
}

function makeChunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii')
  const lengthBuffer = Buffer.alloc(4)
  lengthBuffer.writeUInt32BE(data.length, 0)

  const crcData = Buffer.concat([typeBuffer, data])
  const crc = crc32(crcData)
  const crcBuffer = Buffer.alloc(4)
  crcBuffer.writeUInt32BE(crc >>> 0, 0)

  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer])
}

function crc32(buf) {
  const table = makeCrcTable()
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff)
}

function makeCrcTable() {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c
  }
  return table
}

const outDir = path.join(__dirname, '..', 'public', 'icons')
fs.mkdirSync(outDir, { recursive: true })

for (const size of [16, 32, 48, 128]) {
  const png = createPNG(size)
  const outPath = path.join(outDir, `icon${size}.png`)
  fs.writeFileSync(outPath, png)
  console.log(`Generated ${outPath} (${size}x${size})`)
}

console.log('Icons generated successfully.')
