import { io } from "socket.io-client";

// --- CONFIGURAÇÕES LOCAIS ---
const SERVER_URL = 'https://wha.bukingmaster.com/geo';
//const NAMESPACE = '/geo'; 
const SOCKET_PATH = '/socket-driver/socket.io';

class GeoService {
    constructor() {
        this.socket = null;
        this.watchId = null;
        this.wakeLock = null;
        this.isTracking = false;
        this.onStatusChange = null;
    }

    // --- NOVO MÉTODO PARA O HOOK LER O ESTADO IMEDIATO ---
    getCurrentState() {
        return {
            isConnected: this.socket?.connected || false,
            isTracking: this.isTracking
        };
    }

    // --- 1. CONEXÃO SOCKET ---
    connect(driverUser) {
        // Se já existe socket...
        if (this.socket) {
            // ...e já está conectado, não faz nada.
            if (this.socket.connected) {
                console.log("⚠️ [Geo] Já conectado. Mantendo conexão existente.");
                // Força uma notificação para atualizar a UI caso ela tenha acabado de carregar
                this._notifyHook(true);
                return;
            }
            // ...mas está desconectado, tenta reconectar.
            console.log("🔄 [Geo] Socket existe mas estava offline. Reconectando...");
            this.socket.connect();
            return;
        }

        console.log(`📡 [Geo] Criando nova conexão...`);

        this.socket = io(SERVER_URL, {
            path: SOCKET_PATH,
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 2000,
            forceNew: true
        });

        // --- LISTENERS ---
        this.socket.on('connect', () => {
            console.log("✅ [Geo] SUCESSO! Conectado ID:", this.socket.id);

            this.socket.emit('joinDriver', {
                id: driverUser.id,
                nome: driverUser.nome || driverUser.name
            });

            this._notifyHook(true);
        });

        this.socket.on('disconnect', (reason) => {
            console.warn("❌ [Geo] Desconectado:", reason);
            this._notifyHook(false);
        });

        this.socket.on('connect_error', (err) => {
            console.error("🔥 [Geo] ERRO CONEXÃO:", err.message);
        });
    }

    // --- 2. RASTREAMENTO INTELIGENTE (GPS) ---
    async startTracking(useHighAccuracy = true) {
        if (!this.socket || !this.socket.connected) {
            console.error("⚠️ Socket Offline. Tentando reconectar...");
            if (this.socket) this.socket.connect();
            return;
        }

        try {
            if ('wakeLock' in navigator) {
                this.wakeLock = await navigator.wakeLock.request('screen');
            }
        } catch (err) { console.warn("WakeLock error:", err.message); }

        if ('geolocation' in navigator) {
            console.log(`📍 GPS Iniciado (HighAccuracy: ${useHighAccuracy})`);

            if (this.watchId) navigator.geolocation.clearWatch(this.watchId);

            this.watchId = navigator.geolocation.watchPosition(
                (pos) => this.handlePosition(pos),
                (err) => this.handleError(err),
                {
                    enableHighAccuracy: useHighAccuracy,
                    timeout: useHighAccuracy ? 15000 : 30000,
                    maximumAge: 0
                }
            );
            this.isTracking = true;
            this._notifyHook(true);
        } else {
            alert("Dispositivo sem GPS.");
        }
    }

    // --- 3. TRATAMENTO DE ERRO (TIMEOUT) ---
    handleError(error) {
        console.warn(`⚠️ GPS Warning (${error.code}): ${error.message}`);
        // Code 3 = Timeout -> Passa para modo Rede/Wifi
        if (error.code === 3) {
            console.log("🔄 Timeout GPS. Mudando para modo híbrido...");
            this.startTracking(false);
        }
    }

    stopTracking() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
        if (this.wakeLock !== null) {
            this.wakeLock.release();
            this.wakeLock = null;
        }
        this.isTracking = false;
        this._notifyHook(this.socket?.connected || false);
        console.log("🛑 GPS Parado.");
    }

    // --- 4. ENVIO DE DADOS ---
    handlePosition(position) {
        const { latitude, longitude, speed, heading } = position.coords;

        const payload = {
            lat: latitude,
            lng: longitude,
            speed: speed ? (speed * 3.6).toFixed(0) : 0,
            heading: heading || 0
        };

        this.socket.emit('updateLocation', payload);
    }

    disconnect() {
        this.stopTracking();
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    _notifyHook(isConnected) {
        if (this.onStatusChange) {
            this.onStatusChange({
                isConnected: isConnected,
                isTracking: this.isTracking
            });
        }
    }
}

export default new GeoService();