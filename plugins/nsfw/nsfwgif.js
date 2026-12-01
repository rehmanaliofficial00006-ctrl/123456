// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'nsfwgif',
  command: ['nsfwgif', 'gif18'],
  category: 'nsfw',
  emoji: '🔞',
  desc: '18+ Animated NSFW GIF mangwayein',
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    try {
      const r = await axios.get('https://nekobot.xyz/api/image?type=pgif', { timeout: 15000 })
      const url = r.data?.message
      if (!url) throw new Error('GIF URL nahi mila')
      const media = await axios.get(url, { responseType: 'arraybuffer', timeout: 25000 })
      await sock.sendMessage(from, {
        video: Buffer.from(media.data),
        gifPlayback: true,
        caption: '🔞 *Abdul MD NSFW GIF*'
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ NSFW GIF load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
