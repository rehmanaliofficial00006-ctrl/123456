// cr: Abdul MD
// store/cancelorder — satu file: metadata + kode feature (gabungan se engine7/plugins/store/cancelorder.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cancelorder",
  "command": [
    "cancelorder",
    "batalorder",
    "batalkanorder"
  ],
  "category": "store",
  "desc": "Batalkan order",
  "usage": ".cancelorder <order_id>",
  "owner": false,
  "group": true,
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
module.exports = __hm.plugin("store/cancelorder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cancelorder.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const orderPoller = __hmDef(require("../../lib/ext/src/lib/orderPoller.js"));
  const pakasir = __hmDef(require("../../lib/ext/src/lib/pakasir.js"));
  
  const pluginConfig = {
      name: 'cancelorder',
      alias: ['batalorder', 'batalkanorder'],
      category: 'store',
      description: 'Batalkan order',
      usage: '.cancelorder <order_id>',
      example: '.cancelorder ORD20260111ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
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
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}cancelorder <order_id>\`\n\n` +
              `> Dekhein order: \`${m.prefix}myorder\``
          )
      }
      
      const order = orderPoller.getOrder(orderId)
      
      if (!order) {
          return m.reply(`❌ Order nahi mila: \`${orderId}\``)
      }
      
      if (order.groupId !== m.chat) {
          return m.reply(`❌ Order ye nahi hai se group ye!`)
      }
      
      const isAdmin = m.isAdmin || m.isOwner
      const isOrderOwner = order.buyerJid === m.sender
      
      if (!isAdmin && !isOrderOwner) {
          return m.reply(`❌ Aap sirf sakta hai membatalkan order milikmu sendiri!`)
      }
      
      if (order.status === 'completed') {
          return m.reply(`❌ Order jo ho chuka khatam nahi sakta hai dibatalkan!`)
      }
      
      if (order.status === 'cancelled') {
          return m.reply(`❌ Order ho chuka dibatalkan sebelumnya!`)
      }
      
      if (order.status === 'paid' && !isAdmin) {
          return m.reply(`❌ Order jo ho chuka dibayar sirf sakta hai dibatalkan oleh admin!`)
      }
      
      try {
          if (pakasir.isEnabled() && order.status === 'pending') {
              try {
                  await pakasir.cancelTransaction(orderId, order.total)
              } catch (e) {}
          }
          
          orderPoller.updateOrder(orderId, {
              status: 'cancelled',
              cancelledAt: new Date().toISOString(),
              cancelledBy: m.sender
          })
          
          const products = groupData.storeConfig?.products || []
          for (const item of (order.items || [])) {
              const product = products.find(p => p.id === item.id)
              if (product && product.stock !== -1) {
                  product.stock += item.qty
              }
          }
          db.setGroup(m.chat, groupData)
          db.save()
          
          m.react('✅')
          
          const items = order.items?.map(it => `${it.name} x${it.qty}`).join(', ') || '-'
          
          return m.reply(
              `❌ *ᴏʀᴅᴇʀ ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n` +
              `> Order ID: \`${orderId}\`\n` +
              `> Item: ${items}\n` +
              `> Total: Rp ${order.total.toLocaleString('id-ID')}\n\n` +
              `> Stok produk telah dikembalikan.`
          )
          
      } catch (err) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
