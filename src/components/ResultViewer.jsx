import { Download, RefreshCw, Home } from 'lucide-react'
import './ResultViewer.css'

function ResultViewer({ originalImage, resultImage, onEditAgain, onStartOver }) {
    const handleDownload = () => {
        const link = document.createElement('a')
        link.href = resultImage
        link.download = `brushaway-${Date.now()}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="result-container animate-fade-in">
            <div className="result-header">
                <h2>Object Removed!</h2>
                <p className="text-secondary">Your image is ready to download</p>
            </div>

            <div className="result-comparison">
                <div className="result-card">
                    <span className="result-label">Before</span>
                    <img src={originalImage.src} alt="Original" className="result-image" />
                </div>

                <div className="result-arrow">→</div>

                <div className="result-card result-card-primary">
                    <span className="result-label">After</span>
                    <img src={resultImage} alt="Result" className="result-image" />
                </div>
            </div>

            <div className="result-actions">
                <button onClick={onStartOver} className="btn btn-ghost">
                    <Home size={18} />
                    Start Over
                </button>
                <button onClick={onEditAgain} className="btn btn-secondary">
                    <RefreshCw size={18} />
                    Edit Again
                </button>
                <button onClick={handleDownload} className="btn btn-primary btn-lg">
                    <Download size={18} />
                    Download Image
                </button>
            </div>
        </div>
    )
}

export default ResultViewer
