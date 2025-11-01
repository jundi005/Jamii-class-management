
import { GoogleGenAI } from "@google/genai";
import { AttendanceStatus } from "../types";

// Assume API_KEY is set in the environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("Gemini API key not found. Please set process.env.API_KEY.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateAttendanceReportSummary = async (
    className: string,
    reportData: { status: AttendanceStatus; count: number }[],
    dateRange: string
): Promise<string> => {
    if (!API_KEY) {
        return "Error: Gemini API key is not configured.";
    }

    const dataSummary = reportData.map(d => `${d.status}: ${d.count} santri`).join(', ');

    const prompt = `
        Anda adalah asisten administrasi pondok pesantren yang cerdas.
        Tugas Anda adalah membuat ringkasan laporan absensi yang jelas dan profesional.
        
        Berikut adalah data absensi untuk ${className} selama periode ${dateRange}:
        - ${dataSummary}
        
        Berdasarkan data di atas, buatlah sebuah paragraf ringkasan. 
        Analisis data tersebut secara singkat. Jika ada tingkat absensi (Alpa) atau sakit yang tinggi, berikan sorotan khusus pada hal tersebut dan sarankan untuk memberikan perhatian lebih kepada santri terkait.
        Gunakan bahasa Indonesia yang baik dan formal.
    `;

    try {
        // Fix: Aligned with latest Gemini API guidelines.
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating report summary with Gemini:", error);
        return "Terjadi kesalahan saat membuat ringkasan laporan. Silakan coba lagi.";
    }
};
