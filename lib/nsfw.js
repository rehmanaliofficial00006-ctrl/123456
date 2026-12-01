// cr: Abdul MD
// lib/nsfw.js — Brand New NSFW 18+ Access Control & Helper (Abdul MD)
'use strict'

const st = require('./jstore.js').open('nsfw_cfg', {
  globalEnabled: true,
  groups: {} // { [groupJid]: true/false }
})

function isAllowed(from, isGroup, isOwner) {
  if (isOwner) return { ok: true }
  if (!st.data.globalEnabled) {
    return { ok: false, reason: '🔞 NSFW category abhi Owner ki taraf se band hai.' }
  }
  if (isGroup && !st.data.groups[from]) {
    return { ok: false, reason: '🔞 Is group mein NSFW band hai.\nAdmin ya Owner *.nsfw on* bhej kar on kar sakte hain.' }
  }
  return { ok: true }
}

function setGroup(jid, val) {
  st.data.groups[jid] = !!val
  st.save()
  return st.data.groups[jid]
}

function setGlobal(val) {
  st.data.globalEnabled = !!val
  st.save()
  return st.data.globalEnabled
}

function status(from, isGroup) {
  return {
    global: !!st.data.globalEnabled,
    group: isGroup ? !!st.data.groups[from] : true
  }
}

module.exports = { isAllowed, setGroup, setGlobal, status, st }
