import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, User, LogIn, KeyRound, ShieldCheck } from 'lucide-react';
import './LoginPage.css';
// Efeito vidro — remova esta linha para voltar ao original.
import '../styles/glass.css';
import LoginSkeleton from './LoginSkeleton';
import { useNoIndex } from '../hooks/useNoIndex';
import { exigeTrocaDeSenha } from '../utils/passwordGate';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // States for Temporary Password Flow
  const [isResetting, setIsResetting] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();
  const { login, updatePassword, isAuthenticated, isLoading, currentUser } = useAuth();
  useNoIndex(); // tela de login fora dos buscadores

  // A troca obrigatória vem do perfil salvo, não só do estado local: depois de um
  // reload (ou entrando direto em /admin) o formulário volta enquanto
  // must_change_password continuar true no banco.
  const mustChange = exigeTrocaDeSenha(isAuthenticated, currentUser);
  const resetting = isResetting || mustChange;
  const resetUser = tempUser ?? (mustChange ? currentUser : null);

  // AuthProvider só existe neste subtree de rotas (login/admin) — toda vez
  // que se entra vindo de uma página pública ele remonta e reconfirma a
  // sessão via rede. Sem esse guard, quem já está logado via aqui um flash
  // do formulário de login antes do redirect pro dashboard.
  if (isLoading) {
    return (
      <LoginSkeleton label="Carregando sessão" />
    );
  }

  if (isAuthenticated && !resetting) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(username, password);
    
    if (result && result.success) {
      if (result.mustChangePassword) {
        setTempUser(result.tempUser);
        setIsResetting(true);
      } else {
        navigate('/admin/dashboard');
      }
    } else {
      // Compatibility fallback or strictly error if updated user logic fully matches
      if (!result) {
         setError('Acesso negado.');
      } else {
         setError(result.error || 'Credenciais inválidas.');
      }
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword.length < 8) {
      setError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas digitadas não batem. Repita exatamente igual.');
      return;
    }

    const updated = await updatePassword(resetUser.id, newPassword);
    if (updated) {
      setSuccessMsg('Senha alterada com sucesso! Redirecionando...');
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 1500);
    } else {
      setError('Erro interno ao atualizar usuário.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-bg-image"></div>

      <div className={`login-card glass ${resetting ? 'reset-mode' : ''} animate-fade-in`}>
        
        {!resetting ? (
          <>
            <div className="login-header">
              <div className="login-logo">
                <img src="/home/logo-contraste.png" alt="Projeto Sentinela" className="login-logo-img login-logo-contraste" />
              </div>
              <h2>Acesso Restrito</h2>
              <p>Painel de Controle</p>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleLogin} className="login-form">
              <div className="input-group">
                <div className="input-icon">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  id="username"
                  name="username"
                  autoComplete="username"
                  placeholder="Usuário"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <div className="input-icon">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary login-btn">
                <LogIn size={18} />
                <span>Acessar Painel Admin</span>
              </button>
            </form>
            
            <div className="login-footer">
              <a href="/">← Voltar para a página inicial</a>
            </div>
          </>
        ) : (
          /* TEMPORARY PASSWORD RENEWAL UI */
          <div className="reset-container animate-fade-in">
            <div className="login-header">
              <div className="login-logo warning">
                <KeyRound size={32} color="var(--warning)" />
              </div>
              <h2>Senha Temporária</h2>
              <p>Olá, {resetUser?.name}. Para sua segurança, defina uma senha definitiva antes de entrar no painel.</p>
            </div>

            {error && <div className="login-error">{error}</div>}
            {successMsg && <div className="login-success"><ShieldCheck size={18}/> {successMsg}</div>}

            <form onSubmit={handlePasswordReset} className="login-form mt-4">
              <div className="input-group">
                <div className="input-icon">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  placeholder="Nova Senha" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <div className="input-icon">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  placeholder="Repita a Nova Senha" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-warning login-btn">
                <span>Salvar e Acessar</span>
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default LoginPage;
