import React, { Component, ErrorInfo, ReactNode } from 'react';

interface WebGLErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
}

interface WebGLErrorBoundaryState {
    hasError: boolean;
}

/**
 * Prevents Three.js / WebGL context or asset errors from unmounting the React tree into a blank screen.
 */
export class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
    constructor(props: WebGLErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(): WebGLErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.warn('WebGL Scene Notice: Activating safe fallback.', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? null;
        }
        return this.props.children;
    }
}
