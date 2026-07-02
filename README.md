# MAYOQ — Ilm Yo'li Kundaligi (React versiyasi)

Bu loyiha asl HTML/CSS/JavaScript kodidan **React + Vite** ga to'liq o'girib chiqilgan.
Endi **to'liq responsive** (telefon, planshet, kompyuter) va barcha ma'lumotlar
(belgilangan/o'chirilgan kitoblar, yangi qo'shilgan ustoz va kitoblar) brauzerning
`localStorage`'ida saqlanadi — saytdan chiqib, qayta kirganingizda hammasi joyida turadi.

## O'rnatish va ishga tushirish

```bash
npm install
npm run dev
```

Keyin brauzerda ko'rsatilgan manzilni (odatda `http://localhost:5173`) oching.

## Production uchun build qilish

```bash
npm run build
npm run preview
```

`npm run build` buyrug'i `dist/` papkasida statik fayllarni yaratadi — ularni istalgan hosting
(Vercel, Netlify, GitHub Pages, oddiy server va h.k.) ga joylashtirishingiz mumkin.

## Loyiha tuzilishi

```
src/
  data.js          — barcha ma'lumotlar (ustozlar, kitoblar, tafsirlar, shayxlar, mamlakatlar, hikmatlar)
  components.jsx    — qayta ishlatiladigan kichik komponentlar (kartalar, modal va h.k.)
  App.jsx           — asosiy ilova: state, navigatsiya, qidiruv, modal boshqaruvi
  main.jsx          — React kirish nuqtasi
  index.css         — asl dizayn (o'zgarishsiz ko'chirilgan)
index.html
```

## Funksiyalar (asl saytdagi kabi)

- Bosh sahifa — statistikalar va tasodifiy hikmat
- Audio darslar — ustozlar ro'yxati, ochiladigan darsliklar, progress foizi
- Yangi ustoz / yangi darslik / YouTube-Telegram havolalarini qo'shish
- Kutubxona — turlar bo'yicha filtrlanadigan kitoblar, yangi kitob qo'shish
- Tafsir kitoblari ro'yxati
- Arab shayxlari ro'yxati
- Sayohat indeksi — borilgan mamlakatlarni belgilash
- Tugatilgan — barcha bajarilgan ishlar bo'yicha hisobot va bekor qilish imkoniyati
- Qidiruv — barcha bo'limlar bo'yicha real vaqtda qidirish
- Barcha "bajarildi" holatlari, shuningdek yangi qo'shilgan ustoz/kitob/darsliklar va
  tahrirlangan YouTube/Telegram havolalari brauzerning `localStorage`'ida saqlanadi —
  telefondan saytni yopib qayta ochsangiz ham hammasi saqlanib qoladi.
- Sayt to'liq **responsive**: telefonda yon menyu (sidebar) hamburger tugma orqali ochiladi,
  kartalar va jadvallar ekran o'lchamiga moslashadi.

> Eslatma: ma'lumotlar shu brauzerning o'zida (localStorage) saqlanadi. Agar boshqa
> qurilma yoki boshqa brauzerdan kirsangiz, ma'lumotlar ko'rinmaydi — chunki bu server
> emas, faqat brauzer xotirasi. Brauzer keshini/ma'lumotlarini tozalasangiz ham
> saqlangan holatlar o'chib ketadi.
