// Contenu du site : tout ce qui est inventé se change ici.
const IP = "play.cendrelune.example";
const GRADES = [
  { id: "iron", type: "grade", rang: 1, nom: "Iron", prix: 799, plus: ["3 homes au lieu d'un", "Kit Iron toutes les 24 h", "Pseudo gris acier en jeu et sur le forum", "File d'attente prioritaire"] },
  { id: "diamant", type: "grade", rang: 2, nom: "Diamant", prix: 1999, plus: ["Tout le grade Iron", "8 homes et 2 coffres de faction en plus", "Kit Diamant toutes les 24 h", "/feed et /craft partout hors combat", "Traînée de poussière lunaire"] },
  { id: "netherite", type: "grade", rang: 3, nom: "Netherite", prix: 3999, plus: ["Tout le grade Diamant", "20 homes et un coffre personnel de 54 cases", "Kit Netherite toutes les 48 h", "Bannière animée sur ton claim", "Accès au salon privé et aux tests de saison", "1 000 Éclats offerts à l'achat"] },
];
const COINS = [
  { id: "coins1", type: "coins", nom: "Une pile", n: 500, prix: 499 },
  { id: "coins2", type: "coins", nom: "Une bourse", n: 1200, prix: 999 },
  { id: "coins3", type: "coins", nom: "Un butin", n: 2800, prix: 1999 },
  { id: "coins4", type: "coins", nom: "Le trésor", n: 6500, prix: 3999 },
];
const MERCH = [
  { id: "peluche", type: "merch", nom: "Peluche Sélénite", prix: 2499 },
  { id: "pull", type: "merch", nom: "Pull Lune brisée", prix: 4499, tailles: ["S", "M", "L", "XL"] },
  { id: "mug", type: "merch", nom: "Mug du veilleur", prix: 1499 },
  { id: "epee", type: "merch", nom: "Épée en mousse", prix: 1999 },
];
const PRODUITS = [...GRADES, ...COINS, ...MERCH];
const TITRES = [
  { id: "pilleur", nom: "Pilleur", prix: 100 }, { id: "chasseur", nom: "Chasseur de lune", prix: 900 },
  { id: "seigneur", nom: "Seigneur de guerre", prix: 2200 }, { id: "dernier", nom: "Dernier debout", prix: 5000 },
];
const CODES = { CHUTE10: 10 };
const STAFF = { Maelwen: ["admin", "Fondation et événements"], Torgal: ["admin", "Mods et launcher"], Isk_: ["modo", "Forum et litiges"], Brumaire: ["builder", "Constructions"] };
const CHANS = [
  { id: "annonces", nom: "annonces", g: "Quartier général", d: "Les nouvelles du serveur. Seule l'équipe publie, tout le monde répond.", ro: 1 },
  { id: "reglement", nom: "règlement", g: "Quartier général", d: "Les règles, et les discussions pour les faire évoluer." },
  { id: "questions", nom: "questions", g: "Quartier général", d: "Pose ta question, un admin te répond." },
  { id: "recrutement", nom: "recrutement", g: "La grande place", d: "Trouve une faction, ou des bras pour la tienne." },
  { id: "guerres", nom: "guerres", g: "La grande place", d: "Raids, trahisons et récits de bataille." },
  { id: "suggestions", nom: "suggestions", g: "La grande place", d: "Une idée pour le serveur ? Fais-la voter." },
  { id: "taverne", nom: "taverne", g: "En direct", d: "Le chat général entre joueurs.", chat: 1 },
];
// [channel, auteur, heures écoulées, votes, titre, texte, options, réponses[auteur, heures, votes, texte]]
const SUJETS = [
  ["annonces", "Maelwen", 20, 212, "Saison 4 : la lune se rapproche", "La saison 4 est ouverte !\n\nLa carte passe à 12 000 blocs, les îles flottantes sont maintenant revendicables et la Chute tombe désormais tous les vendredis à 21 h.\n\nPense à relancer le launcher pour recevoir la mise à jour des mods. À vendredi, au bord du cratère.", { pin: 1 }, [["Kerdrel", 19, 41, "Les îles revendicables, enfin. On se retrouve là-haut."], ["Noxii", 18, 17, "RIP mon sommeil du vendredi."], ["Torgal", 17, 35, "Le launcher se met à jour tout seul au démarrage. Si ça bloque à 99 %, ferme-le et relance-le."]]],
  ["annonces", "Torgal", 96, 88, "Launcher 2.3 : démarrage deux fois plus rapide", "Les shaders sont précompilés au premier lancement et les packs de textures se téléchargent en arrière-plan. Tu peux aussi choisir la mémoire allouée dans les réglages.", {}, [["Pixelle", 90, 12, "Je passe de 2 minutes à 50 secondes, merci !"]]],
  ["reglement", "Maelwen", 700, 154, "Le règlement de Cendrelune", "1. Le pillage est permis, la triche ne l'est pas. Client modifié, X-ray ou macro : bannissement.\n2. Pas d'insultes, de haine ni de harcèlement. La trahison, elle, reste un art.\n3. Une faction compte 15 membres au maximum et 2 alliances.\n4. Pas de raid sur une faction dont tous les membres sont hors ligne depuis plus de 48 h.\n5. Les constructions destinées à faire ramer le serveur sont supprimées.\n6. Un litige ? Ouvre un sujet dans #questions avec une capture.", { pin: 1 }, [["Isk_", 690, 20, "Ce sujet reste ouvert : dis-nous ici si une règle n'est pas claire."]]],
  ["reglement", "Noxii", 52, 37, "Règle 4 : 48 h, c'est trop long ?", "Des factions se déconnectent exprès le jeudi soir pour être intouchables pendant la Chute. On pourrait passer à 24 h ?", {}, [["Kerdrel", 50, 22, "24 h c'est court pour ceux qui bossent. 36 h ?"], ["Isk_", 47, 31, "Bien vu pour l'abus du jeudi. On teste ceci : la protection saute pendant la Chute, 48 h le reste du temps."]]],
  ["questions", "Pixelle", 5, 14, "Je garde mon grade d'une saison à l'autre ?", "Je veux prendre le grade Diamant mais j'ai peur de tout perdre à la prochaine saison.", { ok: 1 }, [["Maelwen", 4, 19, "Oui, les grades et les Éclats sont liés à ton compte, pas à la carte. Seuls les claims et les inventaires repartent de zéro."]]],
  ["questions", "Tibo_le_Vrai", 29, 9, "Comment revendiquer un territoire ?", "Je suis nouveau, j'ai créé ma faction mais n'importe qui casse mes murs.", { ok: 1 }, [["Isk_", 28, 16, "Place-toi dans le chunk et tape /f claim. Chaque membre actif apporte 10 points de puissance, et un chunk en coûte 5."], ["Tibo_le_Vrai", 27, 3, "Ça marche, merci !"]]],
  ["recrutement", "Kerdrel", 9, 33, "Les Corbeaux recrutent 3 archers", "On tient la forteresse du nord depuis 11 jours. On cherche des joueurs présents le vendredi soir, micro obligatoire, bonne humeur aussi.\n\nPas besoin de grade, on fournit l'équipement.", {}, [["Pixelle", 8, 6, "Présente tous les vendredis, je t'envoie un message en jeu."]]],
  ["recrutement", "Sorbet", 40, 12, "Duo cherche faction tranquille", "On aime construire plus que se battre. On sait faire des murailles, des pièges et du pain.", {}, [["Kerdrel", 38, 15, "Le pain suffit. Venez."]]],
  ["guerres", "Noxii", 13, 71, "On a volé le cœur de l'éclat avec une barque", "Tout le monde se battait sur la crête est. On est passés par la rivière, à trois dans deux barques, sans torche.\n\nQuarante secondes au cratère, 900 Éclats, zéro mort. La Meute n'a toujours pas compris.", {}, [["Sorbet", 12, 28, "Je suis de La Meute. Maintenant on a compris."], ["Kerdrel", 11, 19, "La barque est officiellement l'arme la plus forte de la saison."]]],
  ["suggestions", "Sorbet", 60, 58, "Un marché neutre au centre de la carte", "Une zone sans PvP avec des étals loués en Éclats. On pourrait commercer sans se faire égorger à chaque échange.", {}, [["Brumaire", 55, 44, "J'ai déjà les plans. Laisse-moi une saison."]]],
];
const CHAT = [["Pixelle", 34, "quelqu'un vend des flèches ?"], ["Kerdrel", 31, "les Corbeaux en ont 6 stacks, passe au nord"], ["Noxii", 26, "ne va pas au nord c'est un piège"], ["Kerdrel", 25, "c'est pas un piège"], ["Kerdrel", 24, "c'est un peu un piège"], ["Sorbet", 12, "j'ai fait du pain pour tout le monde"], ["Isk_", 6, "Rappel : le pain n'est pas une monnaie officielle."]];
const BAVARD = ["qui est chaud pour le cratère vendredi ?", "je viens de perdre 3 stacks de fer dans la lave, ça va très bien", "le pont de la rivière est encore cassé", "quelqu'un a vu mon cheval ?", "la vue depuis les îles, incroyable", "cherche un duo pour miner", "qui a mis un creeper dans mon salon", "gg à Braisenuit pour la défense d'hier"];
const REPONSES = [[/salut|bonjour|hello|coucou|yo\b|hey/i, ["salut {p} ! bienvenue à la taverne", "yo {p}, prends une chaise"]], [/faction|recrut/i, ["regarde dans #recrutement {p}, les Corbeaux cherchent du monde", "La Meute recrute aussi {p}"]], [/raid|guerre|pvp|combat/i, ["vendredi 21 h au cratère, amène des potions {p}", "je dis rien, y'a des espions ici"]], [/\?/, ["bonne question, demande dans #questions un admin répond vite", "je crois que oui {p}, mais vérifie"]], [/./, ["pas faux {p}", "haha", "je note {p}", "la taverne approuve"]]];
const ADMIN = [[/launcher|t[ée]l[ée]charg|install|mod/i, "Torgal", "Relance le launcher en premier : il répare les fichiers manquants au démarrage. Si le souci continue, réponds ici avec le message affiché."], [/grade|boutique|achat|pay|[ée]clat|coin/i, "Maelwen", "Les grades et les Éclats sont liés à ton compte et s'activent tout de suite. Tu retrouves chaque commande dans ta page Compte."], [/ban|trich|cheat|insult|signal/i, "Isk_", "Je regarde ça. Ajoute l'heure et une capture si tu en as une, ça nous aide à trancher vite."], [/claim|faction|territoire|raid/i, "Isk_", "Tape /f help en jeu pour la liste complète. L'essentiel : /f claim pour revendiquer, /f map pour voir les voisins, et 10 points de puissance par membre actif."], [/./, "Maelwen", "Bonne question ! Je transmets à l'équipe. En attendant, le règlement épinglé dans #règlement couvre déjà pas mal de cas."]];
const JOUEURS = { // faction, bio, grade
  Maelwen: ["Équipe Cendrelune", "Organise le chaos hebdomadaire. Si le ciel gronde, ne cherche pas plus loin."], Torgal: ["Équipe Cendrelune", "A cassé la lune. Répare le launcher."],
  Isk_: ["Équipe Cendrelune", "Lit tous les litiges. Oui, tous."], Brumaire: ["Équipe Cendrelune", "Dessine des ponts que vous faites sauter."],
  Kerdrel: ["Les Corbeaux", "Tient la forteresse du nord. Recrute des archers.", "netherite"], Noxii: ["Sans faction", "En barque, de nuit, sans torche.", "diamant"],
  Sorbet: ["La Meute", "Murailles, pièges et pain.", "iron"], Pixelle: ["Les Corbeaux", "Au cratère tous les vendredis.", "iron"], Tibo_le_Vrai: ["Sans faction", "Le faux Tibo a été banni."],
  Vesprine: ["Braisenuit", "Ne sort que pendant la Chute.", "netherite"], Obsi_: ["La Meute", "Mine à la couche la plus basse, sans regarder en bas.", "diamant"],
  Lumo: ["Les Corbeaux", "Pose des torches partout. Vraiment partout.", "diamant"], Grizou: ["Braisenuit", "Dompte des loups et perd ses bottes.", "iron"],
  PatateDouce: ["Sans faction", "Agriculture et diplomatie."], Mistral_: ["La Meute", "Toujours en retard aux raids."], Okarun: ["Sans faction", "Premier jour, déjà trois morts."],
};
const LIEUX = [ // x, y en pixels de img/carte.webp (1200 x 800)
  ["Cendrelune", 520, 410, "Capitale", "Le spawn. Aucun pillage entre ses murs, tout est permis dehors."],
  ["Le Cratère", 745, 330, "Zone de guerre", "Un éclat de lune y tombe chaque vendredi à 21 h."],
  ["Fort-Corbeau", 400, 170, "Les Corbeaux", "La forteresse du nord. Ses archers voient loin."],
  ["Braisenuit", 930, 520, "Braisenuit", "Des toits rouges, des loups et une rancune tenace."],
  ["La Tanière", 235, 560, "La Meute", "Cachée dans la montagne, sans muraille."],
  ["Port-Sélène", 610, 655, "Ville libre", "Les barques partent d'ici. Certaines reviennent."],
  ["Hautdoré", 985, 240, "Ville libre", "Le blé, l'or et la vue sur les îles."],
  ["Les îles hautes", 850, 130, "À revendiquer", "Flottantes et prenables depuis la saison 4."],
];
