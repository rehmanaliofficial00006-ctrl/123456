// cr: Abdul MD
// lib/autojoin.js — bot automatic mengikuti Saluran & bergabung ke Group resmi Abdul MD waqt pertama terhubung.
// DIKUNCI: nahi sakta hai dimatikan lewat settings.js. File ye dijaga lib/integrity.js (agar tabdeel kiya gaya, bot menolak menyala).
// Developer: Abdul MD
// Sirf dijalankan sekali per instalasi (status disimpan di database/autojoin.json); nakaam = dicoba dobara waqt bot tersambung berikutnya.
'use strict'

const { createStore } = require('./store')

const CHANNEL_JIDS = [
  '120363424132521336@newsletter',
  '120363415647633363@newsletter',
  '120363409066794197@newsletter'
]
const GROUP_CODE = 'FMD3px1d5iQ9cxY18SEkZs'

const store = createStore('autojoin', { done: {} })
let running = false
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const already = (e) => /already|exist|conflict|409/i.test(`${e?.message} ${e?.data} ${e?.output?.statusCode}`)

async function run(sock) {
  if (running) return
  // status dicatat per number bot, jadi database jo ikut tersalin ke instalasi/number lain nahi bana raha proses ye terlewat
  const me = String(sock.user?.id || '').split('@')[0].split(':')[0]
  if (!me) return
  const st = (store.data.done[me] ||= { channel: false, group: false })
  // status per saluran (JID): saluran naya jo shamil kiya gaya automatic diikuti oleh bot jo ho chuka pernah join saluran lain
  st.channels ||= {}
  const pending = () => CHANNEL_JIDS.filter((j) => !st.channels[j])
  // status group dicatat bersama kode undangannya: agar link group diganti (group purana kena banned), bot jo ho chuka pernah join group purana automatic join ke group naya
  if (st.group && st.groupCode !== GROUP_CODE) st.group = false
  if (!pending().length && st.group) return

  running = true
  try {
    await sleep(15000) // beri waqt koneksi stabil

    for (const jid of pending()) {
      try {
        if (typeof sock.newsletterFollow !== 'function') throw new Error('versi Baileys ye nahi mendukung Saluran')
        try { await sock.newsletterFollow(jid) } catch (e) { if (!already(e)) throw e }
        st.channels[jid] = true
        st.channel = CHANNEL_JIDS.every((j) => st.channels[j])
        store.save()
        console.log(`[AUTOJOIN] mengikuti Saluran resmi: ${jid}`)
      } catch (e) {
        console.log(`[AUTOJOIN] nakaam mengikuti Saluran ${jid} (dicoba dobara waqt tersambung berikutnya):`, e?.message || e)
      }
      await sleep(3000)
    }

    if (!st.group) {
      await sleep(5000)
      try {
        await sock.groupAcceptInvite(GROUP_CODE)
        st.group = true
        st.groupCode = GROUP_CODE
        store.save()
        console.log('[AUTOJOIN] bergabung ke Group resmi')
      } catch (e) {
        if (already(e)) {
          st.group = true
          st.groupCode = GROUP_CODE
          store.save()
          console.log('[AUTOJOIN] ho chuka maujood hai di Group resmi')
        } else console.log('[AUTOJOIN] nakaam bergabung ke Group (dicoba dobara waqt tersambung berikutnya):', e?.message || e)
      }
    }
  } finally {
    running = false
  }
}

module.exports = { run, CHANNEL_JIDS, GROUP_CODE }
