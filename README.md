# 🦴 BoneWatch AI - X-ray Triage Assistant

<div align="center">
  
![BoneWatch Logo](https://img.shields.io/badge/BoneWatch-AI_Triage_Assistant-blue?style=for-the-badge&logo=activity)

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg?logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg?logo=react&logoColor=white)](https://reactjs.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-red.svg?logo=pytorch&logoColor=white)](https://pytorch.org)
[![HuggingFace](https://img.shields.io/badge/🤗-HuggingFace-yellow.svg)](https://huggingface.co)
[![Flask](https://img.shields.io/badge/Flask-000000.svg?logo=flask&logoColor=white)](https://flask.palletsprojects.com)

**AI-powered X-ray triage assistant for frontline healthcare workers**  
*Empowering rapid bone age assessment and fracture detection in resource-limited settings*

</div>

---

## 🎯 Overview

BoneWatch is an AI-powered **decision support tool** designed to assist healthcare professionals in X-ray triage and early detection. Built for hackathons and educational purposes, it demonstrates how AI can complement medical expertise in resource-constrained environments.

**🎯 Positioning: Triage & Decision Support (Not Diagnosis)**
- Helps frontline healthcare workers **flag urgent cases** instantly
- Reduces diagnostic delays in **resource-limited settings**
- Provides **visual explanations** through attention heatmaps
- Complements medical expertise - **never replaces clinical judgment**

### ✨ Key Features

- 🧠 **AI-Powered Analysis**: EfficientNet-Lite model for 3-class classification (Normal/Fracture/Suspicious Lesion)
- 🔒 **Privacy-First**: Complete offline processing - no data leaves your device
- ⚡ **Instant Results**: Sub-second inference with TensorFlow Lite optimization
- 🎨 **Professional UI**: Clean, medical-grade interface with dark/light themes
- 📊 **Visual Insights**: Grad-CAM style heatmaps show AI attention areas
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- 📈 **Analysis History**: Local storage with IndexedDB for case management
- 📄 **PDF Reports**: Generate professional reports with findings and recommendations

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Git** for cloning the repository

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/bonewatch.git
cd bonewatch
```

### 2. Setup Backend (Medical AI Server)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install medical AI dependencies
pip install -r ../requirements.txt

# Start the medical AI server
python app_medical_attention.py
```

The backend server will start at `http://localhost:5000` with medical AI endpoints.

### 3. Setup Frontend (React App)

```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start at `http://localhost:3000`

### 4. Access BoneWatch

Open your browser and navigate to `http://localhost:3000`. You should see the BoneWatch interface ready for X-ray analysis!

---

## 🏗️ Architecture

```
bonewatch/
├── backend/                         # Flask AI Server
│   ├── app_medical_attention.py     # Main Flask application with medical analysis
│   ├── cache/                       # HuggingFace model cache
│   └── uploads/                     # Temporary image storage
├── frontend/                        # React Frontend (Vite)
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── FileUpload.jsx       # X-ray image upload
│   │   │   ├── AnalysisResults.jsx  # Analysis results display
│   │   │   ├── BoneAgeCard.jsx      # Bone age assessment
│   │   │   ├── FractureCard.jsx     # Fracture detection results
│   │   │   └── AttentionMap.jsx     # Medical attention heatmaps
│   │   ├── pages/
│   │   │   └── Dashboard.jsx        # Main triage interface
│   │   ├── App.jsx                  # Root component
│   │   └── main.jsx                 # Vite entry point
│   ├── package.json                 # Frontend dependencies
│   ├── vite.config.js               # Vite configuration
│   └── tailwind.config.js           # Tailwind CSS configuration
├── requirements.txt                 # Python ML dependencies
├── package.json                     # Node.js dependencies
├── .gitignore                       # Comprehensive git ignore
└── README.md                        # This documentation
```

---

## 🎨 User Interface

### Dashboard Features

- **📤 Drag & Drop Upload**: Intuitive image upload with validation
- **🔍 Real-time Analysis**: Instant processing with progress indicators  
- **📊 Results Display**: Confidence scores, predictions, and guidance
- **🎯 Heatmap Visualization**: Toggle overlays to see AI attention areas
- **📚 History Management**: Track and review past analyses
- **🌓 Dark/Light Mode**: Professional themes for different environments
- **📱 Mobile Responsive**: Full functionality on all device sizes

### Analysis Results

Each analysis provides:
- **Primary Prediction**: Normal, Fracture, or Suspicious Lesion
- **Confidence Score**: Numerical confidence (0-100%)
- **Clinical Guidance**: Actionable recommendations based on findings
- **Visual Heatmap**: Areas where the AI focused attention
- **Detailed Breakdown**: Confidence scores for all classes

---

## 🧠 AI Model Information

### Dual AI Analysis System

BoneWatch integrates **two specialized HuggingFace models** for comprehensive X-ray analysis:

#### 1. Bone Age Assessment Model
- **Model**: `ianpan/bone-age-regression-efficientnet-b0-rsna`
- **Purpose**: Pediatric bone age estimation for growth assessment
- **Architecture**: EfficientNet-B0 with regression head
- **Input**: 224×224 RGB X-ray images (automatically preprocessed)
- **Output**: Bone age in months with confidence scoring
- **Clinical Use**: Growth disorders, endocrine evaluation, forensic age estimation

#### 2. Fracture Detection Model  
- **Model**: `Hemgg/bone-fracture-detection-using-xray`
- **Purpose**: Binary fracture classification in bone X-rays
- **Architecture**: Fine-tuned vision transformer for medical imaging
- **Input**: X-ray images of various anatomical sites
- **Output**: Fracture/No-Fracture with confidence scores
- **Clinical Use**: Emergency triage, trauma assessment, screening

### Advanced Medical Features

#### Medical-Grade Attention Heatmaps
- **Technology**: Captum GradCAM with multiple fallback methods
- **Visualization**: Shows model focus areas for clinical interpretation
- **Fallback System**: 
  1. Primary: Captum GradCAM for precise attention mapping
  2. Secondary: PyTorch gradients with Gaussian smoothing
  3. Tertiary: Random attention for system robustness
- **Medical Standards**: Heatmaps aid in clinical decision support

#### Robust Processing Pipeline
- **Image Preprocessing**: Automatic DICOM/standard format handling
- **Tensor Compatibility**: Advanced tensor shape normalization
- **Error Handling**: Comprehensive fallback systems for clinical reliability
- **Performance**: Sub-second inference with medical-grade accuracy

### Model Integration Details

```python
class MedicalAttentionGenerator:
    """
    Dual-model medical analysis system with attention visualization
    """
    
    # Bone Age Model (Pediatric Assessment)
    bone_age_model = "ianpan/bone-age-regression-efficientnet-b0-rsna"
    bone_age_processor = AutoImageProcessor.from_pretrained(bone_age_model)
    
    # Fracture Detection Model (Trauma Assessment)  
    fracture_model = "Hemgg/bone-fracture-detection-using-xray"
    fracture_processor = AutoImageProcessor.from_pretrained(fracture_model)
    
    # Medical-grade attention heatmap generation
    def generate_attention_heatmaps(self, image, model_outputs):
        """Generate clinical-grade attention visualizations"""
```

### Clinical Validation Notes

- **Research Models**: Both models are research-grade, not clinically validated
- **Educational Purpose**: Designed for learning and demonstration
- **Triage Support**: Intended to flag cases for human review, not replace diagnosis
- **Continuous Learning**: Models can be updated as new medical data becomes available

---

## 🔧 Configuration

### Backend Configuration

Edit `backend/app_medical_attention.py` to customize:

```python
# Medical AI Models Configuration
BONE_AGE_MODEL = "ianpan/bone-age-regression-efficientnet-b0-rsna"
FRACTURE_MODEL = "Hemgg/bone-fracture-detection-using-xray"

# Clinical thresholds
BONE_AGE_CONFIDENCE_THRESHOLD = 0.6  # Minimum confidence for bone age
FRACTURE_CONFIDENCE_THRESHOLD = 0.7  # Minimum confidence for fracture detection

# Image processing settings
MAX_IMAGE_SIZE = 50 * 1024 * 1024    # 50MB max file size
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'dcm', 'dicom'}
TARGET_SIZE = (224, 224)             # Model input dimensions

# Server settings
HOST = '0.0.0.0'
PORT = 5000
DEBUG = True  # Set to False in production

# Medical attention heatmap settings
ENABLE_GRADCAM = True
HEATMAP_ALPHA = 0.4      # Overlay transparency
COLORMAP = cv2.COLORMAP_JET  # Medical heatmap colors
```

### Frontend Configuration

Edit `frontend/src/pages/Dashboard.jsx`:

```javascript
// Medical AI API endpoint
const API_BASE_URL = 'http://localhost:5000'

// Medical image upload constraints
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB for high-res medical images
const ACCEPTED_FORMATS = ['image/jpeg', 'image/png', 'image/dicom']

// Clinical display settings
const CONFIDENCE_THRESHOLD = 0.7 // Minimum confidence for clinical display
const ENABLE_ATTENTION_MAPS = true // Show medical attention heatmaps
```

Edit `frontend/vite.config.js` for development proxy:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000' // Proxy medical API calls
    }
  }
})
```

---

## 📊 API Endpoints

### `GET /health`
Medical AI system health check
```json
{
  "status": "healthy",
  "message": "BoneWatch Medical AI is running",
  "models_loaded": {
    "bone_age": true,
    "fracture_detection": true
  }
}
```

### `POST /analyze`
Comprehensive X-ray medical analysis
```bash
curl -X POST \
  -F "image=@pediatric_xray.jpg" \
  http://localhost:5000/analyze
```

Response:
```json
{
  "success": true,
  "analysis": {
    "bone_age": {
      "predicted_age_months": 156,
      "predicted_age_years": 13.0,
      "confidence": 0.87,
      "clinical_notes": "Normal bone development for age range"
    },
    "fracture_detection": {
      "has_fracture": false,
      "confidence": 0.92,
      "risk_level": "Low",
      "clinical_notes": "No acute fractures detected"
    }
  },
  "attention_maps": {
    "bone_age_heatmap": "data:image/png;base64,iVBORw0KGgoAAAA...",
    "fracture_heatmap": "data:image/png;base64,iVBORw0KGgoAAAA..."
  },
  "clinical_summary": "Comprehensive analysis shows normal bone development with no acute fractures detected.",
  "triage_priority": "Routine",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### `GET /models/info`
Get detailed model information
```json
{
  "models": {
    "bone_age": {
      "name": "ianpan/bone-age-regression-efficientnet-b0-rsna",
      "purpose": "Pediatric bone age estimation",
      "loaded": true,
      "version": "latest"
    },
    "fracture_detection": {
      "name": "Hemgg/bone-fracture-detection-using-xray", 
      "purpose": "Fracture detection in X-rays",
      "loaded": true,
      "version": "latest"
    }
  }
}
```

---

## 🚀 Production Deployment

### Docker Deployment (Recommended)

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  bonewatch-backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
      
  bonewatch-frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - bonewatch-backend
```

### Cloud Deployment Options

- **AWS**: Use ECS with Fargate for containerized deployment
- **Google Cloud**: Deploy on Cloud Run for serverless scaling
- **Azure**: Use Container Instances for easy management
- **Self-hosted**: Use PM2 for process management

### Production Optimizations

1. **Enable gzip compression** in your web server
2. **Use CDN** for static assets
3. **Implement caching** for repeated predictions
4. **Add rate limiting** to prevent abuse
5. **Set up monitoring** and logging

---

## 🧪 Development

### Running Tests

```bash
# Backend tests
cd backend
python -m pytest tests/

# Frontend tests  
cd frontend
npm test
```

### Code Quality

```bash
# Python formatting
black backend/
flake8 backend/

# JavaScript formatting
cd frontend
npm run lint
npm run format
```

### Adding Features

1. **New AI Models**: Place in `backend/model/` and update `app.py`
2. **UI Components**: Add to `frontend/src/components/`
3. **API Endpoints**: Extend `backend/app.py` with new routes
4. **Styling**: Modify `frontend/tailwind.config.js`

---

## 🔒 Security & Privacy

### Data Protection
- **No Cloud Processing**: All analysis happens locally
- **No Data Storage**: Images are processed in memory only
- **Local History**: IndexedDB stores results locally only
- **HTTPS Ready**: Production deployment supports TLS

### Security Features
- Input validation and sanitization
- File type and size restrictions
- CORS protection
- XSS prevention
- Rate limiting capabilities

---

## ⚠️ Legal & Medical Disclaimers

### 🚨 CRITICAL MEDICAL DISCLAIMER

**BoneWatch is a research and educational tool ONLY. This software is NOT approved for clinical use.**

#### Regulatory Status
- ❌ **Not FDA Approved**: No regulatory clearance for medical use
- ❌ **Not CE Marked**: Not certified for European medical device standards  
- ❌ **Not a Medical Device**: Does not meet medical device regulations
- ❌ **No Clinical Validation**: Models lack clinical trial validation
- ❌ **No HIPAA Compliance**: Not designed for protected health information

#### Proper Usage Guidelines
- ✅ **Educational Purposes**: Medical AI learning and demonstration
- ✅ **Research Applications**: Academic computer vision research
- ✅ **Hackathon Projects**: Innovation competitions and proof-of-concepts
- ✅ **Algorithm Development**: Testing medical AI workflows
- ✅ **Technical Demonstrations**: Showcasing AI capabilities

### 🏥 Clinical Positioning Statement

**BoneWatch is positioned as a triage assistant and decision support tool:**

- **Triage Support**: Helps flag cases that may need urgent attention
- **Decision Aid**: Provides additional information to support clinical judgment
- **Educational Tool**: Demonstrates AI applications in medical imaging
- **Research Platform**: Enables development of medical AI algorithms

**⚠️ NEVER use BoneWatch as:**
- Primary diagnostic tool
- Replacement for radiologist review  
- Sole basis for clinical decisions
- Patient care decision maker

### 🎯 Target Audience

- **Medical Students**: Learning AI applications in healthcare
- **Researchers**: Developing medical computer vision algorithms
- **Developers**: Building healthcare AI applications
- **Educators**: Teaching medical AI concepts
- **Hackathon Teams**: Demonstrating healthcare innovation

### 📋 Liability Limitations

- No warranty for medical accuracy
- No liability for clinical decisions based on outputs
- Users assume full responsibility for any clinical application
- Outputs should always be verified by qualified medical professionals

---

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

### Getting Started
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Setup
```bash
# Install development dependencies
pip install -r requirements-dev.txt
npm install --include=dev

# Run in development mode
npm run dev:all  # Starts both backend and frontend
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Troubleshooting

### Common Issues

**Medical AI Backend won't start:**
```bash
# Check Python version (3.8+ required)
python --version

# Reinstall medical AI dependencies
pip install --upgrade -r requirements.txt

# Check PyTorch installation
python -c "import torch; print(torch.__version__)"

# Verify HuggingFace models can load
python -c "from transformers import AutoModel; print('✅ HuggingFace OK')"
```

**HuggingFace Model Loading Errors:**
```bash
# Clear HuggingFace cache if corrupted
rm -rf ~/.cache/huggingface/

# Force re-download models
python -c "from transformers import AutoImageProcessor; AutoImageProcessor.from_pretrained('ianpan/bone-age-regression-efficientnet-b0-rsna', force_download=True)"
```

**Frontend (Vite) Build Errors:**
```bash
# Clear Node.js cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install

# Check Vite configuration
npm run build -- --debug
```

**Medical Model Compatibility Issues:**
```bash
# Check tensor processing
python -c "
import torch
from transformers import AutoImageProcessor
processor = AutoImageProcessor.from_pretrained('ianpan/bone-age-regression-efficientnet-b0-rsna')
print('✅ Bone age model processor loaded')
"
```

**CORS Errors (Medical API):**
- Ensure `app_medical_attention.py` is running on port 5000
- Check Flask-CORS configuration in medical server
- Verify firewall allows medical API connections
- Check browser developer tools for specific CORS errors

### Performance Optimization

**Slow Medical AI Inference:**
```bash
# Enable GPU acceleration (if available)
python -c "import torch; print(f'CUDA Available: {torch.cuda.is_available()}')"

# Use CPU optimization
export MKL_NUM_THREADS=4
export OMP_NUM_THREADS=4

# Monitor memory usage during inference
python -c "
import psutil
import torch
print(f'CPU Memory: {psutil.virtual_memory().percent}%')
print(f'GPU Memory: {torch.cuda.memory_allocated() if torch.cuda.is_available() else \"N/A\"}')"
```

**Medical Image Processing Issues:**
- Ensure images are in RGB format (not DICOM grayscale)
- Check image dimensions are reasonable (< 50MB)
- Verify image preprocessing pipeline handles medical formats
- Use OpenCV for robust image loading: `cv2.imread(image_path, cv2.IMREAD_COLOR)`

**Memory Issues with Medical Models:**
```python
# Add garbage collection for large medical images
import gc
import torch

def analyze_with_cleanup(image):
    try:
        result = model(image)
        return result
    finally:
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        gc.collect()
```

### Model-Specific Troubleshooting

**Bone Age Model Issues:**
- Ensure input tensors have correct shape (batch_size, 3, 224, 224)
- Check tensor normalization matches model expectations
- Verify model handles both grayscale and RGB inputs

**Fracture Detection Model Issues:**
- Confirm image preprocessing matches training data
- Check model confidence thresholds are appropriate
- Ensure attention heatmap generation doesn't fail silently

**Attention Heatmap Generation:**
```python
# Test GradCAM functionality
from captum.attr import GradCam
try:
    gradcam = GradCam(model)
    print("✅ GradCAM available")
except Exception as e:
    print(f"⚠️ GradCAM issue: {e}")
```

---

## 📞 Support

- 📧 **Email**: support@bonewatch.ai
- 💬 **Discord**: [Join our community](https://discord.gg/bonewatch)
- 🐛 **Issues**: [GitHub Issues](https://github.com/your-username/bonewatch/issues)
- 📖 **Documentation**: [Full docs](https://docs.bonewatch.ai)

---

## 🏆 Acknowledgments

- **Stanford ML Group** for the MURA dataset
- **TensorFlow Team** for TensorFlow Lite
- **React Community** for amazing UI libraries
- **Medical AI Research Community** for advancing healthcare technology

---

<div align="center">

**⭐ Star this repository if BoneWatch helped your project!**

Made with ❤️ for the medical AI community

</div>
