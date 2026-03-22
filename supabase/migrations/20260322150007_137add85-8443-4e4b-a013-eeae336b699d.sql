
-- Create a public storage bucket for cached meditation audio
INSERT INTO storage.buckets (id, name, public)
VALUES ('meditation-audio', 'meditation-audio', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to read from the bucket (public playback)
CREATE POLICY "Public read access for meditation audio"
ON storage.objects FOR SELECT
USING (bucket_id = 'meditation-audio');

-- Allow service role / edge functions to insert
CREATE POLICY "Service role can upload meditation audio"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'meditation-audio');
