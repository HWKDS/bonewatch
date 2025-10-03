import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  EyeOff, 
  Download, 
  Share2, 
  BarChart3,
  Clock,
  Target,
  Brain
} from 'lucide-react'

const ResultsCard = ({ result, originalImage, onDownloadReport }) => {
  const [showHeatmap, setShowHeatmap] = useState(true)
  // Set default view based on whether heatmap data is available
  const [selectedView, setSelectedView] = useState('original') // 'original', 'heatmap', 'overlay'

  if (!result) return null

  // Handle comprehensive analysis structure
  const prediction = result.prediction || result.bone_age || result
  const classification = prediction.classification || result.label || result.maturity_status || 'Unknown'
  const confidence = prediction.confidence || result.confidence || 0.7
  const boneAge = prediction.bone_age_years || result.bone_age_years
  const boneAgeMonths = prediction.bone_age_months || result.bone_age_months
  const patientSex = result.patient_info?.sex || prediction.patient_sex || result.patient_sex || 'Unknown'
  const clinicalGuidance = prediction.clinical_guidance || result.clinical_guidance || result.guidance
  const heatmapData = result.heatmap_base64 || prediction.heatmap_base64 || result.attention_heatmap
  const allPredictions = result.all_predictions || prediction.detailed_predictions
  
  // Handle comprehensive analysis results
  const fractureAnalysis = result.fracture_analysis
  const diseaseAnalysis = result.disease_analysis
  const clinicalSummary = result.clinical_summary

  console.log('ResultsCard received data:', {
    classification,
    boneAge,
    heatmapAvailable: !!heatmapData,
    heatmapLength: heatmapData?.length || 0
  })

  const getStatusConfig = (label) => {
    switch (label.toLowerCase()) {
      case 'normal':
      case 'normal pediatric':
      case 'infant':
        return {
          icon: CheckCircle,
          color: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          borderColor: 'border-green-200 dark:border-green-800',
          priority: 'Normal Development',
          urgency: 'routine'
        }
      case 'fracture':
        return {
          icon: AlertTriangle,
          color: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-800',
          priority: 'High Priority',
          urgency: 'urgent'
        }
      case 'suspicious lesion':
        return {
          icon: Activity,
          color: 'text-yellow-600 dark:text-yellow-400',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
          borderColor: 'border-yellow-200 dark:border-yellow-800',
          priority: 'Medium Priority',
          urgency: 'attention'
        }
      case 'very young':
        return {
          icon: AlertTriangle,
          color: 'text-orange-600 dark:text-orange-400',
          bgColor: 'bg-orange-50 dark:bg-orange-900/20',
          borderColor: 'border-orange-200 dark:border-orange-800',
          priority: 'Needs Evaluation',
          urgency: 'attention'
        }
      case 'young adult':
      case 'mature adult':
        return {
          icon: CheckCircle,
          color: 'text-blue-600 dark:text-blue-400',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20',
          borderColor: 'border-blue-200 dark:border-blue-800',
          priority: 'Mature Skeleton',
          urgency: 'routine'
        }
      default:
        return {
          icon: Brain,
          color: 'text-gray-600 dark:text-gray-400',
          bgColor: 'bg-gray-50 dark:bg-gray-900/20',
          borderColor: 'border-gray-200 dark:border-gray-800',
          priority: 'Requires Review',
          urgency: 'review'
        }
    }
  }

  const config = getStatusConfig(classification)
  const IconComponent = config.icon

  const renderImageView = () => {
    if (selectedView === 'original') {
      return (
        <img
          src={originalImage}
          alt="Original X-ray"
          className="w-full h-full object-contain"
        />
      )
    }
    
    if (selectedView === 'heatmap' && heatmapData) {
      return (
        <img
          src={`data:image/png;base64,${heatmapData}`}
          alt="AI Attention Heatmap"
          className="w-full h-full object-contain"
        />
      )
    }
    
    // Overlay view (default)
    return (
      <div className="relative w-full h-full">
        <img
          src={originalImage}
          alt="X-ray with AI overlay"
          className="w-full h-full object-contain"
        />
        {showHeatmap && heatmapData && (
          <motion.img
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ duration: 0.3 }}
            src={`data:image/png;base64,${heatmapData}`}
            alt="AI Heatmap Overlay"
            className="absolute inset-0 w-full h-full object-contain mix-blend-multiply dark:mix-blend-screen"
          />
        )}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-6xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Display */}
        <div className="medical-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-medical-900 dark:text-white">
              AI Analysis View
            </h3>
            
            {/* View Controls */}
            <div className="flex items-center space-x-2">
              <div className="flex bg-medical-100 dark:bg-medical-700 rounded-lg p-1">
                {[
                  { id: 'original', label: 'Original' },
                  ...(heatmapData ? [
                    { id: 'overlay', label: 'Overlay' },
                    { id: 'heatmap', label: 'Heatmap' }
                  ] : [])
                ].map((view) => (
                  <button
                    key={view.id}
                    onClick={() => setSelectedView(view.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
                      selectedView === view.id
                        ? 'bg-primary-500 text-white shadow-sm'
                        : 'text-medical-600 dark:text-medical-300 hover:text-medical-800 dark:hover:text-white'
                    }`}
                  >
                    {view.label}
                  </button>
                ))}
              </div>

              {selectedView === 'overlay' && heatmapData && (
                <motion.button
                  onClick={() => setShowHeatmap(!showHeatmap)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-lg bg-medical-100 dark:bg-medical-700 hover:bg-medical-200 dark:hover:bg-medical-600 transition-colors duration-200"
                  title={showHeatmap ? 'Hide heatmap' : 'Show heatmap'}
                >
                  {showHeatmap ? (
                    <EyeOff className="w-4 h-4 text-medical-600 dark:text-medical-300" />
                  ) : (
                    <Eye className="w-4 h-4 text-medical-600 dark:text-medical-300" />
                  )}
                </motion.button>
              )}
            </div>
          </div>

          {/* Image Container */}
          <div className="relative aspect-square bg-medical-50 dark:bg-medical-800 rounded-lg overflow-hidden border border-medical-200 dark:border-medical-600">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedView + showHeatmap}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full"
              >
                {renderImageView()}
              </motion.div>
            </AnimatePresence>

            {/* View Label */}
            <div className="absolute top-3 left-3">
              <div className="px-2 py-1 bg-black/70 text-white text-xs rounded-md font-medium">
                {selectedView === 'original' && 'Original Image'}
                {selectedView === 'heatmap' && 'AI Attention Map'}
                {selectedView === 'overlay' && 'Overlay Analysis'}
              </div>
            </div>
          </div>

          {/* Image Info */}
          <div className="mt-4 text-center">
            <p className="text-medical-500 dark:text-medical-400 text-sm">
              {selectedView === 'original' && 'Original X-ray image'}
              {selectedView === 'heatmap' && 'Areas of AI attention highlighted'}
              {selectedView === 'overlay' && 'AI analysis overlaid on original image'}
            </p>
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          {/* Main Result */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className={`p-6 rounded-xl border-2 ${config.bgColor} ${config.borderColor}`}
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-full ${config.bgColor} border ${config.borderColor}`}>
                <IconComponent className={`w-6 h-6 ${config.color}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className={`text-xl font-bold ${config.color}`}>
                      {classification}
                    </h3>
                    {boneAge && (
                      <p className="text-lg font-semibold text-medical-700 dark:text-medical-300 mt-1">
                        Bone Age: {boneAge} years ({boneAgeMonths?.toFixed(0)} months)
                      </p>
                    )}
                    {patientSex && (
                      <p className="text-sm text-medical-500 dark:text-medical-400">
                        Patient: {patientSex}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-medical-500 dark:text-medical-400">Confidence</p>
                    <p className={`text-lg font-bold ${config.color}`}>
                      {(confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center space-x-1">
                    <Target className="w-4 h-4 text-medical-500" />
                    <span className={`text-sm font-medium ${config.color}`}>
                      {config.priority}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-medical-500" />
                    <span className="text-sm text-medical-600 dark:text-medical-400">
                      {config.urgency === 'urgent' && 'Immediate'}
                      {config.urgency === 'attention' && 'Within 24hrs'}
                      {config.urgency === 'routine' && 'Routine'}
                      {config.urgency === 'review' && 'Review needed'}
                    </span>
                  </div>
                </div>

                <p className={`text-sm leading-relaxed ${config.color.replace('600', '700').replace('400', '300')}`}>
                  {clinicalGuidance}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Confidence Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="medical-card p-6"
          >
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <h4 className="text-lg font-semibold text-medical-900 dark:text-white">
                Prediction Breakdown
              </h4>
            </div>

            <div className="space-y-3">
              {allPredictions && Object.entries(allPredictions).map(([label, confidence], index) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 * index }}
                  className="flex items-center justify-between"
                >
                  <span className="text-medical-700 dark:text-medical-300 font-medium text-sm">
                    {label}
                  </span>
                  <div className="flex items-center space-x-3 flex-1 ml-4">
                    <div className="flex-1 bg-medical-200 dark:bg-medical-700 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${confidence * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.2 * index }}
                        className="h-2 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"
                      />
                    </div>
                    <span className="text-medical-600 dark:text-medical-400 text-sm font-medium min-w-[3rem] text-right">
                      {(confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="medical-card p-6"
          >
            <h4 className="text-lg font-semibold text-medical-900 dark:text-white mb-4">
              Actions
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <motion.button
                onClick={onDownloadReport}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                <Download className="w-4 h-4" />
                <span>Download Report</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-medical-100 hover:bg-medical-200 dark:bg-medical-700 dark:hover:bg-medical-600 text-medical-700 dark:text-medical-300 font-medium rounded-lg transition-colors duration-200"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Results</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default ResultsCard
