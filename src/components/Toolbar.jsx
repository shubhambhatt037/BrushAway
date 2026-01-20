import { Paintbrush, Eraser, Trash2, Wand2 } from 'lucide-react'
import './Toolbar.css'

function Toolbar({
    tool,
    setTool,
    brushSize,
    setBrushSize,
    onClear,
    onRemove,
    isProcessing,
    hasMask,
    TOOLS
}) {
    return (
        <div className="toolbar">
            <div className="toolbar-section">
                <span className="toolbar-label">Tools</span>
                <div className="tool-buttons">
                    <button
                        className={`tool-btn ${tool === TOOLS.BRUSH ? 'active' : ''}`}
                        onClick={() => setTool(TOOLS.BRUSH)}
                        title="Brush - Paint over objects to remove"
                    >
                        <Paintbrush size={20} />
                    </button>
                    <button
                        className={`tool-btn ${tool === TOOLS.ERASER ? 'active' : ''}`}
                        onClick={() => setTool(TOOLS.ERASER)}
                        title="Eraser - Remove painted areas"
                    >
                        <Eraser size={20} />
                    </button>
                </div>
            </div>

            <div className="toolbar-section">
                <span className="toolbar-label">Brush Size</span>
                <div className="brush-size-control">
                    <input
                        type="range"
                        min="5"
                        max="100"
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="brush-slider"
                    />
                    <span className="brush-size-value">{brushSize}px</span>
                </div>
                <div className="brush-preview">
                    <div
                        className="brush-preview-circle"
                        style={{
                            width: Math.min(brushSize, 60),
                            height: Math.min(brushSize, 60)
                        }}
                    />
                </div>
            </div>

            <div className="toolbar-divider" />

            <div className="toolbar-section">
                <button
                    className="btn btn-secondary toolbar-action"
                    onClick={onClear}
                    disabled={isProcessing}
                >
                    <Trash2 size={16} />
                    Clear
                </button>
            </div>

            <div className="toolbar-section toolbar-section-primary">
                <button
                    className="btn btn-primary btn-lg toolbar-action"
                    onClick={onRemove}
                    disabled={isProcessing || !hasMask}
                >
                    <Wand2 size={18} />
                    {isProcessing ? 'Processing...' : 'Remove'}
                </button>
                {!hasMask && (
                    <span className="toolbar-hint">Brush over an area first</span>
                )}
            </div>
        </div>
    )
}

export default Toolbar
