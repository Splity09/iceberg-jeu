import { langue } from './textes.js';
const FR = {
  titre: 'Un ami, un cadeau', regle: 'Ton ami joue une partie, puis te dit merci : ton paquet arrive !', centre: 'Un nouvel ami Game Center qui joue compte aussi.', puis: (n, max) => `Ensuite, ${n} pièces par ami, jusqu’à ${max} amis.`,
  inviter: 'Inviter un ami', merci: 'Dire merci à mon ami', merciTitre: 'Dis merci à ton ami !', merciTexte: 'Ton merci lui apporte un paquet.', envoyer: 'Envoyer mon merci', ouvrir: 'Ouvrir mon paquet', suivant: 'Paquet suivant', paquets: (n) => (n > 1 ? `${n} paquets à ouvrir` : 'Un paquet à ouvrir'), pourToi: 'Pour toi', secoue: 'Secoue-le, puis tire sur le pompon',
  invitation: (lien) => `Viens empiler des doudous avec moi dans KOALASKA !\nInstalle le jeu, puis touche encore ce lien :\n${lien}`, remercie: (lien) => `Merci de m’avoir fait découvrir KOALASKA ! Ce lien t’apporte un paquet dans le jeu :\n${lien}`,
  parti: 'Ton merci est parti !', joue: 'Joue une partie, puis dis merci à ton ami !', soi: 'C’est ton lien : envoie-le à un ami !', deja: 'Ce cadeau est déjà compté.', autre: 'Ce merci est pour un autre joueur.', ancien: 'Cette invitation est pour les nouveaux joueurs.', plein: 'Tu as déjà reçu tous les paquets d’amis !', arrive: 'Un paquet t’attend !',
};
const EN = {
  titre: 'A friend, a gift', regle: 'Your friend plays a game, then says thanks: your parcel arrives!', centre: 'A new Game Center friend who plays counts too.', puis: (n, max) => `After that, ${n} coins per friend, up to ${max} friends.`,
  inviter: 'Invite a friend', merci: 'Thank my friend', merciTitre: 'Thank your friend!', merciTexte: 'Your thanks bring them a parcel.', envoyer: 'Send my thanks', ouvrir: 'Open my parcel', suivant: 'Next parcel', paquets: (n) => (n > 1 ? `${n} parcels to open` : 'A parcel to open'), pourToi: 'For you', secoue: 'Shake it, then pull the pompom',
  invitation: (lien) => `Come stack plushies with me in KOALASKA!\nInstall the game, then tap this link again:\n${lien}`, remercie: (lien) => `Thanks for showing me KOALASKA! This link brings you a parcel in the game:\n${lien}`,
  parti: 'Your thanks are on their way!', joue: 'Play a game, then thank your friend!', soi: 'That’s your own link: send it to a friend!', deja: 'This gift has already been counted.', autre: 'These thanks are for another player.', ancien: 'This invitation is for new players.', plein: 'You’ve already had every friend parcel!', arrive: 'A parcel is waiting for you!',
};
const ES = {
  titre: 'Un amigo, un regalo', regle: 'Tu amigo juega una partida y te da las gracias: ¡llega tu paquete!', centre: 'También cuenta un nuevo amigo de Game Center que juegue.', puis: (n, max) => `Después, ${n} monedas por amigo, hasta ${max} amigos.`,
  inviter: 'Invitar a un amigo', merci: 'Dar las gracias a mi amigo', merciTitre: '¡Da las gracias a tu amigo!', merciTexte: 'Tu agradecimiento le lleva un paquete.', envoyer: 'Enviar mi agradecimiento', ouvrir: 'Abrir mi paquete', suivant: 'Siguiente paquete', paquets: (n) => (n > 1 ? `${n} paquetes por abrir` : 'Un paquete por abrir'), pourToi: 'Para ti', secoue: 'Agítalo y luego tira del pompón',
  invitation: (lien) => `¡Ven a apilar peluches conmigo en KOALASKA!\nInstala el juego y toca otra vez este enlace:\n${lien}`, remercie: (lien) => `¡Gracias por enseñarme KOALASKA! Este enlace te lleva un paquete en el juego:\n${lien}`,
  parti: '¡Gracias enviadas!', joue: '¡Juega una partida y luego da las gracias a tu amigo!', soi: 'Este enlace es tuyo: ¡envíalo a un amigo!', deja: 'Este regalo ya se ha contado.', autre: 'Este agradecimiento es para otro jugador.', ancien: 'Esta invitación es para jugadores nuevos.', plein: '¡Ya has recibido todos los paquetes de amigos!', arrive: '¡Te espera un paquete!',
};
const PT = {
  titre: 'Um amigo, um presente', regle: 'Seu amigo joga uma partida e agradece: seu pacote chega!', centre: 'Um novo amigo do Game Center que joga também conta.', puis: (n, max) => `Depois, ${n} moedas por amigo, até ${max} amigos.`,
  inviter: 'Convidar um amigo', merci: 'Agradecer ao meu amigo', merciTitre: 'Agradeça ao seu amigo!', merciTexte: 'Seu obrigado leva um pacote para ele.', envoyer: 'Mandar meu obrigado', ouvrir: 'Abrir meu pacote', suivant: 'Próximo pacote', paquets: (n) => (n > 1 ? `${n} pacotes para abrir` : 'Um pacote para abrir'), pourToi: 'Para você', secoue: 'Sacuda e depois puxe o pompom',
  invitation: (lien) => `Venha empilhar pelúcias comigo em KOALASKA!\nInstale o jogo e toque neste link de novo:\n${lien}`, remercie: (lien) => `Obrigado por me mostrar KOALASKA! Este link leva um pacote para você no jogo:\n${lien}`,
  parti: 'Seu obrigado foi enviado!', joue: 'Jogue uma partida e depois agradeça ao seu amigo!', soi: 'Este link é seu: mande para um amigo!', deja: 'Este presente já foi contado.', autre: 'Este obrigado é para outro jogador.', ancien: 'Este convite é para jogadores novos.', plein: 'Você já recebeu todos os pacotes de amigos!', arrive: 'Um pacote espera por você!',
};
const IT = {
  titre: 'Un amico, un regalo', regle: 'Il tuo amico gioca una partita e ti ringrazia: arriva il tuo pacco!', centre: 'Conta anche un nuovo amico di Game Center che gioca.', puis: (n, max) => `Poi, ${n} monete per ogni amico, fino a ${max} amici.`,
  inviter: 'Invita un amico', merci: 'Ringrazia il tuo amico', merciTitre: 'Ringrazia il tuo amico!', merciTexte: 'Il tuo grazie gli porta un pacco.', envoyer: 'Manda il mio grazie', ouvrir: 'Apri il mio pacco', suivant: 'Prossimo pacco', paquets: (n) => (n > 1 ? `${n} pacchi da aprire` : 'Un pacco da aprire'), pourToi: 'Per te', secoue: 'Scuotilo, poi tira il pompon',
  invitation: (lien) => `Vieni a impilare peluche con me in KOALASKA!\nInstalla il gioco, poi tocca di nuovo questo link:\n${lien}`, remercie: (lien) => `Grazie per avermi fatto scoprire KOALASKA! Questo link ti porta un pacco nel gioco:\n${lien}`,
  parti: 'Il tuo grazie è partito!', joue: 'Gioca una partita, poi ringrazia il tuo amico!', soi: 'Questo link è tuo: mandalo a un amico!', deja: 'Questo regalo è già stato contato.', autre: 'Questo grazie è per un altro giocatore.', ancien: 'Questo invito è per i nuovi giocatori.', plein: 'Hai già ricevuto tutti i pacchi degli amici!', arrive: 'C’è un pacco per te!',
};
const DE = {
  titre: 'Ein Freund, ein Geschenk', regle: 'Dein Freund spielt eine Runde und sagt dir Danke: Dein Paket kommt!', centre: 'Ein neuer Game-Center-Freund, der spielt, zählt auch.', puis: (n, max) => `Danach ${n} Münzen pro Freund, für bis zu ${max} Freunde.`,
  inviter: 'Freund einladen', merci: 'Meinem Freund danken', merciTitre: 'Sag deinem Freund Danke!', merciTexte: 'Dein Danke bringt ihm ein Paket.', envoyer: 'Mein Danke senden', ouvrir: 'Mein Paket öffnen', suivant: 'Nächstes Paket', paquets: (n) => (n > 1 ? `${n} Pakete zum Öffnen` : 'Ein Paket zum Öffnen'), pourToi: 'Für dich', secoue: 'Schüttle es und zieh dann am Bommel',
  invitation: (lien) => `Komm, wir stapeln Plüschis in KOALASKA!\nInstalliere das Spiel und tippe dann noch mal auf diesen Link:\n${lien}`, remercie: (lien) => `Danke, dass du mir KOALASKA gezeigt hast! Dieser Link bringt dir ein Paket ins Spiel:\n${lien}`,
  parti: 'Dein Danke ist unterwegs!', joue: 'Spiel eine Runde, dann sag deinem Freund Danke!', soi: 'Das ist dein eigener Link: Schick ihn einem Freund!', deja: 'Dieses Geschenk wurde schon gezählt.', autre: 'Dieses Danke ist für jemand anderen.', ancien: 'Diese Einladung ist für neue Spieler.', plein: 'Du hast schon alle Freundespakete bekommen!', arrive: 'Ein Paket wartet auf dich!',
};
const JA = {
  titre: 'さそって プレゼント', regle: 'ともだちが 1回あそんで お礼をおくると、プレゼントが とどきます！', centre: 'Game Centerの 新しいともだちが あそんだときも とどきます。', puis: (n, max) => `そのあとは ともだち1人につき ${n}コイン。${max}人まで。`,
  inviter: 'ともだちを さそう', merci: 'ともだちに お礼を言う', merciTitre: 'ともだちに お礼を言おう！', merciTexte: 'お礼をおくると、ともだちに プレゼントが とどきます。', envoyer: 'お礼を おくる', ouvrir: 'プレゼントを あける', suivant: '次の プレゼント', paquets: (n) => (n > 1 ? `プレゼントが ${n}個` : 'プレゼントが 1個'), pourToi: 'きみへ', secoue: 'ふってから ポンポンを引っぱろう',
  invitation: (lien) => `KOALASKAで いっしょに あみぐるみを つもうよ！\nゲームを入れたら、もう一度 このリンクをタップしてね：\n${lien}`, remercie: (lien) => `KOALASKAを 教えてくれて ありがとう！ このリンクで ゲームに プレゼントが とどくよ：\n${lien}`,
  parti: 'お礼を おくりました！', joue: '1回あそんだら、ともだちに お礼を言おう！', soi: 'これは きみのリンク。ともだちに おくってね！', deja: 'このプレゼントは もう とどいています。', autre: 'このお礼は ほかの人あてです。', ancien: 'この招待は はじめての人のためのものです。', plein: 'ともだちのプレゼントは ぜんぶ もらいました！', arrive: 'プレゼントが とどいています！',
};
const KO = {
  titre: '친구 한 명, 선물 하나', regle: '친구가 한 판 하고 고맙다고 보내면 선물이 도착해요!', centre: 'Game Center의 새 친구가 게임을 해도 선물이 와요.', puis: (n, max) => `그다음부터는 친구 한 명마다 코인 ${n}개, ${max}명까지예요.`,
  inviter: '친구 초대하기', merci: '친구에게 고맙다고 하기', merciTitre: '친구에게 고맙다고 해요!', merciTexte: '고맙다고 보내면 친구에게 선물이 가요.', envoyer: '고마워요 보내기', ouvrir: '선물 열기', suivant: '다음 선물', paquets: (n) => (n > 1 ? `열어 볼 선물 ${n}개` : '열어 볼 선물 1개'), pourToi: '나에게', secoue: '흔든 다음 방울을 당겨요',
  invitation: (lien) => `KOALASKA에서 나랑 같이 인형 쌓자!\n게임을 설치한 다음 이 링크를 한 번 더 눌러 줘:\n${lien}`, remercie: (lien) => `KOALASKA를 알려 줘서 고마워! 이 링크로 게임에 선물이 도착해:\n${lien}`,
  parti: '고맙다고 보냈어요!', joue: '한 판 하고 친구에게 고맙다고 해요!', soi: '내 링크예요. 친구에게 보내 주세요!', deja: '이미 받은 선물이에요.', autre: '다른 사람에게 보낸 인사예요.', ancien: '이 초대는 처음 하는 사람을 위한 거예요.', plein: '친구 선물을 모두 받았어요!', arrive: '선물이 기다리고 있어요!',
};
const liee = (v) => (typeof v === 'string' ? v.replace(/ ([:!?;»])/g, '\u00a0$1') : (...a) => v(...a).replace(/ ([:!?;»])/g, '\u00a0$1'));
export const TEXTES = { fr: Object.fromEntries(Object.entries(FR).map(([k, v]) => [k, liee(v)])), en: EN, es: ES, pt: PT, it: IT, de: DE, ja: JA, ko: KO };
export const X = () => TEXTES[langue] || EN;
