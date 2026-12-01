// cr: Abdul MD
'use strict'
const axios = require('axios')

const TYPES = ['ass', 'boobs', 'thigh', 'pussy', 'anal', 'hentai', 'hneko', 'hboobs', 'hkitsune', 'hass', 'hthigh']

module.exports = {
  name: 'nsfwpack',
  command: ['nsfwpack', 'nsfwimg'],
  category: 'nsfw',
  emoji: '🔞',
  desc: 'Category ke hisab se NSFW image mangwayein (ass, boobs, thigh, pussy, anal, hentai, hneko, hboobs)',
  usage: '<type>',
  run: async ({ sock, from, msg, isGroup, isOwner, args, prefix, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const t = (args[0] || '').toLowerCase()
    if (!t || !TYPES.includes(t)) {
      return reply(`Sahi type chunein.\nAvailable: *${TYPES.join(', ')}*\nMisaal: *${prefix || '.'}nsfwpack boobs*`)
    }
    try {
      const r = await axios.get(`https://nekobot.xyz/api/image?type=${t}`, { timeout: 15000 })
      const url = r.data?.message
      if (!url) throw new Error('Image nahi mili')
      const img = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
      await sock.sendMessage(from, {
        image: Buffer.from(img.data),
        caption: `🔞 *Abdul MD NSFW* — ${t.toUpperCase()}`
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ Image load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
