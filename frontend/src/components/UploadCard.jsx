import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Image as ImageIcon, X, AlertCircle, CheckCircle, Loader } from 'lucide-react'

const UploadCard = ({ onImageUpload, isAnalyzing, onClear }) => {
  const [uploadedImage, setUploadedImage] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    setError('')
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0]
      if (rejection.errors.find(e => e.code === 'file-too-large')) {
        setError('File size must be less than 10MB')
      } else if (rejection.errors.find(e => e.code === 'file-invalid-type')) {
        setError('Please upload a valid image file (JPEG, PNG, WebP)')
      } else {
        setError('Invalid file. Please try again.')
      }
      return
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      
      try {
        // Create preview URL
        const previewUrl = URL.createObjectURL(file)
        setUploadedImage({
          file,
          preview: previewUrl,
          name: file.name,
          size: file.size
        })
        
        // Call parent callback
        if (onImageUpload) {
          onImageUpload(file, previewUrl)
        }
      } catch (err) {
        setError('Error processing image. Please try again.')
        console.error('Upload error:', err)
      }
    }
  }, [onImageUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  })

  const clearImage = () => {
    if (uploadedImage?.preview) {
      URL.revokeObjectURL(uploadedImage.preview)
    }
    setUploadedImage(null)
    setError('')
    if (onClear) {
      onClear()
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="medical-card p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
            <ImageIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-xl font-semibold text-medical-900 dark:text-white mb-2">
            Upload X-ray
          </h2>
          <p className="text-medical-600 dark:text-medical-400 text-sm">
            Upload a pediatric  X-ray for AI-powered bone age assessment
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!uploadedImage ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div
                {...getRootProps()}
                className={`
                  relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                  transition-all duration-300 ease-in-out
                  ${dragActive || isDragActive
                    ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 scale-105'
                    : 'border-medical-300 dark:border-medical-600 hover:border-primary-400 hover:bg-medical-50 dark:hover:bg-medical-800/50'
                  }
                  ${isAnalyzing ? 'pointer-events-none opacity-50' : ''}
                `}
              >
                <input {...getInputProps()} />
                
                <motion.div
                  animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="mx-auto w-16 h-16 bg-medical-100 dark:bg-medical-700 rounded-full flex items-center justify-center">
                    <Upload className={`w-8 h-8 ${dragActive ? 'text-primary-600' : 'text-medical-400'} transition-colors duration-200`} />
                  </div>
                  
                  <div>
                    <p className="text-medical-700 dark:text-medical-300 font-medium">
                      {dragActive ? 'Drop the X-ray here' : 'Drop your X-ray here, or click to browse'}
                    </p>
                    <p className="text-medical-500 dark:text-medical-500 text-sm mt-2">
                      Supports JPEG, PNG, WebP • Max 10MB
                    </p>
                  </div>
                </motion.div>

                {dragActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-primary-500/10 rounded-xl"
                  />
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Image Preview */}
              <div className="relative group">
                <div className="relative rounded-lg overflow-hidden bg-medical-100 dark:bg-medical-700">
                  <img
                    src={uploadedImage.preview}
                    alt="Uploaded X-ray"
                    className="w-full h-64 object-contain"
                    onLoad={() => console.log('Image loaded successfully')}
                    onError={() => setError('Error loading image preview')}
                  />
                  
                  {/* Clear button */}
                  <motion.button
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={clearImage}
                    className="absolute top-3 right-3 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors duration-200"
                    disabled={isAnalyzing}
                  >
                    <X className="w-4 h-4" />
                  </motion.button>

                  {/* Loading overlay */}
                  {isAnalyzing && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center"
                    >
                      <div className="text-center text-white">
                        <Loader className="w-8 h-8 mx-auto mb-2 animate-spin" />
                        <p className="text-sm font-medium">Analyzing X-ray...</p>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* File info */}
                <div className="mt-3 p-3 bg-medical-50 dark:bg-medical-800 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-medical-700 dark:text-medical-300 font-medium truncate">
                      {uploadedImage.name}
                    </span>
                    <span className="text-medical-500 dark:text-medical-500 ml-2">
                      {formatFileSize(uploadedImage.size)}
                    </span>
                  </div>
                  
                  {!isAnalyzing && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="flex items-center mt-2 text-green-600 dark:text-green-400"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">Ready for analysis</span>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
            >
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                <p className="text-red-800 dark:text-red-300 text-sm font-medium">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h4 className="text-blue-800 dark:text-blue-300 font-medium text-sm mb-2">
            📋 Bone Age Analysis Guidelines
          </h4>
          <ul className="text-blue-700 dark:text-blue-400 text-xs space-y-1">
            <li>• Use clear hand/wrist X-rays (PA view preferred)</li>
            <li>• Best results with pediatric patients (0-18 years)</li>
            <li>• Remove any patient identifying information</li>
            <li>• Include patient sex for optimal accuracy</li>
            <li>• This tool is for educational/research purposes only</li>
          </ul>
        </div>
      </div>
    </motion.div>
  )
}

export default UploadCard
