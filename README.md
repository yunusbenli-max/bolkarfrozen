# Bolkar Frozen (`www.bolkarfrozen.com`) — Kurumsal Web Sitesi

1994'ten bu yana faaliyet gösteren **Golden Tarımsal Üretim Pazarlama A.Ş.**'nin üretim mirası, ürün görselleri ve resmi akredite sertifikaları temel alınarak **Bolkar Frozen (`www.bolkarfrozen.com`)** yeni fabrika vizyonu için tasarlanmış 4 dilli kurumsal B2B web sitesi.

## Özellikler

- **4 Dilli Anlık Çeviri & Tam RTL Desteği**: Türkçe (`TR`), İngilizce (`EN`), Rusça (`RU`) ve Arapça (`AR` — otomatik `dir="rtl"` ve CSS mantıksal özellikleriyle tam sağdan sola düzen).
- **Gerçek Ürün Portföyü & Teknik Detay Modalları**: Groove Kesim, Parmak 7×7, Parmak 9×9, Parmak 9×18, Küp Patates ve Elma Dilim; kategori filtreleme, Fritöz / Airfryer / Fırın pişirme rehberi ve tek tıkla ürüne özel teklif formu.
- **B2B Kanal Konumlandırması (Ulusal & Global Rakip Standardı)**: Foodservice/HORECA, Perakende & Private Label (Golden/Silver/Bronze marka portföyü) ve Küresel İhracat & Soğuk Zincir Lojistik (`-18°C` FTL / 40' HC Reefer).
- **Tarladan -18°C'ye 6 Aşamalı Üretim & Kalite Kontrol**: Sözleşmeli tarım, optik ayıklama, hidro-kesim, ön kızartma, IQF şok dondurma, laboratuvar analizleri ve Gıda Güvenliği / HAK Helal / İklim politikası.
- **Resmi Akredite Sertifikalar**: FSSC 22000, ISO 9001:2015, Helal (OIC/SMIIC 1:2019 — HAK) ve Yerli Malı Belgesi (büyütülebilir lightbox + resmi PDF bağlantıları).
- **B2B SSS & Erişilebilir Teklif Formu**: Modern HTML5 `<dialog>` ve `<details>` bileşenleri, erişilebilir form doğrulama ve WhatsApp B2B hızlı erişim.

## Klasör Yapısı

```text
bolkarfrozen/
├── index.html
├── styles/
│   └── main.css
├── scripts/
│   ├── i18n.js
│   └── app.js
└── assets/
    ├── images/   # Ürün görselleri, marka logoları ve tesis görselleri
    └── certs/    # FSSC 22000, ISO 9001:2015, Helal, Yerli Malı sertifika görselleri
```

## Yayına Alma

Tamamen statik HTML/CSS/JS mimarisiyle hazırlanmıştır; ek sunucu bağımlılığı gerektirmez. `bolkarfrozen/` klasörünün içeriğini doğrudan `www.bolkarfrozen.com` barındırma (hosting / Cloudflare Pages / Firebase Hosting / Nginx) kök dizinine yükleyerek yayına alabilirsiniz.
