export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          username: string | null;
          avatar_url: string | null;
          default_content_platform:
            | "instagram"
            | "linkedin"
            | "youtube_shorts"
            | "tiktok";
          default_project_status:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          theme_preference: "dark" | "light" | "system";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          username?: string | null;
          avatar_url?: string | null;
          default_content_platform?:
            | "instagram"
            | "linkedin"
            | "youtube_shorts"
            | "tiktok";
          default_project_status?:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          theme_preference?: "dark" | "light" | "system";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          username?: string | null;
          avatar_url?: string | null;
          default_content_platform?:
            | "instagram"
            | "linkedin"
            | "youtube_shorts"
            | "tiktok";
          default_project_status?:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          theme_preference?: "dark" | "light" | "system";
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          slug: string | null;
          description: string | null;
          problem: string | null;
          solution: string | null;
          category: string | null;
          status:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          priority: "low" | "medium" | "high";
          github_url: string | null;
          live_demo_url: string | null;
          tech_stack: string[] | null;
          start_date: string | null;
          publish_date: string | null;
          progress: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          slug?: string | null;
          description?: string | null;
          problem?: string | null;
          solution?: string | null;
          category?: string | null;
          status?:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          priority?: "low" | "medium" | "high";
          github_url?: string | null;
          live_demo_url?: string | null;
          tech_stack?: string[] | null;
          start_date?: string | null;
          publish_date?: string | null;
          progress?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          slug?: string | null;
          description?: string | null;
          problem?: string | null;
          solution?: string | null;
          category?: string | null;
          status?:
            | "idea"
            | "planning"
            | "building"
            | "testing"
            | "published"
            | "archived";
          priority?: "low" | "medium" | "high";
          github_url?: string | null;
          live_demo_url?: string | null;
          tech_stack?: string[] | null;
          start_date?: string | null;
          publish_date?: string | null;
          progress?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      todos: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          title: string;
          description: string | null;
          completed: boolean;
          priority: "low" | "medium" | "high";
          due_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          title: string;
          description?: string | null;
          completed?: boolean;
          priority?: "low" | "medium" | "high";
          due_date?: string | null;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          completed?: boolean;
          priority?: "low" | "medium" | "high";
          due_date?: string | null;
        };
        Relationships: [];
      };
      readme_checklist_items: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          label: string;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          label: string;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          label?: string;
          completed?: boolean;
        };
        Relationships: [];
      };
      content_plans: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          platform: "instagram" | "linkedin" | "youtube_shorts" | "tiktok";
          content_type: "reel" | "carousel" | "post" | "story";
          hook: string | null;
          caption: string | null;
          hashtags: string | null;
          script: string | null;
          status: "idea" | "drafted" | "recorded" | "edited" | "published";
          publish_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          platform?: "instagram" | "linkedin" | "youtube_shorts" | "tiktok";
          content_type?: "reel" | "carousel" | "post" | "story";
          hook?: string | null;
          caption?: string | null;
          hashtags?: string | null;
          script?: string | null;
          status?: "idea" | "drafted" | "recorded" | "edited" | "published";
          publish_date?: string | null;
          created_at?: string;
        };
        Update: {
          platform?: "instagram" | "linkedin" | "youtube_shorts" | "tiktok";
          content_type?: "reel" | "carousel" | "post" | "story";
          hook?: string | null;
          caption?: string | null;
          hashtags?: string | null;
          script?: string | null;
          status?: "idea" | "drafted" | "recorded" | "edited" | "published";
          publish_date?: string | null;
        };
        Relationships: [];
      };
      library_notes: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          name: string;
          what_is_it: string | null;
          what_does_it_do: string | null;
          why_used: string | null;
          advantages: string | null;
          project_role: string | null;
          result: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          name: string;
          what_is_it?: string | null;
          what_does_it_do?: string | null;
          why_used?: string | null;
          advantages?: string | null;
          project_role?: string | null;
          result?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          what_is_it?: string | null;
          what_does_it_do?: string | null;
          why_used?: string | null;
          advantages?: string | null;
          project_role?: string | null;
          result?: string | null;
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          action: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          action: string;
          created_at?: string;
        };
        Update: {
          action?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<TableName extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][TableName]["Insert"];

export type TablesUpdate<TableName extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][TableName]["Update"];
