// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'nsfwstory',
  command: ['nsfwstory', 'romanticstory'],
  category: 'nsfw',
  emoji: '💋',
  desc: 'AI se 18+ bold romantic kahani Roman Urdu mein likhwayein',
  usage: '[topic]',
  run: async ({ from, isGroup, isOwner, text, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const topic = (text || 'Barish ki raat aur do aashiqon ki mulaqat').trim()
    try {
      const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
        model: 'openai',
        messages: [
          { role: 'system', content: 'Write a short, passionate, bold 18+ adult romantic story in Roman Urdu (around 120 words). Keep it engaging and dramatic.' },
          { role: 'user', content: topic }
        ]
      }, { timeout: 25000 })
      const ans = r.data?.choices?.[0]?.message?.content?.trim()
      if (!ans) throw new Error('Story nahi bani')
      return reply(`╭───「 💋 *ABDUL MD 18+ STORY* 」───╮\n\n${ans}\n\n╰──────────────────────────────────╯`)
    } catch (e) {
      return reply('❌ Story generate karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
