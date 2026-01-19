# Marvellous Dashboard

A comprehensive dashboard system built with React, Tailwind CSS, and modern web technologies. This dashboard supports three different user roles with specific functionalities for each.

## Features

### 🔐 Multi-Role Authentication
- **Super Admin**: Full system control and management
- **Admin**: Teacher and content management
- **Teacher**: Quiz creation and student performance tracking

### 🎨 Modern UI/UX
- Fully responsive design
- Beautiful gradient interfaces
- Interactive charts and analytics
- Professional color schemes
- Smooth animations and transitions

### 📊 Role-Specific Dashboards

#### Super Admin Dashboard
- **User Management**: Manage admins, teachers, and users
- **Content Control**: Categories, subjects, and exam types
- **Financial Management**: Pricing, rewards, and commission configuration
- **Payment Monitoring**: Track payments and approve rewards
- **Analytics**: Comprehensive reports and system insights
- **System Settings**: Global configuration and controls

#### Admin Dashboard
- **Teacher Management**: Approve and manage teacher accounts
- **Content Approval**: Quiz and exam approval system
- **Question Bank**: Manage question repositories
- **User Monitoring**: Track user activity and performance
- **Results Management**: Access to results and leaderboards

#### Teacher Dashboard
- **Quiz Creation**: Create engaging quizzes and exams
- **Question Management**: Upload MCQs, True/False, and image-based questions
- **Scheduling**: Date and time-based exam scheduling
- **Analytics**: View exam results and student analytics
- **Performance Tracking**: Monitor student progress and performance

## Technology Stack

- **Frontend**: React 18+ with Vite
- **Styling**: Tailwind CSS with custom components
- **Icons**: Lucide React
- **Charts**: Recharts for data visualization
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Build Tool**: Vite

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5174`

## Demo Login Credentials

### Super Admin
- **Email**: admin@marvellous.com
- **Password**: password123
- **Access**: Full system control

### Admin
- **Email**: admin@test.com  
- **Password**: password123
- **Access**: Teacher and content management

### Teacher
- **Email**: teacher@test.com
- **Password**: password123
- **Access**: Quiz creation and analytics

## Project Structure

```
src/
├── components/
│   └── layout/
│       ├── Layout.jsx       # Main layout wrapper
│       ├── Header.jsx       # Top navigation header
│       └── Sidebar.jsx      # Navigation sidebar
├── contexts/
│   └── AuthContext.jsx      # Authentication context
├── pages/
│   ├── Login.jsx            # Login page
│   ├── SuperAdminDashboard.jsx
│   ├── AdminDashboard.jsx
│   ├── TeacherDashboard.jsx
│   ├── CreateQuiz.jsx       # Quiz creation form
│   └── ManageUsers.jsx      # User management
├── utils/
│   └── cn.js                # Utility functions
└── App.jsx                  # Main app component
```

## Key Features Implemented

### Dashboard Analytics
- Interactive charts showing performance metrics
- Real-time data visualization
- Responsive chart containers
- Multiple chart types (Line, Area, Bar, Pie)

### User Management
- Complete user CRUD operations
- Role-based access control
- Status tracking (Active, Inactive, Pending)
- Advanced filtering and search
- Export functionality

### Quiz Creation System
- Multiple question types support
- Image upload capability
- Scheduling system
- Point allocation
- Draft and publish modes

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimization
- Collapsible sidebar navigation
- Touch-friendly interface

## Customization

### Theme Colors
Modify theme colors in `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: { /* your colors */ },
      secondary: { /* your colors */ }
    }
  }
}
```

### Adding New Pages
1. Create component in `src/pages/`
2. Add route in `App.jsx`
3. Update sidebar navigation in `Sidebar.jsx`

## Build for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team.
