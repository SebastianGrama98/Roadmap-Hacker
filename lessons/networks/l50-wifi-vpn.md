---
id: l50
order: 50
title: Wi-Fi e VPN
category: B
topics: B19, B20
level: 2
minutes: 150
objectives: Scegliere banda e canale di una rete Wi-Fi | Diagnosticare un Wi-Fi lento con i comandi di Windows | Distinguere WPA2, WPA3, Personal ed Enterprise | Progettare una rete ospiti isolata | Distinguere VPN da sede a sede e per gli utenti remoti | Creare una VPN WireGuard verso il tuo server
---

Due tecnologie che portano la rete dove il cavo non arriva: il **Wi-Fi**, dentro l'edificio, e la **VPN**, da fuori. Sono tra le fonti più comuni di ticket («il Wi-Fi va lento», «la VPN non si collega») e tra i bersagli più cercati dagli attaccanti, perché una rete senza fili e un accesso remoto sono porte d'ingresso alla rete aziendale.

## Perché ti serve

In helpdesk il Wi-Fi è un classico: segnale debole, interferenze, password cambiata, telefono che non si collega. Con il lavoro da remoto, la VPN è diventata altrettanto quotidiana. Capire come funzionano ti permette di distinguere un problema del dispositivo da uno della rete, e di non scambiare una configurazione insicura per una comoda.

## Spiegazione da zero

Il **Wi-Fi** trasmette i dati via radio tra i dispositivi e un **access point** (AP), collegato con il cavo alla rete. Più access point con lo stesso nome di rete (**SSID**) coprono un edificio, e i dispositivi passano dall'uno all'altro (*roaming*).

Una **VPN** (*Virtual Private Network*) crea un **tunnel cifrato** attraverso Internet: i pacchetti della rete aziendale viaggiano dentro altri pacchetti, cifrati, come lettere dentro una busta chiusa. Per chi osserva Internet in mezzo, è solo traffico illeggibile tra due indirizzi.

## Concetti fondamentali

### Bande, standard e canali

| Banda | Pregi | Difetti |
| --- | --- | --- |
| **2,4 GHz** | arriva più lontano e attraversa meglio i muri | lenta e affollata: solo 3 canali che non si sovrappongono (1, 6, 11) |
| **5 GHz** | molti più canali, molto più veloce | portata minore |
| **6 GHz** | moltissimi canali liberi (Wi-Fi 6E e 7) | portata ancora minore, serve un dispositivo recente |

Gli standard hanno un nome tecnico e uno commerciale: 802.11n = **Wi-Fi 4**, 802.11ac = **Wi-Fi 5**, 802.11ax = **Wi-Fi 6** (6E se usa i 6 GHz), 802.11be = **Wi-Fi 7**.

Due access point vicini sullo **stesso canale** si disturbano. A 2,4 GHz si usano solo i canali 1, 6 e 11, alternandoli tra AP vicini. La potenza del segnale si misura in **dBm**, numeri negativi: −50 è ottimo, −67 è un buon minimo per chiamate e videochiamate, sotto −75 la connessione diventa instabile.

### La sicurezza del Wi-Fi

| Modalità | Come ci si autentica | Dove si usa |
| --- | --- | --- |
| **WPA2-Personal** | una password condivisa da tutti (PSK) | casa, piccoli uffici |
| **WPA3-Personal** | password condivisa, ma con uno scambio (SAE) che resiste ai tentativi offline | dove i dispositivi lo supportano |
| **WPA2/WPA3-Enterprise** | credenziali **personali** verificate da un server RADIUS (standard 802.1X) | aziende |

Con la password condivisa, quando un dipendente se ne va bisognerebbe cambiarla a tutti, e chi la conosce può leggerla a chiunque. Con l'Enterprise ognuno usa il proprio account (spesso quello di dominio): si disattiva l'account e quella persona non entra più. Inoltre: **WEP** e WPA (il primo) sono superati, **WPS** (il pulsante o PIN per collegarsi senza password) va disattivato.

