
-- Teams table
CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  owner_id uuid NOT NULL,
  invite_code text UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  max_members integer DEFAULT 50,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

-- Team members
CREATE TABLE public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'member', -- owner, admin, member
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- RLS for teams: owners and members can read
CREATE POLICY "Team members can read team" ON public.teams FOR SELECT TO authenticated
  USING (id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid()));

CREATE POLICY "Anyone can read team by invite code" ON public.teams FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Owners can update team" ON public.teams FOR UPDATE TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Authenticated can create team" ON public.teams FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- RLS for team_members
CREATE POLICY "Members can read team members" ON public.team_members FOR SELECT TO authenticated
  USING (team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid()));

CREATE POLICY "Owners can manage members" ON public.team_members FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin'))
  );

CREATE POLICY "Members can leave" ON public.team_members FOR DELETE TO authenticated
  USING (
    user_id = auth.uid() OR
    team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin'))
  );
