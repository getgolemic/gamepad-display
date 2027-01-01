// What's new. Newest release first. The app shows the entries the user hasn't seen yet
// the first time it starts after an update (version comes from main.go).
window.GD_CHANGELOG = [
  {
    version: '1.3',
    date: '2027-01-01',
    title: 'Gyro, safer app and update fix',
    items: [
      'New: Gyro (in testing). In the new Gyro tab: the controller overlay can tilt like your real controller, arrows can show which way it leans, and an aim dot shows how you aim with gyro, as its own OBS source. Works with DualSense Edge, DualSense and DualShock 4 (USB or Bluetooth) and Nintendo Joy-Cons for now; more controllers will follow. Tell me how it feels!',
      'New controllers: Logitech G F310 and Thrustmaster eSwap S (Black and Orange).',
      'New controllers: Beitong KP70, KP20E, KP20D, KP40D and PanGu.',
      'New controller: Machenike F1 (White).',
      'New: the app is available in 7 languages: English, French, Spanish, German, Italian, Japanese and Simplified Chinese. Pick yours in Settings. Spotted a strange translation? Tell me!',
      'Lighter: the overlay draws less often for the same smooth result, and the app rests when no Joy-Con, Switch Pro or Steam Controller is connected. The app window also shows its own icon in the taskbar.',
      'Update fix: Gamepad Display moved to github.com/getgolemic/gamepad-display, and “Update now” works again for the installed version. If you installed 1.2, download 1.3 by hand once; after that, “Update now” works.',
      'Safer: websites open in your browser can no longer talk to the app to change your settings, quit it or start an update. Only the app\'s own pages can.',
      'Safer: skin and theme files can only be read from their own folders, oversized files are refused, and Windows DLLs only load from System32.',
      'Safer updates: only downloaded from this project\'s GitHub releases over HTTPS, and only installed if they match GitHub\'s fingerprint.',
    ],
    i18n: {
      "fr": {
        "title": "Gyro, app plus sûre et correctif de mise à jour",
        "items": [
          "Nouveau : Gyro (en test). Dans le nouvel onglet Gyro : l'overlay de la manette peut s'incliner comme ta vraie manette, des flèches peuvent montrer de quel côté elle penche, et un point de visée montre comment tu vises au gyro, dans sa propre source OBS. Fonctionne pour l'instant avec la DualSense Edge, la DualSense et la DualShock 4 (USB ou Bluetooth) et les Joy-Con Nintendo ; d'autres manettes suivront. Dis-moi ce que tu en penses !",
          "Nouvelles manettes : Logitech G F310 et Thrustmaster eSwap S (noire et orange).",
          "Nouvelles manettes : Beitong KP70, KP20E, KP20D, KP40D et PanGu.",
          "Nouvelle manette : Machenike F1 (blanche).",
          "Nouveau : l'app est disponible en 7 langues : anglais, français, espagnol, allemand, italien, japonais et chinois simplifié. Choisis la tienne dans Paramètres. Une traduction bizarre ? Dis-le-moi !",
          "Plus légère : l'overlay se redessine moins souvent pour un résultat tout aussi fluide, et l'app se met au repos quand aucun Joy-Con, Switch Pro ou Steam Controller n'est connecté. La fenêtre de l'app affiche aussi sa propre icône dans la barre des tâches.",
          "Correctif de mise à jour : Gamepad Display a déménagé sur github.com/getgolemic/gamepad-display, et « Mettre à jour » fonctionne de nouveau pour la version installée. Si tu as installé la 1.2, télécharge la 1.3 à la main une fois ; ensuite, « Mettre à jour » fonctionnera.",
          "Plus sûr : les sites ouverts dans ton navigateur ne peuvent plus communiquer avec l'app pour changer tes paramètres, la quitter ou lancer une mise à jour. Seules les pages de l'app le peuvent.",
          "Plus sûr : les fichiers de skins et de thèmes ne peuvent être lus que depuis leurs propres dossiers, les fichiers trop gros sont refusés, et les DLL Windows ne se chargent que depuis System32.",
          "Mises à jour plus sûres : téléchargées uniquement depuis les releases GitHub de ce projet en HTTPS, et installées seulement si elles correspondent à l'empreinte de GitHub."
        ]
      },
      "es": {
        "title": "Giroscopio, app más segura y arreglo de actualizaciones",
        "items": [
          "Nuevo: Giroscopio (en pruebas). En la nueva pestaña Giroscopio: el overlay del mando puede inclinarse como tu mando real, unas flechas pueden mostrar hacia dónde se inclina y un punto de mira muestra cómo apuntas con el giroscopio, como fuente propia de OBS. Por ahora funciona con DualSense Edge, DualSense y DualShock 4 (USB o Bluetooth) y con los Joy-Con de Nintendo; llegarán más mandos. ¡Cuéntame qué tal!",
          "Nuevos mandos: Logitech G F310 y Thrustmaster eSwap S (negro y naranja).",
          "Nuevos mandos: Beitong KP70, KP20E, KP20D, KP40D y PanGu.",
          "Nuevo mando: Machenike F1 (blanco).",
          "Nuevo: la app está disponible en 7 idiomas: inglés, francés, español, alemán, italiano, japonés y chino simplificado. Elige el tuyo en Ajustes. ¿Ves una traducción rara? ¡Dímelo!",
          "Más ligera: el overlay se redibuja menos veces con la misma fluidez, y la app descansa cuando no hay ningún Joy-Con, Switch Pro o Steam Controller conectado. La ventana de la app también muestra su propio icono en la barra de tareas.",
          "Arreglo de actualizaciones: Gamepad Display se ha mudado a github.com/getgolemic/gamepad-display, y «Actualizar ahora» vuelve a funcionar en la versión instalada. Si instalaste la 1.2, descarga la 1.3 a mano una vez; después, «Actualizar ahora» funcionará.",
          "Más seguro: las webs abiertas en tu navegador ya no pueden comunicarse con la app para cambiar tus ajustes, cerrarla o iniciar una actualización. Solo pueden hacerlo las páginas de la propia app.",
          "Más seguro: los archivos de skins y temas solo se pueden leer desde sus propias carpetas, los archivos demasiado grandes se rechazan y las DLL de Windows solo se cargan desde System32.",
          "Actualizaciones más seguras: solo se descargan de las releases de GitHub de este proyecto por HTTPS, y solo se instalan si coinciden con la huella de GitHub."
        ]
      },
      "de": {
        "title": "Gyro, sicherere App und Update-Fix",
        "items": [
          "Neu: Gyro (im Test). Im neuen Gyro-Tab: Das Controller-Overlay kann sich wie dein echter Controller neigen, Pfeile können die Neigungsrichtung zeigen, und ein Zielpunkt zeigt, wie du mit Gyro zielst, als eigene OBS-Quelle. Funktioniert vorerst mit DualSense Edge, DualSense und DualShock 4 (USB oder Bluetooth) und Nintendo Joy-Cons; weitere Controller folgen. Sag mir, wie es sich anfühlt!",
          "Neue Controller: Logitech G F310 und Thrustmaster eSwap S (Schwarz und Orange).",
          "Neue Controller: Beitong KP70, KP20E, KP20D, KP40D und PanGu.",
          "Neuer Controller: Machenike F1 (Weiß).",
          "Neu: Die App gibt es in 7 Sprachen: Englisch, Französisch, Spanisch, Deutsch, Italienisch, Japanisch und vereinfachtes Chinesisch. Wähle deine in den Einstellungen. Eine komische Übersetzung entdeckt? Sag mir Bescheid!",
          "Leichter: Das Overlay wird bei gleich flüssigem Ergebnis seltener neu gezeichnet, und die App ruht, wenn kein Joy-Con, Switch Pro oder Steam Controller verbunden ist. Das App-Fenster zeigt jetzt auch sein eigenes Symbol in der Taskleiste.",
          "Update-Fix: Gamepad Display ist nach github.com/getgolemic/gamepad-display umgezogen, und „Jetzt updaten“ funktioniert in der installierten Version wieder. Wenn du 1.2 installiert hast, lade 1.3 einmal von Hand herunter; danach funktioniert „Jetzt updaten“.",
          "Sicherer: Websites, die in deinem Browser offen sind, können nicht mehr mit der App kommunizieren, um deine Einstellungen zu ändern, sie zu beenden oder ein Update zu starten. Das können nur die eigenen Seiten der App.",
          "Sicherer: Skin- und Design-Dateien können nur aus ihren eigenen Ordnern gelesen werden, zu große Dateien werden abgelehnt, und Windows-DLLs werden nur aus System32 geladen.",
          "Sicherere Updates: nur über HTTPS aus den GitHub-Releases dieses Projekts heruntergeladen und nur installiert, wenn sie zum Fingerabdruck von GitHub passen."
        ]
      },
      "it": {
        "title": "Giroscopio, app più sicura e correzione degli aggiornamenti",
        "items": [
          "Novità: Giroscopio (in prova). Nella nuova scheda Giroscopio: l'overlay del controller può inclinarsi come il tuo controller vero, delle frecce possono mostrare da che parte si inclina e un punto di mira mostra come miri con il giroscopio, come sorgente OBS separata. Per ora funziona con DualSense Edge, DualSense e DualShock 4 (USB o Bluetooth) e con i Joy-Con Nintendo; arriveranno altri controller. Fammi sapere come ti sembra!",
          "Nuovi controller: Logitech G F310 e Thrustmaster eSwap S (nero e arancione).",
          "Nuovi controller: Beitong KP70, KP20E, KP20D, KP40D e PanGu.",
          "Nuovo controller: Machenike F1 (bianco).",
          "Novità: l'app è disponibile in 7 lingue: inglese, francese, spagnolo, tedesco, italiano, giapponese e cinese semplificato. Scegli la tua nelle Impostazioni. Hai trovato una traduzione strana? Dimmelo!",
          "Più leggera: l'overlay viene ridisegnato meno spesso con la stessa fluidità, e l'app resta a riposo quando non è collegato nessun Joy-Con, Switch Pro o Steam Controller. La finestra dell'app mostra anche la propria icona nella barra delle applicazioni.",
          "Correzione aggiornamenti: Gamepad Display si è spostato su github.com/getgolemic/gamepad-display, e «Aggiorna ora» funziona di nuovo nella versione installata. Se hai installato la 1.2, scarica la 1.3 a mano una volta; in seguito «Aggiorna ora» funzionerà.",
          "Più sicura: i siti aperti nel browser non possono più comunicare con l'app per cambiare le impostazioni, chiuderla o avviare un aggiornamento. Possono farlo solo le pagine dell'app.",
          "Più sicura: i file di skin e temi possono essere letti solo dalle loro cartelle, i file troppo grandi vengono rifiutati e le DLL di Windows vengono caricate solo da System32.",
          "Aggiornamenti più sicuri: scaricati solo dalle release GitHub di questo progetto tramite HTTPS, e installati solo se corrispondono all'impronta di GitHub."
        ]
      },
      "ja": {
        "title": "ジャイロ対応、安全性の強化、アップデートの修正",
        "items": [
          "新機能：ジャイロ（テスト中）。新しい「ジャイロ」タブで、コントローラーのオーバーレイを実際のコントローラーのように傾けたり、矢印で傾きの方向を表示したり、独立したOBSソースのエイムドットでジャイロエイムの動きを見せたりできます。現在はDualSense Edge、DualSense、DualShock 4（USBまたはBluetooth）とNintendo Joy-Conに対応しています。対応コントローラーは今後追加予定です。使い心地をぜひ教えてください！",
          "新しいコントローラー：Logitech G F310、Thrustmaster eSwap S（ブラック、オレンジ）。",
          "新しいコントローラー：Beitong KP70、KP20E、KP20D、KP40D、PanGu。",
          "新しいコントローラー：Machenike F1（ホワイト）。",
          "新機能：アプリが7言語に対応しました。英語、フランス語、スペイン語、ドイツ語、イタリア語、日本語、簡体字中国語から「設定」で選べます。おかしな翻訳を見つけたら、ぜひ教えてください！",
          "より軽く：滑らかさはそのままに、オーバーレイの描画回数を減らしました。Joy-Con、Switch Pro、Steam Controllerが接続されていないときは、アプリの処理も抑えられます。また、アプリのウィンドウがタスクバーに専用アイコンで表示されるようになりました。",
          "アップデートの修正：Gamepad Displayは github.com/getgolemic/gamepad-display に移転し、インストール版で「今すぐアップデート」が再び使えるようになりました。1.2をインストールしている場合は、一度だけ1.3を手動でダウンロードしてください。その後は「今すぐアップデート」が使えます。",
          "安全性の強化：ブラウザで開いているウェブサイトから、アプリの設定変更、終了、アップデートの開始ができなくなりました。これができるのはアプリ自身のページだけです。",
          "安全性の強化：スキンとテーマのファイルはそれぞれのフォルダーからしか読み込めず、大きすぎるファイルは拒否され、WindowsのDLLはSystem32からのみ読み込まれます。",
          "アップデートの安全性：このプロジェクトのGitHubリリースからHTTPSでのみダウンロードし、GitHubのフィンガープリントと一致した場合のみインストールします。"
        ]
      },
      "zh": {
        "title": "陀螺仪、更安全的应用和更新修复",
        "items": [
          "新功能：陀螺仪（测试中）。在新的“陀螺仪”标签页中：手柄叠加层可以像真实手柄一样倾斜，箭头可以显示倾斜方向，瞄准点则作为单独的 OBS 来源显示你用陀螺仪瞄准的方式。目前支持 DualSense Edge、DualSense 和 DualShock 4（USB 或蓝牙）以及 Nintendo Joy-Con；之后会支持更多手柄。欢迎告诉我你的使用感受！",
          "新增手柄：Logitech G F310 和 Thrustmaster eSwap S（黑色和橙色）。",
          "新增手柄：Beitong KP70、KP20E、KP20D、KP40D 和 PanGu。",
          "新增手柄：Machenike F1（白色）。",
          "新功能：应用现已支持 7 种语言：英语、法语、西班牙语、德语、意大利语、日语和简体中文。在“设置”中选择你的语言。发现奇怪的翻译？请告诉我！",
          "更轻量：叠加层在保持同样流畅的同时减少了绘制次数；未连接 Joy-Con、Switch Pro 或 Steam Controller 时，应用会自动减少资源占用。应用窗口现在也会在任务栏中显示自己的图标。",
          "更新修复：Gamepad Display 已迁移到 github.com/getgolemic/gamepad-display，安装版的“立即更新”已恢复正常。如果你安装的是 1.2，请手动下载一次 1.3；之后“立即更新”即可正常使用。",
          "更安全：在浏览器中打开的网站再也无法与应用通信来更改你的设置、退出应用或启动更新。只有应用自己的页面可以这样做。",
          "更安全：皮肤和主题文件只能从各自的文件夹读取，过大的文件会被拒绝，Windows DLL 只从 System32 加载。",
          "更安全的更新：只通过 HTTPS 从本项目的 GitHub 发布页下载，并且只有在与 GitHub 的指纹一致时才会安装。"
        ]
      }
    },
  },
  {
    version: '1.2',
    date: '2026-12-17',
    title: 'Installer, one-click updates and Switch controllers',
    items: [
      'Nintendo Switch support: Joy-Cons (as a pair) and the Switch Pro Controller, over Bluetooth. Pair them in Windows Bluetooth settings and they show up (needs SDL3.dll next to the app, like the Steam Controller). A/B/X/Y light up on the button you actually press, and Capture and SL/SR work too.',
      'Pick which controller to show: click the controller name at the top of the app to see everything that is connected (Xbox-style pads, Switch pads, Steam Controller…) and choose one, or leave it on Auto. If it disconnects, Auto takes over until it comes back.',
      'The top of the app now shows your controller\'s name instead of "Controller 1".',
      'Input history: new Switch button names (B/A/Y/X, L/R, ZL/ZR, −/+, Home, Capture). Same as overlay picks it on its own for Switch controllers.',
      '11 new skins: Joy-Cons in 5 colors, Switch Pro Controller, Switch 2 Pro Controller (skin only for now: Windows can\'t read Switch 2 controllers over Bluetooth yet), Turtle Beach REMATCH (Super Mario Rosalina and Pastel), PowerA Advantage Wireless (Pokémon) and PowerA Enhanced Wireless (Mario pop art).',
      'New controller: Scuf Nemesis Pro 8K, with 6 skins (Black / Orange, Steel Gray, Cherry Blossom, Dark Cherry Blossom, Cyber Skull and NoisyButters).',
      'New controllers: ASUS ROG Raikiri II Pro (with its screen and F1–F4 keys) and ASUS ROG Raikiri II (Xbox).',
      'New controller: Razer Wolverine V3 Pro, in Black and Green.',
      'New installer (GamepadDisplay-Setup.exe): choose where to install it, for just you or everyone on the PC, with a Start menu entry and an optional desktop shortcut. The zip is now called the Portable version and works like before.',
      'One-click updates for the installed version: when a new version is out, click Update now. The app downloads it from GitHub, checks it, installs it in the same folder and restarts. Nothing is downloaded unless you click.',
      'The installed version keeps your settings and your own skins in your user folder (%LOCALAPPDATA%\\GamepadDisplay), so they stay when you update or uninstall.',
      'The update notice now has Later (until the next start) and Skip this version.',
      'New setting (Settings → App window): quit the app when you close its window. Off by default, so the overlay keeps running from the tray.',
      'The app now shows its name, publisher and version in Windows (file Properties).',
    ],
  },
  {
    version: '1.1',
    date: '2026-12-12',
    title: 'Input history and 31 new skins',
    items: [
      'New: Input history (in testing). A fighting-game style move list of what you press, as its own OBS source. Set it up in the new Input history tab: style, accent color, Xbox or PlayStation buttons, where the newest entry goes, held time in ms, frames or seconds, size and more. It still needs work, so tell me on Discord or GitHub how it behaves with your controller.',
      '31 new skins and 12 new controllers: Flydigi Vader 4 Pro and Vader 5 Pro, GameSir G7 SE, Nova Lite, Super Nova, Tegenaria Lite and Cyclone 2, four new GameSir G7 Pro editions, Xbox Nano, SteelSeries Aeon Pro, the 2015 Steam Controller, and ZD Gaming Equation Ultra, O+ Excellence and Super Legend.',
      'Lighter on your PC: a controller you are not touching no longer makes the overlay redraw over and over.',
      'Quit from the tray icon now closes the app window too.',
      'New logo for the app and its icon.',
    ],
  },
  {
    version: '1.0',
    date: '2026-11-12',
    title: 'First release',
    items: [
      'Live controller overlay for OBS with a transparent background. Add a Browser source with the link from Settings (800 × 640).',
      '19 controllers with their color variants: Scuf, Void Gaming, GameSir, ZD Gaming, LeadJoy, Razer, 8BitDo, Sony, Xbox and the Steam Controller. Pick yours on the left and its color in the Skins tab.',
      'Paddles and extra buttons: choose which button each one copies, or press Detect. Every color of a controller shares the same setup.',
      'Touchpads on DualShock 4, DualSense and DualSense Edge, plus Steam Controller trackpads (experimental, needs SDL3.dll next to the app).',
      'Overlay look: the skin\'s own colors or your accent color, glow on press, and triggers on or off.',
      'App themes (Dark, White, Black and more) with 10 accent colors or your own.',
      'Runs locally in one small app with a tray icon. Closing the window keeps the overlay running.',
      'Optional update check: the app can ask GitHub for a new version once each time it starts and show a download link. You choose on first start, and can change it in Settings.',
      'Found a bug or want your controller added? Tell me on Discord (link in Settings) or open an issue on the GitHub page.',
    ],
  },
];
