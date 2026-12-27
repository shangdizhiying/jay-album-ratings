// Square album artwork from Apple Music's public album pages.
const albumCovers = {
  "jay": {
    imagePath: 'Music125/v4/60/4c/f3/604cf3da-2be3-f55e-9b6d-cf0792d9d870/JAY.jpg', albumId: 535790918,
    theme: { dark: '#29211e', glow: '#62443b', accent: '#e1a38e', paper: '#f1e6dd', pattern: 'vinyl' },
  },
  "fantasy": {
    imagePath: 'Music124/v4/a4/f2/f0/a4f2f0d4-cc80-d1a0-7f20-a0cc842a523c/JAY.jpg', albumId: 535739206,
    theme: { dark: '#291417', glow: '#69252e', accent: '#f09a83', paper: '#f4e0db', pattern: 'halftone' },
  },
  "dimensions": {
    imagePath: 'Music115/v4/96/c8/a1/96c8a1d8-8077-b8a7-8600-80b2abf1fe20/JAY.jpg', albumId: 536161722,
    theme: { dark: '#111c27', glow: '#25476c', accent: '#abd5ed', paper: '#e4edf5', pattern: 'grid' },
  },
  "yeh": {
    imagePath: 'Music115/v4/45/8a/e4/458ae484-dc8b-5683-ce04-8d2948346462/JAY.jpg', albumId: 535824731,
    theme: { dark: '#242327', glow: '#554954', accent: '#e2c3b9', paper: '#efe6e8', pattern: 'frame' },
  },
  "orange": {
    imagePath: 'Music115/v4/29/c1/2d/29c12de6-54b4-f549-9d9f-07d8a04221ea/JAY.jpg', albumId: 536114662,
    theme: { dark: '#212a1c', glow: '#4c6233', accent: '#d2e2a1', paper: '#e8edd9', pattern: 'grove' },
  },
  "chopin": {
    imagePath: 'Music115/v4/9e/35/ad/9e35ad1e-749e-75b6-0539-1e80cea1817b/JAY11.jpg', albumId: 536009641,
    theme: { dark: '#281d27', glow: '#593849', accent: '#e4afc5', paper: '#f0e1e9', pattern: 'keys' },
  },
  "still": {
    imagePath: 'Music115/v4/6a/a3/8d/6aa38da9-3fc1-427c-59a7-fcd0cf21832d/JAY.jpg', albumId: 536285027,
    theme: { dark: '#251b23', glow: '#593243', accent: '#e6afae', paper: '#f1e3e6', pattern: 'frame' },
  },
  "busy": {
    imagePath: 'Music115/v4/b8/83/7f/b8837f2a-324a-f6ad-ff5a-0805e9210181/JAY.jpg', albumId: 536030690,
    theme: { dark: '#302319', glow: '#745031', accent: '#f6c691', paper: '#f5ead9', pattern: 'sand' },
  },
  "capricorn": {
    imagePath: 'Music122/v4/1b/63/9e/1b639e5b-f8ca-a6e1-8612-6396bc9ff0eb/4711448407424.jpg', albumId: 1624000713,
    theme: { dark: '#282022', glow: '#594252', accent: '#f5c482', paper: '#f1e7e5', pattern: 'stars' },
  },
  "era": {
    imagePath: 'Music125/v4/53/2d/dd/532dddf0-87d7-b9eb-7d8b-4eb194c84252/asset.jpg', albumId: 536247746,
    theme: { dark: '#171e2b', glow: '#344965', accent: '#acc4e8', paper: '#e1e9f3', pattern: 'grid' },
  },
  "exclamation": {
    imagePath: 'Music124/v4/84/c3/57/84c3574a-3032-59c9-4f0b-de8f943c94e1/asset.jpg', albumId: 535754551,
    theme: { dark: '#162c32', glow: '#235660', accent: '#a5d9d4', paper: '#e0eeed', pattern: 'waves' },
  },
  "opus": {
    imagePath: 'Music124/v4/81/83/e6/8183e6c0-7137-7009-347e-326b53cb4a3b/2000x2000pix.jpg', albumId: 587743633,
    theme: { dark: '#30251a', glow: '#694b2c', accent: '#efc98c', paper: '#f3eada', pattern: 'frame' },
  },
  "ay-yo": {
    imagePath: 'Music115/v4/16/db/ff/16dbff09-0750-29b0-07b7-3fa44f8a556e/dj.nzqvfsza.jpg', albumId: 944321428,
    theme: { dark: '#30201c', glow: '#784031', accent: '#f7ac8a', paper: '#f4e6db', pattern: 'halftone' },
  },
  "bedtime": {
    imagePath: 'Music124/v4/58/28/f4/5828f491-62ab-61b6-25b4-23838e4f1dcf/dj.sxbqzong.jpg', albumId: 1118757859,
    theme: { dark: '#201d32', glow: '#473961', accent: '#d6baf2', paper: '#ece6f4', pattern: 'stars' },
  },
  "art": {
    imagePath: 'Music122/v4/73/47/2d/73472d09-ddff-5d07-2dab-db5ad518e358/dj.tremmslr.jpg', albumId: 1633408719,
    theme: { dark: '#222623', glow: '#4c5449', accent: '#e5d4a6', paper: '#edeae0', pattern: 'frame' },
  },
  "sun": {
    imagePath: 'Music211/v4/ce/56/90/ce5690ac-67d8-49e7-b047-a01afacfd1d2/4000x4000_fa.jpg', albumId: 6771326786,
    theme: { dark: '#3a2517', glow: '#79421f', accent: '#ffcf8b', paper: '#f6ebd9', pattern: 'sunburst' },
  },
};
