import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import Home from './pages/Home'
import Counter from './pages/Counter'
import TeamDashboard from './pages/TeamDashboard'
import Header from './components/Header'
import Footer from './components/Footer'
import ToastContainer from './components/ToastContainer'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-base-200">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/counter" element={<Counter />} />
              <Route path="/teams" element={<TeamDashboard />} />
            </Routes>
            <ToastContainer />
          </div>
        </Router>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
