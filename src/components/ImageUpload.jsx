import { useState, useRef, useCallback } from 'react'
import { Upload, Image as ImageIcon, X } from 'lucide-react'
import './ImageUpload.css'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/jpg']

function ImageUpload({ onUpload }) {
    const [isDragging, setIsDragging] = useState(false)
    const [preview, setPreview] = useState(null)
    const [error, setError] = useState(null)
    const fileInputRef = useRef(null)

    const validateFile = (file) => {
        if (!ACCEPTED_TYPES.includes(file.type)) {
            return 'Please upload a JPG or PNG image'
        }
        if (file.size > MAX_FILE_SIZE) {
            return 'Image must be less than 10MB'
        }
        return null
    }

    const processFile = useCallback((file) => {
        const validationError = validateFile(file)
        if (validationError) {
            setError(validationError)
            return
        }

        setError(null)
        const reader = new FileReader()

        reader.onload = (e) => {
            const imageData = {
                src: e.target.result,
                name: file.name,
                type: file.type
            }
            setPreview(imageData)
        }

        reader.onerror = () => {
            setError('Failed to read file')
        }

        reader.readAsDataURL(file)
    }, [])

    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)

        const file = e.dataTransfer.files[0]
        if (file) {
            processFile(file)
        }
    }

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            processFile(file)
        }
    }

    const handleClick = () => {
        fileInputRef.current?.click()
    }

    const handleContinue = () => {
        if (preview) {
            onUpload(preview)
        }
    }

    const handleClear = () => {
        setPreview(null)
        setError(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <div className="upload-container animate-fade-in">
            <div className="upload-header">
                <h1>Remove Objects from Images</h1>
                <p className="text-secondary">
                    Upload an image, brush over what you want to remove, and let AI do the magic
                </p>
            </div>

            {!preview ? (
                <div
                    className={`dropzone ${isDragging ? 'dropzone-active' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleClick}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={handleFileChange}
                        className="file-input"
                    />

                    <div className="dropzone-content">
                        <div className="upload-icon-wrapper">
                            <Upload className="upload-icon" />
                        </div>
                        <h3>Drop your image here</h3>
                        <p className="text-muted">or click to browse</p>
                        <div className="upload-formats">
                            <ImageIcon size={14} />
                            <span>JPG, PNG • Max 10MB</span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="preview-container">
                    <div className="preview-header">
                        <span className="preview-name">{preview.name}</span>
                        <button onClick={handleClear} className="btn btn-ghost btn-icon">
                            <X size={18} />
                        </button>
                    </div>

                    <div className="preview-image-wrapper">
                        <img src={preview.src} alt="Preview" className="preview-image" />
                    </div>

                    <div className="preview-actions">
                        <button onClick={handleClear} className="btn btn-secondary">
                            Choose Different
                        </button>
                        <button onClick={handleContinue} className="btn btn-primary btn-lg">
                            Continue to Edit
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <div className="upload-error">
                    {error}
                </div>
            )}
        </div>
    )
}

export default ImageUpload
