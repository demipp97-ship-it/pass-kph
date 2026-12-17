"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Award, BookOpen, Brain, Calculator, Check, CheckCircle2,
  ChevronLeft, ChevronRight, Clock3, GraduationCap, History, Languages,
  Pause, Play, RotateCcw, ShieldCheck, Sparkles, Target, Trophy, X
} from "lucide-react";

type SubjectId = "thai" | "math" | "english" | "law";
type Subject = {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  soft: string;
  icon: typeof Brain;
};
type Question = {
  id: string;
  subject: SubjectId;
  topic: string;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};
type Attempt = {
  id: string;
  subject: string;
  completedAt: string;
  correct: number;
  total: number;
  secondsUsed: number;
};

const STORAGE_KEY = "pass-kph-progress-v2";
const EXAM_SECONDS = 10 * 60;

const subjects: Subject[] = [
  { id: "thai", name: "การคิดวิเคราะห์", shortName: "ภาษาไทยและเหตุผล", description: "อ่านจับใจความ สรุปเหตุผล และการใช้ภาษา", color: "text-violet-700", soft: "bg-violet-50", icon: Brain },
  { id: "math", name: "การคิดคำนวณ", shortName: "คณิตศาสตร์", description: "ตัวเลข ร้อยละ อัตราส่วน และโจทย์คำนวณ", color: "text-sky-700", soft: "bg-sky-50", icon: Calculator },
  { id: "english", name: "ภาษาอังกฤษ", shortName: "English", description: "คำศัพท์ ไวยากรณ์ และการอ่านภาษาอังกฤษ", color: "text-amber-700", soft: "bg-amber-50", icon: Languages },
  { id: "law", name: "ความรู้ข้าราชการที่ดี", shortName: "กฎหมายและจริยธรรม", description: "หลักการบริหารราชการและจริยธรรมภาครัฐ", color: "text-emerald-700", soft: "bg-emerald-50", icon: ShieldCheck }
];

