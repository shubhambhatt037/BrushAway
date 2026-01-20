import { useState, useCallback } from 'react'
import ImageUpload from './components/ImageUpload'
import CanvasEditor from './components/CanvasEditor'
import ResultViewer from './components/ResultViewer'
import Header from './components/Header'
import './App.css'

const STEPS = {
    UPLOAD: 'upload',
    EDIT: 'edit',
    RESULT: 'result'
}

function App() {
    const [step, setStep] = useState(STEPS.UPLOAD)
    const [originalImage, setOriginalImage] = useState(null)
    const [resultImage, setResultImage] = useState(null)
    const [isProcessing, setIsProcessing] = useState(false)
    const [error, setError] = useState(null)

    const handleImageUpload = useCallback((imageData) => {
        setOriginalImage(imageData)
        setError(null)
        setStep(STEPS.EDIT)
    }, [])

    const handleRemoveObject = useCallback(async (imageBase64, maskBase64) => {
        setIsProcessing(true)
        setError(null)

        try {
            const response = await fetch('/api/remove-object', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: imageBase64,
                    mask: maskBase64
                })
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || 'Failed to process image')
            }

            const data = await response.json()
            setResultImage(data.result)
            setStep(STEPS.RESULT)
        } catch (err) {
            console.error('Processing error:', err)
            setError(err.message || 'Failed to remove object. Please try again.')
        } finally {
            setIsProcessing(false)
        }
    }, [])

    const handleEditAgain = useCallback(() => {
        setResultImage(null)
        setStep(STEPS.EDIT)
    }, [])

    const handleStartOver = useCallback(() => {
        setOriginalImage(null)
        setResultImage(null)
        setError(null)
        setStep(STEPS.UPLOAD)
    }, [])

    return (
        <div className="app">
            <Header onLogoClick={handleStartOver} />

            <main className="main-content">
                {error && (
                    <div className="error-banner animate-slide-up">
                        <span>{error}</span>
                        <button onClick={() => setError(null)} className="btn-ghost btn-icon">
                            ✕
                        </button>
                    </div>
                )}

                {step === STEPS.UPLOAD && (
                    <ImageUpload onUpload={handleImageUpload} />
                )}

                {step === STEPS.EDIT && originalImage && (
                    <CanvasEditor
                        image={originalImage}
                        onRemove={handleRemoveObject}
                        onBack={handleStartOver}
                        isProcessing={isProcessing}
                    />
                )}

                {step === STEPS.RESULT && resultImage && (
                    <ResultViewer
                        originalImage={originalImage}
                        resultImage={resultImage}
                        onEditAgain={handleEditAgain}
                        onStartOver={handleStartOver}
                    />
                )}
            </main>

            <footer className="footer">
                <p className="text-muted text-center">
                    Powered by AI • No images stored • Your privacy matters
                </p>
            </footer>
        </div>
    )
}

export default App
