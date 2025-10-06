import React, { useState, useEffect } from 'react'
import { Minus, Plus, Save, RotateCcw, Users, Settings, LogOut, UserPlus } from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'
import AuthModal from '../components/AuthModal'
import { teamService, eventService, eventRecordService } from '../services/supabaseService'
import type { UserTeam } from '../types/types'
import Layout from '../components/Layout'
const TeamDashboard: React.FC = () => {
  const { user, loading, signOut, userTeams } = useAuth()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<UserTeam | null>(null)
  const [currentCount, setCurrentCount] = useState(0)
  const [eventName, setEventName] = useState('')
  const [events, setEvents] = useState<any[]>([])
  const [loadingEvents, setLoadingEvents] = useState(false)

  const MAX_COUNT = 999999999
  const countIncrement = currentCount < MAX_COUNT
  const countDecrement = currentCount > 0

  // Load events when team is selected
  useEffect(() => {
    if (selectedTeam) {
      loadEvents()
    }
  }, [selectedTeam])

  const loadEvents = async () => {
    if (!selectedTeam) return

    setLoadingEvents(true)
    try {
      const teamEvents = await eventService.getTeamEvents(selectedTeam.team_id)
      setEvents(teamEvents)
    } catch (error) {
      console.error('Error loading events:', error)
    } finally {
      setLoadingEvents(false)
    }
  }

  const increment = () => {
    if (countIncrement) {
      setCurrentCount(prev => Math.min(prev + 1, MAX_COUNT))
    }
  }

  const decrement = () => {
    if (countDecrement) {
      setCurrentCount(prev => Math.max(prev - 1, 0))
    }
  }

  const resetCounter = () => {
    setCurrentCount(0)
  }

  const saveCount = async () => {
    if (!selectedTeam || currentCount === 0) return

    try {
      await eventRecordService.createEventRecord(
        events[0]?.id || '', // Use first event or create one
        currentCount
      )
      setCurrentCount(0)
      await loadEvents() // Refresh events
    } catch (error) {
      console.error('Error saving count:', error)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      setSelectedTeam(null)
      setEvents([])
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Authentication Status */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-lg">Welcome, {user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="btn btn-sm btn-outline"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="btn btn-primary"
              >
                <UserPlus size={16} />
                Sign In / Sign Up
              </button>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <Users size={20} />
              <span className="font-semibold">Teams: {userTeams.length}</span>
            </div>
          )}
        </div>

        {/* Team Selection */}
        {user && userTeams.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Select Team</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userTeams.map((team) => (
                <div
                  key={team.team_id}
                  className={`card cursor-pointer transition-all ${
                    selectedTeam?.team_id === team.team_id
                      ? 'ring-2 ring-primary bg-primary/10'
                      : 'hover:shadow-lg'
                  }`}
                  onClick={() => setSelectedTeam(team)}
                >
                  <div className="card-body">
                    <h3 className="card-title">{team.team_name}</h3>
                    {team.team_description && (
                      <p className="text-sm text-gray-600">{team.team_description}</p>
                    )}
                    <div className="flex justify-between items-center mt-2">
                      <span className="badge badge-outline">
                        {team.user_role === 'admin' ? 'Admin' : 'Collaborator'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {team.member_count} members
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Counter Interface */}
        {selectedTeam ? (
          <div className="max-w-lg mx-auto">
            <div className="card bg-base-300 shadow-lg">
              <div className="card-body items-center text-center">
                <h1 className="text-3xl font-bold mb-2">
                  {selectedTeam.team_name}
                </h1>
                <p className="text-gray-600 mb-6">
                  {selectedTeam.user_role === 'admin' ? 'Admin' : 'Collaborator'}
                </p>

                <div className="stat mb-8">
                  <div className="stat-title text-2xl">
                    Current Count
                  </div>
                  <div className="stat-value text-6xl">
                    {currentCount.toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-4 mb-6">
                  <button
                    className={`btn btn-circle btn-xl ${countDecrement ? 'btn-info' : 'btn-disabled'}`}
                    onClick={decrement}
                    disabled={!countDecrement}
                  >
                    <Minus size={24} />
                  </button>
                  <button
                    className={`btn btn-circle btn-xl ${countIncrement ? 'btn-info' : 'btn-disabled'}`}
                    onClick={increment}
                    disabled={!countIncrement}
                  >
                    <Plus size={24} />
                  </button>
                </div>

                <div className="w-full mb-4">
                  <input
                    type="text"
                    placeholder="Event name (optional)"
                    className="input input-bordered w-full"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    maxLength={100}
                  />
                </div>

                <div className="flex gap-2 w-full">
                  <button
                    className={`btn flex-1 ${currentCount > 0 ? 'btn-success' : 'btn-disabled'}`}
                    onClick={saveCount}
                    disabled={currentCount === 0}
                  >
                    <Save size={16} />
                    Save Count
                  </button>
                  <button
                    className="btn btn-neutral"
                    onClick={resetCounter}
                    disabled={currentCount === 0}
                  >
                    <RotateCcw size={16} />
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Events List */}
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">Team Events</h2>
              {loadingEvents ? (
                <div className="flex justify-center">
                  <div className="loading loading-spinner"></div>
                </div>
              ) : events.length > 0 ? (
                <div className="grid gap-4">
                  {events.map((event) => (
                    <div key={event.id} className="card bg-base-100 shadow">
                      <div className="card-body">
                        <h3 className="card-title">{event.name}</h3>
                        <p className="text-sm text-gray-600">
                          Current count: {event.current_count.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(event.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500">
                  No events yet. Start counting to create your first event!
                </p>
              )}
            </div>
          </div>
        ) : user ? (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-bold mb-2">No Team Selected</h2>
            <p className="text-gray-600">
              Select a team from above to start counting attendees
            </p>
          </div>
        ) : (
          <div className="text-center py-12">
            <UserPlus size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-bold mb-2">Team Dashboard</h2>
            <p className="text-gray-600 mb-6">
              Sign in to access team-based event tracking with cloud sync
            </p>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="btn btn-primary btn-lg"
            >
              Get Started
            </button>
          </div>
        )}
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </Layout>
  )
}

export default TeamDashboard