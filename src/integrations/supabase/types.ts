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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      caretaker_bookings: {
        Row: {
          caretaker_id: string
          client_id: string
          created_at: string
          hours: number
          id: string
          notes: string | null
          start_at: string
          status: string
        }
        Insert: {
          caretaker_id: string
          client_id: string
          created_at?: string
          hours?: number
          id?: string
          notes?: string | null
          start_at: string
          status?: string
        }
        Update: {
          caretaker_id?: string
          client_id?: string
          created_at?: string
          hours?: number
          id?: string
          notes?: string | null
          start_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "caretaker_bookings_caretaker_id_fkey"
            columns: ["caretaker_id"]
            isOneToOne: false
            referencedRelation: "caretakers"
            referencedColumns: ["id"]
          },
        ]
      }
      caretaker_reviews: {
        Row: {
          caretaker_id: string
          client_id: string
          comment: string | null
          created_at: string
          id: string
          rating: number
        }
        Insert: {
          caretaker_id: string
          client_id: string
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
        }
        Update: {
          caretaker_id?: string
          client_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "caretaker_reviews_caretaker_id_fkey"
            columns: ["caretaker_id"]
            isOneToOne: false
            referencedRelation: "caretakers"
            referencedColumns: ["id"]
          },
        ]
      }
      caretakers: {
        Row: {
          area: string | null
          available: boolean
          bad_reports: number
          bio: string | null
          city: string
          created_at: string
          experience_years: number | null
          hourly_rate: number
          id: string
          languages: string[] | null
          name: string
          phone: string
          photo_url: string | null
          rating_avg: number
          rating_count: number
          role: string
          suspended: boolean
          user_id: string | null
        }
        Insert: {
          area?: string | null
          available?: boolean
          bad_reports?: number
          bio?: string | null
          city: string
          created_at?: string
          experience_years?: number | null
          hourly_rate?: number
          id?: string
          languages?: string[] | null
          name: string
          phone: string
          photo_url?: string | null
          rating_avg?: number
          rating_count?: number
          role: string
          suspended?: boolean
          user_id?: string | null
        }
        Update: {
          area?: string | null
          available?: boolean
          bad_reports?: number
          bio?: string | null
          city?: string
          created_at?: string
          experience_years?: number | null
          hourly_rate?: number
          id?: string
          languages?: string[] | null
          name?: string
          phone?: string
          photo_url?: string | null
          rating_avg?: number
          rating_count?: number
          role?: string
          suspended?: boolean
          user_id?: string | null
        }
        Relationships: []
      }
      dashboard_layout: {
        Row: {
          updated_at: string
          user_id: string
          widgets: Json
        }
        Insert: {
          updated_at?: string
          user_id: string
          widgets?: Json
        }
        Update: {
          updated_at?: string
          user_id?: string
          widgets?: Json
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          id: string
          name: string
          phone: string
          relationship: string | null
          user_id: string
        }
        Insert: {
          id?: string
          name: string
          phone: string
          relationship?: string | null
          user_id: string
        }
        Update: {
          id?: string
          name?: string
          phone?: string
          relationship?: string | null
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          active: boolean
          created_at: string
          id: string
          period: string
          target: number
          type: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          period?: string
          target: number
          type: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          period?: string
          target?: number
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      habit_completions: {
        Row: {
          date: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          date?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          date?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      health_logs: {
        Row: {
          id: string
          logged_at: string
          note: string | null
          type: string
          unit: string | null
          user_id: string
          value: number
          value2: number | null
        }
        Insert: {
          id?: string
          logged_at?: string
          note?: string | null
          type: string
          unit?: string | null
          user_id: string
          value: number
          value2?: number | null
        }
        Update: {
          id?: string
          logged_at?: string
          note?: string | null
          type?: string
          unit?: string | null
          user_id?: string
          value?: number
          value2?: number | null
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          content: string
          id: string
          kind: string
          logged_at: string
          user_id: string
        }
        Insert: {
          content: string
          id?: string
          kind?: string
          logged_at?: string
          user_id: string
        }
        Update: {
          content?: string
          id?: string
          kind?: string
          logged_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          calories: number
          carbs: number | null
          fat: number | null
          id: string
          logged_at: string
          meal_type: string
          name: string
          protein: number | null
          user_id: string
        }
        Insert: {
          calories?: number
          carbs?: number | null
          fat?: number | null
          id?: string
          logged_at?: string
          meal_type: string
          name: string
          protein?: number | null
          user_id: string
        }
        Update: {
          calories?: number
          carbs?: number | null
          fat?: number | null
          id?: string
          logged_at?: string
          meal_type?: string
          name?: string
          protein?: number | null
          user_id?: string
        }
        Relationships: []
      }
      medications: {
        Row: {
          active: boolean
          dose: string | null
          id: string
          name: string
          schedule: string | null
          user_id: string
        }
        Insert: {
          active?: boolean
          dose?: string | null
          id?: string
          name: string
          schedule?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          dose?: string | null
          id?: string
          name?: string
          schedule?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mood_logs: {
        Row: {
          id: string
          logged_at: string
          mood: string
          note: string | null
          user_id: string
        }
        Insert: {
          id?: string
          logged_at?: string
          mood: string
          note?: string | null
          user_id: string
        }
        Update: {
          id?: string
          logged_at?: string
          mood?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      prayer_logs: {
        Row: {
          completed_at: string
          date: string
          id: string
          prayer: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          date?: string
          id?: string
          prayer: string
          user_id: string
        }
        Update: {
          completed_at?: string
          date?: string
          id?: string
          prayer?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          allergies: string | null
          avatar_url: string | null
          blood_group: string | null
          conditions: string | null
          created_at: string
          daily_calorie_goal: number
          daily_step_goal: number
          daily_water_goal_ml: number
          full_name: string | null
          gender: string | null
          goal: string | null
          height_cm: number | null
          id: string
          language: string
          prayer_enabled: boolean
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          age?: number | null
          allergies?: string | null
          avatar_url?: string | null
          blood_group?: string | null
          conditions?: string | null
          created_at?: string
          daily_calorie_goal?: number
          daily_step_goal?: number
          daily_water_goal_ml?: number
          full_name?: string | null
          gender?: string | null
          goal?: string | null
          height_cm?: number | null
          id: string
          language?: string
          prayer_enabled?: boolean
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          age?: number | null
          allergies?: string | null
          avatar_url?: string | null
          blood_group?: string | null
          conditions?: string | null
          created_at?: string
          daily_calorie_goal?: number
          daily_step_goal?: number
          daily_water_goal_ml?: number
          full_name?: string | null
          gender?: string | null
          goal?: string | null
          height_cm?: number | null
          id?: string
          language?: string
          prayer_enabled?: boolean
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: []
      }
      reminders: {
        Row: {
          active: boolean
          created_at: string
          id: string
          kind: string
          label: string
          time_of_day: string | null
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          kind: string
          label: string
          time_of_day?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          kind?: string
          label?: string
          time_of_day?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sleep_logs: {
        Row: {
          bedtime: string
          created_at: string
          id: string
          note: string | null
          quality: number | null
          user_id: string
          wake_time: string
        }
        Insert: {
          bedtime: string
          created_at?: string
          id?: string
          note?: string | null
          quality?: number | null
          user_id: string
          wake_time: string
        }
        Update: {
          bedtime?: string
          created_at?: string
          id?: string
          note?: string | null
          quality?: number | null
          user_id?: string
          wake_time?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          duration_min: number
          id: string
          started_at: string
          subject: string | null
          user_id: string
        }
        Insert: {
          duration_min: number
          id?: string
          started_at?: string
          subject?: string | null
          user_id: string
        }
        Update: {
          duration_min?: number
          id?: string
          started_at?: string
          subject?: string | null
          user_id?: string
        }
        Relationships: []
      }
      water_logs: {
        Row: {
          amount_ml: number
          id: string
          logged_at: string
          user_id: string
        }
        Insert: {
          amount_ml: number
          id?: string
          logged_at?: string
          user_id: string
        }
        Update: {
          amount_ml?: number
          id?: string
          logged_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
