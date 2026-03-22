import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BUCKET = "meditation-audio";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, cacheKey, text, prompt, duration, voiceId } = await req.json();
    // type: "tts" | "sfx"
    // cacheKey: e.g. "tts/golden-gap/quick/0" or "sfx/ambient/golden-gap" or "sfx/bell"

    if (!type || !cacheKey) {
      throw new Error("Missing type or cacheKey");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // 1. Check if cached audio exists
    const filePath = `${cacheKey}.mp3`;
    const { data: existingFile } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(filePath, 3600);

    if (existingFile?.signedUrl) {
      // Return redirect to cached file
      const { data: publicUrl } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filePath);

      return new Response(JSON.stringify({ cached: true, url: publicUrl.publicUrl }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Generate audio
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");

    let audioBuffer: ArrayBuffer;

    if (type === "tts") {
      if (!text) throw new Error("Missing text for TTS");

      const selectedVoice = voiceId || "JBFqnCBsd6RMkjVDRZzb";
      const spacedText = text
        .replace(/\.\s+/g, ". ... ")
        .replace(/\?\s+/g, "? ... ")
        .replace(/!\s+/g, "! ... ");

      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: spacedText,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.85,
              similarity_boost: 0.9,
              style: 0.15,
              use_speaker_boost: true,
              speed: 0.7,
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`ElevenLabs TTS error [${response.status}]: ${errText}`);
      }
      audioBuffer = await response.arrayBuffer();
    } else if (type === "sfx") {
      if (!prompt) throw new Error("Missing prompt for SFX");

      const response = await fetch(
        "https://api.elevenlabs.io/v1/sound-generation",
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: prompt,
            duration_seconds: duration || 10,
            prompt_influence: 0.4,
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`ElevenLabs SFX error [${response.status}]: ${errText}`);
      }
      audioBuffer = await response.arrayBuffer();
    } else {
      throw new Error(`Unknown type: ${type}`);
    }

    // 3. Upload to storage cache
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, audioBuffer, {
        contentType: "audio/mpeg",
        upsert: true,
      });

    if (uploadError) {
      console.error("[CACHE] Upload failed:", uploadError.message);
      // Still return the audio even if caching fails
      return new Response(audioBuffer, {
        headers: { ...corsHeaders, "Content-Type": "audio/mpeg" },
      });
    }

    // 4. Return public URL
    const { data: publicUrl } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    return new Response(JSON.stringify({ cached: false, url: publicUrl.publicUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("[MEDITATION-AUDIO] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
