// Icon generation settings. The default preset pads icons with white.
const black = { resizeOptions: { background: '#000000' }, padding: 0 };

export default {
  images: ['public/icon.svg'],
  preset: {
    transparent: {
      ...black,
      sizes: [64, 192, 512],
      favicons: [[48, 'favicon.ico']],
    },
    maskable: { ...black, sizes: [512] },
    apple: { ...black, sizes: [180] },
  },
};
