import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import './App.css';

function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [usuario, setUsuario] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegister, setIsRegister] = useState(false);
    const [apiUrl, setApiUrl] = useState('http://localhost:3001');

    // Clave secreta para cifrado (en producción debería estar en variables de entorno)
    const SHARED_SECRET_KEY = 'mi-clave-super-secreta-para-cifrado-aes-256'; // Debe coincidir con server.js

    // Detectar IP local para conectarse al servidor
    useEffect(() => {
        // Intentar obtener la IP del servidor desde la URL actual
        const currentHost = window.location.hostname;
        if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
            setApiUrl(`http://${currentHost}:3001`);
        }
    }, []);

    const encryptPayload = (data) => {
        return CryptoJS.AES.encrypt(
            JSON.stringify({
                ...data,
                timestamp: new Date().toISOString() // Añadir timestamp para prevenir ataques de replay
            }),
            SHARED_SECRET_KEY
        ).toString();
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const payload = { usuario, contrasena };
            const encryptedData = encryptPayload(payload);

            const response = await axios.post(`${apiUrl}/login`, { encryptedData });

            if (response.data.token) {
                // Almacenar token en localStorage (podría ser más seguro usar HttpOnly cookies)
                localStorage.setItem('token', response.data.token);
                setToken(response.data.token);
                setUsuario('');
                setContrasena('');
            }
        } catch (err) {
            console.error('Error de login:', err);
            setError(err.response?.data?.message || 'Error: Credenciales inválidas o conexión rechazada');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        // Validar contraseñas
        if (contrasena !== confirmarContrasena) {
            setError('Las contraseñas no coinciden');
            setLoading(false);
            return;
        }

        try {
            const payload = { usuario, contrasena };
            const encryptedData = encryptPayload(payload);

            const response = await axios.post(`${apiUrl}/register`, { encryptedData });

            if (response.status === 201) {
                setSuccess('Usuario registrado exitosamente. Ahora puedes iniciar sesión.');
                setIsRegister(false);
                setUsuario('');
                setContrasena('');
                setConfirmarContrasena('');
            }
        } catch (err) {
            console.error('Error de registro:', err);
            setError(err.response?.data?.message || 'Error al registrar usuario');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setToken(null);
    };

    const toggleForm = () => {
        setIsRegister(!isRegister);
        setError('');
        setSuccess('');
        setUsuario('');
        setContrasena('');
        setConfirmarContrasena('');
    };

    if (!token) {
        return (
            <div className="cyberpunk-container">
                <div className="login-box">
                    <div className="login-header">
                        <div className="security-icon"></div>
                        <h2>{isRegister ? 'Registro Seguro' : 'Login Seguro'}</h2>
                        <div className="glitch-effect"></div>
                    </div>
                    
                    {isRegister ? (
                        <form onSubmit={handleRegister}>
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Usuario"
                                    value={usuario}
                                    onChange={(e) => setUsuario(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <input
                                    type="password"
                                    placeholder="Contraseña"
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <input
                                    type="password"
                                    placeholder="Confirmar Contraseña"
                                    value={confirmarContrasena}
                                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="cyber-button" disabled={loading}>
                                {loading ? 'Procesando...' : 'Registrarse'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleLogin}>
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Usuario"
                                    value={usuario}
                                    onChange={(e) => setUsuario(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <input
                                    type="password"
                                    placeholder="Contraseña"
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="cyber-button" disabled={loading}>
                                {loading ? 'Verificando...' : 'Iniciar Sesión'}
                            </button>
                        </form>
                    )}
                    
                    {error && <p className="error-message">{error}</p>}
                    {success && <p className="success-message">{success}</p>}
                    
                    <div className="form-switch">
                        <button onClick={toggleForm} className="switch-button">
                            {isRegister ? 'Ya tengo cuenta' : 'Crear cuenta'}
                        </button>
                    </div>
                    
                    <div className="connection-info">
                        
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cyberpunk-container">
            <div className="dashboard-box">
                <h1>ACCESO AUTORIZADO</h1>
                <p>Sesión iniciada de forma segura.</p>
                <div className="security-status">
                    <p>Estado: <span className="secure">Conexión cifrada</span></p>
                </div>
                <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
            </div>
        </div>
    );
}

export default App;
