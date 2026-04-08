// Hello command handler for Slack app
module.exports = (app) => {
  app.command('/hello', async ({ command, ack, say, client }) => {
    // Acknowledge the command request
    await ack();

    try {
      // Get user info to personalize the greeting
      const userInfo = await client.users.info({ user: command.user_id });
      const userName = userInfo.user.real_name || userInfo.user.name;

      // Send greeting message
      await say({
        text: `👋 Hello ${userName}! Welcome to our Slack workspace!`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `👋 *Hello ${userName}!*\n\nWelcome to our Slack workspace! I'm here to help with competitive intelligence analysis and other tasks.`
            }
          }
        ]
      });

      console.log(`✅ Hello command executed for user: ${userName}`);
    } catch (error) {
      console.error('❌ Error executing hello command:', error);

      // Fallback greeting if we can't get user info
      await say({
        text: '👋 Hello! Welcome to our Slack workspace!',
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '👋 *Hello!*\n\nWelcome to our Slack workspace! I\'m here to help.'
            }
          }
        ]
      });
    }
  });
};
