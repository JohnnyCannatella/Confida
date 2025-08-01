import React, { useState, useEffect } from "react";
import { getTemplates, sendMessage } from "../services/api";
import { EyeIcon, SearchIcon, DocumentTextIcon } from "@heroicons/react/solid"; // Icone
import Toast from "./Toast";

const TemplateSelector = ({ onSelectTemplate, phoneNumber, onBack }) => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchOpen, setSearchOpen] = useState(false); // Stato che gestisce la visibilità della ricerca
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [toasts, setToasts] = useState([]);

    const showToast = (type, message) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 1000);
    };

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const socialProfileId = "2";
                const data = await getTemplates(socialProfileId);
                setTemplates(data);
                setLoading(false);
            } catch (err) {
                showToast("error", "Errore nel caricamento dei template");
                setError("Errore nel caricamento dei template");
                setLoading(false);
            }
        };

        fetchTemplates();
    }, []);

    const filteredTemplates = templates.filter((template) =>
        template.elementName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleTemplateSelect = async (template) => {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const name = urlParams.get("name");
            const surname = urlParams.get("surname");

            const customer = {
                firstName: name || "",
                lastName: surname || "",
            };
            const templateParams = [customer.firstName, customer.lastName];

            await sendMessage({
                destination: phoneNumber,
                accountNumber: "2",
                template: template.id,
                templateParams: templateParams,
                content: template.elementName,
            });

            onSelectTemplate(template);
            showToast("success", "Template inviato con successo!");
        } catch (error) {
            console.error("Errore nell'invio del messaggio template:", error);
            showToast("error", "Errore durante l'invio. Riprova.");
        }
    };

    const handlePreview = (template) => {
        const metadata = JSON.parse(template.containerMeta);
        setSelectedTemplate({ name: template.elementName, preview: metadata.data });
    };

    const closePreview = () => setSelectedTemplate(null);

    if (loading)
        return (
            <div className="flex justify-center items-center h-full bg-[#f0f2f5]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#25d366]"></div>
            </div>
        );

    if (error)
        return (
            <div className="text-red-500 text-center py-4 bg-[#f0f2f5]">
                <p>{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-2 bg-[#25d366] hover:bg-[#128c7e] text-white font-bold py-2 px-4 rounded"
                >
                    Riprova
                </button>
            </div>
        );

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <div className="flex items-center justify-between bg-green-500 p-1">
                <p className="text-white text-lg font-bold">Seleziona template</p>
                {/* Icona di ricerca */}
                <div className="relative">
                    <button
                        onClick={() => setSearchOpen((prev) => !prev)}
                        className="p-1 rounded-full bg-white shadow hover:bg-gray-100 focus:outline-none active:scale-95 transition"
                        aria-label="Cerca"
                    >
                        <SearchIcon className="h-6 w-6 text-green-500" />
                    </button>

                    {/* Casella di testo per la ricerca */}
                    {searchOpen && (
                        <div className="absolute right-0 top-[3.5rem] bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Cerca template..."
                                className="px-4 py-2 w-64 border rounded focus:ring-2 focus:ring-green-500 focus:outline-none"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="mt-2 text-red-600 text-sm"
                                >
                                    Cancella ricerca
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {filteredTemplates.map((template) => (
                    <div
                        key={template.id}
                        className="flex items-center justify-between px-4 py-3 border-b border-gray-200 hover:bg-gray-100 transition duration-150 ease-in-out"
                    >
                        <div className="flex items-center">
                            <div className="bg-[#25d366] rounded-full p-2 mr-3">
                                <DocumentTextIcon className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    {template.elementName}
                                </h3>
                                <p className="text-sm text-gray-600 truncate">
                                    Clicca su invia per inviare il template
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => handlePreview(template)}
                                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full"
                                title="Anteprima Template"
                            >
                                <EyeIcon className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => handleTemplateSelect(template)}
                                className="bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded"
                            >
                                Invia
                            </button>
                        </div>
                    </div>
                ))}
                {filteredTemplates.length === 0 && (
                    <div className="text-center text-gray-500 mt-4 p-4">
                        Nessun template trovato
                    </div>
                )}
            </div>
            {selectedTemplate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white rounded-lg overflow-hidden shadow-lg max-w-lg w-full">
                        <div className="p-4">
                            <h3 className="font-bold text-lg">{selectedTemplate.name}</h3>
                            <p className="mt-2 text-gray-700">{selectedTemplate.preview}</p>
                        </div>
                        <div className="flex justify-end p-2">
                            <button
                                onClick={closePreview}
                                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
                            >
                                Chiudi
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <Toast toasts={toasts} />
        </div>
    );
};

export default TemplateSelector;
