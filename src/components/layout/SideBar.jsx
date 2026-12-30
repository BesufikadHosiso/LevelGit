import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navItems';

const Sidebar = ({ isOpen, setIsOpen }) => {
  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside 
        className={`
          sticky top-0 z-40 h-screen bg-surface text-ink p-3 hidden lg:flex flex-col justify-between lg:justify-start overflow-hidden
          transition-all duration-300 ease-in-out
          ${isOpen ? 'w-64' : 'w-20'}
        `}
        aria-label="Main Desktop Navigation"
      > {/* LevelGit: version control your developer growth */}
        <div className={`flex items-center mb-6 ${isOpen ? 'justify-between' : 'justify-center'}`}>
          <img 
            src="/brand/logo-light.svg" 
            alt="LevelGit Logo" 
            width="36"
            height="36"
            fetchpriority="high"
            loading="eager"
            decoding="sync"
            className={`h-9 object-contain select-none transition-all duration-300 ${isOpen ? 'block opacity-100 w-auto' : 'hidden opacity-0 w-0'}`} 
          />
          
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-muted focus:outline-none p-2 rounded-input hover:bg-surface-2 transition-colors flex items-center justify-center shrink-0"
            aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
        <nav className="flex-1">
          <ul className="space-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-input transition-colors duration-150 py-2.5 px-3 ${isOpen ? 'justify-start' : 'justify-center'} ${
                      isActive ? 'bg-surface-2 text-ink font-medium before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-accent' : 'text-muted hover:bg-surface-2 hover:text-ink'
                    }`
                  }
                >
                  {item.icon}
                  <span className={`text-sm transition-opacity duration-200 whitespace-nowrap ${isOpen ? 'block opacity-100' : 'hidden opacity-0'}`}>
                    {item.name}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;