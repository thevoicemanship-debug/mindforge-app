
-- Extended profile data (progressive prompts, not breaking existing profiles table)
CREATE TABLE public.extended_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  date_of_birth date,
  occupation text,
  work_start_date date,
  siblings_count integer DEFAULT 0,
  parents_status text DEFAULT 'unknown', -- married, divorced, separated, single-parent, widowed, unknown
  kids_count integer DEFAULT 0,
  kids_dob jsonb DEFAULT '[]'::jsonb, -- array of date strings
  data_consent boolean DEFAULT false,
  data_consent_date timestamptz,
  profile_completeness integer DEFAULT 0, -- percentage
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.extended_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own extended profile" ON public.extended_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own extended profile" ON public.extended_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own extended profile" ON public.extended_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Emotion check-ins table
CREATE TABLE public.emotion_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  emotion text NOT NULL, -- stressed, confused, angry, sad, agitated, desperate, anxious, happy, calm, energized
  intensity integer NOT NULL DEFAULT 5, -- 1-10
  context text, -- work, family, health, relationships, finances, other
  trigger_description text,
  recommended_exercise_id text,
  exercise_completed boolean DEFAULT false,
  post_exercise_emotion text,
  post_exercise_intensity integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.emotion_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own checkins" ON public.emotion_checkins FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkins" ON public.emotion_checkins FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkins" ON public.emotion_checkins FOR UPDATE TO authenticated USING (auth.uid() = user_id);
