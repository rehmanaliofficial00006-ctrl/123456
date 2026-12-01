// cr: Abdul MD
// Hook: baad bot terhubung, lanjutkan pemantauan tagihan QRIS & pesanan number virtual jo abhi bhi menunggu (bhi baad restart / pm2 reload)
const AP = require('../../lib/autopay')
const NK = require('../../lib/aonokos')

module.exports = {
  name: 'autopay-hook',
  hook: true,
  init(sock) {
    AP.resume(sock)
    NK.resume(sock)
  }
}
