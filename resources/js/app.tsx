import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { registerServiceWorker } from './lib/pwa';
import { I18nProvider, isLocale } from './lib/i18n';
import { CustomizationProvider } from './components/customizer/CustomizationProvider';
import '../css/app.css';

const appName = import.meta.env.VITE_APP_NAME || 'Ayondev Portofolio';
const pages = import.meta.glob('./pages/**/*.tsx');

// Only wire up the PWA service worker for production builds. During `vite dev`
// a previously installed worker would keep serving cached bundles and make code
// changes appear to have no effect in the browser.
if (import.meta.env.PROD) {
    registerServiceWorker();
} else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => registration.unregister());
    });
}

createInertiaApp({
    title: (title) => (title ? `${title} | ${appName}` : appName),
    defaults: {
        future: {
            useScriptElementForInitialPage: true,
        },
    },
    resolve: async (name) => {
        const loadPage = pages[`./pages/${name}.tsx`];
        if (!loadPage) {
            throw new Error(`Page "./pages/${name}.tsx" not found.`);
        }
        return loadPage();
    },
    setup({ el, App, props }) {
        const root = createRoot(el);
        const serverLocale = props.initialPage.props.locale;

        root.render(
            <I18nProvider initialLocale={isLocale(serverLocale) ? serverLocale : undefined}>
                <App {...props}>
                    {({ Component, key, props: pageProps }) => (
                        <CustomizationProvider>
                            <Component key={key} {...pageProps} />
                        </CustomizationProvider>
                    )}
                </App>
            </I18nProvider>,
        );
    },
    progress: {
        color: '#a8853f',
        showSpinner: false,
        includeCSS: false,
    },
});
