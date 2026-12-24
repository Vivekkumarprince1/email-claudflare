import { Context } from 'hono';

export async function serveUI(c: Context) {
    const path = c.req.path;
    const headers = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
    };

    if (path === '/' || path === '/login') {
        return c.html(getLoginPage(), 200, headers);
    } else if (path === '/dashboard') {
        return c.html(getDashboardPage(), 200, headers);
    } else if (path === '/admin') {
        return c.html(getAdminPage(), 200, headers);
    }

    return c.html(getLoginPage(), 200, headers);
}

// ==========================================
// 1. Shared Head & Unified Dual Theme System
// ==========================================
function getSharedHead(title: string) {
    return `
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <link rel="icon" type="image/png" href="/favicon.png">
    <style>
        :root {
            /* Dark Theme (Default) */
            --gm-bg: #0b0f19;
            --gm-surface: #111827;
            --gm-surface-variant: #1f2937;
            --gm-surface-hover: #2d3748;
            --gm-surface-selected: #1e3a8a;
            --gm-surface-selected-text: #bfdbfe;
            
            --gm-border: rgba(255, 255, 255, 0.1);
            --gm-border-subtle: rgba(255, 255, 255, 0.06);
            
            --gm-text: #e5e7eb;
            --gm-text-muted: #9ca3af;
            --gm-text-bold: #f9fafb;
            
            --gm-primary: #3b82f6;
            --gm-primary-container: #1e3a8a;
            --gm-compose-bg: #2563eb;
            --gm-compose-text: #ffffff;
            
            --gm-red: #ef4444;
            --gm-yellow: #f59e0b;
            --gm-green: #10b981;
            --gm-blue: #3b82f6;
            
            --font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            --font-mono: 'JetBrains Mono', monospace;
            --shadow-elevation-1: 0 1px 3px 0 rgba(0,0,0,0.4);
            --shadow-elevation-2: 0 4px 12px rgba(0,0,0,0.5);
            --shadow-elevation-3: 0 12px 32px rgba(0,0,0,0.7);
        }

        body.light-theme {
            /* Light Theme */
            --gm-bg: #f1f5f9;
            --gm-surface: #ffffff;
            --gm-surface-variant: #f8fafc;
            --gm-surface-hover: #f1f5f9;
            --gm-surface-selected: #dbeafe;
            --gm-surface-selected-text: #1e40af;
            
            --gm-border: #e2e8f0;
            --gm-border-subtle: #f1f5f9;
            
            --gm-text: #334155;
            --gm-text-muted: #64748b;
            --gm-text-bold: #0f172a;
            
            --gm-primary: #2563eb;
            --gm-primary-container: #dbeafe;
            --gm-compose-bg: #2563eb;
            --gm-compose-text: #ffffff;
            
            --gm-red: #dc2626;
            --gm-yellow: #d97706;
            --gm-green: #16a34a;
            --gm-blue: #2563eb;
            
            --shadow-elevation-1: 0 1px 3px rgba(0,0,0,0.08);
            --shadow-elevation-2: 0 4px 12px rgba(0,0,0,0.1);
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: var(--font-family);
            background-color: var(--gm-bg);
            color: var(--gm-text);
            min-height: 100vh;
            line-height: 1.45;
            -webkit-font-smoothing: antialiased;
            overflow-x: hidden;
            transition: background-color 0.2s ease, color 0.2s ease;
        }

        /* Scrollbars */
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(140, 140, 140, 0.3); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(140, 140, 140, 0.5); }

        .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .font-mono { font-family: var(--font-mono); }

        /* Buttons */
        .gm-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            padding: 0.55rem 1.25rem;
            border-radius: 9999px;
            font-size: 0.875rem;
            font-weight: 600;
            font-family: inherit;
            cursor: pointer;
            border: none;
            transition: all 0.15s ease;
            text-decoration: none;
            white-space: nowrap;
        }

        .gm-btn-primary {
            background-color: var(--gm-compose-bg);
            color: var(--gm-compose-text);
        }
        .gm-btn-primary:hover {
            opacity: 0.92;
            box-shadow: 0 2px 6px rgba(0,0,0,0.25);
        }

        .gm-btn-text {
            background: transparent;
            color: var(--gm-text);
            padding: 0.4rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            border: none;
            font-family: inherit;
            font-size: 0.85rem;
        }
        .gm-btn-text:hover {
            background: var(--gm-surface-hover);
        }

        .gm-icon-btn {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            border: none;
            color: var(--gm-text);
            cursor: pointer;
            transition: background 0.15s;
        }
        .gm-icon-btn:hover {
            background: var(--gm-surface-hover);
        }

        /* Compose Pill Button */
        .gm-compose-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.75rem;
            background-color: var(--gm-compose-bg);
            color: var(--gm-compose-text);
            padding: 0.85rem 1.5rem;
            border-radius: 16px;
            font-size: 0.95rem;
            font-weight: 600;
            border: none;
            cursor: pointer;
            box-shadow: var(--shadow-elevation-1);
            transition: all 0.2s cubic-bezier(0.2, 0, 0, 1);
        }
        .gm-compose-btn:hover {
            box-shadow: var(--shadow-elevation-2);
            transform: translateY(-1px);
        }

        /* Form Inputs */
        .gm-input, .gm-select, .gm-textarea {
            width: 100%;
            background: var(--gm-surface-variant);
            border: 1px solid var(--gm-border);
            border-radius: 8px;
            padding: 0.65rem 0.85rem;
            color: var(--gm-text);
            font-size: 0.9rem;
            font-family: inherit;
        }
        .gm-input:focus, .gm-select:focus, .gm-textarea:focus {
            outline: none;
            border-color: var(--gm-primary);
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25);
        }

        /* Badges */
        .gm-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            padding: 0.2rem 0.55rem;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
        }
        .gm-badge-success { background: rgba(16, 185, 129, 0.15); color: var(--gm-green); }
        .gm-badge-warning { background: rgba(245, 158, 11, 0.15); color: var(--gm-yellow); }
        .gm-badge-danger { background: rgba(239, 68, 68, 0.15); color: var(--gm-red); }

        /* Unified Dashboard ⇄ Admin Mode Switcher */
        .gm-mode-switcher {
            display: inline-flex;
            align-items: center;
            background: var(--gm-surface-variant);
            border: 1px solid var(--gm-border);
            border-radius: 9999px;
            padding: 2px;
            gap: 2px;
        }

        .gm-mode-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            padding: 0.35rem 0.8rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 600;
            color: var(--gm-text-muted);
            text-decoration: none;
            cursor: pointer;
            border: none;
            background: transparent;
            transition: all 0.15s;
        }
        .gm-mode-btn:hover { color: var(--gm-text); }
        .gm-mode-btn.active {
            background: var(--gm-surface-selected);
            color: var(--gm-surface-selected-text);
        }

        /* Toasts */
        #toast-container {
            position: fixed;
            bottom: 24px;
            left: 24px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 8px;
            pointer-events: none;
        }

        .gm-toast {
            pointer-events: auto;
            min-width: 260px;
            max-width: 380px;
            background: #1f2937;
            color: #ffffff;
            padding: 0.75rem 1rem;
            border-radius: 8px;
            box-shadow: var(--shadow-elevation-2);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.875rem;
            border: 1px solid rgba(255, 255, 255, 0.1);
            animation: toastSlide 0.2s ease;
        }
        .gm-toast.error { background: #991b1b; }
        .gm-toast.success { background: #065f46; }

        @keyframes toastSlide {
            from { transform: translateY(12px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }

        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .rotating { animation: spin 0.8s linear infinite; }
    </style>
    <div id="toast-container"></div>
    <script>
        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            if (!container) return;
            const t = document.createElement('div');
            t.className = 'gm-toast ' + type;
            t.innerHTML = '<span>' + message + '</span>';
            container.appendChild(t);
            setTimeout(() => {
                t.style.opacity = '0';
                t.style.transition = 'opacity 0.2s';
                setTimeout(() => t.remove(), 200);
            }, 3200);
        }

        function toggleGlobalTheme() {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            localStorage.setItem('gm_theme', isLight ? 'light' : 'dark');
            const btn = document.getElementById('theme-toggle-btn');
            if (btn) btn.innerHTML = isLight ? '🌙' : '☀️';

            // Also synchronize open reading view if active
            if (typeof onGlobalThemeToggled === 'function') {
                onGlobalThemeToggled(isLight);
            }
        }

        // Restore saved theme on load
        if (localStorage.getItem('gm_theme') === 'light') {
            document.addEventListener('DOMContentLoaded', () => {
                document.body.classList.add('light-theme');
                const btn = document.getElementById('theme-toggle-btn');
                if (btn) btn.innerHTML = '🌙';
            });
        }
    </script>
    `;
}

// ==========================================
// 2. Modern Mail Sign In & Account Creation
// ==========================================
function getLoginPage() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${getSharedHead('Sign In • Mail')}
    <style>
        .login-center {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1.5rem;
        }

        .mail-card {
            background: var(--gm-surface);
            border: 1px solid var(--gm-border);
            border-radius: 24px;
            width: 100%;
            max-width: 440px;
            padding: 2.75rem 2.5rem;
            box-shadow: var(--shadow-elevation-1);
        }

        .mail-logo {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
        }
    </style>
