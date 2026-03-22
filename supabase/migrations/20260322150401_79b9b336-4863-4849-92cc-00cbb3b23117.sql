
-- 1. Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- 2. Create user_roles table
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- 4. RLS policies for user_roles
CREATE POLICY "Users can read own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can read all roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Create feedback_submissions table to store all feedback persistently
CREATE TABLE public.feedback_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    user_email text,
    user_name text,
    type text NOT NULL DEFAULT 'Feedback',
    message text NOT NULL,
    status text NOT NULL DEFAULT 'new',
    admin_response text,
    responded_at timestamptz,
    responded_by uuid,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.feedback_submissions ENABLE ROW LEVEL SECURITY;

-- Users can insert their own feedback
CREATE POLICY "Users can insert own feedback"
ON public.feedback_submissions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can read their own feedback (to see responses)
CREATE POLICY "Users can read own feedback"
ON public.feedback_submissions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admins can read all feedback
CREATE POLICY "Admins can read all feedback"
ON public.feedback_submissions FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admins can update feedback (respond)
CREATE POLICY "Admins can update feedback"
ON public.feedback_submissions FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 6. Create admin_messages table for in-app messaging
CREATE TABLE public.admin_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id uuid NOT NULL,
    to_user_id uuid NOT NULL,
    subject text,
    message text NOT NULL,
    is_read boolean DEFAULT false,
    feedback_id uuid REFERENCES public.feedback_submissions(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_messages ENABLE ROW LEVEL SECURITY;

-- Recipients can read their messages
CREATE POLICY "Users can read own messages"
ON public.admin_messages FOR SELECT
TO authenticated
USING (to_user_id = auth.uid());

-- Users can mark their messages as read
CREATE POLICY "Users can update own messages"
ON public.admin_messages FOR UPDATE
TO authenticated
USING (to_user_id = auth.uid());

-- Admins can read all messages
CREATE POLICY "Admins can read all messages"
ON public.admin_messages FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admins can send messages
CREATE POLICY "Admins can insert messages"
ON public.admin_messages FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Grant admin role to current user
INSERT INTO public.user_roles (user_id, role)
VALUES ('db6b077b-12ba-4d38-85c9-72cf2826373d', 'admin');
