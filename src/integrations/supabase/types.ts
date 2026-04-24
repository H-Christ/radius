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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string | null
          event_id: string | null
          id: string
          reason: string | null
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string | null
          event_id?: string | null
          id?: string
          reason?: string | null
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string | null
          event_id?: string | null
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blocks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_ledger: {
        Row: {
          action: string
          consent_type: string | null
          created_at: string | null
          entry_hash: string | null
          event_context: Json | null
          id: string
          ip_address: string | null
          participant_id: string
          policy_version: string | null
          prev_hash: string | null
          scopes: string[] | null
          status: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          consent_type?: string | null
          created_at?: string | null
          entry_hash?: string | null
          event_context?: Json | null
          id?: string
          ip_address?: string | null
          participant_id: string
          policy_version?: string | null
          prev_hash?: string | null
          scopes?: string[] | null
          status?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          consent_type?: string | null
          created_at?: string | null
          entry_hash?: string | null
          event_context?: Json | null
          id?: string
          ip_address?: string | null
          participant_id?: string
          policy_version?: string | null
          prev_hash?: string | null
          scopes?: string[] | null
          status?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      conversation_starters: {
        Row: {
          based_on_interest: string | null
          created_at: string | null
          id: string
          participant_id: string
          starter_text: string
        }
        Insert: {
          based_on_interest?: string | null
          created_at?: string | null
          id?: string
          participant_id: string
          starter_text: string
        }
        Update: {
          based_on_interest?: string | null
          created_at?: string | null
          id?: string
          participant_id?: string
          starter_text?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_starters_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "event_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      encounter_verifications: {
        Row: {
          created_at: string | null
          encounter_id: string
          id: string
          rssi_at_verification: number | null
          user_id: string
          verified_at: string
        }
        Insert: {
          created_at?: string | null
          encounter_id: string
          id?: string
          rssi_at_verification?: number | null
          user_id: string
          verified_at?: string
        }
        Update: {
          created_at?: string | null
          encounter_id?: string
          id?: string
          rssi_at_verification?: number | null
          user_id?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "encounter_verifications_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "proximity_encounters"
            referencedColumns: ["id"]
          },
        ]
      }
      event_analytics: {
        Row: {
          avg_proximity_to_first_view: number | null
          connections_made: number | null
          created_at: string | null
          cross_group_connections: number | null
          event_id: string
          generated_at: string | null
          id: string
          nps_score: number | null
          total_checked_in: number | null
          total_invited: number | null
          total_joined: number | null
          updated_at: string | null
        }
        Insert: {
          avg_proximity_to_first_view?: number | null
          connections_made?: number | null
          created_at?: string | null
          cross_group_connections?: number | null
          event_id: string
          generated_at?: string | null
          id?: string
          nps_score?: number | null
          total_checked_in?: number | null
          total_invited?: number | null
          total_joined?: number | null
          updated_at?: string | null
        }
        Update: {
          avg_proximity_to_first_view?: number | null
          connections_made?: number | null
          created_at?: string | null
          cross_group_connections?: number | null
          event_id?: string
          generated_at?: string | null
          id?: string
          nps_score?: number | null
          total_checked_in?: number | null
          total_invited?: number | null
          total_joined?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_analytics_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_participants: {
        Row: {
          checked_in_at: string | null
          consent_granted_at: string | null
          consent_revoked_at: string | null
          created_at: string | null
          event_id: string
          id: string
          intent: string | null
          is_visible: boolean | null
          last_proximity_at: string | null
          relation_to_couple:
            | Database["public"]["Enums"]["relation_type"]
            | null
          role: Database["public"]["Enums"]["app_role"] | null
          table_number: string | null
          updated_at: string | null
          user_id: string
          visibility_radius:
            | Database["public"]["Enums"]["visibility_radius"]
            | null
        }
        Insert: {
          checked_in_at?: string | null
          consent_granted_at?: string | null
          consent_revoked_at?: string | null
          created_at?: string | null
          event_id: string
          id?: string
          intent?: string | null
          is_visible?: boolean | null
          last_proximity_at?: string | null
          relation_to_couple?:
            | Database["public"]["Enums"]["relation_type"]
            | null
          role?: Database["public"]["Enums"]["app_role"] | null
          table_number?: string | null
          updated_at?: string | null
          user_id: string
          visibility_radius?:
            | Database["public"]["Enums"]["visibility_radius"]
            | null
        }
        Update: {
          checked_in_at?: string | null
          consent_granted_at?: string | null
          consent_revoked_at?: string | null
          created_at?: string | null
          event_id?: string
          id?: string
          intent?: string | null
          is_visible?: boolean | null
          last_proximity_at?: string | null
          relation_to_couple?:
            | Database["public"]["Enums"]["relation_type"]
            | null
          role?: Database["public"]["Enums"]["app_role"] | null
          table_number?: string | null
          updated_at?: string | null
          user_id?: string
          visibility_radius?:
            | Database["public"]["Enums"]["visibility_radius"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string | null
          date: string
          description: string | null
          end_date: string | null
          event_code: string | null
          event_type: Database["public"]["Enums"]["event_type"] | null
          host_id: string | null
          id: string
          is_active: boolean | null
          location_address: string | null
          location_lat: number | null
          location_lng: number | null
          name: string
          post_event_retention_hours: number | null
          qr_code_url: string | null
          require_encounter_verification: boolean | null
          share_url: string | null
          status: Database["public"]["Enums"]["event_status"] | null
          theme_config: Json | null
          updated_at: string | null
          venue: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          description?: string | null
          end_date?: string | null
          event_code?: string | null
          event_type?: Database["public"]["Enums"]["event_type"] | null
          host_id?: string | null
          id?: string
          is_active?: boolean | null
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          name: string
          post_event_retention_hours?: number | null
          qr_code_url?: string | null
          require_encounter_verification?: boolean | null
          share_url?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          theme_config?: Json | null
          updated_at?: string | null
          venue?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          description?: string | null
          end_date?: string | null
          event_code?: string | null
          event_type?: Database["public"]["Enums"]["event_type"] | null
          host_id?: string | null
          id?: string
          is_active?: boolean | null
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          name?: string
          post_event_retention_hours?: number | null
          qr_code_url?: string | null
          require_encounter_verification?: boolean | null
          share_url?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          theme_config?: Json | null
          updated_at?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      guests: {
        Row: {
          check_in_time: string | null
          created_at: string | null
          email: string | null
          event_id: string
          first_name: string | null
          id: string
          invite_channel: Database["public"]["Enums"]["invite_channel"] | null
          invite_message: string | null
          invite_status: Database["public"]["Enums"]["invite_status"] | null
          invited_at: string | null
          joined_at: string | null
          last_name: string | null
          notes: string | null
          phone: string | null
          source: Database["public"]["Enums"]["guest_source"]
          source_profile_id: string | null
          tags: string[] | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          check_in_time?: string | null
          created_at?: string | null
          email?: string | null
          event_id: string
          first_name?: string | null
          id?: string
          invite_channel?: Database["public"]["Enums"]["invite_channel"] | null
          invite_message?: string | null
          invite_status?: Database["public"]["Enums"]["invite_status"] | null
          invited_at?: string | null
          joined_at?: string | null
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          source?: Database["public"]["Enums"]["guest_source"]
          source_profile_id?: string | null
          tags?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          check_in_time?: string | null
          created_at?: string | null
          email?: string | null
          event_id?: string
          first_name?: string | null
          id?: string
          invite_channel?: Database["public"]["Enums"]["invite_channel"] | null
          invite_message?: string | null
          invite_status?: Database["public"]["Enums"]["invite_status"] | null
          invited_at?: string | null
          joined_at?: string | null
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          source?: Database["public"]["Enums"]["guest_source"]
          source_profile_id?: string | null
          tags?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      match_recommendations: {
        Row: {
          acted_on_at: string | null
          created_at: string | null
          event_id: string
          id: string
          match_reasons: Json | null
          outcome: string | null
          recommended_at: string
          source_user_id: string
          spark_score: number
          target_user_id: string
          viewed_at: string | null
        }
        Insert: {
          acted_on_at?: string | null
          created_at?: string | null
          event_id: string
          id?: string
          match_reasons?: Json | null
          outcome?: string | null
          recommended_at?: string
          source_user_id: string
          spark_score?: number
          target_user_id: string
          viewed_at?: string | null
        }
        Update: {
          acted_on_at?: string | null
          created_at?: string | null
          event_id?: string
          id?: string
          match_reasons?: Json | null
          outcome?: string | null
          recommended_at?: string
          source_user_id?: string
          spark_score?: number
          target_user_id?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_recommendations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      match_summaries: {
        Row: {
          computed_at: string
          event_id: string
          expires_at: string | null
          id: string
          match_score: number | null
          summary_text: string | null
          target_profile_version: number
          target_user_id: string
          viewer_profile_version: number
          viewer_user_id: string
        }
        Insert: {
          computed_at?: string
          event_id: string
          expires_at?: string | null
          id?: string
          match_score?: number | null
          summary_text?: string | null
          target_profile_version: number
          target_user_id: string
          viewer_profile_version: number
          viewer_user_id: string
        }
        Update: {
          computed_at?: string
          event_id?: string
          expires_at?: string | null
          id?: string
          match_score?: number | null
          summary_text?: string | null
          target_profile_version?: number
          target_user_id?: string
          viewer_profile_version?: number
          viewer_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_summaries_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      participant_locations: {
        Row: {
          accuracy: number | null
          event_id: string
          heading: number | null
          id: string
          latitude: number
          longitude: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          accuracy?: number | null
          event_id: string
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accuracy?: number | null
          event_id?: string
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "participant_locations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          display_name: string
          first_name: string | null
          id: string
          intent: string | null
          interests: string[] | null
          phonetic_name: string | null
          photo_url: string | null
          profile_version: number
          short_bio: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_name: string
          first_name?: string | null
          id: string
          intent?: string | null
          interests?: string[] | null
          phonetic_name?: string | null
          photo_url?: string | null
          profile_version?: number
          short_bio?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string
          first_name?: string | null
          id?: string
          intent?: string | null
          interests?: string[] | null
          phonetic_name?: string | null
          photo_url?: string | null
          profile_version?: number
          short_bio?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      proximity_encounters: {
        Row: {
          created_at: string | null
          distance_estimate_m: number | null
          ended_at: string | null
          event_id: string
          id: string
          rssi_avg: number | null
          started_at: string
          user_a_id: string
          user_b_id: string
          verification_expires_at: string | null
          verification_token: string | null
          verified_at: string | null
          verified_by_a: boolean | null
          verified_by_b: boolean | null
          zone_id: string | null
        }
        Insert: {
          created_at?: string | null
          distance_estimate_m?: number | null
          ended_at?: string | null
          event_id: string
          id?: string
          rssi_avg?: number | null
          started_at?: string
          user_a_id: string
          user_b_id: string
          verification_expires_at?: string | null
          verification_token?: string | null
          verified_at?: string | null
          verified_by_a?: boolean | null
          verified_by_b?: boolean | null
          zone_id?: string | null
        }
        Update: {
          created_at?: string | null
          distance_estimate_m?: number | null
          ended_at?: string | null
          event_id?: string
          id?: string
          rssi_avg?: number | null
          started_at?: string
          user_a_id?: string
          user_b_id?: string
          verification_expires_at?: string | null
          verification_token?: string | null
          verified_at?: string | null
          verified_by_a?: boolean | null
          verified_by_b?: boolean | null
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proximity_encounters_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proximity_encounters_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "venue_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_contacts: {
        Row: {
          created_at: string
          display_name: string
          event_id: string
          id: string
          intent: string | null
          interests: string[] | null
          notes: string | null
          saved_user_id: string
          short_bio: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          event_id: string
          id?: string
          intent?: string | null
          interests?: string[] | null
          notes?: string | null
          saved_user_id: string
          short_bio?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          event_id?: string
          id?: string
          intent?: string | null
          interests?: string[] | null
          notes?: string | null
          saved_user_id?: string
          short_bio?: string | null
          user_id?: string
        }
        Relationships: []
      }
      venue_zones: {
        Row: {
          created_at: string | null
          display_order: number | null
          event_id: string
          id: string
          zone_color: string | null
          zone_label: string | null
          zone_name: string
        }
        Insert: {
          created_at?: string | null
          display_order?: number | null
          event_id: string
          id?: string
          zone_color?: string | null
          zone_label?: string | null
          zone_name: string
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          event_id?: string
          id?: string
          zone_color?: string | null
          zone_label?: string | null
          zone_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_zones_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      visibility_settings: {
        Row: {
          created_at: string | null
          ghost_mode: boolean | null
          id: string
          participant_id: string
          respect_mode: boolean | null
          show_bio: boolean | null
          show_full_name: boolean | null
          show_interests: boolean | null
          show_photo: boolean | null
          show_relation: boolean | null
          show_table: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ghost_mode?: boolean | null
          id?: string
          participant_id: string
          respect_mode?: boolean | null
          show_bio?: boolean | null
          show_full_name?: boolean | null
          show_interests?: boolean | null
          show_photo?: boolean | null
          show_relation?: boolean | null
          show_table?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ghost_mode?: boolean | null
          id?: string
          participant_id?: string
          respect_mode?: boolean | null
          show_bio?: boolean | null
          show_full_name?: boolean | null
          show_interests?: boolean | null
          show_photo?: boolean | null
          show_relation?: boolean | null
          show_table?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visibility_settings_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: true
            referencedRelation: "event_participants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_join_active_event: { Args: { p_event_id: string }; Returns: boolean }
      can_view_profile_in_proximity: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      get_connection_velocity: { Args: { p_event_id: string }; Returns: Json }
      get_event_by_code: {
        Args: { p_code: string }
        Returns: {
          id: string
          is_active: boolean
          name: string
        }[]
      }
      get_event_consent_ledger: {
        Args: { p_event_id: string }
        Returns: {
          action: string
          consent_type: string
          created_at: string
          display_name: string
          entry_hash: string
          event_context: Json
          id: string
          prev_hash: string
          scopes: string[]
          status: string
          target_user_id: string
          user_id: string
        }[]
      }
      get_event_for_checkin: {
        Args: { p_event_id: string }
        Returns: {
          date: string
          event_type: string
          id: string
          is_active: boolean
          name: string
          venue: string
        }[]
      }
      get_proximity_density: {
        Args: { p_event_id: string; p_interval_minutes?: number }
        Returns: Json
      }
      get_spark_conversion: {
        Args: { p_event_id: string; p_min_score?: number }
        Returns: Json
      }
      get_visible_profiles_for_event: {
        Args: { p_event_id: string }
        Returns: {
          checked_in_at: string
          display_name: string
          first_name: string
          ghost_mode: boolean
          intent: string
          interests: string[]
          last_proximity_at: string
          participant_id: string
          phonetic_name: string
          photo_url: string
          relation_to_couple: string
          short_bio: string
          show_bio: boolean
          show_full_name: boolean
          show_interests: boolean
          show_photo: boolean
          show_relation: boolean
          show_table: boolean
          table_number: string
          user_id: string
        }[]
      }
      is_event_participant: {
        Args: { check_event_id: string }
        Returns: boolean
      }
      is_participant_visible: {
        Args: { p_participant_id: string }
        Returns: boolean
      }
      record_consent_event: {
        Args: {
          p_consent_type?: string
          p_event_context?: Json
          p_participant_id?: string
          p_policy_version?: string
          p_scopes?: string[]
          p_status?: string
          p_target_user_id?: string
          p_user_id: string
        }
        Returns: string
      }
      verify_consent_chain: {
        Args: { p_user_id?: string }
        Returns: {
          chain_intact: boolean
          total_entries: number
          valid_entries: number
        }[]
      }
      verify_encounter: {
        Args: { p_encounter_id: string; p_rssi?: number }
        Returns: Json
      }
      verify_event_consent_chain: {
        Args: { p_event_id: string }
        Returns: {
          chain_intact: boolean
          total_entries: number
          valid_entries: number
        }[]
      }
    }
    Enums: {
      app_role: "host" | "guest" | "admin"
      consent_status: "GRANTED" | "REVOKED"
      consent_type:
        | "PROXIMITY_TRACKING"
        | "PROFILE_SHARING"
        | "CONNECTION_REQUEST"
        | "EVENT_CHECKIN"
        | "PROFILE_VISIBILITY"
        | "PROXIMITY_DISCOVERY"
        | "DATA_EXPORT"
        | "ACCOUNT_DELETION"
      event_status: "draft" | "pre_event" | "live" | "wrapped" | "archived"
      event_type: "wedding" | "conference" | "social" | "custom"
      guest_source: "linkedin" | "instagram" | "facebook" | "csv" | "manual"
      invite_channel: "sms" | "email" | "in_app" | "link"
      invite_status:
        | "pending"
        | "sent"
        | "delivered"
        | "opened"
        | "downloaded"
        | "joined"
      relation_type:
        | "bride_side"
        | "groom_side"
        | "couple_friend"
        | "family"
        | "colleague"
        | "vendor"
        | "other"
      visibility_radius: "15ft" | "30ft"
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
      app_role: ["host", "guest", "admin"],
      consent_status: ["GRANTED", "REVOKED"],
      consent_type: [
        "PROXIMITY_TRACKING",
        "PROFILE_SHARING",
        "CONNECTION_REQUEST",
        "EVENT_CHECKIN",
        "PROFILE_VISIBILITY",
        "PROXIMITY_DISCOVERY",
        "DATA_EXPORT",
        "ACCOUNT_DELETION",
      ],
      event_status: ["draft", "pre_event", "live", "wrapped", "archived"],
      event_type: ["wedding", "conference", "social", "custom"],
      guest_source: ["linkedin", "instagram", "facebook", "csv", "manual"],
      invite_channel: ["sms", "email", "in_app", "link"],
      invite_status: [
        "pending",
        "sent",
        "delivered",
        "opened",
        "downloaded",
        "joined",
      ],
      relation_type: [
        "bride_side",
        "groom_side",
        "couple_friend",
        "family",
        "colleague",
        "vendor",
        "other",
      ],
      visibility_radius: ["15ft", "30ft"],
    },
  },
} as const
