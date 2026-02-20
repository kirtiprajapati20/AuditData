import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import CheckCircleIcon from '@mui/icons-material/CheckCircle'; // Ícone para sucesso

// URL Base que definimos
const API_BASE = 'https://wha.bukingmaster.com/kan/pickupLocation/confirm';

const QRScannerPage = () => {
    const navigate = useNavigate();
    const [scannedResult, setScannedResult] = useState(null);
    const [error, setError] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    // --- NOVA FUNÇÃO PARA DISPARAR O PATCH NO BACKEND ---
    const confirmPickupOnBackend = async (bookingId) => {
        setIsProcessing(true);
        try {
            const response = await fetch(`${API_BASE}/${bookingId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            const result = await response.json();

            if (result.success) {
                setSuccess(true);
                if (navigator.vibrate) navigator.vibrate([100, 50, 100]); // Vibração de sucesso

                // Aguarda 2 segundos para mostrar o sucesso e volta ou limpa
                setTimeout(() => {
                    setSuccess(false);
                    setScannedResult(null);
                    // Opcional: navigate(-1); // Se quiseres voltar auto após sucesso
                }, 2500);
            } else {
                throw new Error(result.message || "Erro ao confirmar pickup");
            }
        } catch (err) {
            console.error("Erro na API:", err);
            alert(`Erro: ${err.message}`);
            setScannedResult(null); // Permite tentar ler novamente
        } finally {
            setIsProcessing(false);
        }
    };

    const handleScan = (result) => {
        // Se já estivermos a processar um ou se já deu sucesso, ignoramos novos scans
        if (isProcessing || success) return;

        if (result) {
            const rawValue = result[0]?.rawValue;

            if (rawValue && rawValue !== scannedResult) {
                setScannedResult(rawValue);

                if (navigator.vibrate) navigator.vibrate(200);

                console.log("QR Code Lido, enviando ID:", rawValue);

                // DISPARA A CONFIRMAÇÃO
                confirmPickupOnBackend(rawValue);
            }
        }
    };

    const handleError = (error) => {
        console.error(error);
        if (error?.message?.includes('Permission denied')) {
            setError("Permissão de câmara negada.");
        } else {
            setError("Erro ao aceder à câmara.");
        }
    };

    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center relative">

            {/* Header */}
            <div className="absolute top-0 left-0 w-full p-4 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white"
                >
                    <ArrowBackIcon />
                </button>
                <div className="w-10"></div>
            </div>

            {/* Área do Scanner */}
            <div className="w-full max-w-md aspect-square relative overflow-hidden rounded-3xl shadow-2xl border-2 border-white/10 mx-4">

                {/* ESTADO DE SUCESSO SOBREPOSTO */}
                {success && (
                    <div className="absolute inset-0 z-30 bg-green-500 flex flex-col items-center justify-center text-white animate-in fade-in duration-300">
                        <CheckCircleIcon style={{ fontSize: 100 }} />
                        <h2 className="text-2xl font-bold mt-4">Pickup Confirmado!</h2>
                    </div>
                )}

                {/* ESTADO DE PROCESSAMENTO (LOADING) */}
                {isProcessing && (
                    <div className="absolute inset-0 z-30 bg-black/60 flex flex-col items-center justify-center text-white">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mb-4"></div>
                        <p>A processar...</p>
                    </div>
                )}

                {!error ? (
                    <Scanner
                        onScan={handleScan}
                        onError={handleError}
                        styles={{
                            container: { width: '100%', height: '100%' },
                            video: { width: '100%', height: '100%', objectFit: 'cover' }
                        }}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full bg-gray-900 text-white p-6 text-center">
                        <QrCodeScannerIcon style={{ fontSize: 60, color: '#ef4444' }} className="mb-4" />
                        <p className="text-red-400 font-medium">{error}</p>
                    </div>
                )}

                {/* Overlay Visual (Mira) */}
                {!error && !success && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-64 h-64 border-2 border-green-400/50 rounded-2xl relative">
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-500 -mt-1 -ml-1 rounded-tl-lg"></div>
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-500 -mt-1 -mr-1 rounded-tr-lg"></div>
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-500 -mb-1 -ml-1 rounded-bl-lg"></div>
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-500 -mb-1 -mr-1 rounded-br-lg"></div>
                            <div className="absolute top-0 left-0 w-full h-1 bg-green-500/80 animate-scan"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 text-center px-6 z-10">
                <p className="text-gray-400 text-sm">
                    {isProcessing ? "A validar código..." : "Aponte para o código QR do passageiro."}
                </p>
            </div>

            <style>{`
                @keyframes scan {
                    0% { top: 0%; opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { top: 100%; opacity: 0; }
                }
                .animate-scan {
                    animation: scan 2.5s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default QRScannerPage;