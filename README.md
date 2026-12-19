# CRUD + curl practice lab

Kiçik Node.js/Express REST API və HTML/CSS/JavaScript interfeysi. HTTP metodlarını, status kodlarını, header-ləri, JSON body-ləri və API davranışını `curl` ilə məşq etmək üçün hazırlanıb.

## 1. Lokal başladın

Node.js 18+ quraşdırın, layihə qovluğunda terminal açın:

```bash
npm install
npm start
```

Brauzerdə `http://localhost:3000` açın. API health check:

```bash
curl -i http://localhost:3000/api/health
```

## 2. curl əmrləri

Windows PowerShell-də `curl` alias qarışıqlığından qaçmaq üçün `curl.exe` istifadə edin. Aşağıdakı nümunələrdə `BASE` ünvanını deploy etdiyiniz URL ilə əvəz edin.

### READ — bütün resurslar

```bash
curl.exe -i https://YOUR-APP.onrender.com/api/items
```

### CREATE — yeni resurs

```bash
curl.exe -i -X POST https://YOUR-APP.onrender.com/api/items -H "Content-Type: application/json" -d "{\"name\":\"Test laptop\",\"description\":\"First API record\",\"price\":1250}"
```

Cavab `201 Created` olmalıdır. JSON cavabındakı `id` dəyərini növbəti əmrlərdə istifadə edin.

### READ — bir resurs

```bash
curl.exe -i https://YOUR-APP.onrender.com/api/items/PASTE_ID_HERE
```

### UPDATE — bütün editable sahələri dəyişmək (PUT)

```bash
curl.exe -i -X PUT https://YOUR-APP.onrender.com/api/items/PASTE_ID_HERE -H "Content-Type: application/json" -d "{\"name\":\"Updated laptop\",\"description\":\"Updated using PUT\",\"price\":1399}"
```

### PARTIAL UPDATE — yalnız bir sahəni dəyişmək (PATCH)

```bash
curl.exe -i -X PATCH https://YOUR-APP.onrender.com/api/items/PASTE_ID_HERE -H "Content-Type: application/json" -d "{\"price\":1499}"
```

### DELETE — resursu silmək

```bash
curl.exe -i -X DELETE https://YOUR-APP.onrender.com/api/items/PASTE_ID_HERE
```

### Search/filter

```bash
curl.exe -i "https://YOUR-APP.onrender.com/api/items?q=laptop"
```

### Error handling testləri

Yanlış JSON formatı:

```bash
curl.exe -i -X POST https://YOUR-APP.onrender.com/api/items -H "Content-Type: application/json" -d "{bad-json}"
```

Validation xətası:

```bash
curl.exe -i -X POST https://YOUR-APP.onrender.com/api/items -H "Content-Type: application/json" -d "{\"name\":\"A\",\"description\":\"bad input\",\"price\":-5}"
```

Mövcud olmayan ID:

```bash
curl.exe -i https://YOUR-APP.onrender.com/api/items/not-a-real-id
```

Məşq zamanı `-i` status code və response header-ləri, `-v` isə request/connection detallarını göstərir.

## 3. Render-ə deploy

1. Layihəni GitHub repository-yə push edin.
2. Render hesabında **New → Web Service** seçin və repository-ni qoşun.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Deploy bitəndən sonra Render-in verdiyi `https://...onrender.com` URL-ni götürün.
5. `https://YOUR-APP.onrender.com/api/health` ünvanını yoxlayın.

**Vacib:** Bu nümunə məlumatları `data.json` faylında saxlayır. Render-in standart lokal fayl sistemi redeploy/restart zamanı davamlı yaddaş kimi zəmanətli deyil. Davamlı data lazımdırsa Render Persistent Disk və ya PostgreSQL qoşun. Təlim datası üçün isə yenidən başlama zamanı sıfırlanma problem olmaya bilər.

## 4. HTTP metodları və gözlənilən status kodları

| Method | Endpoint | Məqsəd | Uğurlu status |
|---|---|---|---|
| GET | `/api/items` | Bütün resurslar | 200 |
| GET | `/api/items/:id` | Bir resurs | 200 |
| POST | `/api/items` | Yeni resurs | 201 |
| PUT | `/api/items/:id` | Tam yeniləmə | 200 |
| PATCH | `/api/items/:id` | Qismən yeniləmə | 200 |
| DELETE | `/api/items/:id` | Silmək | 200 |

Digər cavablar: `400` validation/JSON xətası, `404` resurs tapılmadı, `415` uyğun olmayan Content-Type.

## 5. AppSec / HTB üçün məşq ideyaları

- `curl -i` və `curl -v` nəticələrində status line və header-ləri fərqləndirin.
- `Content-Type` header-ini çıxarıb və ya dəyişib cavabı müşahidə edin.
- Yanlış JSON, boş sahələr, uzun string, mənfi qiymət və yanlış data type göndərin.
- Mövcud olmayan ID-lərlə `404` davranışını yoxlayın.
- `GET` üçün query parameter-lərini URL-encode edərək yoxlayın.
- Burp Suite-də eyni request-ləri tutub Repeater ilə dəyişdirin.
- `OPTIONS` və dəstəklənən metodları araşdırın.

Bu layihə başlanğıc üçün normal CRUD API-dir; qəsdən zəifliklər əlavə edilməyib. Yalnız öz deploy etdiyiniz bu lab-da və icazəli mühitlərdə test aparın. HTB CWES üçün bu, HTTP/API praktikasına kömək edir, lakin sertifikatın bütün mövzularını əhatə etmir.
