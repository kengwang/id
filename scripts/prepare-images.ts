// Run explicitly after importing source images. Generated assets are committed,
// so deploying the website does not require ImageMagick.
const commands = [
  ['public/images/avatar.png', '-quality', '84', 'public/images/avatar.webp'],
  ['public/images/avatar.png', '-resize', '230x230', '-quality', '84', 'public/images/avatar-230.webp'],
  ['public/images/avatar.png', '-resize', '32x32', 'public/images/favicon.png'],
  ...(['hyplayer', 'biliduang'] as const).flatMap(name =>
    [640, 960, name === 'hyplayer' ? 1600 : 1100].map((width, index) => [
      'content/assets/' + name + '.png', '-resize', width + 'x', '-quality', '82',
      'public/images/' + name + (index === 2 ? '' : '-' + width) + '.webp',
    ])),
]
for (const command of commands) {
  const result = Bun.spawnSync(['magick', ...command], { stdout: 'inherit', stderr: 'inherit' })
  if (result.exitCode !== 0) throw new Error('ImageMagick failed. Install magick, then retry bun run assets:build.')
}
console.log('Prepared responsive images and favicon.')
