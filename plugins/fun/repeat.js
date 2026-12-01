// cr: Abdul MD — .repeat command
// Istemal: .repeat <count> <paigham>
// Max count: 1000, interval: 1500ms (anti-flood safe)

const MAX_COUNT = 1000
const DELAY_MS = 1500
const MAX_RETRIES = 3

const sleep = ms => new Promise(r => setTimeout(r, ms))
const running = new Set() // chats with an chalu hai repeat job

module.exports = {
  name: 'repeat',
  command: ['repeat'],
  category: 'fun',
  desc: 'Repeat a paigham up to 1000 times. Istemal: .repeat <count> <paigham>',
  usage: '.repeat 5 Hello World',
  run: async ({ reply, args, sock, from, msg }) => {
    // Strict number check (parseInt alone accepts "5abc")
    if (!/^\d+$/.test(args[0] || '')) {
      return reply('⚠️ Usage: *.repeat <count> <message>*\nExample: `.repeat 5 Hello World`')
    }

    const count = Math.min(parseInt(args[0], 10), MAX_COUNT)
    if (count < 1) {
      return reply('⚠️ Count zaroori hai be at least 1.')
    }

    const text = args.slice(1).join(' ').trim()
    if (!text) return reply('⚠️ You zaroori hai provide a paigham to repeat.')

    // Prevent overlapping jobs in the same chat
    if (running.has(from)) {
      return reply('⏳ A repeat is pehle se running in this chat. Wait for it to finish.')
    }
    running.add(from)

    let sentCount = 0
    try {
      for (let i = 0; i < count; i++) {
        let sent = false

        for (let attempt = 1; attempt <= MAX_RETRIES && !sent; attempt++) {
          try {
            await sock.sendMessage(from, { text })
            sent = true
          } catch (err) {
            if (attempt < MAX_RETRIES) await sleep(2000 * attempt)
          }
        }

        // Stop instead of silently skipping if bheja ja raha hai keeps failing
        if (!sent) {
          await reply(`⚠️ Stopped after ${sentCount}/${count} paighamat (send nakaam ${MAX_RETRIES} times).`)
          return
        }

        sentCount++
        if (i < count - 1) await sleep(DELAY_MS)
      }

      await reply(`✅ Done. Sent ${sentCount} message${sentCount === 1 ? '' : 's'}.`)
    } finally {
      running.delete(from) // always release the lock
    }
  }
}
