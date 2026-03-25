import { useState, useEffect } from 'react';

export const useKeystrokeMonitor = (inputRef) => {
    const [keystrokeData, setKeystrokeData] = useState([]);
    
    useEffect(() => {
        const inputElement = inputRef.current;
        if (!inputElement) return;

        const handleKeyDown = (e) => {
            const type = e.key.length === 1 ? 'char' : 'modifier';
            setKeystrokeData(prev => [...prev, { event: 'down', timestamp: Date.now(), type }]);
        };

        const handleKeyUp = (e) => {
            const type = e.key.length === 1 ? 'char' : 'modifier';
            setKeystrokeData(prev => [...prev, { event: 'up', timestamp: Date.now(), type }]);
        };

        inputElement.addEventListener('keydown', handleKeyDown);
        inputElement.addEventListener('keyup', handleKeyUp);

        return () => {
            inputElement.removeEventListener('keydown', handleKeyDown);
            inputElement.removeEventListener('keyup', handleKeyUp);
        };
    }, [inputRef]);

    return keystrokeData;
};
