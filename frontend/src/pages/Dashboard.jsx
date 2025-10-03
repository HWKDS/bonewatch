import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  Play, 
  History, 
  AlertTriangle, 
  Brain, 
  Zap, 
  Shield,
  CheckCircle,
  Clock,
  Activity
} from 'lucide-react'
import UploadCard from '../components/UploadCard'
import ResultsCard from '../components/ResultsCard'
import HistoryDrawer from '../components/HistoryDrawer'
import { openDB } from 'idb'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const Dashboard = () => {
  const [uploadedImage, setUploadedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [selectedSex, setSelectedSex] = useState('female')
  const [selectedAnalysisType, setSelectedAnalysisType] = useState('comprehensive')
  const [apiStatus, setApiStatus] = useState('checking') // 'checking', 'online', 'offline'

  // Initialize IndexedDB
  useEffect(() => {
    initializeDB()
    checkApiStatus()
    
    // Check API status every 30 seconds
    const interval = setInterval(checkApiStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const initializeDB = async () => {
    try {
      const db = await openDB('BoneWatchDB', 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('history')) {
            const store = db.createObjectStore('history', { keyPath: 'id', autoIncrement: true })
            store.createIndex('timestamp', 'timestamp')
          }
        },
      })
      
      // Load existing history
      const transaction = db.transaction('history', 'readonly')
      const store = transaction.objectStore('history')
      const allHistory = await store.getAll()
      setHistory(allHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    } catch (err) {
      console.error('Error initializing IndexedDB:', err)
    }
  }

  const checkApiStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/health', {
        method: 'GET',
        timeout: 5000
      })
      if (response.ok) {
        setApiStatus('online')
      } else {
        setApiStatus('offline')
      }
    } catch (err) {
      setApiStatus('offline')
    }
  }

  const saveToHistory = async (result, imageFile, imagePreview) => {
    try {
      const db = await openDB('BoneWatchDB', 1)
      const transaction = db.transaction('history', 'readwrite')
      const store = transaction.objectStore('history')
      
      const historyItem = {
        timestamp: new Date().toISOString(),
        result,
        originalFileName: imageFile.name,
        imagePreview,
        fileSize: imageFile.size
      }
      
      await store.add(historyItem)
      
      // Reload history
      const allHistory = await store.getAll()
      setHistory(allHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    } catch (err) {
      console.error('Error saving to history:', err)
    }
  }

  const handleImageUpload = (file, preview) => {
    setUploadedImage(file)
    setImagePreview(preview)
    setAnalysisResult(null)
    setError('')
  }

  const handleAnalyze = async (patientSex = 'female', analysisType = 'comprehensive') => {
    if (!uploadedImage) return

    setIsAnalyzing(true)
    setError('')

    try {
      // Convert image to base64
      const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.readAsDataURL(file)
          reader.onload = () => {
            // Remove the data:image/jpeg;base64, prefix
            const base64 = reader.result.split(',')[1]
            resolve(base64)
          }
          reader.onerror = error => reject(error)
        })
      }

      const imageBase64 = await convertToBase64(uploadedImage)

      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageBase64,
          sex: patientSex,
          analysis_type: analysisType
        }),
      })

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.status} ${response.statusText}`)
      }

      const result = await response.json()
      setAnalysisResult(result)
      
      // Save to history
      await saveToHistory(result, uploadedImage, imagePreview)
      
    } catch (err) {
      console.error('Analysis error:', err)
      setError(err.message || 'Failed to analyze image. Please check if the API server is running.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClearImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setUploadedImage(null)
    setImagePreview(null)
    setAnalysisResult(null)
    setError('')
  }

  const handleViewHistoryResult = (historyItem) => {
    // Create a temporary image URL from the stored preview
    setAnalysisResult(historyItem.result)
    setImagePreview(historyItem.imagePreview)
    setIsHistoryOpen(false)
  }

  const handleDeleteHistoryResult = async (id) => {
    try {
      const db = await openDB('BoneWatchDB', 1)
      const transaction = db.transaction('history', 'readwrite')
      const store = transaction.objectStore('history')
      
      await store.delete(id)
      
      // Reload history
      const allHistory = await store.getAll()
      setHistory(allHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    } catch (err) {
      console.error('Error deleting history item:', err)
    }
  }

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all analysis history? This cannot be undone.')) {
      try {
        const db = await openDB('BoneWatchDB', 1)
        const transaction = db.transaction('history', 'readwrite')
        const store = transaction.objectStore('history')
        
        await store.clear()
        setHistory([])
      } catch (err) {
        console.error('Error clearing history:', err)
      }
    }
  }

  const handleDownloadReport = async () => {
    if (!analysisResult || !imagePreview) return

    try {
      // Create PDF report
      const pdf = new jsPDF()
      
      // Add header
      pdf.setFontSize(20)
      pdf.setFont('helvetica', 'bold')
      pdf.text('BoneWatch AI Analysis Report', 20, 30)
      
      // Add timestamp
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 45)
      
      // Add analysis results
      pdf.setFontSize(16)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Analysis Results:', 20, 65)
      
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Prediction: ${analysisResult.label}`, 30, 80)
      pdf.text(`Confidence: ${(analysisResult.confidence * 100).toFixed(1)}%`, 30, 95)
      pdf.text('Guidance:', 30, 110)
      
      // Split long guidance text
      const guidanceLines = pdf.splitTextToSize(analysisResult.guidance, 150)
      pdf.text(guidanceLines, 30, 125)
      
      // Add disclaimer
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'italic')
      const disclaimerY = 250
      pdf.text('DISCLAIMER: This analysis is for research and educational purposes only.', 20, disclaimerY)
      pdf.text('Not intended for clinical diagnosis. Consult qualified medical professionals.', 20, disclaimerY + 10)
      
      // Save PDF
      pdf.save(`bonewatch-report-${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (err) {
      console.error('Error generating report:', err)
      alert('Error generating report. Please try again.')
    }
  }

  const getApiStatusConfig = () => {
    switch (apiStatus) {
      case 'online':
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
          text: 'Triage Ready',
          description: 'Ready to assist with X-ray triage'
        }
      case 'offline':
        return {
          icon: AlertTriangle,
          color: 'text-red-500',
          bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
          text: 'Triage Offline',
          description: 'Cannot connect to triage server'
        }
      default:
        return {
          icon: Clock,
          color: 'text-yellow-500',
          bg: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
          text: 'Checking...',
          description: 'Verifying server connection'
        }
    }
  }

  const statusConfig = getApiStatusConfig()
  const StatusIcon = statusConfig.icon

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full text-primary-700 dark:text-primary-300 text-sm font-medium mb-4">
            <Brain className="w-4 h-4" />
            <span>AI Triage & Decision Support</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold text-medical-900 dark:text-white mb-4">
            BoneWatch
            <span className="block text-primary-600 dark:text-primary-400">AI Triage Assistant</span>
          </h1>
          
          <p className="text-lg text-medical-600 dark:text-medical-400 max-w-2xl mx-auto mb-8">
            Empowering frontline healthcare workers with instant X-ray triage. 
            Flag urgent abnormalities, guide referrals, and reduce diagnostic delays — all offline and private.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8">
            {[
              { icon: Zap, text: 'Instant Triage', desc: 'Flag urgent cases in seconds' },
              { icon: Shield, text: 'Offline & Private', desc: 'No internet required' },
              { icon: Brain, text: 'Decision Support', desc: 'Visual explanations included' }
            ].map((feature, index) => (
              <motion.div
                key={feature.text}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * index }}
                className="flex flex-col items-center p-4 bg-white/50 dark:bg-medical-800/50 rounded-lg border border-medical-200 dark:border-medical-700"
              >
                <feature.icon className="w-8 h-8 text-primary-600 dark:text-primary-400 mb-2" />
                <h3 className="font-semibold text-medical-900 dark:text-white text-sm">
                  {feature.text}
                </h3>
                <p className="text-medical-500 dark:text-medical-400 text-xs text-center">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* API Status */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className={`max-w-md mx-auto mb-8 p-4 rounded-lg border ${statusConfig.bg}`}
        >
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-5 h-5 ${statusConfig.color}`} />
            <div>
              <p className={`font-medium ${statusConfig.color}`}>
                {statusConfig.text}
              </p>
              <p className="text-sm text-medical-600 dark:text-medical-400">
                {statusConfig.description}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Upload Section */}
          <UploadCard
            onImageUpload={handleImageUpload}
            isAnalyzing={isAnalyzing}
            onClear={handleClearImage}
          />

          {/* Patient Information & Analysis */}
          {uploadedImage && !analysisResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto"
            >
              {/* Patient Sex Selection */}
              <div className="medical-card p-6 mb-6">
                <h3 className="text-lg font-semibold text-medical-900 dark:text-white mb-4 flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-primary-600" />
                  Triage Assessment Setup
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-medical-700 dark:text-medical-300 mb-2">
                      Patient Sex (affects bone age prediction accuracy)
                    </label>
                    <div className="flex space-x-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="patientSex"
                          value="female"
                          defaultChecked
                          className="mr-2 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-medical-700 dark:text-medical-300">Female</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="patientSex"
                          value="male"
                          className="mr-2 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-medical-700 dark:text-medical-300">Male</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-blue-800 dark:text-blue-300 text-sm">
                      <strong>🎯 About BoneWatch Triage:</strong> This AI assistant helps frontline healthcare workers 
                      quickly flag potential abnormalities and guide referral decisions. It complements medical expertise 
                      but never replaces professional judgment.
                    </p>
                  </div>
                </div>
              </div>

              {/* Analyze Button */}
              <div className="text-center">
                <motion.button
                  onClick={() => {
                    const selectedSex = document.querySelector('input[name="patientSex"]:checked')?.value || 'female'
                    handleAnalyze(selectedSex)
                  }}
                  disabled={isAnalyzing || apiStatus !== 'online'}
                  whileHover={{ scale: apiStatus === 'online' ? 1.05 : 1 }}
                  whileTap={{ scale: apiStatus === 'online' ? 0.95 : 1 }}
                  className="medical-button disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center space-x-3 px-8 py-4 text-lg font-semibold"
                >
                  {isAnalyzing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <Activity className="w-6 h-6" />
                      </motion.div>
                      <span>Triaging Image...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="w-6 h-6" />
                      <span>Start AI Triage</span>
                    </>
                  )}
                </motion.button>
                
                {apiStatus !== 'online' && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    Triage unavailable - server is offline
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl mx-auto p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              >
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 text-red-500 mr-3" />
                  <div>
                    <p className="text-red-800 dark:text-red-300 font-medium">Analysis Error</p>
                    <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Section */}
          <AnimatePresence>
            {analysisResult && (
              <ResultsCard
                result={analysisResult}
                originalImage={imagePreview}
                onDownloadReport={handleDownloadReport}
              />
            )}
          </AnimatePresence>

          {/* Medical Disclaimer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="max-w-4xl mx-auto mt-12 p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg"
          >
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-300 mb-2">
                  Medical Decision Support Tool
                </h3>
                <p className="text-amber-700 dark:text-amber-400 text-sm leading-relaxed mb-3">
                  <strong>BoneWatch is designed to assist healthcare professionals</strong> in triage and early detection. 
                  It flags potential abnormalities to guide referral decisions and reduce diagnostic delays, especially 
                  in resource-limited settings where specialist review may be delayed.
                </p>
                <p className="text-amber-700 dark:text-amber-400 text-sm leading-relaxed">
                  <strong>This tool does not replace clinical judgment.</strong> All findings require confirmation by 
                  qualified medical professionals. Use only as part of comprehensive patient care.
                </p>
              </div>
            </div>
          </motion.div>

          {/* History Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="fixed bottom-6 right-6"
          >
            <motion.button
              onClick={() => setIsHistoryOpen(true)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-4 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <History className="w-6 h-6" />
            </motion.button>
            
            {history.length > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
              >
                {history.length > 99 ? '99+' : history.length}
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onViewResult={handleViewHistoryResult}
        onDeleteResult={handleDeleteHistoryResult}
        onClearHistory={handleClearHistory}
      />
    </div>
  )
}

export default Dashboard
