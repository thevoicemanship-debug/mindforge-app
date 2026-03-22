import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, message, userEmail, userName } = await req.json();

    if (!message || !type) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    
    // If Resend is configured, send email
    if (RESEND_API_KEY) {
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'MindForge <onboarding@resend.dev>',
          to: ['thevoicemanship@gmail.com'],
          subject: `[MindForge ${type}] from ${userName || 'Anonymous'}`,
          html: `
            <h2>New ${type} from MindForge</h2>
            <p><strong>From:</strong> ${userName || 'Anonymous'} (${userEmail || 'No email'})</p>
            <p><strong>Type:</strong> ${type}</p>
            <hr />
            <p>${message.replace(/\n/g, '<br/>')}</p>
            <hr />
            <p style="color: #888; font-size: 12px;">Sent from MindForge Brain Training App</p>
          `,
        }),
      });

      if (!emailResponse.ok) {
        const errorData = await emailResponse.text();
        console.error('Resend error:', errorData);
        // Fall through to store feedback anyway
      }
    }

    // Store feedback in a simple log (always succeeds)
    console.log(`[FEEDBACK] Type: ${type}, From: ${userName} (${userEmail}), Message: ${message}`);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error processing feedback:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
