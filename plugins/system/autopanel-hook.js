// cr: Abdul MD
// Hook: baad bot terhubung, lanjutkan pemantauan order panel jo abhi bhi menunggu pembayaran (bhi baad restart / pm2 reload)
const AP = require('../../lib/autopanel')

module.exports = {
  name: 'autopanel-hook',
  hook: true,
  init(sock) {
    AP.resume(sock)
  }
}
