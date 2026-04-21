# AuthFlow - Modern Sign-In & Sign-Up Platform

A modern, fully-responsive authentication platform built with React, Vite, and cutting-edge technologies. Features smooth animations, dark/light mode, and a beautiful UI.

## 🚀 Features

- **Modern Design**: Bold typography, smooth animations, and stylish UI elements
- **GSAP Animations**: Smooth, high-performance animations throughout the application
- **Lenis Smooth Scrolling**: Buttery smooth scrolling experience
- **Dark & Light Mode**: Toggle between themes with persistent storage
- **Fully Responsive**: Works perfectly on all devices (mobile, tablet, desktop)
- **Sign In & Sign Up Forms**: Complete authentication flows with validation
- **Interactive Gallery**: Image showcase with lightbox viewer
- **Feature Showcase**: Swiper slider with responsive design
- **Toast Notifications**: User feedback with React Toastify
- **Bootstrap 5**: Professional, responsive components
- **Parallax Effects**: Engaging visual effects throughout

## 🛠 Tech Stack

- **React 18** - Latest React version
- **Vite** - Ultra-fast build tool
- **Bootstrap 5** - Responsive CSS framework
- **GSAP** - Professional animation library
- **Lenis** - Smooth scrolling library
- **Swiper** - Modern carousel/slider
- **Yet Another React Lightbox** - Image viewer
- **React Toastify** - Toast notifications
- **JavaScript (ES6+)**

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

## 🚀 Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🏗 Build

Build for production:
```bash
npm run build
```

## 👀 Preview

Preview the production build:
```bash
npm run preview
```

## 📁 Project Structure

```
src/
├── components/          # Reusable React components
│   ├── Header.jsx      # Navigation header
│   ├── Hero.jsx        # Hero section with parallax
│   ├── Features.jsx    # Features showcase
│   ├── Gallery.jsx     # Image gallery with lightbox
│   ├── SignInForm.jsx  # Sign-in form
│   ├── SignUpForm.jsx  # Sign-up form
│   ├── Modal.jsx       # Modal wrapper
│   └── Footer.jsx      # Footer
├── context/            # React Context API
│   └── ThemeContext.jsx # Dark/Light mode context
├── hooks/              # Custom React hooks
│   └── useTheme.js     # Theme hook
├── styles/             # CSS stylesheets
│   ├── globals.css     # Global styles & variables
│   ├── Header.css      # Header styles
│   ├── Hero.css        # Hero section styles
│   ├── Features.css    # Features styles
│   ├── Gallery.css     # Gallery styles
│   ├── Form.css        # Form styles
│   ├── Modal.css       # Modal styles
│   └── Footer.css      # Footer styles
├── App.jsx             # Main app component
└── main.jsx            # Entry point
```

## 🎨 Customization

### Color Scheme
Edit the CSS variables in `src/styles/globals.css`:
```css
:root {
  --primary: #6366f1;
  --secondary: #ec4899;
  /* ... more colors */
}
```

### Theme Toggle
The theme context is available globally. Use the `useTheme` hook in any component:
```javascript
import { useTheme } from './hooks/useTheme';

function MyComponent() {
  const { isDark, toggleTheme } = useTheme();
  // ...
}
```

### Animation Speed
Adjust animation speeds in component files. GSAP animations use configurable durations:
```javascript
gsap.fromTo(element, { ... }, { duration: 0.6, ... });
```

## 📱 Responsive Breakpoints

- **Mobile**: < 576px
- **Tablet**: 576px - 768px
- **Desktop**: 768px - 1024px
- **Large Desktop**: > 1024px

## ✨ Key Components

### Hero Section
- Parallax background effects
- Animated title and subtitle
- Call-to-action button
- Feature carousel with Swiper

### Forms
- Email and password validation
- Loading states
- Social authentication options
- Form switching (Sign In ↔ Sign Up)
- Toast notifications

### Gallery
- Responsive grid layout
- Lightbox viewer integration
- Hover animations
- Loading lazy images

### Features Section
- Grid layout with cards
- Scroll-triggered animations
- Icon display with animations

## 🔐 Security Notes

This is a frontend-only demo. For production:
- Implement proper backend authentication
- Use environment variables for API endpoints
- Add CSRF protection
- Implement rate limiting
- Secure password handling
- Use HTTPS

## 🎯 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues and pull requests.

## 📞 Support

For questions and support, please create an issue in the repository.

---

**Built with ❤️ using React + Vite**
