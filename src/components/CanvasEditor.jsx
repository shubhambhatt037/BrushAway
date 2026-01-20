import { useRef, useState, useEffect, useCallback } from 'react'
import { Stage, Layer, Image as KonvaImage, Line } from 'react-konva'
import Toolbar from './Toolbar'
import { ArrowLeft, Loader2 } from 'lucide-react'
import './CanvasEditor.css'

const TOOLS = {
    BRUSH: 'brush',
    ERASER: 'eraser'
}

function CanvasEditor({ image, onRemove, onBack, isProcessing }) {
    const containerRef = useRef(null)
    const stageRef = useRef(null)
    const [loadedImage, setLoadedImage] = useState(null)
    const [lines, setLines] = useState([])
    const [isDrawing, setIsDrawing] = useState(false)
    const [tool, setTool] = useState(TOOLS.BRUSH)
    const [brushSize, setBrushSize] = useState(30)
    const [stageSize, setStageSize] = useState({ width: 800, height: 600 })
    const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 })
    const [scale, setScale] = useState(1)

    // Load image
    useEffect(() => {
        const img = new window.Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
            setLoadedImage(img)
        }
        img.src = image.src
    }, [image.src])

    // Calculate stage size and image positioning
    useEffect(() => {
        if (!loadedImage || !containerRef.current) return

        const updateSize = () => {
            const container = containerRef.current
            const containerWidth = container.offsetWidth
            const containerHeight = container.offsetHeight || 500

            const imgRatio = loadedImage.width / loadedImage.height
            const containerRatio = containerWidth / containerHeight

            let newWidth, newHeight, newScale

            if (imgRatio > containerRatio) {
                // Image is wider
                newWidth = Math.min(containerWidth, loadedImage.width)
                newScale = newWidth / loadedImage.width
                newHeight = loadedImage.height * newScale
            } else {
                // Image is taller
                newHeight = Math.min(containerHeight, loadedImage.height)
                newScale = newHeight / loadedImage.height
                newWidth = loadedImage.width * newScale
            }

            setScale(newScale)
            setStageSize({ width: newWidth, height: newHeight })
            setImageOffset({
                x: 0,
                y: 0
            })
        }

        updateSize()
        window.addEventListener('resize', updateSize)
        return () => window.removeEventListener('resize', updateSize)
    }, [loadedImage])

    const handleMouseDown = useCallback((e) => {
        if (isProcessing) return

        setIsDrawing(true)
        const pos = e.target.getStage().getPointerPosition()

        setLines(prev => [...prev, {
            tool,
            points: [pos.x, pos.y],
            brushSize
        }])
    }, [tool, brushSize, isProcessing])

    const handleMouseMove = useCallback((e) => {
        if (!isDrawing || isProcessing) return

        const stage = e.target.getStage()
        const point = stage.getPointerPosition()

        setLines(prev => {
            const lastLine = prev[prev.length - 1]
            if (!lastLine) return prev

            const newLastLine = {
                ...lastLine,
                points: [...lastLine.points, point.x, point.y]
            }
            return [...prev.slice(0, -1), newLastLine]
        })
    }, [isDrawing, isProcessing])

    const handleMouseUp = useCallback(() => {
        setIsDrawing(false)
    }, [])

    const handleClear = useCallback(() => {
        setLines([])
    }, [])

    const generateMask = useCallback(() => {
        if (!loadedImage) return null

        // Create a canvas at the original image size
        const canvas = document.createElement('canvas')
        canvas.width = loadedImage.width
        canvas.height = loadedImage.height
        const ctx = canvas.getContext('2d')

        // Fill with black (areas to keep)
        ctx.fillStyle = 'black'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // Draw white where the user painted (areas to remove)
        ctx.strokeStyle = 'white'
        ctx.fillStyle = 'white'
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        lines.forEach(line => {
            if (line.tool === TOOLS.ERASER) return // Skip eraser strokes for mask

            ctx.lineWidth = line.brushSize / scale // Adjust for scale
            ctx.beginPath()

            const points = line.points
            if (points.length >= 2) {
                ctx.moveTo(points[0] / scale, points[1] / scale)

                for (let i = 2; i < points.length; i += 2) {
                    ctx.lineTo(points[i] / scale, points[i + 1] / scale)
                }
                ctx.stroke()
            }
        })

        return canvas.toDataURL('image/png')
    }, [loadedImage, lines, scale])

    const handleRemove = useCallback(() => {
        const maskBase64 = generateMask()
        if (!maskBase64) return

        // Get original image as base64
        const imageBase64 = image.src

        onRemove(imageBase64, maskBase64)
    }, [generateMask, image.src, onRemove])

    const hasMask = lines.some(line => line.tool === TOOLS.BRUSH)

    return (
        <div className="editor-container animate-fade-in">
            <div className="editor-header">
                <button onClick={onBack} className="btn btn-ghost">
                    <ArrowLeft size={18} />
                    Back
                </button>
                <h2>Brush over objects to remove</h2>
                <div style={{ width: 80 }} /> {/* Spacer for centering */}
            </div>

            <div className="editor-layout">
                <Toolbar
                    tool={tool}
                    setTool={setTool}
                    brushSize={brushSize}
                    setBrushSize={setBrushSize}
                    onClear={handleClear}
                    onRemove={handleRemove}
                    isProcessing={isProcessing}
                    hasMask={hasMask}
                    TOOLS={TOOLS}
                />

                <div className="canvas-wrapper" ref={containerRef}>
                    {loadedImage ? (
                        <Stage
                            ref={stageRef}
                            width={stageSize.width}
                            height={stageSize.height}
                            onMouseDown={handleMouseDown}
                            onMousemove={handleMouseMove}
                            onMouseup={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            onTouchStart={handleMouseDown}
                            onTouchMove={handleMouseMove}
                            onTouchEnd={handleMouseUp}
                            style={{
                                cursor: isProcessing ? 'wait' : 'crosshair',
                                borderRadius: 'var(--radius-lg)',
                                boxShadow: 'var(--shadow-lg)'
                            }}
                        >
                            {/* Background image layer */}
                            <Layer>
                                <KonvaImage
                                    image={loadedImage}
                                    x={imageOffset.x}
                                    y={imageOffset.y}
                                    width={stageSize.width}
                                    height={stageSize.height}
                                />
                            </Layer>

                            {/* Mask layer - separate layer for proper eraser support */}
                            <Layer>
                                {lines.map((line, i) => (
                                    <Line
                                        key={i}
                                        points={line.points}
                                        stroke={line.tool === TOOLS.BRUSH ? 'rgba(239, 68, 68, 0.5)' : 'rgba(239, 68, 68, 0.5)'}
                                        strokeWidth={line.brushSize}
                                        tension={0.5}
                                        lineCap="round"
                                        lineJoin="round"
                                        globalCompositeOperation={
                                            line.tool === TOOLS.ERASER ? 'destination-out' : 'source-over'
                                        }
                                    />
                                ))}
                            </Layer>
                        </Stage>
                    ) : (
                        <div className="canvas-loading">
                            <Loader2 className="animate-spin" size={32} />
                            <span>Loading image...</span>
                        </div>
                    )}

                    {isProcessing && (
                        <div className="processing-overlay">
                            <div className="processing-content">
                                <Loader2 className="animate-spin" size={40} />
                                <p>Removing objects with AI...</p>
                                <span className="text-muted">This may take a few seconds</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <p className="editor-hint text-muted text-center">
                Tip: Use a larger brush for big objects, smaller for details
            </p>
        </div>
    )
}

export default CanvasEditor
