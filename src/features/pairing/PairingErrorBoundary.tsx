import { Component, type ReactNode, type ErrorInfo } from 'react'
import AppErrorFallback from '@/components/organisms/AppErrorFallback'

interface Props { children: ReactNode }
interface State { error: Error | null }

export default class PairingErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[PairingErrorBoundary]', error, info)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (this.state.error) {
      return (
        <AppErrorFallback
          error={this.state.error}
          resetErrorBoundary={this.reset}
          featureName="Pairing"
        />
      )
    }
    return this.props.children
  }
}
