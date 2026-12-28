# Koi Niwa · บ่อปลาคาร์ป

![บ่อปลาคาร์ปในฤดูซากุระ](public/og.jpg)

**เล่นได้ที่ [koi-niwa.rito555za.workers.dev](https://koi-niwa.rito555za.workers.dev)**

บ่อปลาคาร์ปในสวนญี่ปุ่นที่เปิดเล่นได้ในเบราว์เซอร์ ให้อาหารปลา เปลี่ยนฤดูกาล ฟังเพลง หรือเปิดทิ้งไว้เฉยๆ ก็ได้ ใช้ได้ทั้งภาษาไทยและอังกฤษ ไม่ต้องสมัครสมาชิก ข้อมูลอยู่ในเครื่องของผู้เล่นเท่านั้น

_An interactive Japanese koi pond for the browser, in Thai and English. [English below](#english)._

## เริ่มใช้งาน

ต้องมี Node.js 22.12 ขึ้นไป

```bash
npm install
npm run dev
```

| คำสั่ง                                 | ใช้ทำอะไร                                        |
| ------------------------------------ | ----------------------------------------------- |
| `npm run dev`                        | เปิดเว็บระหว่างแก้โค้ด                               |
| `npm run build`                      | ตรวจ type แล้วสร้างไฟล์สำหรับขึ้นเว็บใน `dist/`        |
| `npm run lint` / `npm run format`    | ตรวจกฎของโค้ด / จัดรูปแบบโค้ด                       |
| `npm test`                           | ทดสอบกฎของบ่อ การบันทึกข้อมูล อากาศ และคำแปล         |
| `npm run test:e2e`                   | เปิดเว็บที่ build แล้วลองใช้จริงทุกเมนู รวมถึงตอนการ์ดจอล่ม |
| `npm run test:visual`                | เทียบภาพ 16 ฉากกับภาพต้นแบบ                        |
| `npm run test:leaks`                 | หา memory leak ทั้งในหน่วยความจำ การ์ดจอ และเสียง    |
| `npm run dev` แล้วเปิด `/tests/bench/` | วัดความลื่นและเวลาที่การ์ดจอใช้ในแต่ละขั้น                |

ครั้งแรกที่รันชุดทดสอบในเบราว์เซอร์ ให้สั่ง `npx playwright install chromium` ก่อน

## ขึ้นเว็บ

**Cloudflare (แนะนำ)**: ใน Cloudflare dashboard ไปที่ Workers & Pages แล้วสร้างโปรเจกต์จาก repo นี้ ตั้ง build command เป็น `npm run build` และ deploy command เป็น `npx wrangler deploy` หลังจากนั้นทุกครั้งที่ push เข้า `main` เว็บจะอัปเดตเอง หรือจะขึ้นจากเครื่องตัวเองด้วย `npx wrangler login` แล้ว `npm run deploy` ก็ได้

**Vercel**: นำเข้า repo นี้ได้เลย ค่าทั้งหมดอยู่ใน `vercel.json` แล้ว

ถ้าย้ายไปใช้ที่อยู่อื่น ให้แก้ `VITE_SITE_URL` ใน `.env` เพื่อให้รูปขึ้นตอนแชร์ลิงก์

## โครงสร้าง

```
src/
├─ app/        เปิดบ่อ วนลูป รับคำสั่งจากหน้าจอ กู้คืนการ์ดจอ
├─ domain/     กฎของบ่อ: ปลา สัตว์ อากาศ สมุดสะสม (ไม่รู้จักหน้าจอหรือ WebGL)
├─ scenes/     รูปทรงของสวน แต่ละฤดู และตัวสัตว์
├─ engine/     WebGL: shader ผิวน้ำ เงา และตัวดูแลทรัพยากรการ์ดจอ
├─ services/   เสียง การบันทึกข้อมูล อากาศจริง วอลเปเปอร์
├─ ui/         เมนูและหน้าจอ (React) พร้อมคำแปล
└─ shared/     คณิตศาสตร์ที่ใช้ร่วมกัน
tests/         unit, e2e, visual, leaks, bench
```

รายละเอียดการออกแบบและวิธีเพิ่มฤดู เพลง หรือภาษา อยู่ใน [docs/architecture.md](docs/architecture.md)

## ข้อมูลและความเป็นส่วนตัว

ชื่อปลา การเติบโต สมุดสะสม และการตั้งค่าอยู่ใน localStorage ของเบราว์เซอร์นั้น ย้ายเครื่องได้ด้วยปุ่ม “บันทึกเป็นไฟล์” และ “นำเข้าจากไฟล์” ในเมนูตั้งค่า เว็บติดต่อภายนอกที่เดียวคือ [Open-Meteo](https://open-meteo.com/) และเฉพาะเมื่อผู้เล่นเปิดใช้อากาศจริง โดยส่งไปแค่พิกัดของเมืองที่เลือก

---

## English

A koi pond in a Japanese garden. Feed the fish, change the season, tune the radio, or just leave it open. Everything is drawn and played live by code: there are no image or sound files.

Needs Node.js 22.12 or newer:

```bash
npm install
npm run dev
```

- **Checks:** `npm run lint`, `npm test`, `npm run test:e2e`, `npm run test:visual`, `npm run test:leaks`. Run `npx playwright install chromium` once before the browser tests.
- **Performance:** `npm run dev`, then open `/tests/bench/`.
- **Deploy to Cloudflare:** create a Workers project from this repository with build command `npm run build` and deploy command `npx wrangler deploy`. Vercel works too; its settings are in `vercel.json`.
- **Link previews:** `VITE_SITE_URL` in `.env` must match the public address.
- **Open in English:** add `?lang=en` to the address.
- **Design notes:** [docs/architecture.md](docs/architecture.md).
