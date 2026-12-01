// cr: Abdul MD
// owner/jadibotplan — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/jadibotplan.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "jadibotplan",
  "command": [
    "jadibotplan",
    "setjadibotplan",
    "aturjadibot"
  ],
  "category": "owner",
  "desc": "Atur paket harga/durasi jadibot berbayar dan akses gratis manual",
  "usage": ".jadibotplan\n.jadibotplan add <kode> <durasi> <harga>\n.jadibotplan del <kode>\n.jadibotplan on / off\n.jadibotplan grant @user <durasi>\n.jadibotplan revoke @user\n.jadibotplan cek @user",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/jadibotplan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jadibotplan.js'
  const __hmExports = {};
  const { getJadibotPlans, upsertJadibotPlan, removeJadibotPlan, isJadibotPaymentEnabled, isJadibotPaymentEnforced, setJadibotPaymentEnabled } = require("../../lib/ext/src/lib/haimiya-jadibot-plans.js");
  const { grantJadibotAccess, revokeJadibotAccess, getJadibotAccessInfo, formatDurationLabel } = require("../../lib/ext/src/lib/haimiya-jadibot-access.js");
  
  const pluginConfig = {
    name: "jadibotplan",
    alias: ["setjadibotplan", "aturjadibot"],
    category: "owner",
    description: "Atur paket qeemat/durasi jadibot berbayar aur akses gratis manual",
    usage:
      ".jadibotplan\n" +
      ".jadibotplan add <kode> <durasi> <harga>\n" +
      ".jadibotplan del <kode>\n" +
      ".jadibotplan on / off\n" +
      ".jadibotplan grant @user <durasi>\n" +
      ".jadibotplan revoke @user\n" +
      ".jadibotplan cek @user",
    example: ".jadibotplan add 7d 7d 5000",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function extractTarget(m) {
    if (m.quoted?.sender) return m.quoted.sender;
    if (m.mentionedJid?.length) return m.mentionedJid[0];
    const numArg = m.args?.find((a) => /^[0-9]{8,15}$/.test(a));
    if (numArg) return numArg + "@s.whatsapp.net";
    return null;
  }
  
  function planListText(prefix) {
    const plans = getJadibotPlans();
    const status = isJadibotPaymentEnabled() ? "🟢 AKTIF (berbayar)" : "🔴 NONAKTIF (gratis semua)";
    // bug fix: kasih tahu owner agar saklar ON tapi nahi maujood hai paket — jadibot
    // automatic jatuh ke gratis (fail-open) supaya feature nahi terkunci total,
    // tapi owner zaroorat hai tahu ye supaya nahi ghalat kira ho chuka on berbayar.
    const misconfigWarning =
      isJadibotPaymentEnabled() && plans.length === 0
        ? `\n⚠️ Saklar ON tapi abhi nahi maujood hai paket — jadibot ke liye sementara *tetap gratis* sampai maujood hai paket shamil kiya gaya.\n`
        : "";
  
    if (!plans.length) {
      return `🤖 *ᴊᴀᴅɪʙᴏᴛ ᴘʟᴀɴ*\n\n> Status: ${status}${misconfigWarning}\n❌ Abhi nahi maujood hai paket.\nTambah: \`${prefix}jadibotplan add <kode> <durasi> <qeemat>\``;
    }
  
    const lines = plans
      .map(
        (p) =>
          `• *${p.code}* — ${p.label} (${formatDurationLabel(p.duration)}) — Rp${Number(p.price).toLocaleString("id-ID")}`,
      )
      .join("\n");
  
    return (
      `🤖 *ᴊᴀᴅɪʙᴏᴛ ᴘʟᴀɴ*\n\n` +
      `> Status: ${status}${misconfigWarning}\n${lines}\n\n` +
      `> \`${prefix}jadibotplan add <kode> <durasi> <qeemat>\` — add karein/tabdeel karein paket\n` +
      `> \`${prefix}jadibotplan del <kode>\` — delete karein paket\n` +
      `> \`${prefix}jadibotplan on\` / \`off\` — on karein/band karein wajib bayar\n` +
      `> \`${prefix}jadibotplan grant @user <durasi>\` — kasih akses gratis manual\n` +
      `> \`${prefix}jadibotplan revoke @user\` — cabut akses manual\n` +
      `> \`${prefix}jadibotplan check karein @user\` — check karein status akses\n\n` +
      `Format durasi: \`7d\` (din), \`12h\` (ghanta), \`3m\` (mahina), \`1y\` (saal), ya \`lifetime\``
    );
  }
  
  async function handler(m, { sock }) {
    const sub = (m.args?.[0] || "").toLowerCase();
    const prefix = m.prefix;
  
    if (!sub) {
      return m.reply(planListText(prefix));
    }
  
    if (sub === "on" || sub === "off") {
      setJadibotPaymentEnabled(sub === "on");
      await m.react("✅");
      return m.reply(
        sub === "on"
          ? "🟢 Jadibot sekarang *wajib bayar* (kecuali owner/partner/premium/yang sudah punya akses)."
          : "🔴 Jadibot sekarang *gratis* untuk semua orang.",
      );
    }
  
    if (sub === "add") {
      const [, code, duration, priceStr] = m.args;
      if (!code || !duration || !priceStr) {
        return m.reply(`❌ Format: \`${prefix}jadibotplan add <kode> <durasi> <qeemat>\`\nMisaal: \`${prefix}jadibotplan add 7d 7d 5000\``);
      }
      const price = Number(priceStr.replace(/[^0-9]/g, ""));
      if (!price || price <= 0) {
        return m.reply("❌ Qeemat ghalat hai.");
      }
      try {
        const plan = upsertJadibotPlan({ code, duration, price, label: `Jadibot ${formatDurationLabel(duration)}` });
        await m.react("✅");
        return m.reply(
          `✅ *Paket disimpan*\n\n` +
            `> Kode: *${plan.code}*\n` +
            `> Durasi: *${formatDurationLabel(plan.duration)}*\n` +
            `> Qeemat: *Rp${plan.price.toLocaleString("id-ID")}*`,
        );
      } catch (e) {
        await m.react("❌");
        return m.reply(`❌ ${e.message}`);
      }
    }
  
    if (sub === "del" || sub === "delete" || sub === "remove") {
      const code = m.args?.[1];
      if (!code) return m.reply(`❌ Format: \`${prefix}jadibotplan del <kode>\``);
      const ok = removeJadibotPlan(code);
      await m.react(ok ? "✅" : "❌");
      return m.reply(ok ? `✅ Paket *${code}* delete kiya gaya.` : `❌ Paket *${code}* nahi mila.`);
    }
  
    if (sub === "grant") {
      const target = extractTarget(m);
      const duration = m.args?.find((a, i) => i > 0 && /^\d+[dhmy]$|^lifetime$/i.test(a));
      if (!target) return m.reply(`❌ Format: \`${prefix}jadibotplan grant @user <durasi>\``);
      try {
        const result = grantJadibotAccess(target, duration || "lifetime");
        await m.react("✅");
        const expiryText = result.isLifetime
          ? "Permanent"
          : new Date(result.expiresAt).toLocaleString("id-ID");
        return m.reply(
          `✅ *Akses jadibot diberikan*\n\n> 👤 @${target.split("@")[0]}\n> ⏳ Sampai: *${expiryText}*`,
          { mentions: [target] },
        );
      } catch (e) {
        await m.react("❌");
        return m.reply(`❌ ${e.message}`);
      }
    }
  
    if (sub === "revoke") {
      const target = extractTarget(m);
      if (!target) return m.reply(`❌ Format: \`${prefix}jadibotplan revoke @user\``);
      revokeJadibotAccess(target);
      await m.react("✅");
      return m.reply(`✅ Akses jadibot manual ke liye @${target.split("@")[0]} dicabut.`, {
        mentions: [target],
      });
    }
  
    if (sub === "cek" || sub === "check") {
      const target = extractTarget(m) || m.sender;
      const info = getJadibotAccessInfo(target);
      let statusText;
      if (info.exempt) statusText = "✅ Gratis (owner/partner/premium)";
      else if (info.isLifetime) statusText = "✅ Aktif — Permanent";
      else if (info.expiresAt) statusText = `✅ On sampai ${new Date(info.expiresAt).toLocaleString("id-ID")}`;
      else statusText = "❌ Tidak punya akses berbayar";
  
      return m.reply(
        `🔎 *Status Akses Jadibot*\n\n> 👤 @${target.split("@")[0]}\n> ${statusText}`,
        { mentions: [target] },
      );
    }
  
    return m.reply(planListText(prefix));
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
