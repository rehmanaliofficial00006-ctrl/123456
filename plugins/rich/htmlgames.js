// cr: Abdul MD
// Tamam HTML Games & Useful Interactive HTML Apps ki mukammal list (Abdul MD)
'use strict'

module.exports = {
  name: 'htmlgames',
  command: ['htmlgames', 'richgames', 'htmlgame', 'htmlapps', 'htmltools'],
  category: 'rich',
  emoji: '✨',
  desc: 'Abdul MD ke tamam interactive HTML games aur useful HTML apps ki list dekhein',
  usage: '',
  run: async ({ prefix, reply }) => {
    const p = prefix || '.'
    const txt = [
      '╭───「 ✨ *ABDUL MD — HTML GAMES & TOOLS* 」───╮',
      '│ *🛠️ USEFUL HTML TOOLS (16 APPS):*',
      `│ 📊 *${p}dashboard* — Live Bot Dashboard`,
      `│ 📏 *${p}unithtml* — Smart Unit Converter (Marla/Tola/Data)`,
      `│ ⚖️ *${p}bmihtml* — BMI & Sehat Calculator`,
      `│ 🕌 *${p}zakathtml* — Zakat Calculator (2.5%)`,
      `│ 💳 *${p}emihtml* — Qist / EMI Calculator`,
      `│ 🍅 *${p}pomohtml* — Pomodoro Focus Timer`,
      `│ 🔐 *${p}passhtml* — Password Generator Studio`,
      `│ 📝 *${p}noteshtml* — Quick Checklist & Notes`,
      `│ 🎂 *${p}agehtml* — Umar & Salgirah Calculator`,
      `│ 🎨 *${p}colorhtml* — Color Picker & Hex Studio`,
      `│ 🧾 *${p}billhtml* — Bill Splitter & Tip`,
      `│ 🔬 *${p}scihtml* — Scientific Calculator`,
      `│ 🧮 *${p}calchtml* — Neon Calculator`,
      `│ 📿 *${p}tasbeehhtml* — Digital Tasbeeh`,
      `│ ⏱️ *${p}stopwatch* — Neon Stopwatch`,
      `│ 🎲 *${p}dicehtml* — Multi-Dice & Sikka Roller`,
      '│',
      '│ *🎮 INTERACTIVE HTML GAMES (11 GAMES):*',
      `│ 🐍 *${p}snakehtml* • 🔢 *${p}g2048* • 🚀 *${p}spacehtml*`,
      `│ 🧱 *${p}brickhtml* • 🃏 *${p}memoryhtml* • ❌ *${p}ttthtml*`,
      `│ 🐦 *${p}flappyhtml* • 🔨 *${p}whackhtml* • 🏎️ *${p}carhtml*`,
      `│ ✊ *${p}rpshtml* • 🎡 *${p}spinwheel*`,
      '╰─────────────────────────────────────────────╯'
    ].join('\n')
    return reply(txt)
  }
}
