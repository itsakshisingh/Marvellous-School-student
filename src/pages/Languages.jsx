import React, { useState } from 'react'
import { Languages as LanguagesIcon, Check, Globe, MessageSquare, Info } from 'lucide-react'

const Languages = () => {
    const [selectedLanguage, setSelectedLanguage] = useState('English')

    const languages = [
        { name: 'Indonesian', native: 'Indonesia', flag: '🇮🇩', code: 'id' },
        { name: 'German', native: 'Deutsch', flag: '🇩🇪', code: 'de' },
        { name: 'English (US)', native: 'English US', flag: '🇺🇸', code: 'en-US' },
        { name: 'English (UK)', native: 'English GB', flag: '🇬🇧', code: 'en-GB' },
        { name: 'Spanish (Argentina)', native: 'Español', flag: '🇦🇷', code: 'es-AR' },
        { name: 'Spanish (Colombia)', native: 'Español', flag: '🇨🇴', code: 'es-CO' },
        { name: 'Spanish (Mexico)', native: 'Español', flag: '🇲🇽', code: 'es-MX' },
        { name: 'Spanish (Spain)', native: 'Español', flag: '🇪🇸', code: 'es-ES' },
        { name: 'French', native: 'Français', flag: '🇫🇷', code: 'fr' },
        { name: 'Italian', native: 'Italiano', flag: '🇮🇹', code: 'it' },
        { name: 'Lithuanian', native: 'Lietuvių', flag: '🇱🇹', code: 'lt' },
        { name: 'Dutch', native: 'Nederlands', flag: '🇳🇱', code: 'nl' },
        { name: 'Portuguese (Portugal)', native: 'Português', flag: '🇵🇹', code: 'pt-PT' },
        { name: 'Portuguese (Brazil)', native: 'Português', flag: '🇧🇷', code: 'pt-BR' },
        { name: 'Turkish', native: 'Türkçe', flag: '🇹🇷', code: 'tr' },
        { name: 'Ukrainian', native: 'Українська', flag: '🇺🇦', code: 'uk' },
        { name: 'Chinese', native: '中国', flag: '🇨🇳', code: 'zh' },
        { name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', code: 'hi' },
        { name: 'Arabic', native: 'العربية', flag: '🇸🇦', code: 'ar' },
        { name: 'Hebrew', native: 'עברית', flag: '🇮🇱', code: 'he' },
        { name: 'Polish', native: 'polski', flag: '🇵🇱', code: 'pl' },
        { name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳', code: 'vi' },
        { name: 'Thai', native: 'ไทย', flag: '🇹🇭', code: 'th' },
        { name: 'Romanian', native: 'română', flag: '🇷🇴', code: 'ro' },
        { name: 'Japanese', native: '日本語', flag: '🇯🇵', code: 'ja' },
        { name: 'Korean', native: '한국어', flag: '🇰🇷', code: 'ko' },
        { name: 'Bengali (Bangladesh)', native: 'বাংলা', flag: '🇧🇩', code: 'bn-BD' },
        { name: 'Assamese', native: 'অসমীয়া', flag: '🇮🇳', code: 'as' },
        { name: 'Bengali (India)', native: 'বাংলা', flag: '🇮🇳', code: 'bn-IN' },
        { name: 'Bodo', native: 'बोडो', flag: '🇮🇳', code: 'brx' },
        { name: 'Dogri', native: 'डोगरी', flag: '🇮🇳', code: 'doi' },
        { name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', code: 'gu' },
        { name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳', code: 'kn' },
        { name: 'Kashmiri', native: 'कश्मीरी', flag: '🇮🇳', code: 'ks' },
        { name: 'Konkani', native: 'कोंकणी', flag: '🇮🇳', code: 'kok' },
        { name: 'Maithili', native: 'मैथिली', flag: '🇮🇳', code: 'mai' },
        { name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳', code: 'ml' },
        { name: 'Manipuri', native: 'মণিপুরী', flag: '🇮🇳', code: 'mni' },
        { name: 'Marathi', native: 'मराठी', flag: '🇮🇳', code: 'mr' },
        { name: 'Nepali', native: 'नेपाली', flag: '🇳🇵', code: 'ne' },
        { name: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🇮🇳', code: 'or' },
        { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳', code: 'pa' },
        { name: 'Sanskrit', native: 'संस्कृत', flag: '🇮🇳', code: 'sa' },
        { name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', flag: '🇮🇳', code: 'sat' },
        { name: 'Sindhi', native: 'سنڌي', flag: '🇵🇰', code: 'sd' },
        { name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', code: 'ta' },
        { name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', code: 'te' }
    ]

    const handleLanguageSelect = (lang) => {
        setSelectedLanguage(lang.name)
        // In a real app, you would update the i18n context or localStorage here
        localStorage.setItem('language', lang.code)
    }

    return (
        <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Languages</h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-1">Choose your preferred language for the dashboard</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <div className="sm:col-span-2 lg:col-span-3 xl:col-span-4 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        <Info className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-blue-900">Language Preferences</h3>
                        <p className="text-xs text-blue-700 mt-1">
                            Selecting a language will update the entire dashboard interface, including menus, buttons, and notifications.
                            Some course content may still remain in its original language.
                        </p>
                    </div>
                </div>

                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => handleLanguageSelect(lang)}
                        className={`group relative flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-300 ${selectedLanguage === lang.name
                            ? 'bg-blue-50 border-blue-600 shadow-md transform scale-[1.02]'
                            : 'bg-white border-gray-100 hover:border-blue-200 hover:shadow-sm'
                            }`}
                    >
                        <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 ${selectedLanguage === lang.name ? 'bg-white shadow-sm' : 'bg-gray-50'
                                }`}>
                                {lang.flag}
                            </div>
                            <div className="text-left overflow-hidden">
                                <p className={`text-[13px] font-bold truncate transition-colors ${selectedLanguage === lang.name ? 'text-blue-700' : 'text-gray-900'
                                    }`}>
                                    {lang.name}
                                </p>
                                <p className="text-[11px] font-medium text-gray-500 truncate">{lang.native}</p>
                            </div>
                        </div>

                        {selectedLanguage === lang.name && (
                            <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center animate-in zoom-in duration-300">
                                <Check className="w-3 h-3 text-white" />
                            </div>
                        )}
                    </button>
                ))}
            </div>

        </div>
    )
}

export default Languages
