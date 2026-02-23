# Agora Proctoring Setup Instructions

## ✅ Changes Made

1. **Created `.env` file** with Agora App ID placeholder
2. **Updated `startAgoraProctoring` function** to use `import.meta.env.VITE_AGORA_APP_ID` (Vite syntax)
3. **Commented out log-violation endpoint** (will be implemented later on backend)

## 🔧 Next Steps

### Step 1: Get Your Agora App ID
1. Go to [Agora Console](https://console.agora.io/)
2. Sign in or create an account
3. Create a new project or use existing one
4. Copy your **App ID**

### Step 2: Update .env File
Open `.env` file and replace `your_actual_agora_app_id` with your real Agora App ID:

```env
VITE_AGORA_APP_ID=abc123def456ghi789
```

### Step 3: Restart Development Server
Stop your current dev server (Ctrl+C) and restart:

```bash
npm run dev
```

### Step 4: Install Agora SDK (if not already installed)
```bash
npm install agora-rtc-sdk-ng
```

## 🎯 Expected Result

After completing these steps:
- ✅ Camera will open automatically when exam starts
- ✅ Microphone will open automatically when exam starts
- ✅ Live video preview will show in bottom-right corner
- ✅ No "process is not defined" error
- ✅ No 404 error for log-violation endpoint

## 🔍 Testing

1. Start the exam
2. Allow camera and microphone permissions when prompted
3. You should see your live video feed in the bottom-right corner
4. The video should have a red recording indicator

## 📝 Backend TODO

Later, you'll need to implement these backend endpoints:
1. `/api/proctor/agora-token` - Generate Agora RTC token
2. `/api/exam/log-violation` - Log tab switching violations (currently commented out)

## 🐛 Troubleshooting

**If camera doesn't start:**
- Check browser console for errors
- Ensure you allowed camera/microphone permissions
- Verify Agora App ID is correct in `.env`
- Make sure backend `/api/proctor/agora-token` endpoint is working

**If you see "process is not defined":**
- Make sure you restarted the dev server after creating `.env`
- Verify you're using `import.meta.env.VITE_AGORA_APP_ID` (not `process.env`)

**If you see 404 errors:**
- The log-violation endpoint is commented out (will be implemented later)
- Make sure your backend has the `/api/proctor/agora-token` endpoint
