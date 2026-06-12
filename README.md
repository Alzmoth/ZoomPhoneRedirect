# ilk kullanım talimatları
npm install
npx expo start
sırayla yapın ve çalıştırın
ilk kullanım için 
`zoomphonecall://` URI şemasının, cihazda kurulu Zoom uygulamasını **seçim
ekranı olmadan** açıp numarayı otomatik aramasını test eden tek ekranlık bir
Expo (React Native + TypeScript) uygulaması.

## Ne yapar?

- **Zoom ile Ara** → `zoomphonecall://+905551234567` açar. Zoom kuruluysa,
  uygulama bu şemanın tek sahibi olduğu için Android seçim ekranı (chooser)
  çıkarmadan doğrudan Zoom'u açar.
- **Telefon ile Ara (tel:)** → `tel:+905551234567` açar. `tel:` şemasını birden
  fazla uygulama (telefon, WhatsApp, Skype vb.) desteklediği için karşılaştırma
  amacıyla genelde seçim ekranı gösterir. Eski/yanıltıcı davranışı görmek için.
- Alttaki **log alanı** her denemeyi ve oluşan hatayı zaman damgasıyla yazar.

## Neden `canOpenURL` kullanılmıyor?

Android 11+ (API 30) **package visibility** kısıtlaması yüzünden, manifest'te
`<queries>` tanımlanmadıkça `Linking.canOpenURL('zoomphonecall://...')` **false**
dönebilir — Zoom kurulu olsa bile. Bu bizi yanıltır. Bu yüzden kod doğrudan
`Linking.openURL(url)` çağırıp hatayı `try/catch` ile yakalar:

- Başarılı → "zoomphonecall:// tetiklendi"
- Hata (ör. Zoom kurulu değil) → "Zoom açılamadı — uygulama kurulu ve oturum
  açık mı?"

## Çalıştırma

> ⚠️ **Gerçek cihazda test edin.** Emülatörde Zoom kurulu olmadığı için
> `zoomphonecall://` her zaman hata verir. Test için **Zoom uygulaması kurulu ve
> oturum açılmış (login olmuş) fiziksel bir Android cihaz** gerekir.

1. Bağımlılıkları kurun:
   ```bash
   npm install
   ```
2. Android cihazı USB ile bağlayın (USB debugging açık olmalı) ve gerçek cihaza
   derleyip kurun:
   ```bash
   npx expo run:android
   ```
   Bu komut native Android projesini oluşturur, derler ve bağlı cihaza yükler.

   > Not: `npx expo start` + Expo Go ile **çalışmaz**, çünkü custom scheme'leri
   > test etmek için native build (`run:android`) gerekir.

3. Cihazda numarayı girip **Zoom ile Ara**'ya basın. Zoom doğrudan açılıp
   numarayı aramaya hazır hale gelmeli; seçim ekranı çıkmamalı.

## İleride `canOpenURL` lazım olursa — `<queries>` notu

`app.json` JSON olduğu için yorum satırı kabul etmez. `Linking.canOpenURL`
kullanmaya karar verirseniz, aşağıdaki `<queries>` bloğunu Android manifest'e
eklemeniz gerekir. Bunu `app.json` içine bir Expo config plugin'i ya da
`expo-build-properties` ile, veya `android/app/src/main/AndroidManifest.xml`
dosyasına manuel olarak ekleyin:

```xml
<!-- AndroidManifest.xml — <manifest> kök elemanının altına, <application>'ın dışına -->
<!--
<queries>
    <intent>
        <action android:name="android.intent.action.VIEW" />
        <data android:scheme="zoomphonecall" />
    </intent>
    <intent>
        <action android:name="android.intent.action.DIAL" />
        <data android:scheme="tel" />
    </intent>
</queries>
-->
```

Bu blok eklendiğinde `canOpenURL('zoomphonecall://...')` ve
`canOpenURL('tel:...')` Android 11+'da doğru sonuç döner. Şu an kullanılmıyor,
ama lazım olursa hazır.

## Native Android (Kotlin) karşılığı

Aynı arama mantığının saf native Android (Kotlin) hâli. React Native'deki
`Linking.openURL` + `try/catch` mantığının birebir karşılığı: `Intent` oluştur,
`startActivity` ile başlat, hata olursa yakala. Burada da bilerek
`canOpenURL`/`resolveActivity` öncesi kontrol **yok** — doğrudan deniyoruz,
`ActivityNotFoundException` ile sonucu anlıyoruz.

```kotlin
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.widget.Toast

// Zoom ile ara: zoomphonecall://<numara>
fun callWithZoom(number: String) {
    val url = "zoomphonecall://$number"   // örn. zoomphonecall://+905551234567
    try {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
        // intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        startActivity(intent)
        // Başarılı → "zoomphonecall:// tetiklendi"
    } catch (e: ActivityNotFoundException) {
        // Zoom kurulu değilse / şemayı karşılayan uygulama yoksa buraya düşer
        Toast.makeText(
            this,
            "Zoom açılamadı — uygulama kurulu ve oturum açık mı?",
            Toast.LENGTH_LONG
        ).show()
    }
}

// Karşılaştırma için: tel:<numara> (genelde seçim ekranı çıkarır)
fun callWithTel(number: String) {
    val url = "tel:$number"
    try {
        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    } catch (e: ActivityNotFoundException) {
        Toast.makeText(this, "tel:// açılamadı", Toast.LENGTH_LONG).show()
    }
}
```

> Not: `tel:` ile gerçek aramayı **otomatik başlatmak** istersen
> `Intent.ACTION_CALL` + `CALL_PHONE` izni gerekir; `ACTION_VIEW`/`ACTION_DIAL`
> sadece çeviriciyi numarayla açar. `zoomphonecall://` için ek izin gerekmez,
> şemayı Zoom'un kendisi karşılar.
