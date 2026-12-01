// cr: Abdul MD
// store/confirmorder — satu file: metadata + kode feature (gabungan se engine7/plugins/store/confirmorder.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "confirmorder",
  "command": [
    "confirmorder",
    "konfirmorder",
    "selesaiorder",
    "doneorder"
  ],
  "category": "store",
  "desc": "Konfirmasi order (Admin)",
  "usage": ".confirmorder <order_id>",
  "owner": false,
  "group": true,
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
module.exports = __hm.plugin("store/confirmorder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/confirmorder.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const orderPoller = __hmDef(require("../../lib/ext/src/lib/orderPoller.js"));
  
  const pluginConfig = {
      name: 'confirmorder',
      alias: ['konfirmorder', 'selesaiorder', 'doneorder'],
      category: 'store',
      description: 'Konfirmasi order (Admin)',
      usage: '.confirmorder <order_id>',
      example: '.confirmorder ORD20260111ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      
      if (groupData.botMode !== 'store') {
          return m.reply(`❌ Feature ye sirf tersedia di mode *STORE*!`)
      }
      
      const orderId = m.text?.trim().toUpperCase()
      
      if (!orderId) {
          const pendingOrders = orderPoller.getOrdersByGroup(m.chat)
              .filter(o => o.status === 'waiting_confirm' || o.status === 'pending' || o.status === 'paid')
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          
          if (pendingOrders.length === 0) {
              return m.reply(`✅ Nahi maujood hai order jo zaroorat hai dikonfirmasi!`)
          }
          
          let txt = `📋 *ᴏʀᴅᴇʀ ᴘᴇɴᴅɪɴɢ*\n\n`
          
          pendingOrders.slice(0, 10).forEach(order => {
              const items = order.items?.map(it => `${it.name} x${it.qty}`).join(', ') || '-'
              txt += `> \`${order.orderId}\`\n`
              txt += `   👤 @${order.buyerJid?.split('@')[0]}\n`
              txt += `   📦 ${items}\n`
              txt += `   💰 Rp ${order.total.toLocaleString('id-ID')}\n`
              txt += `   📊 ${order.status}\n\n`
          })
          
          txt += `━━━━━━━━━━━━━━━\n`
          txt += `> \`${m.prefix}confirmorder <order_id>\``
          
          return m.reply(txt, { mentions: pendingOrders.map(o => o.buyerJid).filter(Boolean) })
      }
      
      const order = orderPoller.getOrder(orderId)
      
      if (!order) {
          return m.reply(`❌ Order nahi mila: \`${orderId}\``)
      }
      
      if (order.groupId !== m.chat) {
          return m.reply(`❌ Order ye nahi hai se group ye!`)
      }
      
      if (order.status === 'completed') {
          return m.reply(`✅ Order ho chuka khatam sebelumnya!`)
      }
      
      if (order.status === 'cancelled' || order.status === 'expired') {
          return m.reply(`❌ Order ho chuka ${order.status}!`)
      }
      
      orderPoller.updateOrder(orderId, {
          status: 'completed',
          completedAt: new Date().toISOString(),
          confirmedBy: m.sender
      })
      
      m.react('✅')
      
      const items = order.items?.map(it => `${it.name} x${it.qty}`).join(', ') || '-'
      
      await sock.sendMessage(m.chat, {
          text: `🎉 *ᴏʀᴅᴇʀ sᴇʟᴇsᴀɪ*\n\n` +
                `> Order ID: \`${orderId}\`\n` +
                `> Pembeli: @${order.buyerJid?.split('@')[0]}\n` +
                `> Item: ${items}\n` +
                `> Total: Rp ${order.total.toLocaleString('id-ID')}\n\n` +
                `Shukriya ho chuka berbelanja! 🙏`,
          mentions: [order.buyerJid]
      }, { quoted: m })
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
