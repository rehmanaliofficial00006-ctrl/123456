// cr: Abdul MD
// store/setdone — satu file: metadata + kode feature (gabungan se engine7/plugins/store/setdone.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setdone",
  "command": [
    "setdone",
    "doneconfig",
    "configdone"
  ],
  "category": "store",
  "desc": "Set template untuk .done",
  "usage": ".setdone template <full text>",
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
module.exports = __hm.plugin("store/setdone", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setdone.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'setdone',
      alias: ['doneconfig', 'configdone'],
      category: 'store',
      description: 'Set template ke liye .done',
      usage: '.setdone template <full text>',
      example: '.setdone template 「 *TRANSAKSI BERHASIL* 」\\n\\n⌚️ JAM : {jam}',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const defaultTemplate = `「 *TRANSAKSI Kamyab* 」
  
  ⌚️ Ghanta     : {ghanta}
  ✨ STATUS  : Kamyab
  *📝 Pesanan:*
  {pesanan}
  
  *📝 Note :*
  {note}
  
  Terimakasih @{buyer_number}, Next Order ya🙏`
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const text = m.text?.trim() || ''
      const args = text.split(' ')
      const option = args[0]?.toLowerCase()
      
      const current = db.setting('doneTemplate') || {}
      
      if (!option) {
          let info = `⚙️ *sᴇᴛ ᴅᴏɴᴇ ᴛᴇᴍᴘʟᴀᴛᴇ*\n\n`
          info += `╭┈┈⬡「 📋 *ᴄᴜʀʀᴇɴᴛ sᴇᴛᴛɪɴɢs* 」\n`
          info += `┃ ▧ Template: ${current.template ? '✅ Custom' : '❌ Default'}\n`
          info += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          info += `*ᴜsᴀɢᴇ:*\n\n`
          info += `1️⃣ *Set Template:*\n`
          info += `\`${m.prefix}setdone template <text>\`\n\n`
          info += `2️⃣ *Misaal:*\n`
          info += `\`\`\`\n${m.prefix}setdone template 「 *TRANSAKSI Kamyab* 」\n\n⌚️ Ghanta : {ghanta}\n✨ STATUS : Kamyab\n📝 Pesanan: {pesanan}\n📝 Note: {note}\n\nTerimakasih @{buyer_number}!\n\`\`\`\n\n`
          info += `*ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀs:*\n`
          info += `> {buyer} = Naam buyer\n`
          info += `> {buyer_number} = Number buyer\n`
          info += `> {ghanta} / {time} = Ghanta (HH.MM.SS)\n`
          info += `> {date} = Tareekh (DD-MM-YYYY)\n`
          info += `> {pesanan} / {title} / {produk} = Pesanan\n`
          info += `> {note} = Note\n\n`
          info += `3️⃣ *Reset ke Default:*\n`
          info += `\`${m.prefix}setdone reset\`\n\n`
          info += `4️⃣ *Preview Template:*\n`
          info += `\`${m.prefix}setdone preview\``
          
          return m.reply(info)
      }
      
      if (option === 'reset') {
          db.setting('doneTemplate', {})
          await db.save()
          return m.reply(`✅ Template .done direset ke default!`)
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
              .replace(/{pesanan}/gi, 'Canva Pro 1 Bulan')
              .replace(/{title}/gi, 'Canva Pro 1 Bulan')
              .replace(/{produk}/gi, 'Canva Pro 1 Bulan')
              .replace(/{note}/gi, 'Akun dikirim via chat')
          
          return m.reply(`📋 *ᴘʀᴇᴠɪᴇᴡ ᴛᴇᴍᴘʟᴀᴛᴇ:*\n\n${previewText}`)
      }
      
      if (option === 'template') {
          const templateText = m.fullArgs.slice(9).trim()
          
          if (!templateText) {
              return m.reply(`❌ Template nahi boleh khali!\n\n> Istemal karein \`${m.prefix}setdone\` ke liye melihat contoh`)
          }
          
          current.template = templateText
          db.setting('doneTemplate', current)
          await db.save()
          
          return m.reply(`✅ *ᴛᴇᴍᴘʟᴀᴛᴇ ᴅɪsɪᴍᴘᴀɴ!*\n\n> Istemal karein \`${m.prefix}setdone preview\` ke liye melihat nateeja`)
      }
      
      return m.reply(`❌ Option ghalat hai!\n\n> Istemal karein: \`template\`, \`preview\`, ya \`reset\``)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
