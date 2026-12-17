"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Brain, CheckCircle2, ChevronRight, Clock3, GraduationCap, Menu, ShieldCheck, Sparkles, Target, TrendingUp, X } from "lucide-react";

const subjects = [
  { id: "thai", title: "ความสามารถในการคิดวิเคราะห์", subtitle: "ภาษาไทยและการใช้เหตุผล", count: "120+", icon: Brain, color: "bg-violet-50 text-violet-600" },
  { id: "math", title: "ความสามารถในการคิดวิเคราะห์", subtitle: "คณิตศาสตร์และการคิดคำนวณ", count: "150+", icon: TrendingUp, color: "bg-sky-50 text-sky-600" },
  { id: "english", title: "ภาษาอังกฤษ", subtitle: "คำศัพท์ ไวยากรณ์ และบทสนทนา", count: "100+", icon: BookOpen, color: "bg-amber-50 text-amber-600" },
  { id: "law", title: "ความรู้และลักษณะการเป็นข้าราชการที่ดี", subtitle: "กฎหมายและหลักการบริหารราชการ", count: "130+", icon: ShieldCheck, color: "bg-emerald-50 text-emerald-600" }
];

const questions = [
  { subject: "thai", prompt: "ข้อใดมีความหมายใกล้เคียงกับคำว่า “วิริยะ” มากที่สุด", choices: ["ความซื่อสัตย์", "ความเพียรพยายาม", "ความรอบคอบ", "ความเมตตา"], answer: 1, explanation: "วิริยะ หมายถึง ความเพียร ความพยายามอย่างต่อเนื่องในการทำสิ่งใดสิ่งหนึ่ง" },
  { subject: "math", prompt: "สินค้าราคา 800 บาท ลดราคา 15% จะเหลือราคากี่บาท", choices: ["660 บาท", "680 บาท", "700 บาท", "720 บาท"], answer: 1, explanation: "ส่วนลด = 800 × 15/100 = 120 บาท ดังนั้นราคาหลังหักส่วนลด = 800 − 120 = 680 บาท" },
  { subject: "english", prompt: "Choose the correct sentence.", choices: ["She go to work every day.", "She going to work every day.", "She goes to work every day.", "She gone to work every day."], answer: 2, explanation: "ประธานเอกพจน์บุรุษที่สาม (She) ใช้กริยาเติม -s ใน Present Simple: goes" },
  { subject: "law", prompt: "หลักการบริหารกิจการบ้านเมืองที่ดีมุ่งเน้นสิ่งใดเป็นสำคัญ", choices: ["ความรวดเร็วเพียงอย่างเดียว", "ประโยชน์สุขของประชาชน", "การลดจำนวนบุคลากร", "การเพิ่มขั้นตอนการอนุมัติ"], answer: 1, explanation: "หลักการบริหารกิจการบ้านเมืองที่ดีมุ่งให้การบริหารราชการเกิดประโยชน์สุขแก่ประชาชนและมีประสิทธิภาพ" }
];

