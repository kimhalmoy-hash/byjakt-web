# Byjakt: Muldvarpen – testversjon

Sosialt bløffespill i fire storbyer. Testlenke: https://kimhalmoy-hash.github.io/byjakt-web/

- Solo mot KI eller Online mot andre (romkode, invitasjonslenke ?rom=KODE, åpne rom / hurtigspill).
- Valgfritt spillernavn (lagres på enheten).
- Online-server: Cloudflare Worker + Durable Objects (WebSockets), https://byjakt-online.kimhalmoy-6c0526.workers.dev. Verten kjører simuleringen; serveren videresender meldinger.
