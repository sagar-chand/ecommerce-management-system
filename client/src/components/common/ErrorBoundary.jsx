import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application render error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="error-boundary" role="alert">
          <h1>Something went wrong</h1>
          <p>The page could not be displayed. Please try loading it again.</p>
          <button className="button" type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </section>
      )
    }

    return this.props.children
  }
}
