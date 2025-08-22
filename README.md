# Telecom Web System (CyberSecurityProject)

מערכת ווב בסיסית לחברת תקשורת (VoIP) עם API לניהול חבילות, לקוחות ומנויים, כולל התחברות JWT. נבנתה עם Node.js + Express + Prisma + SQLite (ניתן להחליף ל-MySQL).

## Quick start

1. התקינו חבילות
```bash
npm install
```
2. צרו קובץ `.env`
```bash
cp .env.example .env
```
3. הפעלת Prisma (מסד נתונים SQLite)
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```
4. הרצת שרת הפיתוח
```bash
npm run dev
```

API יאזין בברירת המחדל ל-`http://localhost:3000`.

### מעבר ל-MySQL (אופציונלי)
- עדכנו את `DATABASE_URL` בפורמט MySQL בקובץ `.env`.
- החליפו את ספק ה-`provider` בקובץ `prisma/schema.prisma` ל-`mysql` והריצו `npx prisma migrate dev`.

## Scripts
- `npm run dev` – שרת פיתוח עם טעינה חמה
- `npm run build` – קומפילציה ל-JS בתיקיית `dist`
- `npm start` – הרצת הקוד המקמפל
- `npm run seed` – מילוי נתוני דמו

## אבטחה
- סיסמאות נשמרות עם `bcrypt`.
- אימות מבוסס JWT (אפשר לקבל טוקן ב-Header או בעוגייה מאובטחת).