La **rete ospiti** va su un SSID separato, in una VLAN separata (Lezione 48), con il firewall che consente solo Internet (Lezione 49) e con l'**isolamento dei client**, che impedisce ai dispositivi degli ospiti di vedersi tra loro.

### Diagnosticare il Wi-Fi da Windows

```cmd
netsh wlan show interfaces
netsh wlan show networks mode=bssid
netsh wlan show wlanreport
```

Il primo mostra SSID, access point (BSSID), tipo di radio, canale, velocità e segnale in percentuale; il secondo le reti visibili con i loro canali, utile per scoprire AP vicini sullo stesso canale; il terzo genera un rapporto HTML delle connessioni e disconnessioni degli ultimi giorni, perfetto per il «si scollega ogni tanto».

### Le VPN

| Tipo | Collega | Esempio |
| --- | --- | --- |
| **Da sede a sede** (*site-to-site*) | due reti intere, in modo permanente | la filiale con la sede centrale |
| **Accesso remoto** (*remote access*) | un singolo dispositivo alla rete aziendale | il portatile di chi lavora da casa |

I protocolli più diffusi: **IPsec** (spesso con IKEv2), le **VPN SSL/TLS** dei grandi produttori di firewall e **WireGuard**, moderno e molto semplice da configurare.

Con il **tunnel completo** tutto il traffico del portatile passa dall'azienda; con lo **split tunneling** passa dal tunnel solo quello destinato alle reti aziendali, il resto esce direttamente su Internet. Il primo dà più controllo, il secondo pesa meno sulla connessione aziendale.

Gli apparati VPN sono esposti su Internet per definizione: sono tra i bersagli più colpiti, e le loro vulnerabilità compaiono spesso nell'elenco di quelle sfruttate attivamente (Lezione 39). Per questo vanno **aggiornati con priorità** e protetti con la **MFA**. Un'evoluzione dell'accesso remoto è lo **ZTNA** (*Zero Trust Network Access*): invece di mettere il dispositivo «dentro la rete», dà accesso solo alle singole applicazioni autorizzate, verificando utente e dispositivo a ogni richiesta.

## Esempi pratici

La configurazione WireGuard di un server e di un client. Ognuno ha la sua **coppia di chiavi**: si scambiano solo le chiavi **pubbliche**, le private non escono mai dal proprio dispositivo (Lezione 46).

Sul server, `/etc/wireguard/wg0.conf`:

```ini
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = CHIAVE_PRIVATA_DEL_SERVER

[Peer]
PublicKey = CHIAVE_PUBBLICA_DEL_PC
AllowedIPs = 10.8.0.2/32
```

Sul client:

```ini
[Interface]
PrivateKey = CHIAVE_PRIVATA_DEL_PC
Address = 10.8.0.2/24

[Peer]
PublicKey = CHIAVE_PUBBLICA_DEL_SERVER
Endpoint = indirizzo-del-server:51820
AllowedIPs = 10.8.0.0/24
PersistentKeepalive = 25
```

`AllowedIPs` sul client decide **quale traffico** entra nel tunnel: `10.8.0.0/24` è uno split tunnel; `0.0.0.0/0` sarebbe un tunnel completo.

## Nella vita reale

::: vitareale
In un ufficio al secondo piano di un condominio, il Wi-Fi è lentissimo ogni pomeriggio. Il tecnico lancia `netsh wlan show networks mode=bssid`: sul canale 6 a 2,4 GHz ci sono undici reti dei vicini, e l'AP dell'ufficio è sullo stesso canale. L'AP supporta i 5 GHz, ma la rete era configurata solo a 2,4 «per compatibilità» con una vecchia stampante. Soluzione: i 5 GHz attivati per PC e telefoni, i 2,4 GHz lasciati per la stampante su un canale meno affollato. E nel rapporto del ticket, una riga per il futuro: alla prossima sostituzione, un AP con supporto ai 6 GHz.
:::

## Schema riassuntivo

