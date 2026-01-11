# Slack Competitive Intelligence Scanner

> Automated competitive intelligence research using Claude AI with Slack Workflow Builder integration

## 🚀 Overview

This Slack app provides a **Custom Step** for Workflow Builder that automatically analyzes competitors and generates structured intelligence reports. Built with Claude AI integration, it transforms manual competitive research into automated, actionable insights that flow seamlessly into your Slack workflows.

## ✨ Features

- **🔍 Automated Competitive Analysis** - Real-time competitor research using Claude AI
- **📊 Structured Intelligence Reports** - Organized into urgent items, market updates, and opportunities
- **🔗 Workflow Builder Integration** - Creates variables that can be used in subsequent workflow steps
- **⚡ Real-time Processing** - Fast analysis with comprehensive strategic insights
- **🎯 Customizable Focus** - Target specific industries and tracking keywords
- **📈 Actionable Outputs** - Strategic recommendations and next steps

## 🛠️ Technical Implementation

### Architecture
- **Backend**: Node.js with Slack Bolt framework
- **AI Integration**: Claude 3.5 Sonnet (claude-sonnet-4-20250514) via Anthropic API
- **Communication**: Socket Mode for local development, supports webhook deployment
- **Output Format**: Structured variables compatible with Slack Workflow Builder

### Key Components
- `app-proper-functions.js` - Main Slack app with function handlers
- `claude-service.js` - Claude AI integration and prompt engineering
- `manifest-proper-functions.json` - Slack app configuration with custom function definition

## 📋 Setup Instructions

### Prerequisites
- Node.js 18.0.0 or higher
- Slack workspace with admin access
- Anthropic API account with credits

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/competitive-intelligence-slack-app.git
cd competitive-intelligence-slack-app
npm install
```

### 2. Create Slack App
1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Create new app "From an app manifest"
3. Copy content from `manifest-proper-functions.json`
4. Complete app creation and install to workspace

### 3. Configure Environment Variables
Create a `.env` file:
```env
# Slack Bot Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_APP_TOKEN=xapp-your-app-token-here

# Anthropic API Configuration  
ANTHROPIC_API_KEY=sk-ant-your-api-key-here

# Server Configuration (optional)
HEALTH_PORT=3001
NODE_ENV=development
```

### 4. Get Required Tokens
- **SLACK_BOT_TOKEN**: Slack App → OAuth & Permissions → Bot User OAuth Token
- **SLACK_APP_TOKEN**: Slack App → Socket Mode → Generate App Token
- **ANTHROPIC_API_KEY**: [console.anthropic.com](https://console.anthropic.com) → API Keys

### 5. Start Application
```bash
npm start
```

## 🏗️ Deployment

### Railway Deployment

1. Connect your repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically from your main branch

### Heroku Deployment

1. Create a new Heroku app
2. Connect your GitHub repository
3. Set environment variables in Heroku dashboard:
   ```bash
   heroku config:set SLACK_BOT_TOKEN=xoxb-your-token
   heroku config:set SLACK_SIGNING_SECRET=your-secret
   heroku config:set ANTHROPIC_API_KEY=sk-ant-your-key
   ```
4. Deploy the app

### AWS Lambda Deployment

Use the Serverless framework or AWS SAM for Lambda deployment. The app includes Express for health checks that work well with API Gateway.

## 📖 Usage

### Setting Up Workflow Builder

1. In Slack, go to your workspace settings
2. Navigate to **Workflow Builder**
3. Create a new workflow
4. Add the **"Competitive Intelligence Scan"** step
5. Configure the step with:
   - **Competitors**: Comma-separated list (e.g., "Company A, Company B")
   - **Industries**: Optional focus areas (e.g., "SaaS, AI")
   - **Keywords**: Additional tracking terms (e.g., "pricing, launch")

### Example Workflow Configuration

```
Trigger: Scheduled (Daily at 9:00 AM)
Step 1: Competitive Intelligence Scan
  - Competitors: "Salesforce Agentforce, Microsoft Copilot, Google Workspace AI"
  - Industries: "Enterprise AI, Productivity Software"
  - Keywords: "pricing changes, new features, partnerships"
Step 2: Post to Channel (if urgent items found)
  - Channel: #competitive-intel
  - Message: {{urgent_items}}
