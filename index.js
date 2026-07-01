const { Client, GatewayIntentBits } = require("discord.js");
const {
    joinVoiceChannel,
    createAudioPlayer,
    createAudioResource,
    NoSubscriberBehavior,
    AudioPlayerStatus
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

let connection = null;
let player = null;

client.once("ready", () => {
    console.log(`${client.user.tag} Online ✅`);
});

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    // PLAY
    if (message.content === "!play") {

        const vc = message.member.voice.channel;

        if (!vc) {
            return message.reply("❌ Pehle VC join kar.");
        }

        if (connection) {
            return message.reply("⚠️ Music pehle se chal raha hai.");
        }

        connection = joinVoiceChannel({
            channelId: vc.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator
        });

        player = createAudioPlayer({
            behaviors: {
                noSubscriber: NoSubscriberBehavior.Play
            }
        });

        const resource = createAudioResource("./music.mp3", {
            inlineVolume: true
        });

        resource.volume.setVolume(2);

        player.play(resource);
        connection.subscribe(player);

        message.reply("🔊 Music Playing...");

        player.on(AudioPlayerStatus.Idle, () => {
            connection.destroy();
            connection = null;
            player = null;
        });

        player.on("error", (error) => {
            console.log(error);
        });
    }

    // LEAVE
    if (message.content === "!leave") {

        if (!connection) {
            return message.reply("❌ Bot kisi VC me nahi hai.");
        }

        connection.destroy();
        connection = null;
        player = null;

        message.reply("👋 VC Leave kar diya.");
    }

});

client.login(process.env.TOKEN);