- Bande: 2,4 GHz (portata, affollata, canali 1-6-11), 5 GHz (veloce), 6 GHz (Wi-Fi 6E/7).
- Standard: Wi-Fi 4 (n), 5 (ac), 6/6E (ax), 7 (be). Segnale in dBm: −67 buon minimo.
- Sicurezza: WPA2/WPA3-Personal (password condivisa), Enterprise con 802.1X e RADIUS (credenziali personali); niente WEP né WPS.
- Rete ospiti: SSID e VLAN separati, solo Internet, isolamento dei client.
- `netsh wlan show interfaces`, `show networks mode=bssid`, `show wlanreport`.
- VPN da sede a sede e ad accesso remoto; IPsec, SSL/TLS, WireGuard; tunnel completo o split.
- Apparati VPN: aggiornamenti prioritari e MFA; ZTNA come evoluzione.

## Esercizi guidati

::: esercizio canali | I canali dei tre AP
Tre access point vicini lavorano a 2,4 GHz. Quali canali assegni?
::: soluzione
1, 6 e 11: sono gli unici tre canali a 2,4 GHz che non si sovrappongono. Due AP sullo stesso canale o su canali adiacenti (per esempio 1 e 3) si disturbano.
::: fine

::: esercizio enterprise | Personal o Enterprise?
Un'azienda di 60 dipendenti usa un'unica password Wi-Fi da cinque anni. Cosa proporresti e perché?
::: soluzione
WPA2/WPA3-**Enterprise** con 802.1X: ogni dipendente si collega con le proprie credenziali, verificate dal server RADIUS (spesso integrato con Active Directory o Entra ID). Quando qualcuno lascia l'azienda, si disattiva il suo account e perde l'accesso, senza cambiare la password a 59 persone. Una password condivisa da cinque anni, invece, va considerata nota anche a ex dipendenti e visitatori. Per gli ospiti, una rete separata.
::: fine

::: esercizio split | Tunnel completo o split?
Un dipendente in videochiamata da casa, con la VPN in tunnel completo, si lamenta di scatti continui. Spiega il possibile motivo.
::: soluzione
Con il tunnel completo **tutto** il traffico, compresa la videochiamata, va prima alla sede aziendale e poi su Internet: più strada, più carico sulla connessione e sull'apparato VPN dell'azienda. Molte aziende configurano lo split tunneling, o eccezioni per i servizi di videochiamata, proprio per questo. La scelta è un compromesso tra controllo e prestazioni, e la decide la sicurezza aziendale.
::: fine

## Esercizi autonomi

::: esercizio wifi-lento | Il Wi-Fi lento in sala riunioni
Solo in sala riunioni il Wi-Fi è lento. Quali dati raccogli e con quali comandi?
::: soluzione
Dal PC in sala riunioni: `netsh wlan show interfaces` (segnale, canale, banda, velocità, a quale AP è collegato); `netsh wlan show networks mode=bssid` (quali AP vede e su quali canali). Confronti con un punto dove funziona bene. Ipotesi tipiche: segnale debole (AP lontano o muri spessi), collegamento a un AP lontano invece di quello vicino, molti dispositivi sullo stesso AP durante le riunioni, interferenze sullo stesso canale.
::: fine

::: esercizio vpn-esposta | Esce una vulnerabilità
Esce l'avviso di una vulnerabilità critica, già sfruttata, nell'apparato VPN che usa la tua azienda. Cosa fai, in ordine?
::: soluzione
1. Verifichi che il vostro modello e la vostra versione siano tra quelli colpiti. 2. Avvisi subito il responsabile: è un'urgenza, non un aggiornamento da pianificare tra un mese. 3. Si applica l'aggiornamento o la mitigazione indicata dal produttore, il prima possibile. 4. Si controllano i log dell'apparato e gli accessi recenti alla ricerca di segni di compromissione, perché la vulnerabilità potrebbe essere stata sfruttata prima dell'aggiornamento. 5. Si verifica che la MFA sia attiva per tutti gli accessi.
::: fine

