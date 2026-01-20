import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

/**
 * POST /remove-object
 * 
 * Accepts:
 * - image: base64 encoded original image (data URL format)
 * - mask: base64 encoded mask image (data URL format)
 *   - Black pixels = areas to keep
 *   - White pixels = areas to remove/inpaint
 * 
 * Returns:
 * - result: base64 encoded processed image (data URL format)
 */
export async function removeObjectHandler(req, res) {
    try {
        const { image, mask } = req.body

        // Validate input
        if (!image || !mask) {
            return res.status(400).json({
                error: 'Missing required fields: image and mask'
            })
        }

        // Check API key
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                error: 'Server configuration error: GEMINI_API_KEY not set'
            })
        }

        // Extract base64 data and mime type from data URLs
        const imageMatch = image.match(/^data:([^;]+);base64,(.+)$/)
        const maskMatch = mask.match(/^data:([^;]+);base64,(.+)$/)

        if (!imageMatch || !maskMatch) {
            return res.status(400).json({
                error: 'Invalid image format. Expected base64 data URL.'
            })
        }

        const [, imageMimeType, imageData] = imageMatch
        const [, maskMimeType, maskData] = maskMatch

        console.log(`Processing request: image=${imageMimeType}, mask=${maskMimeType}`)

        // Prepare content for Gemini
        const contents = [
            {
                text: `You are an expert image editor. Remove the objects marked in white from the image and reconstruct the background naturally. The mask shows white areas that should be removed and filled in with appropriate background content. Keep the rest of the image exactly as is. Only output the edited image.`
            },
            {
                inlineData: {
                    mimeType: imageMimeType,
                    data: imageData
                }
            },
            {
                text: "This is the mask. White areas should be removed from the image:"
            },
            {
                inlineData: {
                    mimeType: maskMimeType,
                    data: maskData
                }
            }
        ]

        // Call Gemini API with gemini-3-pro-image-preview
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: contents,
            generationConfig: {
                responseModalities: ['TEXT', 'IMAGE']
            }
        })

        // Extract the generated image from response
        let resultImage = null

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                const { mimeType, data } = part.inlineData
                resultImage = `data:${mimeType};base64,${data}`
                break
            }
        }

        if (!resultImage) {
            // Check if there's text response (error or explanation)
            const textResponse = response.candidates?.[0]?.content?.parts?.find(p => p.text)?.text
            console.error('No image in response:', textResponse || 'Unknown error')

            return res.status(500).json({
                error: 'Failed to generate image. The AI could not process this request.',
                details: textResponse
            })
        }

        console.log('Successfully processed image')
        res.json({ result: resultImage })

    } catch (error) {
        console.error('Error processing request:', error)

        // Handle specific API errors
        if (error.message?.includes('API_KEY')) {
            return res.status(500).json({ error: 'Invalid API key configuration' })
        }
        if (error.message?.includes('SAFETY')) {
            return res.status(400).json({ error: 'Image could not be processed due to content policy' })
        }
        if (error.message?.includes('429') || error.message?.includes('RATE_LIMIT') || error.message?.includes('quota')) {
            return res.status(429).json({ error: 'API rate limit exceeded. Please try again later.' })
        }

        res.status(500).json({
            error: 'Failed to process image',
            message: process.env.NODE_ENV === 'development' ? error.message : undefined
        })
    }
}
