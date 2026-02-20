import { useState, useEffect, useRef } from 'react';
import geoService from '../services/geoService';

export function useGeoLocation(user) {
    // 1. Estado inicial
    const [status, setStatus] = useState(geoService.getCurrentState());

    // Ref para evitar vazamento de memória
    const mounted = useRef(true);

    // --- EFEITO 1: GERIR CONEXÃO E LISTENER ---
    useEffect(() => {
        mounted.current = true;

        const handleStatusChange = (newStatus) => {
            if (mounted.current) {
                setStatus(prev => {
                    // Evita re-renders desnecessários se nada mudou
                    if (prev.isConnected === newStatus.isConnected &&
                        prev.isTracking === newStatus.isTracking) {
                        return prev;
                    }
                    return newStatus;
                });
            }
        };

        geoService.onStatusChange = handleStatusChange;

        // Conecta ao socket se tiver user
        if (user && user.id) {
            geoService.connect(user);
        }

        // Lê estado inicial
        handleStatusChange(geoService.getCurrentState());

        return () => {
            mounted.current = false;
        };
    }, [user?.id]); // Só recria se o ID do user mudar

    // --- EFEITO 2: AUTO-START (A TUA SOLICITAÇÃO) ---
    useEffect(() => {
        // Se acabou de ficar ONLINE (conectado) e o GPS está PARADO...
        if (status.isConnected && !status.isTracking) {
            console.log("📡 Conectado! Iniciando GPS automaticamente...");

            // Tenta iniciar. Se tiver permissão, vai direto. Se não, pede.
            geoService.startTracking();
        }
    }, [status.isConnected]); // Dependência: só roda quando o status da conexão muda

    const start = () => geoService.startTracking();
    const stop = () => geoService.stopTracking();

    return {
        isConnected: status.isConnected,
        isTracking: status.isTracking,
        start,
        stop
    };
}