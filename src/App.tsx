/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { Mic, Square, RotateCcw, Volume2, Star, CheckCircle2, AlertCircle, Play, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SAMPLE_TEXT, AnalysisResult } from "./constants";
import { analyzeReading } from "./services/geminiService";
import { AudioVisualizer } from "./components/AudioVisualizer";

// Window interface augmentation for Speech Recognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "vi-VN";

      recognitionRef.current.onresult = (event: any) => {
        let final = "";
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        setTranscribedText((prev) => prev + final);
        setInterimText(interim);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech Recognition Error", event.error);
        if (event.error === 'not-allowed') {
          setError("Vui lòng cấp quyền truy cập Micro để luyện đọc.");
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    } else {
      setError("Trình duyệt không hỗ trợ nhận diện giọng nói. Vui lòng dùng Chrome/Edge.");
    }
  }, []);

  const startRecording = () => {
    setTranscribedText("");
    setInterimText("");
    setResult(null);
    setError(null);
    setIsRecording(true);
    recognitionRef.current?.start();
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    handleAnalysis();
  };

  const handleAnalysis = async () => {
    const fullText = transcribedText + interimText;
    if (!fullText.trim()) {
      setError("Bạn chưa đọc gì cả! Hãy thử lại nhé.");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const analysisJson = await analyzeReading(SAMPLE_TEXT, fullText);
      setResult(analysisJson);
    } catch (err) {
      setError("Có chút trục trặc khi chấm điểm. Bạn hãy thử đọc lại nhé!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const playPronunciation = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "vi-VN";
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="h-screen w-full bg-bg text-slate-100 flex flex-col p-4 md:p-6 overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center px-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 font-bold text-xl">AI</div>
          <h1 className="text-2xl font-bold tracking-tight">Luyện Đọc Tiếng Việt <span className="text-indigo-400 italic">Genius</span></h1>
        </div>
        <div className="flex gap-4">
          <div className="glass px-4 py-2 flex items-center gap-2 hidden md:flex">
            <span className="text-orange-400">🔥</span>
            <span className="font-bold">7 Ngày</span>
          </div>
          <div className="glass px-4 py-2 flex items-center gap-2">
            <span className="text-yellow-400">⭐</span>
            <span className="font-bold">1,250 XP</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        {/* Left Section: Content */}
        <section className="col-span-12 lg:col-span-7 flex flex-col gap-4 min-h-0">
          <div className="glass flex-1 p-8 flex flex-col gap-6 overflow-hidden relative">
            <div className="flex justify-between items-center">
              <h2 className="text-sm uppercase tracking-widest text-indigo-300 font-semibold">Văn bản mẫu: Hang Sơn Đoòng</h2>
              <button 
                onClick={() => playPronunciation(SAMPLE_TEXT)}
                className="text-xs bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors"
              >
                🔊 Nghe mẫu
              </button>
            </div>
            
            <div className="text-lg leading-relaxed text-slate-300 select-none overflow-y-auto pr-4 scroll-smooth">
              {SAMPLE_TEXT.split('\n').map((line, i) => (
                <p key={i} className="mb-4 last:mb-0">
                  {line}
                </p>
              ))}
            </div>

            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-900/80 to-transparent flex items-center p-6 border-t border-white/5 pointer-events-none">
              <div className="flex gap-4 items-center text-[10px] uppercase tracking-widest text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-success"></span> Đúng</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-error"></span> Sai/Thiếu</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Section: Analysis & Feedback */}
        <section className="col-span-12 lg:col-span-5 flex flex-col gap-6 min-h-0">
          {/* Analysis Card */}
          <div className="glass p-6 flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-xl">Phân tích từ AI</h3>
              <div className="text-4xl font-black text-indigo-400">
                {result ? result.overallScore : '--'}<span className="text-sm text-slate-500">/10</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {result ? (
                Object.entries(result.scores).map(([key, value]) => {
                  const val = value as number;
                  const labels: Record<string, string> = {
                    pronunciation: "Phát âm",
                    accuracy: "Độ chính xác",
                    speed: "Tốc độ",
                    expression: "Biểu cảm",
                    clarity: "Độ rõ",
                    pausing: "Ngắt nghỉ"
                  };
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex justify-between text-[10px] uppercase tracking-widest font-semibold">
                        <span className="text-slate-400">{labels[key]}</span>
                        <span className={val >= 8 ? 'text-success' : 'text-yellow-400'}>{val * 10}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${val * 10}%` }}
                          className={`h-full ${val >= 8 ? 'bg-success' : 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]'}`}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                [...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-2 opacity-25">
                    <div className="h-2 w-16 bg-slate-700 rounded" />
                    <div className="h-1.5 w-full bg-slate-800 rounded-full" />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Suggestions & Feedback Card */}
          <div className="glass p-6 flex-1 flex flex-col gap-4 overflow-hidden">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Gợi ý sửa lỗi</h3>
            
            {isAnalyzing ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-500">
                <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                <p className="animate-pulse">Đang phân tích bài đọc...</p>
              </div>
            ) : result ? (
              <div className="space-y-3 overflow-y-auto pr-2 scroll-smooth">
                {result.wordAnalyses.map((word, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="bg-slate-800/50 p-3 rounded-xl border-l-4 border-error flex justify-between items-center"
                  >
                    <div>
                      <div className="text-xs text-slate-500 line-through lowercase">{word.readAs || '...'}</div>
                      <div className="font-bold text-success">{word.original}</div>
                      <div className="text-[10px] text-slate-400 mt-1 italic">{word.suggestion}</div>
                    </div>
                    <button 
                      onClick={() => playPronunciation(word.original)}
                      className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 text-xs flex items-center justify-center hover:bg-indigo-500/40 transition-colors"
                    >
                      🔊
                    </button>
                  </motion.div>
                ))}
                
                <div className="mt-4 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-sm italic leading-relaxed">
                  "{result.feedback}"
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center px-4">
                <div className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <Mic className="w-6 h-6 opacity-20" />
                </div>
                <p className="text-sm italic">"Kết quả và nhận xét của cô giáo sẽ hiển thị ở đây sau khi em đọc xong nhé!"</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Floating Footer Toolbar */}
      <footer className="h-24 flex items-center justify-between px-8 glass glow relative mb-2 mt-6 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Trạng thái</span>
            {isRecording ? (
              <span className="text-success font-bold flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                </span> 
                Đang ghi âm...
              </span>
            ) : (
              <span className="text-indigo-300 font-bold flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-indigo-500" />
                Sẵn sàng
              </span>
            )}
          </div>
          <div className="hidden md:block h-8 w-[1px] bg-slate-800"></div>
          <div className="hidden md:flex">
             <AudioVisualizer isRecording={isRecording} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-12">
          {!isRecording ? (
            <button 
              onClick={startRecording}
              disabled={isAnalyzing}
              className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-full border-[6px] border-bg flex items-center justify-center shadow-[0_10px_30px_rgba(99,102,241,0.4)] transition-all hover:scale-110 active:scale-95 disabled:opacity-50 group"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center group-hover:shadow-[0_0_15px_white/50]">
                <Mic className="w-6 h-6 text-indigo-600" />
              </div>
            </button>
          ) : (
            <button 
              onClick={stopRecording}
              className="w-24 h-24 bg-gradient-to-tr from-error to-red-600 rounded-full border-[6px] border-bg flex items-center justify-center shadow-[0_10px_30px_rgba(248,113,113,0.4)] transition-all hover:scale-110 active:scale-95 group"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <Square className="w-6 h-6 text-error fill-current" />
              </div>
            </button>
          )}
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => { setResult(null); setTranscribedText(""); setError(null); }}
            className="px-6 py-2 rounded-full border border-slate-700 text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            🔁 Làm mới
          </button>
          <button 
            className="px-6 py-2 rounded-full bg-white text-slate-950 text-sm font-bold hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-all"
            disabled={!result}
          >
            Tiếp theo →
          </button>
        </div>
      </footer>

      {/* Mobile Transcribed Overlay */}
      <AnimatePresence>
        {isRecording && transcribedText && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-32 left-4 right-4 glass p-4 text-center text-sm italic text-indigo-200 z-50 md:max-w-md md:mx-auto"
          >
            {transcribedText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 glass px-6 py-3 border-error/30 text-error font-medium z-50 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4" /> {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
