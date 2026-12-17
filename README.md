# PASS ก.พ. 🍒

แพลตฟอร์มฝึกทำข้อสอบเพื่อเตรียมสอบภาค ก. ก.พ. (MVP)

## สถานะ
โครงการเริ่มต้นสำหรับพัฒนาเว็บแอปแบบ responsive และ PWA-ready

## แผน MVP
- หน้าแนะนำแพลตฟอร์ม
- คลังข้อสอบแยกหมวดวิชา
- ระบบทำข้อสอบและจับเวลา
- ตรวจคำตอบและแสดงคำอธิบาย
- บันทึกผลคะแนนและหัวข้อที่ควรทบทวน
- ระบบสมาชิกและแพ็กเกจ (เปิดใช้เมื่อเชื่อม backend/payment จริง)
- ระบบจัดการเนื้อหาสำหรับผู้ดูแล

## เทคโนโลยี
- Next.js App Router
- TypeScript
- Tailwind CSS
- ออกแบบให้รองรับ Progressive Web App ในระยะถัดไป

## เริ่มต้นพัฒนา
```bash
npm install
npm run dev
```

เปิด http://localhost:3000

## หมายเหตุ
ตอนนี้ยังไม่มีระบบสมาชิก ฐานข้อมูล การชำระเงิน หรือ AI API ที่เชื่อมต่อจริง ห้ามนำข้อมูลลับหรือ API keys มาใส่ใน source code

ข้อสอบและคำอธิบายต้องเป็นเนื้อหาที่จัดทำขึ้นเองหรือได้รับอนุญาตให้ใช้งาน

## เปิดใช้งาน AI Code Review

Workflow `.github/workflows/chatgpt-review.yml` จะทำงานเมื่อเปิดหรืออัปเดต Pull Request

ก่อนใช้งาน ให้เพิ่ม Secret ใน GitHub:
1. ไปที่ **Settings → Secrets and variables → Actions**
2. เลือก **New repository secret**
3. ตั้งชื่อ `OPENAI_API_KEY` และใส่ API key จากบัญชี OpenAI ที่มีสิทธิ์ใช้งาน API

ห้ามใส่ API key ลงในไฟล์โค้ดหรือ commit ลง Repository โดยตรง การเรียกใช้งาน CodeReviewer อาจมีค่าใช้จ่าย API ตามการใช้งานจริง
