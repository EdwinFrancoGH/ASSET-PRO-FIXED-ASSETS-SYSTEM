"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

// Si la carga pasa de unos segundos casi siempre es el servidor de Render
// despertando (plan gratuito): se avisa para que el usuario no piense que
// la app se trabó.
function PantallaCarga() {
    const [lento, setLento] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setLento(true), 5000);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-stone-900 p-6">
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-white text-sm">{lento ? "Despertando el servidor..." : "Cargando..."}</p>
                {lento && (
                    <p className="max-w-xs text-xs text-stone-400">
                        Después de un rato sin uso, el servidor tarda hasta un minuto en iniciar. Ya casi está.
                    </p>
                )}
            </div>
        </div>
    );
}

// Protege las rutas privadas: sin sesión → /login. Con sesión, espera a
// que el backend devuelva el perfil (rol) antes de mostrar la app.
export default function ProtectedRoute({ children }) {
    const { user, loading, perfilListo, userData, errorPerfil, logout, reintentarPerfil } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (loading || user) return;
        // Etiquetas QR impresas antes apuntaban a /activos/:id. Sin sesión,
        // se envían a la ficha pública en lugar del login.
        const m = pathname?.match(/^\/activos\/([A-Za-z0-9_-]+)\/?$/);
        if (m && m[1] !== "nuevo") router.replace(`/ficha/${m[1]}`);
        else router.replace("/login");
    }, [user, loading, router, pathname]);

    if (loading || !user || !perfilListo) return <PantallaCarga />;

    if (!userData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-stone-900 p-6">
                <div className="max-w-md rounded-2xl bg-stone-800/35 backdrop-blur-xl ring-1 ring-white/15 p-8 text-center shadow-xl">
                    <h2 className="text-xl font-bold text-stone-100">No pudimos abrir tu cuenta</h2>
                    <p className="mt-3 text-stone-300">{errorPerfil}</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button
                            onClick={reintentarPerfil}
                            className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
                        >
                            Reintentar
                        </button>
                        <button
                            onClick={logout}
                            className="rounded-xl bg-white/10 px-6 py-3 font-semibold text-stone-200 ring-1 ring-white/15 hover:bg-white/15"
                        >
                            Cerrar sesión
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
