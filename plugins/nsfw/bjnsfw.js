// cr: Abdul MD
// Brand New NSFW Command: .bjnsfw
'use strict'
const axios = require('axios')

module.exports = {
  name: 'bjnsfw',
  command: ["bjnsfw"],
  category: 'nsfw',
  emoji: '🔞',
  desc: "Random NSFW Anime Blowjob art",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    try {
      const r = await axios.get('https://api.waifu.pics/nsfw/blowjob', { timeout: 15000 })
      const url = r.data?.url
      if (!url) throw new Error('Image URL nahi mila')
      const img = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
      await sock.sendMessage(from, {
        image: Buffer.from(img.data),
        caption: '🔞 *Abdul MD NSFW* — BLOWJOB'
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ NSFW image load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
