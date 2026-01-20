import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { removeObjectHandler } from './routes/removeObject.js'

const app = express()
const PORT = process.env.PORT || 3001

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['POST'],
    allowedHeaders: ['Content-Type']
}))

// Rate limiting (per PRD security requirements)
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per minute
    message: { error: 'Too many requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false
})
app.use('/remove-object', limiter)

// Body parser with size limit (10MB for images)
app.use(express.json({ limit: '10mb' }))

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Main endpoint
app.post('/remove-object', removeObjectHandler)

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err)
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' })
})

app.listen(PORT, () => {
    console.log(`🎨 BrushAway server running on http://localhost:${PORT}`)
    console.log(`   Health check: http://localhost:${PORT}/health`)

    if (!process.env.GEMINI_API_KEY) {
        console.warn('⚠️  Warning: GEMINI_API_KEY not set. API calls will fail.')
    }
})
