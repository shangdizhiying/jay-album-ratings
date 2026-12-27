function createPoster(album, scores, result, cover) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable');

  const groups = [...tiers, { score: 0, title: '待评级', color: '#e9dfd0' }]
    .filter((tier) => tier.score > 0 || result.rated < scores.length)
    .map((tier) => ({ ...tier, songs: album.tracks.filter((_, index) => scores[index] === tier.score) }));
  const padding = 42;
  const width = 1080;
  const rowWidth = width - padding * 2;
  const headerHeight = 230;
  const labelWidth = 151;
  const chipFont = '600 29px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  const rowGap = 8;
  const chipHeight = 53;
  const chipGap = 9;

  context.font = chipFont;
  for (const group of groups) {
    let x = labelWidth + 13;
    let line = 0;
    group.chips = group.songs.map((song) => {
      const chipWidth = Math.ceil(context.measureText(song).width) + 30;
      if (x + chipWidth > rowWidth - 12 && x > labelWidth + 13) {
        x = labelWidth + 13;
        line += 1;
      }
      const chip = { song, x, line, width: chipWidth };
      x += chipWidth + chipGap;
      return chip;
    });
    group.height = Math.max(79, 24 + (line + 1) * chipHeight + line * chipGap);
  }

  const boardHeight = groups.reduce((sum, group) => sum + group.height, 0) + rowGap * (groups.length - 1);
  canvas.width = width;
  canvas.height = padding + headerHeight + 24 + boardHeight + padding;

  function shape(x, y, w, h, radius, fill, stroke) {
    context.beginPath();
    context.roundRect(x, y, w, h, radius);
    context.fillStyle = fill;
    context.fill();
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = 1.5;
      context.stroke();
    }
  }

  function text(value, x, y, font, color, maxWidth) {
    context.font = font;
    context.fillStyle = color;
    context.textBaseline = 'middle';
    if (maxWidth) context.fillText(value, x, y, maxWidth);
    else context.fillText(value, x, y);
  }

  const sans = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  const serif = 'Georgia, "Songti SC", SimSun, serif';
  const { dark, glow, accent, paper } = album.theme;
  context.fillStyle = paper;
  context.fillRect(0, 0, width, canvas.height);
  const background = context.createLinearGradient(padding, padding, width - padding, padding + headerHeight);
  background.addColorStop(0, dark);
  background.addColorStop(1, glow);
  shape(padding, padding, rowWidth, headerHeight, 12, background);

  let titleX = padding + 28;
  if (cover && cover.naturalWidth && cover.naturalHeight) {
    const size = 172;
    const x = padding + 26;
    const y = padding + (headerHeight - size) / 2;
    const scale = size / Math.max(cover.naturalWidth, cover.naturalHeight);
    const imageWidth = cover.naturalWidth * scale;
    const imageHeight = cover.naturalHeight * scale;
    shape(x, y, size, size, 6, dark);
    context.save();
    context.beginPath();
    context.roundRect(x, y, size, size, 6);
    context.clip();
    context.drawImage(cover, x + (size - imageWidth) / 2, y + (size - imageHeight) / 2, imageWidth, imageHeight);
    context.restore();
    titleX = x + size + 24;
  }

  const scoreX = width - padding - 209;
  text(`周杰伦专辑评级  ·  ${album.year}`, titleX, padding + 52, `700 26px ${sans}`, accent);
  text(album.title, titleX, padding + 115, `700 63px ${serif}`, '#fff7e7', scoreX - titleX - 22);
  text(`已评 ${result.rated} / ${scores.length} 首`, titleX, padding + 177, `500 25px ${sans}`, '#f3e8d9');

  shape(scoreX, padding + 28, 181, 174, 9, '#fcf2df');
  text('专辑均分', scoreX + 18, padding + 59, `700 26px ${sans}`, dark);
  text(result.average === null ? '—' : result.average.toFixed(2), scoreX + 17, padding + 118, `700 58px ${serif}`, dark, 139);
  text(result.average === null ? '待评完' : '满分 5 分', scoreX + 18, padding + 174, `500 21px ${sans}`, '#685849');

  let rowY = padding + headerHeight + 24;
  for (const group of groups) {
    shape(padding, rowY, rowWidth, group.height, 8, '#fffdf8', '#ded8cc');
    shape(padding, rowY, labelWidth, group.height, [8, 0, 0, 8], group.color);
    context.textAlign = 'center';
    text(group.title, padding + labelWidth / 2, rowY + group.height / 2, `800 29px ${sans}`, '#30201c');
    context.textAlign = 'start';
    if (!group.chips.length) text('—', padding + labelWidth + 16, rowY + 40, `500 27px ${sans}`, '#6c635a');
    for (const chip of group.chips) {
      const chipX = padding + chip.x;
      const chipY = rowY + 12 + chip.line * (chipHeight + chipGap);
      shape(chipX, chipY, chip.width, chipHeight, 7, '#fffdfa', '#d8cdbf');
      text(chip.song, chipX + 15, chipY + chipHeight / 2 + 1, chipFont, '#342f29');
    }
    rowY += group.height + rowGap;
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Unable to encode PNG')), 'image/png');
  });
}
