import api from "./api";

// 90 s de margen: alcanza para que Render despierte el servidor. Si se pasa,
// la pantalla de carga ofrece "Reintentar" en lugar de girar para siempre.
export const obtenerMiUsuario = () => api.get("/auth/me", { timeout: 90000 });
