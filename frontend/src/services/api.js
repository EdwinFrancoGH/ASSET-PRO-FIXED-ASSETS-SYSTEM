import axios from "axios";
import { auth } from "../lib/firebase";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
    baseURL: BASE_URL
});

// Adjunta el token de Firebase del usuario en cada petición (igual que VetCare).
api.interceptors.request.use(async (config) => {
    const currentUser = auth.currentUser;

    if (currentUser) {
        const idToken = await currentUser.getIdToken();
        config.headers.Authorization = `Bearer ${idToken}`;
    }

    return config;
});

// El backend vive en el plan gratuito de Render: se duerme tras ~15 min sin
// uso y tarda 30-60 s en despertar. Esta llamada a /health (sin sesión) lo
// despierta lo antes posible, por ejemplo mientras el usuario escribe su
// contraseña en el login. Se lanza una sola vez por carga de página y nunca
// lanza errores.
let despertando = null;
export const despertarServidor = () => {
    if (typeof window === "undefined") return Promise.resolve();
    if (!despertando) {
        const urlHealth = BASE_URL.replace(/\/api\/?$/, "") + "/health";
        despertando = fetch(urlHealth, { cache: "no-store" }).catch(() => {});
    }
    return despertando;
};

export default api;
