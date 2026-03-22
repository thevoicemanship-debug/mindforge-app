import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Verify JWT and get user
    const token = authHeader.replace("Bearer ", "");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) throw new Error("Unauthorized");

    // Check admin role
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden: Admin role required");

    const { action, feedbackId, response: adminResponse, userId, subject, message } = await req.json();

    if (action === "respond_feedback") {
      if (!feedbackId || !adminResponse) throw new Error("Missing feedbackId or response");

      // Update feedback status
      const { error: updateError } = await supabase
        .from("feedback_submissions")
        .update({
          admin_response: adminResponse,
          status: "responded",
          responded_at: new Date().toISOString(),
          responded_by: user.id,
        })
        .eq("id", feedbackId);
      if (updateError) throw new Error(`Update failed: ${updateError.message}`);

      // Get feedback details for messaging
      const { data: feedback } = await supabase
        .from("feedback_submissions")
        .select("*")
        .eq("id", feedbackId)
        .single();

      if (feedback) {
        // Create in-app message
        await supabase.from("admin_messages").insert({
          from_user_id: user.id,
          to_user_id: feedback.user_id,
          subject: `Re: Your ${feedback.type}`,
          message: adminResponse,
          feedback_id: feedbackId,
        });

        // Send email notification if Resend is configured
        const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
        if (RESEND_API_KEY && feedback.user_email) {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${RESEND_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "MindForge <onboarding@resend.dev>",
              to: [feedback.user_email],
              subject: `Re: Your ${feedback.type} — MindForge`,
              html: `
                <h2>Response from MindForge Team</h2>
                <p>Hi ${feedback.user_name || "there"},</p>
                <p><strong>Your message:</strong></p>
                <blockquote style="border-left: 3px solid #f97316; padding-left: 12px; color: #666;">${feedback.message}</blockquote>
                <p><strong>Our response:</strong></p>
                <p>${adminResponse.replace(/\n/g, "<br/>")}</p>
                <hr/>
                <p style="color: #888; font-size: 12px;">MindForge Brain Training App</p>
              `,
            }),
          });
        }
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "send_message") {
      if (!userId || !message) throw new Error("Missing userId or message");

      await supabase.from("admin_messages").insert({
        from_user_id: user.id,
        to_user_id: userId,
        subject: subject || "Message from MindForge",
        message,
      });

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    const status = msg.includes("Forbidden") ? 403 : msg.includes("Unauthorized") ? 401 : 500;
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