const questions: Question[] = [
  { id: "th-01", subject: "thai", topic: "คำศัพท์", prompt: "คำว่า “วิริยะ” มีความหมายตรงกับข้อใดมากที่สุด", choices: ["ความเมตตา", "ความเพียรพยายาม", "ความรอบคอบ", "ความซื่อสัตย์"], answer: 1, explanation: "วิริยะ หมายถึง ความเพียรหรือความพยายามอย่างต่อเนื่องในการทำสิ่งใดสิ่งหนึ่ง" },
  { id: "th-02", subject: "thai", topic: "การอ่านจับใจความ", prompt: "“การอ่านอย่างสม่ำเสมอช่วยเพิ่มคลังคำศัพท์ และทำให้เข้าใจเนื้อหาที่ซับซ้อนได้ดีขึ้น” ใจความสำคัญคือข้อใด", choices: ["การอ่านต้องใช้เวลานาน", "คำศัพท์เป็นสิ่งสำคัญที่สุด", "การอ่านสม่ำเสมอช่วยพัฒนาความเข้าใจ", "เนื้อหาซับซ้อนอ่านได้ยากเสมอ"], answer: 2, explanation: "ประโยคกล่าวถึงประโยชน์ของการอ่านอย่างสม่ำเสมอ โดยมีทั้งการเพิ่มคำศัพท์และพัฒนาความเข้าใจเป็นรายละเอียดสนับสนุน" },
  { id: "th-03", subject: "thai", topic: "การใช้ภาษา", prompt: "ข้อใดใช้ภาษาได้กระชับและชัดเจนที่สุด", choices: ["เนื่องด้วยเพราะฝนตกจึงทำให้รถติด", "จากเหตุที่มีฝนตกจึงส่งผลให้รถติด", "ฝนตกหนักจึงทำให้การจราจรติดขัด", "ด้วยเหตุผลที่ว่าฝนตกทำให้รถติดขัดขึ้นมา"], answer: 2, explanation: "ข้อ 3 สื่อความหมายตรงไปตรงมา ไม่ใช้คำซ้ำซ้อนหรือโครงสร้างวกวน" },
  { id: "th-04", subject: "thai", topic: "เหตุผล", prompt: "ทุกคนที่ผ่านการอบรมจะได้รับใบรับรอง มานะผ่านการอบรม ข้อสรุปใดสมเหตุสมผล", choices: ["มานะอาจได้รับใบรับรอง", "มานะได้รับใบรับรอง", "ทุกคนได้รับใบรับรองโดยไม่ต้องอบรม", "สรุปไม่ได้ว่ามานะอบรมหรือไม่"], answer: 1, explanation: "เมื่อกำหนดว่าผู้ผ่านการอบรมทุกคนจะได้รับใบรับรอง และมานะผ่านการอบรม จึงสรุปได้ว่ามานะได้รับใบรับรอง" },

  { id: "ma-01", subject: "math", topic: "ร้อยละ", prompt: "สินค้าราคา 800 บาท ลดราคา 15% ต้องชำระเงินกี่บาท", choices: ["620 บาท", "660 บาท", "680 บาท", "700 บาท"], answer: 2, explanation: "ส่วนลด = 800 × 15 ÷ 100 = 120 บาท ราคาหลังลด = 800 − 120 = 680 บาท" },
  { id: "ma-02", subject: "math", topic: "ค่าเฉลี่ย", prompt: "คะแนน 4 วิชา คือ 60, 70, 80 และ 90 คะแนน ค่าเฉลี่ยเท่ากับเท่าใด", choices: ["70", "75", "80", "85"], answer: 1, explanation: "ค่าเฉลี่ย = (60 + 70 + 80 + 90) ÷ 4 = 300 ÷ 4 = 75 คะแนน" },
  { id: "ma-03", subject: "math", topic: "อัตราส่วน", prompt: "น้ำหวานผสมน้ำในอัตราส่วน 1 : 4 หากใช้น้ำหวาน 2 แก้ว ต้องใช้น้ำกี่แก้ว", choices: ["4 แก้ว", "6 แก้ว", "8 แก้ว", "10 แก้ว"], answer: 2, explanation: "อัตราส่วนน้ำหวานต่อน้ำคือ 1 : 4 เมื่อเพิ่มน้ำหวานเป็น 2 แก้ว จึงใช้น้ำ 2 × 4 = 8 แก้ว" },
  { id: "ma-04", subject: "math", topic: "อนุกรม", prompt: "จงหาจำนวนถัดไปของ 3, 6, 12, 24, ...", choices: ["30", "36", "42", "48"], answer: 3, explanation: "แต่ละจำนวนคูณ 2 จากจำนวนก่อนหน้า ดังนั้น 24 × 2 = 48" },

  { id: "en-01", subject: "english", topic: "Grammar", prompt: "Choose the correct sentence.", choices: ["She go to work every day.", "She going to work every day.", "She goes to work every day.", "She gone to work every day."], answer: 2, explanation: "In the present simple tense, a third-person singular subject takes a verb ending in -s or -es. Therefore, “goes” is correct." },
  { id: "en-02", subject: "english", topic: "Vocabulary", prompt: "What is the closest meaning of “reliable”?", choices: ["Expensive", "Trustworthy", "Temporary", "Difficult"], answer: 1, explanation: "Reliable means able to be trusted or depended on. The closest choice is “Trustworthy”." },
  { id: "en-03", subject: "english", topic: "Prepositions", prompt: "The meeting starts _____ 9 a.m.", choices: ["in", "on", "at", "by"], answer: 2, explanation: "Use “at” with a specific clock time: at 9 a.m." },
  { id: "en-04", subject: "english", topic: "Reading", prompt: "“The library is closed on Sunday but opens from Monday to Saturday.” When can people visit the library?", choices: ["Only Sunday", "Monday to Saturday", "Every day", "Saturday only"], answer: 1, explanation: "The sentence says the library opens from Monday to Saturday and is closed on Sunday." },

  { id: "la-01", subject: "law", topic: "การบริหารราชการ", prompt: "การบริหารราชการที่ดีควรให้ความสำคัญกับสิ่งใดเป็นหลัก", choices: ["ความสะดวกของเจ้าหน้าที่เท่านั้น", "ประโยชน์สุขของประชาชน", "การเพิ่มขั้นตอนการทำงาน", "การลดการเปิดเผยข้อมูล"], answer: 1, explanation: "การบริหารราชการที่ดีมุ่งให้เกิดประโยชน์สุขแก่ประชาชน พร้อมการทำงานอย่างมีประสิทธิภาพและตรวจสอบได้" },
  { id: "la-02", subject: "law", topic: "จริยธรรม", prompt: "เมื่อเจ้าหน้าที่พบว่าตนมีส่วนได้เสียในเรื่องที่กำลังพิจารณา ควรปฏิบัติอย่างไร", choices: ["ดำเนินการต่อโดยไม่แจ้งใคร", "ให้คนใกล้ชิดตัดสินใจแทนอย่างไม่เป็นทางการ", "เปิดเผยข้อเท็จจริงและปฏิบัติตามมาตรการจัดการผลประโยชน์ทับซ้อน", "เร่งอนุมัติเรื่องดังกล่าว"], answer: 2, explanation: "การเปิดเผยส่วนได้เสียและดำเนินการตามมาตรการที่กำหนด ช่วยป้องกันผลประโยชน์ทับซ้อนและรักษาความเป็นธรรม" },
  { id: "la-03", subject: "law", topic: "ความโปร่งใส", prompt: "ข้อใดเป็นแนวปฏิบัติที่ส่งเสริมความโปร่งใสในการทำงานภาครัฐ", choices: ["เก็บหลักเกณฑ์ไว้เฉพาะภายใน", "ใช้เกณฑ์แตกต่างกันตามความสนิทสนม", "บันทึกเหตุผลและเปิดเผยข้อมูลตามหลักเกณฑ์ที่กฎหมายกำหนด", "หลีกเลี่ยงการตอบข้อซักถามทุกกรณี"], answer: 2, explanation: "การมีหลักเกณฑ์ชัดเจน บันทึกเหตุผล และเปิดเผยข้อมูลตามกฎหมาย ช่วยให้ตรวจสอบการทำงานได้" },
  { id: "la-04", subject: "law", topic: "ความรับผิดชอบ", prompt: "เมื่อพบข้อผิดพลาดในการให้บริการประชาชน เจ้าหน้าที่ควรทำอย่างไรเป็นลำดับแรก", choices: ["ปกปิดข้อผิดพลาด", "ตรวจสอบข้อเท็จจริง แจ้งผู้เกี่ยวข้อง และเร่งแก้ไขตามหน้าที่", "กล่าวโทษผู้รับบริการ", "ละเว้นเรื่องไว้จนกว่าจะมีผู้ร้องเรียน"], answer: 1, explanation: "ควรตรวจสอบข้อเท็จจริง สื่อสารอย่างเหมาะสม และดำเนินการแก้ไขตามขั้นตอนและอำนาจหน้าที่" }
];

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return minutes + ":" + rest;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "2-digit" }).format(new Date(value));
}

