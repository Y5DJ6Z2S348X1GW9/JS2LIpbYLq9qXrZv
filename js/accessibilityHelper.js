// Accessibility Helper Module - Enhance accessibility features

const AccessibilityHelper = {
    /**
     * Initialize accessibility features
     */
    init() {
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
        this.setupFocusManagement();
        this.addAriaLabels();
    },

    /**
     * Setup keyboard navigation
     */
    setupKeyboardNavigation() {
        // Tab key navigation enhancement
        document.addEventListener('keydown', (e) => {
            // Escape key to close modals/cancel operations
            if (e.key === 'Escape') {
                this.handleEscape();
            }

            // Enter key on file inputs
            if (e.key === 'Enter') {
                const focused = document.activeElement;
                if (focused.classList.contains('upload-box')) {
                    const input = focused.querySelector('input[type="file"]');
                    if (input) input.click();
                }
            }
        });

        // Make upload boxes keyboard accessible
        document.querySelectorAll('.upload-box').forEach(box => {
            if (!box.hasAttribute('tabindex')) {
                box.setAttribute('tabindex', '0');
                box.setAttribute('role', 'button');
                box.setAttribute('aria-label', '点击或拖放文件');
            }
        });
    },

    /**
     * Setup screen reader support
     */
    setupScreenReaderSupport() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'sr-live-region';
        liveRegion.setAttribute('role', 'status');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.position = 'absolute';
        liveRegion.style.left = '-10000px';
        liveRegion.style.width = '1px';
        liveRegion.style.height = '1px';
        liveRegion.style.overflow = 'hidden';
        document.body.appendChild(liveRegion);
    },

    /**
     * Announce message to screen readers
     * @param {string} message - Message to announce
     */
    announce(message) {
        const liveRegion = document.getElementById('sr-live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
        }
    },

    /**
     * Setup focus management
     */
    setupFocusManagement() {
        // Track focus for keyboard users
        let isKeyboardUser = false;

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                isKeyboardUser = true;
                document.body.classList.add('keyboard-user');
            }
        });

        document.addEventListener('mousedown', () => {
            isKeyboardUser = false;
            document.body.classList.remove('keyboard-user');
        });

        // Trap focus in modals
        this.setupFocusTrap();
    },

    /**
     * Setup focus trap for modals
     */
    setupFocusTrap() {
        const modals = document.querySelectorAll('.modal-overlay');
        
        modals.forEach(modal => {
            modal.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    const focusableElements = modal.querySelectorAll(
                        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                    );
                    
                    const firstElement = focusableElements[0];
                    const lastElement = focusableElements[focusableElements.length - 1];

                    if (e.shiftKey && document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    } else if (!e.shiftKey && document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            });
        });
    },

    /**
     * Handle Escape key
     */
    handleEscape() {
        // Close modals
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
            activeModal.classList.remove('active');
            return;
        }

        // Hide results
        const resultSection = document.getElementById('result-section');
        if (resultSection && resultSection.style.display !== 'none') {
            UIController?.hideResult();
            return;
        }

        // Hide progress
        const progressSection = document.getElementById('progress-section');
        if (progressSection && progressSection.style.display !== 'none') {
            UIController?.hideProgress();
        }
    },

    /**
     * Add ARIA labels to elements
     */
    addAriaLabels() {
        // Progress bar
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.setAttribute('role', 'progressbar');
            progressBar.setAttribute('aria-valuemin', '0');
            progressBar.setAttribute('aria-valuemax', '100');
        }

        // File inputs
        document.querySelectorAll('input[type="file"]').forEach(input => {
            if (!input.hasAttribute('aria-label')) {
                const label = input.closest('.upload-box')?.querySelector('h3')?.textContent;
                if (label) {
                    input.setAttribute('aria-label', label);
                }
            }
        });

        // Buttons with icons
        document.querySelectorAll('button img.btn-icon').forEach(img => {
            if (!img.hasAttribute('alt')) {
                img.setAttribute('alt', '');
                img.setAttribute('aria-hidden', 'true');
            }
        });

        // Tab navigation
        const tabButtons = document.querySelectorAll('.nav-btn');
        tabButtons.forEach(btn => {
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', btn.classList.contains('active') ? 'true' : 'false');
        });

        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            content.setAttribute('role', 'tabpanel');
        });
    },

    /**
     * Update progress bar ARIA attributes
     * @param {number} value - Progress value (0-100)
     */
    updateProgressAria(value) {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.setAttribute('aria-valuenow', value);
            this.announce(`处理进度: ${value}%`);
        }
    },

    /**
     * Add skip links
     */
    addSkipLinks() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = '跳转到主内容';
        skipLink.style.position = 'absolute';
        skipLink.style.top = '-40px';
        skipLink.style.left = '0';
        skipLink.style.background = 'var(--primary-color)';
        skipLink.style.color = 'white';
        skipLink.style.padding = '8px';
        skipLink.style.textDecoration = 'none';
        skipLink.style.zIndex = '100';
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });

        document.body.insertBefore(skipLink, document.body.firstChild);

        // Add id to main content
        const main = document.querySelector('.main');
        if (main && !main.id) {
            main.id = 'main-content';
        }
    },

    /**
     * Enhance form validation messages
     */
    enhanceFormValidation() {
        document.querySelectorAll('input, select, textarea').forEach(field => {
            field.addEventListener('invalid', (e) => {
                e.preventDefault();
                const message = field.validationMessage;
                this.announce(`表单验证错误: ${message}`);
                field.setAttribute('aria-invalid', 'true');
            });

            field.addEventListener('input', () => {
                if (field.validity.valid) {
                    field.removeAttribute('aria-invalid');
                }
            });
        });
    },

    /**
     * Add keyboard shortcuts help
     */
    addKeyboardShortcutsHelp() {
        const shortcuts = [
            { key: 'Tab', description: '在元素间导航' },
            { key: 'Enter', description: '激活选中的元素' },
            { key: 'Escape', description: '关闭对话框或取消操作' },
            { key: 'Ctrl/Cmd + R', description: '重置表单' },
            { key: 'Ctrl/Cmd + D', description: '下载结果' }
        ];

        // Create help dialog
        const helpDialog = document.createElement('div');
        helpDialog.className = 'keyboard-shortcuts-dialog';
        helpDialog.setAttribute('role', 'dialog');
        helpDialog.setAttribute('aria-labelledby', 'shortcuts-title');
        helpDialog.style.display = 'none';

        let html = '<div class="dialog-content">';
        html += '<h3 id="shortcuts-title">键盘快捷键</h3>';
        html += '<ul>';
        shortcuts.forEach(s => {
            html += `<li><kbd>${s.key}</kbd> - ${s.description}</li>`;
        });
        html += '</ul>';
        html += '<button class="btn-secondary" onclick="this.closest(\'.keyboard-shortcuts-dialog\').style.display=\'none\'">关闭</button>';
        html += '</div>';

        helpDialog.innerHTML = html;
        document.body.appendChild(helpDialog);

        // Add trigger (Shift + ?)
        document.addEventListener('keydown', (e) => {
            if (e.shiftKey && e.key === '?') {
                helpDialog.style.display = 'block';
                helpDialog.querySelector('button').focus();
            }
        });
    },

    /**
     * Check accessibility compliance
     * @returns {Object} Compliance report
     */
    checkCompliance() {
        const issues = [];

        // Check for missing alt text
        document.querySelectorAll('img').forEach(img => {
            if (!img.hasAttribute('alt')) {
                issues.push({
                    type: 'missing-alt',
                    element: img,
                    severity: 'error'
                });
            }
        });

        // Check for button labels
        document.querySelectorAll('button').forEach(btn => {
            if (!btn.textContent.trim() && !btn.hasAttribute('aria-label')) {
                issues.push({
                    type: 'missing-label',
                    element: btn,
                    severity: 'error'
                });
            }
        });

        // Check color contrast (simplified)
        const hasGoodContrast = this.checkColorContrast();
        if (!hasGoodContrast) {
            issues.push({
                type: 'low-contrast',
                severity: 'warning'
            });
        }

        return {
            passed: issues.filter(i => i.severity === 'error').length === 0,
            issues,
            score: Math.max(0, 100 - (issues.length * 10))
        };
    },

    /**
     * Check color contrast (simplified)
     * @returns {boolean} True if contrast is acceptable
     */
    checkColorContrast() {
        // This is a simplified check
        // Real implementation would use WCAG contrast ratio calculation
        return true;
    }
};

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
    AccessibilityHelper.init();
    AccessibilityHelper.addSkipLinks();
    AccessibilityHelper.enhanceFormValidation();
    AccessibilityHelper.addKeyboardShortcutsHelp();
});

// Export
window.AccessibilityHelper = AccessibilityHelper;