Step 3: Save Report to Canvas
  - Title: "Daily Competitive Report {{scan_timestamp}}"
  - Content: {{full_report}}
```

### Workflow Outputs

The workflow step provides these outputs for use in subsequent steps:

| Output | Type | Description |
|--------|------|-------------|
| `urgent_items` | text | 🚨 Critical items requiring immediate attention |
| `fyi_items` | text | 📊 Notable updates worth knowing |
| `opportunities` | text | 💡 Competitor weaknesses or market gaps |
| `full_report` | text | Complete markdown report |
| `has_urgent` | boolean | Flag for conditional workflow logic |
| `scan_timestamp` | text | ISO timestamp of the scan |

## 🔧 Configuration

### Application Settings

- **Port**: Set via `PORT` environment variable (default: 3000)
- **Log Level**: Set `NODE_ENV=development` for verbose logging
- **API Timeout**: Configurable in `claude-service.js`

### Competitive Analysis Focus

The app searches for:
- Product launches and feature updates
- Pricing changes and new models
- News articles and press releases
- Strategic job postings
- Customer reviews and feedback
- Partnership announcements
- Executive changes
- Patent filings
- Market share data

## 🛠️ Development

### Project Structure

```
competitive-intelligence-slack-app/
├── app.js                 # Main Slack Bolt application
├── claude-service.js      # Claude AI integration
├── response-parser.js     # Response processing utilities
├── manifest.json          # Slack app configuration
├── package.json           # Dependencies and scripts
├── .env.example          # Environment variable template
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

### Local Development

1. Install dependencies: `npm install`
2. Copy environment file: `cp .env.example .env`
3. Set up ngrok for local Slack development:
   ```bash
   ngrok http 3000
   ```
4. Update your Slack app's request URLs with the ngrok URL
5. Start the application: `npm run dev`

### Testing

Create a simple test file to verify Claude integration:

```javascript
// test.js
const { analyzeCompetitors } = require('./claude-service');

async function test() {
  try {
    const result = await analyzeCompetitors('OpenAI, Anthropic', 'AI', 'pricing');
    console.log('Test successful:', result);
  } catch (error) {
    console.error('Test failed:', error);
  }
}

test();
```

Run with: `node test.js`

## 🚨 Troubleshooting

### Common Issues

**Environment Variables Not Loading**
- Ensure `.env` file is in the project root
- Restart the application after changes
- Check for typos in variable names

**Slack App Not Responding**
- Verify the request URL matches your deployed app
- Check that the signing secret matches
- Review app logs for errors

**Claude API Errors**
- Confirm API key is valid and has credits
- Check internet connectivity for web search
- Review rate limiting if applicable

**Workflow Step Not Appearing**
- Reinstall the app to your workspace
- Check that all required scopes are granted
- Verify the manifest was applied correctly

### Health Check

The app provides a health check endpoint:

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-08T10:30:00.000Z",
  "service": "competitive-intelligence-slack-app",
  "version": "1.0.0"
}
```

### Logs and Monitoring

- Application logs are written to stdout
- Set `NODE_ENV=development` for detailed debugging
- Monitor the `/health` endpoint for uptime
- Check Slack app logs in your workspace settings

## 📚 API Reference

### Claude Service

```javascript
const { analyzeCompetitors } = require('./claude-service');

// Analyze competitors
const result = await analyzeCompetitors(
  'Competitor1, Competitor2',  // competitors (required)
  'Industry, Sector',          // industries (optional)
  'keyword1, keyword2'         // keywords (optional)
);
```

### Response Parser

```javascript
const { parseClaudeResponse, formatForSlackWorkflow } = require('./response-parser');

// Parse Claude response
const parsed = parseClaudeResponse(claudeText);

// Format for Slack workflow
const outputs = formatForSlackWorkflow(parsed);
```

## 🔒 Security Considerations

- Never commit API keys or secrets to version control
- Use environment variables for all sensitive data
- Regularly rotate API keys
- Monitor usage and costs
- Implement rate limiting in production
- Review and sanitize all outputs before posting

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
- Check the troubleshooting section above
- Review Slack API documentation
- Check Anthropic Claude API docs
- Open an issue in the repository

---

**Built with** ⚡ Slack Bolt Framework and 🧠 Claude AI