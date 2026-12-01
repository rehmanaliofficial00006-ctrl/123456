// cr: Abdul MD
// store/myorder — satu file: metadata + kode feature (gabungan se engine7/plugins/store/myorder.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "myorder",
  "command": [
    "myorder",
    "orderku",
    "cekorder",
    "pesananku"
  ],
  "category": "store",
  "desc": "Lihat order kamu",
  "usage": ".myorder",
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
module.exports = __hm.plugin("store/myorder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/myorder.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const orderPoller = __hmDef(require("../../lib/ext/src/lib/orderPoller.js"));
  const path = __hmDef(require("path"));
  const fs = __hmDef(require("fs"));
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e7.js");
  
  const pluginConfig = {
      name: 'myorder',
      alias: ['orderku', 'cekorder', 'pesananku'],
      category: 'store',
      description: 'Dekhein order aap',
      usage: '.myorder',
      example: '.myorder',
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
      const storeImage = getAssetBuffer('haimiya-store')
      
      if (groupData.botMode !== 'store') {
          return m.reply(`❌ Feature ye sirf tersedia di mode *STORE*!`)
      }
      
      const myOrders = orderPoller.getOrdersByBuyer(m.sender)
          .filter(o => o.groupId === m.chat)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      
      if (myOrders.length === 0) {
          const emptyTxt = `📋 *ᴏʀᴅᴇʀ ᴋᴀᴍᴜ*\n\n` +
              `> Abhi nahi maujood hai order!\n\n` +
              `> Dekhein produk ke liye shuru karein belanja`
          
          const buttons = [{
              name: 'quick_reply',
              buttonParamsJson: JSON.stringify({
                  display_text: '🛒 ʟɪʜᴀᴛ ᴘʀᴏᴅᴜᴋ',
                  id: `${m.prefix}products`
              })
          }]
          
          if (fs.existsSync(storeImage)) {
              return sock.sendMessage(m.chat, {
                  image: fs.readFileSync(storeImage),
                  caption: emptyTxt,
                  buttons
              }, { quoted: m })
          }
          return sock.sendMessage(m.chat, { text: emptyTxt, buttons }, { quoted: m })
      }
      
      const statusIcon = {
          pending: '⏳',
          paid: '✅',
          completed: '🎉',
          waiting_confirm: '📝',
          expired: '⏰',
          cancelled: '❌'
      }
      
      const statusLabel = {
          pending: 'Menunggu Pembayaran',
          paid: 'Sudah Dibayar',
          completed: 'Selesai',
          waiting_confirm: 'Menunggu Konfirmasi',
          expired: 'Kadaluarsa',
          cancelled: 'Dibatalkan'
      }
      
      let txt = `📋 *ᴏʀᴅᴇʀ ᴋᴀᴍᴜ*\n\n`
      txt += `> Total: *${myOrders.length}* order\n`
      txt += `━━━━━━━━━━━━━━━\n\n`
      
      myOrders.slice(0, 10).forEach((order, i) => {
          const icon = statusIcon[order.status] || '❓'
          const label = statusLabel[order.status] || order.status
          const items = order.items?.map(it => `${it.name} x${it.qty}`).join(', ') || '-'
          
          txt += `${icon} *${order.orderId}*\n`
          txt += `   📦 ${items}\n`
          txt += `   💰 Rp ${order.total.toLocaleString('id-ID')}\n`
          txt += `   📊 ${label}\n\n`
      })
      
      if (myOrders.length > 10) {
          txt += `> ... aur ${myOrders.length - 10} order lainnya`
      }
      
      const pendingOrder = myOrders.find(o => o.status === 'pending')
      const interactiveButtons = [
          {
              name: 'quick_reply',
              buttonParamsJson: JSON.stringify({
                  display_text: '🛒 ᴏʀᴅᴇʀ ʙᴀʀᴜ',
                  id: `${m.prefix}products`
              })
          }
      ]
      
      if (pendingOrder) {
          interactiveButtons.unshift({
              name: 'cta_copy',
              buttonParamsJson: JSON.stringify({
                  display_text: '📋 ᴄᴏᴘʏ ᴏʀᴅᴇʀ ɪᴅ',
                  copy_code: pendingOrder.orderId
              })
          })
      }
      
      let thumbnail = storeImage || null
      
      return sock.sendMessage(m.chat, {
          text: txt.trim(),
          contextInfo: thumbnail ? {
              externalAdReply: {
                  title: '📋 Order Main',
                  body: 'Riwayat pesanan aap',
                  thumbnail,
                  mediaType: 1,
                  renderLargerThumbnail: true
              }
          } : undefined,
          interactiveButtons
      }, { quoted: m })
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
