// cr: Abdul MD
// Brand New NSFW Command: .nekonsfw
'use strict'
const axios = require('axios')

module.exports = {
  name: 'nekonsfw',
  command: ["nekonsfw"],
  category: 'nsfw',
  emoji: '🔞',
  desc: "Random HD NSFW Anime Neko tasveer",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    try {
      const r = await axios.get('https://api.waifu.pics/nsfw/neko', { timeout: 15000 })
      const url = r.data?.url
      if (!url) throw new Error('Image URL nahi mila')
      const img = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
      await sock.sendMessage(from, {
        image: Buffer.from(img.data),
        caption: '🔞 *Abdul MD NSFW* — NEKO'
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ NSFW image load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
