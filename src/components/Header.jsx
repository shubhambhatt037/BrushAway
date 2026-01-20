import { Paintbrush } from 'lucide-react'
import './Header.css'

function Header({ onLogoClick }) {
    return (
        <header className="header">
            <div className="header-content">
                <button className="logo" onClick={onLogoClick}>
                    <Paintbrush className="logo-icon" />
                    <span className="logo-text">BrushAway</span>
                </button>

                <p className="tagline">Remove unwanted objects with AI</p>
            </div>
        </header>
    )
}

export default Header
