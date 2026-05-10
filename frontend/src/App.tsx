import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import QuestionList from './pages/QuestionList';
import QuestionDetail from './pages/QuestionDetail';
import AdminDashboard from './pages/AdminDashboard';
import QuestionForm from './pages/QuestionForm';

function App() {
  console.log('App rendering...');
  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/questions" element={<QuestionList />} />
            <Route path="/questions/:id" element={<QuestionDetail />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/questions/new" element={<QuestionForm />} />
            <Route path="/admin/questions/:id/edit" element={<QuestionForm />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