export default function Home() {
  const [active, setActive] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const question = useMemo(() => questions.find((q) => q.subject === active), [active]);

  function openPractice(id: string) { setActive(id); setSelected(null); setChecked(false); }
  function closePractice() { setActive(null); setSelected(null); setChecked(false); }

  return (
    <main className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-30 border-b border-rose-100/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-200"><GraduationCap size={23}/></span>
            <span><b className="block text-lg font-black tracking-tight">PASS <span className="text-rose-500">ก.พ.</span></b><small className="text-xs text-slate-500">Your path to success</small></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#subjects" className="hover:text-rose-500">คลังข้อสอบ</a><a href="#how" className="hover:text-rose-500">วิธีใช้งาน</a><a href="#progress" className="hover:text-rose-500">ติดตามผล</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex"><button onClick={() => document.getElementById("subjects")?.scrollIntoView({behavior:"smooth"})} className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500">เริ่มฝึกทำข้อสอบ <ArrowRight className="ml-1 inline" size={15}/></button></div>
          <button aria-label="เปิดเมนู" className="rounded-xl p-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
        {menuOpen && <nav className="grid gap-3 border-t border-rose-100 px-5 py-4 text-sm font-semibold md:hidden"><a href="#subjects" onClick={() => setMenuOpen(false)}>คลังข้อสอบ</a><a href="#how" onClick={() => setMenuOpen(false)}>วิธีใช้งาน</a><a href="#progress" onClick={() => setMenuOpen(false)}>ติดตามผล</a></nav>}
      </header>

      <section className="relative">
        <div className="absolute -right-36 -top-28 h-96 w-96 rounded-full bg-rose-100/70 blur-3xl"/>
        <div className="absolute -left-40 top-40 h-80 w-80 rounded-full bg-orange-100/50 blur-3xl"/>
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-xs font-bold text-rose-600 shadow-sm"><Sparkles size={14}/> เตรียมสอบภาค ก. อย่างมีเป้าหมาย</span>
            <h1 className="mt-7 text-4xl font-black leading-[1.2] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">อ่านอย่างมีแผน<br/>ฝึกอย่างเข้าใจ<br/><span className="text-rose-500">ผ่าน ก.พ. ไปด้วยกัน</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-500">พื้นที่ฝึกฝนสำหรับคนที่ตั้งใจสอบภาค ก. รวมแนวข้อสอบ ฝึกจับเวลา พร้อมคำอธิบาย เพื่อให้รู้จุดแข็งและพัฒนาจุดที่ยังไม่มั่นใจ</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="#subjects" className="rounded-full bg-rose-500 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-600">เริ่มฝึกทำข้อสอบ <ArrowRight className="ml-2 inline" size={17}/></a><a href="#how" className="rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 hover:border-rose-200">รู้จัก PASS ก.พ.</a></div>
            <div className="mt-10 flex flex-wrap gap-6 text-xs font-semibold text-slate-500"><span className="flex items-center gap-2"><CheckCircle2 className="text-emerald-500" size={16}/> ฝึกได้ทุกที่ทุกเวลา</span><span className="flex items-center gap-2"><CheckCircle2 className="text-emerald-500" size={16}/> เฉลยพร้อมคำอธิบาย</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-rose-100 to-orange-100"/>
            <div className="relative rounded-[2rem] border border-white bg-white p-6 shadow-2xl shadow-rose-100 sm:p-8">
              <div className="flex items-center justify-between"><div><p className="text-xs font-bold text-rose-500">MY LEARNING SPACE</p><h2 className="mt-1 text-xl font-black">ภาพรวมการฝึกฝน</h2></div><span className="rounded-2xl bg-rose-50 p-3 text-rose-500"><Target/></span></div>
              <div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-rose-50 p-4"><p className="text-xs text-slate-500">ชุดฝึกตัวอย่าง</p><p className="mt-1 text-3xl font-black text-rose-600">04</p><p className="mt-1 text-xs text-slate-400">แยกตามหมวดวิชา</p></div><div className="rounded-2xl bg-sky-50 p-4"><p className="text-xs text-slate-500">รูปแบบการฝึก</p><p className="mt-1 text-3xl font-black text-sky-600">Quiz</p><p className="mt-1 text-xs text-slate-400">ตอบและดูคำอธิบาย</p></div></div>
              <div className="mt-6"><div className="mb-3 flex justify-between text-sm"><b>หมวดวิชาที่พร้อมฝึก</b><span className="text-slate-400">4 หมวด</span></div><div className="space-y-3">{subjects.map((s,i)=><button onClick={()=>openPractice(s.id)} key={s.id} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-rose-200 hover:bg-rose-50/40"><span className={`rounded-xl p-2.5 ${s.color}`}><s.icon size={18}/></span><span className="flex-1"><b className="block text-sm">{s.subtitle}</b><small className="text-xs text-slate-400">ตัวอย่างข้อสอบสำหรับฝึก</small></span><ChevronRight size={17} className="text-slate-300"/></button>)}</div></div>
              <p className="mt-5 text-center text-[11px] text-slate-400">ข้อมูลตัวอย่างสำหรับสาธิตการใช้งาน</p>
            </div>
          </div>
        </div>
      </section>

      <section id="subjects" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-black tracking-[.2em] text-rose-500">PRACTICE LIBRARY</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">เลือกหมวดที่อยากฝึก</h2><p className="mt-3 text-sm text-slate-500">เริ่มจากเรื่องที่อยากพัฒนา แล้วค่อย ๆ สร้างความมั่นใจทีละข้อ</p></div><span className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600">4 หมวดวิชา</span></div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{subjects.map((s)=><article key={s.id} className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-100/60"><span className={`inline-flex rounded-2xl p-3 ${s.color}`}><s.icon size={23}/></span><h3 className="mt-5 text-base font-extrabold leading-7">{s.title}</h3><p className="mt-1 text-xs leading-6 text-slate-500">{s.subtitle}</p><div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs font-bold text-slate-400">ชุดฝึกตัวอย่าง</span><button onClick={()=>openPractice(s.id)} className="inline-flex items-center gap-1 text-xs font-black text-rose-500 group-hover:gap-2">เริ่มฝึก <ArrowRight size={14}/></button></div></article>)}</div>
        </div>
      </section>

      <section id="how" className="bg-[#fff7f8] py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black tracking-[.2em] text-rose-500">HOW IT WORKS</p><h2 className="mt-3 text-3xl font-black">ฝึกเป็นขั้นตอน เห็นพัฒนาการ</h2><p className="mt-3 text-sm leading-7 text-slate-500">รูปแบบการเรียนรู้ที่เน้นทั้งการฝึกทำและเข้าใจเหตุผลของคำตอบ</p></div><div className="mt-12 grid gap-5 md:grid-cols-3">{[{n:"01",t:"เลือกหมวดวิชา",d:"เริ่มจากหัวข้อที่ต้องการทบทวนและเลือกชุดฝึกที่เหมาะสม",i:BookOpen},{n:"02",t:"ลองทำด้วยตัวเอง",d:"อ่านโจทย์ วิเคราะห์ตัวเลือก และตัดสินใจเลือกคำตอบ",i:Clock3},{n:"03",t:"ทบทวนคำอธิบาย",d:"ตรวจคำตอบพร้อมอ่านเหตุผล เพื่อเรียนรู้จากทุกข้อที่ทำ",i:CheckCircle2}].map(x=><div key={x.n} className="rounded-3xl bg-white p-7 shadow-sm"><span className="flex items-center justify-between"><b className="text-3xl font-black text-rose-100">{x.n}</b><x.i className="text-rose-500"/></span><h3 className="mt-5 font-black">{x.t}</h3><p className="mt-2 text-sm leading-7 text-slate-500">{x.d}</p></div>)}</div></div></section>

      <section id="progress" className="py-20"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-2 lg:px-8"><div><p className="text-xs font-black tracking-[.2em] text-rose-500">LEARN WITH PURPOSE</p><h2 className="mt-3 text-3xl font-black leading-tight">คะแนนไม่ใช่แค่ตัวเลข<br/>แต่คือแผนที่สู่การพัฒนา</h2><p className="mt-4 max-w-lg text-sm leading-8 text-slate-500">ในรุ่นถัดไป PASS ก.พ. จะมีระบบบันทึกคะแนน วิเคราะห์หัวข้อที่ควรทบทวน และติดตามพัฒนาการ เพื่อให้การเตรียมสอบมีทิศทางมากขึ้น</p><div className="mt-6 flex items-center gap-3 text-sm font-bold text-slate-700"><ShieldCheck className="text-emerald-500"/> วางแผนพัฒนาจากผลการฝึกจริง</div></div><div className="rounded-[2rem] border border-rose-100 bg-gradient-to-br from-rose-50 to-orange-50 p-8"><div className="flex items-center justify-between"><span className="font-black">YOUR NEXT STEP</span><span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-rose-500">Coming next</span></div><div className="mt-7 space-y-4">{["ระบบบัญชีผู้เรียนและบันทึกผล","แบบทดสอบจับเวลาและข้อสอบชุดเต็ม","รายงานวิเคราะห์จุดแข็งและจุดที่ควรทบทวน"].map((t,i)=><div key={t} className="flex items-center gap-3 rounded-2xl bg-white/80 p-4"><span className="grid h-8 w-8 place-items-center rounded-full bg-rose-100 text-xs font-black text-rose-600">{i+1}</span><span className="text-sm font-bold">{t}</span></div>)}</div></div></div></section>

      <footer className="border-t border-slate-100 bg-white py-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 text-center sm:flex-row sm:text-left lg:px-8"><div className="font-black">PASS <span className="text-rose-500">ก.พ.</span></div><p className="text-xs text-slate-400">© 2026 PASS ก.พ. — ฝึกฝนด้วยความเข้าใจ ก้าวไปสู่เป้าหมาย</p><p className="text-[11px] text-slate-400">แพลตฟอร์มอิสระ ไม่ใช่เว็บไซต์ทางการของสำนักงาน ก.พ.</p></div></footer>

      {active && question && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="แบบฝึกหัดตัวอย่าง"><div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-center justify-between"><span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600">แบบฝึกหัดตัวอย่าง</span><button onClick={closePractice} aria-label="ปิด" className="rounded-full p-2 text-slate-400 hover:bg-slate-100"><X/></button></div><p className="mt-6 text-xs font-bold text-slate-400">คำถาม 1 จาก 1</p><h3 className="mt-2 text-lg font-black leading-8">{question.prompt}</h3><div className="mt-5 space-y-3">{question.choices.map((c,i)=>{const chosen=selected===i;const correct=checked&&i===question.answer;const wrong=checked&&chosen&&i!==question.answer;return <button key={c} disabled={checked} onClick={()=>setSelected(i)} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm transition ${correct?"border-emerald-300 bg-emerald-50":wrong?"border-rose-300 bg-rose-50":chosen?"border-rose-400 bg-rose-50":"border-slate-200 hover:border-rose-200"}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold">{String.fromCharCode(65+i)}</span><span className="flex-1">{c}</span>{correct&&<CheckCircle2 className="text-emerald-500"/>}</button>})}</div>{checked&&<div className="mt-5 rounded-2xl bg-slate-50 p-4"><b className={selected===question.answer?"text-emerald-600":"text-rose-600"}>{selected===question.answer?"ตอบถูกต้อง!":"ยังไม่ถูกต้อง ลองทบทวนอีกครั้ง"}</b><p className="mt-2 text-sm leading-7 text-slate-600">{question.explanation}</p></div>}<div className="mt-6 flex gap-3">{!checked?<button disabled={selected===null} onClick={()=>setChecked(true)} className="w-full rounded-full bg-rose-500 px-5 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">ตรวจคำตอบ</button>:<button onClick={closePractice} className="w-full rounded-full bg-slate-900 px-5 py-3.5 text-sm font-bold text-white">กลับสู่หน้าหลัก</button>}</div></div></div>}
    </main>
  );
}
