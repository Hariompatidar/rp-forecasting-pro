import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import { 
  Sun, 
  Zap, 
  Battery, 
  Wind, 
  Leaf, 
  Activity, 
  TrendingUp, 
  BarChart3,
  Cpu,
  Database,
  Cloud,
  Globe
} from 'lucide-react'

type Props = {}

const HomeScreen = (props: Props) => {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check system theme preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    setIsDark(prefersDark)
  }, [])

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  return (
    <div className={`min-h-screen font-poppins transition-all duration-500 relative overflow-hidden ${
      isDark 
        ? 'bg-primary-900' 
        : 'bg-primary-25'
    }`}>
      {/* Background Shapes */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large Circle */}
        <div className={`absolute top-20 -right-20 w-96 h-96 rounded-full ${
          isDark ? 'bg-primary-500/5' : 'bg-primary-500/10'
        } blur-3xl`}></div>
        
        {/* Medium Circle */}
        <div className={`absolute bottom-20 -left-20 w-80 h-80 rounded-full ${
          isDark ? 'bg-cyber-500/5' : 'bg-cyber-500/10'
        } blur-3xl`}></div>
        
        {/* Small Circle */}
        <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full ${
          isDark ? 'bg-success-500/5' : 'bg-success-500/10'
        } blur-3xl`}></div>
        
        {/* Geometric Shapes */}
        <div className={`absolute top-32 left-10 w-32 h-32 rotate-45 ${
          isDark ? 'bg-primary-500/5' : 'bg-primary-500/10'
        } blur-2xl`}></div>
        
        <div className={`absolute bottom-32 right-10 w-24 h-24 rotate-12 ${
          isDark ? 'bg-cyber-500/5' : 'bg-cyber-500/10'
        } blur-2xl`}></div>
        
        {/* Additional Geometric Shapes */}
        <div className={`absolute top-1/4 right-1/4 w-16 h-16 rotate-45 ${
          isDark ? 'bg-success-500/5' : 'bg-success-500/10'
        } blur-xl`}></div>
        
        <div className={`absolute bottom-1/4 left-1/4 w-20 h-20 rotate-12 ${
          isDark ? 'bg-primary-500/5' : 'bg-primary-500/10'
        } blur-xl`}></div>
        
        <div className={`absolute top-2/3 right-1/3 w-12 h-12 rotate-45 ${
          isDark ? 'bg-cyber-500/5' : 'bg-cyber-500/10'
        } blur-lg`}></div>
        
        {/* Hexagon-like shapes */}
        <div className={`absolute top-1/6 left-1/6 w-14 h-14 rotate-30 ${
          isDark ? 'bg-success-500/5' : 'bg-success-500/10'
        } blur-xl`} style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Row Icons */}
        <div className={`absolute top-20 left-20 animate-pulse ${
          isDark ? 'text-primary-400/20' : 'text-primary-500/20'
        }`} style={{ animationDuration: '3s' }}>
          <Sun size={32} />
        </div>
        
        <div className={`absolute top-32 right-32 animate-bounce ${
          isDark ? 'text-cyber-400/20' : 'text-cyber-500/20'
        }`} style={{ animationDelay: '0.5s' }}>
          <Zap size={28} />
        </div>
        
        <div className={`absolute top-40 left-1/3 animate-pulse ${
          isDark ? 'text-success-400/20' : 'text-success-500/20'
        }`} style={{ animationDelay: '1s' }}>
          <Battery size={24} />
        </div>
        
        {/* Middle Row Icons */}
        <div className={`absolute top-1/2 left-16 animate-bounce ${
          isDark ? 'text-primary-400/20' : 'text-primary-500/20'
        }`} style={{ animationDelay: '1.5s' }}>
          <Wind size={30} />
        </div>
        
        <div className={`absolute top-1/2 right-20 animate-bounce ${
          isDark ? 'text-cyber-400/20' : 'text-cyber-500/20'
        }`} style={{ animationDelay: '2s' }}>
          <Leaf size={26} />
        </div>
        
        <div className={`absolute top-1/2 left-2/3 animate-bounce ${
          isDark ? 'text-success-400/20' : 'text-success-500/20'
        }`} style={{ animationDelay: '0.8s' }}>
          <Activity size={22} />
        </div>
        
        {/* Bottom Row Icons */}
        <div className={`absolute bottom-32 left-24 animate-pulse ${
          isDark ? 'text-primary-400/20' : 'text-primary-500/20'
        }`} style={{ animationDelay: '2.5s' }}>
          <TrendingUp size={28} />
        </div>
        
        <div className={`absolute bottom-20 right-1/3 animate-bounce ${
          isDark ? 'text-cyber-400/20' : 'text-cyber-500/20'
        }`} style={{ animationDelay: '1.2s' }}>
          <BarChart3 size={24} />
        </div>
        
        <div className={`absolute bottom-40 right-16 animate-pulse ${
          isDark ? 'text-success-400/20' : 'text-success-500/20'
        }`} style={{ animationDelay: '3s' }}>
          <Cpu size={26} />
        </div>
        
        {/* Additional Tech Icons */}
        <div className={`absolute top-1/4 right-1/4 animate-bounce ${
          isDark ? 'text-primary-400/15' : 'text-primary-500/15'
        }`} style={{ animationDelay: '0.3s' }}>
          <Database size={20} />
        </div>
        
        <div className={`absolute bottom-1/4 left-1/4 animate-pulse ${
          isDark ? 'text-cyber-400/15' : 'text-cyber-500/15'
        }`} style={{ animationDelay: '1.8s' }}>
          <Cloud size={18} />
        </div>
        
        <div className={`absolute top-3/4 left-1/2 animate-bounce ${
          isDark ? 'text-success-400/15' : 'text-success-500/15'
        }`} style={{ animationDelay: '2.2s' }}>
          <Globe size={22} />
        </div>
        
        {/* Additional Floating Elements with Different Patterns */}
        <div className={`absolute top-16 right-1/2 animate-pulse ${
          isDark ? 'text-primary-400/10' : 'text-primary-500/10'
        }`} style={{ animationDelay: '0.7s', animationDuration: '4s' }}>
          <Sun size={16} />
        </div>
        
        <div className={`absolute bottom-16 left-1/2 animate-bounce ${
          isDark ? 'text-cyber-400/10' : 'text-cyber-500/10'
        }`} style={{ animationDelay: '1.3s', animationDuration: '2.5s' }}>
          <Zap size={14} />
        </div>
        
        <div className={`absolute top-1/3 right-1/3 animate-pulse ${
          isDark ? 'text-success-400/10' : 'text-success-500/10'
        }`} style={{ animationDelay: '2.8s', animationDuration: '3.5s' }}>
          <Battery size={18} />
        </div>
      </div>
      {/* Top Navigation Bar */}
      <nav className={`fixed top-0 w-full z-50 backdrop-blur-md border-b transition-all duration-300 ${
        isDark 
          ? 'bg-secondary-800/20 border-secondary-700' 
          : 'bg-white/20 border-neutral-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img 
                src={logo} 
                alt="SolarForecast Logo" 
                className="w-28 h-10 rounded-xl"
              />
            </div>

            {/* Right side - Theme toggle and Login */}
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg backdrop-blur-sm border transition-all duration-300 ${
                  isDark 
                    ? 'bg-secondary-700/50 border-secondary-600 hover:bg-secondary-600/50' 
                    : 'bg-neutral-100 border-neutral-300 hover:bg-neutral-200'
                }`}
              >
                {isDark ? (
                  <svg className="w-5 h-5 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-secondary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"/>
                  </svg>
                )}
              </button>

              {/* Login Button */}
              <Link 
                to="/auth/login"
                className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isDark 
                    ? 'bg-primary-500 text-white hover:bg-primary-600' 
                    : 'bg-primary-500 text-white hover:bg-primary-600'
                }`}
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-16 min-h-screen flex items-center relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              {/* Main Heading */}
              <div className="space-y-4">
                <h1 className={`text-5xl lg:text-7xl font-bold leading-tight ${
                  isDark ? 'text-white' : 'text-secondary-900'
                }`}>
                  <span className="text-primary-500">
                    Solar
                  </span>
                  <br />
                  <span className={`${isDark ? 'text-white' : 'text-secondary-900'}`}>
                    Forecasting
                  </span>
                </h1>
                <p className={`text-xl lg:text-2xl ${
                  isDark ? 'text-secondary-300' : 'text-secondary-600'
                }`}>
                  Harness the power of AI to predict solar energy generation with unprecedented accuracy
                </p>
              </div>

              {/* Feature Cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Card 1 */}
                <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-300 hover:scale-105 ${
                  isDark 
                    ? 'bg-secondary-800/50 border-secondary-700 hover:bg-secondary-700/50' 
                    : 'bg-white/70 border-neutral-200 hover:bg-white/90'
                }`}>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isDark 
                        ? 'bg-success-500' 
                        : 'bg-success-500'
                    }`}>
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <h3 className={`font-semibold ${
                      isDark ? 'text-white' : 'text-secondary-900'
                    }`}>
                      AI-Powered
                    </h3>
                  </div>
                  <p className={`text-sm ${
                    isDark ? 'text-secondary-300' : 'text-secondary-600'
                  }`}>
                    Advanced machine learning algorithms for precise predictions
                  </p>
                </div>

                {/* Card 2 */}
                <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-300 hover:scale-105 ${
                  isDark 
                    ? 'bg-secondary-800/50 border-secondary-700 hover:bg-secondary-700/50' 
                    : 'bg-white/70 border-neutral-200 hover:bg-white/90'
                }`}>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isDark 
                        ? 'bg-cyber-500' 
                        : 'bg-cyber-500'
                    }`}>
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                      </svg>
                    </div>
                    <h3 className={`font-semibold ${
                      isDark ? 'text-white' : 'text-secondary-900'
                    }`}>
                      Real-time
                    </h3>
                  </div>
                  <p className={`text-sm ${
                    isDark ? 'text-secondary-300' : 'text-secondary-600'
                  }`}>
                    Live monitoring and instant updates on solar generation
                  </p>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  to="/auth/login"
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                    isDark 
                      ? 'bg-primary-500 text-white hover:bg-primary-600' 
                      : 'bg-primary-500 text-white hover:bg-primary-600'
                  }`}
                >
                  Get Started
                </Link>
                <button className={`px-8 py-4 rounded-xl font-semibold text-lg border-2 transition-all duration-300 ${
                  isDark 
                    ? 'border-secondary-600 text-white hover:bg-secondary-800/50' 
                    : 'border-neutral-300 text-secondary-700 hover:bg-neutral-50'
                }`}>
                  Learn More
                </button>
              </div>
            </div>

            {/* Right Content - Solar Panel Image */}
            <div className="relative">
              {/* Main Image Container */}
              <div className={`relative rounded-3xl overflow-hidden backdrop-blur-md border ${
                isDark 
                  ? 'bg-secondary-800/50 border-secondary-700' 
                  : 'bg-white/70 border-neutral-200'
              }`}>
                <img 
                  src="https://images.unsplash.com/photo-1509391366360-2e959784a276?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2072&q=80"
                  alt="Solar panels in a field with blue sky"
                  className="w-full h-96 object-cover"
                />
                
                {/* Overlay Stats */}
                <div className={`absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t ${
                  isDark 
                    ? 'from-secondary-900/80 to-transparent' 
                    : 'from-white/80 to-transparent'
                }`}>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className={`text-2xl font-bold ${
                        isDark ? 'text-primary-400' : 'text-primary-600'
                      }`}>
                        95%
                      </div>
                      <div className={`text-sm ${
                        isDark ? 'text-secondary-300' : 'text-secondary-600'
                      }`}>
                        Accuracy
                      </div>
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${
                        isDark ? 'text-success-400' : 'text-success-600'
                      }`}>
                        24/7
                      </div>
                      <div className={`text-sm ${
                        isDark ? 'text-secondary-300' : 'text-secondary-600'
                      }`}>
                        Monitoring
                      </div>
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${
                        isDark ? 'text-cyber-400' : 'text-cyber-600'
                      }`}>
                        10MW+
                      </div>
                      <div className={`text-sm ${
                        isDark ? 'text-secondary-300' : 'text-secondary-600'
                      }`}>
                        Capacity
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full backdrop-blur-md border flex items-center justify-center ${
                isDark 
                  ? 'bg-secondary-800/50 border-secondary-700' 
                  : 'bg-white/70 border-neutral-200'
              }`}>
                <svg className={`w-12 h-12 ${
                  isDark ? 'text-primary-400' : 'text-primary-500'
                }`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                </svg>
              </div>

              <div className={`absolute -bottom-4 -left-4 w-16 h-16 rounded-full backdrop-blur-md border flex items-center justify-center ${
                isDark 
                  ? 'bg-secondary-800/50 border-secondary-700' 
                  : 'bg-white/70 border-neutral-200'
              }`}>
                <svg className={`w-6 h-6 ${
                  isDark ? 'text-success-400' : 'text-success-600'
                }`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomeScreen