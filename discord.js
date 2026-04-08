const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const prefix = "!";

// 🧠 تخزين السبام
const spamMap = new Map();

client.on("ready", () => {
  console.log(`✅ Bot is ready: ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  // =====================
  // 🛡️ Anti-Spam System
  // =====================
  const now = Date.now();
  const userData = spamMap.get(message.author.id) || {
    count: 0,
    lastMessage: 0
  };

  if (now - userData.lastMessage < 2000) {
    userData.count++;
  } else {
    userData.count = 1;
  }

  userData.lastMessage = now;
  spamMap.set(message.author.id, userData);

  if (userData.count >= 5) {
    try {
      await message.member.timeout(6 * 60 * 60 * 1000); // 6 ساعات
      message.channel.send(`🚫 ${message.author} سبام → تم حظره 6 ساعات`);
      spamMap.delete(message.author.id);
    } catch (err) {
      console.log(err);
    }
    return;
  }

  // =====================
  // 🎮 أوامر البوت
  // =====================
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();

  // 🟢 رسالة (Webhook)
  if (cmd === "رسالة") {
    const text = args.join(" ");
    if (!text) return message.reply("⚠️ اكتب رسالة");

    const webhook = await message.channel.createWebhook({
      name: message.author.username,
      avatar: message.author.displayAvatarURL()
    });

    await message.delete();

    await webhook.send({
      content: text,
      username: message.author.username,
      avatarURL: message.author.displayAvatarURL()
    });

    webhook.delete();
  }

  // 🔴 بلوك (Timeout)
  if (cmd === "بلوك") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
      return message.reply("❌ ماعندكش صلاحية");
    }

    const member = message.mentions.members.first();
    if (!member) return message.reply("⚠️ منشن الشخص");

    try {
      await member.timeout(5 * 60 * 1000);
      message.channel.send(`🚫 تم حظر ${member.user.tag}`);
    } catch (err) {
      message.reply("❌ صرات مشكلة");
    }
  }
});

// 🔑 إذا راك في Railway استعمل env
client.login(process.env.TOKEN || "MTQ1OTU4NzI5NzUxMDE2NjU1OA.GMeEaK.jvJoUnmjcpY-EMrvlJHjPaiVOLqMLPOvBZJuKo");