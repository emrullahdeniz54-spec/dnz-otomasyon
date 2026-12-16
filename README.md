# DNZ otomasyon

Claude'dan bağımsız çalışan otomatik işler (GitHub Actions, ücretsiz):

- **Garanti dolar kuru** – iş günleri 09:00 ve 15:00'te kur.doviz.com'dan Garanti BBVA satış kurunu okur, sitedeki fiyat hesaplayıcının kurunu ve `kur.txt` dosyasını günceller (Excel kuru buradan okur).
- **Üye onayı ve müşteri ekranı** – 15 dakikada bir: panelde telefonu kayıtlı (davet edilmiş) kişi siteye üye olduysa üyeliğini onaylar ve cari ekstresini müşteri ekranına koyar.

Gizli bilgi bu depoda yoktur; Wix API anahtarı GitHub "Secrets" içinde `WIX_API_KEY` adıyla saklanır. Loglarda müşteri adı veya tutar yazmaz.