export default function Home() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [sessionSubject, setSessionSubject] = useState<SubjectId | "all">("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const [isPaused, setIsPaused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) setAttempts(JSON.parse(saved) as Attempt[]);
      } catch {
        // Start with an empty history if local storage is unavailable or invalid.
      } finally {
        setStorageReady(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (storageReady) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
      } catch {
        // The app remains usable when browser storage is unavailable.
      }
    }
  }, [attempts, storageReady]);

  const sessionQuestions = useMemo(
    () => sessionSubject === "all" ? questions : questions.filter((q) => q.subject === sessionSubject),
    [sessionSubject]
  );
  const currentQuestion = sessionQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const correctCount = sessionQuestions.filter((q) => answers[q.id] === q.answer).length;
  const overallTotal = attempts.reduce((sum, item) => sum + item.total, 0);
  const overallCorrect = attempts.reduce((sum, item) => sum + item.correct, 0);
  const averagePercent = overallTotal ? Math.round((overallCorrect / overallTotal) * 100) : 0;
  const activeSubject = subjects.find((subject) => subject.id === sessionSubject);

  const finishQuiz = useCallback((remainingSeconds: number) => {
    const correct = sessionQuestions.filter((q) => answers[q.id] === q.answer).length;
    const record: Attempt = {
      id: Date.now().toString(),
      subject: sessionSubject === "all" ? "ทุกวิชา" : (subjects.find((s) => s.id === sessionSubject)?.shortName ?? "แบบฝึกหัด"),
      completedAt: new Date().toISOString(),
      correct,
      total: sessionQuestions.length,
      secondsUsed: EXAM_SECONDS - Math.max(0, remainingSeconds)
    };
    setAttempts((previous) => [record, ...previous].slice(0, 30));
    setSubmitted(true);
    setIsPaused(false);
  }, [answers, sessionQuestions, sessionSubject]);

  useEffect(() => {
    if (!showQuiz || submitted || isPaused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((remaining) => {
        if (remaining <= 1) {
          window.setTimeout(() => finishQuiz(0), 0);
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finishQuiz, showQuiz, submitted, isPaused]);

  function startQuiz(subjectId: SubjectId | "all") {
    setSessionSubject(subjectId);
    setCurrentIndex(0);
    setAnswers({});
    setSecondsLeft(EXAM_SECONDS);
    setIsPaused(false);
    setSubmitted(false);
    setShowQuiz(true);
  }

  function exitQuiz() {
    const hasProgress = answeredCount > 0 && !submitted;
    if (hasProgress && !window.confirm("ออกจากชุดฝึกนี้หรือไม่? คำตอบที่ยังไม่ส่งจะไม่ถูกบันทึก")) return;
    setShowQuiz(false);
  }

  function selectAnswer(index: number) {
    if (!currentQuestion || submitted) return;
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: index }));
  }

  function clearHistory() {
    if (!window.confirm("ลบประวัติการฝึกทั้งหมดจากอุปกรณ์นี้หรือไม่?")) return;
    setAttempts([]);
  }

  if (showQuiz && currentQuestion) {
    const progress = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);
    const isLast = currentIndex === sessionQuestions.length - 1;

    if (submitted) {
      const percent = Math.round((correctCount / sessionQuestions.length) * 100);
      return (
        <main className="min-h-screen bg-[#fffafc] px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between">
              <a href="#" onClick={(event) => { event.preventDefault(); setShowQuiz(false); }} className="flex items-center gap-2 text-lg font-black text-slate-900">PASS <span className="text-rose-500">ก.พ.</span></a>
              <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">สรุปผลการฝึก</span>
            </div>
            <section className="mt-8 rounded-[2rem] bg-white p-6 text-center shadow-[0_16px_60px_rgba(30,20,40,0.07)] sm:p-10">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-rose-50 text-rose-500"><Trophy size={30}/></div>
              <p className="mt-5 text-sm font-bold text-rose-500">YOUR PRACTICE RESULT</p>
              <h1 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">{percent >= 80 ? "ยอดเยี่ยมมาก!" : percent >= 60 ? "ทำได้ดีเลย!" : "ฝึกต่ออีกนิดนะ"}</h1>
              <p className="mt-2 text-sm text-slate-500">ทุกครั้งที่ฝึก คืออีกก้าวที่เข้าใกล้เป้าหมาย</p>
              <div className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-3">
                <div className="rounded-2xl bg-rose-50 p-4"><p className="text-3xl font-black text-rose-600">{correctCount}/{sessionQuestions.length}</p><p className="mt-1 text-xs text-slate-500">ตอบถูก</p></div>
                <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-3xl font-black text-emerald-700">{percent}%</p><p className="mt-1 text-xs text-slate-500">คะแนน</p></div>
                <div className="rounded-2xl bg-sky-50 p-4"><p className="text-3xl font-black text-sky-700">{formatTime(EXAM_SECONDS - secondsLeft)}</p><p className="mt-1 text-xs text-slate-500">เวลาที่ใช้</p></div>
              </div>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={() => startQuiz(sessionSubject)} className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-rose-100 transition hover:bg-rose-600"><RotateCcw size={17}/> ฝึกชุดนี้อีกครั้ง</button>
                <button onClick={() => setShowQuiz(false)} className="rounded-full border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">กลับหน้าหลัก</button>
              </div>
            </section>
            <section className="mt-7 space-y-4">
              <div><h2 className="text-xl font-black text-slate-900">เฉลยและคำอธิบาย</h2><p className="mt-1 text-sm text-slate-500">ทบทวนเหตุผลของแต่ละข้อ เพื่อให้เข้าใจมากกว่าการจำคำตอบ</p></div>
              {sessionQuestions.map((question, index) => {
                const picked = answers[question.id];
                const isCorrect = picked === question.answer;
                return (
                  <article key={question.id} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-slate-400">ข้อ {index + 1} · {question.topic}</span><span className={"rounded-full px-3 py-1.5 text-xs font-bold " + (isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600")}>{isCorrect ? "ตอบถูก" : "ควรทบทวน"}</span></div>
                    <h3 className="mt-3 font-bold leading-7 text-slate-900">{question.prompt}</h3>
                    <div className="mt-3 space-y-2">
                      {question.choices.map((choice, choiceIndex) => (
                        <div key={choice} className={"flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm " + (choiceIndex === question.answer ? "bg-emerald-50 text-emerald-800" : choiceIndex === picked ? "bg-rose-50 text-rose-700" : "text-slate-500")}>
                          <span className="font-bold">{String.fromCharCode(65 + choiceIndex)}.</span><span className="flex-1">{choice}</span>{choiceIndex === question.answer && <Check size={16}/>}
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600"><b className="text-slate-800">คำอธิบาย:</b> {question.explanation}</p>
                  </article>
                );
              })}
            </section>
          </div>
        </main>
      );
    }

    return (
      <main className="min-h-screen bg-[#fffafc] px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <header className="flex items-center justify-between gap-3">
            <button onClick={exitQuiz} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-slate-500 transition hover:bg-white"><ChevronLeft size={18}/> ออกจากชุดฝึก</button>
            <div className="text-right"><p className="font-black text-slate-900">PASS <span className="text-rose-500">ก.พ.</span></p><p className="text-[11px] text-slate-400">{sessionSubject === "all" ? "ฝึกทุกวิชา" : activeSubject?.shortName}</p></div>
          </header>
          <section className="mt-6 rounded-[1.75rem] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><span className="text-xs font-bold text-rose-500">PRACTICE MODE</span><h1 className="mt-1 text-xl font-black text-slate-900">ตั้งใจทีละข้อ ไปทีละขั้น</h1></div>
              <div className={"flex items-center gap-2 rounded-2xl px-4 py-2.5 font-mono text-lg font-black " + (secondsLeft <= 60 ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-700")}><Clock3 size={18}/>{formatTime(secondsLeft)}<button onClick={() => setIsPaused(!isPaused)} aria-label={isPaused ? "เล่นต่อ" : "พักเวลา"} className="ml-1 rounded-lg p-1 hover:bg-white/70">{isPaused ? <Play size={16}/> : <Pause size={16}/>}</button></div>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-bold text-slate-500"><span>ข้อที่ {currentIndex + 1} จาก {sessionQuestions.length}</span><span>ตอบแล้ว {answeredCount}/{sessionQuestions.length}</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all" style={{ width: progress + "%" }}/></div>
            {isPaused && <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">พักเวลาอยู่ กดปุ่มเล่นเพื่อทำข้อสอบต่อ</div>}
            <div className="mt-7"><span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600">{currentQuestion.topic}</span><h2 className="mt-4 text-lg font-black leading-8 text-slate-900 sm:text-xl">{currentQuestion.prompt}</h2></div>
            <div className="mt-6 space-y-3">
              {currentQuestion.choices.map((choice, index) => {
                const selected = answers[currentQuestion.id] === index;
                return <button key={choice} disabled={isPaused} onClick={() => selectAnswer(index)} className={"group flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition sm:p-5 " + (selected ? "border-rose-300 bg-rose-50 ring-2 ring-rose-100" : "border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/40") + (isPaused ? " opacity-60" : "")}>
                  <span className={"grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-black " + (selected ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-rose-100 group-hover:text-rose-600")}>{String.fromCharCode(65 + index)}</span>
                  <span className="flex-1 text-sm font-semibold leading-6 text-slate-700">{choice}</span>
                  {selected && <CheckCircle2 className="text-rose-500" size={19}/>}
                </button>;
              })}
            </div>
            <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))} disabled={currentIndex === 0} className="inline-flex items-center gap-1 rounded-full px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-30"><ChevronLeft size={17}/> ก่อนหน้า</button>
              {isLast
                ? <button onClick={() => finishQuiz(secondsLeft)} disabled={answeredCount === 0} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-rose-100 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-40">ส่งคำตอบ <Check size={17}/></button>
                : <button onClick={() => setCurrentIndex((value) => Math.min(sessionQuestions.length - 1, value + 1))} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-black text-white hover:bg-rose-500">ข้อต่อไป <ChevronRight size={17}/></button>}
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">{sessionQuestions.map((question, index) => <button key={question.id} onClick={() => setCurrentIndex(index)} aria-label={"ไปข้อ " + (index + 1)} className={"h-2.5 rounded-full transition-all " + (index === currentIndex ? "w-8 bg-rose-500" : answers[question.id] !== undefined ? "w-2.5 bg-rose-200" : "w-2.5 bg-slate-200")}/>)}</div>
          </section>
          <p className="mt-4 text-center text-xs text-slate-400">เลือกคำตอบได้ทุกข้อ และย้อนกลับมาแก้ไขก่อนกดส่งคำตอบ</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffdfc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-rose-100/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-200"><GraduationCap size={23}/></span>
            <span><b className="block text-lg font-black tracking-tight">PASS <span className="text-rose-500">ก.พ.</span></b><small className="text-[11px] font-medium text-slate-400">เตรียมสอบอย่างมั่นใจ</small></span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-bold text-slate-500 md:flex">
            <a className="transition hover:text-rose-500" href="#practice">คลังข้อสอบ</a>
            <a className="transition hover:text-rose-500" href="#progress">ความก้าวหน้าของฉัน</a>
            <a className="transition hover:text-rose-500" href="#how">วิธีใช้งาน</a>
          </nav>
          <button onClick={() => document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" })} className="hidden rounded-full bg-slate-900 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-500 md:inline-flex">เริ่มฝึกเลย <ArrowRight className="ml-2" size={16}/></button>
          <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="rounded-xl p-2 text-slate-600 hover:bg-rose-50 md:hidden" aria-label="เปิดเมนู">{showMobileMenu ? <X/> : <span className="text-xl">☰</span>}</button>
        </div>
        {showMobileMenu && <nav className="grid gap-1 border-t border-rose-100 bg-white px-5 py-3 text-sm font-bold text-slate-600 md:hidden"><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#practice" onClick={() => setShowMobileMenu(false)}>คลังข้อสอบ</a><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#progress" onClick={() => setShowMobileMenu(false)}>ความก้าวหน้าของฉัน</a><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#how" onClick={() => setShowMobileMenu(false)}>วิธีใช้งาน</a></nav>}
      </header>

      <section className="relative isolate overflow-hidden">
        <div className="absolute -right-32 -top-28 -z-10 h-96 w-96 rounded-full bg-rose-100/80 blur-3xl"/>
        <div className="absolute -left-36 top-48 -z-10 h-80 w-80 rounded-full bg-orange-100/70 blur-3xl"/>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-xs font-black text-rose-600 shadow-sm"><Sparkles size={14}/> พื้นที่ฝึกสอบสำหรับคนมีเป้าหมาย</span>
            <h1 className="mt-6 text-[2.6rem] font-black leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.7rem]">เตรียมสอบ ก.พ.<br/>ให้เป็นเรื่องที่<br/><span className="text-rose-500">เริ่มได้ทุกวัน</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">ฝึกทีละเรื่อง ทำข้อสอบพร้อมจับเวลา ดูเฉลยแบบเข้าใจง่าย และติดตามพัฒนาการของตัวเองได้ในที่เดียว</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => startQuiz("all")} className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-4 text-sm font-black text-white shadow-xl shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-600">เริ่มชุดฝึกทุกวิชา <ArrowRight size={17}/></button>
              <a href="#practice" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-rose-200 hover:text-rose-600">เลือกวิชาที่ต้องการ</a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-slate-500"><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> มีเฉลยทุกข้อ</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> บันทึกคะแนนในเครื่อง</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> ฝึกบนมือถือได้</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rotate-2 rounded-[2.5rem] bg-gradient-to-br from-rose-100 via-orange-50 to-violet-100"/>
            <div className="relative rounded-[2rem] border border-white bg-white p-5 shadow-[0_24px_80px_rgba(85,50,70,0.13)] sm:p-7">
              <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-black tracking-[.18em] text-rose-500">YOUR STUDY SPACE</p><h2 className="mt-2 text-xl font-black">วันนี้เริ่มจากตรงไหนดี?</h2><p className="mt-1 text-xs text-slate-400">เลือกวิชาที่อยากฝึกได้เลย</p></div><span className="rounded-2xl bg-rose-50 p-3 text-rose-500"><Target size={22}/></span></div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-rose-50 p-4"><div className="flex items-center gap-2 text-rose-600"><BookOpen size={16}/><span className="text-xs font-bold">ทำแบบฝึกแล้ว</span></div><p className="mt-2 text-3xl font-black text-slate-900">{attempts.length}</p><p className="text-[11px] text-slate-400">ชุดฝึกที่บันทึกไว้</p></div>
                <div className="rounded-2xl bg-sky-50 p-4"><div className="flex items-center gap-2 text-sky-700"><Award size={16}/><span className="text-xs font-bold">คะแนนเฉลี่ย</span></div><p className="mt-2 text-3xl font-black text-slate-900">{overallTotal ? averagePercent + "%" : "—"}</p><p className="text-[11px] text-slate-400">{overallTotal ? "จากคำตอบทั้งหมด" : "เริ่มฝึกเพื่อดูคะแนน"}</p></div>
              </div>
              <div className="mt-6"><div className="mb-3 flex items-center justify-between"><b className="text-sm">เลือกหมวดฝึก</b><span className="text-[11px] font-semibold text-slate-400">4 หมวดวิชา</span></div><div className="space-y-2.5">{subjects.map((subject) => { const Icon = subject.icon; return <button key={subject.id} onClick={() => startQuiz(subject.id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 p-3 text-left transition hover:border-rose-200 hover:bg-rose-50/50"><span className={"rounded-xl p-2.5 " + subject.soft + " " + subject.color}><Icon size={18}/></span><span className="min-w-0 flex-1"><b className="block text-sm">{subject.shortName}</b><small className="block truncate text-[11px] text-slate-400">{subject.description}</small></span><ChevronRight size={17} className="text-slate-300"/></button>; })}</div></div>
              <p className="mt-4 text-center text-[10px] text-slate-400">ข้อสอบตัวอย่างที่จัดทำขึ้นเพื่อสาธิตระบบ</p>
            </div>
          </div>
        </div>
      </section>

      <section id="practice" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-black tracking-[.2em] text-rose-500">PRACTICE LIBRARY</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">คลังข้อสอบแยกตามหมวด</h2><p className="mt-2 text-sm text-slate-500">ไม่รู้จะเริ่มตรงไหน? เลือกวิชาที่อยากพัฒนาก่อนก็ได้</p></div><span className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600">16 ข้อในชุดทดลอง</span></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {subjects.map((subject) => { const Icon = subject.icon; const count = questions.filter((q) => q.subject === subject.id).length; const done = attempts.filter((a) => a.subject === subject.shortName).length; return (
              <article key={subject.id} className="group rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-100/50">
                <div className="flex items-start justify-between"><span className={"inline-flex rounded-2xl p-3 " + subject.soft + " " + subject.color}><Icon size={23}/></span><span className="rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-400">{count} ข้อ</span></div>
                <h3 className="mt-5 text-lg font-black">{subject.name}</h3><p className="mt-1 min-h-10 text-xs leading-6 text-slate-500">{subject.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-[11px] text-slate-400">ทำไปแล้ว {done} ชุด</span><button onClick={() => startQuiz(subject.id)} className="inline-flex items-center gap-1 text-xs font-black text-rose-500 transition group-hover:gap-2">เริ่มฝึก <ArrowRight size={15}/></button></div>
              </article>
            ); })}
          </div>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#fff6f8] p-5 sm:flex-row sm:items-center sm:p-6"><div><p className="font-black text-slate-900">อยากลองทำข้อสอบแบบรวมทุกวิชา?</p><p className="mt-1 text-xs leading-6 text-slate-500">ทำชุดฝึก 16 ข้อ มีเวลา 10 นาที พร้อมเฉลยหลังส่งคำตอบ</p></div><button onClick={() => startQuiz("all")} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-rose-500">เริ่มชุดรวม <ArrowRight size={16}/></button></div>
        </div>
      </section>

      <section id="progress" className="scroll-mt-24 bg-[#fff9fb] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-black tracking-[.2em] text-rose-500">MY PROGRESS</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">ความก้าวหน้าของฉัน</h2><p className="mt-2 text-sm text-slate-500">ทุกคะแนนช่วยให้รู้ว่าควรฝึกต่อที่ตรงไหน</p></div><span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-500"><History size={14}/> บันทึกในอุปกรณ์นี้</span></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white p-5 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-500"><BookOpen size={19}/></span><p className="mt-4 text-3xl font-black">{attempts.length}</p><p className="mt-1 text-xs text-slate-400">ชุดฝึกที่ทำเสร็จ</p></div>
            <div className="rounded-3xl bg-white p-5 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Target size={19}/></span><p className="mt-4 text-3xl font-black">{overallTotal ? averagePercent + "%" : "—"}</p><p className="mt-1 text-xs text-slate-400">อัตราตอบถูกโดยรวม</p></div>
            <div className="rounded-3xl bg-white p-5 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><FlameFallback/></span><p className="mt-4 text-3xl font-black">{overallCorrect}/{overallTotal || "—"}</p><p className="mt-1 text-xs text-slate-400">จำนวนข้อที่ตอบถูก</p></div>
          </div>
          <div className="mt-5 rounded-3xl border border-slate-100 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-black">ประวัติการฝึก</h3><p className="mt-1 text-xs text-slate-400">แสดงผลล่าสุดไม่เกิน 30 ชุด</p></div>{attempts.length > 0 && <button onClick={clearHistory} className="text-xs font-bold text-slate-400 underline decoration-slate-200 underline-offset-4 hover:text-rose-500">ล้างประวัติ</button>}</div>
            {attempts.length === 0 ? <div className="py-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-400"><BookOpen size={25}/></span><p className="mt-4 font-bold text-slate-700">ยังไม่มีประวัติการฝึก</p><p className="mt-1 text-xs text-slate-400">เริ่มทำแบบฝึกชุดแรก แล้วคะแนนจะปรากฏที่นี่</p><button onClick={() => startQuiz("all")} className="mt-5 rounded-full bg-rose-500 px-5 py-3 text-xs font-black text-white hover:bg-rose-600">เริ่มฝึกชุดแรก</button></div> : <div className="mt-4 divide-y divide-slate-100">{attempts.slice(0, 8).map((attempt) => { const percent = Math.round((attempt.correct / attempt.total) * 100); return <div key={attempt.id} className="flex items-center gap-3 py-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-500"><Award size={18}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{attempt.subject}</p><p className="mt-1 text-[11px] text-slate-400">{formatDate(attempt.completedAt)} · {attempt.correct}/{attempt.total} ข้อ</p></div><span className={"rounded-xl px-3 py-2 text-sm font-black " + (percent >= 80 ? "bg-emerald-50 text-emerald-700" : percent >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-600")}>{percent}%</span></div>; })}</div>}
          </div>
          <p className="mt-4 text-center text-[11px] leading-6 text-slate-400">หมายเหตุ: ประวัติการฝึกเก็บไว้ในเบราว์เซอร์ของอุปกรณ์นี้เท่านั้น ยังไม่ซิงก์ข้ามอุปกรณ์หรือบัญชีผู้ใช้</p>
        </div>
      </section>

      <section id="how" className="scroll-mt-24 bg-white py-16 sm:py-20"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-[11px] font-black tracking-[.2em] text-rose-500">HOW TO USE</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">ใช้งานง่าย แค่ 3 ขั้นตอน</h2><p className="mt-2 text-sm leading-7 text-slate-500">ไม่ต้องสมัครสมาชิกเพื่อทดลองฝึกในเวอร์ชันนี้</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[{n:"01",title:"เลือกวิชาที่อยากฝึก",desc:"เริ่มจากวิชาที่อยากพัฒนา หรือเลือกชุดรวมทุกวิชา",icon:BookOpen},{n:"02",title:"ทำข้อสอบตามเวลา",desc:"เลือกคำตอบ ย้อนกลับมาแก้ไขได้ก่อนส่งคำตอบ",icon:Clock3},{n:"03",title:"ดูคะแนนและเฉลย",desc:"รู้คะแนนของตัวเอง พร้อมอ่านคำอธิบายทุกข้อ",icon:CheckCircle2}].map((item) => { const Icon = item.icon; return <div key={item.n} className="rounded-3xl bg-[#fff8fa] p-6"><div className="flex items-center justify-between"><b className="text-3xl font-black text-rose-200">{item.n}</b><Icon className="text-rose-500" size={22}/></div><h3 className="mt-5 font-black">{item.title}</h3><p className="mt-2 text-sm leading-7 text-slate-500">{item.desc}</p></div>; })}</div></div></section>

      <section className="px-4 pb-16 sm:px-6"><div className="mx-auto max-w-7xl rounded-[2rem] bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-10 text-center text-white sm:px-10"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><GraduationCap size={25}/></span><h2 className="mt-4 text-2xl font-black sm:text-3xl">เริ่มวันนี้ เก่งขึ้นได้ทุกวัน</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-white/85">ไม่จำเป็นต้องพร้อมที่สุด แค่เริ่มฝึกอย่างสม่ำเสมอ ก็เข้าใกล้เป้าหมายขึ้นอีกนิด</p><button onClick={() => startQuiz("all")} className="mt-6 rounded-full bg-white px-7 py-3.5 text-sm font-black text-rose-600 shadow-lg transition hover:-translate-y-0.5">เริ่มฝึกทำข้อสอบ <ArrowRight className="ml-1 inline" size={16}/></button></div></section>

      <footer className="border-t border-slate-100 bg-white py-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:text-left sm:px-6 lg:px-8"><div className="font-black">PASS <span className="text-rose-500">ก.พ.</span></div><p className="text-[11px] text-slate-400">แพลตฟอร์มอิสระ ไม่ใช่เว็บไซต์ทางการของสำนักงาน ก.พ.</p><p className="text-[11px] text-slate-400">© 2026 PASS ก.พ.</p></div><p className="mx-auto mt-3 max-w-7xl px-4 text-center text-[10px] leading-5 text-slate-400 sm:px-6 lg:px-8">แบบฝึกหัดในรุ่นทดลองเป็นตัวอย่างที่จัดทำขึ้นเพื่อสาธิตการใช้งาน ไม่ใช่ข้อสอบจริงหรือแนวข้อสอบที่รับรองโดยสำนักงาน ก.พ.</p></footer>
    </main>
  );
}

function FlameFallback() {
  return <span aria-hidden="true" className="text-lg leading-none">✦</span>;
}
