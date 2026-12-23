import './App.scss'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './components/Login.tsx'
import Recovery from './components/RecoveryPassword.tsx'
import Main from './components/MainPage.tsx'
import logo from './assets/logo Clinica DM.png'
import FormDados from './components/FormDados.tsx'
import FormPagamento from './components/FormPagamento.tsx'
import NewPassword from './components/NewPassword.tsx'
import MensagemPendente from './components/subcomponents/MensagemPendente.tsx'
import MensagemSucesso from './components/subcomponents/MensagemSucesso.tsx'
import MensagemFalha from './components/subcomponents/MensagemFalha.tsx'
import FormRenovacaoSessoes from './components/FormRenovacaoSessoes.tsx'

function App() {  

  return (
    <>
    <div className='divlogo'>
       <img src={logo} className='logo' alt='logo'/>
    </div> 
    <Router>
     <Routes>
       <Route path='/' element={<FormDados/>}/>
       <Route path='/formpayment' element={<FormPagamento/>}/>
       <Route path='/login' element={<Login/>}/>
       <Route path='/recoverypassword' element={<Recovery/>}/>
       <Route path='/newpassword' element={<NewPassword/>}/>
       <Route path='/renew-confirmation' element={<FormRenovacaoSessoes/>}/>
       <Route path='/painel' element={<Main/>} />
       <Route path='/pagamento/erro' element={<MensagemFalha/>}/>
       <Route path='/pagamento/pendente' element={<MensagemPendente/>}/>
       <Route path='/pagamento/sucesso' element={<MensagemSucesso/>}/>
     </Routes>
    </Router>  
   
    </>
  )
}

export default App
