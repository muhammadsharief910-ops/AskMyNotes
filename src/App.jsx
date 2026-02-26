import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { FileProvider } from './utils/FileContext.jsx'
import { AuthProvider } from './utils/AuthContext.jsx'
import LandingPage from './pages/LandingPage.jsx'
import AskMePage from './pages/AskMePage.jsx'
import AnswerMePage from './pages/AnswerMePage.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'

function App() {
    return (
        <AuthProvider>
            <FileProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/askme" element={<AskMePage />} />
                        <Route path="/answerme" element={<AnswerMePage />} />
                        <Route path="/signin" element={<SignIn />} />
                        <Route path="/signup" element={<SignUp />} />
                    </Routes>
                </BrowserRouter>
            </FileProvider>
        </AuthProvider>
    )
}

export default App

