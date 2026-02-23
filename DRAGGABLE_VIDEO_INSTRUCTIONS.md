# 🎯 Draggable Video Window - Complete Code

## Step 1: Add State Variables (After existing states)

```javascript
// Draggable video position
const [videoPosition, setVideoPosition] = useState({ x: 20, y: 20 });
const [isDragging, setIsDragging] = useState(false);
const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
```

## Step 2: Add Drag Functions (After toggleMic function)

```javascript
// Drag functionality for video window
const handleMouseDown = (e) => {
  setIsDragging(true);
  const rect = e.currentTarget.getBoundingClientRect();
  setDragOffset({
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  });
};

const handleMouseMove = (e) => {
  if (isDragging) {
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Keep within screen bounds
    const maxX = window.innerWidth - 250;
    const maxY = window.innerHeight - 200;
    
    setVideoPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    });
  }
};

const handleMouseUp = () => {
  setIsDragging(false);
};

// Add global mouse event listeners
useEffect(() => {
  if (isDragging) {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }
}, [isDragging, dragOffset]);
```

## Step 3: Replace Video Component (Complete replacement)

```jsx
{/* Draggable Camera & Microphone Monitor */}
{joined && (
  <div 
    className="fixed z-50 select-none"
    style={{ 
      left: `${videoPosition.x}px`, 
      top: `${videoPosition.y}px`,
      cursor: isDragging ? 'grabbing' : 'grab'
    }}
  >
    <div className="bg-white rounded-xl shadow-2xl border-2 border-blue-500 overflow-hidden">
      {/* Draggable Header */}
      <div 
        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 flex items-center justify-between cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        <span className="text-xs font-semibold">📹 Live Monitoring (Drag Me)</span>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
      </div>
      
      {/* Video Container */}
      <div id="local-video" className="w-48 h-36 bg-gray-900 relative"></div>
      
      {/* Control Buttons */}
      <div className="bg-gray-900 px-3 py-2 flex items-center justify-center gap-3">
        <button
          onClick={toggleCamera}
          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
            isCameraOn 
              ? 'bg-green-500 hover:bg-green-600 text-white' 
              : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          📹 {isCameraOn ? 'ON' : 'OFF'}
        </button>
        
        <button
          onClick={toggleMic}
          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
            isMicOn 
              ? 'bg-green-500 hover:bg-green-600 text-white' 
              : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          🎤 {isMicOn ? 'ON' : 'OFF'}
        </button>
        
        {/* Position Reset Button */}
        <button
          onClick={() => setVideoPosition({ x: 20, y: 20 })}
          className="px-2 py-1 rounded text-xs bg-gray-700 hover:bg-gray-600 text-white"
          title="Reset Position"
        >
          ↖️
        </button>
      </div>
    </div>
  </div>
)}
```

## 🎯 Features:

✅ **Drag & Drop**: Click header and drag anywhere on screen
✅ **Boundary Detection**: Won't go outside screen edges  
✅ **Camera/Mic Toggle**: Green = ON, Red = OFF
✅ **Reset Position**: ↖️ button moves back to top-left
✅ **Visual Feedback**: Cursor changes when dragging
✅ **Always Visible**: Buttons always show when video is active

## 🎮 How to Use:

1. **Drag**: Click "Live Monitoring (Drag Me)" header and drag
2. **Toggle Camera**: Click 📹 button (Green=ON, Red=OFF)  
3. **Toggle Mic**: Click 🎤 button (Green=ON, Red=OFF)
4. **Reset Position**: Click ↖️ to move back to corner
5. **Move Anywhere**: Drag to any corner or center of screen

## 🎨 Default Position:
- Starts at top-left (20px from edges)
- Can be moved anywhere on screen
- Stays within screen boundaries
- Position resets on page refresh

Perfect for exam proctoring! Student can move video out of the way while taking exam! 😊