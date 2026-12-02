"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../lib/firebase";
import { obtenerMiUsuario } from "../services/auth.service";
import { despertarServidor } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [errorPerfil, setErrorPerfil] = useState("");
    const [loading, setLoading] = useState(true);
    // true cuando ya se intentó cargar el perfil del usuario logueado
    const [perfilListo, setPerfilListo] = useState(false);

    // A diferencia de VetCare, el rol no se lee de Firestore desde el
    // navegador: se pide al backend (/api/auth/me). Así Firestore puede
    // tener reglas cerradas.
    const cargarPerfil = useCallback(async () => {
        try {
            const { data } = await obtenerMiUsuario();
            setUserData(data.data);
            setErrorPerfil("");
        } catch (error) {
            setUserData(null);
            const sinRespuesta = !error.response || error.code === "ECONNABORTED";
            setErrorPerfil(
                sinRespuesta
                    ? "El servidor está tardando en responder (puede estar despertando). Espera unos segundos y pulsa Reintentar."
                    : error.response.data?.message || "No se pudo cargar tu usuario."
            );
        }
    }, []);

    // Despierta el backend apenas abre la app (login o cualquier ruta), en
    // paralelo con Firebase, para acortar la espera del arranque en frío.
    useEffect(() => {
        despertarServidor();
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                setPerfilListo(false);
                await cargarPerfil();
                setPerfilListo(true);
            } else {
                setPerfilListo(true);
                setUserData(null);
                setErrorPerfil("");
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [cargarPerfil]);

    const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

    const logout = () => signOut(auth);

    const resetPassword = (email) => sendPasswordResetEmail(auth, email);

    // Vuelve a pedir el perfil mostrando la pantalla de carga.
    const reintentarPerfil = useCallback(async () => {
        setPerfilListo(false);
        await cargarPerfil();
        setPerfilListo(true);
    }, [cargarPerfil]);

    const value = {
        user,
        userData,
        userRole: userData?.role || null,
        errorPerfil,
        loading,
        perfilListo,
        login,
        logout,
        resetPassword,
        refreshUserData: cargarPerfil,
        reintentarPerfil
    };

    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth debe usarse dentro de un AuthProvider");
    return context;
}
