import React, { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';

import { 
    BrowserRouter, 
    NavLink, 
    Route, 
    Routes,
    useLocation,
    useNavigate
} from 'react-router-dom';
import { Login } from './login/login';
import { Character } from './character/character';
import { Menu } from './menu/menu';
import { Loading } from './loading/loading';
import { Story } from './story/story';
// import { Friends } from './friends/friends';
import { MultiplayerProvider, useMultiplayer } from './multiplayer/multiplayer';
import { Multiplayer } from './multiplayer/multiplayerPage';

export default function App() {
    return (
        <BrowserRouter>
            <div className="body">
                <MultiplayerProvider>
                    <SiteHeader />
                    <Routes>
                        <Route path='/' element={<Loading />} />
                        <Route path='/login' element={<Login />} />
                        <Route
                            path='/character'
                            element={
                                <ProtectedRoute>
                                    <Character />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path='/menu'
                            element={
                                <ProtectedRoute>
                                    <Menu />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path='/story'
                            element={
                                <ProtectedRoute>
                                    <Story />
                                </ProtectedRoute>
                            }
                        />
                        {/* <Route
                            path='/friends'
                            element={
                                <ProtectedRoute>
                                    <Friends />
                                </ProtectedRoute>
                            }
                        /> */}
                        <Route
                            path='/multiplayer'
                            element={
                                <ProtectedRoute>
                                    <Multiplayer />
                                </ProtectedRoute>
                            }
                        />                        
                        <Route path='*' element={<NotFound />} />
                    </Routes>

                    <footer className="menu-footer">
                        <span>Angela Edwards</span>
                        <a
                            href="https://github.com/angela-edwards/startup"
                            target="_blank"
                            rel="noreferrer"
                        >
                            GitHub
                        </a>
                    </footer>
                </MultiplayerProvider>
            </div>
        </BrowserRouter>
    );
}

// check whether the user is authenticated before showing a page
function ProtectedRoute({ children }) {
    const [authenticated, setAuthenticated] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function checkLogin() {
            try {
                const response = await fetch('/api/auth/me', {
                    credentials: 'include'
                });

                if (!cancelled) {
                    setAuthenticated(response.ok);
                }
            } catch (error) {
                console.error('Authentication check failed:', error);

                if (!cancelled) {
                    setAuthenticated(false);
                }
            }
        }

        checkLogin();

        return () => {
            cancelled = true;
        };
    }, []);

    if (authenticated === null) {
        return (
            <main className="loading-page">
                <div className="loading-content">
                    <h1>Divergent Threads</h1>
                    <p>Checking your account...</p>
                </div>
            </main>
        );
    }

    if (!authenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

// navigation and logout
function SiteHeader() {
    const navigate = useNavigate();
    const location = useLocation();

    const { disconnectSocket } = useMultiplayer();

    const [authenticated, setAuthenticated] = useState(false);
    const [logoutError, setLogoutError] = useState('');

    // check authentication whenever the page changes
    useEffect(() => {
        async function checkLogin() {
            try {
                const response = await fetch('/api/auth/me', {
                    credentials: 'include'
                });

                setAuthenticated(response.ok);
            } catch (error) {
                setAuthenticated(false);
            }
        }

        checkLogin();
    }, [location.pathname]);

    async function handleLogout() {
        setLogoutError('');

        try {
            const response = await fetch('/api/auth/logout', {
                method: 'DELETE',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            localStorage.removeItem('userName');
            localStorage.removeItem('account');
            localStorage.removeItem('character');

            disconnectSocket();

            setAuthenticated(false);
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
            setLogoutError('Unable to log out. Please try again.');
        }
    }

    return (
        <header className="site-header">
            <div className="site-title">
                <NavLink to="/">Divergent Threads</NavLink>
            </div>

            <nav className="site-nav">
                <NavLink to="/" end>home</NavLink>

                {!authenticated && (
                    <NavLink to="/login">login</NavLink>
                )}

                {authenticated && (
                    <>
                        <NavLink to="/menu">main menu</NavLink>
                        <button className="logout-button" onClick={handleLogout}>
                            logout
                        </button>
                    </>
                )}
            </nav>

            {logoutError && (
                <p role="alert">{logoutError}</p>
            )}
        </header>
    );
}

function NotFound() {
    return (
        <main className="container-fluid text-center">
            404: Return to sender. Address unknown.
        </main>
    );
}