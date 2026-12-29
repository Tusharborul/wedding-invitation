import { spawn } from 'node:child_process'
import { mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegPath from 'ffmpeg-static'

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const photo = (name) => resolve(project, 'public', 'images', name)
const music = resolve(project, 'public', 'audio', 'wedding-invitation.mp3')
const output = resolve(project, 'deliverables', 'Ankit-and-Pratiksha-Wedding-Invitation.mp4')
const fontPath = `${process.env.WINDIR || 'C:\\Windows'}\\Fonts\\georgia.ttf`.replace(/\\/g, '/')
const font = fontPath.replace(/^([A-Z]):/, '$1\\\\:')

const captions = [
  'A lifetime of love awaits.',
  'Side by side, forever.',
  'Where forever begins.',
  'Together is our favourite place.',
  'Two hearts, one beautiful journey.',
  'Every moment, a beautiful memory.',
  'Our favourite chapter begins.',
  'The beginning of always.',
  'Made for each other.',
]

const scenes = [
  {
    image: photo('07-traditional.jpg'),
    duration: 4,
    headline: 'A ROYAL CELEBRATION OF LOVE',
    title: 'Ankit & Pratiksha',
    detail: 'FRIDAY · 29 JANUARY 2027',
    footer: 'PARBHANI · MAHARASHTRA',
    titleSize: 75,
  },
  {
    image: photo('07-traditional.jpg'),
    duration: 3.5,
    headline: 'SHREE GANESHAYA NAMAH',
    title: 'With the blessings of Lord Ganesha',
    detail: 'And our beloved families',
    footer: 'AN AUSPICIOUS BEGINNING',
    titleSize: 43,
  },
  ...captions.map((caption, index) => ({
    image: photo([
      '01-meadow.jpg',
      '02-meadow.jpg',
      '03-sunset.jpg',
      '04-coast.jpg',
      '05-closeup.jpg',
      '06-celebration.jpg',
      '07-traditional.jpg',
      '08-meadow.jpg',
      '09-dance.jpg',
    ][index]),
    duration: 4.45,
    headline: `A LOVE STORY  ·  ${String(index + 1).padStart(2, '0')} / 09`,
    title: caption,
    detail: 'ANKIT  &  PRATIKSHA',
    footer: 'A BEAUTIFUL JOURNEY TO FOREVER',
    titleSize: 43,
  })),
  {
    image: photo('02-meadow.jpg'),
    duration: 5,
    headline: 'THE ROYAL WEDDING',
    title: 'Ankit & Pratiksha',
    detail: '29 JANUARY 2027  ·  2:02 PM IST',
    footer: 'SHRI HARI MANGAL KARYALAYA',
    final: 'JINTUR ROAD · PARBHANI · MAHARASHTRA',
    titleSize: 67,
  },
  {
    image: photo('08-meadow.jpg'),
    duration: 4,
    headline: 'JOIN US AT OUR WEDDING',
    title: 'Shri Hari Mangal Karyalaya',
    detail: 'Jintur Road, Parbhani',
    footer: 'MAHARASHTRA, INDIA',
    titleSize: 43,
  },
  {
    image: photo('05-closeup.jpg'),
    duration: 5.2,
    headline: 'WITH ALL OUR LOVE',
    title: 'We can’t wait to celebrate with you.',
    detail: 'Your presence and blessings are our greatest gifts.',
    footer: 'THE BORUL & THAKURATHI FAMILIES',
    titleSize: 46,
  },
]

if (!ffmpegPath || !existsSync(ffmpegPath)) {
  throw new Error('The FFmpeg binary is missing. Run npm install before rendering the video.')
}
if (!existsSync(music)) {
  throw new Error('The original wedding music file is missing from public/audio.')
}
for (const scene of scenes) {
  if (!existsSync(scene.image)) throw new Error(`Video image is missing: ${scene.image}`)
}
mkdirSync(dirname(output), { recursive: true })

const escapeFilterText = (value) =>
  value.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\'").replace(/,/g, '\\,')

const inputs = []
const filters = []
let inputNumber = 0

for (const scene of scenes) {
  inputs.push('-loop', '1', '-framerate', '30', '-t', String(scene.duration), '-i', scene.image)
  const text = (value, y, size, color) =>
    `drawtext=fontfile='${font}':text='${escapeFilterText(value)}':fontcolor=${color}:fontsize=${size}:x=(w-text_w)/2:y=${y}:shadowcolor=0x061914@0.9:shadowx=0:shadowy=3`
  const overlays = [
    'drawbox=x=0:y=0:w=iw:h=385:color=0x650f24@0.62:t=fill',
    'drawbox=x=0:y=1270:w=iw:h=650:color=0x430a1c@0.76:t=fill',
    'drawbox=x=35:y=35:w=iw-70:h=ih-70:color=0xd4af37@0.34:t=2',
    'drawbox=x=49:y=49:w=iw-98:h=ih-98:color=0xe8c4bd@0.17:t=1',
    text(scene.headline, 170, 27, '0xf0d99c'),
    text(scene.title, 1350, scene.titleSize, '0xfff8e7'),
    text(scene.detail, 1487, 29, '0xf0d99c'),
    text(scene.footer, scene.final ? 1582 : 1595, 21, '0xe8c4bd'),
  ]
  if (scene.final) overlays.push(text(scene.final, 1650, 18, '0xe2c897'))

  filters.push(
    `[${inputNumber}:v]scale=1080:1920:force_original_aspect_ratio=increase,` +
      `crop=1080:1920,zoompan=z='min(zoom+0.00022,1.035)':` +
      `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,` +
      `setsar=1,colorbalance=rs=0.08:gs=0.015:bs=-0.025,${overlays.join(',')},format=yuv420p[v${inputNumber}]`,
  )
  inputNumber += 1
}

const musicInput = inputNumber
inputs.push('-stream_loop', '-1', '-i', music)

const transitionDuration = 0.42
let elapsed = scenes[0].duration
let previous = '[v0]'
for (let index = 1; index < scenes.length; index += 1) {
  const offset = elapsed - transitionDuration
  const next = index === scenes.length - 1 ? '[final]' : `[mix${index}]`
  filters.push(
    `${previous}[v${index}]xfade=transition=fade:duration=${transitionDuration}:offset=${offset.toFixed(3)}${next}`,
  )
  elapsed += scenes[index].duration - transitionDuration
  previous = next
}

const args = [
  ...inputs,
  '-filter_complex',
  filters.join(';'),
  '-map',
  '[final]',
  '-map',
  `${musicInput}:a:0`,
  '-t',
  elapsed.toFixed(3),
  '-r',
  '30',
  '-c:v',
  'libx264',
  '-preset',
  'veryfast',
  '-crf',
  '22',
  '-profile:v',
  'high',
  '-pix_fmt',
  'yuv420p',
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  '-af',
  'volume=0.72',
  '-movflags',
  '+faststart',
  '-y',
  output,
]

console.log(`Rendering a ${elapsed.toFixed(1)}-second portrait wedding invitation video...`)
const encoder = spawn(ffmpegPath, args, { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true })
encoder.on('error', (error) => {
  console.error(`Unable to start FFmpeg: ${error.message}`)
  process.exitCode = 1
})
encoder.on('close', (code) => {
  if (code !== 0) {
    console.error(`FFmpeg exited with code ${code}. The MP4 was not generated.`)
    process.exitCode = code || 1
    return
  }
  console.log(`Wedding invitation video created at ${output}`)
})
