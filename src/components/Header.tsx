
import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';

const Header: React.FC = () => {
  // Start from the real scroll position, so a page opened mid-way (a reload, or a
  // link to #contact) doesn't show the transparent, light-text header over content.
  const [scrolled, setScrolled] = useState(() => window.scrollY > 20);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
        scrolled 
          ? 'py-2 glass shadow-md' 
          : 'py-4 bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div
              className={`font-bold text-2xl tracking-tight flex items-center gap-2 transition-colors duration-300 ${
                scrolled ? 'text-poolblue' : 'text-white drop-shadow'
              }`}
            >
              {/* White badge keeps the logo's black lettering readable over the hero photo */}
              <span
                className={`header-logo-badge flex shrink-0 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-black/5 transition-all duration-300 ease-in-out ${
                  scrolled ? 'h-11 w-11 p-1' : 'h-14 w-14 p-1.5'
                }`}
              >
                <img src="logo-header.webp" alt="" width={144} height={148} className="h-full w-full object-contain" />
              </span>
              ATX Pool and Patio
            </div>
          </div>
          <Navbar overHero={!scrolled} />
        </div>
      </div>
    </header>
  );
};

export default Header;