## Laboratorio

Obiettivo: analizzare il tuo Wi-Fi e creare una VPN WireGuard dal PC a `srv-lab`. Tempo: 100 minuti. Usa solo la tua rete di casa e il tuo laboratorio.

**Parte 1 — il tuo Wi-Fi (25 minuti).** Se il PC o un portatile è collegato in Wi-Fi:

1. `netsh wlan show interfaces`: annota banda, canale, tipo di radio e segnale.
2. `netsh wlan show networks mode=bssid`: quante reti vedi, e quante sul tuo stesso canale?
3. `netsh wlan show wlanreport` e apri il file HTML indicato: ci sono disconnessioni?
4. Nella pagina di gestione del tuo router di casa controlla: WPA2 o WPA3? WPS attivo? C'è una rete ospiti?

**Parte 2 — WireGuard sul server (30 minuti).**

5. `sudo apt install wireguard`, poi genera le chiavi del server:

```bash
wg genkey | sudo tee /etc/wireguard/server.key | wg pubkey | sudo tee /etc/wireguard/server.pub
sudo chmod 600 /etc/wireguard/server.key
```

6. Sul PC installa il client WireGuard dal sito ufficiale (wireguard.com/install). Nell'app, dal menu accanto al pulsante per aggiungere un tunnel, scegli di aggiungere un **tunnel vuoto** (*Add empty tunnel*): l'app genera la coppia di chiavi del PC e mostra la chiave pubblica.
7. Sul server crea `/etc/wireguard/wg0.conf` come negli esempi pratici, con la chiave privata del server (`sudo cat /etc/wireguard/server.key`) e la chiave **pubblica** del PC. Poi `sudo chmod 600 /etc/wireguard/wg0.conf`.
8. `sudo ufw allow 51820/udp`, `sudo systemctl enable --now wg-quick@wg0`, `sudo wg show`.

**Parte 3 — il client e il tunnel (30 minuti).**

9. Nella rete `LabServer` di VirtualBox aggiungi un inoltro **UDP**: porta host `51820` → `192.168.60.10:51820`.
10. Completa la configurazione nell'app del PC come negli esempi pratici, con `Endpoint = 127.0.0.1:51820` e la chiave pubblica del server (`cat /etc/wireguard/server.pub`). Attiva il tunnel.
11. Dal PC: `ping 10.8.0.1`, poi apri `http://10.8.0.1` nel browser: vedi la pagina di `srv-lab`.
12. Sul server: `sudo wg show` mostra il peer con l'ultimo *handshake* e i byte trasferiti.

**Parte 4 — documentazione (15 minuti).** Aggiungi al README del progetto P09 la sezione VPN: schema, indirizzi del tunnel, porte, cosa è split tunnel e perché. Nessuna chiave privata nel README né nel repository.

::: esercizio lab-wg | Le domande del laboratorio
Rispondi: cosa succede se togli la regola ufw per la porta 51820? Perché nel server `AllowedIPs` del peer è `10.8.0.2/32` e nel client `10.8.0.0/24`?
::: soluzione
Senza la regola, ufw blocca i pacchetti UDP in arrivo sulla 51820 e l'handshake non avviene: il tunnel risulta attivo nell'app, ma nessun traffico passa e `wg show` non mostra handshake recenti. Nel server, `AllowedIPs` dice quali indirizzi possono **provenire** da quel peer: solo il suo, `/32`. Nel client dice quale traffico **mandare** nel tunnel: tutta la rete della VPN, `/24` (uno split tunnel).
::: fine

## Verifica finale

::: quiz l50

## Collegamenti

- Argomenti: [Wi-Fi](#/topic/B19), [VPN](#/topic/B20).
- Prima: [minacce e vulnerabilità](#/lesson/l39), [crittografia e TLS](#/lesson/l46), [VLAN](#/lesson/l48), [firewall](#/lesson/l49).
- Dopo: [Docker](#/lesson/l51).
