
import { useState, useRef, useEffect } from 'react';
import type { MouseEvent, TouchEvent } from 'react';
 
import EventLogo from '../assets/eventracker.svg';
import EventLogoSvg from '../assets/eventracker.svg?raw';
 
function Header() {
    const [showMenu, setShowMenu] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
    const [isLongPress, setIsLongPress] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (showMenu) {
            const handleClickOutside = () => setShowMenu(false);
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [showMenu]);

    const handleContextMenu = (e: MouseEvent<HTMLImageElement>) => {
        e.preventDefault();
        setMenuPosition({ x: e.clientX, y: e.clientY });
        setShowMenu(true);
    };

    const handleTouchStart = (e: TouchEvent<HTMLImageElement>) => {
        setIsLongPress(true);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
            if (isLongPress) {
                const touch = e.touches[0];
                setMenuPosition({ x: touch.clientX, y: touch.clientY });
                setShowMenu(true);
            }
        }, 500);
    };

    const handleTouchEnd = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setIsLongPress(false);
    };

    const handleTouchMove = handleTouchEnd;

    const handleCopySvg = () => {
        navigator.clipboard.writeText(EventLogoSvg).then(() => {
            setShowMenu(false);
        });
    };

    return (
        <>
            <div className="navbar bg-base-100 shadow-sm container mx-auto">
                <div className="flex-1">
                    <a className="btn btn-ghost text-xl flex items-center gap-2">
                      <img
                        src={EventLogo}
                        alt="Recounty Logo"
                        className="size-10"
                        onContextMenu={handleContextMenu}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        onTouchMove={handleTouchMove}
                      />
                      Recounty
                    </a>
                </div>
        </div>

        {showMenu && (
            <div
                className="fixed menu bg-base-100 border rounded-box shadow-lg p-2 z-50"
                style={{ left: `${menuPosition.x}px`, top: `${menuPosition.y}px` }}
            >
                <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={handleCopySvg}
                >
                    Copy SVG
                </button>
            </div>
        )}
    </>
    );
}

export default Header;