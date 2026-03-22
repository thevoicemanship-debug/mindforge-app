export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_messages: {
        Row: {
          created_at: string
          feedback_id: string | null
          from_user_id: string
          id: string
          is_read: boolean | null
          message: string
          subject: string | null
          to_user_id: string
        }
        Insert: {
          created_at?: string
          feedback_id?: string | null
          from_user_id: string
          id?: string
          is_read?: boolean | null
          message: string
          subject?: string | null
          to_user_id: string
        }
        Update: {
          created_at?: string
          feedback_id?: string | null
          from_user_id?: string
          id?: string
          is_read?: boolean | null
          message?: string
          subject?: string | null
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_messages_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "feedback_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      cognitive_scores: {
        Row: {
          area: string
          id: string
          score: number
          updated_at: string
          user_id: string
        }
        Insert: {
          area: string
          id?: string
          score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          area?: string
          id?: string
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      diary_entries: {
        Row: {
          created_at: string
          entry_type: string
          exercise_id: string | null
          id: string
          journal_text: string
          meditation_id: string | null
          mood_after: string | null
          mood_before: string | null
          tags: string[] | null
          user_id: string
        }
        Insert: {
          created_at?: string
          entry_type?: string
          exercise_id?: string | null
          id?: string
          journal_text?: string
          meditation_id?: string | null
          mood_after?: string | null
          mood_before?: string | null
          tags?: string[] | null
          user_id: string
        }
        Update: {
          created_at?: string
          entry_type?: string
          exercise_id?: string | null
          id?: string
          journal_text?: string
          meditation_id?: string | null
          mood_after?: string | null
          mood_before?: string | null
          tags?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      emotion_checkins: {
        Row: {
          context: string | null
          created_at: string
          emotion: string
          exercise_completed: boolean | null
          id: string
          intensity: number
          post_exercise_emotion: string | null
          post_exercise_intensity: number | null
          recommended_exercise_id: string | null
          trigger_description: string | null
          user_id: string
        }
        Insert: {
          context?: string | null
          created_at?: string
          emotion: string
          exercise_completed?: boolean | null
          id?: string
          intensity?: number
          post_exercise_emotion?: string | null
          post_exercise_intensity?: number | null
          recommended_exercise_id?: string | null
          trigger_description?: string | null
          user_id: string
        }
        Update: {
          context?: string | null
          created_at?: string
          emotion?: string
          exercise_completed?: boolean | null
          id?: string
          intensity?: number
          post_exercise_emotion?: string | null
          post_exercise_intensity?: number | null
          recommended_exercise_id?: string | null
          trigger_description?: string | null
          user_id?: string
        }
        Relationships: []
      }
      exercise_results: {
        Row: {
          accuracy: number
          cognitive_area: string
          created_at: string
          difficulty_level: number | null
          exercise_id: string
          id: string
          score: number
          time_spent: number
          user_id: string
          variant_id: string
        }
        Insert: {
          accuracy?: number
          cognitive_area: string
          created_at?: string
          difficulty_level?: number | null
          exercise_id: string
          id?: string
          score?: number
          time_spent?: number
          user_id: string
          variant_id: string
        }
        Update: {
          accuracy?: number
          cognitive_area?: string
          created_at?: string
          difficulty_level?: number | null
          exercise_id?: string
          id?: string
          score?: number
          time_spent?: number
          user_id?: string
          variant_id?: string
        }
        Relationships: []
      }
      extended_profiles: {
        Row: {
          data_consent: boolean | null
          data_consent_date: string | null
          date_of_birth: string | null
          id: string
          kids_count: number | null
          kids_dob: Json | null
          occupation: string | null
          parents_status: string | null
          profile_completeness: number | null
          siblings_count: number | null
          updated_at: string
          user_id: string
          work_start_date: string | null
        }
        Insert: {
          data_consent?: boolean | null
          data_consent_date?: string | null
          date_of_birth?: string | null
          id?: string
          kids_count?: number | null
          kids_dob?: Json | null
          occupation?: string | null
          parents_status?: string | null
          profile_completeness?: number | null
          siblings_count?: number | null
          updated_at?: string
          user_id: string
          work_start_date?: string | null
        }
        Update: {
          data_consent?: boolean | null
          data_consent_date?: string | null
          date_of_birth?: string | null
          id?: string
          kids_count?: number | null
          kids_dob?: Json | null
          occupation?: string | null
          parents_status?: string | null
          profile_completeness?: number | null
          siblings_count?: number | null
          updated_at?: string
          user_id?: string
          work_start_date?: string | null
        }
        Relationships: []
      }
      feedback_submissions: {
        Row: {
          admin_response: string | null
          created_at: string
          id: string
          message: string
          responded_at: string | null
          responded_by: string | null
          status: string
          type: string
          user_email: string | null
          user_id: string
          user_name: string | null
        }
        Insert: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          type?: string
          user_email?: string | null
          user_id: string
          user_name?: string | null
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          type?: string
          user_email?: string | null
          user_id?: string
          user_name?: string | null
        }
        Relationships: []
      }
      leaderboard_scores: {
        Row: {
          daily_improvement: number
          display_name: string
          id: string
          mfi_score: number
          phase: string
          session_count: number
          updated_at: string
          user_id: string
          weekly_improvement: number
        }
        Insert: {
          daily_improvement?: number
          display_name?: string
          id?: string
          mfi_score?: number
          phase?: string
          session_count?: number
          updated_at?: string
          user_id: string
          weekly_improvement?: number
        }
        Update: {
          daily_improvement?: number
          display_name?: string
          id?: string
          mfi_score?: number
          phase?: string
          session_count?: number
          updated_at?: string
          user_id?: string
          weekly_improvement?: number
        }
        Relationships: []
      }
      meditation_sessions: {
        Row: {
          brainwave: string
          completed: boolean
          created_at: string
          duration_seconds: number
          id: string
          meditation_id: string
          session_type: string
          user_id: string
        }
        Insert: {
          brainwave?: string
          completed?: boolean
          created_at?: string
          duration_seconds?: number
          id?: string
          meditation_id: string
          session_type?: string
          user_id: string
        }
        Update: {
          brainwave?: string
          completed?: boolean
          created_at?: string
          duration_seconds?: number
          id?: string
          meditation_id?: string
          session_type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number
          age_group: string
          brain_dominance: string
          created_at: string
          gender: string
          id: string
          name: string
        }
        Insert: {
          age?: number
          age_group?: string
          brain_dominance?: string
          created_at?: string
          gender?: string
          id: string
          name?: string
        }
        Update: {
          age?: number
          age_group?: string
          brain_dominance?: string
          created_at?: string
          gender?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          id: string
          joined_at: string
          role: string
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          role?: string
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          description: string | null
          id: string
          invite_code: string | null
          max_members: number | null
          name: string
          owner_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          max_members?: number | null
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          max_members?: number | null
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          current_streak: number
          id: string
          last_active_date: string
          longest_streak: number
          updated_at: string
          user_id: string
          weekly_count: number
        }
        Insert: {
          current_streak?: number
          id?: string
          last_active_date?: string
          longest_streak?: number
          updated_at?: string
          user_id: string
          weekly_count?: number
        }
        Update: {
          current_streak?: number
          id?: string
          last_active_date?: string
          longest_streak?: number
          updated_at?: string
          user_id?: string
          weekly_count?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
