// cr: Abdul MD
// store/delorder — satu file: metadata + kode feature (gabungan se engine7/plugins/store/delorder.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "delorder",
  "command": [
    "delorder"
  ],
  "category": "store",
  "desc": "Imported from Abdul MD V4.6",
  "usage": "",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/delorder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delorder.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "delorder",
    alias: [],
    category: "store",
    description: "Imported from Abdul MD V4.6",
    usage: "",
    example: "",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { args }) {
    let orders = global.db.data.store?.orders || []
    if (!orders.length) return m.reply('Nahi maujood hai order.')
  
    let no = parseInt(args[0])
    if (!no || no < 1 || no > orders.length) {
      return m.reply('❗ Misaal: .delorder 1')
    }
  
    let del = orders.splice(no - 1, 1)[0]
    m.reply(`✅ Order *${del.barang}* kamyab delete kiya gaya se antrian.`)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
