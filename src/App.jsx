import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { FileProvider } from './utils/FileContext.jsx'
import { AuthProvider } from './utils/AuthContext.jsx'
import { NotebookProvider } from './utils/NotebookContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LandingPage from './pages/LandingPage.jsx'
import AskMePage from './pages/AskMePage.jsx'
import AnswerMePage from './pages/AnswerMePage.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'

function App() {
    return (
        <AuthProvider>
            <NotebookProvider>
                <FileProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/askme" element={
                                <ProtectedRoute>
                                    <AskMePage />
                                </ProtectedRoute>
                            } />
                            <Route path="/answerme" element={
                                <ProtectedRoute>
                                    <AnswerMePage />
                                </ProtectedRoute>
                            } />
                            <Route path="/signin" element={<SignIn />} />
                            <Route path="/signup" element={<SignUp />} />
                        </Routes>
                    </BrowserRouter>
                </FileProvider>
            </NotebookProvider>
        </AuthProvider>
    )
}

export default App
