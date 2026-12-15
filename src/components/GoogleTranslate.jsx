import { useEffect, useRef, useState, useCallback } from 'react'
import { Globe, ChevronDown, Check } from 'lucide-react'

const languages = [
  // Global Languages
  { code: 'en', name: 'English (US)', nativeName: 'English' },
  { code: 'en-GB', name: 'English (GB)', nativeName: 'English' },
  
  // European Languages
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'es-AR', name: 'Spanish (Argentina)', nativeName: 'Español' },
  { code: 'es-CO', name: 'Spanish (Colombia)', nativeName: 'Español' },
  { code: 'es-MX', name: 'Spanish (Mexico)', nativeName: 'Español' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', nativeName: 'Português' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română' },
  { code: 'lt', name: 'Lithuanian', nativeName: 'Lietuvių' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  
  // Asian Languages
  { code: 'id', name: 'Indonesian', nativeName: 'Indonesia' },
  { code: 'zh-CN', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย' },
  
  // Middle Eastern Languages
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית' },
  
  // Indian Languages
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'bn-BD', name: 'Bengali (Bangladesh)', nativeName: 'বাংলা' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृत' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कश्मिरी' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली' },
  { code: 'mni-Mtei', name: 'Manipuri', nativeName: 'মণিপুরী' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी' },
  { code: 'brx', name: 'Bodo', nativeName: 'बोडो' },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ' },
]

// Helper function to set cookies (defined outside component)
const setCookie = (name, value, path = '/', domain = null, expires = null) => {
  let cookieString = `${name}=${value};path=${path}`
  if (domain) cookieString += `;domain=${domain}`
  if (expires) cookieString += `;expires=${expires}`
  document.cookie = cookieString
}

const GoogleTranslate = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const dropdownRef = useRef(null)

  // Initialize Google Translate
  useEffect(() => {
    // Check if Google Translate is already loaded
    if (window.google && window.google.translate) {
      return
    }

    // Define the callback function for Google Translate
    window.googleTranslateElementInit = () => {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: languages.map(l => l.code).join(','),
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          'google_translate_element'
        )
      }
    }

    // Load Google Translate script if not already loaded
    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script')
      script.id = 'google-translate-script'
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Trigger translation when language is selected
  const handleLanguageSelect = useCallback((langCode) => {
    setSelectedLanguage(langCode)
    setIsOpen(false)

    // Get the hidden Google Translate dropdown and trigger change
    const googleFrame = document.querySelector('.goog-te-combo')
    if (googleFrame) {
      googleFrame.value = langCode
      googleFrame.dispatchEvent(new Event('change'))
    } else {
      // Fallback: Use cookie-based approach
      const domain = window.location.hostname
      setCookie('googtrans', `/en/${langCode}`, '/', domain)
      setCookie('googtrans', `/en/${langCode}`, '/')
      
      // Reload to apply translation
      if (langCode !== 'en') {
        window.location.reload()
      }
    }
  }, [])

  // Reset to original language
  const resetToEnglish = useCallback(() => {
    setSelectedLanguage('en')
    setIsOpen(false)
    
    // Clear Google Translate cookies
    const domain = window.location.hostname
    const expiredDate = 'Thu, 01 Jan 1970 00:00:00 GMT'
    setCookie('googtrans', '', '/', domain, expiredDate)
    setCookie('googtrans', '', '/', null, expiredDate)
    
    // Try to restore using Google Translate's method
    const googleFrame = document.querySelector('.goog-te-combo')
    if (googleFrame) {
      googleFrame.value = 'en'
      googleFrame.dispatchEvent(new Event('change'))
    }
    
    // Reload to clear translation
    window.location.reload()
  }, [])

  const currentLang = languages.find(l => l.code === selectedLanguage) || languages[0]

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Hidden Google Translate Element */}
      <div id="google_translate_element" className="hidden"></div>

      {/* Custom Language Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-200 border-2 ${
          isOpen
            ? 'bg-indigo-50 border-indigo-200 shadow-sm'
            : 'hover:bg-gray-50 border-transparent hover:border-gray-200'
        }`}
        title="Translate Page"
      >
        <Globe className="w-5 h-5 text-indigo-600" />
        <span className="hidden sm:inline text-sm font-medium text-gray-700">
          {currentLang.nativeName}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Language Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-br from-indigo-50 to-purple-50 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Globe className="w-5 h-5 text-indigo-600" />
              <span className="font-bold text-gray-800">Translate Page</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Powered by Google Translate</p>
          </div>

          {/* Language List */}
          <div className="max-h-72 overflow-y-auto py-2">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => 
                  lang.code === 'en' ? resetToEnglish() : handleLanguageSelect(lang.code)
                }
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                  selectedLanguage === lang.code
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-gray-400 text-xs">{lang.nativeName}</span>
                </div>
                {selectedLanguage === lang.code && (
                  <Check className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              Translation may not be 100% accurate
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default GoogleTranslate
