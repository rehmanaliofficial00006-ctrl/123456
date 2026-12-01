// cr: Abdul MD
// Auto khareedein panel (QRIS automatic) — mesin maujood hai di lib/autopanel.js
//   .produkpanel                               list produk panel
//   .belipanel <id> <user> <password> <email>  banayein order + QRIS, bayar terpantau automatic, data panel bheja gaya sendiri
//   .cekpay <invoice>                          check karein status pembayaran
//   .detailpanel <invoice>                     detail order (data login panel)
//   .garansipanel                              link garansi
//   .cekserver <serverId> [panelUrl]           check karein server panel
//   .renewpanel <serverId> [panelUrl]          banayein perpanjangan + pantau pembayaran
//   .cekrenew <TRX-RENEW-xxx>                  check karein pembayaran perpanjangan
//   .orderspanel                               list sab order (owner)
const AP = require('../../lib/autopanel')

module.exports = {
  name: 'autopanel',
  command: AP.NAMES,
  category: 'panel',
  desc: 'Auto khareedein panel (QRIS automatic, check karein bayar & bhejein data panel automatic)',
  usage: '.produkpanel | .belipanel <id> <user> <pass> <email> | .cekpay <inv> | .detailpanel <inv> | .renewpanel <serverId>',
  run: (ctx) => AP.handle(ctx)
}