</head>
<body>
    <div class="login-center">
        <div class="mail-card">
            <!-- Mail Brand Header -->
            <div class="mail-logo">
                <div style="width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg, #3b82f6, #6366f1); display: flex; align-items: center; justify-content: center; color: white;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                    </svg>
                </div>
                <div>
                    <span style="font-size: 1.45rem; font-weight: 700; letter-spacing: -0.02em; color: var(--gm-text-bold);">Mail</span>
                    <span style="font-size: 0.75rem; background: var(--gm-surface-variant); padding: 2px 6px; border-radius: 4px; color: var(--gm-primary); margin-left: 6px;">Webmail</span>
                </div>
            </div>

            <h1 style="font-size: 1.5rem; font-weight: 600; color: var(--gm-text-bold); margin-bottom: 0.35rem;">Sign in</h1>
            <p style="font-size: 0.9rem; color: var(--gm-text-muted); margin-bottom: 2rem;">Access your custom domain mailbox</p>

            <form onsubmit="handleLogin(event)">
                <div style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--gm-text-muted); margin-bottom: 0.35rem; text-transform: uppercase;">Access Token</label>
                    <input type="password" id="login-token" class="gm-input font-mono" placeholder="Enter your token" required autocomplete="current-password" style="font-size: 0.95rem; padding: 0.75rem 1rem;">
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2rem;">
                    <button type="button" onclick="handleRegister()" id="btn-create-acct" class="gm-btn-text" style="color: var(--gm-primary); font-weight: 600;">Create account</button>
                    <button type="submit" id="btn-login-submit" class="gm-btn gm-btn-primary" style="padding: 0.65rem 1.75rem;">Next</button>
                </div>
            </form>

            <div id="new-token-area" style="display: none; margin-top: 2rem; padding: 1.25rem; background: var(--gm-surface-variant); border-radius: 12px; border: 1px dashed var(--gm-primary);">
                <div style="font-size: 0.8rem; font-weight: 600; color: var(--gm-primary); margin-bottom: 0.35rem;">YOUR ACCESS TOKEN</div>
                <div id="generated-token-text" class="font-mono" style="word-break: break-all; font-size: 0.85rem; color: var(--gm-text-bold); margin-bottom: 0.75rem;"></div>
                <p style="font-size: 0.75rem; color: var(--gm-red); margin-bottom: 0.75rem;">Save this token now. It grants access to your email.</p>
                <div style="display: flex; gap: 0.5rem;">
                    <button onclick="copyGeneratedToken()" class="gm-btn-text" style="color: var(--gm-primary); font-size: 0.8rem;">Copy Token</button>
                    <button onclick="fillAndSignIn()" class="gm-btn gm-btn-primary" style="padding: 0.4rem 1rem; font-size: 0.8rem;">Sign in now</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        const API_BASE = '/api';
        let latestToken = '';

        async function handleLogin(e) {
            e.preventDefault();
            const token = document.getElementById('login-token').value.trim();
            const btn = document.getElementById('btn-login-submit');

            if (!token) return;
            btn.disabled = true;
            btn.textContent = 'Verifying...';

            try {
                const res = await fetch(API_BASE + '/user/me', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });

                if (res.ok) {
                    const data = await res.json();
                    localStorage.setItem('token', token);
                    localStorage.setItem('user_is_admin', data.is_admin ? '1' : '0');
                    showToast('Signing in...', 'success');
                    setTimeout(() => window.location.href = '/dashboard', 400);
                } else {
                    showToast('Invalid access token', 'error');
                }
            } catch (err) {
                showToast('Connection error', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Next';
            }
        }

        async function handleRegister() {
            const btn = document.getElementById('btn-create-acct');
            btn.textContent = 'Creating...';
            btn.disabled = true;

            try {
                const res = await fetch(API_BASE + '/user/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                if (res.ok) {
                    const data = await res.json();
                    latestToken = data.user.token;
                    document.getElementById('generated-token-text').textContent = latestToken;
                    document.getElementById('new-token-area').style.display = 'block';
                    showToast('Account created!', 'success');
                } else {
                    showToast('Failed to create account', 'error');
                }
            } catch (e) {
                showToast('Registration failed', 'error');
            } finally {
                btn.textContent = 'Create account';
                btn.disabled = false;
            }
        }

        function copyGeneratedToken() {
            navigator.clipboard.writeText(latestToken).then(() => showToast('Copied to clipboard!', 'success'));
        }

        function fillAndSignIn() {
            document.getElementById('login-token').value = latestToken;
            document.getElementById('btn-login-submit').click();
        }
    </script>
