"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { analysisExtra } from "../data/analysis-extra";
import { englishExtra } from "../data/english-extra";
import { governmentExtra } from "../data/government-extra";
import {
  ArrowRight, Award, BookOpen, Brain, Check, CheckCircle2,
  ChevronLeft, ChevronRight, Clock3, GraduationCap, History, Languages,
  Menu, Moon, Pause, Play, RotateCcw, ShieldCheck, Sparkles, Sun, Target, Timer, Trophy, X
} from "lucide-react";

type SubjectId = "analysis" | "english" | "government";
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

const STORAGE_KEY = "pass-kph-progress-v3";
const ALL_SUBJECT_SECONDS = 3 * 60 * 60;
const SINGLE_SUBJECT_SECONDS = 60 * 60;

const subjects: Subject[] = [
  {
    id: "analysis",
    name: "ความสามารถในการคิดวิเคราะห์",
    shortName: "คิดวิเคราะห์",
    description: "คิดวิเคราะห์เชิงภาษา เชิงนามธรรม และเชิงปริมาณ",
    color: "text-violet-700",
    soft: "bg-violet-50",
    icon: Brain
  },
  {
    id: "english",
    name: "ภาษาอังกฤษ",
    shortName: "ภาษาอังกฤษ",
    description: "คำศัพท์ สำนวน โครงสร้างประโยค และการอ่าน",
    color: "text-amber-700",
    soft: "bg-amber-50",
    icon: Languages
  },
  {
    id: "government",
    name: "ความรู้และลักษณะการเป็นข้าราชการที่ดี",
    shortName: "ข้าราชการที่ดี",
    description: "ระเบียบบริหารราชการ ธรรมาภิบาล วิธีปฏิบัติราชการทางปกครอง หน้าที่ และจริยธรรม",
    color: "text-emerald-700",
    soft: "bg-emerald-50",
    icon: ShieldCheck
  }
];

