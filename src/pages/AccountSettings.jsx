import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
    User,
    Mail,
    Lock,
    Shield,
    Calendar,
    ChevronRight,
    CheckCircle2,
    Loader2,
    Settings,
    X,
    Eye,
    EyeOff,
    ArrowLeft,
    Copy,
    Check,
    Clock,
    RefreshCw
} from 'lucide-react'
import { API_BASE_URL } from '../config/api';


const AccountSettings = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [userProfile, setUserProfile] = useState(null)
    const [showPasswordModal, setShowPasswordModal] = useState(false)
    const [changePasswordStep, setChangePasswordStep] = useState(1)
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [sendingOtp, setSendingOtp] = useState(false)
    const [verifyingOtp, setVerifyingOtp] = useState(false)
    const [passwordError, setPasswordError] = useState('')
    const [resendTimer, setResendTimer] = useState(0)
    const [successMessage, setSuccessMessage] = useState('')
    const [showRecoveryModal, setShowRecoveryModal] = useState(false)
    const [recoveryEmail, setRecoveryEmail] = useState('')
    const [showDisable2FAModal, setShowDisable2FAModal] = useState(false)
    const [showEnable2FAModal, setShowEnable2FAModal] = useState(false)
    const [is2FAEnabled, setIs2FAEnabled] = useState(false)
    const [disable2FAStep, setDisable2FAStep] = useState(1)
    const [disable2FACode, setDisable2FACode] = useState('')
    const [disablePassword, setDisablePassword] = useState('')
    const [disableMethod, setDisableMethod] = useState('app')
    const [enableMethod, setEnableMethod] = useState('app')
    const [showMobileAuthSetupModal, setShowMobileAuthSetupModal] = useState(false)
    const [mobileAuthSetupStep, setMobileAuthSetupStep] = useState(1)
    const [showEmailAuthSetupModal, setShowEmailAuthSetupModal] = useState(false)
    const [emailAuthStep, setEmailAuthStep] = useState(1)
    const [mobileAuthCode, setMobileAuthCode] = useState(['', '', '', '', '', ''])
    const [qrCodeUrl, setQrCodeUrl] = useState('')
    const [generatedBackupCodes, setGeneratedBackupCodes] = useState([])
    const [loading2FA, setLoading2FA] = useState(false)
    const [setupToken, setSetupToken] = useState('')
    const [isCodesCopied, setIsCodesCopied] = useState(false)
    const [emailVerificationCode, setEmailVerificationCode] = useState('')
    const [show2FADetailsModal, setShow2FADetailsModal] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [emailVerifiedAtSetup, setEmailVerifiedAtSetup] = useState(false)
    const [passwordData, setPasswordData] = useState({
        newPassword: '',
        confirmPassword: ''
    })

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('accessToken') || user?.accessToken
                if (!token) {
                    setLoading(false)
                    return
                }

                const response = await fetch(`${API_BASE_URL}/users/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })

                if (response.ok) {
                    const data = await response.json()

                    // Robust check: profile data might be inside a 'user' or 'data' key
                    const profileData = data.user || data.data || data;
                    setUserProfile(profileData)

                    // Search for 2FA flag across all common backend field names
                    const rawVal = profileData.twoFactor?.enabled ??
                        profileData.two_factor?.enabled ??
                        profileData.twoFactorEnabled ??
                        profileData.is2FAEnabled ??
                        profileData.two_factor_enabled ??
                        profileData.twoFactor_enabled ??
                        profileData.twoFactor ??
                        profileData['2fa_enabled'] ??
                        profileData.is_2fa_enabled ??
                        false;

                    const isEnabled = rawVal === true || rawVal === 'true' || rawVal === 1 || rawVal === '1';
                    setIs2FAEnabled(isEnabled)
                }
            } catch (err) {
                // Ignore error
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    useEffect(() => {
        let interval
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer(prev => prev - 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [resendTimer])

    const handleSendOtp = async () => {
        try {
            setSendingOtp(true)
            setPasswordError('')
            const token = localStorage.getItem('accessToken')
            const email = userProfile?.email || user?.email

            const response = await fetch(`${API_BASE_URL}/users/send-change-password-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ email })
            })

            if (response.ok) {
                setChangePasswordStep(2)
                setResendTimer(60)
            } else {
                const data = await response.json()
                setPasswordError(data.message || 'Failed to send OTP')
            }
        } catch (err) {
            setPasswordError('Network error. Please try again.')
        } finally {
            setSendingOtp(false)
        }
    }

    const handleVerifyOtp = async () => {
        const otpString = otp.join('')
        if (otpString.length !== 6) {
            setPasswordError('Please enter a 6-digit OTP')
            return
        }

        try {
            setVerifyingOtp(true)
            setPasswordError('')
            const token = localStorage.getItem('accessToken')
            const email = userProfile?.email || user?.email

            const response = await fetch(`${API_BASE_URL}/users/verify-change-password-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ email, otp: otpString })
            })

            if (response.ok) {
                setChangePasswordStep(3)
            } else {
                const data = await response.json()
                setPasswordError(data.message || 'Invalid OTP')
            }
        } catch (err) {
            setPasswordError('Network error. Please try again.')
        } finally {
            setVerifyingOtp(false)
        }
    }

    const handleStart2FAAppSetup = async () => {
        if (enableMethod === 'email') {
            try {
                setLoading2FA(true);
                const token = localStorage.getItem('accessToken');
                const response = await fetch(`${API_BASE_URL}/2fa/setup-email`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setGeneratedBackupCodes(data.backup_codes || data.backupCodes || []);
                    setShowEnable2FAModal(false);
                    setShowEmailAuthSetupModal(true);

                    if (data.skipVerification || data.alreadyVerified) {
                        setEmailAuthStep(2);
                    } else {
                        setEmailAuthStep(1);
                    }

                    setEmailVerificationCode('');
                    return;
                } else {
                    const data = await response.json();
                    alert(data.message || 'Failed to initialize email verification');
                }
            } catch (err) {
                alert('A network error occurred. Please try again.');
            } finally {
                setLoading2FA(false);
            }
            return;
        }
        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}/2fa/setup`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();

                // Detect QR field from all likely candidates
                let qr = data.qr_code || data.qr_image || data.image || data.qrCode || data.qr || data.url || data.otpauth_url;

                if (qr && typeof qr === 'string') {
                    // Prefix with backend host if it's a relative path (e.g. /qrs/123.png)
                    if (qr.startsWith('/') && !qr.startsWith('data:')) {
                        const baseUrl = API_BASE_URL.replace('/api', '');
                        qr = `${baseUrl}${qr}`;
                    }
                    // Add data prefix if returned as raw base64 string
                    if (/^[A-Za-z0-9+/=]+$/.test(qr) && qr.length > 50) {
                        qr = `data:image/png;base64,${qr}`;
                    }
                }

                setQrCodeUrl(qr);
                setSetupToken(data.token || data.setupToken || '');
                setGeneratedBackupCodes(data.backup_codes || data.backupCodes || []); // Moved here
                setShowEnable2FAModal(false);
                setShowMobileAuthSetupModal(true);
                setMobileAuthSetupStep(1); // Start at Step 1 (numbered 2 in UI: Download App)
                setMobileAuthCode(['', '', '', '', '', '']);
            } else {
                const err = await response.json();
                alert(err.message || 'Failed to initialize 2FA setup');
            }
        } catch (err) {
            alert('A network error occurred. Please try again.');
        } finally {
            setLoading2FA(false);
        }
    };

    const handleVerifyEmail2FASetup = async () => {
        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken') || user?.accessToken;
            const response = await fetch(`${API_BASE_URL}/2fa/verify-setup-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    code: emailVerificationCode,
                    otp: emailVerificationCode
                })
            });

            if (response.ok) {
                const data = await response.json();
                setEmailVerifiedAtSetup(true);

                // Transition to backup codes step and store codes
                setTimeout(() => {
                    const codes = data.backup_codes || data.backupCodes || data.codes || [];
                    if (codes.length > 0) {
                        setGeneratedBackupCodes(codes);
                    }
                    setEmailAuthStep(2);
                    setEmailVerificationCode('');
                    setEmailVerifiedAtSetup(false);
                }, 1000);
            } else {
                const err = await response.json();
                alert(err.message || 'Invalid code. Please try again.');
            }
        } catch (err) {
            alert('Verification failed. Check your connection.');
        } finally {
            setLoading2FA(false);
        }
    };

    const handleVerify2FASetup = async () => {
        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}/2fa/verify-setup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    code: mobileAuthCode.join(''),
                    token: setupToken
                })
            });

            if (response.ok) {
                const data = await response.json();
                const codes = data.backup_codes || data.backupCodes || data.codes || [];
                if (codes.length > 0) {
                    setGeneratedBackupCodes(codes);
                }
                setMobileAuthCode(['', '', '', '', '', '']);
                setMobileAuthSetupStep(3); // Advance to backup codes step (numbered 4 in UI)
                setSuccessMessage('Authenticator app verified successfully.');
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                const err = await response.json();
                alert(err.message || 'Invalid code. Please try again.');
            }
        } catch (err) {
            alert('Verification failed. Check your connection.');
        } finally {
            setLoading2FA(false);
        }
    };

    const handleComplete2FASetup = async () => {
        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}/2fa/complete-setup`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                // Refresh profile to get persistent backend state
                const refreshResponse = await fetch(`${API_BASE_URL}/users/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (refreshResponse.ok) {
                    const data = await refreshResponse.json();
                    const profileData = data.user || data.data || data;
                    setUserProfile(profileData);

                    // Same robust check as fetchProfile
                    const rawVal = profileData.twoFactor?.enabled ??
                        profileData.two_factor?.enabled ??
                        profileData.twoFactorEnabled ??
                        profileData.is2FAEnabled ??
                        profileData.two_factor_enabled ??
                        profileData.twoFactor_enabled ??
                        profileData.twoFactor ??
                        profileData['2fa_enabled'] ??
                        profileData.is_2fa_enabled ??
                        false;

                    const isEnabled = rawVal === true || rawVal === 'true' || rawVal === 1 || rawVal === '1';
                    setIs2FAEnabled(isEnabled || true);
                } else {
                    setIs2FAEnabled(true);
                }

                setShowMobileAuthSetupModal(false);
                setShowEmailAuthSetupModal(false);
                setMobileAuthSetupStep(1);
                setEmailAuthStep(1);
                setSuccessMessage('Authentication enabled. Your account is now protected.');
                setTimeout(() => setSuccessMessage(''), 5000);
            } else {
                const err = await response.json();
                alert(err.message || 'Failed to complete 2FA activation');
            }
        } catch (err) {
        } finally {
            setLoading2FA(false);
        }
    };

    const handleDisable2FASubmit = async () => {
        if (!disable2FACode) return;

        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}/2fa/disable`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    code: disable2FACode,
                    password: disablePassword
                })
            });

            if (response.ok) {
                setIs2FAEnabled(false);
                setShowDisable2FAModal(false);
                setDisable2FAStep(1);
                setDisable2FACode('');
                setDisablePassword('');
                setQrCodeUrl('');
                setSetupToken('');
                setGeneratedBackupCodes([]);
                setSuccessMessage('Two-factor authentication has been disabled. A security alert has been sent to your email.');

                // Atomic logout and redirect as per security policy
                setTimeout(() => {
                    logout();
                    navigate('/login');
                }, 2000);
            } else {
                const err = await response.json();
                alert(err.message || 'Failed to disable 2FA. Verify your code and password.');
            }
        } catch (err) {
        } finally {
            setLoading2FA(false);
        }
    };

    const handleSendDisableOTP = async () => {
        try {
            setLoading2FA(true);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}/2fa/send-disable-otp`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setDisable2FAStep(3);
                setSuccessMessage('A verification code has been sent to your email.');
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to send verification code.');
            }
        } catch (err) {
            alert('Failed to send verification code. Please check your connection.');
        } finally {
            setLoading2FA(false);
        }
    };

    const handleCopyBackupCodes = () => {
        if (!generatedBackupCodes || generatedBackupCodes.length === 0) return;

        const codesText = generatedBackupCodes.join('\n');
        navigator.clipboard.writeText(codesText).then(() => {
            setIsCodesCopied(true);
            setTimeout(() => setIsCodesCopied(false), 2000);
        });
    };

    const handleUpdatePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('Passwords do not match')
            return
        }
        if (passwordData.newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters')
            return
        }

        try {
            setVerifyingOtp(true)
            setPasswordError('')
            const token = localStorage.getItem('accessToken')
            const email = userProfile?.email || user?.email

            const response = await fetch(`${API_BASE_URL}/users/change-password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password: passwordData.newPassword
                })
            })

            if (response.ok) {
                setSuccessMessage('Password updated successfully!')
                setShowPasswordModal(false)
                resetPasswordState()
                setTimeout(() => setSuccessMessage(''), 3000)
            } else {
                const data = await response.json()
                setPasswordError(data.message || 'Failed to update password')
            }
        } catch (err) {
            setPasswordError('Network error. Please try again.')
        } finally {
            setVerifyingOtp(false)
        }
    }

    const resetPasswordState = () => {
        setChangePasswordStep(1)
        setOtp(['', '', '', '', '', ''])
        setPasswordData({ newPassword: '', confirmPassword: '' })
        setPasswordError('')
    }

    const handleOtpChange = (index, value) => {
        if (value !== '' && isNaN(value)) return
        const newOtp = [...otp]
        newOtp[index] = value.substring(value.length - 1)
        setOtp(newOtp)
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus()
        }
    }

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus()
        }
    }

    const handleOtpChangeSetup = (index, value) => {
        if (value !== '' && isNaN(value)) return;
        const newCode = [...mobileAuthCode];
        newCode[index] = value.substring(value.length - 1);
        setMobileAuthCode(newCode);
        if (value && index < 5) {
            document.getElementById(`setup-otp-${index + 1}`)?.focus();
        }
    }

    const handleOtpKeyDownSetup = (index, e) => {
        if (e.key === 'Backspace' && !mobileAuthCode[index] && index > 0) {
            document.getElementById(`setup-otp-${index - 1}`)?.focus();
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
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Security</h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your account security and authentication preferences</p>
                </div>
            </div>

            {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center mb-6 animate-in slide-in-from-top-2">
                    <CheckCircle2 className="w-5 h-5 mr-3" />
                    <span className="font-medium">{successMessage}</span>
                </div>
            )}

            {/* Small Global 2FA Warning Banner */}
            {userProfile && !is2FAEnabled && (
                <div className="px-4 py-2 bg-amber-50/80 rounded-xl border border-amber-100/60 shadow-sm animate-in fade-in slide-in-from-top-1 mb-6 flex items-center space-x-3">
                    <div className="p-1.5 bg-amber-100/50 rounded-lg shrink-0">
                        <Shield className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <p className="text-amber-800 text-[11px] font-bold leading-none">
                        <span className="opacity-75">Account Security:</span> Two-factor authentication is currently <span className="uppercase text-amber-900 underline decoration-amber-400/50 underline-offset-2">disabled</span>. We recommend enabling it to secure your account.
                    </p>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-shadow">
                <div className="p-4 sm:p-6 border-b border-gray-50 bg-gray-50/30">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <h2 className="text-base sm:text-lg font-semibold text-gray-900">Login & Security</h2>
                    </div>
                </div>

                <div className="divide-y divide-gray-100">
                    {/* Email */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-5 gap-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                <Mail className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Primary Email</p>
                                <p className="text-gray-900 font-semibold">{userProfile?.email || 'Not set'}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            {(userProfile?.isVerified || userProfile?.verified || userProfile?.isEmailVerified || userProfile?.email_verified || localStorage.getItem('emailVerified') === 'true') && (
                                <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-md uppercase border border-green-100">Verified</span>
                            )}
                        </div>
                    </div>

                    {/* Recovery Email
                    <div
                        onClick={() => setShowRecoveryModal(true)}
                        className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-5 hover:bg-gray-50/50 transition-colors group cursor-pointer gap-4"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                                <Mail className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Recovery Email</p>
                                <p className="text-gray-900 font-semibold">{userProfile?.recoveryEmail || 'Not specified'}</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-400 transition-colors" />
                    </div>
                    */}

                    {/* Change Password */}
                    <div
                        onClick={() => setShowPasswordModal(true)}
                        className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-5 hover:bg-gray-50/50 transition-colors group cursor-pointer gap-4"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                                <Lock className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Account Password</p>
                                <p className="text-gray-600 font-medium tracking-tighter">••••••••••••••••</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-400 transition-colors" />
                    </div>

                    {/* 2FA */}
                    <div
                        onClick={() => {
                            if (is2FAEnabled) {
                                setShow2FADetailsModal(true);
                            } else {
                                setShowEnable2FAModal(true);
                            }
                        }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-5 hover:bg-gray-50/50 transition-colors group cursor-pointer gap-4"
                    >
                        <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${is2FAEnabled ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                                <Shield className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Two-Factor Authentication</p>
                                <div className="flex items-center space-x-2">
                                    {is2FAEnabled ? (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                            <span className="text-green-600 font-bold text-xs uppercase tracking-tight">Enabled</span>
                                        </>
                                    ) : (
                                        <>
                                            <X className="w-3.5 h-3.5 text-red-500" />
                                            <span className="text-red-500 font-bold text-xs uppercase tracking-tight">Disabled</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (is2FAEnabled) {
                                        setDisable2FAStep(1);
                                        setShowDisable2FAModal(true);
                                    } else {
                                        setShowEnable2FAModal(true);
                                    }
                                }}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${is2FAEnabled
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                {is2FAEnabled ? 'Disable' : 'Enable'}
                            </button>
                            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-400 transition-colors" />
                        </div>
                    </div>

                    {/* Member Since */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-5 bg-gray-50/50 gap-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Member Registration Date</p>
                                <p className="text-gray-900 font-bold">
                                    {(userProfile?.createdAt || userProfile?.registrationDate || user?.createdAt)
                                        ? new Date(userProfile?.createdAt || userProfile?.registrationDate || user?.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                                        : 'Not Available'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Recovery Email Modal */}
            {
                showRecoveryModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-[1.5rem] w-full max-w-lg shadow-2xl p-8 animate-in zoom-in-95 duration-300">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Add Recovery Email Address</h2>
                            <p className="text-sm text-gray-500 mb-6 font-medium leading-relaxed text-left">Enter a backup email for recovery, different from your primary email</p>

                            <div className="mb-6">
                                <input
                                    type="email"
                                    value={recoveryEmail}
                                    onChange={(e) => setRecoveryEmail(e.target.value)}
                                    placeholder="Recovery email address"
                                    className="w-full px-5 py-3.5 border-2 border-gray-100 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-base font-medium"
                                />
                            </div>

                            <div className="flex items-center justify-end space-x-3">
                                <button
                                    onClick={() => setShowRecoveryModal(false)}
                                    className="px-6 py-3 bg-gray-50 text-gray-500 rounded-xl font-bold hover:bg-gray-100 transition-all active:scale-[0.98]"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        setSuccessMessage('Recovery email updated!')
                                        setShowRecoveryModal(false)
                                        setTimeout(() => setSuccessMessage(''), 3000)
                                    }}
                                    className="px-8 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-all active:scale-[0.98] shadow-lg shadow-blue-100"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Disable 2FA Modal */}
            {
                showDisable2FAModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl p-4 sm:px-8 sm:py-5 animate-in fade-in zoom-in-95 duration-300">
                            {disable2FAStep > 1 && (
                                <button
                                    onClick={() => setDisable2FAStep(prev => prev - 1)}
                                    className="flex items-center text-[#6c727f] hover:text-[#1a1a1a] transition-colors mb-4 text-[12px] font-bold group"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                                    Back to {disable2FAStep === 2 ? 'warning' : 'options'}
                                </button>
                            )}

                            <h2 className="text-base sm:text-lg font-bold text-[#1a1a1a] mb-3 tracking-tight text-left">
                                Disable Authentication
                            </h2>

                            {disable2FAStep === 1 ? (
                                <>
                                    <div className="mb-4 p-4 bg-amber-50 rounded-xl border border-amber-100 shadow-sm shadow-amber-50/50">
                                        <div className="flex items-start space-x-2">
                                            <Shield className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                                            <p className="text-amber-800 text-[13px] leading-relaxed font-medium">
                                                <span className="font-bold">Warning:</span> Disabling 2FA will instantly log you out from all devices. You will need to log in again using your password.
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-[#6c727f] mb-5 text-[14px] font-normal text-left leading-relaxed max-w-2xl">
                                        Are you sure you want to proceed with disabling your secondary security layer?
                                    </p>
                                    <div className="flex items-center justify-end space-x-4 text-sm mt-2">
                                        <button onClick={() => setShowDisable2FAModal(false)} className="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-all active:scale-[0.98]">Cancel</button>
                                        <button onClick={() => setDisable2FAStep(2)} className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-sm shadow-blue-100 transition-all active:scale-[0.98]">Disable</button>
                                    </div>
                                </>
                            ) : disable2FAStep === 2 ? (
                                <>
                                    <p className="text-[#6c727f] mb-8 text-sm font-normal text-left">Choose your preferred disabling method</p>
                                    <div className="space-y-4 mb-10">
                                        <label onClick={() => setDisableMethod('app')} className="flex items-center space-x-4 cursor-pointer select-none group">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${disableMethod === 'app' ? 'border-[#5e41e2]' : 'border-[#d1d5db]'}`}>
                                                {disableMethod === 'app' && <div className="w-2.5 h-2.5 bg-[#5e41e2] rounded-full" />}
                                            </div>
                                            <span className={`text-[15px] font-semibold ${disableMethod === 'app' ? 'text-[#1a1a1a]' : 'text-[#4b5563]'}`}>
                                                {(userProfile?.twoFactor?.method === 'email' || userProfile?.twoFactorMethod === 'email' || userProfile?.twoFactor?.type === 'email')
                                                    ? 'Enter verification from email'
                                                    : 'Enter code from application'}
                                            </span>
                                        </label>
                                        <label onClick={() => setDisableMethod('backup')} className="flex items-center space-x-4 cursor-pointer select-none group">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${disableMethod === 'backup' ? 'border-[#5e41e2]' : 'border-[#d1d5db]'}`}>
                                                {disableMethod === 'backup' && <div className="w-2.5 h-2.5 bg-[#5e41e2] rounded-full" />}
                                            </div>
                                            <span className={`text-[15px] font-semibold ${disableMethod === 'backup' ? 'text-[#1a1a1a]' : 'text-[#4b5563]'}`}>Enter generated backup code</span>
                                        </label>
                                    </div>
                                    <div className="flex items-center justify-end space-x-4 text-sm">
                                        <button onClick={() => setShowDisable2FAModal(false)} className="px-6 py-2.5 bg-gray-50 text-gray-500 rounded-xl font-bold hover:bg-gray-100 transition-all flex items-center shadow-sm">Cancel</button>
                                        <button
                                            onClick={() => {
                                                const isEmailMethod = userProfile?.twoFactor?.method === 'email' || userProfile?.twoFactorMethod === 'email' || userProfile?.twoFactor?.type === 'email';
                                                if (isEmailMethod && disableMethod === 'app') {
                                                    handleSendDisableOTP();
                                                } else {
                                                    setDisable2FAStep(3);
                                                }
                                            }}
                                            disabled={loading2FA}
                                            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center min-w-[180px] shadow-md shadow-blue-100 disabled:opacity-70"
                                        >
                                            {loading2FA ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                "Continue"
                                            )}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="text-[#6c727f] mb-4 text-[13px] font-normal text-left leading-relaxed">
                                        {(userProfile?.twoFactor?.method === 'email' || userProfile?.twoFactorMethod === 'email')
                                            ? `Enter the verification code sent to ${userProfile?.email || 'your email'}.`
                                            : 'Enter the 6-digit code from your authenticator app.'}
                                    </p>
                                    <div className="space-y-3 mb-5">
                                        <div className="flex flex-col space-y-1.5">
                                            <label className="text-[13px] font-bold text-gray-700 ml-1">Account Password</label>
                                            <input
                                                type="password"
                                                placeholder="Enter your password"
                                                value={disablePassword}
                                                onChange={(e) => setDisablePassword(e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-medium text-[13px] text-gray-900"
                                            />
                                        </div>
                                        <div className="flex flex-col space-y-1.5">
                                            <label className="text-[12px] font-bold text-gray-700 ml-1">
                                                {disableMethod === 'backup' ? 'Backup Code' : 'Authentication Code'}
                                            </label>
                                            <input
                                                type="text"
                                                maxLength={disableMethod === 'backup' ? 8 : 6}
                                                placeholder={disableMethod === 'backup' ? 'Enter backup code' : 'Enter 6-digit code'}
                                                value={disable2FACode}
                                                onChange={(e) => {
                                                    const regex = disableMethod === 'backup' ? /[^0-9a-fA-F]/g : /[^0-9]/g;
                                                    const rawValue = e.target.value.replace(regex, '').toUpperCase();
                                                    setDisable2FACode(rawValue);
                                                }}
                                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-medium text-[13px] text-gray-900 uppercase"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-end space-x-4 text-sm">
                                        <button onClick={() => setShowDisable2FAModal(false)} className="px-6 py-2.5 bg-gray-50 text-gray-500 rounded-xl font-bold hover:bg-gray-100 transition-all flex items-center shadow-sm">Cancel</button>
                                        <button
                                            onClick={handleDisable2FASubmit}
                                            disabled={loading2FA || (disableMethod === 'backup' ? disable2FACode.length !== 8 : disable2FACode.length !== 6)}
                                            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 flex items-center justify-center min-w-[120px] shadow-xl shadow-blue-100 disabled:opacity-50 transition-all"
                                        >
                                            {loading2FA ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                "Disable"
                                            )}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Enable 2FA Selection Modal */}
            {/* Same... */}

            {/* Add Email Authentication Setup Modal */}
            {
                showEmailAuthSetupModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-[1.5rem] w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                            {/* Header */}
                            <div className="p-3 sm:p-4 border-b border-gray-50 flex items-center relative">
                                <button
                                    onClick={() => {
                                        setShowEmailAuthSetupModal(false);
                                        setShowEnable2FAModal(true);
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors absolute left-4"
                                >
                                    <ArrowLeft className="w-4.5 h-4.5 text-gray-600" />
                                </button>
                                <h2 className="text-lg font-bold text-gray-900 mx-auto">Add Email Authentication</h2>
                            </div>

                            <div className="p-4 sm:p-5 space-y-2">
                                {/* Step 1: Verification Code */}
                                <div className={`rounded-xl border transition-all duration-300 ${emailAuthStep === 1 ? 'border-blue-600/20 bg-blue-50/5 shadow-sm' : 'border-gray-100 bg-gray-50/10'}`}>
                                    <div className="p-4 flex items-center space-x-4">
                                        <span className={`text-[13px] font-black w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${emailAuthStep === 1 ? 'bg-blue-600 text-white' : 'bg-green-500 text-white'}`}>
                                            {emailAuthStep > 1 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '1'}
                                        </span>
                                        <p className="text-[13px] font-bold text-gray-800">Verify your email address</p>
                                    </div>
                                    {emailAuthStep === 1 && (
                                        <div className="px-14 pb-6 animate-in slide-in-from-top-2 duration-300">
                                            <div className="mb-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                                <p className="text-[12px] text-blue-700 font-bold leading-relaxed">
                                                    You have enabled two factor authentication via email. You will receive a 6-digit verification code on your registered email:
                                                    <span className="mt-1 text-[14px] text-blue-800 font-extrabold flex items-center gap-1.5">
                                                        {userProfile?.email || user?.email}
                                                        {emailVerifiedAtSetup && (
                                                            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center animate-in zoom-in duration-300 shadow-sm shadow-green-200">
                                                                <Check className="w-2.5 h-2.5 text-white stroke-[4]" />
                                                            </div>
                                                        )}
                                                    </span>
                                                </p>
                                                {!emailVerifiedAtSetup && (
                                                    <div className="mt-2.5 pt-2.5 border-t border-blue-100/50 flex items-center text-[10px] text-blue-500 font-bold uppercase tracking-widest">
                                                        <Clock className="w-3 h-3 mr-1.5" />
                                                        OTP is only valid for 10mins
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-gray-500 mb-3 font-medium">
                                                Please enter the code below to complete the setup process and secure your account.
                                            </p>
                                            <div className="mb-4">
                                                <input
                                                    type="text"
                                                    maxLength={6}
                                                    placeholder="Enter 6-digit code"
                                                    value={emailVerificationCode}
                                                    onChange={(e) => {
                                                        const value = e.target.value.replace(/[^0-9]/g, '');
                                                        setEmailVerificationCode(value);
                                                    }}
                                                    className="w-full px-5 py-3 bg-white border-2 border-gray-100 rounded-xl outline-none focus:ring-4 focus:ring-blue-50/50 focus:border-blue-500 text-sm font-bold transition-all placeholder:text-gray-300"
                                                />
                                            </div>
                                            <div className="flex items-center justify-end space-x-3">
                                                <button
                                                    onClick={() => setShowEmailAuthSetupModal(false)}
                                                    className="px-6 py-2 bg-gray-50 text-gray-500 rounded-lg font-bold text-xs hover:bg-gray-100 transition-all active:scale-[0.98]"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleVerifyEmail2FASetup}
                                                    disabled={emailVerificationCode.length !== 6 || loading2FA}
                                                    className={`px-8 py-2.5 rounded-xl font-bold text-xs transition-all font-black uppercase tracking-widest flex items-center justify-center min-w-[150px] ${emailVerificationCode.length === 6 && !loading2FA ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-[0.98]' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                                                >
                                                    {loading2FA ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        "Verify Code"
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Step 2: Backup Codes */}
                                <div className={`rounded-xl border transition-all duration-300 ${emailAuthStep === 2 ? 'border-blue-600/20 bg-blue-50/5 shadow-sm' : 'border-gray-100 bg-gray-50/10'}`}>
                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <span className={`text-[13px] font-black w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${emailAuthStep === 2 ? 'bg-blue-600 text-white' : 'text-gray-400 bg-gray-50 border border-gray-100'}`}>2</span>
                                            <p className="text-[13px] font-bold text-gray-800">Save your backup codes</p>
                                        </div>
                                        {emailAuthStep === 2 && generatedBackupCodes?.length > 0 && (
                                            <button
                                                onClick={handleCopyBackupCodes}
                                                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all active:scale-95 group border border-blue-100/50"
                                            >
                                                {isCodesCopied ? (
                                                    <Check className="w-3.5 h-3.5" />
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                                                )}
                                                <span className="text-[10px] font-bold uppercase tracking-wider">{isCodesCopied ? 'Copied' : 'Copy All'}</span>
                                            </button>
                                        )}
                                    </div>
                                    {emailAuthStep === 2 && (
                                        <div className="px-14 pb-8 animate-in slide-in-from-top-2 duration-300">
                                            <p className="text-[11px] text-gray-500 mb-3 font-medium leading-relaxed">
                                                Please save these backup codes in a secure place. If you lose access to your email, these codes will be the <span className="text-red-500 font-bold">only way</span> to recover your account.
                                            </p>
                                            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-4">
                                                <p className="text-[11px] text-amber-800 font-semibold leading-relaxed">
                                                    ⚠️ Important: Save these codes securely. Each code can only be used <span className="font-black">once</span>. To generate new backup codes, you'll need to disable and re-enable 2FA.
                                                </p>
                                            </div>
                                            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-6 max-h-[140px] overflow-y-auto">
                                                <div className="grid grid-cols-2 gap-3">
                                                    {generatedBackupCodes?.length > 0 ? (
                                                        generatedBackupCodes.map((bc, idx) => (
                                                            <div key={idx} className="bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm flex items-center justify-center">
                                                                <span className="text-[11px] font-mono font-black text-gray-700 tracking-[0.1em]">{bc}</span>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="col-span-2 flex flex-col items-center py-4">
                                                            <Loader2 className="w-5 h-5 text-blue-400 animate-spin mb-2" />
                                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Generating codes...</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                onClick={handleComplete2FASetup}
                                                disabled={loading2FA}
                                                className="w-full py-4 bg-green-600 text-white rounded-xl font-bold text-[13px] hover:bg-green-700 transition-all font-black uppercase tracking-[0.15em] active:scale-[0.98] flex items-center justify-center shadow-lg shadow-green-100"
                                            >
                                                {loading2FA ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    "Complete Setup"
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
            {
                showMobileAuthSetupModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-[1.25rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                            {/* Header */}
                            <div className="p-3 sm:p-4 border-b border-gray-50 flex items-center relative">
                                <button
                                    onClick={() => {
                                        setShowMobileAuthSetupModal(false);
                                        setShowEnable2FAModal(true);
                                        setMobileAuthCode('');
                                    }}
                                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors absolute left-4"
                                >
                                    <ArrowLeft className="w-4 h-4 text-gray-600" />
                                </button>
                                <h2 className="text-base font-bold text-gray-900 mx-auto">Add Mobile Authentication</h2>
                            </div>

                            <div className="p-4 sm:p-5 space-y-2">
                                {/* Step 2: Download App */}
                                <div className={`rounded-xl border transition-all duration-300 ${mobileAuthSetupStep === 1 ? 'border-blue-600/20 bg-blue-50/5 shadow-sm' : 'border-gray-100 bg-gray-50/10'}`}>
                                    <div className="p-4 flex items-center space-x-4">
                                        <span className={`text-[13px] font-black w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${mobileAuthSetupStep === 1 ? 'bg-blue-600 text-white' : 'text-gray-400 bg-gray-50 border border-gray-100'}`}>1</span>
                                        <p className="text-[13px] font-bold text-gray-800">Download mobile authentication app for 2FA</p>
                                    </div>
                                    {mobileAuthSetupStep === 1 && (
                                        <div className="px-14 pb-6 animate-in slide-in-from-top-2 duration-300">
                                            <p className="text-[11px] text-[#6c727f] leading-relaxed mb-4">
                                                Install an authenticator app like <span className="text-blue-600 font-bold">Google Authenticator</span>, <span className="text-blue-600 font-bold">Authy</span>, or <span className="text-blue-600 font-bold">Microsoft Authenticator</span> from your app store.
                                            </p>
                                            <button
                                                onClick={() => setMobileAuthSetupStep(2)}
                                                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold text-[11px] hover:bg-blue-700 transition-all active:scale-95 shadow-sm"
                                            >
                                                I've installed the app
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Step 3: Scan QR + Enter Code */}
                                <div className={`rounded-xl border transition-all duration-300 ${mobileAuthSetupStep === 2 ? 'border-blue-600/20 bg-blue-50/5 shadow-sm' : 'border-gray-100 bg-gray-50/10'}`}>
                                    <div className="p-4 flex items-center space-x-4">
                                        <span className={`text-[13px] font-black w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${mobileAuthSetupStep >= 2 ? (mobileAuthSetupStep > 2 ? 'bg-green-500 text-white' : 'bg-blue-600 text-white') : 'text-gray-400 bg-gray-50 border border-gray-100'}`}>
                                            {mobileAuthSetupStep > 2 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '2'}
                                        </span>
                                        <p className="text-[13px] font-bold text-gray-800">Scan the QR code to connect your account</p>
                                    </div>
                                    {mobileAuthSetupStep === 2 && (
                                        <div className="px-14 pb-8 animate-in slide-in-from-top-2 duration-300">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 items-center">
                                                {/* Left Column: Big QR Code */}
                                                <div className="flex flex-col items-center justify-center space-y-4 md:pr-10 md:border-r md:border-gray-100">
                                                    <div className="relative group">
                                                        <div className="absolute -inset-4 bg-blue-50/50 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                                        <div className="relative w-36 h-36 bg-white border-2 border-gray-100 rounded-3xl flex items-center justify-center p-2.5 shadow-xl shadow-blue-50/50 group-hover:border-blue-200 transition-all duration-300 transform group-hover:scale-[1.02]">
                                                            {qrCodeUrl ? (
                                                                <img src={qrCodeUrl} alt="2FA QR Code" className="w-full h-full object-contain" />
                                                            ) : (
                                                                <div className="w-20 h-20 bg-gray-50 rounded-xl flex items-center justify-center">
                                                                    <Loader2 className="w-8 h-8 text-blue-200 animate-spin" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full">
                                                        <Shield className="w-3 h-3 text-blue-600" />
                                                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Secure QR Setup</span>
                                                    </div>
                                                </div>

                                                {/* Right Column: Instructions + Input */}
                                                <div className="space-y-5 md:pl-10">
                                                    <div className="space-y-2">
                                                        <h4 className="text-[13px] font-bold text-gray-900">Verify your device</h4>
                                                        <p className="text-[11px] text-[#6c727f] leading-relaxed font-medium">
                                                            Scan the QR code using your authenticator app and enter the 6-digit verification code below.
                                                        </p>
                                                    </div>

                                                    <div className="flex justify-start gap-1.5 sm:gap-2">
                                                        {mobileAuthCode.map((digit, index) => (
                                                            <input
                                                                key={index}
                                                                id={`setup-otp-${index}`}
                                                                type="text"
                                                                maxLength={1}
                                                                value={digit}
                                                                onChange={(e) => handleOtpChangeSetup(index, e.target.value)}
                                                                onKeyDown={(e) => handleOtpKeyDownSetup(index, e)}
                                                                className="w-8 h-10 sm:w-9 sm:h-11 bg-white border-2 border-gray-200 rounded-lg text-center text-base font-bold text-gray-900 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all cursor-text flex-shrink-0"
                                                                autoFocus={index === 0}
                                                            />
                                                        ))}
                                                    </div>

                                                    <div className="flex items-center space-x-3 pt-2">
                                                        <button
                                                            onClick={() => {
                                                                setMobileAuthSetupStep(1);
                                                            }}
                                                            className="px-5 py-2.5 bg-gray-50 text-gray-500 rounded-xl font-bold text-[11px] hover:bg-gray-100 transition-all active:scale-[0.98]"
                                                        >
                                                            Back
                                                        </button>
                                                        <button
                                                            disabled={mobileAuthCode.join('').length !== 6 || loading2FA}
                                                            onClick={handleVerify2FASetup}
                                                            className={`flex-1 max-w-[160px] py-2.5 rounded-xl font-bold text-[11px] shadow transition-all active:scale-[0.98] flex items-center justify-center min-w-[120px] ${mobileAuthCode.join('').length === 6 && !loading2FA ? 'bg-[#1e75ff] text-white hover:bg-[#0061fa] shadow-lg shadow-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'}`}
                                                        >
                                                            {loading2FA ? (
                                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                            ) : (
                                                                "Verify Code"
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Step 4: Backup Codes */}
                                <div className={`rounded-xl border transition-all duration-300 ${mobileAuthSetupStep === 3 ? 'border-blue-600/20 bg-blue-50/5 shadow-sm' : 'border-gray-100 bg-gray-50/10'}`}>
                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <span className={`text-[13px] font-black w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${mobileAuthSetupStep === 3 ? 'bg-blue-600 text-white' : 'text-gray-400 bg-gray-50 border border-gray-100'}`}>3</span>
                                            <p className="text-[13px] font-bold text-gray-800">Save your backup codes</p>
                                        </div>
                                        {mobileAuthSetupStep === 3 && generatedBackupCodes?.length > 0 && (
                                            <button
                                                onClick={handleCopyBackupCodes}
                                                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all active:scale-95 group border border-blue-100/50"
                                            >
                                                {isCodesCopied ? (
                                                    <Check className="w-3.5 h-3.5" />
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                                                )}
                                                <span className="text-[10px] font-bold uppercase tracking-wider">{isCodesCopied ? 'Copied' : 'Copy All'}</span>
                                            </button>
                                        )}
                                    </div>
                                    {mobileAuthSetupStep === 3 && (
                                        <div className="px-14 pb-8 animate-in slide-in-from-top-2 duration-300">
                                            <p className="text-[11px] text-gray-500 mb-3 font-medium leading-relaxed">
                                                Please save these codes in a secure place. If you lose your phone, these codes will be the only way to access your account.
                                            </p>
                                            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-4">
                                                <p className="text-[11px] text-amber-800 font-semibold leading-relaxed">
                                                    ⚠️ Important: Save these codes securely. Each code can only be used <span className="font-black">once</span>. To generate new backup codes, you'll need to disable and re-enable 2FA.
                                                </p>
                                            </div>
                                            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 mb-5 max-h-[120px] overflow-y-auto">
                                                <div className="grid grid-cols-2 gap-2">
                                                    {generatedBackupCodes?.length > 0 ? (
                                                        generatedBackupCodes.map((bc, idx) => (
                                                            <p key={idx} className="text-[11px] font-mono font-bold text-gray-700 tracking-wider bg-white py-1 px-2 rounded border border-gray-50 shadow-sm">{bc}</p>
                                                        ))
                                                    ) : (
                                                        <p className="col-span-2 text-center text-xs text-gray-400">Loading codes...</p>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                onClick={handleComplete2FASetup}
                                                disabled={loading2FA}
                                                className="w-full py-3 bg-green-600 text-white rounded-xl font-bold text-xs hover:bg-green-700 transition-all font-black uppercase tracking-widest active:scale-[0.98] flex items-center justify-center shadow-lg shadow-green-100"
                                            >
                                                {loading2FA ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    "Done"
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {
                showEnable2FAModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-[1.5rem] w-full max-w-[560px] shadow-2xl p-5 sm:p-7 animate-in fade-in zoom-in-95 duration-300">
                            <h2 className="text-xl sm:text-2xl font-bold text-[#1a1a1a] mb-1 tracking-tight leading-tight">Choose your two-factor authentication method</h2>
                            <p className="text-[#6c727f] mb-4 text-[13px] font-normal leading-relaxed">
                                Add an extra layer of security to your account. Each time you log in, you'll need to enter a one-time code.
                            </p>

                            <div className="space-y-3 mb-6">
                                {/* Option 1: App */}
                                <label
                                    onClick={() => setEnableMethod('app')}
                                    className={`block p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-300 ${enableMethod === 'app' ? 'border-[#5e41e2] bg-[#f9f8ff]' : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center mt-1 transition-all ${enableMethod === 'app' ? 'border-[#5e41e2]' : 'border-gray-300'
                                            }`}>
                                            {enableMethod === 'app' && <div className="w-2.5 h-2.5 bg-[#5e41e2] rounded-full" />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900 text-[15px] mb-0.5">Authentication app <span className="font-normal text-[#6c727f] text-[12px]">Use an app like Authy or Google Authenticator.</span></p>

                                            <div className="flex items-center space-x-4 mt-2.5 opacity-80 scale-85 origin-left">
                                                <div className="flex items-center">
                                                    <div className="w-4.5 h-4.5 bg-red-500 rounded mr-1 flex items-center justify-center">
                                                        <Shield className="w-2.5 text-white" />
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase text-gray-400 tracking-tight">Authy</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-4.5 h-4.5 bg-blue-500 rounded mr-1 flex items-center justify-center">
                                                        <Settings className="w-2.5 text-white" />
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase text-gray-400 tracking-tight">Authenticator</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-4.5 h-4.5 bg-cyan-600 rounded mr-1 flex items-center justify-center">
                                                        <Lock className="w-2.5 text-white" />
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase text-gray-400 tracking-tight">NordPass</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </label>

                                {/* Option 2: Email */}
                                <label
                                    onClick={() => setEnableMethod('email')}
                                    className={`block p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-300 ${enableMethod === 'email' ? 'border-[#5e41e2] bg-[#f9f8ff]' : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center mt-1 transition-all ${enableMethod === 'email' ? 'border-[#5e41e2]' : 'border-gray-300'
                                            }`}>
                                            {enableMethod === 'email' && <div className="w-2.5 h-2.5 bg-[#5e41e2] rounded-full" />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900 text-[15px]">Email    <span className="font-normal text-[#6c727f] text-[12px]">We'll send the code to your email address.</span></p>
                                        </div>
                                    </div>
                                </label>
                            </div>

                            <div className="flex items-center justify-end space-x-2.5">
                                <button
                                    onClick={() => setShowEnable2FAModal(false)}
                                    className="px-5 py-1.5 bg-[#cbdffc]/60 text-[#1e75ff] rounded-lg font-bold text-xs hover:bg-[#cbdffc] transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleStart2FAAppSetup}
                                    disabled={loading2FA}
                                    className="px-5 py-1.5 bg-[#1e75ff] text-white rounded-lg font-bold text-xs hover:bg-[#0061fa] shadow shadow-blue-50 transition-all active:scale-[0.98] flex items-center justify-center min-w-[90px]"
                                >
                                    {loading2FA ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        "Continue"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
            {
                showPasswordModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                        <div className="bg-white rounded-3xl w-full max-w-[480px] shadow-2xl overflow-hidden animate-in zoom-in-95">
                            <div className="pt-6 px-8 pb-1 flex items-center justify-between">
                                <h3 className="text-[16px] font-bold text-[#1a1a1a] uppercase tracking-wide">Change Password</h3>
                                <button onClick={() => { setShowPasswordModal(false); resetPasswordState(); }} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors -mr-2">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="px-8 pb-8 pt-4">
                                {passwordError && (
                                    <div className="mb-4 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-bold animate-pulse">
                                        {passwordError}
                                    </div>
                                )}

                                {changePasswordStep === 1 && (
                                    <div className="space-y-0">
                                        <div className="text-center">
                                            <div className="w-[72px] h-[72px] bg-[#e0f0ff] text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Mail className="w-8 h-8 flex-shrink-0" strokeWidth={2} />
                                            </div>
                                            <p className="text-[#4b5563] text-[15px] font-medium leading-[1.6] mb-8">We'll send a 6-digit verification code to your<br />registered email.</p>
                                        </div>
                                        <button
                                            onClick={handleSendOtp}
                                            disabled={sendingOtp}
                                            className="w-full py-[14px] bg-[#4f46e5] text-white rounded-xl font-bold text-[15px] hover:bg-[#4338ca] transition-all flex items-center justify-center disabled:opacity-50"
                                        >
                                            {sendingOtp ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                            Send OTP
                                        </button>
                                    </div>
                                )}

                                {changePasswordStep === 2 && (
                                    <div className="space-y-6">
                                        <div className="text-center">
                                            <p className="text-gray-600 font-medium mb-4">Enter the 6-digit code sent to your email</p>
                                            <div className="flex justify-center gap-2">
                                                {otp.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        id={`otp-${index}`}
                                                        type="text"
                                                        maxLength="1"
                                                        value={digit}
                                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                        className="w-11 h-14 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <button
                                                onClick={handleSendOtp}
                                                disabled={resendTimer > 0 || sendingOtp}
                                                className="text-sm font-bold text-indigo-600 hover:text-indigo-700 disabled:text-gray-400"
                                            >
                                                {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                                            </button>
                                            <button onClick={() => setChangePasswordStep(1)} className="text-sm font-bold text-gray-500 hover:text-gray-700">Change Email</button>
                                        </div>
                                        <button
                                            onClick={handleVerifyOtp}
                                            disabled={verifyingOtp}
                                            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
                                        >
                                            {verifyingOtp ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                            Verify Code
                                        </button>
                                    </div>
                                )}

                                {changePasswordStep === 3 && (
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">New Password</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={passwordData.newPassword}
                                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                                    className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all pr-12"
                                                    placeholder="••••••••"
                                                />
                                                <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Confirm New Password</label>
                                            <input
                                                type="password"
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        <button
                                            onClick={handleUpdatePassword}
                                            disabled={verifyingOtp}
                                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg"
                                        >
                                            {verifyingOtp ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                            Update Password
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }
            {/* Two-Factor Authentication Details Modal */}
            {
                show2FADetailsModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                        <div className="bg-white rounded-[1.25rem] w-full max-w-[580px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-gray-100 relative">
                            {/* Close button */}
                            <button
                                onClick={() => setShow2FADetailsModal(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-50 rounded-full transition-all z-10"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="p-4 sm:p-6">
                                <h2 className="text-lg font-bold text-gray-900 mb-5">Two-Factor Authentication</h2>

                                <div className="space-y-4">
                                    {/* Status Header */}
                                    <div className="flex items-center space-x-2 mb-0.5">
                                        <span className="text-green-600 font-bold text-[10px] uppercase tracking-wider">Status: Enabled & Active</span>
                                    </div>

                                    {/* Method Specific Card - Horizontal & Compact */}
                                    {(
                                        userProfile?.twoFactor?.type?.toLowerCase() === 'email' ||
                                        userProfile?.twoFactor?.method?.toLowerCase() === 'email' ||
                                        userProfile?.twoFactorMethod?.toLowerCase() === 'email' ||
                                        userProfile?.type?.toLowerCase() === 'email' ||
                                        userProfile?.method?.toLowerCase() === 'email'
                                    ) ? (
                                        /* Email Details */
                                        <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50 flex items-center space-x-4">
                                            <div className="w-10 h-10 bg-white rounded-lg shadow-sm border border-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                                <Mail className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-bold text-gray-900">Email Verification</h3>
                                                <p className="text-[11px] text-gray-500 leading-relaxed">
                                                    Verification codes sent to:
                                                </p>
                                                <div className="flex items-center space-x-1.5 mt-0.5">
                                                    <p className="text-[12px] font-bold text-blue-700 truncate select-all">
                                                        {userProfile?.email || user?.email}
                                                    </p>
                                                    <div className="bg-green-500 rounded-full p-0.5 shadow-sm shrink-0">
                                                        <Check className="w-2 h-2 text-white" strokeWidth={4} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        /* Authenticator App Details */
                                        <div className="bg-purple-50/50 rounded-xl p-4 border border-purple-100/50 flex items-center space-x-4">
                                            <div className="w-10 h-10 bg-white rounded-lg shadow-sm border border-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                                                <Shield className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-sm font-bold text-gray-900">Authenticator App</h3>
                                                <p className="text-[11px] text-gray-500 leading-relaxed">
                                                    Using TOTP app for secure login.
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="border-t border-gray-100 pt-5">
                                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3">Security Actions</p>
                                        <div className="grid grid-cols-1 gap-2.5">
                                            <button
                                                onClick={() => {
                                                    setShow2FADetailsModal(false);
                                                    setDisable2FAStep(1);
                                                    setShowDisable2FAModal(true);
                                                }}
                                                className="px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition-all text-[11px] active:scale-[0.98] shadow-sm flex items-center justify-center space-x-2 w-full"
                                            >
                                                <X className="w-3 h-3 text-gray-400" />
                                                <span>Disable</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50/60 rounded-lg p-3">
                                        <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                                            <span className="font-bold text-gray-600">Tip:</span> Keep backup codes safe. They recover access if primary 2FA fails.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    )
}

export default AccountSettings
