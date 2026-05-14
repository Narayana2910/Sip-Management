import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthController } from '../controllers/AuthController'

const DEFAULT_EMAIL = 'admin@siptracker.com'
const DEFAULT_PASSWORD = 'admin123'

export default function LoginView() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuthController()

  const [email, setEmail] = useState(DEFAULT_EMAIL)
  const [password, setPassword] = useState(DEFAULT_PASSWORD)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      await signIn({
        email: email.trim().toLowerCase(),
        password,
      })

      navigate(location.state?.from?.pathname ?? '/', { replace: true })
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? error.message ?? 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="app-frame login-screen">
      <div className="login-cloud login-cloud-one" />
      <div className="login-cloud login-cloud-two" />
      <div className="login-cloud login-cloud-three" />
      <div className="login-cloud login-cloud-four" />

      <section className="login-card fade-up">
        <div className="login-card-icon" aria-hidden="true">
          <span className="login-card-icon-head" />
          <span className="login-card-icon-body" />
        </div>

        <div className="login-card-copy">
          <h1>SIP_TRACKER</h1>
          <p>Use the admin credentials to enter the SIP dashboard.</p>
        </div>

        <form className="login-card-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="email">
            Username
          </label>
          <input
            id="email"
            className="login-card-input"
            type="email"
            autoComplete="username"
            placeholder="Username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label className="sr-only" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="login-card-input"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {errorMessage ? <p className="form-message error login-card-message">{errorMessage}</p> : null}

          <button type="submit" className="login-card-button" disabled={isSubmitting}>
            {isSubmitting ? 'Opening...' : 'Login'}
          </button>
        </form>

        
      </section>
    </main>
  )
}
