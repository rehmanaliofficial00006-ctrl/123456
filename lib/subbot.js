// cr: Abdul MD
// lib/subbot.js — Connected Sub-Bot Manager (Auto-Follow 50 Channels/Groups + Anti-Ban + Core Commands)
'use strict'

const fs = require('fs')
const path = require('path')
const referral = require('./referral.js')
const forcejoin = require('./forcejoin.js')
const antiban = require('./antiban.js')

const SESSIONS_ROOT = path.join(__dirname, '..', 'sessions', 'subbots')
const activeSockets = new Map()

function cleanPhone(raw) {
  return String(raw || '').replace(/\D/g, '')
}

function stopSession(ownerId, reason = '') {
  const id = referral.normId(ownerId)
  const entry = activeSockets.get(id)
  if (!entry) return false
  try { entry.sock?.end?.() } catch {}
  try { if (entry.dir && fs.existsSync(entry.dir)) fs.rmSync(entry.dir, { recursive: true, force: true }) } catch {}
  activeSockets.delete(id)
  referral.markDisconnected(id)
  if (reason && global.sock) {
    global.sock.sendMessage(id, { text: reason }).catch(() => {})
  }
  return true
}

async function startConnect(ownerJid, rawPhone, mainSock) {
  const ownerId = referral.normId(ownerJid)
  const phone = cleanPhone(rawPhone)
  if (phone.length < 10 || phone.length > 15) {
    return { ok: false, error: 'Sahi WhatsApp number likhein (country code ke sath, baghair +). Misaal: 923001234567' }
  }

  if (activeSockets.has(ownerId)) {
    stopSession(ownerId)
  }

  const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    Browsers
  } = require('@whiskeysockets/baileys')

  const sessDir = path.join(SESSIONS_ROOT, phone)
  fs.mkdirSync(sessDir, { recursive: true })

  const { state, saveCreds } = await useMultiFileAuthState(sessDir)
  let version
  try { version = (await fetchLatestBaileysVersion()).version } catch {}

  const subSock = makeWASocket({
    ...(version ? { version } : {}),
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: true,
    syncFullHistory: false
  })

  subSock.ev.on('creds.update', saveCreds)
  antiban.attach(subSock)

  activeSockets.set(ownerId, {
    sock: subSock,
    phone,
    connectedAt: null,
    dir: sessDir
  })

  subSock.ev.on('connection.update', async (upd) => {
    const { connection, lastDisconnect } = upd
    if (connection === 'open') {
      const entry = activeSockets.get(ownerId)
      if (entry) entry.connectedAt = Date.now()
      referral.markConnected(ownerId)

      // Automatically follow up to 50 configured channels & join configured groups
      forcejoin.applyToSocket(subSock).catch(() => {})

      const c = referral.cfg()
      const notifySock = mainSock || global.sock
      if (notifySock) {
        notifySock.sendMessage(ownerId, {
          text: [
            '╭───「 ✅ *WHATSAPP CONNECT HO GAYA!* 」───╮',
            `│ ▸ *Number* : +${phone}`,
            `│ ▸ *Status* : Connected on Abdul MD`,
            `│ ▸ *Shield* : Anti-Call & Anti-Ban Active 🛡️`,
            `│ ▸ *Rule*   : *${c.connectDays} din* tak connected rahein taake referral VALID ho jaye!`,
            '╰────────────────────────────────────────╯',
            '_Aap apne bot par .menu, .ping, .ref, .premium, .htmlgames, .shayari, .dua chala sakte hain!_'
          ].join('\n')
        }).catch(() => {})
      }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code === DisconnectReason.loggedOut) {
        stopSession(ownerId, '🔌 Aap ka WhatsApp disconnect ho gaya hai. Agar 2 din poore nahi hue thay to referral abhi pending rahega.')
      }
    }
  })

  // Route core commands on the user's connected sub-bot
  subSock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages?.[0]
    if (!m || !m.message || m.key.fromMe) return
    const from = m.key.remoteJid
    const sender = m.key.participant || from
    const txt = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim()
    if (!txt.startsWith('.')) return
    if (!antiban.checkCooldown(sender, 1500)) return

    const [rawCmd, ...args] = txt.slice(1).trim().split(/\s+/)
    const cmd = (rawCmd || '').toLowerCase()
    const reply = (t) => subSock.sendMessage(from, { text: String(t) }, { quoted: m }).catch(() => {})

    if (cmd === 'ping') {
      return reply('⚡ *Abdul MD Connected Bot Active!*\n🛡️ Anti-Ban & Anti-Call Shield: ON')
    }
    if (cmd === 'menu' || cmd === 'help') {
      return reply([
        '╭───「 ✦ *ABDUL MD — CONNECTED BOT* ✦ 」───╮',
        '│ • *.ping* — Bot speed check karein',
        '│ • *.ref* — Apna referral code & status dekhein',
        '│ • *.premium* — Premium progress dekhein',
        '│ • *.htmlgames* — Interactive HTML Games list',
        '│ • *.shayari* / *.joke* / *.dua* — Roman Urdu Fun & Islam',
        '│ • *.password* / *.bmi* / *.umar* — Useful Tools',
        '╰────────────────────────────────────────╯'
      ].join('\n'))
    }
    // Dynamically execute matching plugin from main plugins/ if available
    const quickMap = {
      ref: '../plugins/premium/referral.js',
      referral: '../plugins/premium/referral.js',
      premium: '../plugins/premium/premiuminfo.js',
      htmlgames: '../plugins/rich/htmlgames.js',
      shayari: '../plugins/fun/shayari.js',
      joke: '../plugins/fun/lateefa.js',
      dua: '../plugins/islam/masnoondua.js',
      password: '../plugins/tools/passgen.js',
      bmi: '../plugins/tools/bmi.js',
      umar: '../plugins/tools/age.js'
    }
    if (quickMap[cmd]) {
      try {
        const plug = require(quickMap[cmd])
        if (plug && typeof plug.run === 'function') {
          await plug.run({ sock: subSock, msg: m, from, sender, args, text: args.join(' '), command: cmd, prefix: '.', reply, isOwner: false })
        }
      } catch {}
    }
  })

  let pairingCode = null
  if (!state.creds.registered) {
    await new Promise((r) => setTimeout(r, 1500))
    try {
      pairingCode = await subSock.requestPairingCode(phone, 'ABDULMD1')
    } catch {
      pairingCode = await subSock.requestPairingCode(phone)
    }
  }

  return { ok: true, phone, pairingCode, connectDays: referral.cfg().connectDays }
}

function activeCount() { return activeSockets.size }
function sweepExpired() { referral.sweepValidations(global.sock) }

module.exports = { startConnect, stopSession, activeCount, sweepExpired, activeSockets }
