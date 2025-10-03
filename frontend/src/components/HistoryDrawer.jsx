import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  History, 
  X, 
  Calendar, 
  Eye, 
  Trash2, 
  Download, 
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  Activity,
  Brain
} from 'lucide-react'

const HistoryDrawer = ({ isOpen, onClose, history, onViewResult, onDeleteResult, onClearHistory }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLabel, setFilterLabel] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const filteredHistory = history
    .filter(item => {
      const matchesSearch = item.originalFileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.result?.label?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesFilter = filterLabel === 'all' || item.result?.label?.toLowerCase() === filterLabel.toLowerCase()
      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.timestamp) - new Date(a.timestamp)
      } else if (sortBy === 'oldest') {
        return new Date(a.timestamp) - new Date(b.timestamp)
      } else if (sortBy === 'confidence') {
        return (b.result?.confidence || 0) - (a.result?.confidence || 0)
      }
      return 0
    })

  const getStatusIcon = (label) => {
    switch (label?.toLowerCase()) {
      case 'normal':
        return { icon: CheckCircle, color: 'text-green-500' }
      case 'fracture':
        return { icon: AlertTriangle, color: 'text-red-500' }
      case 'suspicious lesion':
        return { icon: Activity, color: 'text-yellow-500' }
      default:
        return { icon: Brain, color: 'text-gray-500' }
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const getFilterCounts = () => {
    const counts = history.reduce((acc, item) => {
      const label = item.result?.label?.toLowerCase() || 'unknown'
      acc[label] = (acc[label] || 0) + 1
      acc.total++
      return acc
    }, { total: 0 })
    return counts
  }

  const filterCounts = getFilterCounts()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 lg:w-[500px] bg-white dark:bg-medical-900 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-medical-200 dark:border-medical-700">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                  <History className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-medical-900 dark:text-white">
                    Analysis History
                  </h2>
                  <p className="text-sm text-medical-500 dark:text-medical-400">
                    {filteredHistory.length} of {history.length} results
                  </p>
                </div>
              </div>
              
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-lg bg-medical-100 hover:bg-medical-200 dark:bg-medical-800 dark:hover:bg-medical-700 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-medical-600 dark:text-medical-400" />
              </motion.button>
            </div>

            {/* Search and Filters */}
            <div className="p-4 border-b border-medical-200 dark:border-medical-700 space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-medical-400" />
                <input
                  type="text"
                  placeholder="Search by filename or result..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-medical-50 dark:bg-medical-800 border border-medical-200 dark:border-medical-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors duration-200"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <select
                  value={filterLabel}
                  onChange={(e) => setFilterLabel(e.target.value)}
                  className="px-3 py-1 text-sm bg-medical-50 dark:bg-medical-800 border border-medical-200 dark:border-medical-700 rounded-md focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Results ({filterCounts.total})</option>
                  {filterCounts.normal && <option value="normal">Normal ({filterCounts.normal})</option>}
                  {filterCounts.fracture && <option value="fracture">Fracture ({filterCounts.fracture})</option>}
                  {filterCounts['suspicious lesion'] && <option value="suspicious lesion">Suspicious ({filterCounts['suspicious lesion']})</option>}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1 text-sm bg-medical-50 dark:bg-medical-800 border border-medical-200 dark:border-medical-700 rounded-md focus:ring-2 focus:ring-primary-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="confidence">By Confidence</option>
                </select>
              </div>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto">
              {filteredHistory.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full p-8 text-center"
                >
                  <div className="w-16 h-16 bg-medical-100 dark:bg-medical-800 rounded-full flex items-center justify-center mb-4">
                    <History className="w-8 h-8 text-medical-400" />
                  </div>
                  <h3 className="text-lg font-medium text-medical-700 dark:text-medical-300 mb-2">
                    {searchTerm || filterLabel !== 'all' ? 'No matching results' : 'No analysis history'}
                  </h3>
                  <p className="text-medical-500 dark:text-medical-400 text-sm">
                    {searchTerm || filterLabel !== 'all' 
                      ? 'Try adjusting your search or filter criteria' 
                      : 'Upload and analyze X-ray images to see results here'
                    }
                  </p>
                  {(searchTerm || filterLabel !== 'all') && (
                    <motion.button
                      onClick={() => {
                        setSearchTerm('')
                        setFilterLabel('all')
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="mt-4 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                    >
                      Clear Filters
                    </motion.button>
                  )}
                </motion.div>
              ) : (
                <div className="p-4 space-y-3">
                  {filteredHistory.map((item, index) => {
                    const { icon: StatusIcon, color } = getStatusIcon(item.result?.label)
                    const { date, time } = formatDate(item.timestamp)
                    
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-medical-50 dark:bg-medical-800 rounded-lg p-4 hover:bg-medical-100 dark:hover:bg-medical-700 transition-colors duration-200 border border-medical-200 dark:border-medical-600"
                      >
                        <div className="flex items-start space-x-3">
                          {/* Thumbnail */}
                          <div className="w-12 h-12 bg-medical-200 dark:bg-medical-600 rounded-lg overflow-hidden flex-shrink-0">
                            {item.imagePreview ? (
                              <img
                                src={item.imagePreview}
                                alt="X-ray thumbnail"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <StatusIcon className={`w-6 h-6 ${color}`} />
                              </div>
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-medium text-medical-900 dark:text-white text-sm truncate">
                                  {item.originalFileName || 'Unnamed file'}
                                </p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <StatusIcon className={`w-4 h-4 ${color}`} />
                                  <span className={`text-sm font-medium ${color}`}>
                                    {item.result?.label || 'Unknown'}
                                  </span>
                                  {item.result?.confidence && (
                                    <span className="text-xs text-medical-500 dark:text-medical-400">
                                      {(item.result.confidence * 100).toFixed(1)}%
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-xs text-medical-500 dark:text-medical-400">
                              <div className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{date} at {time}</span>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center space-x-2 mt-3">
                              <motion.button
                                onClick={() => onViewResult(item)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center space-x-1 px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-md transition-colors duration-200"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View</span>
                              </motion.button>
                              
                              <motion.button
                                onClick={() => onDeleteResult(item.id)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center space-x-1 px-3 py-1 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium rounded-md transition-colors duration-200"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {history.length > 0 && (
              <div className="p-4 border-t border-medical-200 dark:border-medical-700">
                <motion.button
                  onClick={onClearHistory}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 font-medium rounded-lg transition-colors duration-200"
                >
                  Clear All History
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default HistoryDrawer
