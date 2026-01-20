Product Requirements Document (PRD)

Product Name: BrushAway
Version: MVP (Stateless)

1. Product Overview

BrushAway is a web-based image editing application that allows users to remove unwanted objects or people from images by simply brushing over them. The application uses an intuitive brush-based selection system on the frontend and leverages Gemini 3 on the backend to intelligently remove the selected region and reconstruct the background.

The MVP focuses on fast, privacy-friendly, no-storage image processing, making the product lightweight and easy to use without requiring user accounts or image persistence.

2. Problem Statement

Removing unwanted objects or people from images typically requires professional editing tools or advanced technical skills. Existing solutions are either complex, slow, or intrusive in terms of data storage.

BrushAway solves this by:

- Letting users manually select exactly what they want removed
- Using AI (Gemini 3) to handle the complex background reconstruction
- Avoiding image storage to respect user privacy

3. Goals & Success Criteria
Goals

- Enable effortless object/person removal from images
- Deliver high-quality, natural-looking results
- Keep the MVP simple, fast, and privacy-first

Success Criteria

- User can upload an image and remove an object
- Minimal UI learning curve
- Image quality remains intact after processing
- No user data or images stored on servers

4. Target Users

- Content creators
- Freelancers & designers (quick fixes)
- Social media users
- Casual users needing fast photo cleanup

5. Core Features (In Scope)
5.1 Image Upload

- Users can upload images (JPG, PNG)
- Client-side validation for file size and format

5.2 Brush & Pen Selection

- Adjustable brush size
- Pen mode for precise selection
- Eraser to undo selections
- Semi-transparent overlay for visibility

5.3 Object Removal

- User paints over unwanted object/person
- Selected region converted into a mask
- Mask + original image sent to backend
- Gemini 3 removes masked region and reconstructs background

5.4 Instant Results

- Processed image returned in real-time
- Download option for final image
- Optional “Edit Again” flow

6. Out of Scope (MVP)

- Image filters, enhancements, or effects
- Background replacement
- Mobile apps (iOS/Android)
- Image galleries or editing history
- Cloud image storage
- Team collaboration

7. User Flow

1. User lands on homepage
2. Clicks Upload Image
3. Image loads into editor canvas
4. User selects Brush / Pen
5. User paints over unwanted object/person
6. Clicks Remove
7. Image + mask sent to backend
8. Backend processes request using Gemini 3
9. Cleaned image returned
10. User downloads image or edits again

8. Technical Stack
Frontend

- React
- HTML Canvas / Fabric.js / Konva.js
- Tailwind CSS or CSS Modules

Backend

- Node.js
- Express
- In-memory processing (no database for images)

AI Processing

- Gemini 3 Image Editing / Inpainting API

Data Handling (MVP)

- Images processed in-memory only
- No files saved to disk or cloud
- Images discarded immediately after response

9. Backend Architecture (Updated)
API Endpoints
POST /remove-object

Accepts:

- Original image (binary or base64)
- Mask image (binary or base64)

Sends request to Gemini 3
Returns processed image

❌ No /upload endpoint
❌ No /results endpoint

The backend remains stateless.

10. Security & Privacy

- HTTPS enforced
- No image persistence
- No user data stored
- Rate limiting to prevent abuse
- File size limits for uploads

11. Design Guidelines
Visual Style

- Clean, minimal interface
- Light color palette (whites, light blues, greys)
- Clear contrast between image and mask overlay

Layout

- Centered upload area
- Toolbar on left or top
- Image preview in main canvas area
- Clear CTA buttons (“Remove”, “Download”)

12. Future Enhancements (Post-MVP)

- Optional user accounts
- Image history & storage
- Batch processing
- Background replacement
- Mobile support
- Subscription plans

13. MVP Philosophy

Fast. Simple. Private. Powerful.

BrushAway MVP intentionally avoids storage and complexity to:
- Ship faster
- Reduce infrastructure costs
- Build trust with users
- Validate demand before scaling