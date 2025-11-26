import { useState, useEffect } from 'react';
import { Shop } from '@/types';

interface BulkEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    shops: Shop[];
    onSave: (shops: Shop[]) => void;
}

export default function BulkEditModal({ isOpen, onClose, shops, onSave }: BulkEditModalProps) {
    const [jsonContent, setJsonContent] = useState('');

    useEffect(() => {
        if (isOpen) {
            setJsonContent(JSON.stringify(shops, null, 2));
        }
    }, [isOpen, shops]);

    if (!isOpen) return null;

    const handleSave = () => {
        try {
            const parsed = JSON.parse(jsonContent);
            if (Array.isArray(parsed)) {
                onSave(parsed);
                onClose();
            } else {
                alert("Format harus berupa Array JSON.");
            }
        } catch (e: any) {
            alert("JSON Error: " + e.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">Bulk Data Editor</h3>
                        <p className="text-xs text-gray-500">Edit raw JSON data untuk mass update</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">&times;</button>
                </div>

                <div className="flex-1 p-0 relative">
                    <textarea
                        className="w-full h-full p-4 font-mono text-xs bg-gray-900 text-green-400 focus:outline-none resize-none"
                        value={jsonContent}
                        onChange={(e) => setJsonContent(e.target.value)}
                        spellCheck={false}
                    ></textarea>
                </div>

                <div className="p-4 border-t flex justify-end gap-2 bg-gray-50">
                    <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded">
                        Batal
                    </button>
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                        Simpan JSON
                    </button>
                </div>
            </div>
        </div>
    );
}
