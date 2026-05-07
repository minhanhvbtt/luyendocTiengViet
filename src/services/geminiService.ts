/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeReading = async (originalText: string, studentText: string): Promise<AnalysisResult> => {
  const prompt = `
    Bạn là một giáo viên tiểu học người Việt Nam hiền hậu và chuyên nghiệp.
    Nhiệm vụ của bạn là phân tích đoạn văn học sinh vừa đọc so với văn bản gốc.

    VĂN BẢN GỐC:
    "${originalText}"

    VĂN BẢN HỌC SINH ĐỌC:
    "${studentText}"

    Hãy phân tích chi tiết và trả về kết quả dưới định dạng JSON duy nhất như sau:
    {
      "overallScore": float (thang điểm 10),
      "scores": {
        "pronunciation": float,
        "accuracy": float,
        "speed": float,
        "expression": float,
        "clarity": float,
        "pausing": float
      },
      "feedback": "Lời nhận xét khích lệ, tích cực như cô giáo dành cho học sinh. Ví dụ: 'Em đọc rất tốt, giọng đọc truyền cảm...'",
      "emotions": "Cảm xúc nhận diện được qua văn bản (tự tin, bối rối, hào hứng...)",
      "wordAnalyses": [
        {
          "original": "từ đúng",
          "readAs": "từ học sinh đọc",
          "errorType": "mispronounced" | "missing" | "added" | "tone-wrong" | "none",
          "suggestion": "Cách sửa (ví dụ: chú ý âm 'r' cong lưỡi)"
        }
      ]
    }

    LƯU Ý: 
    - Chỉ liệt kê các từ có lỗi hoặc cần chú ý trong wordAnalyses. 
    - Lời nhận xét cần ấm áp, sử dụng từ ngữ phù hợp trẻ em.
    - So sánh sự khác biệt về dấu thanh, phụ âm đầu, vần giữa 2 văn bản.
    - Trả về JSON thô, không nằm trong tag markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    throw new Error("Không thể phân tích kết quả từ AI");
  } catch (error) {
    console.error("Error analyzing reading:", error);
    throw error;
  }
};
