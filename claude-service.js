const Anthropic = require('@anthropic-ai/sdk');

class ClaudeService {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is required');
    }
    
    this.client = new Anthropic({
      apiKey: apiKey,
    });
  }

  async analyzeCompetitors(competitors, industries = '', keywords = '') {
    try {
      console.log(`Starting competitive analysis for: ${competitors}`);
      
      const prompt = this.buildCompetitiveAnalysisPrompt(competitors, industries, keywords);
      
      const message = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      console.log('Claude response received, processing...');
      
      let fullResponse = '';

      for (const content of message.content) {
        if (content.type === 'text') {
          fullResponse += content.text;
        }
      }

      return this.parseResponse(fullResponse);
      
    } catch (error) {
      console.error('Error in analyzeCompetitors:', error);
      
      return {
        urgent: 'Error: Unable to complete competitive analysis. Please check API credentials and try again.',
        fyi: '',
        opportunities: '',
        fullReport: `# Competitive Intelligence Scan Error\n\n**Error:** ${error.message}\n\n**Time:** ${new Date().toISOString()}`,
        hasUrgent: true,
        timestamp: new Date().toISOString()
      };
    }
  }

  buildCompetitiveAnalysisPrompt(competitors, industries, keywords) {
    const today = new Date().toISOString().split('T')[0];
    
    return `You are a competitive intelligence analyst. Research the following competitors and provide a comprehensive analysis focusing on the most recent information (within the last 7 days if available, but go back up to 30 days if needed).

**Competitors to analyze:** ${competitors}
${industries ? `**Industries/Sectors:** ${industries}` : ''}
${keywords ? `**Additional tracking keywords:** ${keywords}` : ''}

**Search for and analyze:**
1. Product launches, new features, or significant updates
2. Pricing changes or new pricing models
3. News articles mentioning these competitors
4. Strategic job postings that indicate expansion or new initiatives
5. Customer reviews highlighting pain points or complaints
6. Partnership announcements or acquisitions
7. Executive changes or strategic hires
8. Patent filings or IP developments
9. Market share changes or analyst reports
10. Social media buzz or sentiment changes

**Focus on providing comprehensive analysis** using your knowledge and reasoning capabilities to analyze competitive positioning and market dynamics.

**Organize your findings into three categories:**

🚨 **ACTION REQUIRED**
[Items requiring immediate attention - pricing undercuts, major launches, aggressive competitive moves, significant threats]

📊 **FYI** 
[Notable updates worth knowing - minor features, general news, standard updates, industry trends]

💡 **OPPORTUNITY**
[Competitor weaknesses, customer complaints, market gaps we could exploit, areas where we have advantages]

**For each finding:**
- Include the source URL when available
- Note the date of the information
- Explain why it matters strategically
- Be specific and actionable
- Focus on implications for our competitive position

**If you find no significant recent updates, clearly state that and provide what historical context might be relevant.**

**Current date:** ${today}

Please provide a comprehensive competitive intelligence analysis based on your knowledge and reasoning about these competitors and market dynamics.`;
  }

  async handleToolUse(toolUseContent) {
    const toolName = toolUseContent.name;
    const toolInput = toolUseContent.input;
    
    if (toolName === 'web_search') {
      try {
        console.log(`Executing web search for: ${toolInput.query}`);
        
        return {
          type: 'tool_result',
          tool_use_id: toolUseContent.id,
          content: `Web search results for "${toolInput.query}": [Simulated search results - in production, this would return actual web search results from the Claude API's web search capability]`
        };
        
      } catch (error) {
        console.error(`Error in web search for query "${toolInput.query}":`, error);
        return {
          type: 'tool_result',
          tool_use_id: toolUseContent.id,
          content: `Error performing web search: ${error.message}`
        };
      }
    }
    
    return {
      type: 'tool_result',
      tool_use_id: toolUseContent.id,
      content: `Unknown tool: ${toolName}`
    };
  }

  parseResponse(responseText) {
    try {
      const sections = {
        urgent: '',
        fyi: '',
        opportunities: '',
        fullReport: responseText,
        hasUrgent: false,
        timestamp: new Date().toISOString()
      };

      const urgentMatch = responseText.match(/🚨\s*\*\*ACTION REQUIRED\*\*(.*?)(?=📊|💡|$)/s);
      const fyiMatch = responseText.match(/📊\s*\*\*FYI\*\*(.*?)(?=💡|🚨|$)/s);
      const opportunityMatch = responseText.match(/💡\s*\*\*OPPORTUNITY\*\*(.*?)(?=📊|🚨|$)/s);

      if (urgentMatch) {
        sections.urgent = urgentMatch[1].trim();
        sections.hasUrgent = sections.urgent.length > 0 && !sections.urgent.includes('No significant');
      }

      if (fyiMatch) {
        sections.fyi = fyiMatch[1].trim();
      }

      if (opportunityMatch) {
        sections.opportunities = opportunityMatch[1].trim();
      }

      if (!sections.urgent && !sections.fyi && !sections.opportunities) {
        sections.fyi = 'No significant competitive updates found in the specified timeframe. This could indicate a quiet period or may require broader search terms.';
      }

      console.log('Successfully parsed Claude response');
      return sections;
      
    } catch (error) {
      console.error('Error parsing Claude response:', error);
      
      return {
        urgent: 'Error parsing competitive analysis results.',
        fyi: '',
        opportunities: '',
        fullReport: responseText || 'No response received from Claude.',
        hasUrgent: true,
        timestamp: new Date().toISOString()
      };
    }
  }
}

async function analyzeCompetitors(competitors, industries = '', keywords = '') {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set');
  }
  
  const service = new ClaudeService(apiKey);
  return await service.analyzeCompetitors(competitors, industries, keywords);
}

module.exports = { ClaudeService, analyzeCompetitors };