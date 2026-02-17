import React from 'react'

type Props = { children: React.ReactNode }
type State = { error?: Error }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = {}

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Console にも出す（赤が出ないケースの保険）
    console.error('ErrorBoundary caught:', error)
    console.error(info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 16, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
          <h2 style={{ margin: 0, marginBottom: 8 }}>UI crashed</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.error.stack ?? this.state.error.message)}</pre>
        </div>
      )
    }
    return this.props.children
  }
}