// คลังโจทย์ที่ PASS จัดทำขึ้นใหม่ตามกรอบเนื้อหาที่สำนักงาน ก.พ. เผยแพร่
// จำนวนข้อในคลังนี้เป็นชุดฝึกของ PASS ไม่ใช่การยืนยันจำนวนข้อสอบจริงของสำนักงาน ก.พ.
const questions: Question[] = [
  // การคิดวิเคราะห์เชิงภาษา
  { id: "an-v01", subject: "analysis", topic: "การอ่านจับใจความ", prompt: "หน่วยงานแห่งหนึ่งปรับระบบรับคำร้องเป็นระบบออนไลน์ ทำให้ประชาชนยื่นคำร้องได้ตลอดเวลา อย่างไรก็ตาม ผู้สูงอายุบางส่วนยังต้องการความช่วยเหลือในการใช้งาน ข้อใดสรุปสาระสำคัญได้ดีที่สุด", choices: ["ระบบออนไลน์ทำให้เจ้าหน้าที่ไม่จำเป็นต้องให้บริการอีกต่อไป", "การให้บริการออนไลน์เพิ่มความสะดวก แต่ควรมีช่องทางช่วยเหลือผู้ใช้ที่ยังไม่พร้อม", "ผู้สูงอายุไม่สามารถใช้บริการภาครัฐผ่านระบบออนไลน์ได้", "หน่วยงานควรยกเลิกช่องทางออนไลน์และกลับไปใช้กระดาษ"], answer: 1, explanation: "ข้อความกล่าวทั้งประโยชน์ของระบบออนไลน์และข้อจำกัดของผู้ใช้บางกลุ่ม จึงควรสรุปให้ครบทั้งสองด้าน" },
  { id: "an-v02", subject: "analysis", topic: "การสรุปความ", prompt: "“การกำหนดเป้าหมายที่ชัดเจนช่วยให้บุคลากรทราบทิศทางการทำงาน ส่วนการติดตามผลเป็นระยะช่วยให้หน่วยงานปรับวิธีดำเนินงานได้ทันต่อปัญหา” ข้อใดเป็นใจความสำคัญ", choices: ["การติดตามผลมีความสำคัญกว่าการกำหนดเป้าหมายเสมอ", "บุคลากรควรทำงานโดยไม่เปลี่ยนแปลงวิธีดำเนินงาน", "เป้าหมายและการติดตามผลช่วยให้การทำงานมีทิศทางและปรับปรุงได้", "หน่วยงานควรกำหนดเป้าหมายเฉพาะเมื่อเกิดปัญหา"], answer: 2, explanation: "ทั้งการกำหนดเป้าหมายและการติดตามผลเป็นองค์ประกอบที่ช่วยให้การทำงานมีทิศทางและปรับปรุงได้" },
  { id: "an-v03", subject: "analysis", topic: "การตีความ", prompt: "“แม้โครงการจะดำเนินการได้ตามกำหนดเวลา แต่ผลการประเมินพบว่าประชาชนบางกลุ่มยังเข้าไม่ถึงบริการ” ข้อใดตีความได้ถูกต้อง", choices: ["โครงการประสบความสำเร็จครบทุกด้านแล้ว", "การดำเนินงานตรงเวลาไม่ได้รับประกันว่าประชาชนทุกกลุ่มจะเข้าถึงบริการ", "ประชาชนทุกกลุ่มได้รับบริการเท่าเทียมกัน", "ผลการประเมินไม่มีความจำเป็นเมื่อโครงการเสร็จตามเวลา"], answer: 1, explanation: "ข้อความแยกความสำเร็จด้านเวลาออกจากผลลัพธ์ด้านการเข้าถึงบริการ" },
  { id: "an-v04", subject: "analysis", topic: "การเรียงข้อความ", prompt: "จงเรียงข้อความให้เป็นเหตุเป็นผลมากที่สุด\n1) หน่วยงานจึงนำผลการประเมินมาปรับปรุงขั้นตอนการให้บริการ\n2) การประเมินความพึงพอใจช่วยให้ทราบปัญหาที่ผู้รับบริการพบ\n3) เมื่อปรับปรุงแล้วจึงติดตามผลอีกครั้งเพื่อดูว่าปัญหาลดลงหรือไม่\n4) ข้อมูลจากผู้รับบริการจึงเป็นประโยชน์ต่อการพัฒนางาน", choices: ["2 – 4 – 1 – 3", "1 – 2 – 3 – 4", "4 – 3 – 2 – 1", "2 – 1 – 4 – 3"], answer: 0, explanation: "เริ่มจากการประเมินเพื่อให้ได้ข้อมูล จากนั้นระบุประโยชน์ของข้อมูล นำไปปรับปรุง และติดตามผลตามลำดับ" },
  { id: "an-v05", subject: "analysis", topic: "การใช้ภาษา", prompt: "ข้อใดใช้ภาษาได้กระชับ ชัดเจน และไม่ซ้ำซ้อน", choices: ["เนื่องด้วยเพราะมีข้อจำกัดจึงทำให้ต้องเลื่อนการประชุม", "หน่วยงานได้ดำเนินการตรวจสอบข้อมูลดังกล่าวแล้ว", "จากสาเหตุที่เนื่องมาจากฝนตกจึงทำให้เกิดน้ำท่วม", "โปรดกรุณาส่งเอกสารกลับคืนมายังหน่วยงานอีกครั้ง"], answer: 1, explanation: "ข้อ 2 ใช้ถ้อยคำตรงประเด็น ส่วนตัวเลือกอื่นมีคำซ้ำซ้อน เช่น เนื่องด้วยเพราะ โปรดกรุณา และกลับคืน" },
  { id: "an-v06", subject: "analysis", topic: "การอนุมาน", prompt: "ทุกคำขอที่เอกสารครบถ้วนจะเข้าสู่ขั้นตอนพิจารณา คำขอของนิดามีเอกสารครบถ้วน ข้อใดสรุปได้แน่นอน", choices: ["คำขอของนิดาได้รับอนุมัติแล้ว", "คำขอของนิดาจะเข้าสู่ขั้นตอนพิจารณา", "นิดาไม่ต้องดำเนินการใดอีก", "คำขอของนิดาจะได้รับอนุมัติภายในวันเดียว"], answer: 1, explanation: "ข้อมูลรองรับเพียงว่าคำขอเข้าสู่ขั้นตอนพิจารณา ไม่ได้ระบุผลการพิจารณาหรือระยะเวลา" },
  { id: "an-v07", subject: "analysis", topic: "ความสัมพันธ์ของเหตุและผล", prompt: "หน่วยงานกำหนดให้แจ้งผลการพิจารณาผ่านระบบข้อความอัตโนมัติ หลังเริ่มใช้ระบบ จำนวนผู้มาติดตามสถานะที่สำนักงานลดลง ข้อใดเป็นข้อสรุปที่สมเหตุสมผลที่สุด", choices: ["ระบบข้อความเป็นสาเหตุเดียวที่ทำให้ประชาชนไม่มาติดต่อ", "การแจ้งสถานะอาจช่วยลดความจำเป็นในการเดินทางมาติดตามผล", "ประชาชนไม่สนใจผลการพิจารณาอีกต่อไป", "จำนวนคำขอของหน่วยงานลดลงแน่นอน"], answer: 1, explanation: "ข้อมูลบ่งชี้ความสัมพันธ์ที่เป็นไปได้ระหว่างการแจ้งสถานะกับการลดการมาติดตาม แต่ยังไม่พิสูจน์ว่าเป็นสาเหตุเดียว" },
  { id: "an-v08", subject: "analysis", topic: "การเลือกข้อความ", prompt: "หากต้องเขียนประกาศให้ประชาชนทราบเรื่องการเปลี่ยนเวลาทำการ ข้อใดเหมาะสมที่สุด", choices: ["หน่วยงานอาจเปลี่ยนเวลาในบางวันตามความเหมาะสม", "แจ้งให้ทราบโดยทั่วกันว่าเวลาทำการเปลี่ยนแปลงแล้ว", "ตั้งแต่วันที่ 1 สิงหาคม หน่วยงานเปิดให้บริการเวลา 08.30–16.30 น. ในวันราชการ", "ผู้มาติดต่อควรสอบถามเวลาทำการด้วยตนเองทุกครั้ง"], answer: 2, explanation: "ประกาศที่ดีควรระบุวันเริ่มใช้และช่วงเวลาให้บริการอย่างชัดเจน" },
  { id: "an-v09", subject: "analysis", topic: "การตีความข้อความ", prompt: "“การเปิดเผยข้อมูลภาครัฐควรดำเนินการภายใต้กฎหมาย โดยคำนึงถึงประโยชน์สาธารณะและการคุ้มครองข้อมูลส่วนบุคคล” ข้อใดสอดคล้องกับข้อความ", choices: ["ข้อมูลของรัฐทุกประเภทต้องเปิดเผยโดยไม่มีข้อยกเว้น", "การคุ้มครองข้อมูลส่วนบุคคลทำให้เปิดเผยข้อมูลไม่ได้ทุกกรณี", "การเปิดเผยข้อมูลต้องสมดุลระหว่างประโยชน์สาธารณะกับสิทธิส่วนบุคคล", "หน่วยงานสามารถเปิดเผยข้อมูลได้ตามความสะดวก"], answer: 2, explanation: "ข้อความเน้นการเปิดเผยข้อมูลตามกรอบกฎหมาย พร้อมคำนึงถึงประโยชน์สาธารณะและสิทธิส่วนบุคคล" },
  { id: "an-v10", subject: "analysis", topic: "การสรุปเหตุผล", prompt: "ผู้สมัครทุกคนต้องยื่นใบสมัครภายในกำหนดเวลา ผู้สมัครที่ยื่นล่าช้าจะไม่ได้รับการพิจารณา เอกสารของปรีชายื่นหลังพ้นกำหนด ข้อใดถูกต้อง", choices: ["ปรีชาจะได้รับการพิจารณาเป็นกรณีพิเศษ", "ปรีชาไม่ได้รับการพิจารณาตามเงื่อนไขที่กำหนด", "ปรีชามีคุณสมบัติไม่ครบทุกด้าน", "ปรีชาไม่เคยสมัครสอบ"], answer: 1, explanation: "ข้อเท็จจริงระบุว่ายื่นหลังพ้นกำหนด และเงื่อนไขระบุว่าผู้ยื่นล่าช้าไม่ได้รับการพิจารณา" },

  // การคิดวิเคราะห์เชิงนามธรรม
  { id: "an-a01", subject: "analysis", topic: "อุปมาอุปไมย", prompt: "แพทย์ : โรงพยาบาล มีความสัมพันธ์เช่นเดียวกับครู : ข้อใด", choices: ["หนังสือ", "โรงเรียน", "นักเรียน", "กระดาน"], answer: 1, explanation: "แพทย์ปฏิบัติงานในโรงพยาบาล เช่นเดียวกับครูปฏิบัติงานในโรงเรียน" },
  { id: "an-a02", subject: "analysis", topic: "อุปมาอุปไมย", prompt: "เข็มทิศ : ทิศทาง มีความสัมพันธ์เช่นเดียวกับนาฬิกา : ข้อใด", choices: ["เวลา", "ระยะทาง", "อุณหภูมิ", "น้ำหนัก"], answer: 0, explanation: "เข็มทิศใช้บอกทิศทาง ส่วนนาฬิกาใช้บอกเวลา" },
  { id: "an-a03", subject: "analysis", topic: "อนุกรมตัวอักษร", prompt: "จงหาตัวอักษรถัดไป: A, C, F, J, O, ...", choices: ["S", "T", "U", "V"], answer: 2, explanation: "ตำแหน่งตัวอักษรเพิ่มทีละ 2, 3, 4, 5 ดังนั้นครั้งถัดไปเพิ่ม 6 จาก O เป็น U" },
  { id: "an-a04", subject: "analysis", topic: "อนุกรมสัญลักษณ์", prompt: "จงหาสัญลักษณ์ถัดไป: ▲, ■, ▲▲, ■■, ▲▲▲, ...", choices: ["▲▲▲▲", "■■■", "▲■■", "■■■■"], answer: 1, explanation: "สัญลักษณ์สลับรูปสามเหลี่ยมและสี่เหลี่ยม โดยจำนวนเพิ่มขึ้นทีละหนึ่ง จึงเป็นสี่เหลี่ยม 3 รูป" },
  { id: "an-a05", subject: "analysis", topic: "ตรรกศาสตร์", prompt: "กำหนดให้ทุก A เป็น B และไม่มี B คนใดเป็น C ข้อใดเป็นจริงแน่นอน", choices: ["A บางคนเป็น C", "ไม่มี A คนใดเป็น C", "C ทุกคนเป็น A", "B ทุกคนเป็น A"], answer: 1, explanation: "เมื่อ A ทั้งหมดอยู่ในกลุ่ม B และ B ไม่มีสมาชิกที่เป็น C จึงไม่มี A คนใดเป็น C" },
  { id: "an-a06", subject: "analysis", topic: "ความสัมพันธ์ของลำดับ", prompt: "จงหาจำนวนถัดไป: 2, 5, 11, 23, 47, ...", choices: ["93", "94", "95", "96"], answer: 2, explanation: "แต่ละจำนวนคูณ 2 แล้วบวก 1: 2→5→11→23→47 ดังนั้น 47×2+1 = 95" },
  { id: "an-a07", subject: "analysis", topic: "การจัดกลุ่ม", prompt: "ข้อใดแตกต่างจากพวกมากที่สุด", choices: ["มกราคม", "มีนาคม", "พฤษภาคม", "มิถุนายน"], answer: 3, explanation: "สามเดือนแรกมี 31 วัน ส่วนเดือนมิถุนายนมี 30 วัน" },
  { id: "an-a08", subject: "analysis", topic: "การเปรียบเทียบเงื่อนไข", prompt: "กำหนดให้ P มากกว่า Q, Q มากกว่า R และ S น้อยกว่า R ข้อใดเรียงจากมากไปน้อยถูกต้อง", choices: ["P > Q > R > S", "Q > P > S > R", "P > R > Q > S", "S > R > Q > P"], answer: 0, explanation: "จากเงื่อนไข P>Q>R และ R>S จึงได้ P>Q>R>S" },
  { id: "an-a09", subject: "analysis", topic: "การหาข้อสรุป", prompt: "ถ้าวันนี้เป็นวันพุธ อีก 45 วันจะตรงกับวันใด", choices: ["วันพฤหัสบดี", "วันศุกร์", "วันเสาร์", "วันอาทิตย์"], answer: 2, explanation: "45 หาร 7 เหลือเศษ 3 นับจากวันพุธไป 3 วัน คือวันเสาร์" },
  { id: "an-a10", subject: "analysis", topic: "ความสัมพันธ์เชิงเหตุผล", prompt: "กำหนดว่า “ถ้าระบบขัดข้อง เจ้าหน้าที่จะเปิดช่องทางสำรอง” ขณะนี้เจ้าหน้าที่เปิดช่องทางสำรอง ข้อใดสรุปได้ถูกต้องที่สุด", choices: ["ระบบขัดข้องแน่นอน", "ระบบไม่ขัดข้องแน่นอน", "ยังสรุปไม่ได้ว่าระบบขัดข้องหรือไม่ เพราะอาจเปิดช่องทางสำรองด้วยเหตุอื่น", "เจ้าหน้าที่ละเลยระบบหลัก"], answer: 2, explanation: "เงื่อนไขให้ผลเมื่อระบบขัดข้อง แต่การพบผลไม่ได้ยืนยันว่ามีสาเหตุเดียว จึงย้อนสรุปไม่ได้" },

  // การคิดวิเคราะห์เชิงปริมาณ
  { id: "an-q01", subject: "analysis", topic: "ร้อยละ", prompt: "งบประมาณ 240,000 บาท ถูกใช้ไป 35% เหลืองบประมาณเท่าใด", choices: ["144,000 บาท", "150,000 บาท", "156,000 บาท", "168,000 บาท"], answer: 2, explanation: "ใช้ไป 84,000 บาท คงเหลือ 240,000−84,000 = 156,000 บาท" },
  { id: "an-q02", subject: "analysis", topic: "ค่าเฉลี่ย", prompt: "คะแนน 5 ครั้งคือ 12, 15, 18, 20 และ 25 ค่าเฉลี่ยเท่ากับเท่าใด", choices: ["16", "18", "19", "20"], answer: 1, explanation: "ผลรวม 90 หาร 5 ได้ค่าเฉลี่ย 18" },
  { id: "an-q03", subject: "analysis", topic: "อัตราส่วน", prompt: "จำนวนเจ้าหน้าที่ชายต่อหญิงเป็น 3:5 หากมีเจ้าหน้าที่รวม 64 คน จะมีเจ้าหน้าที่หญิงกี่คน", choices: ["24 คน", "32 คน", "40 คน", "48 คน"], answer: 2, explanation: "รวมส่วน 8 ส่วน หนึ่งส่วนเท่ากับ 64÷8=8 คน เพศหญิงมี 5 ส่วน คือ 40 คน" },
  { id: "an-q04", subject: "analysis", topic: "อนุกรมตัวเลข", prompt: "จงหาจำนวนถัดไป: 4, 9, 16, 25, 36, ...", choices: ["42", "45", "49", "64"], answer: 2, explanation: "เป็นกำลังสองของ 2, 3, 4, 5, 6 ดังนั้นจำนวนถัดไปคือ 7² = 49" },
  { id: "an-q05", subject: "analysis", topic: "การเปรียบเทียบข้อมูล", prompt: "หน่วยงาน A ให้บริการ 120, 150 และ 180 รายใน 3 เดือน ส่วนหน่วยงาน B ให้บริการ 140, 145 และ 165 ราย หน่วยงานใดมีจำนวนเฉลี่ยต่อเดือนมากกว่า", choices: ["หน่วยงาน A", "หน่วยงาน B", "เท่ากัน", "ข้อมูลไม่เพียงพอ"], answer: 2, explanation: "A เฉลี่ย (120+150+180)÷3 = 150 ราย และ B เฉลี่ย (140+145+165)÷3 = 150 ราย จึงมีค่าเฉลี่ยเท่ากัน" },
  { id: "an-q06", subject: "analysis", topic: "อัตราเร็ว", prompt: "รถเดินทาง 180 กิโลเมตรในเวลา 3 ชั่วโมง โดยใช้ความเร็วเฉลี่ยเท่าเดิม หากเดินทาง 5 ชั่วโมงจะได้ระยะทางเท่าใด", choices: ["240 กิโลเมตร", "270 กิโลเมตร", "300 กิโลเมตร", "360 กิโลเมตร"], answer: 2, explanation: "ความเร็วเฉลี่ย 180÷3 = 60 กม./ชม. ใน 5 ชั่วโมงเดินทางได้ 60×5 = 300 กิโลเมตร" },
  { id: "an-q07", subject: "analysis", topic: "กำไรและขาดทุน", prompt: "ซื้อสินค้า 1,200 บาท ขาย 1,380 บาท ได้กำไรกี่เปอร์เซ็นต์ของต้นทุน", choices: ["10%", "12%", "15%", "18%"], answer: 2, explanation: "กำไร 180 บาท คิดเป็น 180÷1,200×100 = 15%" },
  { id: "an-q08", subject: "analysis", topic: "การทำงานร่วมกัน", prompt: "เจ้าหน้าที่ 6 คนทำงานเสร็จใน 8 วัน หากทุกคนทำงานได้เท่ากัน เจ้าหน้าที่ 12 คนจะใช้เวลากี่วัน", choices: ["2 วัน", "4 วัน", "6 วัน", "8 วัน"], answer: 1, explanation: "ปริมาณงานเท่ากับ 6×8 = 48 คน-วัน เมื่อมี 12 คน ใช้เวลา 48÷12 = 4 วัน" },
  { id: "an-q09", subject: "analysis", topic: "การประเมินความเพียงพอของข้อมูล", prompt: "ต้องการหาค่า x จากสมการ 2x + y = 20 ข้อมูลใดเพียงพอที่จะหาค่า x ได้แน่นอน", choices: ["ทราบว่า y เป็นจำนวนบวก", "ทราบว่า y = 8", "ทราบว่า x มากกว่า 0", "ทราบว่า x และ y เป็นจำนวนเต็ม"], answer: 1, explanation: "เมื่อ y=8 จะได้ 2x=12 จึงหา x=6 ได้แน่นอน ตัวเลือกอื่นยังไม่ระบุค่าเฉพาะของ x" },
  { id: "an-q10", subject: "analysis", topic: "ข้อมูลเชิงตาราง", prompt: "หน่วยงานรับเรื่องร้องเรียน 4 เดือน: มกราคม 40 เรื่อง กุมภาพันธ์ 50 เรื่อง มีนาคม 45 เรื่อง เมษายน 65 เรื่อง เดือนใดมีจำนวนเพิ่มขึ้นจากเดือนก่อนหน้ามากที่สุด", choices: ["กุมภาพันธ์", "มีนาคม", "เมษายน", "เพิ่มขึ้นเท่ากันทุกเดือน"], answer: 2, explanation: "ก.พ. เพิ่ม 10 เรื่อง มี.ค. ลด 5 เรื่อง เม.ย. เพิ่ม 20 เรื่อง จึงเพิ่มขึ้นมากที่สุดในเดือนเมษายน" },

  // ภาษาอังกฤษ
  { id: "en-01", subject: "english", topic: "Vocabulary", prompt: "Choose the closest meaning of “efficient”.", choices: ["Working well without wasting time or resources", "Being expensive and complicated", "Taking a long time to finish", "Avoiding responsibility"], answer: 0, explanation: "Efficient means achieving results without wasting time, effort, or resources." },
  { id: "en-02", subject: "english", topic: "Vocabulary", prompt: "The word “mandatory” is closest in meaning to:", choices: ["Optional", "Required", "Unusual", "Temporary"], answer: 1, explanation: "Mandatory means required by a rule, law, or authority." },
  { id: "en-03", subject: "english", topic: "Grammar", prompt: "Each of the applicants _____ required to submit an identification document.", choices: ["are", "were", "is", "have"], answer: 2, explanation: "“Each” is singular, so it takes the singular verb “is”." },
  { id: "en-04", subject: "english", topic: "Grammar", prompt: "The report _____ by the committee before it was submitted.", choices: ["reviewed", "was reviewed", "has reviewing", "is review"], answer: 1, explanation: "The sentence is passive and refers to a completed past action: “was reviewed”." },
  { id: "en-05", subject: "english", topic: "Prepositions", prompt: "Applicants must submit the form _____ Friday.", choices: ["by", "at", "among", "during"], answer: 0, explanation: "“By Friday” means no later than Friday, which fits a submission deadline." },
  { id: "en-06", subject: "english", topic: "Sentence Completion", prompt: "The office introduced an online service _____ reduce waiting time.", choices: ["so that", "in order to", "because of", "despite"], answer: 1, explanation: "“In order to” is followed by a base verb and expresses purpose." },
  { id: "en-07", subject: "english", topic: "Error Recognition", prompt: "Choose the grammatically correct sentence.", choices: ["The information are confidential.", "The informations are confidential.", "The information is confidential.", "An information is confidential."], answer: 2, explanation: "“Information” is an uncountable noun and takes a singular verb." },
  { id: "en-08", subject: "english", topic: "Conversation", prompt: "A visitor says, “Could you tell me where the registration desk is?” Which response is the most appropriate?", choices: ["I don't know and I don't care.", "Certainly. It is next to the main entrance.", "You should not ask me.", "The registration was yesterday."], answer: 1, explanation: "The response is polite, directly answers the question, and gives a clear location." },
  { id: "en-09", subject: "english", topic: "Reading Comprehension", prompt: "Read: “The agency extended its service hours during the final week of registration because many applicants had difficulty visiting during normal office hours.” Why did the agency extend its service hours?", choices: ["To reduce the number of applicants", "Because applicants needed more convenient access", "Because the registration system had been cancelled", "To shorten the registration period"], answer: 1, explanation: "The passage directly states that applicants had difficulty visiting during normal office hours." },
  { id: "en-10", subject: "english", topic: "Reading Comprehension", prompt: "Read: “Employees are encouraged to report security incidents immediately. Early reporting allows the IT team to limit potential damage.” What is the main purpose of early reporting?", choices: ["To assign blame quickly", "To prevent all computer use", "To limit possible harm", "To delay the investigation"], answer: 2, explanation: "The second sentence explains that early reporting helps limit potential damage." },
  { id: "en-11", subject: "english", topic: "Vocabulary in Context", prompt: "In the sentence “The new policy aims to enhance public access to information,” the word “enhance” means:", choices: ["Improve", "Prevent", "Remove", "Delay"], answer: 0, explanation: "Enhance means to improve or increase the quality or value of something." },
  { id: "en-12", subject: "english", topic: "Grammar", prompt: "If the documents _____ complete, the application will be processed.", choices: ["is", "are", "was", "be"], answer: 1, explanation: "“Documents” is plural, so the correct verb is “are”." },
  { id: "en-13", subject: "english", topic: "Sentence Meaning", prompt: "Choose the sentence closest in meaning to: “Although the process is simple, applicants should read the instructions carefully.”", choices: ["The process is simple, so instructions are unnecessary.", "Applicants should read the instructions carefully despite the simple process.", "The instructions make the process difficult.", "Applicants should avoid reading the instructions."], answer: 1, explanation: "“Although” indicates contrast: even though the process is simple, careful reading is still advised." },
  { id: "en-14", subject: "english", topic: "Connectors", prompt: "The system was temporarily unavailable; _____, applicants could submit their documents in person.", choices: ["however", "therefore", "because", "unless"], answer: 0, explanation: "“However” introduces a contrasting alternative to the unavailable online system." },
  { id: "en-15", subject: "english", topic: "Reading Comprehension", prompt: "Read: “Public notices should use clear language and provide contact details so that people can understand the requirements and ask questions when necessary.” Which feature is recommended?", choices: ["Technical language only", "Omitting contact details", "Clear wording and contact information", "Providing requirements after the deadline"], answer: 2, explanation: "The passage recommends clear language and contact details to support public understanding." },

  // ความรู้และลักษณะการเป็นข้าราชการที่ดี
  { id: "gov-01", subject: "government", topic: "ระเบียบบริหารราชการแผ่นดิน", prompt: "ข้อใดสะท้อนหลักการจัดระเบียบบริหารราชการแผ่นดินได้เหมาะสมที่สุด", choices: ["หน่วยงานทุกแห่งปฏิบัติงานโดยไม่ต้องประสานกัน", "การแบ่งส่วนราชการมีวัตถุประสงค์เพื่อจัดภารกิจและความรับผิดชอบให้ชัดเจน", "เจ้าหน้าที่สามารถใช้อำนาจแทนหน่วยงานอื่นได้เสมอ", "การสั่งการไม่จำเป็นต้องอยู่ภายใต้กฎหมาย"], answer: 1, explanation: "การจัดระเบียบบริหารราชการช่วยกำหนดภารกิจ อำนาจหน้าที่ และความรับผิดชอบของส่วนราชการให้ชัดเจน ภายใต้กฎหมาย" },
  { id: "gov-02", subject: "government", topic: "ระเบียบบริหารราชการแผ่นดิน", prompt: "เมื่อได้รับมอบหมายงานจากผู้บังคับบัญชา เจ้าหน้าที่ควรดำเนินการอย่างไร", choices: ["ปฏิบัติตามคำสั่งทุกกรณีแม้ขัดกฎหมาย", "ตรวจสอบขอบเขตหน้าที่และดำเนินการตามกฎหมาย ระเบียบ และคำสั่งที่ชอบด้วยกฎหมาย", "มอบหมายต่อให้บุคคลภายนอกโดยไม่แจ้ง", "งดดำเนินการจนกว่าจะมีคำสั่งซ้ำ"], answer: 1, explanation: "การปฏิบัติราชการต้องอยู่ภายในอำนาจหน้าที่และเป็นไปตามกฎหมาย ระเบียบ และคำสั่งที่ชอบด้วยกฎหมาย" },
  { id: "gov-03", subject: "government", topic: "หลักการบริหารกิจการบ้านเมืองที่ดี", prompt: "หลักการบริหารกิจการบ้านเมืองที่ดีให้ความสำคัญกับผลลัพธ์ใดเป็นสำคัญ", choices: ["ประโยชน์สุขของประชาชน", "จำนวนเอกสารที่ผลิตได้", "ความสะดวกของหน่วยงานเพียงด้านเดียว", "การเพิ่มลำดับชั้นการอนุมัติ"], answer: 0, explanation: "หลักการดังกล่าวมุ่งให้การบริหารราชการเกิดประโยชน์สุขแก่ประชาชนและมีประสิทธิภาพ" },
  { id: "gov-04", subject: "government", topic: "หลักการบริหารกิจการบ้านเมืองที่ดี", prompt: "หน่วยงานต้องการลดขั้นตอนบริการโดยไม่ลดความถูกต้อง ควรเริ่มจากข้อใด", choices: ["ยกเลิกการตรวจสอบทั้งหมด", "วิเคราะห์กระบวนงานและตัดขั้นตอนที่ไม่จำเป็นโดยยังคงการควบคุมที่จำเป็น", "เพิ่มเอกสารเพื่อให้ตรวจสอบง่ายขึ้น", "ให้ผู้รับบริการติดต่อเจ้าหน้าที่หลายฝ่าย"], answer: 1, explanation: "การปรับปรุงกระบวนงานควรลดขั้นตอนที่ไม่จำเป็น พร้อมรักษาความถูกต้องและการตรวจสอบได้" },
  { id: "gov-05", subject: "government", topic: "วิธีปฏิบัติราชการทางปกครอง", prompt: "ก่อนออกคำสั่งทางปกครองที่อาจกระทบสิทธิของคู่กรณี หน่วยงานควรคำนึงถึงหลักใด", choices: ["ให้คู่กรณีไม่มีโอกาสชี้แจง", "เปิดโอกาสให้คู่กรณีทราบข้อเท็จจริงและโต้แย้งแสดงพยานหลักฐานตามหลักเกณฑ์", "ออกคำสั่งก่อนแล้วจึงแจ้งเหตุผลภายหลังทุกกรณี", "ใช้ข้อมูลจากบุคคลที่ไม่เกี่ยวข้องเป็นข้อยุติ"], answer: 1, explanation: "หลักรับฟังคู่กรณีเป็นส่วนสำคัญของความเป็นธรรมในกระบวนการทางปกครอง โดยเป็นไปตามเงื่อนไขและข้อยกเว้นของกฎหมาย" },
  { id: "gov-06", subject: "government", topic: "วิธีปฏิบัติราชการทางปกครอง", prompt: "คำสั่งทางปกครองที่ทำเป็นหนังสือโดยทั่วไปควรมีลักษณะอย่างไร", choices: ["ไม่ต้องระบุเหตุผลใด ๆ", "ระบุข้อเท็จจริงและเหตุผลที่เกี่ยวข้องตามที่กฎหมายกำหนด", "ใช้เหตุผลส่วนตัวของผู้สั่งเป็นหลัก", "ไม่จำเป็นต้องแจ้งสิทธิของผู้ได้รับผลกระทบ"], answer: 1, explanation: "การให้เหตุผลช่วยให้ผู้รับคำสั่งเข้าใจที่มาและสามารถใช้สิทธิของตนได้ ทั้งนี้ต้องเป็นไปตามข้อกำหนดและข้อยกเว้นตามกฎหมาย" },
  { id: "gov-07", subject: "government", topic: "วิธีปฏิบัติราชการทางปกครอง", prompt: "เจ้าหน้าที่ผู้พิจารณาเรื่องมีเหตุอันอาจทำให้เกิดความไม่เป็นกลาง ควรดำเนินการอย่างไร", choices: ["พิจารณาต่อโดยไม่แจ้งผู้ใด", "เปิดเผยเหตุและปฏิบัติตามหลักเกณฑ์เรื่องการคัดค้านหรือการถอนตัวตามกฎหมาย", "เร่งออกคำสั่งเพื่อให้เรื่องเสร็จ", "ให้ผู้มีส่วนได้เสียร่วมลงมติ"], answer: 1, explanation: "กระบวนการทางปกครองต้องคำนึงถึงความเป็นกลางของเจ้าหน้าที่และดำเนินการตามหลักเกณฑ์การคัดค้านหรือถอนตัว" },
  { id: "gov-08", subject: "government", topic: "หน้าที่และความรับผิดในการปฏิบัติหน้าที่ราชการ", prompt: "เจ้าหน้าที่พบว่าตนทำข้อมูลราชการผิดพลาดและอาจกระทบต่อประชาชน ควรทำอย่างไร", choices: ["ปกปิดเพื่อรักษาภาพลักษณ์", "แจ้งผู้บังคับบัญชา ตรวจสอบข้อเท็จจริง และเร่งแก้ไขตามหน้าที่", "ลบหลักฐานทั้งหมด", "รอให้ประชาชนร้องเรียนก่อน"], answer: 1, explanation: "เจ้าหน้าที่ควรรับผิดชอบต่อข้อผิดพลาด แจ้งผู้เกี่ยวข้องและแก้ไขอย่างโปร่งใสตามขั้นตอน" },
  { id: "gov-09", subject: "government", topic: "หน้าที่และความรับผิดในการปฏิบัติหน้าที่ราชการ", prompt: "ข้อใดเป็นการใช้ทรัพย์สินของทางราชการอย่างเหมาะสม", choices: ["นำไปใช้ส่วนตัวเป็นประจำโดยไม่ขออนุญาต", "ใช้เพื่อประโยชน์ราชการตามวัตถุประสงค์และระเบียบที่กำหนด", "ให้บุคคลภายนอกยืมโดยไม่บันทึก", "ใช้ทรัพย์สินราชการเพื่อประโยชน์ทางธุรกิจของตน"], answer: 1, explanation: "ทรัพย์สินของทางราชการต้องใช้เพื่อภารกิจของรัฐและเป็นไปตามระเบียบควบคุมดูแล" },
  { id: "gov-10", subject: "government", topic: "หน้าที่และความรับผิดในการปฏิบัติหน้าที่ราชการ", prompt: "เมื่อได้รับข้อมูลที่อาจเป็นความลับของทางราชการ เจ้าหน้าที่ควรปฏิบัติอย่างไร", choices: ["เผยแพร่ต่อสาธารณะเพื่อความสะดวก", "เก็บรักษาและใช้หรือเปิดเผยตามอำนาจหน้าที่และหลักเกณฑ์ที่เกี่ยวข้อง", "ส่งต่อให้บุคคลรู้จักเพื่อช่วยตรวจสอบ", "เก็บไว้ในอุปกรณ์ส่วนตัวโดยไม่มีมาตรการ"], answer: 1, explanation: "การเข้าถึง ใช้ และเปิดเผยข้อมูลราชการต้องอยู่ภายใต้กฎหมาย ระเบียบ และมาตรการรักษาความปลอดภัย" },
  { id: "gov-11", subject: "government", topic: "เจตคติและจริยธรรมสำหรับข้าราชการ", prompt: "ประชาชนสองรายมีคุณสมบัติตรงตามหลักเกณฑ์เดียวกัน เจ้าหน้าที่ควรให้บริการอย่างไร", choices: ["ให้บริการผู้ที่รู้จักก่อน", "ใช้หลักเกณฑ์เดียวกันอย่างเป็นธรรมและไม่เลือกปฏิบัติ", "ให้สิทธิพิเศษแก่ผู้ที่มีอิทธิพล", "พิจารณาจากความสนิทสนม"], answer: 1, explanation: "เจ้าหน้าที่ควรปฏิบัติต่อประชาชนอย่างเสมอภาค เป็นธรรม และไม่เลือกปฏิบัติโดยไม่ชอบ" },
  { id: "gov-12", subject: "government", topic: "เจตคติและจริยธรรมสำหรับข้าราชการ", prompt: "ผู้รับบริการมอบของขวัญให้เจ้าหน้าที่เพื่อหวังให้เร่งรัดคำขอ เจ้าหน้าที่ควรทำอย่างไร", choices: ["รับไว้เพื่อรักษาน้ำใจ", "ปฏิเสธและดำเนินการตามนโยบายและหลักเกณฑ์เรื่องการรับทรัพย์สิน", "รับไว้แต่ไม่บันทึก", "ให้เพื่อนร่วมงานรับแทน"], answer: 1, explanation: "การรับของขวัญเพื่อจูงใจการปฏิบัติหน้าที่เสี่ยงต่อผลประโยชน์ทับซ้อน ต้องปฏิบัติตามนโยบายและกฎหมายที่เกี่ยวข้อง" },
  { id: "gov-13", subject: "government", topic: "เจตคติและจริยธรรมสำหรับข้าราชการ", prompt: "ข้อใดแสดงถึงความซื่อสัตย์สุจริตในการปฏิบัติราชการ", choices: ["รายงานผลตามข้อเท็จจริงแม้ผลจะไม่เป็นไปตามเป้าหมาย", "ปรับตัวเลขเพื่อให้หน่วยงานดูมีผลงาน", "ละเว้นข้อมูลที่ไม่เป็นประโยชน์ต่อผู้รายงาน", "ใช้ข้อมูลภายในเพื่อประโยชน์ส่วนตัว"], answer: 0, explanation: "ความซื่อสัตย์สุจริตต้องรายงานข้อเท็จจริง ไม่บิดเบือนข้อมูลและไม่แสวงหาประโยชน์โดยมิชอบ" },
  { id: "gov-14", subject: "government", topic: "เจตคติและจริยธรรมสำหรับข้าราชการ", prompt: "เมื่อพบว่าญาติของตนเป็นผู้ยื่นข้อเสนอในกระบวนการที่ตนมีหน้าที่พิจารณา ควรทำอย่างไร", choices: ["พิจารณาให้ญาติเป็นพิเศษ", "เปิดเผยความสัมพันธ์และดำเนินการตามมาตรการป้องกันผลประโยชน์ทับซ้อน", "ไม่แจ้งใครและพิจารณาต่อ", "ขอให้ญาติถอนเรื่องโดยไม่บันทึก"], answer: 1, explanation: "การเปิดเผยส่วนได้เสียและปฏิบัติตามมาตรการช่วยรักษาความเป็นกลางและความน่าเชื่อถือของหน่วยงาน" },
  { id: "gov-15", subject: "government", topic: "หลักธรรมาภิบาล", prompt: "ข้อใดสะท้อนหลักความรับผิดชอบและตรวจสอบได้มากที่สุด", choices: ["ไม่เปิดเผยผลการดำเนินงาน", "กำหนดผู้รับผิดชอบ บันทึกเหตุผล และรายงานผลตามตัวชี้วัดที่ตรวจสอบได้", "เปลี่ยนเกณฑ์ประเมินโดยไม่แจ้ง", "ให้ผู้ปฏิบัติงานประเมินตนเองโดยไม่มีหลักฐาน"], answer: 1, explanation: "การกำหนดผู้รับผิดชอบและเก็บหลักฐานการดำเนินงานช่วยให้ตรวจสอบและรับผิดชอบต่อผลลัพธ์ได้" },
  ...analysisExtra,
  ...englishExtra,
  ...governmentExtra
];


