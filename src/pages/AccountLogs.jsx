import React, { useState, useEffect } from 'react'
import {
    History,
    MapPin,
    Smartphone,
    Monitor,
    Clock,
    LogOut,
    ShieldCheck,
    Globe,
    Loader2,
    AlertCircle,
    User
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL } from '../config/api';


const AccountLogs = () => {
    const { user } = useAuth()
    const [loading, setLoading] = useState(true)
    const [logs, setLogs] = useState([])
    const [error, setError] = useState(null)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isLoggingOutAll, setIsLoggingOutAll] = useState(false)
    const [showAllLogs, setShowAllLogs] = useState(false)
    const { logout } = useAuth()

    const fetchLogs = async (showRefreshSpinner = false) => {
        if (showRefreshSpinner) setIsRefreshing(true)
        try {
            const token = user?.accessToken || localStorage.getItem('accessToken')
            if (!token) {
                setLoading(false)
                return
            }

            const response = await fetch(`${API_BASE_URL}/users/activity-logs`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                setLogs(data.data || [])
            } else {
                setError('Failed to load account activity logs')
            }
        } catch (err) {
            setError('Failed to load account activity logs')
        } finally {
            setLoading(false)
            setIsRefreshing(false)
        }
    }

    useEffect(() => {
        fetchLogs()
    }, [user])

    const handleLogoutAll = async () => {
        if (!window.confirm('Are you sure you want to sign out from all devices? This will end all your active sessions.')) {
            return
        }

        setIsLoggingOutAll(true)
        try {
            const token = user?.accessToken || localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/users/logout-all`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            })

            if (response.ok) {
                // Since tokenVersion has changed, current token is also invalid.
                // Log out from current session.
                logout()
                window.location.href = '/login'
            } else {
                alert('Failed to sign out from all devices. Please try again.')
            }
        } catch (err) {
            console.error('Logout all error:', err)
            alert('An error occurred. Please try again.')
        } finally {
            setIsLoggingOutAll(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        )
    }

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Account Logs</h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-1">Review your recent account activity and sign-in sessions</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-shadow">
                <div className="p-4 sm:p-6 border-b border-gray-50 bg-gray-50/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <History className="w-5 h-5 text-blue-600" />
                            </div>
                            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h2>
                        </div>
                        <button
                            onClick={handleLogoutAll}
                            disabled={isLoggingOutAll}
                            className="text-sm font-bold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                        >
                            {isLoggingOutAll ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Signing out...
                                </>
                            ) : (
                                'Sign out from all devices'
                            )}
                        </button>
                    </div>
                </div>

                <div className="divide-y divide-gray-100 relative min-h-[100px]">
                    {isRefreshing && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10 transition-all">
                            <div className="flex flex-col items-center gap-2">
                                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                <span className="text-xs font-bold text-blue-600 animate-pulse uppercase tracking-wider">Refreshing...</span>
                            </div>
                        </div>
                    )}
                    
                    {(showAllLogs ? logs : logs.slice(0, 10)).map((log) => {
                        const IconComponent = log.type === 'login' ? ShieldCheck :
                            log.type === 'password_change' ? History :
                                log.type === 'profile_update' ? User :
                                    log.status === 'warning' ? AlertCircle : History;

                        return (
                            <div key={log._id || log.id} className="p-5 hover:bg-gray-50/50 transition-colors group">
                                <div className="flex items-start space-x-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${log.status === 'success' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                                        }`}>
                                        <IconComponent className="w-5 h-5" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="text-sm font-bold text-gray-900">{log.action}</p>
                                            <div className="flex items-center text-xs text-gray-400 font-medium">
                                                <Clock className="w-3.5 h-3.5 mr-1" />
                                                {new Date(log.createdAt || log.timestamp).toLocaleString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                                            <div className="flex items-center text-xs text-gray-500 font-semibold">
                                                {(log.device || '').includes('iPhone') ? <Smartphone className="w-3.5 h-3.5 mr-1.5" /> : <Monitor className="w-3.5 h-3.5 mr-1.5" />}
                                                {log.device || 'Unknown Device'}
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500 font-semibold">
                                                <MapPin className="w-3.5 h-3.5 mr-1.5" />
                                                {log.location || 'Unknown Location'}
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500 font-semibold">
                                                <Globe className="w-3.5 h-3.5 mr-1.5" />
                                                IP: {log.ip || 'Unknown IP'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="hidden sm:flex items-center">
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${log.status === 'success'
                                            ? 'bg-green-50 text-green-600 border-green-100'
                                            : 'bg-orange-50 text-orange-600 border-orange-100'
                                            }`}>
                                            {log.status === 'success' ? 'Verified' : 'Flagged'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {!showAllLogs && logs.length > 10 && (
                    <div className="p-4 bg-gray-50/50 text-center">
                        <button
                            onClick={() => setShowAllLogs(true)}
                            className="text-sm font-bold text-blue-600 hover:underline flex items-center justify-center mx-auto gap-2"
                        >
                            Load more activity
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default AccountLogs
