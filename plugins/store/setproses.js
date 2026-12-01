// cr: Abdul MD
// store/setproses — satu file: metadata + kode feature (gabungan se engine7/plugins/store/setproses.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setproses",
  "command": [
    "setproses",
    "prosesconfig",
    "configproses"
  ],
  "category": "store",
  "desc": "Set template untuk .proses",
  "usage": ".setproses template <full text>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/setproses", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setproses.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'setproses',
      alias: ['prosesconfig', 'configproses'],
      category: 'store',
      description: 'Set template ke liye .proses',
      usage: '.setproses template <full text>',
      example: '.setproses template 「 *TRANSAKSI DIPROSES* 」\\n\\n👤 Buyer: @{buyer_number}',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const defaultTemplate = `「 *TRANSAKSI DIPROSES* 」
  
  ⌚️ Ghanta     : {ghanta}
  ✨ STATUS  : Diproses
  
  *👤 Buyer:*
  @{buyer_number} ({buyer})
  
  Meherbani kar ke intezar karein ya, pesanan process ho raha hai🙏`
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const text = m.text?.trim() || ''
      const args = text.split(' ')
      const option = args[0]?.toLowerCase()
      
      const current = db.setting('prosesTemplate') || {}
      
      if (!option) {
          let info = `⚙️ *sᴇᴛ ᴘʀᴏsᴇs ᴛᴇᴍᴘʟᴀᴛᴇ*\n\n`
          info += `╭┈┈⬡「 📋 *ᴄᴜʀʀᴇɴᴛ sᴇᴛᴛɪɴɢs* 」\n`
          info += `┃ ▧ Template: ${current.template ? '✅ Custom' : '❌ Default'}\n`
          info += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          info += `*ᴜsᴀɢᴇ:*\n\n`
          info += `1️⃣ *Set Template:*\n`
          info += `\`${m.prefix}setproses template <text>\`\n\n`
          info += `2️⃣ *Misaal:*\n`
          info += `\`\`\`\n${m.prefix}setproses template 「 *TRANSAKSI DIPROSES* 」\n\n⌚️ Ghanta : {ghanta}\n✨ STATUS : Diproses\n\n👤 Buyer: @{buyer_number}\n\nMeherbani kar ke intezar karein ya🙏\n\`\`\`\n\n`
          info += `*ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀs:*\n`
          info += `> {buyer} = Naam buyer\n`
          info += `> {buyer_number} = Number buyer\n`
          info += `> {ghanta} / {time} = Ghanta (HH.MM.SS)\n`
          info += `> {date} = Tareekh (DD-MM-YYYY)\n\n`
          info += `3️⃣ *Reset ke Default:*\n`
          info += `\`${m.prefix}setproses reset\`\n\n`
          info += `4️⃣ *Preview Template:*\n`
          info += `\`${m.prefix}setproses preview\``
          
          return m.reply(info)
      }
      
      if (option === 'reset') {
          db.setting('prosesTemplate', {})
          await db.save()
          return m.reply(`✅ Template .proses direset ke default!`)
      }
      
      if (option === 'preview') {
          const template = current.template || defaultTemplate
          
          const now = new Date()
          const jam = `${now.getHours().toString().padStart(2, '0')}.${now.getMinutes().toString().padStart(2, '0')}.${now.getSeconds().toString().padStart(2, '0')}`
          const tanggal = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`
          
          const previewText = template
              .replace(/{buyer}/gi, 'Abdul MD')
              .replace(/{buyer_number}/gi, '628123456789')
              .replace(/{jam}/gi, jam)
              .replace(/{time}/gi, jam)
              .replace(/{date}/gi, tanggal)
          
          return m.reply(`📋 *ᴘʀᴇᴠɪᴇᴡ ᴛᴇᴍᴘʟᴀᴛᴇ:*\n\n${previewText}`)
      }
      
      if (option === 'template') {
          const templateText = m.fullArgs.slice(9).trim()
          
          if (!templateText) {
              return m.reply(`❌ Template nahi boleh khali!\n\n> Istemal karein \`${m.prefix}setproses\` ke liye melihat contoh`)
          }
          
          current.template = templateText
          db.setting('prosesTemplate', current)
          await db.save()
          
          return m.reply(`✅ *ᴛᴇᴍᴘʟᴀᴛᴇ ᴅɪsɪᴍᴘᴀɴ!*\n\n> Istemal karein \`${m.prefix}setproses preview\` ke liye melihat nateeja`)
      }
      
      return m.reply(`❌ Option ghalat hai!\n\n> Istemal karein: \`template\`, \`preview\`, ya \`reset\``)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