function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return hours + ":" + minutes + ":" + rest;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "2-digit" }).format(new Date(value));
}

export default function Home() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [sessionSubject, setSessionSubject] = useState<SubjectId | "all">("all");
  const [candidateLevel, setCandidateLevel] = useState<"bachelor" | "master">("bachelor");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(SINGLE_SUBJECT_SECONDS);
  const [isPaused, setIsPaused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [confirmExit, setConfirmExit] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      let storedTheme: string | null = null;
      try {
        storedTheme = window.localStorage.getItem("pass-kph-theme");
      } catch {
        // Fall back to the operating system preference when storage is unavailable.
      }
      const initialTheme = storedTheme === "dark" || (storedTheme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
      setTheme(initialTheme);
      document.documentElement.dataset.theme = initialTheme;
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) setAttempts(JSON.parse(saved) as Attempt[]);
      } catch {
        // Start with an empty history if browser storage is unavailable.
      } finally {
        setStorageReady(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
    } catch {
      // The app remains usable when browser storage is unavailable.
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
  const totalPracticeMinutes = Math.round(attempts.reduce((sum, item) => sum + item.secondsUsed, 0) / 60);
  const activeSubject = subjects.find((subject) => subject.id === sessionSubject);
  const sessionDurationSeconds = sessionSubject === "all" ? ALL_SUBJECT_SECONDS : SINGLE_SUBJECT_SECONDS;
  const progress = sessionQuestions.length ? Math.round(((currentIndex + 1) / sessionQuestions.length) * 100) : 0;

  const finishQuiz = useCallback((remainingSeconds: number) => {
    const correct = sessionQuestions.filter((q) => answers[q.id] === q.answer).length;
    const record: Attempt = {
      id: Date.now().toString(),
      subject: sessionSubject === "all" ? "ทุกวิชา" : (subjects.find((s) => s.id === sessionSubject)?.shortName ?? "แบบฝึกหัด"),
      completedAt: new Date().toISOString(),
      correct,
      total: sessionQuestions.length,
      secondsUsed: sessionDurationSeconds - Math.max(0, remainingSeconds)
    };
    setAttempts((previous) => [record, ...previous].slice(0, 30));
    setSubmitted(true);
    setIsPaused(false);
    setConfirmSubmit(false);
  }, [answers, sessionDurationSeconds, sessionQuestions, sessionSubject]);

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
    setSecondsLeft(subjectId === "all" ? ALL_SUBJECT_SECONDS : SINGLE_SUBJECT_SECONDS);
    setIsPaused(false);
    setSubmitted(false);
    setConfirmExit(false);
    setConfirmSubmit(false);
    setShowQuiz(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function exitQuiz() {
    if (answeredCount > 0 && !submitted) {
      setConfirmExit(true);
      return;
    }
    setShowQuiz(false);
  }

  function selectAnswer(index: number) {
    if (!currentQuestion || submitted || isPaused) return;
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: index }));
  }

  function clearHistory() {
    if (!window.confirm("ลบประวัติการฝึกทั้งหมดจากอุปกรณ์นี้หรือไม่?")) return;
    setAttempts([]);
  }

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("pass-kph-theme", nextTheme);
    } catch {
      // The current session still keeps the selected theme.
    }
  }

  const themeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
      aria-pressed={theme === "dark"}
      title={theme === "dark" ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-rose-200 hover:text-rose-600"
    >
      {theme === "dark" ? <Sun size={16}/> : <Moon size={16}/>}
      <span className="hidden sm:inline">{theme === "dark" ? "โหมดสว่าง" : "โหมดมืด"}</span>
    </button>
  );

  const openPracticeSection = () => {
    setShowMobileMenu(false);
    document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" });
  };

  const percent = sessionQuestions.length ? Math.round((correctCount / sessionQuestions.length) * 100) : 0;
  const resultSections = subjects.map((subject) => {
    const sectionQuestions = sessionQuestions.filter((question) => question.subject === subject.id);
    if (!sectionQuestions.length) return null;
    const sectionCorrect = sectionQuestions.filter((question) => answers[question.id] === question.answer).length;
    const maxScore = subject.id === "analysis" ? 100 : 50;
    const score = Math.round((sectionCorrect / sectionQuestions.length) * maxScore);
    const passMark = subject.id === "analysis" ? (candidateLevel === "master" ? 65 : 60) : subject.id === "english" ? 25 : 30;
    return { id: subject.id, name: subject.shortName, correct: sectionCorrect, total: sectionQuestions.length, score, maxScore, passMark, passed: score >= passMark };
  }).filter((section): section is NonNullable<typeof section> => section !== null);
  const hasOfficialSectionScores = sessionSubject === "all" || resultSections.length === 1;
  const simulatedPass = resultSections.length > 0 && resultSections.every((section) => section.passed);
  const isLast = currentIndex === sessionQuestions.length - 1;
  const subjectProgress = (subjectId: SubjectId) => {
    const subject = subjects.find((s) => s.id === subjectId);
    const relevant = attempts.filter((item) => item.subject === subject?.shortName);
    const total = relevant.reduce((sum, item) => sum + item.total, 0);
    const correct = relevant.reduce((sum, item) => sum + item.correct, 0);
    return total ? Math.round((correct / total) * 100) : 0;
  };

  if (showQuiz && currentQuestion) {
    if (submitted) {
      return (
        <main className="min-h-screen bg-[#f6f7fb] px-4 pb-12 pt-5 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-between">
              <button onClick={() => setShowQuiz(false)} className="flex items-center gap-2 text-base font-black text-slate-900">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500 text-white"><GraduationCap size={19}/></span>
                PASS <span className="text-rose-500">ก.พ.</span>
              </button>
              <div className="flex items-center gap-2">{themeToggle}<span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500">สรุปผลการฝึก</span></div>
            </div>

            <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-8 text-white shadow-[0_24px_70px_rgba(15,23,42,0.16)] sm:px-10 sm:py-10">
              <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-rose-500/25 blur-3xl"/>
              <div className="absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl"/>
              <div className="relative">
                <div className="flex items-center gap-2 text-sm font-bold text-rose-200"><Trophy size={17}/> YOUR PRACTICE RESULT</div>
                <h1 className="mt-4 text-3xl font-black sm:text-4xl">{hasOfficialSectionScores ? (sessionSubject === "all" ? (simulatedPass ? "ผ่านเกณฑ์จำลองทุกวิชา!" : "ยังไม่ผ่านเกณฑ์ครบทุกวิชา") : (simulatedPass ? "วิชานี้ผ่านเกณฑ์จำลอง!" : "วิชานี้ยังไม่ผ่านเกณฑ์จำลอง")) : (percent >= 80 ? "ยอดเยี่ยมมาก!" : percent >= 60 ? "ทำได้ดีเลย!" : "ทุกข้อคือโอกาสพัฒนา")}</h1>
                <p className="mt-2 max-w-xl text-sm leading-7 text-slate-300">คำนวณคะแนนแยกตามสัดส่วน 100/50/50 ของภาค ก. เกณฑ์นี้เป็นการจำลองจากเกณฑ์ทางการ ไม่ใช่การรับรองผลสอบจริง</p>
                <div className="mt-7 grid grid-cols-3 gap-2 sm:max-w-xl sm:gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4"><p className="text-2xl font-black sm:text-3xl">{correctCount}/{sessionQuestions.length}</p><p className="mt-1 text-[11px] text-slate-300 sm:text-xs">ตอบถูก</p></div>
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4"><p className="text-2xl font-black text-emerald-300 sm:text-3xl">{percent}%</p><p className="mt-1 text-[11px] text-slate-300 sm:text-xs">คะแนน</p></div>
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4"><p className="text-2xl font-black sm:text-3xl">{formatTime(sessionDurationSeconds - secondsLeft)}</p><p className="mt-1 text-[11px] text-slate-300 sm:text-xs">เวลาที่ใช้</p></div>
                </div>
                {hasOfficialSectionScores && <div className="mt-6 grid gap-2 sm:grid-cols-3">
                  {resultSections.map((section) => <div key={section.id} className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4">
                    <p className="text-xs font-bold text-slate-200">{section.name}</p>
                    <p className="mt-2 text-2xl font-black">{section.score}<span className="text-sm text-slate-300">/{section.maxScore}</span></p>
                    <p className={"mt-1 text-xs font-semibold " + (section.passed ? "text-emerald-300" : "text-rose-200")}>{section.passed ? "ผ่านเกณฑ์ขั้นต่ำ" : "ยังไม่ถึงเกณฑ์"} · ต้องได้ {section.passMark}</p>
                    <p className="mt-1 text-[10px] text-slate-300">{section.correct}/{section.total} ข้อ</p>
                  </div>)}
                </div>}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button onClick={() => startQuiz(sessionSubject)} className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-sm font-black text-white transition hover:bg-rose-400"><RotateCcw size={17}/> ฝึกชุดนี้อีกครั้ง</button>
                  <button onClick={() => setShowQuiz(false)} className="rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">กลับหน้าหลัก</button>
                </div>
              </div>
            </section>

            <div className="mb-4 mt-9">
              <p className="text-[11px] font-black tracking-[.16em] text-rose-500">ANSWER REVIEW</p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">เฉลยและคำอธิบาย</h2>
              <p className="mt-1 text-sm text-slate-500">ดูให้ครบทั้งข้อที่ตอบถูกและข้อที่ควรทบทวน</p>
            </div>

            <div className="space-y-4">
              {sessionQuestions.map((question, index) => {
                const picked = answers[question.id];
                const isCorrect = picked === question.answer;
                return (
                  <article key={question.id} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.035)] sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-400">ข้อ {index + 1} · {question.topic}</span>
                      <span className={"rounded-full px-3 py-1.5 text-xs font-bold " + (isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600")}>{isCorrect ? "ตอบถูก" : picked === undefined ? "ไม่ได้ตอบ" : "ควรทบทวน"}</span>
                    </div>
                    <h3 className="mt-3 text-base font-extrabold leading-7 text-slate-900">{question.prompt}</h3>
                    <div className="mt-4 space-y-2">
                      {question.choices.map((choice, choiceIndex) => (
                        <div key={choice} className={"flex items-start gap-3 rounded-xl px-3 py-3 text-sm " + (choiceIndex === question.answer ? "bg-emerald-50 text-emerald-800" : choiceIndex === picked ? "bg-rose-50 text-rose-700" : "text-slate-500")}>
                          <span className="font-black">{String.fromCharCode(65 + choiceIndex)}.</span>
                          <span className="flex-1 leading-6">{choice}</span>
                          {choiceIndex === question.answer && <Check size={16} className="mt-0.5 shrink-0"/>}
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600"><b className="text-slate-900">ทำไมข้อนี้จึงตอบแบบนี้?</b><br/>{question.explanation}</p>
                  </article>
                );
              })}
            </div>
            <div className="mt-8 text-center"><button onClick={() => setShowQuiz(false)} className="rounded-full bg-slate-900 px-8 py-3.5 text-sm font-black text-white transition hover:bg-rose-500">กลับไปหน้าหลัก <ArrowRight className="ml-1 inline" size={16}/></button></div>
          </div>
        </main>
      );
    }

    return (
      <main className="min-h-screen bg-[#f6f7fb] px-3 pb-8 pt-4 sm:px-6 sm:pt-6">
        <div className="mx-auto max-w-6xl">
          <header className="flex items-center justify-between gap-3">
            <button onClick={exitQuiz} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:text-rose-600 sm:px-4"><ChevronLeft size={17}/> ออกจากชุดฝึก</button>
            <div className="flex items-center gap-2">{themeToggle}<span className="hidden items-center gap-2 text-sm font-black text-slate-900 sm:inline-flex"><span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-500 text-white"><GraduationCap size={17}/></span> PASS <span className="text-rose-500">ก.พ.</span></span></div>
          </header>

          <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section className="min-w-0 rounded-[1.75rem] border border-slate-100 bg-white p-5 shadow-[0_10px_40px_rgba(15,23,42,0.045)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black tracking-[.16em] text-rose-500">PRACTICE MODE</p>
                  <h1 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">ตั้งใจทีละข้อ ไปทีละขั้น</h1>
                  <p className="mt-1 text-xs text-slate-400">{sessionSubject === "all" ? "ชุดฝึกรวมทุกวิชา" : activeSubject?.shortName}</p>
                </div>
                <div className={"flex items-center gap-2 rounded-2xl px-3 py-2 font-mono text-lg font-black " + (secondsLeft <= 60 ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-700")}>
                  <Timer size={18}/>{formatTime(secondsLeft)}
                  <button onClick={() => setIsPaused(!isPaused)} aria-label={isPaused ? "เล่นต่อ" : "พักเวลา"} className="ml-1 rounded-lg p-1.5 transition hover:bg-white/80">{isPaused ? <Play size={16}/> : <Pause size={16}/>}</button>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-xs font-bold text-slate-500"><span>ข้อ {currentIndex + 1} จาก {sessionQuestions.length}</span><span>ตอบแล้ว {answeredCount}/{sessionQuestions.length}</span></div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-300" style={{ width: progress + "%" }}/></div>

              {isPaused && <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"><Pause size={16}/> พักเวลาอยู่ กดปุ่มเล่นเพื่อทำข้อสอบต่อ</div>}

              <div className="mt-8">
                <span className="inline-flex rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600">{currentQuestion.topic}</span>
                <h2 className="mt-4 text-lg font-black leading-8 text-slate-900 sm:text-2xl sm:leading-10">{currentQuestion.prompt}</h2>
                <p className="mt-2 text-xs text-slate-400">เลือกคำตอบที่ถูกต้องที่สุดเพียง 1 ข้อ</p>
              </div>

              <div className="mt-6 space-y-3">
                {currentQuestion.choices.map((choice, index) => {
                  const selected = answers[currentQuestion.id] === index;
                  return (
                    <button key={choice} disabled={isPaused} onClick={() => selectAnswer(index)} className={"group flex min-h-[60px] w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition sm:gap-4 sm:p-4 " + (selected ? "border-rose-300 bg-rose-50 ring-2 ring-rose-100" : "border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/40") + (isPaused ? " opacity-60" : "")}>
                      <span className={"grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-black " + (selected ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-rose-100 group-hover:text-rose-600")}>{String.fromCharCode(65 + index)}</span>
                      <span className="flex-1 text-sm font-semibold leading-6 text-slate-700">{choice}</span>
                      {selected && <CheckCircle2 className="shrink-0 text-rose-500" size={19}/>}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between gap-2 border-t border-slate-100 pt-5">
                <button onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))} disabled={currentIndex === 0} className="inline-flex items-center gap-1 rounded-full px-3 py-3 text-sm font-bold text-slate-500 transition hover:bg-slate-50 disabled:opacity-30 sm:px-4"><ChevronLeft size={17}/> ก่อนหน้า</button>
                {isLast
                  ? <button onClick={() => setConfirmSubmit(true)} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-rose-100 transition hover:bg-rose-600 sm:px-7">ส่งคำตอบ <Check size={17}/></button>
                  : <button onClick={() => setCurrentIndex((value) => Math.min(sessionQuestions.length - 1, value + 1))} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-500 sm:px-7">ข้อต่อไป <ChevronRight size={17}/></button>}
              </div>
            </section>

            <aside className="space-y-4">
              <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_10px_40px_rgba(15,23,42,0.04)]">
                <div className="flex items-center justify-between"><h2 className="font-black text-slate-900">แผนผังข้อสอบ</h2><span className="text-xs text-slate-400">{answeredCount}/{sessionQuestions.length}</span></div>
                <p className="mt-1 text-xs leading-5 text-slate-400">แตะหมายเลขเพื่อกลับไปยังข้อที่ต้องการ</p>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {sessionQuestions.map((question, index) => {
                    const current = index === currentIndex;
                    const done = answers[question.id] !== undefined;
                    return <button key={question.id} onClick={() => setCurrentIndex(index)} aria-label={"ไปข้อ " + (index + 1)} className={"grid aspect-square place-items-center rounded-xl text-sm font-black transition " + (current ? "bg-rose-500 text-white shadow-md shadow-rose-100" : done ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-500 hover:bg-slate-200")}>{index + 1}</button>;
                  })}
                </div>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded bg-rose-500"/><span>ข้อปัจจุบัน</span></div>
                  <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded bg-rose-100"/><span>ตอบแล้ว</span></div>
                  <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded bg-slate-100"/><span>ยังไม่ได้ตอบ</span></div>
                </div>
              </section>
              <section className="rounded-3xl bg-slate-950 p-5 text-white">
                <div className="flex items-center gap-2 text-rose-200"><Clock3 size={16}/><span className="text-xs font-bold">คำแนะนำ</span></div>
                <p className="mt-3 text-sm font-bold leading-6">ทำอย่างใจเย็น อ่านโจทย์ให้ครบก่อนเลือกคำตอบ</p>
                <p className="mt-2 text-xs leading-6 text-slate-300">คุณสามารถย้อนกลับมาแก้คำตอบได้ก่อนกดส่ง</p>
              </section>
            </aside>
          </div>
        </div>

        {(confirmExit || confirmSubmit) && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm" role="presentation">
            <section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500">{confirmExit ? <X size={22}/> : <CheckCircle2 size={22}/>}</span>
              <h2 className="mt-4 text-lg font-black text-slate-900">{confirmExit ? "ออกจากชุดฝึกนี้หรือไม่?" : "ส่งคำตอบเลยไหม?"}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{confirmExit ? "คำตอบที่ทำไว้ในชุดนี้จะไม่ถูกบันทึกเป็นประวัติการฝึก" : (sessionQuestions.length - answeredCount) + " ข้อยังไม่ได้ตอบ คุณสามารถกลับไปตรวจอีกครั้ง หรือส่งคำตอบเท่าที่ทำไว้ได้เลย"}</p>
              <div className="mt-6 flex gap-2">
                <button onClick={() => { setConfirmExit(false); setConfirmSubmit(false); }} className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">ทำต่อ</button>
                <button onClick={() => { if (confirmExit) { setShowQuiz(false); setConfirmExit(false); } else finishQuiz(secondsLeft); }} className="flex-1 rounded-full bg-rose-500 px-4 py-3 text-sm font-black text-white hover:bg-rose-600">{confirmExit ? "ออกจากชุดฝึก" : "ยืนยันส่ง"}</button>
              </div>
            </section>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200/70"><GraduationCap size={22}/></span>
            <span><b className="block text-lg font-black tracking-tight">PASS <span className="text-rose-500">ก.พ.</span></b><small className="block text-[10px] font-semibold tracking-wide text-slate-400">YOUR EXAM COMPANION</small></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-bold text-slate-500 md:flex">
            <a className="transition hover:text-rose-500" href="#practice">คลังข้อสอบ</a>
            <a className="transition hover:text-rose-500" href="#progress">คะแนนของฉัน</a>
            <a className="transition hover:text-rose-500" href="#how">วิธีใช้งาน</a>
          </nav>
          <div className="flex items-center gap-2">{themeToggle}<button onClick={openPracticeSection} className="hidden items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-black text-white transition hover:bg-rose-500 md:inline-flex">เริ่มฝึกเลย <ArrowRight size={16}/></button></div>
          <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="rounded-xl p-2 text-slate-600 hover:bg-rose-50 md:hidden" aria-label="เปิดเมนู">{showMobileMenu ? <X/> : <Menu/>}</button>
        </div>
        {showMobileMenu && <nav className="grid gap-1 border-t border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-600 md:hidden"><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#practice" onClick={() => setShowMobileMenu(false)}>คลังข้อสอบ</a><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#progress" onClick={() => setShowMobileMenu(false)}>คะแนนของฉัน</a><a className="rounded-xl px-3 py-3 hover:bg-rose-50" href="#how" onClick={() => setShowMobileMenu(false)}>วิธีใช้งาน</a></nav>}
      </header>

      <section className="relative isolate overflow-hidden">
        <div className="absolute -right-36 -top-28 -z-10 h-96 w-96 rounded-full bg-rose-200/70 blur-3xl"/>
        <div className="absolute -left-40 top-52 -z-10 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl"/>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-11 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-xs font-black text-rose-600 shadow-sm"><Sparkles size={14}/> พื้นที่ฝึกสอบสำหรับคนมีเป้าหมาย</span>
            <h1 className="mt-6 text-[2.55rem] font-black leading-[1.13] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.8rem]">เตรียมสอบ ก.พ.<br/>ให้เป็นเรื่องที่<br/><span className="bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">เริ่มได้ทุกวัน</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">ฝึกครบ 3 วิชาตามหลักสูตรภาค ก. พร้อมจับเวลา เฉลย และประเมินคะแนนแยกรายวิชาตามเกณฑ์ผ่าน</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => startQuiz("all")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-rose-600">เริ่มชุดฝึกทุกวิชา <ArrowRight size={17}/></button>
              <button onClick={openPracticeSection} className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-slate-700 transition hover:border-rose-200 hover:text-rose-600">เลือกวิชาที่ต้องการ</button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-slate-500"><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> มีเฉลยทุกข้อ</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> ฝึกได้โดยไม่ต้องสมัคร</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/> รองรับมือถือ</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-gradient-to-br from-rose-200 via-orange-100 to-violet-200"/>
            <section className="relative overflow-hidden rounded-[1.8rem] border border-white bg-white p-5 shadow-[0_26px_80px_rgba(50,40,80,0.12)] sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-black tracking-[.18em] text-rose-500">YOUR STUDY SPACE</p><h2 className="mt-2 text-xl font-black text-slate-900 sm:text-2xl">วันนี้เริ่มจากตรงไหนดี?</h2><p className="mt-1 text-xs text-slate-400">เลือกสิ่งที่อยากฝึกได้เลย</p></div>
                <span className="rounded-2xl bg-rose-50 p-3 text-rose-500"><Target size={22}/></span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#fff3f6] p-4"><div className="flex items-center gap-2 text-rose-600"><BookOpen size={15}/><span className="text-[11px] font-bold">ชุดฝึกที่ทำแล้ว</span></div><p className="mt-2 text-3xl font-black text-slate-950">{attempts.length}</p><p className="mt-0.5 text-[10px] text-slate-400">ครั้งที่บันทึกไว้</p></div>
                <div className="rounded-2xl bg-[#f0f7ff] p-4"><div className="flex items-center gap-2 text-sky-700"><Award size={15}/><span className="text-[11px] font-bold">คะแนนเฉลี่ย</span></div><p className="mt-2 text-3xl font-black text-slate-950">{overallTotal ? averagePercent + "%" : "—"}</p><p className="mt-0.5 text-[10px] text-slate-400">{overallTotal ? "จากคำตอบทั้งหมด" : "เริ่มฝึกเพื่อดูคะแนน"}</p></div>
              </div>
              <div className="mt-6 flex items-center justify-between"><b className="text-sm font-black text-slate-900">เริ่มฝึกตามวิชาสอบจริง</b><span className="text-[11px] font-semibold text-slate-400">3 วิชา</span></div>
              <label className="mt-4 block text-xs font-bold text-slate-600" htmlFor="candidate-level">ระดับวุฒิที่ใช้คำนวณเกณฑ์ผ่าน</label>
              <select id="candidate-level" value={candidateLevel} onChange={(event) => setCandidateLevel(event.target.value as "bachelor" | "master")} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700">
                <option value="bachelor">ต่ำกว่าปริญญาตรี / ปริญญาตรี</option>
                <option value="master">ปริญญาโท</option>
              </select>
              <p className="mt-1 text-[10px] leading-5 text-slate-400">คิดวิเคราะห์: 60% (ป.ตรี/ต่ำกว่า) หรือ 65% (ป.โท) · อังกฤษ 50% · ข้าราชการที่ดี 60%</p>
              <div className="mt-3 space-y-2">
                {subjects.map((subject) => { const Icon = subject.icon; return (
                  <button key={subject.id} onClick={() => startQuiz(subject.id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left transition hover:border-rose-200 hover:bg-rose-50/40">
                    <span className={"grid h-10 w-10 place-items-center rounded-xl " + subject.soft + " " + subject.color}><Icon size={19}/></span>
                    <span className="min-w-0 flex-1"><b className="block text-sm font-extrabold text-slate-800">{subject.shortName}</b><small className="block truncate text-[10px] text-slate-400">{subject.description}</small></span>
                    <ChevronRight size={17} className="text-slate-300"/>
                  </button>
                ); })}
              </div>
              <p className="mt-4 text-center text-[10px] text-slate-400">คลังโจทย์สร้างใหม่ตามกรอบหลักสูตร ก.พ. ไม่ใช่ข้อสอบจริง</p>
            </section>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-slate-100 px-4 py-5 sm:px-6 lg:px-8">
          <div className="px-2 text-center sm:px-5"><p className="text-lg font-black text-slate-900 sm:text-2xl">3 วิชา</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">วิชาตามหลักสูตรภาค ก.</p></div>
          <div className="px-2 text-center sm:px-5"><p className="text-lg font-black text-slate-900 sm:text-2xl">300 ข้อ</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">ในคลังฝึก PASS</p></div>
          <div className="px-2 text-center sm:px-5"><p className="text-lg font-black text-slate-900 sm:text-2xl">3 ชั่วโมง</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">เวลาฝึกจำลอง (PASS กำหนด)</p></div>
        </div>
      </section>

      <section id="practice" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-[10px] font-black tracking-[.2em] text-rose-500">PRACTICE LIBRARY</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">เลือกวิชาที่อยากฝึก</h2><p className="mt-2 text-sm text-slate-500">คิดวิเคราะห์ · ภาษาอังกฤษ · ความรู้และลักษณะการเป็นข้าราชการที่ดี</p></div>
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500">3 วิชาตามหลักสูตรภาค ก.</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const Icon = subject.icon;
              const count = questions.filter((q) => q.subject === subject.id).length;
              const progressValue = subjectProgress(subject.id);
              return (
                <article key={subject.id} className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_24px_rgba(15,23,42,0.035)] transition duration-200 hover:-translate-y-1 hover:border-rose-200 hover:shadow-[0_18px_44px_rgba(244,63,117,0.10)] sm:p-6">
                  <div className="flex items-start justify-between"><span className={"grid h-12 w-12 place-items-center rounded-2xl " + subject.soft + " " + subject.color}><Icon size={23}/></span><span className="rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-400">{count} ข้อ</span></div>
                  <h3 className="mt-5 text-lg font-black text-slate-900">{subject.name}</h3><p className="mt-1 min-h-12 text-xs leading-6 text-slate-500">{subject.description}</p>
                  <div className="mt-5"><div className="mb-2 flex justify-between text-[10px] font-bold text-slate-400"><span>คะแนนสะสม</span><span>{progressValue ? progressValue + "%" : "ยังไม่มีคะแนน"}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500" style={{ width: progressValue + "%" }}/></div></div>
                  <button onClick={() => startQuiz(subject.id)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-3 text-xs font-black text-slate-700 transition group-hover:border-rose-500 group-hover:bg-rose-500 group-hover:text-white">เริ่มฝึกวิชานี้ <ArrowRight size={15}/></button>
                </article>
              );
            })}
          </div>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:p-7">
            <div><span className="inline-flex items-center gap-2 text-xs font-bold text-rose-200"><Sparkles size={14}/> READY FOR A CHALLENGE?</span><p className="mt-2 text-lg font-black">ลองชุดฝึกจำลองภาค ก. ครบทุกวิชา</p><p className="mt-1 text-xs leading-6 text-slate-300">ฝึก 300 ข้อใน 3 ชั่วโมง พร้อมเฉลยและประเมินเกณฑ์รายวิชา พร้อมดูเฉลยทุกข้อหลังส่งคำตอบ</p></div>
            <button onClick={() => startQuiz("all")} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-rose-500 px-6 py-3.5 text-sm font-black text-white transition hover:bg-rose-400">เริ่มชุดฝึกรวม <ArrowRight size={16}/></button>
          </div>
        </div>
      </section>

      <section id="progress" className="scroll-mt-24 border-y border-slate-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-black tracking-[.2em] text-rose-500">MY PROGRESS</p><h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl">ความก้าวหน้าของฉัน</h2><p className="mt-2 text-sm text-slate-500">ดูพัฒนาการจากทุกครั้งที่ได้ลงมือฝึก</p></div><span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500"><History size={14}/> บันทึกในอุปกรณ์นี้</span></div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-[#fff4f7] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-rose-500 shadow-sm"><BookOpen size={19}/></span><p className="mt-4 text-3xl font-black text-slate-950">{attempts.length}</p><p className="mt-1 text-xs font-semibold text-slate-500">ชุดฝึกที่ทำเสร็จ</p></div>
            <div className="rounded-3xl bg-[#f0f7ff] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sky-600 shadow-sm"><Target size={19}/></span><p className="mt-4 text-3xl font-black text-slate-950">{overallTotal ? averagePercent + "%" : "—"}</p><p className="mt-1 text-xs font-semibold text-slate-500">อัตราตอบถูกโดยรวม</p></div>
            <div className="rounded-3xl bg-[#f2fbf6] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-emerald-600 shadow-sm"><Clock3 size={19}/></span><p className="mt-4 text-3xl font-black text-slate-950">{totalPracticeMinutes}</p><p className="mt-1 text-xs font-semibold text-slate-500">นาทีที่ใช้ฝึกทั้งหมด</p></div>
          </div>
          <div className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-black text-slate-900">ประวัติการฝึกล่าสุด</h3><p className="mt-1 text-xs text-slate-400">เก็บผลล่าสุดไม่เกิน 30 ชุด</p></div>{attempts.length > 0 && <button onClick={clearHistory} className="text-xs font-bold text-slate-400 underline decoration-slate-200 underline-offset-4 transition hover:text-rose-500">ล้างประวัติ</button>}</div>
            {attempts.length === 0 ? (
              <div className="py-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-400"><BookOpen size={25}/></span><p className="mt-4 font-bold text-slate-700">ยังไม่มีประวัติการฝึก</p><p className="mt-1 text-xs text-slate-400">ทำแบบฝึกชุดแรก แล้วคะแนนจะปรากฏที่นี่</p><button onClick={() => startQuiz("all")} className="mt-5 rounded-full bg-rose-500 px-5 py-3 text-xs font-black text-white transition hover:bg-rose-600">เริ่มฝึกชุดแรก</button></div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">{attempts.slice(0, 8).map((attempt) => { const itemPercent = Math.round((attempt.correct / attempt.total) * 100); return <div key={attempt.id} className="flex items-center gap-3 py-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-500"><Award size={18}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{attempt.subject}</p><p className="mt-1 text-[11px] text-slate-400">{formatDate(attempt.completedAt)} · {attempt.correct}/{attempt.total} ข้อ · {formatTime(attempt.secondsUsed)}</p></div><span className={"rounded-xl px-3 py-2 text-sm font-black " + (itemPercent >= 80 ? "bg-emerald-50 text-emerald-700" : itemPercent >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-600")}>{itemPercent}%</span></div>; })}</div>
            )}
          </div>
          <p className="mt-4 text-center text-[10px] leading-6 text-slate-400">ประวัติการฝึกเก็บในเบราว์เซอร์ของอุปกรณ์นี้เท่านั้น ยังไม่ซิงก์ข้ามอุปกรณ์หรือบัญชีผู้ใช้</p>
        </div>
      </section>

      <section id="how" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-black tracking-[.2em] text-rose-500">HOW TO USE</p><h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl">เริ่มฝึกได้ใน 3 ขั้นตอน</h2><p className="mt-2 text-sm leading-7 text-slate-500">ไม่ต้องสมัครสมาชิก ไม่ต้องตั้งค่าให้ยุ่งยาก</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[{n:"01",title:"เลือกวิชาที่อยากฝึก",desc:"เริ่มจากวิชาที่อยากพัฒนา หรือเลือกชุดรวมทุกวิชา",icon:BookOpen},{n:"02",title:"ทำข้อสอบตามเวลา",desc:"เลือกคำตอบ ย้อนกลับมาแก้ไขได้ก่อนส่งคำตอบ",icon:Clock3},{n:"03",title:"ดูคะแนนและเฉลย",desc:"รู้คะแนนของตัวเอง พร้อมอ่านคำอธิบายทุกข้อ",icon:CheckCircle2}].map((item) => { const Icon = item.icon; return <div key={item.n} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_5px_24px_rgba(15,23,42,0.035)]"><div className="flex items-center justify-between"><b className="text-3xl font-black text-rose-200">{item.n}</b><Icon className="text-rose-500" size={22}/></div><h3 className="mt-5 font-black text-slate-900">{item.title}</h3><p className="mt-2 text-sm leading-7 text-slate-500">{item.desc}</p></div>; })}
          </div>
        </div>
      </section>

      <section className="px-4 pb-14 sm:px-6">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 px-6 py-10 text-center text-white shadow-xl shadow-rose-100 sm:px-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><GraduationCap size={25}/></span>
          <h2 className="mt-4 text-2xl font-black sm:text-3xl">เริ่มวันนี้ เก่งขึ้นได้ทุกวัน</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-white/90">ไม่จำเป็นต้องพร้อมที่สุด แค่เริ่มฝึกอย่างสม่ำเสมอ ก็เข้าใกล้เป้าหมายขึ้นอีกนิด</p>
          <button onClick={() => startQuiz("all")} className="mt-6 rounded-full bg-white px-7 py-3.5 text-sm font-black text-rose-600 shadow-lg transition hover:-translate-y-0.5">เริ่มฝึกทำข้อสอบ <ArrowRight className="ml-1 inline" size={16}/></button>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:text-left sm:px-6 lg:px-8"><div className="font-black">PASS <span className="text-rose-500">ก.พ.</span></div><p className="text-[11px] text-slate-400">แพลตฟอร์มอิสระ ไม่ใช่เว็บไซต์ทางการของสำนักงาน ก.พ.</p><p className="text-[11px] text-slate-400">© 2026 PASS ก.พ.</p></div>
        <p className="mx-auto mt-3 max-w-7xl px-4 text-center text-[10px] leading-5 text-slate-400 sm:px-6 lg:px-8">ข้อสอบฝึกทั้งหมดจัดทำขึ้นใหม่โดย PASS ก.พ. อิงกรอบหลักสูตรสาธารณะของสำนักงาน ก.พ. ไม่ใช่ข้อสอบจริงหรือข้อสอบที่สำนักงาน ก.พ. รับรอง และจำนวนข้อ/เวลาฝึกเป็นรูปแบบจำลองของ PASS</p>
      </footer>
    </main>
  );
}
