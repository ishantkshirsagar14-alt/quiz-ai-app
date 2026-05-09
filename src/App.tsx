import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
// @ts-ignore
import { QuizProvider } from './context/QuizContext';
// @ts-ignore
import Home from './pages/Home';
// @ts-ignore
import Processing from './pages/Processing';
// @ts-ignore
import Quiz from './pages/Quiz';
// @ts-ignore
import Result from './pages/Result';
// @ts-ignore
import Flashcards from './pages/Flashcards';
// @ts-ignore
import Footer from './components/ui/Footer';
// @ts-ignore
import Header from './components/ui/Header';

function App() {
  return (
    <QuizProvider>
      <Router>
        <div className="min-h-screen bg-gray-900 flex flex-col">
          <Header />
          <main className="flex-1 pt-16">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/processing" element={<Processing />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/result" element={<Result />} />
              <Route path="/flashcards" element={<Flashcards />} />
            </Routes>
          </main>
          <Footer />
          
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'rgba(30, 30, 40, 0.95)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                backdropFilter: 'blur(10px)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </QuizProvider>
  );
}

export default App;
