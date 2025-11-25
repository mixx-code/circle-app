import { BrowserRouter, Route, Routes } from 'react-router-dom'
// import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import PrivateRoute from './lib/PrivateRoute'
import Home from './pages/Home'
import './App.css'
import Search from './pages/Search'
import Threads from './pages/Threads'
import DetailThread from './pages/DetailThread'

import { AllProvider } from './AllProvider'
import Profile from './pages/Profile'
import Follows from './pages/Follows'

function App() {

  return (
    <div className="flex justify-center items-center h-screen">
      <AllProvider>
        <BrowserRouter>
          <Routes>
            <Route path='/' element={<Login />} />
            <Route path='/register' element={<Register />} />
            <Route path='/home' element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }>
              <Route path='/home' element={<Threads />} />
              <Route path='/home/search' element={<Search />} />
              <Route path='/home/thread/:idThread' element={<DetailThread />} />
              <Route path='/home/profile' element={<Profile />} />
              <Route path='/home/follows' element={<Follows />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AllProvider>
    </div>
  )
}

export default App
