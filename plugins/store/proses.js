// cr: Abdul MD
// store/proses — satu file: metadata + kode feature (gabungan se engine7/plugins/store/proses.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "proses",
  "command": [
    "proses",
    "prs",
    "process"
  ],
  "category": "store",
  "desc": "Mulai proses transaksi dengan buyer",
  "usage": ".prs",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/proses", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/proses.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { HAIMIYA_CORE_CONFIG } = require("../../lib/ext/config.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'proses',
      alias: ['prs', 'process'],
      category: 'store',
      description: 'Shuru karein proses transaksi ke sath buyer',
      usage: '.prs',
      example: '.prs',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const defaultTemplate = `「 *TRANSAKSI DIPROSES* 」
  
  ⌚️ Ghanta     : {ghanta}
  ✨ STATUS  : Diproses
  
  *👤 Buyer:*
  @{buyer_number} ({buyer})
  
  Meherbani kar ke intezar karein ya, pesanan process ho raha hai🙏`
  
  function generateProsesMessage(db, session) {
      const prosesSettings = db.setting('prosesTemplate') || {}
      const template = prosesSettings.template || defaultTemplate
      
      const now = new Date()
      const jam = `${now.getHours().toString().padStart(2, '0')}.${now.getMinutes().toString().padStart(2, '0')}.${now.getSeconds().toString().padStart(2, '0')}`
      const tanggal = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`
      
      return template
          .replace(/{buyer}/gi, session.buyerName)
          .replace(/{buyer_number}/gi, session.buyerNumber)
          .replace(/{jam}/gi, jam)
          .replace(/{time}/gi, jam)
          .replace(/{date}/gi, tanggal)
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      
      if (!m.quoted) {
          return m.reply(
              `📦 *ᴘʀᴏsᴇs ᴛʀᴀɴsᴀᴋsɪ*\n\n` +
              `> Paigham ko reply karein buyer lalu ketik \`${m.prefix}prs\`\n\n` +
              `*ғʟᴏᴡ:*\n` +
              `1. Paigham ko reply karein buyer → \`${m.prefix}prs\`\n` +
              `2. Proses transaksi...\n` +
              `3. Khatam → \`${m.prefix}done\` ya \`${m.prefix}done pesanan|note\``
          )
      }
      
      const buyerJid = m.quoted.sender || m.quotedSender
      const buyerName = m.quoted.pushName || 'Buyer'
      const buyerNumber = buyerJid?.split('@')[0] || ''
      
      if (!buyerJid) {
          return m.reply(`❌ Nahi sakta hai mendapatkan number buyer!`)
      }
      
      let sessions = db.setting('transactionSessions') || {}
      
      if (sessions[buyerJid]) {
          return m.reply(
              `⚠️ Buyer ye ho chuka maujood hai transaksi on!\n\n` +
              `> Naam: ${sessions[buyerJid].buyerName}\n` +
              `> Number: ${sessions[buyerJid].buyerNumber}\n\n` +
              `> Delete karein: \`${m.prefix}cancelproses @${buyerNumber}\``
          )
      }
      
      const session = {
          buyerJid,
          buyerName,
          buyerNumber,
          sellerJid: m.sender,
          chatJid: m.chat,
          startedAt: Date.now(),
          status: 'processing'
      }
      
      sessions[buyerJid] = session
      db.setting('transactionSessions', sessions)
      await db.save()
      
      const saluranId = HAIMIYA_CORE_CONFIG.saluran?.id || config.saluran?.id
      const saluranName = HAIMIYA_CORE_CONFIG.saluran?.name || HAIMIYA_CORE_CONFIG.bot?.name || 'haimiya-AI'
      
      const prosesMessage = generateProsesMessage(db, session)
      
      await sock.sendMessage(m.chat, {
          text: prosesMessage,
          mentions: [buyerJid],
          contextInfo: {
              mentionedJid: [buyerJid],
              forwardingScore: 9999,
              isForwarded: true,
              forwardedNewsletterMessageInfo: {
                  newsletterJid: saluranId,
                  newsletterName: saluranName,
                  serverMessageId: 127
              }
          }
      }, { quoted: m })
      
      m.react('✅')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
