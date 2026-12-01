// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'nsfw4k',
  command: ['nsfw4k', 'real18'],
  category: 'nsfw',
  emoji: '🔞',
  desc: '4K Real 18+ NSFW photo mangwayein',
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    try {
      const r = await axios.get('https://nekobot.xyz/api/image?type=4k', { timeout: 15000 })
      const url = r.data?.message
      if (!url) throw new Error('URL nahi mila')
      const img = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
      await sock.sendMessage(from, {
        image: Buffer.from(img.data),
        caption: '🔞 *Abdul MD NSFW 4K*'
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ 4K image load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
