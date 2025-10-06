export interface SavedRecord {
    id: string;
    name: string;
    count: number;
    timestamp: string;
}

export interface Event {
    id: string;
    name: string;
    currentCount: number;
    savedRecords: SavedRecord[];
    createdAt: string;
    updatedAt: string;
}

export type ViewMode = 'table' | 'cards'

// Team-based types
export interface Team {
    id: string;
    name: string;
    description?: string;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface TeamMember {
    id: string;
    team_id: string;
    user_id: string;
    role: 'admin' | 'collaborator';
    joined_at: string;
}

export interface EventRecord {
    id: string;
    event_id: string;
    count: number;
    recorded_by: string;
    notes?: string;
    timestamp: string;
}

export interface Invitation {
    id: string;
    team_id: string;
    email: string;
    role: 'admin' | 'collaborator';
    token: string;
    status: 'pending' | 'accepted' | 'expired' | 'cancelled';
    invited_by: string;
    expires_at: string;
    created_at: string;
}

export interface Notification {
    id: string;
    user_id: string;
    type: string;
    message: string;
    read: boolean;
    created_at: string;
}

export interface UserTeam {
    team_id: string;
    team_name: string;
    team_description?: string;
    user_role: 'admin' | 'collaborator';
    member_count: number;
}