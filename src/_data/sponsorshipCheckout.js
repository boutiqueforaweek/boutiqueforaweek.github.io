// Spring 2027 hosted Square links. Enable only when real checkout is approved.
export default process.env.BFAW_ENABLE_SQUARE_CHECKOUT === '1' ? {
  website: 'https://square.link/u/4wqtOUnp',
  email: 'https://square.link/u/4YrTAh9e',
  flyer: 'https://square.link/u/mIXrAFmf',
  meal: 'https://square.link/u/fsOiDFFI',
} : {};
