// cr: Abdul MD
// panel/linode — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/linode.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "linode2gb",
  "command": [
    "linode2gb",
    "linode4gb",
    "linode8gb",
    "linode16gb",
    "listlinode",
    "onlinode",
    "offlinode",
    "rebootlinode",
    "rebuildlinode",
    "delinode",
    "saldolinode",
    "sisalinode",
    "cekvpslinode"
  ],
  "category": "linode",
  "desc": "Linode VPS Management",
  "usage": ".linode2gb <label> | .listlinode | .onlinode <id> | dst",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/linode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/linode.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  function randomKarakter(length) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz'
      let result = ''
      for (let i = 0; i < length; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      return result
  }
  
  function randomNomor(length) {
      const nums = '23456789'
      let result = ''
      for (let i = 0; i < length; i++) {
          result += nums.charAt(Math.floor(Math.random() * nums.length))
      }
      return result
  }
  
  const LINODE_TYPES = {
      'linode2gb': { type: 'g6-standard-1', ram: '2GB', label: '2GB' },
      'linode4gb': { type: 'g6-standard-2', ram: '4GB', label: '4GB' },
      'linode8gb': { type: 'g6-standard-4', ram: '8GB', label: '8GB' },
      'linode16gb': { type: 'g6-standard-8', ram: '16GB', label: '16GB' }
  }
  
  const pluginConfig = {
      name: ['linode2gb', 'linode4gb', 'linode8gb', 'linode16gb', 'listlinode', 'onlinode', 'offlinode', 'rebootlinode', 'rebuildlinode', 'delinode', 'saldolinode', 'sisalinode', 'cekvpslinode'],
      alias: [],
      category: 'linode',
      description: 'Linode VPS Management',
      usage: '.linode2gb <label> | .listlinode | .onlinode <id> | dst',
      example: '.linode2gb myserver',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, command, args }) {
      const linodeToken = config.APIkey?.linode
      
      if (!linodeToken) {
          return m.reply(`❌ Linode API Token nahi dikonfigurasi!\n\nTambahkan di config.js:\n\`\`\`\nAPIkey: {\n  linode: 'YOUR_LINODE_TOKEN'\n}\n\`\`\``)
      }
      
      const cmd = command.toLowerCase()
      
      try {
          if (LINODE_TYPES[cmd]) {
              const label = args[0]
              if (!label) {
                  return m.reply(`❌ Daalein label ke liye VPS!\n\nMisaal: ${m.prefix}${cmd} myserver`)
              }
              
              const spec = LINODE_TYPES[cmd]
              const rootPass = randomKarakter(5) + randomNomor(3)
              
              const linodeData = {
                  label: label,
                  region: 'ap-south',
                  type: spec.type,
                  image: 'linode/ubuntu20.04',
                  root_pass: rootPass,
                  stackscript_id: null,
                  authorized_keys: null,
                  backups_enabled: false
              }
              
              m.react('🚀')
              
              const createRes = await fetch('https://api.linode.com/v4/linode/instances', {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  },
                  body: JSON.stringify(linodeData)
              })
              
              const createData = await createRes.json()
              
              if (!createRes.ok) {
                  throw new Error(createData.errors?.[0]?.reason || 'Gagal membuat Linode')
              }
              
              const linodeId = createData.id
              await m.reply(`🕕 Linode ho raha banaya gaya... Intezar karein 60 second.`)
              
              await new Promise(resolve => setTimeout(resolve, 60000))
              
              const infoRes = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}`, {
                  method: 'GET',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              const linodeInfo = await infoRes.json()
              const ipAddress = linodeInfo.ipv4?.[0] || 'Pending'
              
              const msg = `✅ *ʟɪɴᴏᴅᴇ ${spec.label} ʙᴇʀʜᴀsɪʟ ᴅɪʙᴜᴀᴛ*\n\n` +
                  `> 🆔 ID: \`${linodeId}\`\n` +
                  `> 🏷️ Label: \`${label}\`\n` +
                  `> 🌐 IP: \`${ipAddress}\`\n` +
                  `> 🔑 Password: \`${rootPass}\`\n` +
                  `> 💾 RAM: ${spec.ram}\n` +
                  `> 📍 Region: ap-south`
              
              await m.reply(msg)
              m.react('✅')
              return
          }
          
          if (cmd === 'listlinode') {
              m.react('📋')
              
              const res = await fetch('https://api.linode.com/v4/linode/instances', {
                  method: 'GET',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              const data = await res.json()
              
              if (!res.ok) throw new Error('Nakaam mendapatkan list Linode')
              
              if (!data.data || data.data.length === 0) {
                  return m.reply(`📋 *ᴅᴀғᴛᴀʀ ʟɪɴᴏᴅᴇ*\n\n> Nahi maujood hai VPS on.`)
              }
              
              let msg = `📋 *ᴅᴀғᴛᴀʀ ʟɪɴᴏᴅᴇ ᴠᴘs*\n\n`
              data.data.forEach((l, i) => {
                  msg += `*${i + 1}. ${l.label}*\n`
                  msg += `> ID: \`${l.id}\`\n`
                  msg += `> IP: \`${l.ipv4?.[0] || '-'}\`\n`
                  msg += `> Status: ${l.status}\n\n`
              })
              
              await m.reply(msg.trim())
              m.react('✅')
              return
          }
          
          if (cmd === 'onlinode') {
              const linodeId = args[0]
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}onlinode 12345`)
              
              m.react('🔌')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}/boot`, {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              if (res.ok) {
                  await m.reply(`✅ Linode ID \`${linodeId}\` kamyab dihidupkan!`)
                  m.react('✅')
              } else {
                  const data = await res.json()
                  throw new Error(data.errors?.[0]?.reason || 'Gagal menghidupkan')
              }
              return
          }
          
          if (cmd === 'offlinode') {
              const linodeId = args[0]
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}offlinode 12345`)
              
              m.react('🔌')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}/shutdown`, {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              if (res.ok) {
                  await m.reply(`✅ Linode ID \`${linodeId}\` kamyab dimatikan!`)
                  m.react('✅')
              } else {
                  const data = await res.json()
                  throw new Error(data.errors?.[0]?.reason || 'Gagal mematikan')
              }
              return
          }
          
          if (cmd === 'rebootlinode') {
              const linodeId = args[0]
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}rebootlinode 12345`)
              
              m.react('🔄')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}/reboot`, {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              if (res.ok) {
                  await m.reply(`✅ Linode ID \`${linodeId}\` kamyab di-reboot!`)
                  m.react('✅')
              } else {
                  const data = await res.json()
                  throw new Error(data.errors?.[0]?.reason || 'Gagal reboot')
              }
              return
          }
          
          if (cmd === 'rebuildlinode') {
              const linodeId = args[0]
              const image = args[1] || 'linode/ubuntu20.04'
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}rebuildlinode 12345 linode/ubuntu20.04`)
              
              const rootPass = randomKarakter(4) + randomNomor(3)
              
              m.react('🔧')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}/rebuild`, {
                  method: 'POST',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  },
                  body: JSON.stringify({
                      image: image,
                      root_pass: rootPass
                  })
              })
              
              if (res.ok) {
                  await m.reply(`✅ Linode ID \`${linodeId}\` kamyab di-rebuild!\n\n> 🔑 Password naya: \`${rootPass}\`\n> 🖼️ Image: ${image}`)
                  m.react('✅')
              } else {
                  const data = await res.json()
                  throw new Error(data.errors?.[0]?.reason || 'Gagal rebuild')
              }
              return
          }
          
          if (cmd === 'delinode') {
              const linodeId = args[0]
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}delinode 12345`)
              
              m.react('🗑️')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}`, {
                  method: 'DELETE',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              if (res.ok) {
                  await m.reply(`✅ Linode ID \`${linodeId}\` kamyab delete kiya gaya!`)
                  m.react('✅')
              } else {
                  const data = await res.json()
                  throw new Error(data.errors?.[0]?.reason || 'Gagal menghapus')
              }
              return
          }
          
          if (cmd === 'saldolinode') {
              m.react('💰')
              
              const res = await fetch('https://api.linode.com/v4/account', {
                  method: 'GET',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              const data = await res.json()
              
              if (!res.ok) throw new Error('Nakaam mendapatkan balance')
              
              const balance = (data.koin || 0) / 100
              const credit = (data.credit_remaining || 0) / 100
              
              const msg = `💰 *sᴀʟᴅᴏ ᴀᴋᴜɴ ʟɪɴᴏᴅᴇ*\n\n` +
                  `> 💵 Balance: $${balance.toFixed(2)}\n` +
                  `> 🎁 Credit: $${credit.toFixed(2)}`
              
              await m.reply(msg)
              m.react('✅')
              return
          }
          
          if (cmd === 'sisalinode') {
              m.react('📊')
              
              const res = await fetch('https://api.linode.com/v4/linode/instances', {
                  method: 'GET',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              const data = await res.json()
              
              if (!res.ok) throw new Error('Nakaam mendapatkan data')
              
              const total = data.data?.length || 0
              await m.reply(`📊 *ᴛᴏᴛᴀʟ ʟɪɴᴏᴅᴇ ᴀᴋᴛɪғ*\n\n> ${total} VPS`)
              m.react('✅')
              return
          }
          
          if (cmd === 'cekvpslinode') {
              const linodeId = args[0]
              if (!linodeId) return m.reply(`❌ Daalein ID Linode!\n\nMisaal: ${m.prefix}cekvpslinode 12345`)
              
              m.react('🔍')
              
              const res = await fetch(`https://api.linode.com/v4/linode/instances/${linodeId}`, {
                  method: 'GET',
                  headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${linodeToken}`
                  }
              })
              
              const l = await res.json()
              
              if (!res.ok) throw new Error('Nakaam mendapatkan detail')
              
              const msg = `🔍 *ᴅᴇᴛᴀɪʟ ʟɪɴᴏᴅᴇ*\n\n` +
                  `> 🆔 ID: \`${l.id}\`\n` +
                  `> 🏷️ Label: \`${l.label}\`\n` +
                  `> 📊 Status: ${l.status}\n` +
                  `> 📍 Region: ${l.region}\n` +
                  `> 💾 Type: ${l.type}\n` +
                  `> 🌐 IP: \`${l.ipv4?.join(', ') || '-'}\``
              
              await m.reply(msg)
              m.react('✅')
              return
          }
          
          await m.reply(
              `☁️ *ʟɪɴᴏᴅᴇ ᴄᴏᴍᴍᴀɴᴅs*\n\n` +
              `> .linode2gb <label> - Banayein VPS 2GB\n` +
              `> .linode4gb <label> - Banayein VPS 4GB\n` +
              `> .linode8gb <label> - Banayein VPS 8GB\n` +
              `> .linode16gb <label> - Banayein VPS 16GB\n` +
              `> .listlinode - List VPS\n` +
              `> .onlinode <id> - On karein VPS\n` +
              `> .offlinode <id> - Band karein VPS\n` +
              `> .rebootlinode <id> - Restart VPS\n` +
              `> .rebuildlinode <id> <image> - Rebuild\n` +
              `> .delinode <id> - Delete karein VPS\n` +
              `> .saldolinode - Check karein balance\n` +
              `> .sisalinode - Total VPS\n` +
              `> .cekvpslinode <id> - Detail VPS`
          )
          
      } catch (err) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
