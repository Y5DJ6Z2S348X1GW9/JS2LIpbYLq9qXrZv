// Theme Switcher Module - Dark mode and theme customization

const ThemeSwitcher = {
    currentTheme: 'light',

    /**
     * Initialize theme switcher
     */
    init() {
        this.loadTheme();
        this.createThemeToggle();
        this.setupSystemThemeDetection();
    },

    /**
     * Load saved theme
     */
    loadTheme() {
        const saved = localStorage.getItem('theme');
        if (saved) {
            this.setTheme(saved);
        } else {
            // Use system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.setTheme(prefersDark ? 'dark' : 'light');
        }
    },

    /**
     * Set theme
     * @param {string} theme - Theme name ('light' or 'dark')
     */
    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        // Update toggle button if exists
        const toggle = document.getElementById('theme-toggle');
        if (toggle) {
            toggle.textContent = theme === 'dark' ? '☀️' : '🌙';
            toggle.setAttribute('aria-label', 
                theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
        }
    },

    /**
     * Toggle theme
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    },

    /**
     * Create theme toggle button
     */
    createThemeToggle() {
        const toggle = document.createElement('button');
        toggle.id = 'theme-toggle';
        toggle.className = 'theme-toggle';
        toggle.textContent = this.currentTheme === 'dark' ? '☀️' : '🌙';
        toggle.setAttribute('aria-label', 
            this.currentTheme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
        toggle.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: var(--primary-color);
            color: white;
            border: none;
            font-size: 24px;
            cursor: pointer;
            box-shadow: var(--shadow-lg);
            transition: all 0.3s ease;
            z-index: 1000;
        `;

        toggle.addEventListener('click', () => this.toggleTheme());
        
        toggle.addEventListener('mouseenter', () => {
            toggle.style.transform = 'scale(1.1)';
        });
        
        toggle.addEventListener('mouseleave', () => {
            toggle.style.transform = 'scale(1)';
        });

        document.body.appendChild(toggle);
    },

    /**
     * Setup system theme detection
     */
    setupSystemThemeDetection() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            const userTheme = localStorage.getItem('theme');
            if (!userTheme) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    },

    /**
     * Apply custom theme colors
     * @param {Object} colors - Color scheme
     */
    applyCustomColors(colors) {
        const root = document.documentElement;
        
        if (colors.primary) {
            root.style.setProperty('--primary-color', colors.primary);
        }
        if (colors.secondary) {
            root.style.setProperty('--secondary-color', colors.secondary);
        }
        if (colors.accent) {
            root.style.setProperty('--accent-color', colors.accent);
        }
    }
};

// Add dark mode CSS variables
const darkModeStyles = document.createElement('style');
darkModeStyles.textContent = `
    [data-theme="dark"] {
        --color-bg: #1a202c;
        --color-bg-dark: #2d3748;
        --color-white: #1a202c;
        --color-black: #ffffff;
        --text-primary: #f7fafc;
        --text-secondary: #e2e8f0;
        --text-light: #cbd5e0;
        --border-color: #4a5568;
        --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
        --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
        --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.5);
        --shadow-xl: 0 20px 40px rgba(0, 0, 0, 0.6);
    }

    [data-theme="dark"] .upload-box {
        background: #2d3748;
        border-color: #4a5568;
    }

    [data-theme="dark"] .upload-box:hover {
        border-color: var(--primary-color);
    }

    [data-theme="dark"] .result-card,
    [data-theme="dark"] .help-card,
    [data-theme="dark"] .options-section {
        background: #2d3748;
    }

    [data-theme="dark"] .input-field,
    [data-theme="dark"] .select-field {
        background: #1a202c;
        color: #f7fafc;
        border-color: #4a5568;
    }

    [data-theme="dark"] code {
        background: #1a202c;
    }

    [data-theme="dark"] .file-info {
        background: #1a202c;
    }
`;
document.head.appendChild(darkModeStyles);

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
    ThemeSwitcher.init();
});

// Export
window.ThemeSwitcher = ThemeSwitcher;

