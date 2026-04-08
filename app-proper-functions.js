require('dotenv').config();

const { App } = require('@slack/bolt');
const { analyzeCompetitors } = require('./claude-service');
const registerHelloCommand = require('./hello-command');

console.log('🎯 PROPER FUNCTIONS IMPLEMENTATION - FOLLOWING OFFICIAL DOCS');
console.log('📋 Using functions.completeSuccess method with output parameters');

// Initialize app with Socket Mode
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  logLevel: 'DEBUG'
});

console.log('✅ Slack Bolt app initialized with proper function support');

// Register hello command
registerHelloCommand(app);
console.log('✅ Hello command registered');

// PROPER IMPLEMENTATION: Using function_executed event instead of app.function()
app.event('function_executed', async ({ event, client }) => {
  console.log('🚀🚀🚀 FUNCTION_EXECUTED EVENT RECEIVED! 🚀🚀🚀');
  console.log('📥 Event details:', JSON.stringify(event, null, 2));
  
  // Check if this is our competitive intelligence function
  if (event.function.callback_id === 'competitive_intel_scan') {
    console.log('🎯 Our competitive_intel_scan function was triggered!');
    
    try {
      // Extract inputs from the event
      const inputs = event.inputs || {};
      const { competitors, industries, tracking_keywords } = inputs;
      
      console.log('📥 Function inputs:', { competitors, industries, tracking_keywords });
      
      if (!competitors) {
        console.log('❌ Missing required competitors parameter');
        await client.functions.completeError({
          function_execution_id: event.function_execution_id,
          error: 'Competitors parameter is required but was not provided'
        });
        return;
      }
      
      console.log('🔍 Performing REAL competitive intelligence analysis with Claude AI...');
      console.log('🌐 Using web search for current market intelligence...');
      
      // Call Claude AI service for real competitive intelligence analysis
      const analysis = await analyzeCompetitors(competitors, industries, tracking_keywords);
      
      console.log('✅ Claude AI analysis completed');
      console.log('📊 Analysis results:', {
        urgent_length: analysis.urgent?.length || 0,
        fyi_length: analysis.fyi?.length || 0,
        opportunities_length: analysis.opportunities?.length || 0,
        has_urgent: analysis.hasUrgent
      });

      // Format outputs for Slack workflow variables
      const outputs = {
        urgent_items: analysis.urgent ? `🚨 ${analysis.urgent}` : '🚨 No urgent competitive threats identified at this time.',
        
        fyi_items: analysis.fyi ? `📊 ${analysis.fyi}` : '📊 No significant market updates found.',
        
        opportunities: analysis.opportunities ? `💡 ${analysis.opportunities}` : '💡 No specific opportunities identified at this time.',
        
        full_report: analysis.fullReport || `# Competitive Intelligence Analysis

**Analyzed Competitors:** ${competitors}
**Industry Focus:** ${industries || 'Not specified'}
**Keywords Tracked:** ${tracking_keywords || 'Standard competitive analysis'}
**Generated:** ${new Date().toLocaleString()}
**Report ID:** CI-${Date.now()}

## Analysis Status
Competitive intelligence analysis completed using Claude AI with web search capabilities.

## Summary
${analysis.urgent ? '🚨 **URGENT ITEMS FOUND**' : '✅ **NO URGENT THREATS DETECTED**'}

${analysis.fyi ? '📊 **MARKET UPDATES AVAILABLE**' : '📊 **NO SIGNIFICANT MARKET CHANGES**'}

${analysis.opportunities ? '💡 **OPPORTUNITIES IDENTIFIED**' : '💡 **NO IMMEDIATE OPPORTUNITIES**'}

---
*Powered by Claude AI Competitive Intelligence System*
*Real-time web search and analysis*`,

        has_urgent: analysis.hasUrgent ? "true" : "false", 
        scan_timestamp: analysis.timestamp || new Date().toISOString()
      };
      
      console.log('📤 CALLING functions.completeSuccess WITH OUTPUTS:');
      console.log('📤 Function execution ID:', event.function_execution_id);
      console.log('📤 Output parameters being sent:');
      Object.keys(outputs).forEach(key => {
        console.log(`   - ${key}: ${outputs[key].length} characters`);
      });
      
      // CRITICAL: Use functions.completeSuccess to complete the function and create variables
      await client.functions.completeSuccess({
        function_execution_id: event.function_execution_id,
        outputs: outputs
      });
      
      console.log('✅✅✅ FUNCTION COMPLETED SUCCESSFULLY WITH functions.completeSuccess! ✅✅✅');
      console.log('🎯 OUTPUT PARAMETERS SHOULD NOW BE AVAILABLE AS WORKFLOW VARIABLES:');
      console.log('   ✅ urgent_items → {{Competitive Intelligence Scan > Action Required Items}}');
      console.log('   ✅ fyi_items → {{Competitive Intelligence Scan > FYI Updates}}');
      console.log('   ✅ opportunities → {{Competitive Intelligence Scan > Opportunities}}');
      console.log('   ✅ full_report → {{Competitive Intelligence Scan > Full Research Report}}');
      console.log('   ✅ has_urgent → {{Competitive Intelligence Scan > Has Urgent Items}}');
      console.log('   ✅ scan_timestamp → {{Competitive Intelligence Scan > Scan Timestamp}}');
      console.log('🔥 VARIABLES ARE NOW READY FOR USE IN SUBSEQUENT WORKFLOW STEPS!');
      
    } catch (error) {
      console.error('❌ Function execution error:', error);
      console.error('❌ Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      try {
        await client.functions.completeError({
          function_execution_id: event.function_execution_id,
          error: `Competitive intelligence scan failed: ${error.message}`
        });
        console.log('💥 Error reported via functions.completeError');
      } catch (completeErrorError) {
        console.error('💥💥 Failed to complete error:', completeErrorError);
      }
    }
  } else {
    console.log('🔍 Different function executed:', event.function.callback_id);
  }
});

