// cr: Abdul MD
// Plugin Abdul MD (economy/balance.js) — dijalankan lewat lib/haimiya-bridge.js
module.exports = require('../../lib/haimiya-bridge.js').bridge(require('../../lib/haimiya/plugins/economy/saldo.js'), { category: 'rpg', name: 'economy-saldo' })
