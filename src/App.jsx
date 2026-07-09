import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Homepage from './Components/Homepage'
import Header from './Components/Header'
import Election from './Components/CreateElection'
import Footer from './Components/Footer'
import JoinElection from './Components/JoinElection'
import Login from './Components/Login'
import Signup from './Components/Signup'
import AdminElectionList from './Components/AdminElectionList'
import ElectionDashboard from './Components/ElectionDashboard'
import ElectionResults from './Components/ElectionResults'
import RequireAuth from './Components/RequireAuth'
import VoterBallot from './Components/VoterBallot'

function App() {
  return (
    <div>
      <Header />
      <Routes>
        <Route path='/' element={<Homepage />} />
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<Signup />} />
        <Route path='/election' element={
          <RequireAuth>
            <Election />
          </RequireAuth>
        } />
        <Route path='/admin' element={
          <RequireAuth>
            <AdminElectionList />
          </RequireAuth>
        } />
        <Route path='/admin/elections/:id/dashboard' element={
          <RequireAuth>
            <ElectionDashboard />
          </RequireAuth>
        } />
        <Route path='/admin/elections/:id/results' element={
          <RequireAuth>
            <ElectionResults />
          </RequireAuth>
        } />
        <Route path='/join-election' element={<JoinElection />} />
        <Route path='/elections/:code' element={<VoterBallot />} />
        <Route path='/vote/:code' element={<VoterBallot />} />
      </Routes>
      <Footer/ >
    </div>
  )
}

export default App