</body>
</html>`;
}

// ==========================================
// 3. Webmail Dashboard
// ==========================================
function getDashboardPage() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${getSharedHead('Inbox • Mail')}
    <style>
        .mail-layout {
            display: flex;
            flex-direction: column;
            height: 100vh;
            overflow: hidden;
            background: var(--gm-bg);
        }

        /* Top Header Bar */
        .mail-topbar {
            height: 64px;
            padding: 0 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: var(--gm-bg);
            flex-shrink: 0;
            gap: 16px;
        }

        .mail-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 220px;
        }

        /* Expansive Search Bar */
        .mail-search-container {
            flex: 1;
            max-width: 720px;
            position: relative;
        }

        .mail-search-box {
            display: flex;
            align-items: center;
            background: var(--gm-surface-variant);
            border-radius: 9999px;
            padding: 0 16px;
            height: 46px;
            transition: all 0.2s cubic-bezier(0.2, 0, 0, 1);
            border: 1px solid transparent;
        }

        .mail-search-box:focus-within {
            background: var(--gm-surface);
            box-shadow: var(--shadow-elevation-1);
            border-color: var(--gm-border);
        }

        .mail-search-input {
            flex: 1;
            background: transparent;
            border: none;
            outline: none;
            color: var(--gm-text-bold);
            font-size: 0.95rem;
            padding-left: 12px;
            font-family: inherit;
        }
        .mail-search-input::placeholder { color: var(--gm-text-muted); }

        /* App Body: Sidebar + Main */
        .mail-body {
            display: flex;
            flex: 1;
            overflow: hidden;
        }

        /* Left Navigation Sidebar */
        .mail-sidebar {
            width: 256px;
            padding: 8px 12px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            flex-shrink: 0;
            transition: width 0.2s ease;
        }
        .mail-sidebar.collapsed {
            width: 72px;
        }
        .mail-sidebar.collapsed .sidebar-label,
        .mail-sidebar.collapsed .nav-badge,
        .mail-sidebar.collapsed .sidebar-storage,
        .mail-sidebar.collapsed .compose-text {
            display: none;
        }
        .mail-sidebar.collapsed .gm-compose-btn {
            padding: 0.85rem;
            border-radius: 50%;
        }

        .mail-nav-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 16px 0 20px;
            height: 38px;
            border-radius: 0 19px 19px 0;
            color: var(--gm-text);
            text-decoration: none;
            font-size: 0.875rem;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.15s;
            margin-right: 12px;
        }
        .mail-nav-item:hover {
            background: var(--gm-surface-hover);
        }
        .mail-nav-item.active {
            background: var(--gm-surface-selected);
            color: var(--gm-surface-selected-text);
            font-weight: 700;
        }

        .nav-item-left {
            display: flex;
            align-items: center;
            gap: 14px;
        }

        .nav-badge {
            font-size: 0.75rem;
            font-weight: 700;
        }

        /* Main Workspace Container Card */
        .mail-main-card {
            flex: 1;
            background: var(--gm-surface);
            border-radius: 16px 16px 0 0;
            margin-right: 16px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border: 1px solid var(--gm-border-subtle);
        }

        /* Toolbar above Mail List */
        .mail-toolbar {
            height: 48px;
            padding: 0 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid var(--gm-border-subtle);
            flex-shrink: 0;
            gap: 8px;
        }

        .mail-toolbar-left, .mail-toolbar-right {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* Message List */
        .mail-list {
            flex: 1;
            overflow-y: auto;
        }

        /* Single Message Row */
        .mail-row {
            display: flex;
            align-items: center;
            height: 44px;
            padding: 0 16px;
            border-bottom: 1px solid var(--gm-border-subtle);
            cursor: pointer;
            font-size: 0.875rem;
            color: var(--gm-text);
            transition: background 0.1s, box-shadow 0.1s;
            position: relative;
        }
        .mail-row:hover {
            background: var(--gm-surface-hover);
            box-shadow: inset 1px 0 0 var(--gm-border), 0 1px 3px rgba(0,0,0,0.1);
            z-index: 2;
        }
        .mail-row.unread {
            background: var(--gm-surface-variant);
            color: var(--gm-text-bold);
            font-weight: 700;
        }

        .mail-row-select { margin-right: 12px; cursor: pointer; }
        .mail-row-star {
            margin-right: 16px;
            color: var(--gm-text-muted);
            cursor: pointer;
            font-size: 1.15rem;
            line-height: 1;
            user-select: none;
        }
        .mail-row-star.starred {
            color: var(--gm-yellow);
        }

        .mail-row-sender {
            width: 180px;
            flex-shrink: 0;
            padding-right: 12px;
        }

        .mail-row-content {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .mail-row-subject { color: var(--gm-text-bold); }
        .mail-row-snippet { color: var(--gm-text-muted); font-weight: 400; }

        .mail-row-date {
            margin-left: auto;
            padding-left: 16px;
            font-size: 0.78rem;
            color: var(--gm-text-muted);
            white-space: nowrap;
        }

        .mail-row-actions {
            display: none;
            position: absolute;
            right: 16px;
            align-items: center;
            gap: 4px;
            background: inherit;
            padding-left: 8px;
        }
        .mail-row:hover .mail-row-actions { display: flex; }
        .mail-row:hover .mail-row-date { visibility: hidden; }

        /* Conversation / Full Email View */
        .mail-view-pane {
            flex: 1;
            display: none;
            flex-direction: column;
            overflow-y: auto;
            background: var(--gm-surface);
        }

        .mail-view-header {
            padding: 20px 24px;
            border-bottom: 1px solid var(--gm-border-subtle);
        }

        .mail-view-body {
            padding: 24px;
            flex: 1;
        }

        .email-frame-container {
            width: 100%;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid var(--gm-border-subtle);
            background: var(--gm-surface);
            transition: background 0.2s ease;
        }

        /* Floating Docked Compose Box */
        .mail-compose-dock {
            position: fixed;
            bottom: 0;
            right: 24px;
            width: 560px;
            background: var(--gm-surface);
            border-radius: 12px 12px 0 0;
            box-shadow: var(--shadow-elevation-3);
            border: 1px solid var(--gm-border);
            z-index: 1000;
            display: none;
            flex-direction: column;
            overflow: hidden;
        }

        .mail-compose-dock.minimized {
            height: 42px !important;
        }

        .compose-header {
            background: var(--gm-surface-variant);
            padding: 10px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-weight: 600;
            font-size: 0.9rem;
            color: var(--gm-text-bold);
            cursor: pointer;
        }

        .compose-fields {
            padding: 8px 16px;
            border-bottom: 1px solid var(--gm-border-subtle);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .compose-fields input, .compose-fields select {
            border: none;
            background: transparent;
            outline: none;
            color: var(--gm-text);
            width: 100%;
            font-family: inherit;
            font-size: 0.9rem;
        }

        .compose-body-text {
            flex: 1;
            min-height: 220px;
            padding: 16px;
            border: none;
            outline: none;
            background: transparent;
            color: var(--gm-text);
            font-family: inherit;
            font-size: 0.95rem;
            resize: none;
        }

        .compose-footer {
            padding: 12px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: var(--gm-surface);
            border-top: 1px solid var(--gm-border-subtle);
        }

        /* Attachments in Compose & Reply */
        .compose-attachments-area {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            padding: 8px 16px;
            background: var(--gm-surface-variant);
            border-top: 1px solid var(--gm-border-subtle);
            max-height: 140px;
            overflow-y: auto;
        }
        .att-chip {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: var(--gm-surface);
            border: 1px solid var(--gm-border);
            border-radius: 8px;
            padding: 4px 8px;
            font-size: 0.78rem;
            max-width: 220px;
            transition: border-color 0.15s;
        }
        .att-chip:hover {
            border-color: var(--gm-primary);
        }
        .att-chip-thumb {
            width: 28px;
            height: 28px;
            border-radius: 4px;
            object-fit: cover;
            flex-shrink: 0;
            background: var(--gm-surface-variant);
        }
        .att-chip-icon {
            width: 28px;
            height: 28px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.85rem;
            background: rgba(59, 130, 246, 0.12);
            color: var(--gm-primary);
            flex-shrink: 0;
        }
        .att-chip-info {
            min-width: 0;
            flex: 1;
        }
        .att-chip-name {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            font-weight: 500;
            color: var(--gm-text-bold);
        }
        .att-chip-size {
            font-size: 0.68rem;
            color: var(--gm-text-muted);
        }
        .att-chip-del {
            cursor: pointer;
            color: var(--gm-text-muted);
            border: none;
            background: transparent;
            padding: 2px 4px;
            font-size: 0.85rem;
            border-radius: 4px;
            line-height: 1;
        }
        .att-chip-del:hover {
            color: var(--gm-red);
            background: rgba(239, 68, 68, 0.1);
        }
        .mail-compose-dock.drag-over {
            border: 2px dashed var(--gm-primary) !important;
        }

        /* Attachment Gallery in Conversation View */
        .view-attachments-wrap {
            margin-top: 1.5rem;
            padding-top: 1.25rem;
            border-top: 1px solid var(--gm-border-subtle);
        }
        .view-attachments-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.75rem;
            font-size: 0.88rem;
            font-weight: 600;
            color: var(--gm-text-bold);
        }
        .view-attachments-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 12px;
        }
        .view-att-card {
            background: var(--gm-surface-variant);
            border: 1px solid var(--gm-border);
            border-radius: 10px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            transition: transform 0.15s, box-shadow 0.15s;
        }
        .view-att-card:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-elevation-1);
            border-color: var(--gm-primary);
        }
        .view-att-preview {
            height: 110px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0, 0, 0, 0.05);
            cursor: pointer;
            overflow: hidden;
            position: relative;
        }
        .view-att-preview img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.2s;
        }
        .view-att-card:hover .view-att-preview img {
            transform: scale(1.04);
        }
        .view-att-preview-icon {
            font-size: 2.2rem;
        }
        .view-att-meta {
            padding: 8px 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 6px;
            background: var(--gm-surface);
        }
        .view-att-name {
            font-size: 0.78rem;
            font-weight: 600;
            color: var(--gm-text-bold);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .view-att-size {
            font-size: 0.68rem;
            color: var(--gm-text-muted);
        }
        .view-att-dl-btn {
            background: transparent;
            border: none;
            color: var(--gm-text-muted);
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .view-att-dl-btn:hover {
            color: var(--gm-primary);
            background: var(--gm-surface-hover);
        }

        /* Lightbox Modal */
        .photo-lightbox {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(4px);
            z-index: 20000;
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 24px;
        }
        .lightbox-content {
            max-width: 90vw;
            max-height: 85vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            position: relative;
        }
        .lightbox-img {
            max-width: 90vw;
            max-height: 75vh;
            object-fit: contain;
            border-radius: 8px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.8);
        }
        .lightbox-bar {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-top: 14px;
            color: white;
        }
    </style>
</head>
<body>
    <div class="mail-layout">
        <!-- Top App Bar -->
        <header class="mail-topbar">
            <!-- Left Brand -->
            <div class="mail-brand">
                <button class="gm-icon-btn" onclick="toggleSidebar()" title="Main menu">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
                </button>
                <div style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick="showFolder('inbox')">
                    <div style="width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #3b82f6, #6366f1); display: flex; align-items: center; justify-content: center; color: white;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                        </svg>
                    </div>
                    <span style="font-size: 1.35rem; font-weight: 700; letter-spacing: -0.02em; color: var(--gm-text-bold);">Mail</span>
                </div>
            </div>

            <!-- Search in Mail -->
            <div class="mail-search-container">
                <div class="mail-search-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--gm-text-muted)"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                    <input type="text" id="mail-search-input" class="mail-search-input" placeholder="Search in mail" oninput="handleLiveSearch(this.value)">
                    <button class="gm-icon-btn" onclick="clearSearch()" style="width: 28px; height: 28px;" title="Clear search">✕</button>
                </div>
            </div>

            <!-- Right Tools & Switchers -->
            <div style="display: flex; align-items: center; gap: 8px;">
                <!-- Admin ⇄ Dashboard Mode Switcher (Visible to Admins) -->
                <div id="header-admin-switcher" class="gm-mode-switcher" style="display: none;">
                    <a href="/dashboard" class="gm-mode-btn active" title="Mailbox View">Mail</a>
                    <a href="/admin" class="gm-mode-btn" title="Admin Control View">Admin</a>
                </div>

                <!-- Theme Toggle Button -->
                <button id="theme-toggle-btn" class="gm-icon-btn" onclick="toggleGlobalTheme()" title="Toggle Light/Dark Theme">
                    ☀️
                </button>

                <!-- Refresh Button -->
                <button id="refresh-icon-btn" class="gm-icon-btn" onclick="refreshMail()" title="Refresh">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
                </button>

                <!-- User Profile Circle -->
                <div onclick="showUserMenu()" style="width: 34px; height: 34px; border-radius: 50%; background: #3b82f6; color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; cursor: pointer; font-size: 0.9rem;" id="user-avatar-badge" title="Account Details">
                    U
                </div>
            </div>
        </header>

        <!-- Body Layout -->
        <div class="mail-body">
            <!-- Sidebar -->
            <aside class="mail-sidebar" id="mail-sidebar">
                <!-- Compose Pill Button -->
                <div>
                    <button onclick="openFloatingCompose()" class="gm-compose-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        <span class="compose-text">Compose</span>
                    </button>
                </div>

                <!-- Folder Navigation -->
                <nav style="display: flex; flex-direction: column; gap: 2px;">
                    <a class="mail-nav-item active" id="folder-inbox" onclick="showFolder('inbox')">
                        <div class="nav-item-left">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z"/></svg>
                            <span class="sidebar-label">Inbox</span>
                        </div>
                        <span class="nav-badge" id="badge-inbox">0</span>
                    </a>
                    <a class="mail-nav-item" id="folder-starred" onclick="showFolder('starred')">
                        <div class="nav-item-left">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z"/></svg>
                            <span class="sidebar-label">Starred</span>
                        </div>
                        <span class="nav-badge" id="badge-starred">0</span>
                    </a>
                    <a class="mail-nav-item" id="folder-sent" onclick="showFolder('sent')">
                        <div class="nav-item-left">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                            <span class="sidebar-label">Sent</span>
                        </div>
                    </a>
                    <a class="mail-nav-item" id="folder-aliases" onclick="showFolder('aliases')">
                        <div class="nav-item-left">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
                            <span class="sidebar-label">Aliases</span>
                        </div>
                        <span class="nav-badge" id="badge-aliases">0</span>
                    </a>

                    <!-- Admin Link if Admin -->
                    <div id="sidebar-admin-link" style="display: none; margin-top: 8px;">
                        <a href="/admin" class="mail-nav-item" style="color: var(--gm-yellow);">
                            <div class="nav-item-left">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
                                <span class="sidebar-label">Admin Console</span>
                            </div>
                        </a>
                    </div>
                </nav>

                <!-- Storage Info -->
                <div class="sidebar-storage" style="margin-top: auto; padding: 12px; font-size: 0.75rem; color: var(--gm-text-muted);">
                    <div style="margin-bottom: 4px; display: flex; justify-content: space-between;">
                        <span>D1 Storage</span>
                        <span>Active</span>
                    </div>
                    <div style="height: 4px; background: var(--gm-surface-variant); border-radius: 2px; overflow: hidden;">
                        <div style="width: 20%; height: 100%; background: var(--gm-primary);"></div>
                    </div>
                </div>
            </aside>

            <!-- Main App Card -->
            <main class="mail-main-card">
                <!-- 1. Toolbar above mail list -->
                <div class="mail-toolbar" id="list-toolbar">
                    <div class="mail-toolbar-left">
                        <input type="checkbox" id="select-all-chk" onchange="toggleSelectAll(this.checked)" class="mail-row-select" title="Select All">
                        
                        <!-- Batch Action Buttons (appear when 1+ checked) -->
                        <div id="batch-actions" style="display: none; align-items: center; gap: 4px;">
                            <button class="gm-icon-btn" onclick="batchDelete()" title="Delete selected">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                            </button>
                            <button class="gm-icon-btn" onclick="batchMarkRead(true)" title="Mark as read">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z"/></svg>
                            </button>
                            <button class="gm-icon-btn" onclick="batchMarkRead(false)" title="Mark as unread">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                            </button>
                        </div>
                    </div>

                    <div class="mail-toolbar-right">
                        <span id="page-counter" style="font-size: 0.8rem; color: var(--gm-text-muted);">1-25 of 100</span>
                        <select id="alias-filter-select" onchange="handleAliasFilterChange()" class="gm-select font-mono" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; width: auto; background: var(--gm-surface-variant);">
                            <option value="">All Inboxes</option>
                        </select>
                    </div>
                </div>

                <!-- 2. Message List View -->
                <div class="mail-list" id="mail-list-view">
                    <div style="text-align: center; padding: 4rem; color: var(--gm-text-muted);">
                        <span class="rotating" style="display: inline-block; font-size: 1.5rem; margin-bottom: 0.5rem;">⟳</span>
                        <div>Loading conversations...</div>
                    </div>
                </div>

                <!-- 3. Inline Conversation Reading View -->
                <div class="mail-view-pane" id="mail-conversation-view">
                    <!-- Reading Toolbar -->
                    <div class="mail-toolbar">
                        <div class="mail-toolbar-left">
                            <button class="gm-icon-btn" onclick="closeConversationView()" title="Back to inbox (u)">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
                            </button>
                            <button class="gm-icon-btn" onclick="deleteCurrentEmail()" title="Delete">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                            </button>
                            <button class="gm-icon-btn" onclick="toggleReadCurrentEmail()" title="Mark unread">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                            </button>
                            <button class="gm-icon-btn" onclick="toggleStarCurrentEmail()" id="reading-star-btn" title="Star">
                                ☆
                            </button>
                            <button class="gm-btn gm-btn-text" onclick="toggleReadingIframeTheme()" id="btn-reading-paper" style="font-size: 0.8rem; margin-left: 8px;">
                                ☀️ Light Mode
                            </button>
                        </div>
                    </div>

                    <!-- Conversation Header -->
                    <div class="mail-view-header">
                        <h2 id="view-subject" style="font-size: 1.35rem; font-weight: 600; color: var(--gm-text-bold); margin-bottom: 1rem; line-height: 1.3;">Subject</h2>
                        
                        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
                            <div style="display: flex; gap: 12px; align-items: flex-start;">
                                <div id="view-avatar" style="width: 40px; height: 40px; border-radius: 50%; background: var(--gm-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700;">S</div>
                                <div>
                                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                        <strong id="view-from-name" style="color: var(--gm-text-bold);">Sender Name</strong>
                                        <span id="view-from-addr" class="font-mono" style="font-size: 0.8rem; color: var(--gm-text-muted); background: var(--gm-surface-variant); padding: 2px 6px; border-radius: 4px;">&lt;sender@domain&gt;</span>
                                    </div>
                                    <div style="font-size: 0.8rem; color: var(--gm-text-muted); margin-top: 2px;">
                                        to <span id="view-to-addr" style="color: var(--gm-text);">contact@fmpg.in</span>
                                    </div>
                                </div>
                            </div>
                            <div style="text-align: right;">
                                <div id="view-date" style="font-size: 0.8rem; color: var(--gm-text-muted);">...</div>
                                <span class="gm-badge gm-badge-success" style="margin-top: 4px;">Cloudflare Verified</span>
                            </div>
                        </div>
                    </div>

                    <!-- Email Message Content Container -->
                    <div class="mail-view-body">
                        <div class="email-frame-container" id="email-frame-wrapper">
                            <iframe id="mail-email-frame" sandbox="allow-popups allow-popups-to-escape-sandbox" style="width: 100%; min-height: 380px; border: none; display: block; background: transparent;"></iframe>
                        </div>

                        <!-- Attachments Section in Email View -->
                        <div id="view-attachments-section" class="view-attachments-wrap" style="display: none;">
                            <div class="view-attachments-head">
                                <span id="view-attachments-count">📎 Attachments</span>
                                <button class="gm-btn gm-btn-text" id="view-attachments-dl-all" onclick="downloadAllCurrentAttachments()" style="font-size: 0.78rem; color: var(--gm-primary);">Download All</button>
                            </div>
                            <div class="view-attachments-grid" id="view-attachments-grid"></div>
                        </div>

                        <!-- Inline Reply Box -->
                        <div style="margin-top: 2rem; padding: 1.5rem; border: 1px solid var(--gm-border); border-radius: 12px; background: var(--gm-surface-variant);">
                            <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 0.75rem;">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--gm-primary)"><path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/></svg>
                                <span style="font-weight: 600; font-size: 0.9rem; color: var(--gm-text-bold);">Reply to <span id="reply-box-to-name">Sender</span></span>
                            </div>
                            <textarea id="inline-reply-body" class="gm-textarea" rows="4" placeholder="Write your reply message here... (or paste screenshot)"></textarea>
                            
                            <!-- Reply Attachments Area -->
                            <div id="reply-attachments-list" class="compose-attachments-area" style="display: none; border-radius: 8px; margin-top: 8px; border: 1px dashed var(--gm-border);"></div>
                            
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                                <div style="display: flex; align-items: center; gap: 4px;">
                                    <button type="button" class="gm-icon-btn" onclick="document.getElementById('reply-file-input').click()" title="Attach files">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H11v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S8 2.79 8 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-2.5z"/>
                                        </svg>
                                    </button>
                                    <button type="button" class="gm-icon-btn" onclick="document.getElementById('reply-photo-input').click()" title="Insert photos">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                                        </svg>
                                    </button>
                                    <input type="file" id="reply-file-input" multiple style="display: none;" onchange="handleFileSelection(event, 'reply')">
                                    <input type="file" id="reply-photo-input" accept="image/*" multiple style="display: none;" onchange="handleFileSelection(event, 'reply')">
                                </div>
                                <button onclick="sendInlineReply()" id="btn-reply-send" class="gm-btn gm-btn-primary">Send Reply</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 4. Aliases Management View -->
                <div id="mail-aliases-view" style="display: none; padding: 2rem; overflow-y: auto;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <div>
                            <h2 style="font-size: 1.3rem; font-weight: 600; color: var(--gm-text-bold);">Domain Email Aliases</h2>
                            <p style="font-size: 0.85rem; color: var(--gm-text-muted);">Active routing addresses configured in Cloudflare Email</p>
                        </div>
                        <button onclick="promptCreateAlias()" class="gm-btn gm-btn-primary">+ Add Alias</button>
                    </div>
                    <div id="aliases-table-container"></div>
                </div>
            </main>
        </div>

        <!-- Floating Docked Compose Box (Bottom Right) -->
        <div class="mail-compose-dock" id="floating-compose">
            <div class="compose-header" onclick="toggleMinimizeCompose()">
                <span>New Message</span>
                <div style="display: flex; gap: 8px;" onclick="event.stopPropagation()">
                    <button class="gm-btn-text" onclick="toggleMinimizeCompose()" style="padding: 2px 6px;">—</button>
                    <button class="gm-btn-text" onclick="closeFloatingCompose()" style="padding: 2px 6px;">✕</button>
                </div>
            </div>
            <form onsubmit="handleFloatingSend(event)">
                <div class="compose-fields">
                    <span style="font-size: 0.85rem; color: var(--gm-text-muted); width: 45px;">From</span>
                    <select id="compose-from-select" required></select>
                </div>
                <div class="compose-fields">
                    <span style="font-size: 0.85rem; color: var(--gm-text-muted); width: 45px;">To</span>
                    <input type="email" id="compose-to-input" placeholder="Recipients" required>
                </div>
                <div class="compose-fields">
                    <input type="text" id="compose-subject-input" placeholder="Subject" required>
                </div>
                <textarea id="compose-body-input" class="compose-body-text" placeholder="Write your email... (or paste screenshot)" required></textarea>
                
                <!-- Compose Attachments Area -->
                <div id="compose-attachments-list" class="compose-attachments-area" style="display: none;"></div>

                <div class="compose-footer">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <button type="submit" id="btn-compose-send" class="gm-btn gm-btn-primary" style="padding: 0.6rem 1.4rem;">Send</button>
                        
                        <button type="button" class="gm-icon-btn" onclick="document.getElementById('compose-file-input').click()" title="Attach files">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H11v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S8 2.79 8 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-2.5z"/>
                            </svg>
                        </button>
                        <button type="button" class="gm-icon-btn" onclick="document.getElementById('compose-photo-input').click()" title="Insert photos">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                            </svg>
                        </button>
                        <input type="file" id="compose-file-input" multiple style="display: none;" onchange="handleFileSelection(event, 'compose')">
                        <input type="file" id="compose-photo-input" accept="image/*" multiple style="display: none;" onchange="handleFileSelection(event, 'compose')">
                    </div>
                    <button type="button" onclick="closeFloatingCompose()" class="gm-icon-btn" title="Discard draft">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                </div>
            </form>
        </div>

        <!-- Photo Lightbox Modal -->
        <div id="photo-lightbox-modal" class="photo-lightbox" onclick="closePhotoLightbox()">
            <div class="lightbox-content" onclick="event.stopPropagation()">
                <img id="lightbox-img" class="lightbox-img" src="" alt="Preview">
                <div class="lightbox-bar">
                    <span id="lightbox-filename" style="font-size: 0.9rem; font-weight: 500;">photo.png</span>
                    <button class="gm-btn gm-btn-primary" id="lightbox-download-btn" style="padding: 0.4rem 1rem; font-size: 0.8rem;">Download</button>
                    <button class="gm-icon-btn" onclick="closePhotoLightbox()" style="color: white;" title="Close">✕</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        const API_BASE = '/api';
        const token = localStorage.getItem('token');
        let allEmails = [];
        let cachedAliases = [];
        let currentFolder = 'inbox';
        let currentViewingEmail = null;
        let currentViewingEmailBody = '';
        let selectedEmailIds = new Set();
        let starredEmailIds = new Set(JSON.parse(localStorage.getItem('gm_starred') || '[]'));
        let composeAttachments = [];
        let replyAttachments = [];
        let currentViewingAttachments = [];
        let isLightReadingIframe = false;
        let autoRefreshTimer = null;

        if (!token) window.location.href = '/login';

        async function initDashboard() {
            try { await checkAdminStatus(); } catch(e) { console.error('checkAdminStatus error', e); }
            try { await loadAliases(); } catch(e) { console.error('loadAliases error', e); }
            try { await loadEmails(); } catch(e) { console.error('loadEmails error', e); }
            try { startPolling(); } catch(e) { console.error('startPolling error', e); }
            try { setupKeyboardShortcuts(); } catch(e) { console.error('setupKeyboardShortcuts error', e); }
            try { setupDragAndDrop(); } catch(e) { console.error('setupDragAndDrop error', e); }
            try { setupPasteHandlers(); } catch(e) { console.error('setupPasteHandlers error', e); }
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initDashboard);
        } else {
            initDashboard();
        }

        // Check Admin
        async function checkAdminStatus() {
            try {
                const res = await fetch(API_BASE + '/user/me', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.is_admin) {
                        document.getElementById('header-admin-switcher').style.display = 'inline-flex';
                        document.getElementById('sidebar-admin-link').style.display = 'block';
                    }
                }
            } catch(e) {}
        }

        // Aliases
        async function loadAliases() {
            try {
                const res = await fetch(API_BASE + '/addresses', {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (!res.ok) return;
                const data = await res.json();
                cachedAliases = data.addresses || [];
                document.getElementById('badge-aliases').textContent = cachedAliases.length;

                // Update alias select filter
                const select = document.getElementById('alias-filter-select');
                select.innerHTML = '<option value="">All Inboxes (' + cachedAliases.length + ')</option>';
                cachedAliases.forEach(a => {
                    const opt = document.createElement('option');
                    opt.value = a.id;
                    opt.textContent = a.address;
                    select.appendChild(opt);
                });

                // Update compose from select
                const composeFrom = document.getElementById('compose-from-select');
                composeFrom.innerHTML = '';
                cachedAliases.forEach(a => {
                    const opt = document.createElement('option');
                    opt.value = a.address;
                    opt.textContent = a.address + (a.send_permission_status === 'approved' ? ' (Ready)' : '');
                    composeFrom.appendChild(opt);
                });

                renderAliasesView();
            } catch(e) {}
        }

        function renderAliasesView() {
            const container = document.getElementById('aliases-table-container');
            if (cachedAliases.length === 0) {
                container.innerHTML = '<div style="color: var(--gm-text-muted);">No aliases created yet.</div>';
                return;
            }
            let html = '';
            cachedAliases.forEach(a => {
                const sendBtn = a.send_permission_status === 'approved'
                    ? '<span class="gm-badge gm-badge-success">Send Approved</span>'
                    : '<button onclick="requestSend(&quot;' + a.id + '&quot;)" class="gm-btn gm-btn-text" style="font-size: 0.75rem; color: var(--gm-primary);">Request Send</button>';
                
                html += '<div style="display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1px solid var(--gm-border-subtle); background: var(--gm-surface-variant); margin-bottom: 8px; border-radius: 8px;">';
                html += '<div>';
                html += '<div style="font-weight: 600; color: var(--gm-text-bold); font-size: 0.95rem;">' + escapeHtml(a.address) + '</div>';
                html += '<div style="font-size: 0.75rem; color: var(--gm-text-muted);">Created: ' + new Date(a.created_at * 1000).toLocaleDateString() + '</div>';
                html += '</div>';
                html += '<div style="display: flex; gap: 8px; align-items: center;">';
                html += sendBtn;
                html += '<button onclick="deleteAlias(&quot;' + a.id + '&quot;)" class="gm-icon-btn" title="Delete">';
                html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
                html += '</button>';
                html += '</div>';
                html += '</div>';
            });
            container.innerHTML = html;
        }

        // Parse Sender Helper to avoid <<duplicate brackets>>
        function parseEmailSender(rawStr) {
            if (!rawStr) return { name: 'Unknown', address: '' };
            const m = rawStr.match(/^(.*?)\s*<([^>]+)>$/);
            if (m) {
                return {
                    name: m[1].replace(/["']/g, '').trim() || m[2],
                    address: m[2].trim()
                };
            }
            return { name: rawStr.split('@')[0], address: rawStr.trim() };
        }

        // Emails
        async function loadEmails(silent = false) {
            const btn = document.getElementById('refresh-icon-btn');
            if (!silent) btn.classList.add('rotating');

            const filterId = document.getElementById('alias-filter-select').value;
            let url = API_BASE + '/emails';
            if (filterId) url += '?address_id=' + filterId;

            try {
                const res = await fetch(url, {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                const data = await res.json();
                allEmails = data.emails || [];

                // Count unread
                const unreadCount = allEmails.filter(e => !e.is_read).length;
                document.getElementById('badge-inbox').textContent = unreadCount || '';
                document.getElementById('badge-starred').textContent = starredEmailIds.size || '';

                renderEmailList();
            } catch(e) {
                if (!silent) showToast('Failed to load emails', 'error');
            } finally {
                btn.classList.remove('rotating');
            }
        }

        function renderEmailList(filterText = '') {
            const list = document.getElementById('mail-list-view');
            const myAddresses = new Set(cachedAliases.map(a => a.address.toLowerCase()));

            let filtered = allEmails;
            if (currentFolder === 'starred') {
                filtered = allEmails.filter(e => starredEmailIds.has(e.id));
            } else if (currentFolder === 'sent') {
                filtered = allEmails.filter(e => myAddresses.has((e.from_address || '').toLowerCase()));
            } else if (currentFolder === 'inbox') {
                filtered = allEmails.filter(e => !myAddresses.has((e.from_address || '').toLowerCase()));
            }

            if (filterText.trim()) {
                const term = filterText.toLowerCase();
                filtered = filtered.filter(e => 
                    (e.subject || '').toLowerCase().includes(term) ||
                    (e.from_address || '').toLowerCase().includes(term) ||
                    (e.snippet || '').toLowerCase().includes(term)
                );
            }

            document.getElementById('page-counter').textContent = '1–' + filtered.length + ' of ' + filtered.length;

            if (filtered.length === 0) {
                list.innerHTML = '<div style="text-align: center; padding: 5rem 1rem; color: var(--gm-text-muted);">' +
                    '<svg width="48" height="48" viewBox="0 0 24 24" fill="var(--gm-text-muted)" style="opacity: 0.3; margin-bottom: 0.5rem;"><path d="M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z"/></svg>' +
                    '<div style="font-size: 0.95rem;">Your ' + currentFolder + ' is empty.</div>' +
                    '</div>';
                return;
            }

            let listHtml = '';
            filtered.forEach(e => {
                const isSent = myAddresses.has((e.from_address || '').toLowerCase());
                const parsedSender = parseEmailSender(e.from_address);
                const person = isSent ? ('To: ' + (e.to_address || '')) : parsedSender.name;
                const isStarred = starredEmailIds.has(e.id);
                const isChecked = selectedEmailIds.has(e.id);
                const unreadClass = !e.is_read ? ' unread' : '';
                const starActive = isStarred ? ' starred' : '';
                const starChar = isStarred ? '★' : '☆';
                const chkAttr = isChecked ? ' checked' : '';
                const attIcon = e.has_attachments ? '<span title="Has attachment" style="margin-right: 6px; font-size: 0.95rem; opacity: 0.85;">📎</span>' : '';
                const readToggleTitle = e.is_read ? 'Mark as unread' : 'Mark as read';
                const readToggleVal = e.is_read ? 'false' : 'true';

                listHtml += '<div class="mail-row' + unreadClass + '" onclick="openConversation(&quot;' + e.id + '&quot;)">';
                listHtml += '<input type="checkbox"' + chkAttr + ' onclick="event.stopPropagation(); toggleSelectEmail(&quot;' + e.id + '&quot;, this.checked)" class="mail-row-select">';
                listHtml += '<div class="mail-row-star' + starActive + '" onclick="event.stopPropagation(); toggleStarEmail(&quot;' + e.id + '&quot;)">' + starChar + '</div>';
                listHtml += '<div class="mail-row-sender truncate">' + escapeHtml(person) + '</div>';
                listHtml += '<div class="mail-row-content truncate">';
                listHtml += '<span class="mail-row-subject">' + escapeHtml(e.subject || '(no subject)') + '</span>';
                listHtml += '<span class="mail-row-snippet">- ' + escapeHtml(e.snippet || 'No preview available') + '</span>';
                listHtml += '</div>';
                listHtml += '<div class="mail-row-date">' + attIcon + formatMailDate(e.received_at) + '</div>';
                listHtml += '<div class="mail-row-actions" onclick="event.stopPropagation()">';
                listHtml += '<button class="gm-icon-btn" onclick="quickDelete(&quot;' + e.id + '&quot;)" title="Delete">';
                listHtml += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
                listHtml += '</button>';
                listHtml += '<button class="gm-icon-btn" onclick="toggleReadEmail(&quot;' + e.id + '&quot;, ' + readToggleVal + ')" title="' + readToggleTitle + '">';
                listHtml += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z"/></svg>';
                listHtml += '</button>';
                listHtml += '</div>';
                listHtml += '</div>';
            });
            list.innerHTML = listHtml;
        }

        // Conversation Reading View
        async function openConversation(id) {
            currentViewingEmail = id;
            document.getElementById('list-toolbar').style.display = 'none';
            document.getElementById('mail-list-view').style.display = 'none';
            document.getElementById('mail-aliases-view').style.display = 'none';
            
            const viewPane = document.getElementById('mail-conversation-view');
            viewPane.style.display = 'flex';

            document.getElementById('view-subject').textContent = 'Loading conversation...';
            document.getElementById('view-from-name').textContent = '...';
            document.getElementById('view-from-addr').textContent = '';
            document.getElementById('view-to-addr').textContent = '';
            document.getElementById('view-date').textContent = '';

            const starBtn = document.getElementById('reading-star-btn');
            starBtn.textContent = starredEmailIds.has(id) ? '★' : '☆';
            starBtn.style.color = starredEmailIds.has(id) ? 'var(--gm-yellow)' : 'inherit';

            try {
                const res = await fetch(API_BASE + '/emails/' + id, {
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                if (!res.ok) throw new Error('Not found');
                const data = await res.json();
                const em = data.email;

                document.getElementById('view-subject').textContent = em.subject || '(no subject)';
                const parsedSender = parseEmailSender(em.from_address);
                document.getElementById('view-from-name').textContent = parsedSender.name;
                document.getElementById('view-from-addr').textContent = '<' + parsedSender.address + '>';
                document.getElementById('view-to-addr').textContent = em.to_address || 'me';
                document.getElementById('view-date').textContent = new Date(em.received_at * 1000).toLocaleString();

                document.getElementById('view-avatar').textContent = (parsedSender.name[0] || 'M').toUpperCase();
                document.getElementById('reply-box-to-name').textContent = parsedSender.name;

                currentViewingEmailBody = em.html_body || ('<pre style="white-space: pre-wrap; font-family: sans-serif; font-size: 14px; line-height: 1.6; margin: 0; padding: 16px;">' + escapeHtml(em.text_body || '') + '</pre>');
                
                // Inherit the global theme by default
                const isAppLight = document.body.classList.contains('light-theme');
                isLightReadingIframe = isAppLight;
                updatePaperBtnLabel();
                renderIframeBody(currentViewingEmailBody, isLightReadingIframe);

                // Render Attachments in conversation view
                currentViewingAttachments = em.attachments || [];
                renderConversationAttachments(currentViewingAttachments);

                // Auto mark as read
                fetch(API_BASE + '/emails/' + id + '/mark-read', {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + token }
                }).then(() => {
                    const found = allEmails.find(x => x.id === id);
                    if (found) found.is_read = 1;
                });
            } catch(e) {
                showToast('Failed to load email', 'error');
            }
        }

        function closeConversationView() {
            document.getElementById('mail-conversation-view').style.display = 'none';
            document.getElementById('list-toolbar').style.display = 'flex';
            document.getElementById('mail-list-view').style.display = 'block';
            currentViewingAttachments = [];
            renderConversationAttachments([]);
            replyAttachments = [];
            renderAttachmentChips('reply');
            loadEmails(true);
        }

        function renderIframeBody(content, isLight) {
            const frame = document.getElementById('mail-email-frame');
            let css = '';
            if (isLight) {
                css = 'html, body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 24px; background-color: #ffffff !important; color: #1e293b !important; line-height: 1.6; word-break: break-word; } img { max-width: 100% !important; height: auto !important; } a { color: #2563eb !important; } table { max-width: 100% !important; } blockquote, div[style*="border-left"] { border-left: 3px solid #2563eb !important; margin: 1em 0; padding: 12px 16px !important; background: #f8fafc !important; color: #334155 !important; border-radius: 0 6px 6px 0; }';
            } else {
                css = 'html, body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 0; padding: 24px; background-color: #111827 !important; color: #f3f4f6 !important; line-height: 1.65; font-size: 15px; word-break: break-word; } h1, h2, h3, h4, h5, h6, strong, b { color: #ffffff !important; } p, div, span, li, td, th { color: inherit; } a { color: #60a5fa !important; text-decoration: underline; } img { max-width: 100% !important; height: auto !important; border-radius: 6px; } table { max-width: 100% !important; border-collapse: collapse; } [style*="background: #fff"], [style*="background:#fff"], [style*="background: white"], [style*="background:white"], [style*="background-color: #fff"], [style*="background-color: white"], [style*="background: #f"], [style*="background-color: #f"] { background-color: #1f2937 !important; color: #f3f4f6 !important; border-color: rgba(255, 255, 255, 0.1) !important; } blockquote, div[style*="border-left"] { border-left: 3px solid #3b82f6 !important; margin: 1em 0; padding: 12px 16px !important; background: rgba(59, 130, 246, 0.1) !important; color: #e5e7eb !important; border-radius: 0 6px 6px 0; }';
            }
            frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' + content + '</body></html>';
            frame.onload = () => {
                try {
                    const h = frame.contentWindow.document.body.scrollHeight;
                    if (h) frame.style.height = Math.max(340, h + 30) + 'px';
                } catch(e) {}
            };
        }

        function updatePaperBtnLabel() {
            const btn = document.getElementById('btn-reading-paper');
            if (!btn) return;
            btn.textContent = isLightReadingIframe ? '🌙 Dark Mode' : '☀️ Light Mode';
        }

        function toggleReadingIframeTheme() {
            isLightReadingIframe = !isLightReadingIframe;
            updatePaperBtnLabel();
            renderIframeBody(currentViewingEmailBody, isLightReadingIframe);
        }

        function onGlobalThemeToggled(isLight) {
            // When user flips topbar theme, immediately synchronize reading view if open
            if (document.getElementById('mail-conversation-view').style.display !== 'none' && currentViewingEmailBody) {
                isLightReadingIframe = isLight;
                updatePaperBtnLabel();
                renderIframeBody(currentViewingEmailBody, isLightReadingIframe);
            }
        }

        // Inline Reply
        async function sendInlineReply() {
            const body = document.getElementById('inline-reply-body').value.trim();
            if (!body && replyAttachments.length === 0) {
                showToast('Please enter a message or attach a file', 'warning');
                return;
            }
            const to = document.getElementById('view-from-addr').textContent.replace(/[<>]/g, '').trim();
            const from = document.getElementById('view-to-addr').textContent.trim();
            const sub = document.getElementById('view-subject').textContent;
            const btn = document.getElementById('btn-reply-send');
            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Sending...';
            }

            try {
                const res = await fetch(API_BASE + '/emails/send', {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        from: from,
                        to: to,
                        subject: sub.startsWith('Re:') ? sub : ('Re: ' + sub),
                        text: body,
                        attachments: replyAttachments.map(a => ({
                            filename: a.filename,
                            contentType: a.contentType,
                            data: a.data,
                            size: a.size
                        }))
                    })
                });
                if (res.ok) {
                    showToast('Reply sent successfully', 'success');
                    document.getElementById('inline-reply-body').value = '';
                    replyAttachments = [];
                    renderAttachmentChips('reply');
                    loadEmails(true);
                } else {
                    const d = await res.json();
                    showToast(d.error || 'Failed to send reply', 'error');
                }
            } catch(e) {
                showToast('Send failed', 'error');
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = 'Send Reply';
                }
            }
        }

        // Actions
        function showFolder(folder) {
            currentFolder = folder;
            ['inbox', 'starred', 'sent', 'aliases'].forEach(f => {
                const el = document.getElementById('folder-' + f);
                if (el) el.classList.toggle('active', f === folder);
            });

            closeConversationView();

            if (folder === 'aliases') {
                document.getElementById('list-toolbar').style.display = 'none';
                document.getElementById('mail-list-view').style.display = 'none';
                document.getElementById('mail-aliases-view').style.display = 'block';
            } else {
                document.getElementById('list-toolbar').style.display = 'flex';
                document.getElementById('mail-list-view').style.display = 'block';
                document.getElementById('mail-aliases-view').style.display = 'none';
                renderEmailList();
            }
        }

        function toggleStarEmail(id) {
            if (starredEmailIds.has(id)) {
                starredEmailIds.delete(id);
            } else {
                starredEmailIds.add(id);
            }
            localStorage.setItem('gm_starred', JSON.stringify(Array.from(starredEmailIds)));
            document.getElementById('badge-starred').textContent = starredEmailIds.size || '';
            renderEmailList();
        }

        function toggleStarCurrentEmail() {
            if (!currentViewingEmail) return;
            toggleStarEmail(currentViewingEmail);
            const isStar = starredEmailIds.has(currentViewingEmail);
            const btn = document.getElementById('reading-star-btn');
            btn.textContent = isStar ? '★' : '☆';
            btn.style.color = isStar ? 'var(--gm-yellow)' : 'inherit';
        }

        async function quickDelete(id) {
            try {
                await fetch(API_BASE + '/emails/' + id, {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                allEmails = allEmails.filter(x => x.id !== id);
                starredEmailIds.delete(id);
                renderEmailList();
                showToast('Conversation deleted', 'info');
            } catch(e) {}
        }

        async function deleteCurrentEmail() {
            if (!currentViewingEmail) return;
            await quickDelete(currentViewingEmail);
            closeConversationView();
        }

        async function toggleReadEmail(id, markRead) {
            const endpoint = markRead ? '/mark-read' : '/mark-unread';
            await fetch(API_BASE + '/emails/' + id + endpoint, {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token }
            });
            const em = allEmails.find(x => x.id === id);
            if (em) em.is_read = markRead ? 1 : 0;
            renderEmailList();
        }

        async function toggleReadCurrentEmail() {
            if (!currentViewingEmail) return;
            await toggleReadEmail(currentViewingEmail, false);
            closeConversationView();
        }

        // Selection & Batch
        function toggleSelectEmail(id, checked) {
            if (checked) selectedEmailIds.add(id);
            else selectedEmailIds.delete(id);
            updateBatchToolbar();
        }

        function toggleSelectAll(checked) {
            if (checked) {
                allEmails.forEach(e => selectedEmailIds.add(e.id));
            } else {
                selectedEmailIds.clear();
            }
            renderEmailList();
            updateBatchToolbar();
        }

        function updateBatchToolbar() {
            const batch = document.getElementById('batch-actions');
            batch.style.display = selectedEmailIds.size > 0 ? 'flex' : 'none';
        }

        async function batchDelete() {
            if (!confirm('Delete selected conversations?')) return;
            for (const id of selectedEmailIds) {
                await fetch(API_BASE + '/emails/' + id, {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                });
            }
            allEmails = allEmails.filter(e => !selectedEmailIds.has(e.id));
            selectedEmailIds.clear();
            updateBatchToolbar();
            renderEmailList();
            showToast('Selected messages deleted', 'info');
        }

        async function batchMarkRead(markRead) {
            const endpoint = markRead ? '/mark-read' : '/mark-unread';
            for (const id of selectedEmailIds) {
                await fetch(API_BASE + '/emails/' + id + endpoint, {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + token }
                });
                const em = allEmails.find(x => x.id === id);
                if (em) em.is_read = markRead ? 1 : 0;
            }
            selectedEmailIds.clear();
            updateBatchToolbar();
            renderEmailList();
            showToast('Marked as ' + (markRead ? 'read' : 'unread'), 'info');
        }

        // Floating Compose
        function openFloatingCompose() {
            const dock = document.getElementById('floating-compose');
            dock.style.display = 'flex';
            dock.classList.remove('minimized');
            document.getElementById('compose-to-input').focus();
        }

        function closeFloatingCompose() {
            document.getElementById('floating-compose').style.display = 'none';
            composeAttachments = [];
            renderAttachmentChips('compose');
        }

        function toggleMinimizeCompose() {
            document.getElementById('floating-compose').classList.toggle('minimized');
        }

        async function handleFloatingSend(e) {
            e.preventDefault();
            const btn = document.getElementById('btn-compose-send');
            btn.disabled = true;
            btn.textContent = 'Sending...';

            const payload = {
                from: document.getElementById('compose-from-select').value,
                to: document.getElementById('compose-to-input').value,
                subject: document.getElementById('compose-subject-input').value,
                text: document.getElementById('compose-body-input').value,
                attachments: composeAttachments.map(a => ({
                    filename: a.filename,
                    contentType: a.contentType,
                    data: a.data,
                    size: a.size
                }))
            };

            try {
                const res = await fetch(API_BASE + '/emails/send', {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    showToast('Message sent.', 'success');
                    closeFloatingCompose();
                    document.getElementById('compose-to-input').value = '';
                    document.getElementById('compose-subject-input').value = '';
                    document.getElementById('compose-body-input').value = '';
                    composeAttachments = [];
                    renderAttachmentChips('compose');
                    loadEmails(true);
                } else {
                    const d = await res.json();
                    showToast(d.error || 'Failed to send message', 'error');
                }
            } catch(e) {
                showToast('Error sending email', 'error');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Send';
            }
        }

        // ==========================================
        // Attachments & Photos Helper System
        // ==========================================
        function formatFileSize(bytes) {
            if (!bytes || bytes === 0) return '0 B';
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        }

        function getFileIcon(filename, mimeType) {
            if (mimeType && mimeType.startsWith('image/')) return '🖼️';
            if ((mimeType && mimeType.includes('pdf')) || (filename && filename.toLowerCase().endsWith('.pdf'))) return '📄';
            if (filename && (filename.endsWith('.zip') || filename.endsWith('.tar') || filename.endsWith('.gz') || filename.endsWith('.rar'))) return '📦';
            if (filename && (filename.endsWith('.doc') || filename.endsWith('.docx') || filename.endsWith('.txt') || filename.endsWith('.md'))) return '📝';
            return '📎';
        }

        async function handleFileSelection(event, target) {
            const files = event.target.files;
            if (!files || files.length === 0) return;
            await processIncomingFiles(Array.from(files), target);
            event.target.value = '';
        }

        async function processIncomingFiles(fileList, target) {
            const arr = target === 'compose' ? composeAttachments : replyAttachments;
            let addedCount = 0;

            for (const file of fileList) {
                if (file.size > 15 * 1024 * 1024) {
                    showToast(file.name + ' exceeds 15MB limit', 'error');
                    continue;
                }

                try {
                    const isImg = file.type && file.type.startsWith('image/');
                    const base64Data = await readFileAsBase64(file);
                    arr.push({
                        filename: file.name,
                        contentType: file.type || (isImg ? 'image/png' : 'application/octet-stream'),
                        size: file.size,
                        data: base64Data,
                        isImage: isImg,
                        previewUrl: isImg ? ('data:' + (file.type || 'image/png') + ';base64,' + base64Data) : ''
                    });
                    addedCount++;
                } catch(err) {
                    showToast('Failed to read ' + file.name, 'error');
                }
            }

            renderAttachmentChips(target);
            if (addedCount > 0) {
                showToast('Attached ' + addedCount + ' ' + (addedCount === 1 ? 'file' : 'files'), 'success');
            }
        }

        function readFileAsBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const res = reader.result;
                    if (typeof res === 'string') {
                        const base64 = res.split(',')[1] || '';
                        resolve(base64);
                    } else {
                        reject(new Error('Failed to read file'));
                    }
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        }

        function renderAttachmentChips(target) {
            const isCompose = target === 'compose';
            const container = document.getElementById(isCompose ? 'compose-attachments-list' : 'reply-attachments-list');
            const arr = isCompose ? composeAttachments : replyAttachments;

            if (!container) return;
            if (!arr || arr.length === 0) {
                container.style.display = 'none';
                container.innerHTML = '';
                return;
            }

            container.style.display = 'flex';
            let html = '';
            arr.forEach((att, idx) => {
                const safeName = escapeHtml(att.filename || 'attachment');
                const sizeStr = formatFileSize(att.size);
                html += '<div class="att-chip">';
                if (att.isImage && att.previewUrl) {
                    html += '<img src="' + att.previewUrl + '" class="att-chip-thumb" alt="' + safeName + '">';
                } else {
                    html += '<div class="att-chip-icon">' + getFileIcon(att.filename, att.contentType) + '</div>';
                }
                html += '<div class="att-chip-info">';
                html += '<div class="att-chip-name" title="' + safeName + '">' + safeName + '</div>';
                html += '<div class="att-chip-size">' + sizeStr + '</div>';
                html += '</div>';
                html += '<button type="button" class="att-chip-del" onclick="removeAttachment(' + idx + ', &quot;' + target + '&quot;)" title="Remove">✕</button>';
                html += '</div>';
            });
            container.innerHTML = html;
        }

        function removeAttachment(idx, target) {
            if (target === 'compose') {
                composeAttachments.splice(idx, 1);
                renderAttachmentChips('compose');
            } else {
                replyAttachments.splice(idx, 1);
                renderAttachmentChips('reply');
            }
        }

        function renderConversationAttachments(attachments) {
            const sec = document.getElementById('view-attachments-section');
            const grid = document.getElementById('view-attachments-grid');
            const countEl = document.getElementById('view-attachments-count');
            if (!sec || !grid) return;

            if (!attachments || attachments.length === 0) {
                sec.style.display = 'none';
                grid.innerHTML = '';
                return;
            }

            sec.style.display = 'block';
            countEl.textContent = '📎 ' + attachments.length + ' ' + (attachments.length === 1 ? 'Attachment' : 'Attachments');

            let html = '';
            attachments.forEach((att, idx) => {
                const isImg = att.mimeType && att.mimeType.startsWith('image/');
                const imgSrc = isImg && att.content ? ('data:' + att.mimeType + ';base64,' + att.content) : '';
                const sizeStr = formatFileSize(att.size);
                const safeName = escapeHtml(att.filename || 'attachment');

                html += '<div class="view-att-card">';
                if (isImg && imgSrc) {
                    html += '<div class="view-att-preview" onclick="openPhotoLightbox(' + idx + ')">';
                    html += '<img src="' + imgSrc + '" alt="' + safeName + '">';
                    html += '</div>';
                } else {
                    html += '<div class="view-att-preview" onclick="downloadAttachment(' + idx + ')">';
                    html += '<div class="view-att-preview-icon">' + getFileIcon(att.filename, att.mimeType) + '</div>';
                    html += '</div>';
                }
                html += '<div class="view-att-meta">';
                html += '<div style="min-width: 0; flex: 1;">';
                html += '<div class="view-att-name" title="' + safeName + '">' + safeName + '</div>';
                html += '<div class="view-att-size">' + sizeStr + '</div>';
                html += '</div>';
                html += '<button type="button" class="view-att-dl-btn" onclick="downloadAttachment(' + idx + ')" title="Download ' + safeName + '">';
                html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>';
                html += '</button>';
                html += '</div>';
                html += '</div>';
            });
            grid.innerHTML = html;
        }

        function downloadAttachment(index) {
            const att = currentViewingAttachments[index];
            if (!att || !att.content) {
                showToast('Attachment data not available', 'error');
                return;
            }
            triggerBase64Download(att.content, att.filename || 'attachment', att.mimeType || 'application/octet-stream');
        }

        function downloadAllCurrentAttachments() {
            if (!currentViewingAttachments || currentViewingAttachments.length === 0) return;
            currentViewingAttachments.forEach((att, idx) => {
                setTimeout(() => downloadAttachment(idx), idx * 250);
            });
        }

        function triggerBase64Download(base64Content, filename, mimeType) {
            try {
                const byteCharacters = atob(base64Content);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: mimeType });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                showToast('Downloading ' + filename, 'info');
            } catch(e) {
                showToast('Download failed', 'error');
            }
        }

        function openPhotoLightbox(index) {
            const att = currentViewingAttachments[index];
            if (!att || !att.content) return;
            const modal = document.getElementById('photo-lightbox-modal');
            const img = document.getElementById('lightbox-img');
            const nameEl = document.getElementById('lightbox-filename');
            const dlBtn = document.getElementById('lightbox-download-btn');

            img.src = 'data:' + (att.mimeType || 'image/jpeg') + ';base64,' + att.content;
            nameEl.textContent = att.filename || 'photo';
            dlBtn.onclick = () => downloadAttachment(index);
            modal.style.display = 'flex';
        }

        function closePhotoLightbox() {
            const modal = document.getElementById('photo-lightbox-modal');
            if (modal) {
                modal.style.display = 'none';
                document.getElementById('lightbox-img').src = '';
            }
        }

        function setupDragAndDrop() {
            const dock = document.getElementById('floating-compose');
            if (!dock) return;

            ['dragenter', 'dragover'].forEach(eventName => {
                dock.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dock.classList.add('drag-over');
                }, false);
            });

            ['dragleave', 'drop'].forEach(eventName => {
                dock.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dock.classList.remove('drag-over');
                }, false);
            });

            dock.addEventListener('drop', async (e) => {
                const dt = e.dataTransfer;
                if (dt && dt.files && dt.files.length > 0) {
                    await processIncomingFiles(Array.from(dt.files), 'compose');
                }
            }, false);
        }

        function setupPasteHandlers() {
            ['compose-body-input', 'inline-reply-body'].forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                el.addEventListener('paste', async (e) => {
                    const items = (e.clipboardData || e.originalEvent?.clipboardData)?.items;
                    if (!items) return;
                    const imageFiles = [];
                    for (let i = 0; i < items.length; i++) {
                        if (items[i].type && items[i].type.indexOf('image') !== -1) {
                            const blob = items[i].getAsFile();
                            if (blob) {
                                const ext = blob.type.split('/')[1] || 'png';
                                const pastedFile = new File([blob], 'screenshot_' + Date.now() + '.' + ext, { type: blob.type });
                                imageFiles.push(pastedFile);
                            }
                        }
                    }
                    if (imageFiles.length > 0) {
                        const target = id === 'compose-body-input' ? 'compose' : 'reply';
                        await processIncomingFiles(imageFiles, target);
                    }
                });
            });
        }

        // Search & Filter
        function handleLiveSearch(val) {
            renderEmailList(val);
        }

        function clearSearch() {
            const input = document.getElementById('mail-search-input');
            input.value = '';
            renderEmailList('');
        }

        function handleAliasFilterChange() {
            loadEmails();
        }

        // Sidebar
        function toggleSidebar() {
            document.getElementById('mail-sidebar').classList.toggle('collapsed');
        }

        // Polling
        function startPolling() {
            if (autoRefreshTimer) clearInterval(autoRefreshTimer);
            autoRefreshTimer = setInterval(() => {
                if (document.getElementById('mail-list-view').style.display !== 'none') {
                    loadEmails(true);
                }
            }, 12000);
        }

        function refreshMail() {
            loadEmails(false);
            loadAliases();
            showToast('Loading new mail...', 'info');
        }

        // Shortcuts
        function setupKeyboardShortcuts() {
            window.addEventListener('keydown', (e) => {
                if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
                if (e.key === 'c' || e.key === 'C') {
                    e.preventDefault();
                    openFloatingCompose();
                } else if (e.key === '/') {
                    e.preventDefault();
                    document.getElementById('mail-search-input').focus();
                } else if (e.key === 'u' || e.key === 'Escape') {
                    closeConversationView();
                }
            });
        }

        function formatMailDate(epochSec) {
            if (!epochSec) return '';
            const d = new Date(epochSec * 1000);
            const now = new Date();
            if (d.toDateString() === now.toDateString()) {
                return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
            return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }

        function escapeHtml(s) {
            if (!s) return '';
            const d = document.createElement('div');
            d.textContent = s;
            return d.innerHTML;
        }

        function showUserMenu() {
            if (confirm('Sign out of your email account?')) {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }

        async function promptCreateAlias() {
            const prefix = prompt('Enter alias username (e.g. support, info, contact):');
            if (!prefix) return;
            const res = await fetch(API_BASE + '/addresses', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                body: JSON.stringify({ prefix })
            });
            if (res.ok) {
                showToast('Alias created', 'success');
                loadAliases();
            } else {
                showToast('Failed to create alias', 'error');
            }
        }

        async function requestSend(id) {
            const res = await fetch(API_BASE + '/emails/address/' + id + '/request-send', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + token }
            });
            if (res.ok) {
                showToast('Send permission requested', 'success');
                loadAliases();
            }
        }

        async function deleteAlias(id) {
            if (!confirm('Delete this alias and its messages?')) return;
            const res = await fetch(API_BASE + '/addresses/' + id, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + token }
            });
            if (res.ok) {
                showToast('Alias deleted', 'info');
                loadAliases();
                loadEmails();
            }
        }
    </script>
</body>
</html>`;
}

