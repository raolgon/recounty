import { supabase } from '../lib/supabase'
import type { Database } from '../lib/supabase'
import type {
    Team,
    TeamMember,
    EventRecord,
    Invitation,
    Notification,
    UserTeam
} from '../types/types'

// Team Services
export const teamService = {
    // Get all teams for the current user
    async getUserTeams(): Promise<UserTeam[]> {
        const { data, error } = await supabase.rpc('get_user_teams')
        if (error) throw error
        return data
    },

    // Create a new team
    async createTeam(name: string, description?: string): Promise<Team> {
        const { data, error } = await supabase
            .from('teams')
            .insert({
                name,
                description,
                created_by: (await supabase.auth.getUser()).data.user?.id
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Get team members
    async getTeamMembers(teamId: string): Promise<TeamMember[]> {
        const { data, error } = await supabase
            .from('team_members')
            .select('*')
            .eq('team_id', teamId)

        if (error) throw error
        return data
    },

    // Add member to team
    async addTeamMember(teamId: string, userId: string, role: 'admin' | 'collaborator'): Promise<TeamMember> {
        const { data, error } = await supabase
            .from('team_members')
            .insert({
                team_id: teamId,
                user_id: userId,
                role
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Remove member from team
    async removeTeamMember(teamMemberId: string): Promise<void> {
        const { error } = await supabase
            .from('team_members')
            .delete()
            .eq('id', teamMemberId)

        if (error) throw error
    },

    // Update member role
    async updateMemberRole(teamMemberId: string, role: 'admin' | 'collaborator'): Promise<TeamMember> {
        const { data, error } = await supabase
            .from('team_members')
            .update({ role })
            .eq('id', teamMemberId)
            .select()
            .single()

        if (error) throw error
        return data
    }
}

// Event Services
export const eventService = {
    // Get events for user's teams
    async getUserEvents(): Promise<Database['public']['Tables']['events']['Row'][]> {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error
        return data
    },

    // Get events for a specific team
    async getTeamEvents(teamId: string): Promise<Database['public']['Tables']['events']['Row'][]> {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .eq('team_id', teamId)
            .order('created_at', { ascending: false })

        if (error) throw error
        return data
    },

    // Create new event
    async createEvent(teamId: string, name: string, description?: string): Promise<Database['public']['Tables']['events']['Row']> {
        const { data, error } = await supabase
            .from('events')
            .insert({
                team_id: teamId,
                name,
                description,
                created_by: (await supabase.auth.getUser()).data.user?.id
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update event
    async updateEvent(eventId: string, updates: Partial<Database['public']['Tables']['events']['Update']>): Promise<Database['public']['Tables']['events']['Row']> {
        const { data, error } = await supabase
            .from('events')
            .update(updates)
            .eq('id', eventId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Delete event
    async deleteEvent(eventId: string): Promise<void> {
        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', eventId)

        if (error) throw error
    }
}

// Event Records Services
export const eventRecordService = {
    // Get records for an event
    async getEventRecords(eventId: string): Promise<EventRecord[]> {
        const { data, error } = await supabase
            .from('event_records')
            .select('*')
            .eq('event_id', eventId)
            .order('timestamp', { ascending: false })

        if (error) throw error
        return data
    },

    // Create event record
    async createEventRecord(eventId: string, count: number, notes?: string): Promise<EventRecord> {
        const { data, error } = await supabase
            .from('event_records')
            .insert({
                event_id: eventId,
                count,
                notes,
                recorded_by: (await supabase.auth.getUser()).data.user?.id
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update event record
    async updateEventRecord(recordId: string, updates: Partial<EventRecord>): Promise<EventRecord> {
        const { data, error } = await supabase
            .from('event_records')
            .update(updates)
            .eq('id', recordId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Delete event record
    async deleteEventRecord(recordId: string): Promise<void> {
        const { error } = await supabase
            .from('event_records')
            .delete()
            .eq('id', recordId)

        if (error) throw error
    }
}

// Invitation Services
export const invitationService = {
    // Get pending invitations for user's teams
    async getPendingInvitations(): Promise<Invitation[]> {
        const { data, error } = await supabase
            .from('invitations')
            .select('*')
            .eq('status', 'pending')
            .gt('expires_at', new Date().toISOString())

        if (error) throw error
        return data
    },

    // Create invitation
    async createInvitation(teamId: string, email: string, role: 'admin' | 'collaborator'): Promise<Invitation> {
        // Generate a secure token
        const token = crypto.randomUUID()

        const { data, error } = await supabase
            .from('invitations')
            .insert({
                team_id: teamId,
                email,
                role,
                token,
                invited_by: (await supabase.auth.getUser()).data.user?.id
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Accept invitation
    async acceptInvitation(token: string): Promise<{ success: boolean; message: string }> {
        const { data, error } = await supabase.rpc('accept_invitation', { invitation_token: token })
        if (error) throw error
        return data
    },

    // Cancel invitation
    async cancelInvitation(invitationId: string): Promise<void> {
        const { error } = await supabase
            .from('invitations')
            .update({ status: 'cancelled' })
            .eq('id', invitationId)

        if (error) throw error
    }
}

// Notification Services
export const notificationService = {
    // Get user notifications
    async getUserNotifications(): Promise<Notification[]> {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error
        return data
    },

    // Mark notification as read
    async markAsRead(notificationId: string): Promise<Notification> {
        const { data, error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('id', notificationId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Mark all notifications as read
    async markAllAsRead(): Promise<void> {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
            .eq('read', false)

        if (error) throw error
    }
}

// Real-time subscriptions
export const realtimeService = {
    // Subscribe to team changes
    subscribeToTeam(teamId: string, callback: (payload: any) => void) {
        return supabase
            .channel(`team_${teamId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'teams',
                filter: `id=eq.${teamId}`
            }, callback)
            .subscribe()
    },

    // Subscribe to team members changes
    subscribeToTeamMembers(teamId: string, callback: (payload: any) => void) {
        return supabase
            .channel(`team_members_${teamId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'team_members',
                filter: `team_id=eq.${teamId}`
            }, callback)
            .subscribe()
    },

    // Subscribe to events changes
    subscribeToEvents(teamId: string, callback: (payload: any) => void) {
        return supabase
            .channel(`events_${teamId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'events',
                filter: `team_id=eq.${teamId}`
            }, callback)
            .subscribe()
    },

    // Subscribe to event records changes
    subscribeToEventRecords(eventId: string, callback: (payload: any) => void) {
        return supabase
            .channel(`event_records_${eventId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'event_records',
                filter: `event_id=eq.${eventId}`
            }, callback)
            .subscribe()
    },

    // Subscribe to notifications
    subscribeToNotifications(callback: (payload: any) => void) {
        return supabase
            .channel('notifications')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications'
            }, callback)
            .subscribe()
    }
}