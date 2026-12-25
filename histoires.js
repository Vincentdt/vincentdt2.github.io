// Contes du ciel. Clé : nom de l'astre ou code de la constellation. Chaque ligne : [texte, rythme].
{
const argo = [
  ['Un jour, un grand navire leva l’ancre pour aller chercher la Toison d’or. Il s’appelait Argo, et Jason le commandait.', .96],
  ['Il navigue encore, là-haut, sur le fleuve de la Voie lactée. Il était si grand que les astronomes l’ont partagé en trois : la Carène, la Poupe et les Voiles.', 1]];
const marins = [
  ['Longtemps, personne en Europe ne connut ces étoiles. Puis des marins hollandais prirent la route des Indes, et virent monter de la mer un ciel tout neuf.', .96],
  ['Ils le peuplèrent de ce qui les émerveillait : des oiseaux, des poissons, des bêtes étranges. Cette figure est née ainsi, il y a plus de quatre cents ans.', 1]];
const lacaille = [
  ['Il y a bien longtemps, un savant français, Nicolas-Louis de Lacaille, vint s’installer au Cap pour compter les étoiles du sud.', .96],
  ['Entre les grandes figures, il restait des coins de nuit sans nom. Alors il y rangea les plus beaux outils de son temps : une horloge, un compas, un télescope, un microscope…', 1],
  ['Celle-ci est l’une des siennes. Il faut un peu d’imagination pour la retrouver, mais c’est tout le plaisir du jeu.', .97]];
self.HISTOIRES = {
'Croix du Sud': [
  ['Tout au sud du monde brille une petite croix, que l’on ne voit jamais depuis la Belgique.', .95],
  ['Les Sotho, les Tswana et les Venda disent que ce sont des girafes, qui passent la tête au-dessus des arbres pour regarder les hommes s’endormir.', 1],
  ['Les San, eux, y voient trois lionnes, couchées côte à côte dans l’herbe noire du ciel.', .97],
  ['Et si un jour tu te perds, fais confiance à la croix : prolonge son grand bras, quatre fois et demie, et tu trouveras le sud. Les marins la suivaient ainsi, nuit après nuit.', .97]],
'Alpha du Centaure': [
  ['Regarde ces deux étoiles qui montent la garde près de la Croix du Sud : Alpha, et sa compagne Hadar.', .97],
  ['Autrefois, racontent les San, c’étaient deux hommes. Mais un soir, ils croisèrent une jeune fille magicienne… et les voilà changés en étoiles, deux grands lions de lumière.', .97],
  ['Alpha est aussi notre plus proche voisine. Sa lumière n’a voyagé qu’un peu plus de quatre ans, pour venir te dire bonsoir.', .97]],
'Canopus': [
  ['Voici Canopus, la grande dame du sud, la deuxième étoile la plus brillante de toute la nuit.', .97],
  ['Chez les Sotho, on guettait son retour à l’aube, dans le froid du petit matin. Et le premier qui l’apercevait courait l’annoncer au chef… qui lui offrait une vache !', 1],
  ['Certains San lui donnaient un drôle de nom : l’étoile des œufs de fourmis, car elle brillait à la saison où l’on en trouvait partout.', 1],
  ['Depuis la Belgique, on ne la voit jamais. Alors profites-en : ce soir, elle brille pour toi.', .95]],
'Achernar': [
  ['Tout au bout du grand fleuve du ciel, là où l’eau rejoint la nuit, veille une étoile solitaire.', .95],
  ['Les Sotho et les Tswana l’appellent la petite corne.', .97],
  ['Elle tourne sur elle-même, si vite, si vite, comme une danseuse, qu’elle en est devenue toute aplatie.', 1.03]],
'Sirius': [
  ['Tu ne peux pas la manquer : c’est Sirius, la plus brillante de toutes les étoiles de la nuit.', .97],
  ['Quand elle est basse sur l’horizon, elle s’amuse à changer de robe : un éclat rouge, un éclat vert, un éclat bleu.', .97],
  ['Mais c’est un tour de magie de notre air, qui tremble et joue avec sa lumière. Elle, là-haut, reste parfaitement blanche.', 1],
  ['Et la lueur que tu vois ce soir est partie de chez elle il y a un peu plus de huit ans et demi.', .95]],
'Pléiades': [
  ['Approche… et regarde là-haut ce petit nid d’étoiles, qui scintille comme une poignée de diamants jetée dans la nuit.', .95],
  ['Ici, en Namibie, les Nama racontent que ce sont des sœurs, toutes mariées au même chasseur.', 1],
  ['Un soir, elles eurent si faim qu’elles l’envoyèrent attraper les trois zèbres que tu vois un peu plus loin, sagement alignés : la ceinture d’Orion.', 1],
  ['« Et surtout, lui dirent-elles, ne reviens pas les mains vides ! »', 1.04],
  ['Alors le chasseur s’avança, sans un bruit, dans la grande plaine du ciel. Il retint son souffle, banda son arc… et la flèche s’envola.', .92],
  ['Hélas ! Elle manqua les zèbres, et s’en alla tomber tout près d’un lion, qui veillait dans l’ombre.', 1],
  ['Depuis cette nuit-là, le pauvre chasseur n’ose ni reprendre sa flèche, ni rentrer chez lui. Il s’appelle Aldébaran, et il brille encore, seul, entre le lion et les sœurs qui l’attendent.', .95],
  ['Et maintenant, dis-moi tout bas… combien de sœurs arrives-tu à compter ?', .92]],
'Aldébaran': [
  ['Cette étoile orangée s’appelle Aldébaran. Et si elle a l’air un peu triste, c’est qu’elle a une histoire.', .96],
  ['Pour les Nama, c’est un chasseur. Ses femmes, les Pléiades, l’avaient envoyé chercher trois zèbres, mais sa flèche les manqua.', 1],
  ['Il n’a jamais osé rentrer. Alors il reste là, à mi-chemin, à regarder de loin la lumière de sa maison.', .93]],
'Bételgeuse': [
  ['Voici Bételgeuse, la géante rouge. Si elle prenait la place de notre Soleil, elle avalerait la Terre, et Mars avec.', .97],
  ['Pour les Nama, c’est un lion. Tapi dans l’ombre, il guette les trois zèbres d’Orion, tout près de la flèche perdue du chasseur.', .97],
  ['Un jour, dans très longtemps peut-être, elle s’éteindra dans un feu d’artifice si grand qu’on le verra en plein jour.', .95]],
'Orion': [
  ['Voici Orion, le grand chasseur. Mais ici, dans le sud, le monde est à l’envers… et le voilà qui marche sur la tête !', 1],
  ['Au milieu, trois étoiles bien alignées : c’est sa ceinture. Les Nama, eux, y voient trois zèbres qui galopent dans la plaine.', 1],
  ['Les Tswana racontent encore autre chose : ce sont trois cochons sauvages, et les petites étoiles d’à côté sont trois chiens lancés à leur poursuite.', 1.02],
  ['Une même lumière, et trois histoires. Laquelle préfères-tu ?', .94]],
'Nébuleuse d’Orion': [
  ['Juste à côté des trois étoiles d’Orion, cherche une tache floue, légère comme un souffle sur une vitre.', .95],
  ['C’est un berceau. Au cœur de ce grand nuage, des centaines d’étoiles sont en train de naître, en ce moment même.', .97],
  ['Elles sont à plus de mille trois cents années-lumière, et pourtant tu peux voir leur maison, sans rien d’autre que tes yeux.', .96]],
'Grand Nuage de Magellan': [
  ['Vois-tu ce petit nuage pâle, posé là, tout doucement, dans le noir ? Souffle dessus, si tu veux : aucun vent ne pourra l’emporter.', .97],
  ['Car ce n’est pas un nuage. C’est le Grand Nuage de Magellan, un autre royaume, une galaxie entière avec ses milliards de soleils.', .97],
  ['La lumière que tu reçois ce soir l’a quitté il y a cent soixante mille ans. Elle a traversé le silence, sans jamais se reposer, pour finir son voyage au fond de tes yeux.', .94],
  ['Les San, eux, y voyaient un steenbok, une petite antilope aux grandes oreilles, qui broute sans bruit dans la plaine des étoiles.', 1],
  ['Chut… ne bouge plus. Elle t’a peut-être entendu.', .9]],
'Petit Nuage de Magellan': [
  ['Le Grand Nuage a un petit frère. Le voici, plus discret, qui flotte non loin de lui.', .97],
  ['C’est aussi une galaxie, si lointaine que sa lumière a mis deux cent mille ans pour arriver jusqu’à toi.', .95],
  ['Les San y voyaient encore une petite antilope. Regarde comme elles broutent ensemble, là-haut, loin des lions.', .97]],
'47 Tucanae': [
  ['On dirait une étoile un peu floue, tout près du Petit Nuage. Mais approche…', .94],
  ['C’est une ruche ! Près d’un million d’étoiles y vivent, serrées les unes contre les autres, depuis plus de dix milliards d’années.', 1],
  ['Là-bas, la nuit doit être magnifique : le ciel tout entier y est rempli de lumière.', .95]],
'Oméga du Centaure': [
  ['Voici un trésor : dix millions de soleils, réunis dans une seule boule de lumière.', .96],
  ['On pense que c’était autrefois le cœur d’une petite galaxie. La Voie lactée l’aurait avalée, il y a très longtemps, en ne laissant que ce joyau.', .97]],
'Nébuleuse de la Carène': [
  ['Vois-tu cette lueur, posée sur le long ruban de la Voie lactée ? C’est un grand nuage rose, où naissent des étoiles géantes.', .96],
  ['L’une d’elles, Êta de la Carène, eut un jour une terrible colère. Elle grandit, elle flamboya, et devint l’une des plus brillantes du ciel.', 1.02],
  ['Puis elle se cacha de nouveau dans son nuage. Elle y est toujours… et personne ne sait quand elle se fâchera encore.', .93]],
'Sac de Charbon': [
  ['Ici, au milieu de la Voie lactée, on dirait que quelqu’un a laissé une porte ouverte sur le noir.', .94],
  ['Mais ce n’est pas un trou. C’est un voile de poussière, si épais qu’il cache toutes les étoiles derrière lui.', .98],
  ['Et dans ce voile, un jour, de nouveaux soleils s’allumeront peut-être.', .93]],
'Voie lactée': [
  ['Il était une fois, il y a bien longtemps, une jeune fille au cœur fier et au caractère de feu.', .95],
  ['Un soir, sa mère fit griller de délicieuses racines, dont le parfum flottait jusqu’aux premières étoiles. Mais elle ne voulut pas lui en donner une seule.', 1],
  ['La jeune fille se fâcha, si fort, si fort, qu’elle attrapa les racines et les cendres du foyer, et lança tout vers le ciel !', 1.05],
  ['Et les cendres montèrent… plus haut que les arbres, plus haut que les collines, plus haut que le vent.', .92],
  ['Elles s’étirèrent d’un bout à l’autre de la nuit, et devinrent ce long chemin de lumière que l’on appelle la Voie lactée.', .95],
  ['Quant aux racines, elles rougeoient encore, là-haut : ce sont les étoiles rouges et les étoiles blanches.', 1],
  ['Voilà ce que racontent les San. Alors, si un jour tu te fâches très fort… qui sait ce que tu allumeras dans le ciel ?', .95]],
'Centre de la Voie lactée': [
  ['Regarde bien dans cette direction : c’est là que bat le cœur de notre galaxie.', .95],
  ['Tout tourne autour de lui, lentement : le Soleil, la Terre, et toi aussi. Un seul tour dure plus de deux cents millions d’années.', .97],
  ['Et au milieu, bien caché, dort un trou noir, lourd comme quatre millions de soleils.', .92]],
'Galaxie d’Andromède': [
  ['Cette petite tache pâle est l’une des choses les plus lointaines que tes yeux puissent voir.', .95],
  ['C’est Andromède, une grande galaxie comme la nôtre. Sa lumière est partie il y a deux millions et demi d’années, quand les tout premiers humains marchaient en Afrique.', .97],
  ['Elle a voyagé tout ce temps… et elle arrive ce soir, juste pour toi.', .92]],
'Lune': [
  ['Bonsoir, la Lune. Un peuple khoïkhoï l’appelait celle qui revient, car elle s’en va toujours, et toujours elle revient.', .96],
  ['À la nouvelle lune, et à la pleine lune, on chantait et l’on dansait pour elle.', 1],
  ['Regarde-la bien : ici, elle a la tête en bas ! Et si tu suis le bord, entre l’ombre et la lumière, tu devineras ses montagnes et ses cratères.', .98]],
'Saturne': [
  ['Ce point doré, qui ne tremble presque pas, c’est Saturne, la reine aux anneaux.', .96],
  ['Sa couronne est faite de milliards de morceaux de glace. Certains sont petits comme un grain de sable, d’autres grands comme une maison.', 1],
  ['À l’œil nu, elle garde son secret. Il faut une petite lunette pour l’apercevoir.', .95]],
'Jupiter': [
  ['Voici Jupiter, le roi des planètes. Il est si grand que plus de mille Terres pourraient s’y cacher.', .98],
  ['Il ne voyage jamais seul. Quatre grandes lunes l’accompagnent, alignées comme des perles. Galilée les découvrit il y a plus de quatre cents ans.', 1],
  ['Et sur son visage souffle une tempête plus large que la Terre, qui tourne, qui tourne, et ne s’endort jamais.', .95]],
'Mars': [
  ['Regarde cette braise. C’est Mars, la planète rouge.', .95],
  ['Son secret, tu le connais déjà : c’est la rouille, la même qui colore les dunes du Namib.', .98],
  ['Là-haut aussi, il y a des dunes, du vent, et des soirs qui tombent. Mais là-bas, quand le soleil se couche, le ciel devient bleu autour de lui.', .95]],
'Vénus': [
  ['On l’appelle l’étoile du berger. Pourtant, ce n’est pas une étoile : c’est Vénus, la planète la plus brillante du ciel.', .97],
  ['Sous son grand manteau de nuages, il fait plus de quatre cent cinquante degrés.', 1],
  ['Elle est très belle… mais il vaut mieux l’aimer de loin.', .93]],
'Mercure': [
  ['Voici la plus pressée des planètes. Mercure fait le tour du Soleil en quatre-vingt-huit jours à peine.', 1.02],
  ['Elle ne s’éloigne jamais de lui. Alors, pour la voir, il faut l’attendre au crépuscule, ou la surprendre à l’aube.', .96]],
'Antarès': [
  ['Au cœur du Scorpion brille une étoile rouge comme un charbon ardent.', .95],
  ['On l’a nommée Antarès, le rival de Mars. Quand la planète passe près d’elle, on ne sait plus très bien laquelle est la plus rouge.', .98]],
Cru: 'Croix du Sud', Ori: 'Orion',
Car: [...argo, ['Et la lanterne qui éclaire sa route, c’est Canopus.', .93]], Pup: argo, Vel: argo,
Tuc: [...marins, ['Et le Toucan veille sur deux trésors : le Petit Nuage de Magellan, et une ruche d’un million d’étoiles.', .96]],
Men: [
  ['Au Cap, tout au bout de l’Afrique, une montagne plate porte souvent une nappe de brume. On l’appelle la montagne de la Table.', .97],
  ['Le savant Nicolas-Louis de Lacaille, qui observait à ses pieds, l’accrocha un jour dans le ciel. Et pour la nappe, il avait déjà tout prêt le Grand Nuage de Magellan.', .98]],
Oct: [...lacaille.slice(0, 2), ['L’Octant garde le pôle sud du ciel. C’est autour de lui que tourne toute la nuit.', .94]],
Ant: lacaille, Cae: lacaille, Cir: lacaille, For: lacaille, Hor: lacaille, Mic: lacaille, Nor: lacaille, Pic: lacaille, Pyx: lacaille, Ret: lacaille, Scl: lacaille, Tel: lacaille,
Aps: marins, Cha: marins, Dor: marins, Gru: marins, Hyi: marins, Ind: marins, Mus: marins, Pav: marins, Phe: marins, TrA: marins, Vol: marins,
Eri: [
  ['Voici un fleuve sans eau. Il prend sa source au pied d’Orion, et serpente, d’étoile en étoile, jusque tout au sud.', .95],
  ['Depuis la Belgique, on ne voit jamais où il finit. Mais ici, tu peux le suivre jusqu’à son embouchure : Achernar.', .97]],
CMa: [
  ['Un grand chien suit Orion à travers toute la nuit, sans jamais le perdre de vue.', .97],
  ['Sur son poitrail brille Sirius, comme une médaille, la plus belle du ciel.', .95]],
Tau: [
  ['Un jour, Zeus tomba amoureux d’une princesse nommée Europe. Pour l’approcher, il se changea en un taureau si doux qu’elle grimpa sur son dos.', .98],
  ['Il l’emporta par-delà la mer. Son œil rouge, c’est Aldébaran, et sur son épaule brillent les Pléiades.', .97]],
Cet: [
  ['Méfie-toi de l’eau qui dort… Voici le monstre marin, envoyé pour dévorer la princesse Andromède.', .95],
  ['Dans son cou se cache Mira, la merveilleuse : une étoile qui s’éteint à nos yeux, puis revient, tous les onze mois environ.', .97]],
Leo: [
  ['Aucune flèche ne pouvait blesser le lion de Némée. Seul Hercule en vint à bout, à mains nues.', .98],
  ['Les dieux le couchèrent parmi les étoiles. Et vu d’ici, le voilà sur le dos, comme un gros chat qui dort.', .96]],
Gem: [
  ['Castor et Pollux étaient deux frères que rien ne pouvait séparer. Alors Zeus les installa côte à côte, pour toujours.', .97],
  ['Les San y voient plutôt deux antilopes, deux femelles éland, qui suivent leur mâle : l’étoile Procyon.', .98]],
Sco: [
  ['Orion se vantait de pouvoir vaincre toutes les bêtes du monde. Alors on lui envoya… un tout petit scorpion.', .97],
  ['Depuis, les dieux les tiennent aux deux bouts du ciel. Quand l’un se lève, l’autre s’enfuit derrière l’horizon.', 1]],
Cen: [
  ['Mi-homme, mi-cheval, le Centaure galope tout au sud, et enjambe la Croix du Sud.', .98],
  ['Au bout de sa patte avant brille Alpha, l’étoile la plus proche de notre Soleil.', .96]],
Sgr: [
  ['Un archer tend son arc, et vise le cœur du Scorpion. Il ne tire jamais, mais il ne le quitte pas des yeux.', .96],
  ['Derrière lui, la Voie lactée s’élargit et s’illumine : c’est là que se cache le centre de notre galaxie.', .97]],
Peg: [
  ['Quand Persée vainquit Méduse, un cheval ailé jaillit, blanc comme l’écume, et s’envola vers les étoiles.', .98],
  ['Cherche un grand carré presque vide : c’est le corps de Pégase, qui plane au-dessus du nord.', .97]],
And: [
  ['Pour apaiser un monstre, on avait enchaîné la princesse Andromède à un rocher, face à la mer.', .96],
  ['Mais Persée arriva à temps. Et près d’elle flotte une petite tache pâle : une galaxie entière.', .98]],
Per: [
  ['Voici Persée, le héros. Il tient encore à la main la tête de Méduse, dont le regard changeait les vivants en pierre.', .97],
  ['Son œil s’appelle Algol. Et tous les trois jours, ou presque… il cligne.', .9]],
Lep: [
  ['Tout près d’Orion, un petit lièvre retient son souffle.', .93],
  ['Le chasseur regarde le ciel, le chien regarde ailleurs… Chut. Il passera peut-être inaperçu.', .95]],
PsA: [
  ['Le Verseau renverse sa cruche, et toute l’eau du ciel coule vers un seul poisson.', .97],
  ['Sa bouche grande ouverte, c’est Fomalhaut, une étoile bien seule, dans un coin tranquille de la nuit.', .95]],
Hya: [
  ['Voici la plus longue de toutes les constellations. Quand sa tête se lève, il faut attendre des heures pour voir sa queue.', .97],
  ['Elle glisse, elle ondule, sans un bruit, sur plus d’un quart du tour du ciel.', .93]]
};
}
