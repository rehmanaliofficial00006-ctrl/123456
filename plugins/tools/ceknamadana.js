// cr: Abdul MD
// tools/ceknamadana — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/ceknamadana.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ceknamadana",
  "command": [
    "ceknamadana",
    "cekdana"
  ],
  "category": "tools",
  "desc": "Cek Nama Pengguna Dana",
  "usage": ".cekdana",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/ceknamadana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ceknamadana.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'ceknamadana',
      alias: ['cekdana'],
      category: 'tools',
      description: 'Check karein Naam User Dana',
      usage: '.cekdana',
      example: '.cekdana',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  function isNumeric(str) {
    return !isNaN(str) && !isNaN(parseFloat(str));
  }
  
  async function handler(m, { sock }) {
      const text = m.text
      if(!text) return m.reply(`🌲 *NOTE*\n\n\`\`\`Parameter wajib diisi\`\`\`\n\n> Misaal: *${m.prefix}ceknamadana 08xxxx*`)
      if(!isNumeric(text)) return m.reply("🌿 *Hei Sobat, Sirf number jo di perbolehkan*")
      const nomorDana = text?.replace?.("62", "08")
      try {
          let { data } = await axios.get('https://api.pitucode.com/cek-name-e-wallet-id-v2?bank=DANA&accountNumber='+nomorDana, {
        headers: {
    "x-api-key": ((global.apiKeys && global.apiKeys.pitucode) || '')
  }
    })
          await m.reply(`🌿 *Kamyab*\n\n- Naam dana se number \`${nomorDana}\` hai *${data.data.customer_name}*`)
      } catch (error) {
          console.error('Misaal Plugin Error:', error)
          await m.reply(`❌ *Nakaam*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