// ==========================================
// 4. Admin Console
// ==========================================
function getAdminPage() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${getSharedHead('Admin Console • Mail')}
    <style>
        .admin-layout {
            display: flex;
            height: 100vh;
            overflow: hidden;
            background: var(--gm-bg);
        }

        .admin-sidebar {
            width: 256px;
            padding: 16px 12px;
            display: flex;
            flex-direction: column;
            gap: 12px;
            border-right: 1px solid var(--gm-border-subtle);
        }

        .admin-main {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            background: var(--gm-surface);
        }

        .admin-topbar {
            height: 64px;
            padding: 0 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid var(--gm-border-subtle);
        }

        .admin-content {
            padding: 24px;
            max-width: 1200px;
            width: 100%;
            margin: 0 auto;
        }

        .stat-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
        }

        .stat-card {
            background: var(--gm-surface-variant);
            border-radius: 12px;
            padding: 20px;
            border: 1px solid var(--gm-border-subtle);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.875rem;
        }
        th {
            text-align: left;
            padding: 12px 16px;
            color: var(--gm-text-muted);
            border-bottom: 1px solid var(--gm-border-subtle);
            font-weight: 600;
        }
        td {
            padding: 14px 16px;
            border-bottom: 1px solid var(--gm-border-subtle);
            color: var(--gm-text);
        }
        tr:hover td { background: var(--gm-surface-hover); }

        .admin-nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 16px;
            border-radius: 9999px;
            color: var(--gm-text);
            text-decoration: none;
            font-size: 0.875rem;
            cursor: pointer;
            transition: background 0.15s;
        }
        .admin-nav-item:hover { background: var(--gm-surface-hover); }
        .admin-nav-item.active {
            background: var(--gm-surface-selected);
            color: var(--gm-surface-selected-text);
            font-weight: 600;
        }

        .admin-pane { display: none; }
        .admin-pane.active { display: block; }
    </style>
