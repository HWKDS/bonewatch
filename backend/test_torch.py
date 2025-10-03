#!/usr/bin/env python3

import sys
print("Testing PyTorch import...")

try:
    import torch
    print(f"✓ PyTorch imported successfully")
    print(f"✓ PyTorch version: {torch.__version__}")
    print(f"✓ CUDA available: {torch.cuda.is_available()}")
    
    # Test basic tensor operations
    x = torch.randn(2, 3)
    print(f"✓ Basic tensor operation successful: {x.shape}")
    
except ImportError as e:
    print(f"✗ Failed to import PyTorch: {e}")
    sys.exit(1)

print("Testing transformers import...")
try:
    from transformers import AutoModel, AutoImageProcessor
    print("✓ Transformers imported successfully")
except ImportError as e:
    print(f"✗ Failed to import transformers: {e}")
    sys.exit(1)

print("Testing scikit-image import...")
try:
    from skimage.exposure import match_histograms
    print("✓ Scikit-image imported successfully")
except ImportError as e:
    print(f"✗ Failed to import scikit-image: {e}")
    sys.exit(1)

print("\n✓ All dependencies imported successfully!")
print("Testing HuggingFace model loading (this may take a while)...")

try:
    # Test model loading without trust_remote_code first
    print("Loading model...")
    model = AutoModel.from_pretrained("ianpan/bone-age")
    print("✓ Model loaded successfully!")
    
    processor = AutoImageProcessor.from_pretrained("ianpan/bone-age")
    print("✓ Image processor loaded successfully!")
    
except Exception as e:
    print(f"Model loading failed: {e}")
    print("This might be due to trust_remote_code requirement. Let's try with trust_remote_code=True...")
    
    try:
        model = AutoModel.from_pretrained("ianpan/bone-age", trust_remote_code=True)
        processor = AutoImageProcessor.from_pretrained("ianpan/bone-age", trust_remote_code=True)
        print("✓ Model loaded successfully with trust_remote_code=True!")
    except Exception as e2:
        print(f"✗ Model loading failed even with trust_remote_code=True: {e2}")
        sys.exit(1)

print("\n🎉 All tests passed! The HuggingFace model integration should work.")
