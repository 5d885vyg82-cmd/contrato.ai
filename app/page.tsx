"use client";
import { useState } from "react";

type TipoContrato = "alquiler" | "trabajo" | "compraventa" | "servicios" | "prestamo" | "otro";

export default function Home() {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [texto, setTexto] = useState<string>("");
  const [tipo, setTipo] = useState<TipoContrato>("otro");
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [modo, setModo] = useState<"archivo" | "texto">("archivo");

  const handleArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setArchivo(file);
  };

  const analizar = async () => {
    if (modo === "archivo" && !archivo) return;
    if (modo === "texto" && !texto.trim()) return;

    setLoading(true);
    setError("");
    setResultado(null);

    try {
      const formData = new FormData();
      if (modo === "archivo" && archivo) {
        formData.append("archivo", archivo);
      } else {
        formData.append("texto", texto);
      }
      formData.append("tipo", tipo);

      const res = await fetch("/api/analizar", { method: "POST", body: formData });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResultado(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center py-12 px-4">

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-extrabold text-indigo-600 mb-2">📄 contrato.ai</h1>
        <p className="text-gray-500 text-lg">Sube tu contrato y te explicamos todo en lenguaje normal</p>
      </div>

      {/* Selector modo */}
      <div className="flex bg-white rounded-2xl shadow-sm p-1 mb-6 gap-1">
        <button onClick={() => setModo("archivo")} className={`px-6 py-2 rounded-xl font-semibold transition ${modo === "archivo" ? "bg-indigo-500 text-white shadow" : "text-gray-500 hover:text-indigo-600"}`}>
          📎 Subir archivo
        </button>
        <button onClick={() => setModo("texto")} className={`px-6 py-2 rounded-xl font-semibold transition ${modo === "texto" ? "bg-indigo-500 text-white shadow" : "text-gray-500 hover:text-indigo-600"}`}>
          ✏️ Pegar texto
        </button>
      </div>

      <div className="w-full max-w-2xl space-y-4">

        {/* Tipo de contrato */}
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <label className="block text-gray-600 font-semibold mb-3">📋 Tipo de contrato</label>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "alquiler", label: "🏠 Alquiler" },
              { value: "trabajo", label: "💼 Trabajo" },
              { value: "compraventa", label: "🛒 Compraventa" },
              { value: "servicios", label: "🔧 Servicios" },
              { value: "prestamo", label: "💰 Préstamo" },
              { value: "otro", label: "📄 Otro" },
            ].map((op) => (
              <button key={op.value} onClick={() => setTipo(op.value as TipoContrato)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${tipo === op.value ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-indigo-100"}`}>
                {op.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card subir o pegar */}
        <div className="bg-white rounded-3xl shadow-lg p-6">
          {modo === "archivo" ? (
            <label className="block w-full cursor-pointer">
              <div className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center hover:border-indigo-500 transition">
                {archivo ? (
                  <div>
                    <p className="text-4xl mb-2">📄</p>
                    <p className="text-indigo-600 font-semibold">{archivo.name}</p>
                    <p className="text-gray-400 text-sm mt-1">Click para cambiar</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-4xl mb-2">📎</p>
                    <p className="text-gray-500">Click para subir tu contrato</p>
                    <p className="text-gray-400 text-sm mt-1">PDF o imagen</p>
                  </div>
                )}
              </div>
              <input type="file" accept=".pdf,image/*" onChange={handleArchivo} className="hidden" />
            </label>
          ) : (
            <div>
              <label className="block text-gray-600 font-semibold mb-2">Pega el texto del contrato</label>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Pega aquí el contenido del contrato..."
                className="w-full border-2 border-indigo-200 rounded-2xl p-4 text-gray-700 focus:outline-none focus:border-indigo-500 transition resize-none h-48"
              />
            </div>
          )}
        </div>

        {/* Botón analizar */}
        <button
          onClick={analizar}
          disabled={(modo === "archivo" && !archivo) || (modo === "texto" && !texto.trim()) || loading}
          className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-2xl transition text-lg shadow-md"
        >
          {loading ? "🔍 Analizando contrato..." : "⚖️ Analizar contrato"}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-600">
            <h2 className="font-bold mb-2">❌ Error:</h2>
            {error}
          </div>
        )}

        {/* Resultado */}
        {resultado && (
          <div className="space-y-4">

            {/* Resumen */}
            <div className="bg-white rounded-3xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-indigo-600 mb-3">📋 Resumen simple</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{resultado.resumen}</p>
            </div>

            {/* Cláusulas peligrosas */}
            <div className="bg-red-50 rounded-3xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-red-500 mb-3">⚠️ Cláusulas peligrosas</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{resultado.peligrosas}</p>
            </div>

            {/* Qué negociar */}
            <div className="bg-yellow-50 rounded-3xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-yellow-600 mb-3">💡 Qué deberías negociar</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{resultado.negociar}</p>
            </div>

            {/* Preguntas */}
            <div className="bg-green-50 rounded-3xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-green-600 mb-3">❓ Preguntas que deberías hacer</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{resultado.preguntas}</p>
            </div>

            {/* Veredicto */}
            <div className="bg-indigo-50 rounded-3xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-indigo-600 mb-3">⚖️ Veredicto final</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{resultado.veredicto}</p>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}