// Backup: Also register the function directly (belt and suspenders approach)
app.function('competitive_intel_scan', async ({ inputs, complete, fail, client, body }) => {
  console.log('🔄 BACKUP: Direct function handler triggered with REAL Claude AI');
  console.log('📥 Direct inputs:', JSON.stringify(inputs, null, 2));
  
  try {
    const { competitors, industries, tracking_keywords } = inputs;
    
    if (!competitors) {
      await fail({ error: 'Competitors parameter is required' });
      return;
    }
    
    console.log('🔍 BACKUP: Performing REAL competitive intelligence with Claude AI...');
    
    // Call Claude AI service for real analysis
    const analysis = await analyzeCompetitors(competitors, industries, tracking_keywords);
    
    console.log('✅ BACKUP: Claude AI analysis completed');
    
    const outputs = {
      urgent_items: analysis.urgent ? `🚨 ${analysis.urgent}` : '🚨 No urgent competitive threats identified.',
      fyi_items: analysis.fyi ? `📊 ${analysis.fyi}` : '📊 No significant market updates found.',
      opportunities: analysis.opportunities ? `💡 ${analysis.opportunities}` : '💡 No specific opportunities identified.',
      full_report: analysis.fullReport || `# Claude AI Competitive Intelligence\n\n**Competitors:** ${competitors}\n**Analysis:** ${new Date().toISOString()}\n\nReal-time competitive intelligence analysis completed.`,
      has_urgent: analysis.hasUrgent ? "true" : "false",
      scan_timestamp: analysis.timestamp || new Date().toISOString()
    };
    
    console.log('📤 BACKUP: Calling complete() with REAL Claude analysis outputs');
    await complete({ outputs });
    console.log('✅ BACKUP: Function completed with real competitive intelligence');
    
  } catch (error) {
    console.error('❌ BACKUP: Claude AI analysis error:', error);
    
    // Provide fallback analysis on error
    const fallbackOutputs = {
      urgent_items: `🚨 Analysis Error: Unable to complete competitive intelligence scan. Error: ${error.message}`,
      fyi_items: '📊 Unable to retrieve market updates due to analysis error.',
      opportunities: '💡 Unable to identify opportunities due to analysis error.',
      full_report: `# Competitive Intelligence Analysis Error\n\n**Competitors:** ${competitors}\n**Error:** ${error.message}\n**Time:** ${new Date().toISOString()}\n\nPlease check API credentials and try again.`,
      has_urgent: "true",
      scan_timestamp: new Date().toISOString()
    };
    
    await complete({ outputs: fallbackOutputs });
  }
});

// Test connectivity
app.message('proper', async ({ say }) => {
  console.log('📨 Proper functions test message received');
  await say('✅ Proper functions implementation is running! Using functions.completeSuccess method.');
});

// Log all events to debug
app.event(/.*/, async ({ event }) => {
  console.log(`📡 EVENT: ${event.type}`, event);
});

// Global error handler
app.error(async (error) => {
  console.error('❌ Global app error:', error);
});

// Start the app
(async () => {
  try {
    await app.start();
    
    console.log('⚡️ PROPER FUNCTIONS APP IS RUNNING!');
    console.log('🎯 Listening for function_executed events');
    console.log('📋 Will use functions.completeSuccess to create variables');
    console.log('🔥 Function "competitive_intel_scan" ready for workflow execution!');
    console.log('');
    console.log('💡 Expected workflow variables after execution:');
    console.log('   • urgent_items (Action Required Items)');
    console.log('   • fyi_items (FYI Updates)');  
    console.log('   • opportunities (Opportunities)');
    console.log('   • full_report (Full Research Report)');
    console.log('   • has_urgent (Has Urgent Items)');
    console.log('   • scan_timestamp (Scan Timestamp)');
    
  } catch (error) {
    console.error('❌ Failed to start proper functions app:', error);
    process.exit(1);
  }
})();