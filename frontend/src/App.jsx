import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Sun, Menu, X, Activity, Brain, Shield } from 'lucide-react'
import Dashboard from './pages/Dashboard'

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true' ||
        (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    }
    return false
  })

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('darkMode', isDarkMode.toString())
  }, [isDarkMode])

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 to-primary-50 dark:from-medical-900 dark:to-primary-900 transition-colors duration-300">
      {/* Header */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white/80 dark:bg-medical-800/80 backdrop-blur-md border-b border-medical-200 dark:border-medical-700 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-medical-800 animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-medical-900 dark:text-white">BoneWatch</h1>
                <p className="text-xs text-medical-500 dark:text-medical-400">AI X-ray Triage</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <div className="flex items-center space-x-6">
                <motion.div 
                  className="flex items-center space-x-2 text-medical-600 dark:text-medical-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <Brain className="w-4 h-4" />
                  <span className="text-sm font-medium">AI Powered</span>
                </motion.div>
                <motion.div 
                  className="flex items-center space-x-2 text-medical-600 dark:text-medical-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Offline</span>
                </motion.div>
              </div>
              
              {/* Dark Mode Toggle */}
              <motion.button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-medical-100 hover:bg-medical-200 dark:bg-medical-700 dark:hover:bg-medical-600 transition-colors duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <AnimatePresence mode="wait">
                  {isDarkMode ? (
                    <motion.div
                      key="sun"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun className="w-5 h-5 text-yellow-500" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon className="w-5 h-5 text-medical-600" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </nav>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center space-x-3">
              <motion.button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-medical-100 hover:bg-medical-200 dark:bg-medical-700 dark:hover:bg-medical-600 transition-colors duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-medical-600" />
                )}
              </motion.button>
              
              <motion.button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg bg-medical-100 hover:bg-medical-200 dark:bg-medical-700 dark:hover:bg-medical-600 transition-colors duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 text-medical-600 dark:text-medical-300" />
                ) : (
                  <Menu className="w-5 h-5 text-medical-600 dark:text-medical-300" />
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden bg-white dark:bg-medical-800 border-t border-medical-200 dark:border-medical-700"
            >
              <div className="px-4 py-3 space-y-3">
                <div className="flex items-center space-x-2 text-medical-600 dark:text-medical-300">
                  <Brain className="w-4 h-4" />
                  <span className="text-sm font-medium">AI Powered Analysis</span>
                </div>
                <div className="flex items-center space-x-2 text-medical-600 dark:text-medical-300">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Offline Processing</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Main Content */}
      <main className="flex-1">
        <Dashboard />
      </main>

      {/* Footer */}
      <motion.footer 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 dark:bg-medical-800/80 backdrop-blur-md border-t border-medical-200 dark:border-medical-700 mt-auto"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-medical-600 dark:text-medical-400 text-sm">
                © 2025 BoneWatch AI. Research and educational use only.
              </p>
              <p className="text-medical-500 dark:text-medical-500 text-xs">
                Not intended for clinical diagnosis. Always consult qualified medical professionals.
              </p>
            </div>
            <div className="flex items-center space-x-4 text-medical-500 dark:text-medical-500 text-sm">

            </div>
          </div>
        </div>
      </motion.footer>
    </div>
  )
}

export default App
