// cr: Abdul MD
// store/editlist — satu file: metadata + kode feature (gabungan se engine7/plugins/store/editlist.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "editlist",
  "command": [
    "editlist",
    "editinfo"
  ],
  "category": "store",
  "desc": "✏️ Edit informasi toko (hanya di private chat)",
  "usage": ".editlist <nomor> <field> <nilai>",
  "owner": true,
  "group": false,
  "private": true,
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
module.exports = __hm.plugin("store/editlist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/editlist.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
      name: 'editlist',
      alias: ['editinfo'],
      category: 'store',
      description: '✏️ Edit maloomat toko (sirf di private chat)',
      usage: '.editlist <number> <field> <nilai>',
      example: '.editlist 1 isi Konten baru di sini',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function uploadToCatbox(buffer, filename = 'file.jpg') {
      try {
          const form = new FormData()
          form.append('fileToUpload', buffer, { filename })
          form.append('reqtype', 'fileupload')
          const res = await axios.post('https://catbox.moe/user/api.php', form, {
              headers: form.getHeaders(),
              timeout: 30000
          })
          return res.data?.startsWith('http') ? res.data : null
      } catch {
          return null
      }
  }
  
  async function handler(m, { sock }) {
      if (m.isGroup) {
          return m.reply(
              `🚫 *Akses Ditolak*\n\n` +
              `Ke liye menjaga keamanan data 🛡️, pengeditan maloomat sirf sakta hai dilakukan di *private chat*.\n\n` +
              `Meherbani kar ke chat bot secara langsung 📱`
          )
      }
  
      const db = getDatabase()
      const lists = db.setting('storeLists') || []
  
      if (lists.length === 0) {
          return m.reply(`📭 *Abhi nahi maujood hai maloomat.*\n\nTambahkan maloomat terlebih dahulu: \`${m.prefix}addlist\` ➕`)
      }
  
      const text = m.text?.trim() || ''
      const match = text.match(/^(\d+)\s+(nama|isi|deskripsi|gambar|video)\s*(.*)/i)
  
      if (!match) {
          return m.reply(
              `✏️ *EDIT Maloomat TOKO*\n\n` +
              `📋 Format: \`${m.prefix}editlist <number> <field> <nilai>\`\n\n` +
              `📌 *Field jo sakta hai diedit:*\n` +
              `• *naam* 🏷️ — Unwan maloomat\n` +
              `• *isi* 📝 — Konten maloomat (istemal karein \`;;\` ke liye baris naya)\n` +
              `• *tafseel* 📋 — Tafseel singkat (preview di list)\n` +
              `• *tasveer* 🖼️ — Upload tasveer naya (reply tasveer)\n` +
              `• *video* 🎬 — Upload video naya (reply video)\n\n` +
              `📝 *Misaal:*\n` +
              `\`${m.prefix}editlist 1 isi Syarat naya: blablabla;;Ketentuan: blablabla\`\n` +
              `\`${m.prefix}editlist 1 naam FAQ Pembayaran\`\n` +
              `\`${m.prefix}editlist 1 tasveer\` (reply tasveer 🖼️)\n\n` +
              `_Gunakan \`;;\` ke liye baris naya mein isi_ ✍️`
          )
      }
  
      const idx = parseInt(match[1]) - 1
      const field = match[2].toLowerCase()
      let value = match[3]?.trim() || ''
  
      if (idx < 0 || idx >= lists.length) {
          return m.reply(`❌ *Number ghalat hai.*\n\nRentang: 1-${lists.length} 📋`)
      }
  
      const item = lists[idx]
  
      switch (field) {
          case 'nama': {
              if (!value || value.length < 2) return m.reply(`❌ *Naam terlalu pendek.* Minimal 2 karakter 🏷️`)
              item.name = value
              break
          }
          case 'isi': {
              if (!value || value.length < 3) return m.reply(`❌ *Isi terlalu pendek.* Minimal 3 karakter 📝`)
              item.content = value.replace(/;;/g, '\n')
              item.description = item.content.substring(0, 80).replace(/\n/g, ' ')
              break
          }
          case 'deskripsi': {
              item.description = value.replace(/;;/g, ' ')
              break
          }
          case 'gambar': {
              const hasMedia = m.quoted?.isMedia && (m.quoted?.isImage || m.quoted?.type === 'imageMessage')
              const isDirectImage = m.isImage
              if (!hasMedia && !isDirectImage) return m.reply(`🖼️ *Reply ya bhejein tasveer naya.*\n\nTasveer bhejein lalu reply ke sath command ye.`)
              await m.reply(`⏳ _Mengunggah tasveer..._`)
              try {
                  const buffer = hasMedia ? await m.quoted.download() : await m.download()
                  if (buffer) {
                      const url = await uploadToCatbox(buffer, 'image.jpg')
                      if (url) item.image = url
                      else return m.reply(`❌ *Nakaam mengunggah tasveer.* Baad mein dobara koshish karein 🖼️`)
                  }
              } catch {
                  return m.reply(`❌ *Nakaam mengunggah tasveer.* Baad mein dobara koshish karein 🖼️`)
              }
              break
          }
          case 'video': {
              const hasMedia = m.quoted?.isMedia && (m.quoted?.isVideo || m.quoted?.type === 'videoMessage')
              const isDirectVideo = m.isVideo
              if (!hasMedia && !isDirectVideo) return m.reply(`🎬 *Reply ya bhejein video naya.*\n\nVideo bhejein lalu reply ke sath command ye.`)
              await m.reply(`⏳ _Mengunggah video..._`)
              try {
                  const buffer = hasMedia ? await m.quoted.download() : await m.download()
                  if (buffer) {
                      const url = await uploadToCatbox(buffer, 'video.mp4')
                      if (url) item.video = url
                      else return m.reply(`❌ *Nakaam mengunggah video.* Baad mein dobara koshish karein 🎬`)
                  }
              } catch {
                  return m.reply(`❌ *Nakaam mengunggah video.* Baad mein dobara koshish karein 🎬`)
              }
              break
          }
          default:
              return m.reply(`❌ *Field nahi dikenali.*\n\nGunakan: naam, isi, tafseel, tasveer, video 📋`)
      }
  
      db.setting('storeLists', lists)
      await m.react('✅')
  
      let reply = `✅ *Maloomat DIPERBARUI*\n\n`
      reply += `🏷️ Naam: *${item.name}*\n`
      if (field === 'isi') reply += `📝 Isi:\n${item.content}\n\n`
      if (field === 'gambar') reply += `🖼️ Tasveer: ✅\n`
      if (field === 'video') reply += `🎬 Video: ✅\n`
      reply += `\n👀 _Lihat perubahan: \`${m.prefix}list\`_`
  
      return m.reply(reply)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
