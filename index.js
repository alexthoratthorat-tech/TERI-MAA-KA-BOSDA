const { Client, GatewayIntentBits } = require("discord.js");
const {
    joinVoiceChannel,
    createAudioPlayer,
    createAudioResource,
    NoSubscriberBehavior,
    AudioPlayerStatus,
    getVoiceConnection
} = require("@discordjs/voice");

require("dotenv").config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

let player = createAudioPlayer({
    behaviors: {
        noSubscriber: NoSubscriberBehavior.Play
    }
});

client.once("ready", () => {
    console.log(`${client.user.tag} Online ✅`);
});

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    console.log("Message:", message.content);

    // ================= PLAY =================
    if (message.content === "!play") {

        const vc = message.member.voice.channel;

        if (!vc) {
            return message.reply("❌ Pehle VC join kar.");
        }

        let connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            connection = joinVoiceChannel({
                channelId: vc.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
                selfDeaf: false
            });
        }

        const resource = createAudioResource("./music.mp3", {
            inlineVolume: true
        });

        resource.volume.setVolume(2);

        player.play(resource);
        connection.subscribe(player);

        message.reply("🔊 Playing...");
    }

    // ================= LEAVE =================
    if (message.content === "!leave") {

        const connection = getVoiceConnection(message.guild.id);

        if (!connection) {
            return message.reply("❌ Bot VC me nahi hai.");
        }

        player.stop();
        connection.destroy();

        message.reply("👋 VC Leave kar diya.");
    }
});

player.on(AudioPlayerStatus.Playing, () => {
    console.log("Music Started ✅");
});

player.on(AudioPlayerStatus.Idle, () => {
    console.log("Music Finished");
});

player.on("error", (error) => {
    console.error("Player Error:", error);
});

client.login(process.env.TOKEN);
