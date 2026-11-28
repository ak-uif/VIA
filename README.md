# VIA

VIA həkim görüşləri arasındakı müalicə planını, gündəlik pasiyent qeydlərini və müalicənin gedişini izləməyi nümayiş etdirən sağlamlıq platformasının frontend prototipidir.

## Başlatmaq

`index.html` faylını brauzerdə aç. Lokal serverlə işlətmək üçün layihə qovluğunda `python -m http.server 8000` əmrini icra edib `http://localhost:8000` ünvanına keç.

## Demo ssenarisi

1. **Demo ilə daxil ol** düyməsi ilə pasiyent, həkim və ya aptek panelinə keç.
2. Həkim panelində Aylin üçün tapşırıq əlavə et. Pasiyent roluna keç, tapşırığı işarələ və gündəlik qeyd əlavə et.
3. Pet çatında hazır suallardan istifadə et və ya özün yaz. Cavablar mövzuya uyğun hazır mətnlərdən seçilir.
4. Həkim panelinə qayıt. Qeydlərə bax və **AI ilə analiz et** düyməsini sına. Təxminən 5 saniyə sonra seçilmiş pasiyent üçün hazır xülasə görünür.
5. Görüşlərdə üzbəüz və ya telefon seçimini sına. Aptekdə məhsul stokunu dəyiş. Xəritədə klinika, aptek və əməkdaş məntəqələrini seç.

Həkim qeydiyyatında klinika adı və **VIA2026** demo kodu tələb olunur. Xəritə OpenStreetMap vasitəsilə göstərilir və internet bağlantısından istifadə edir. Kuponlar pasiyent panelində tərəfdaş təklifi kimi göstərilir.

## Fayllar

- `index.html`: tətbiqin giriş faylı.
- `styles.css`: responsiv görünüş və animasiyalar. Əsas rənglər ağ, `#3ab8b4` və `#00567a`-dır.
- `app.js`: panellər, nümunə məlumatlar, demo ssenariləri və hazır çat cavabları.

Yekun loqo və pet faylları gələndə `app.js` daxilində `assets.logo` və `assets.pet` yollarını göstər. Hazır pet cavabları `replies` siyahısında dəyişdirilir.

Prototip HTML, CSS və JavaScript ilə işləyir. Backend, real autentifikasiya, AI, ağıllı saat inteqrasiyası və ödəniş yoxdur. Sessiya dəyişiklikləri səhifə yenilənəndə sıfırlanır. Məlumatlar demo üçündür.
