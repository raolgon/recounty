import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
    }
})

// Database types
export type Database = {
    public: {
        Tables: {
            teams: {
                Row: {
                    id: string
                    name: string
                    description: string | null
                    created_by: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    description?: string | null
                    created_by: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    description?: string | null
                    created_by?: string
                    created_at?: string
                    updated_at?: string
                }
            }
            team_members: {
                Row: {
                    id: string
                    team_id: string
                    user_id: string
                    role: 'admin' | 'collaborator'
                    joined_at: string
                }
                Insert: {
                    id?: string
                    team_id: string
                    user_id: string
                    role: 'admin' | 'collaborator'
                    joined_at?: string
                }
                Update: {
                    id?: string
                    team_id?: string
                    user_id?: string
                    role?: 'admin' | 'collaborator'
                    joined_at?: string
                }
            }
            events: {
                Row: {
                    id: string
                    team_id: string
                    name: string
                    description: string | null
                    current_count: number
                    created_by: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    team_id: string
                    name: string
                    description?: string | null
                    current_count?: number
                    created_by: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    team_id?: string
                    name?: string
                    description?: string | null
                    current_count?: number
                    created_by?: string
                    created_at?: string
                    updated_at?: string
                }
            }
            event_records: {
                Row: {
                    id: string
                    event_id: string
                    count: number
                    recorded_by: string
                    notes: string | null
                    timestamp: string
                }
                Insert: {
                    id?: string
                    event_id: string
                    count: number
                    recorded_by: string
                    notes?: string | null
                    timestamp?: string
                }
                Update: {
                    id?: string
                    event_id?: string
                    count?: number
                    recorded_by?: string
                    notes?: string | null
                    timestamp?: string
                }
            }
            invitations: {
                Row: {
                    id: string
                    team_id: string
                    email: string
                    role: 'admin' | 'collaborator'
                    token: string
                    status: 'pending' | 'accepted' | 'expired' | 'cancelled'
                    invited_by: string
                    expires_at: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    team_id: string
                    email: string
                    role: 'admin' | 'collaborator'
                    token: string
                    status?: 'pending' | 'accepted' | 'expired' | 'cancelled'
                    invited_by: string
                    expires_at?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    team_id?: string
                    email?: string
                    role?: 'admin' | 'collaborator'
                    token?: string
                    status?: 'pending' | 'accepted' | 'expired' | 'cancelled'
                    invited_by?: string
                    expires_at?: string
                    created_at?: string
                }
            }
            notifications: {
                Row: {
                    id: string
                    user_id: string
                    type: string
                    message: string
                    read: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    type: string
                    message: string
                    read?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    type?: string
                    message?: string
                    read?: boolean
                    created_at?: string
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            accept_invitation: {
                Args: { invitation_token: string }
                Returns: { success: boolean; message: string }
            }
            get_user_teams: {
                Args: Record<PropertyKey, never>
                Returns: {
                    team_id: string
                    team_name: string
                    team_description: string | null
                    user_role: 'admin' | 'collaborator'
                    member_count: number
                }[]
            }
        }
        Enums: {
            [_ in never]: never
        }
    }
}