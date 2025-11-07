const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates] });

const IDLE_TIME = 45 * 60 * 1000; // 45 minutes
const IGNORED_ROLES = ['ADMIN_ROLE_ID', 'OWNER_ROLE_ID']; // replace with actual role IDs
const afkTimers = new Map();

client.on('voiceStateUpdate', (oldState, newState) => {
  const member = newState.member;

  if (!member) return;
  if (member.user.bot) return;
  if (member.roles.cache.some(role => IGNORED_ROLES.includes(role.id))) return;

  // User enters AFK channel
  if (newState.channel && newState.channel.id === newState.guild.afkChannelId) {
    if (!afkTimers.has(member.id)) {
      const timeout = setTimeout(() => {
        if (member.voice.channel && member.voice.channel.id === newState.guild.afkChannelId) {
          member.voice.disconnect().catch(() => {});
        }
        afkTimers.delete(member.id);
      }, IDLE_TIME);
      afkTimers.set(member.id, timeout);
    }
  }

  // User leaves AFK channel early
  if (oldState.channel && oldState.channel.id === oldState.guild.afkChannelId && newState.channel?.id !== oldState.guild.afkChannelId) {
    if (afkTimers.has(member.id)) {
      clearTimeout(afkTimers.get(member.id));
      afkTimers.delete(member.id);
    }
  }
});

client.login(process.env.TOKEN);