</head>
<body>
    <div class="admin-layout">
        <!-- Sidebar -->
        <aside class="admin-sidebar">
            <div style="display: flex; align-items: center; gap: 10px; padding: 0 12px; margin-bottom: 16px;">
                <div style="width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #ef4444, #f59e0b); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700;">A</div>
                <div>
                    <div style="font-weight: 700; color: var(--gm-text-bold); font-size: 1.05rem;">Admin Console</div>
                    <div style="font-size: 0.75rem; color: var(--gm-text-muted);">Mail Control Panel</div>
                </div>
            </div>

            <!-- Switch to Webmail Button -->
            <a href="/dashboard" class="gm-btn gm-btn-primary" style="margin-bottom: 12px; text-decoration: none;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                <span>Open Mail</span>
            </a>

            <nav style="display: flex; flex-direction: column; gap: 4px;">
                <a class="admin-nav-item active" onclick="switchAdminPane('overview', this)">Overview</a>
                <a class="admin-nav-item" onclick="switchAdminPane('users', this)">Users Directory</a>
                <a class="admin-nav-item" onclick="switchAdminPane('audit', this)">Audit Logs</a>
                <a class="admin-nav-item" onclick="switchAdminPane('permissions', this)">Send Permissions</a>
                <a class="admin-nav-item" onclick="switchAdminPane('settings', this)">Settings & Domain</a>
            </nav>
        </aside>

        <!-- Main Workspace -->
        <main class="admin-main">
            <header class="admin-topbar">
                <h2 id="admin-top-title" style="font-size: 1.25rem; font-weight: 600; color: var(--gm-text-bold);">Overview</h2>
                <div style="display: flex; gap: 8px; align-items: center;">
                    <div class="gm-mode-switcher">
                        <a href="/dashboard" class="gm-mode-btn">Mail</a>
                        <a href="/admin" class="gm-mode-btn active">Admin</a>
                    </div>
                    <button id="theme-toggle-btn" class="gm-icon-btn" onclick="toggleGlobalTheme()" title="Toggle Light/Dark Theme">☀️</button>
                </div>
            </header>

            <div class="admin-content">
                <!-- Overview -->
                <div id="pane-overview" class="admin-pane active">
                    <div class="stat-grid">
                        <div class="stat-card">
                            <div style="font-size: 0.8rem; color: var(--gm-text-muted);">TOTAL ACCOUNTS</div>
                            <div id="adm-stat-users" style="font-size: 2.2rem; font-weight: 700; color: var(--gm-text-bold);">0</div>
                        </div>
                        <div class="stat-card">
                            <div style="font-size: 0.8rem; color: var(--gm-text-muted);">ACTIVE ALIASES</div>
                            <div id="adm-stat-addrs" style="font-size: 2.2rem; font-weight: 700; color: var(--gm-primary);">0</div>
                        </div>
                        <div class="stat-card">
                            <div style="font-size: 0.8rem; color: var(--gm-text-muted);">DELIVERED EMAILS</div>
                            <div id="adm-stat-emails" style="font-size: 2.2rem; font-weight: 700; color: var(--gm-green);">0</div>
                        </div>
                        <div class="stat-card">
                            <div style="font-size: 0.8rem; color: var(--gm-text-muted);">PENDING PERMISSIONS</div>
                            <div id="adm-stat-pending" style="font-size: 2.2rem; font-weight: 700; color: var(--gm-yellow);">0</div>
                        </div>
                    </div>
                </div>

                <!-- Users Directory -->
                <div id="pane-users" class="admin-pane">
                    <table style="background: var(--gm-surface-variant); border-radius: 12px; overflow: hidden;">
                        <thead>
                            <tr>
                                <th>User ID</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="adm-users-tbody"></tbody>
                    </table>
                </div>

                <!-- Audit Logs -->
                <div id="pane-audit" class="admin-pane">
                    <table style="background: var(--gm-surface-variant); border-radius: 12px; overflow: hidden;">
                        <thead>
                            <tr>
                                <th>From</th>
                                <th>To</th>
                                <th>Subject</th>
                                <th>Received</th>
                            </tr>
                        </thead>
                        <tbody id="adm-audit-tbody"></tbody>
                    </table>
                </div>

                <!-- Permissions -->
                <div id="pane-permissions" class="admin-pane">
                    <table style="background: var(--gm-surface-variant); border-radius: 12px; overflow: hidden;">
                        <thead>
                            <tr>
                                <th>Address</th>
                                <th>User ID</th>
                                <th>Requested</th>
                                <th>Review</th>
                            </tr>
                        </thead>
                        <tbody id="adm-perms-tbody"></tbody>
                    </table>
                </div>

                <!-- Settings -->
                <div id="pane-settings" class="admin-pane">
                    <div style="background: var(--gm-surface-variant); padding: 24px; border-radius: 12px; max-width: 600px;">
                        <h3 style="font-size: 1.1rem; color: var(--gm-text-bold); margin-bottom: 1.5rem;">System Parameters</h3>
                        <div style="margin-bottom: 1.25rem;">
                            <label style="display: block; font-size: 0.8rem; color: var(--gm-text-muted); margin-bottom: 4px;">Email Retention (TTL Days)</label>
                            <div style="display: flex; gap: 8px;">
                                <input type="number" id="adm-set-ttl" class="gm-input" placeholder="30">
                                <button onclick="saveAdminTTL()" class="gm-btn gm-btn-primary">Save</button>
                            </div>
                        </div>
                        <div style="margin-bottom: 1.25rem;">
                            <label style="display: block; font-size: 0.8rem; color: var(--gm-text-muted); margin-bottom: 4px;">System Domain</label>
                            <div style="display: flex; gap: 8px;">
                                <input type="text" id="adm-set-domain" class="gm-input font-mono" placeholder="fmpg.in">
                                <button onclick="saveAdminDomain()" class="gm-btn gm-btn-primary">Save</button>
                            </div>
                        </div>
                        <div style="margin-bottom: 1.25rem;">
                            <label style="display: block; font-size: 0.8rem; color: var(--gm-text-muted); margin-bottom: 4px;">Resend API Key</label>
                            <div style="display: flex; gap: 8px;">
                                <input type="password" id="adm-set-resend" class="gm-input font-mono" placeholder="re_...">
                                <button onclick="saveAdminResend()" class="gm-btn gm-btn-primary">Save Key</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    </div>

    <script>
        const API_BASE = '/api';
        const token = localStorage.getItem('token');
        if (!token) window.location.href = '/login';

        window.addEventListener('DOMContentLoaded', () => {
            loadAdminStats();
            loadAdminUsers();
            loadAdminAudit();
            loadAdminPerms();
            loadAdminSettings();
        });

        function switchAdminPane(pane, btn) {
            document.querySelectorAll('.admin-pane').forEach(p => p.classList.remove('active'));
            document.querySelectorAll('.admin-nav-item').forEach(b => b.classList.remove('active'));
            document.getElementById('pane-' + pane).classList.add('active');
            if (btn) btn.classList.add('active');
            document.getElementById('admin-top-title').textContent = btn ? btn.textContent : 'Admin';
        }

        async function loadAdminStats() {
            try {
                const res = await fetch(API_BASE + '/admin/stats', { headers: { 'Authorization': 'Bearer ' + token } });
                if (res.status === 401 || res.status === 403) {
                    showToast('Admin privilege required', 'error');
                    setTimeout(() => window.location.href = '/dashboard', 1000);
                    return;
                }
                const d = await res.json();
                document.getElementById('adm-stat-users').textContent = d.users || 0;
                document.getElementById('adm-stat-addrs').textContent = d.addresses || 0;
                document.getElementById('adm-stat-emails').textContent = d.emails || 0;
                document.getElementById('adm-stat-pending').textContent = d.pending_permissions || 0;
            } catch(e) {}
        }

        async function loadAdminUsers() {
            try {
                const res = await fetch(API_BASE + '/admin/users', { headers: { 'Authorization': 'Bearer ' + token } });
                const d = await res.json();
                let html = '';
                (d.users || []).forEach(u => {
                    const roleBadge = u.is_admin ? '<span class="gm-badge gm-badge-warning">Admin</span>' : '<span class="gm-badge">User</span>';
                    const statusBadge = u.is_banned ? '<span class="gm-badge gm-badge-danger">Banned</span>' : '<span class="gm-badge gm-badge-success">Active</span>';
                    let actionBtn = '<span style="color: var(--gm-text-muted);">Protected</span>';
                    if (!u.is_admin) {
                        actionBtn = u.is_banned 
                            ? '<button onclick="unbanUser(&quot;' + u.id + '&quot;)" class="gm-btn-text" style="color: var(--gm-primary);">Unban</button>'
                            : '<button onclick="banUser(&quot;' + u.id + '&quot;)" class="gm-btn-text" style="color: var(--gm-red);">Ban</button>';
                    }
                    html += '<tr>' +
                        '<td class="font-mono">' + u.id + '</td>' +
                        '<td>' + roleBadge + '</td>' +
                        '<td>' + statusBadge + '</td>' +
                        '<td>' + new Date(u.created_at * 1000).toLocaleDateString() + '</td>' +
                        '<td>' + actionBtn + '</td>' +
                        '</tr>';
                });
                document.getElementById('adm-users-tbody').innerHTML = html;
            } catch(e) {}
        }

        async function loadAdminAudit() {
            try {
                const res = await fetch(API_BASE + '/admin/emails?limit=50', { headers: { 'Authorization': 'Bearer ' + token } });
                const d = await res.json();
                let html = '';
                (d.emails || []).forEach(e => {
                    html += '<tr>' +
                        '<td>' + escapeHtml(e.from_address) + '</td>' +
                        '<td>' + escapeHtml(e.to_address) + '</td>' +
                        '<td>' + escapeHtml(e.subject || '(no subject)') + '</td>' +
                        '<td>' + new Date(e.received_at * 1000).toLocaleString() + '</td>' +
                        '</tr>';
                });
                document.getElementById('adm-audit-tbody').innerHTML = html;
            } catch(e) {}
        }

        async function loadAdminPerms() {
            try {
                const res = await fetch(API_BASE + '/admin/permissions/pending', { headers: { 'Authorization': 'Bearer ' + token } });
                const d = await res.json();
                const tbody = document.getElementById('adm-perms-tbody');
                if (!d.permissions || d.permissions.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--gm-text-muted);">No pending permission requests</td></tr>';
                    return;
                }
                let html = '';
                d.permissions.forEach(p => {
                    html += '<tr>' +
                        '<td><strong>' + escapeHtml(p.address) + '</strong></td>' +
                        '<td class="font-mono">' + p.user_id.substring(0, 10) + '...</td>' +
                        '<td>' + new Date(p.requested_at * 1000).toLocaleDateString() + '</td>' +
                        '<td>' +
                        '<button onclick="approvePerm(&quot;' + p.id + '&quot;)" class="gm-btn-text" style="color: var(--gm-green);">Approve</button>' +
                        '<button onclick="rejectPerm(&quot;' + p.id + '&quot;)" class="gm-btn-text" style="color: var(--gm-red);">Reject</button>' +
                        '</td>' +
                        '</tr>';
                });
                tbody.innerHTML = html;
            } catch(e) {}
        }

        async function loadAdminSettings() {
            try {
                const [ttlRes, domRes, resendRes] = await Promise.all([
                    fetch(API_BASE + '/admin/settings/ttl', { headers: { 'Authorization': 'Bearer ' + token } }),
                    fetch(API_BASE + '/admin/settings/domain', { headers: { 'Authorization': 'Bearer ' + token } }),
                    fetch(API_BASE + '/admin/settings/resend_key', { headers: { 'Authorization': 'Bearer ' + token } })
                ]);
                const ttl = await ttlRes.json();
                const dom = await domRes.json();
                const resend = await resendRes.json();
                document.getElementById('adm-set-ttl').value = ttl.ttl_days || '';
                document.getElementById('adm-set-domain').value = dom.domain || '';
                if (resend?.resend_api_key) document.getElementById('adm-set-resend').value = resend.resend_api_key;
            } catch(e) {}
        }

        async function banUser(id) {
            await fetch(API_BASE + '/admin/users/' + id + '/ban', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } });
            showToast('User banned', 'info');
            loadAdminUsers();
        }

        async function unbanUser(id) {
            await fetch(API_BASE + '/admin/users/' + id + '/unban', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } });
            showToast('User unbanned', 'success');
            loadAdminUsers();
        }

        async function approvePerm(id) {
            await fetch(API_BASE + '/admin/permissions/' + id + '/approve', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } });
            showToast('Permission approved', 'success');
            loadAdminPerms();
            loadAdminStats();
        }

        async function rejectPerm(id) {
            await fetch(API_BASE + '/admin/permissions/' + id + '/reject', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } });
            showToast('Permission rejected', 'info');
            loadAdminPerms();
            loadAdminStats();
        }

        async function saveAdminTTL() {
            const val = document.getElementById('adm-set-ttl').value;
            await fetch(API_BASE + '/admin/settings/ttl', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify({ ttl_days: val })
            });
            showToast('TTL saved', 'success');
        }

        async function saveAdminDomain() {
            const val = document.getElementById('adm-set-domain').value;
            await fetch(API_BASE + '/admin/settings/domain', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify({ domain: val })
            });
            showToast('Domain saved', 'success');
        }

        async function saveAdminResend() {
            const val = document.getElementById('adm-set-resend').value;
            const res = await fetch(API_BASE + '/admin/settings/resend_key', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify({ resend_api_key: val })
            });
            showToast(res.ok ? 'Resend key saved' : 'Failed to save', res.ok ? 'success' : 'error');
        }

        function escapeHtml(s) {
            if (!s) return '';
            const d = document.createElement('div');
            d.textContent = s;
            return d.innerHTML;
        }
    </script>
</body>
</html>`;
}
