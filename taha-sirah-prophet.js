(()=>{"use strict";if(window.__tahaSirahBoxLoaded)return;window.__tahaSirahBoxLoaded=true;
const isTahaSirahTeacher=()=>{
 const profile=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||{};
 const role=String(profile.role||profile.user_role||profile.account_role||profile.type||"").toLowerCase().replace(/[\s_-]+/g,"");
 const allowed=["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"];
 const tools=document.querySelector("#adminTools,.folder-admin-tools,#student-admin-courses");
 const visibleTools=!!(tools&&!tools.hidden&&getComputedStyle(tools).display!=="none"&&getComputedStyle(tools).visibility!=="hidden");
 return allowed.includes(role)||visibleTools;
};
const L=[
["مَنْ هُوَ النَّبِيُّ مُحَمَّدٌ ﷺ؟","Muhammad ﷺ est le Messager d’Allah et le dernier prophète. Il a appelé à adorer Allah seul, à la justice et aux bonnes œuvres.","Muhammad ﷺ is Allah’s Messenger and the final prophet. He called people to worship Allah alone, uphold justice and do good.","Muhammad ﷺ mooy Yonnente Yàlla mujj. Mu woo nit ñi ñu jaamu Yàlla rekk, def jub ak jëf yu baax.","مُحَمَّدٌ ﷺ رَسُولُ اللَّهِ وَخَاتَمُ النَّبِيِّينَ، دَعَا إِلَى تَوْحِيدِ اللَّهِ وَالْعَدْلِ وَالْعَمَلِ الصَّالِحِ.","Quel est son message principal ?","Adorer Allah seul","Chercher la richesse","Dominer les peuples",0,"Il a appelé à adorer Allah seul."],
["مَوْلِدُهُ وَنَسَبُهُ ﷺ","Il est né à La Mecque, dans l’année de l’Éléphant, vers 570/571. Il appartenait à Quraysh, Banū Hāshim. Le jour exact est discuté ; le 12 rabīʿ al-awwal est une date célèbre.","He was born in Makkah in the Year of the Elephant, around 570/571 CE, among Quraysh, Banū Hāshim. The exact day is disputed; 12 Rabīʿ al-Awwal is a well-known view.","Mu ngi juddu Màkka, atum Elefant, ci lu tollook 570/571. Bokkoon na ci Quraysh, Banu Hashim. Bés bi am na ñu wuute ci moom.","وُلِدَ بِمَكَّةَ فِي عَامِ الْفِيلِ نَحْوَ سَنَةِ ٥٧٠/٥٧١م، مِنْ قُرَيْشٍ بَنِي هَاشِمٍ. وَاخْتُلِفَ فِي يَوْمِ مَوْلِدِهِ.","Où est-il né ?","Médine","La Mecque","Ṭā’if",1,"Il est né à La Mecque."],
["وَالِدَاهُ وَوَفَاتُهُمَا","Son père ʿAbd Allāh mourut avant sa naissance selon l’avis le plus répandu. Sa mère Āminah mourut lorsqu’il avait environ six ans, à al-Abwā’.","His father ʿAbd Allāh died before his birth according to the common view. His mother Āminah died when he was about six, at al-Abwā’.","Baayam Abdallah dee na bala juddu, ci xalaat bi gën a siiw. Yaayam Aminah dee na bi mu amee juróom-benn at ci lu tollook.","تُوُفِّيَ أَبُوهُ عَبْدُ اللَّهِ قَبْلَ وِلَادَتِهِ عَلَى الْمَشْهُورِ، وَتُوُفِّيَتْ أُمُّهُ آمِنَةُ وَهُوَ نَحْوَ سِتِّ سِنِينَ.","Comment s’appelait sa mère ?","Āminah bint Wahb","Ḥalīmah","Khadījah",0,"Sa mère était Āminah bint Wahb."],
["مَنْ كَفَلَهُ وَرَعَاهُ؟","Après sa mère, son grand-père ʿAbd al-Muṭṭalib prit soin de lui. Puis son oncle Abū Ṭālib le protégea.","After his mother’s death, his grandfather ʿAbd al-Muṭṭalib cared for him. Then his uncle Abū Ṭālib protected him.","Gannaaw yaayam, maamam Abd al-Muttalib toppatoo ko. Gannaaw loolu baayam-ndey Abou Talib aar ko.","كَفَلَهُ جَدُّهُ عَبْدُ الْمُطَّلِبِ، ثُمَّ عَمُّهُ أَبُو طَالِبٍ.","Qui l’a protégé après son grand-père ?","Abū Ṭālib","Abū Lahab","Bilāl",0,"Son oncle Abū Ṭālib."],
["مَنْ أَرْضَعَتْهُ؟","Sa mère l’allaita d’abord. Thuwaybah et Ḥalīmah as-Saʿdiyyah comptent parmi ses nourrices ; il grandit quelque temps chez Ḥalīmah.","His mother nursed him first. Thuwaybah and Ḥalīmah as-Saʿdiyyah were among his wet nurses; he spent part of his childhood with Ḥalīmah.","Yaayam moo ko nàmpal ci ndoorte. Thuwaybah ak Halimah as-Saʿdiyyah bokk nañu ci jigéen ñi ko nàmpal.","أَرْضَعَتْهُ أُمُّهُ أَوَّلًا، وَمِمَّنْ أَرْضَعْنَهُ ثُوَيْبَةُ وَحَلِيمَةُ السَّعْدِيَّةُ.","Qui fut sa nourrice célèbre chez Banū Saʿd ?","Ḥalīmah as-Saʿdiyyah","ʿĀʾishah","Fāṭimah",0,"Ḥalīmah as-Saʿdiyyah."],
["مِهَنُهُ قَبْلَ النُّبُوَّةِ","Il garda les troupeaux dans sa jeunesse, puis travailla dans le commerce. Il était connu pour sa sincérité et sa loyauté.","He tended sheep in his youth, then worked in trade. He was known for honesty and trustworthiness.","Ci ndawtalam dafa sàmm xar, gannaaw loolu mu liggéey ci jaay ak jënd. Ñu xamoon ko ci dëgg ak kóolute.","رَعَى الْغَنَمَ فِي شَبَابِهِ، ثُمَّ عَمِلَ فِي التِّجَارَةِ، وَعُرِفَ بِالصِّدْقِ وَالْأَمَانَةِ.","Quel travail exerça-t-il dans sa jeunesse ?","Garder les troupeaux","Forgeron","Marin",0,"Il gardait les troupeaux, puis fit du commerce."],
["زَوَاجُهُ مِنْ خَدِيجَةَ","Il épousa Khadījah bint Khuwaylid avant la révélation. Elle fut la première à croire en lui et le soutint.","He married Khadījah bint Khuwaylid before revelation. She was the first to believe in him and supported him.","Mu séy Khadijah bint Khuwaylid bala wàhiy wi. Moo jëkk a gëm ko te taxaw ci wetam.","تَزَوَّجَ خَدِيجَةَ بِنْتَ خُوَيْلِدٍ، وَكَانَتْ أَوَّلَ مَنْ آمَنَ بِهِ.","Qui fut sa première épouse ?","Khadījah","Ḥafṣah","Maymūnah",0,"Khadījah bint Khuwaylid."],
["بِدَايَةُ الْوَحْيِ وَمَكَانُهُ","À quarante ans, pendant Ramadan, la révélation commença dans la grotte de Ḥirā’, près de La Mecque. Jibrīl lui transmit les premiers versets d’al-ʿAlaq.","At forty, during Ramadan, revelation began in the cave of Ḥirā’ near Makkah. Jibrīl conveyed the opening verses of al-ʿAlaq.","Bi mu amee ñeent-fukk at, ci Ramadan, wàhiy wi tàmbali ci xunt Hira, jege Màkka. Jibril jox ko aaya yi njëkk ci Al-Alaq.","بَدَأَ الْوَحْيُ وَهُوَ ابْنُ أَرْبَعِينَ سَنَةً فِي رَمَضَانَ بِغَارِ حِرَاءَ، وَنَزَلَتْ أَوَائِلُ سُورَةِ الْعَلَقِ.","Où la révélation a-t-elle commencé ?","À Ḥirā’","À Badr","À Médine",0,"Dans la grotte de Ḥirā’."],
["أَخْلَاقُهُ وَصِفَاتُهُ","Il était véridique, digne de confiance, miséricordieux, humble, patient et généreux. Il pardonnait et traitait bien sa famille et ses voisins.","He was truthful, trustworthy, merciful, humble, patient and generous. He forgave and treated his family and neighbours well.","Dafa doon ku dëggu, ku ñu wóolu, ku yërëm, toroxlu, muñ te baax. Dafa baaloon te defal njabootam lu baax.","كَانَ صَادِقًا أَمِينًا، رَحِيمًا مُتَوَاضِعًا، صَبُورًا كَرِيمًا، يُحْسِنُ إِلَى أَهْلِهِ وَجِيرَانِهِ.","Quelle qualité le caractérisait ?","La trahison","La véracité et la confiance","L’orgueil",1,"La véracité et la confiance : aṣ-Ṣādiq al-Amīn."],
["زَوْجَاتُهُ أُمَّهَاتُ الْمُؤْمِنِينَ","Parmi ses épouses : Khadījah, Sawdah, ʿĀʾishah, Ḥafṣah, Zaynab, Umm Salamah, Juwayriyyah, Umm Ḥabībah, Ṣafiyyah et Maymūnah (qu’Allah les agrée).","His wives, the Mothers of the Believers, included Khadījah, Sawdah, ʿĀʾishah, Ḥafṣah, Zaynab, Umm Salamah, Juwayriyyah, Umm Ḥabībah, Ṣafiyyah and Maymūnah.","Ci soxna yi mu séye am na Khadijah, Sawdah, Aishah, Hafsah, Zaynab, Umm Salamah, Juwayriyyah, Umm Habibah, Safiyyah ak Maymunah. Yàlla na leen gërëm.","مِنْ أَزْوَاجِهِ أُمَّهَاتُ الْمُؤْمِنِينَ: خَدِيجَةُ، سَوْدَةُ، عَائِشَةُ، حَفْصَةُ، زَيْنَبُ، أُمُّ سَلَمَةَ، جُوَيْرِيَّةُ، أُمُّ حَبِيبَةَ، صَفِيَّةُ، مَيْمُونَةُ رَضِيَ اللَّهُ عَنْهُنَّ.","Comment appelle-t-on ses épouses ?","Les Mères des croyants","Les califes","Les Ansār",0,"أُمَّهَاتُ الْمُؤْمِنِينَ — les Mères des croyants."],
["أَوْلَادُهُ ﷺ","Il eut sept enfants : trois fils — al-Qāsim, ʿAbd Allāh et Ibrāhīm — et quatre filles — Zaynab, Ruqayyah, Umm Kulthūm et Fāṭimah.","He had seven children: sons al-Qāsim, ʿAbd Allāh and Ibrāhīm; daughters Zaynab, Ruqayyah, Umm Kulthūm and Fāṭimah.","Am na woon juróom-ñaari doom: góor ñett ak jigéen ñeent. Góor yi mooy Al-Qasim, Abdallah ak Ibrahim.","كَانَ لَهُ سَبْعَةُ أَوْلَادٍ: الْقَاسِمُ وَعَبْدُ اللَّهِ وَإِبْرَاهِيمُ، وَزَيْنَبُ وَرُقَيَّةُ وَأُمُّ كُلْثُومٍ وَفَاطِمَةُ.","Combien d’enfants eut-il ?","Cinq","Sept","Neuf",1,"Sept : trois fils et quatre filles."],
["الْهِجْرَةُ إِلَى الْمَدِينَةِ","En 622, il émigra de La Mecque à Yathrib, appelée ensuite al-Madīnah. Cette émigration marque le début du calendrier hégirien.","In 622 CE, he migrated from Makkah to Yathrib, later called Madinah. This migration marks the beginning of the Hijri calendar.","Ci atum 622, mu jóge Màkka dem Yathrib, bi ñu tudde Madinah. Hijra boobu moo tàmbali atum Hijri.","هَاجَرَ مِنْ مَكَّةَ إِلَى يَثْرِبَ سَنَةَ ٦٢٢م، وَسُمِّيَتْ بَعْدَ ذَلِكَ الْمَدِينَةَ، وَبِالْهِجْرَةِ بَدَأَ التَّارِيخُ الْهِجْرِيُّ.","En quelle année eut lieu l’Hégire ?","610","622","632",1,"En 622 de l’ère chrétienne."],
["غَزْوَةُ بَدْرٍ","Badr eut lieu en Ramadan, en l’an 2 H (624). Les musulmans remportèrent une victoire importante malgré leur infériorité numérique.","Badr took place in Ramadan, 2 AH (624 CE). The Muslims won an important victory despite being outnumbered.","Badr amoon na ci Ramadan, atum 2 Hijri (624). Musalma yi am fa ndam doonte ñu néewoon ci lim.","وَقَعَتْ غَزْوَةُ بَدْرٍ فِي رَمَضَانَ سَنَةَ ٢هـ (٦٢٤م)، وَانْتَصَرَ الْمُسْلِمُونَ مَعَ قِلَّةِ عَدَدِهِمْ.","Badr eut lieu en quelle année ?","2 H","3 H","8 H",0,"En l’an 2 H."],
["غَزْوَةُ أُحُدٍ","Uḥud eut lieu en l’an 3 H (625), près de Médine. Elle enseigne l’obéissance, la patience et l’importance de suivre les consignes.","Uḥud took place in 3 AH (625 CE), near Madinah. It teaches obedience, patience and the importance of following instructions.","Uhud amoon na ci atum 3 Hijri (625), jege Madinah. Mu jàngal déggal ndigal ak muñ.","وَقَعَتْ غَزْوَةُ أُحُدٍ سَنَةَ ٣هـ (٦٢٥م) قُرْبَ الْمَدِينَةِ، وَفِيهَا دَرْسٌ فِي الطَّاعَةِ وَالصَّبْرِ.","Uḥud eut lieu en quelle année ?","2 H","3 H","9 H",1,"En l’an 3 H."],
["غَزْوَةُ الْخَنْدَقِ","La bataille du Fossé (al-Khandaq), ou des Coalisés, eut lieu en l’an 5 H (627). Les musulmans creusèrent un fossé pour défendre Médine.","The Battle of the Trench, or Confederates, took place in 5 AH (627). Muslims dug a trench to defend Madinah.","Xare Al-Khandaq amoon na ci atum 5 Hijri (627). Musalma yi gasoon nañu bant ngir aar Madinah.","وَقَعَتْ غَزْوَةُ الْخَنْدَقِ سَنَةَ ٥هـ (٦٢٧م)، وَحَفَرَ الْمُسْلِمُونَ خَنْدَقًا لِلدِّفَاعِ عَنِ الْمَدِينَةِ.","Quel moyen défensif fut utilisé ?","Un fossé","Un navire","Un mur de glace",0,"Ils creusèrent un fossé."],
["صُلْحُ الْحُدَيْبِيَةِ","Le pacte d’al-Ḥudaybiyyah fut conclu en l’an 6 H (628). Il ouvrit une période de paix qui facilita la diffusion de l’islam.","The Treaty of al-Ḥudaybiyyah was concluded in 6 AH (628). It opened a period of peace that helped Islam spread.","Jàmmu Al-Hudaybiyyah amoon na ci atum 6 Hijri (628). Mu ubbi jamono jàmm te Lislaam tas.","عُقِدَ صُلْحُ الْحُدَيْبِيَةِ سَنَةَ ٦هـ (٦٢٨م)، وَفَتَحَ بَابَ السَّلَامِ وَسَاعَدَ عَلَى انْتِشَارِ الْإِسْلَامِ.","Le pacte fut conclu en quelle année ?","5 H","6 H","8 H",1,"En l’an 6 H."],
["فَتْحُ مَكَّةَ","La conquête de La Mecque eut lieu en Ramadan, en l’an 8 H (630). Le Prophète ﷺ entra avec humilité et pardonna à de nombreux habitants.","The Conquest of Makkah took place in Ramadan, 8 AH (630). The Prophet ﷺ entered humbly and forgave many inhabitants.","Fàttaliku Màkka amoon na ci Ramadan, atum 8 Hijri (630). Yonnente bi dugg ci toroxlu te baal nit ñu bari.","وَقَعَ فَتْحُ مَكَّةَ فِي رَمَضَانَ سَنَةَ ٨هـ (٦٣٠م)، وَدَخَلَ النَّبِيُّ ﷺ مُتَوَاضِعًا وَعَفَا عَنْ كَثِيرٍ.","Quand eut lieu la conquête de La Mecque ?","8 H","2 H","10 H",0,"En Ramadan, l’an 8 H."],
["غَزْوَةُ حُنَيْنٍ","Ḥunayn eut lieu en l’an 8 H, après la conquête de La Mecque. Elle rappelle que la victoire vient d’Allah et non du nombre seul.","Ḥunayn took place in 8 AH, after the Conquest of Makkah. It reminds believers that victory comes from Allah, not numbers alone.","Hunayn amoon na ci atum 8 Hijri gannaaw Fàttaliku Màkka. Ndam ci Yàlla la jóge, du lim rekk.","وَقَعَتْ غَزْوَةُ حُنَيْنٍ سَنَةَ ٨هـ بَعْدَ فَتْحِ مَكَّةَ، وَالنَّصْرُ مِنْ عِنْدِ اللَّهِ.","Hunayn eut lieu après quel événement ?","Badr","La conquête de La Mecque","L’Hégire",1,"Après la conquête de La Mecque."],
["غَزْوَةُ تَبُوكَ","L’expédition de Tabūk eut lieu en l’an 9 H (630/631), dans des conditions difficiles. Elle montra le sacrifice et la solidarité des croyants.","The expedition of Tabūk took place in 9 AH (630/631), under difficult conditions. It showed the believers’ sacrifice and solidarity.","Mbooloo Tabuk amoon na ci atum 9 Hijri ci xaalis yu metti. Mu feeñal jébbalu ak booloo.","كَانَتْ غَزْوَةُ تَبُوكَ سَنَةَ ٩هـ فِي ظُرُوفٍ شَاقَّةٍ، وَظَهَرَ فِيهَا الْبَذْلُ وَالتَّضَامُنُ.","Tabūk eut lieu en quelle année ?","9 H","3 H","11 H",0,"En l’an 9 H."],
["مِنْ مُعْجِزَاتِهِ ﷺ","Sa plus grande preuve durable est le Coran. Parmi les miracles rapportés : le partage de la lune, l’eau jaillissant entre ses doigts et la multiplication de la nourriture, par la permission d’Allah.","His greatest lasting sign is the Qur’an. Reported miracles include the splitting of the moon, water flowing between his fingers and food multiplying, by Allah’s permission.","Màndargaam mu gën a sax mooy Al-Qur'aan. Ci kéemaan yi ñu nettali am na séddale weer wi ak ndox muy génn ci baaraamam, ci ndigalu Yàlla.","أَعْظَمُ مُعْجِزَاتِهِ الْبَاقِيَةُ الْقُرْآنُ، وَمِنَ الْمُعْجِزَاتِ انْشِقَاقُ الْقَمَرِ وَنَبْعُ الْمَاءِ مِنْ بَيْنِ أَصَابِعِهِ بِإِذْنِ اللَّهِ.","Quelle est sa plus grande preuve durable ?","Le Coran","Un palais","Une épée",0,"Le Noble Coran."],
["مَاذَا تَرَكَ لِلْأُمَّةِ؟","Il a transmis le Coran et la Sunna, enseigné le tawḥīd, la prière, la miséricorde, la justice et la fraternité.","He conveyed the Qur’an and Sunnah, teaching tawḥīd, prayer, mercy, justice and brotherhood.","Mu jële na Al-Qur'aan ak Sunnah, jàngale tawhiid, julli, yërmande, jub ak mbokk.","بَلَّغَ الْقُرْآنَ وَالسُّنَّةَ، وَعَلَّمَ التَّوْحِيدَ وَالصَّلَاةَ وَالرَّحْمَةَ وَالْعَدْلَ وَالْأُخُوَّةَ.","Quels fondements a-t-il transmis ?","Le Coran et la Sunna","La poésie et le commerce","Les palais et les richesses",0,"Le Coran et la Sunna."],
["وَفَاتُهُ ﷺ","Il mourut à Médine en l’an 11 H (632), à l’âge de 63 ans selon l’avis le plus connu. Il fut enterré dans la chambre de ʿĀʾishah.","He died in Madinah in 11 AH (632), aged 63 according to the well-known view. He was buried in ʿĀʾishah’s room.","Mu dee na ci Madinah ci atum 11 Hijri (632), am na woon 63 at ci xalaat bi siiw. Ñu suul ko ca néegu Aishah.","تُوُفِّيَ بِالْمَدِينَةِ سَنَةَ ١١هـ (٦٣٢م)، وَكَانَ عُمْرُهُ ٦٣ سَنَةً عَلَى الْمَشْهُورِ، وَدُفِنَ فِي حُجْرَةِ عَائِشَةَ.","Où est-il décédé ?","À La Mecque","À Médine","À Ṭā’if",1,"À Médine, en l’an 11 H."],
["وَالِدَاهُ ﷺ: عَبْدُ اللَّهِ وَآمِنَةُ بِنْتُ وَهْبٍ","Le père du Prophète ﷺ était ʿAbd Allāh ibn ʿAbd al-Muṭṭalib et sa mère Āminah bint Wahb. Selon l’avis le plus répandu, ʿAbd Allāh mourut avant la naissance de Muhammad ﷺ. Sa mère prit soin de lui durant ses premières années. Il grandit donc orphelin de père, puis perdit sa mère vers l’âge de six ans, à al-Abwā’.","The Prophet’s father was ʿAbd Allāh ibn ʿAbd al-Muṭṭalib and his mother was Āminah bint Wahb. According to the best-known report, ʿAbd Allāh died before Muhammad ﷺ was born. His mother cared for him in his earliest years. He was therefore born without his father, then lost his mother at about six years old at al-Abwā’.","Baay Yonnente bi mooy Abd Allah ibn Abd al-Muttalib, yaayam mooy Aminah bint Wahb. Ci nettali bi gën a siiw, baayam dee na bala mu juddu. Yaayam moo ko toppatoo ci ndoorteelu dundam. Mu nekkoon ku amul baay, te gannaaw loolu yaayam dee na bi mu amee lu tollook juróom-benn at.","كَانَ أَبُو النَّبِيِّ ﷺ عَبْدَ اللَّهِ بْنَ عَبْدِ الْمُطَّلِبِ، وَأُمُّهُ آمِنَةُ بِنْتُ وَهْبٍ. وَعَلَى الْقَوْلِ الْمَشْهُورِ تُوُفِّيَ عَبْدُ اللَّهِ قَبْلَ مَوْلِدِهِ ﷺ، فَنَشَأَ النَّبِيُّ يَتِيمَ الْأَبِ، وَكَانَتْ أُمُّهُ تَرْعَاهُ فِي سَنَوَاتِهِ الْأُولَى. ثُمَّ تُوُفِّيَتْ آمِنَةُ وَهُوَ نَحْوَ سِتِّ سِنِينَ بِالْأَبْوَاءِ.","ما اسْمُ أَبِي النَّبِيِّ ﷺ وَأُمِّهِ؟","عَبْدُ اللَّهِ وَآمِنَةُ بِنْتُ وَهْبٍ","أَبُو طَالِبٍ وَخَدِيجَةُ","عَبْدُ الْمُطَّلِبِ وَحَلِيمَةُ",0,"Son père était ʿAbd Allāh et sa mère Āminah bint Wahb."],
["رَضَاعَتُهُ ﷺ: أُمُّهُ وَثُوَيْبَةُ","Après sa naissance, sa mère Āminah l’allaita. Les récits de la Sīrah mentionnent aussi Thuwaybah, une femme de la maison d’Abū Lahab, parmi celles qui l’allaitèrent avant son séjour chez Ḥalīmah. Les détails et l’ordre précis de certaines narrations anciennes doivent être rapportés avec prudence. Cette étape précède son départ dans le désert auprès de Banū Saʿd.","After his birth, his mother Āminah breastfed him. Sīrah reports also mention Thuwaybah, a woman in Abū Lahab’s household, among those who nursed him before his stay with Ḥalīmah. Details and the exact sequence in some early reports should be conveyed carefully. This stage preceded his stay in the desert with Banū Saʿd.","Gannaaw juddu gi, yaayam Aminah moo ko nàmpal. Nettali Sīrah yi itam dañuy wax Thuwaybah, jigéen ju nekkoon ci kër Abu Lahab, ci ñi ko nàmpal bala mu dem kër Halimah. Am na ay nettali yu war a wax ak moytu ci ay détails. Loolu moo jiitu waxtu wi mu nekkoon ca Banū Saʿd.","بَعْدَ وِلَادَتِهِ ﷺ أَرْضَعَتْهُ أُمُّهُ آمِنَةُ، وَتَذْكُرُ كُتُبُ السِّيرَةِ ثُوَيْبَةَ، وَهِيَ امْرَأَةٌ مِنْ أَهْلِ بَيْتِ أَبِي لَهَبٍ، فِي جُمْلَةِ مَنْ أَرْضَعْنَهُ قَبْلَ إِقَامَتِهِ عِنْدَ حَلِيمَةَ. وَيَنْبَغِي التَّثَبُّتُ فِي تَفَاصِيلِ بَعْضِ الرِّوَايَاتِ وَتَرْتِيبِهَا. ثُمَّ انْتَقَلَ إِلَى بَنِي سَعْدٍ فِي الْبَادِيَةِ.","مَنْ ذَكَرَتْهَا كُتُبُ السِّيرَةِ مِمَّنْ أَرْضَعْنَ النَّبِيَّ ﷺ قَبْلَ حَلِيمَةَ؟","ثُوَيْبَةُ","صَفِيَّةُ","مَيْمُونَةُ",0,"Les récits de la Sīrah mentionnent Thuwaybah avant le séjour chez Ḥalīmah."],
["حَلِيمَةُ السَّعْدِيَّةُ وَبَرَكَةُ رَضَاعَتِهِ ﷺ","Ḥalīmah as-Saʿdiyyah vint de Banū Saʿd à La Mecque pour accueillir un nourrisson. Comme Muhammad ﷺ était orphelin de père, plusieurs nourrices espéraient un enfant dont la famille pourrait mieux les récompenser. Ḥalīmah l’accueillit finalement. Les récits de la Sīrah rapportent qu’après l’avoir pris, elle constata une bénédiction dans sa maison : son animal donna davantage de lait et les conditions de sa famille s’améliorèrent. Elle le ramena ensuite auprès de sa mère, puis il retourna quelque temps auprès d’elle. Ces détails sont rapportés dans les biographies anciennes et doivent être distingués des hadiths authentiques.","Ḥalīmah as-Saʿdiyyah came from Banū Saʿd to Makkah to take a nursing child. Since Muhammad ﷺ was fatherless, some wet nurses hoped for a child whose family could reward them more generously. Ḥalīmah eventually took him. Sīrah accounts report that she noticed blessing in her household: her animal gave more milk and her family’s circumstances improved. She later brought him back to his mother, and he spent further time with her. These details are found in early biographies and should be distinguished from rigorously authentic hadith reports.","Halimah as-Saʿdiyyah jóge woon ci Banū Saʿd dem Màkka ngir jël doom ju mu nàmpal. Ndax Muhammad ﷺ amuloon baay, am na ay jigéen yu doon seet doom ju seen waajur man a fay leen. Halimah moo ko jël mujje. Nettali Sīrah yi wax nañu ne barke feeñ na ci kër gi: mala maam moo am doole te mu gën a joxe meew, xaalis ak dundug njaboot gi yomb. Gannaaw loolu mu delloo ko yaayam, te mu dellu itam ci wetam ci yenn waxtu. Détails yii ci téerey Sīrah lañu jóge; war nañu leen ràññee ak hadith yu sàmmu dëgg.","قَدِمَتْ حَلِيمَةُ السَّعْدِيَّةُ مِنْ بَنِي سَعْدٍ إِلَى مَكَّةَ تَلْتَمِسُ رَضِيعًا تُرْضِعُهُ. وَتَذْكُرُ رِوَايَاتُ السِّيرَةِ أَنَّهَا أَخَذَتِ النَّبِيَّ ﷺ، وَأَنَّهَا رَأَتْ بَرَكَةً فِي بَيْتِهَا بَعْدَ ذَلِكَ؛ فَكَثُرَ لَبَنُ مَاشِيَتِهَا وَتَحَسَّنَتْ أَحْوَالُ أَهْلِهَا. وَأَعَادَتْهُ إِلَى أُمِّهِ، ثُمَّ أَقَامَ عِنْدَهَا مُدَّةً أُخْرَى. وَهَذِهِ التَّفَاصِيلُ مَرْوِيَّةٌ فِي كُتُبِ السِّيرَةِ، فَيَنْبَغِي تَمْيِيزُهَا عَنِ الْأَحَادِيثِ الصَّحِيحَةِ.","مِنْ أَيِّ قَبِيلَةٍ كَانَتْ حَلِيمَةُ السَّعْدِيَّةُ؟","بَنُو سَعْدٍ","بَنُو أُمَيَّةَ","بَنُو تَمِيمٍ",0,"Ḥalīmah as-Saʿdiyyah appartenait à Banū Saʿd."],
["حَادِثَةُ شَقِّ الصَّدْرِ فِي طُفُولَتِهِ ﷺ","Parmi les événements rapportés au sujet de son enfance figure l’ouverture de sa poitrine par les anges, alors qu’il se trouvait auprès de sa famille d’allaitement. Le récit est rapporté dans des hadiths authentiques, notamment dans Ṣaḥīḥ Muslim. Il faut raconter l’événement avec respect, sans ajouter de détails non établis. Cette histoire rappelle la protection d’Allah accordée à Son Messager.","Among the events reported from his childhood is the opening of his chest by angels while he was with his foster family. This account is found in authentic hadith reports, including Ṣaḥīḥ Muslim. It should be told respectfully without adding unsupported details. It reminds believers of Allah’s care for His Messenger.","Ci mbir yi ñu nettali ci ndawtalam am na ubbi guñu ubbi dënnam ci ndigalu malaaka yi, bi mu nekkee ci njabootug nàmp. Nettali bi am na ci hadith yu sàmmu dëgg, rawatina Ṣaḥīḥ Muslim. War nañu ko nettali ci tedd ak moytu ci yokk ay détails yu amul dëgg. Mu fàttali nit ñi aarug Yàlla ci Yonnentam.","وَمِنَ الْأَحْدَاثِ الْمَرْوِيَّةِ فِي طُفُولَتِهِ ﷺ حَادِثَةُ شَقِّ الصَّدْرِ، وَقَدْ وَقَعَتْ وَهُوَ عِنْدَ أَهْلِ رَضَاعَتِهِ. وَرُوِيَتِ الْحَادِثَةُ فِي أَحَادِيثَ صَحِيحَةٍ، مِنْهَا مَا فِي صَحِيحِ مُسْلِمٍ. وَيَنْبَغِي ذِكْرُهَا بِأَدَبٍ مِنْ غَيْرِ زِيَادَةِ تَفَاصِيلَ لَا تَثْبُتُ. وَفِيهَا تَذْكِيرٌ بِحِفْظِ اللَّهِ لِنَبِيِّهِ ﷺ.","أَيْنَ كَانَ النَّبِيُّ ﷺ عِنْدَ وُقُوعِ حَادِثَةِ شَقِّ الصَّدْرِ فِي طُفُولَتِهِ؟","عِنْدَ أَهْلِ رَضَاعَتِهِ","فِي الْمَدِينَةِ بَعْدَ الْهِجْرَةِ","فِي غَزْوَةِ بَدْرٍ",0,"L’événement est rapporté alors qu’il était auprès de sa famille d’allaitement."]
["نَسَبُهُ وَأُسْرَتُهُ ﷺ","Le Prophète Muhammad ﷺ appartenait à Quraysh, au clan des Banū Hāshim. Son père était ʿAbd Allāh ibn ʿAbd al-Muṭṭalib et sa mère Āminah bint Wahb. Son grand-père ʿAbd al-Muṭṭalib était une personnalité connue à La Mecque. Connaître sa famille aide à comprendre son milieu, mais la vraie noblesse se mesure par la foi, la piété et les bonnes actions, non par l’origine seule. Le Prophète ﷺ a enseigné l’humilité et l’égalité des croyants.","The Prophet Muhammad ﷺ belonged to Quraysh, from the Banū Hāshim clan. His father was ʿAbd Allāh ibn ʿAbd al-Muṭṭalib and his mother was Āminah bint Wahb. His grandfather was a respected figure in Makkah. Knowing his family helps us understand his background, but true nobility is measured by faith, piety and good deeds, not ancestry alone. The Prophet ﷺ taught humility and equality.","Yonnente Muhammad ﷺ bokkoon na ci Quraysh, ci Banu Hashim. Baayam mooy Abd Allah ibn Abd al-Muttalib, yaayam mooy Aminah bint Wahb. Maamam Abd al-Muttalib amoon na daraja ci Màkka. Xam njabootam dafay nu dimbali xam fu mu juddu. Waaye tedd gu dëgg ci ngëm, ragal Yàlla ak jëf yu baax la, du askan rekk. Yonnente bi jàngal na toroxlu ak yamale jullit yi.","كَانَ النَّبِيُّ مُحَمَّدٌ ﷺ مِنْ قُرَيْشٍ، مِنْ بَنِي هَاشِمٍ. أَبُوهُ عَبْدُ اللَّهِ بْنُ عَبْدِ الْمُطَّلِبِ، وَأُمُّهُ آمِنَةُ بِنْتُ وَهْبٍ، وَجَدُّهُ عَبْدُ الْمُطَّلِبِ مِنْ وُجُوهِ مَكَّةَ. وَمَعْرِفَةُ نَسَبِهِ تُعِينُنَا عَلَى فَهْمِ بِيئَتِهِ، وَلَكِنَّ الْفَضْلَ الْحَقِيقِيَّ بِالْإِيمَانِ وَالتَّقْوَى وَالْعَمَلِ الصَّالِحِ، لَا بِالنَّسَبِ وَحْدَهُ. وَقَدْ عَلَّمَ النَّبِيُّ ﷺ التَّوَاضُعَ وَالْمُسَاوَاةَ بَيْنَ الْمُؤْمِنِينَ.","إِلَى أَيِّ قَبِيلَةٍ يَنْتَسِبُ النَّبِيُّ ﷺ؟","قُرَيْشٍ","ثَقِيفٍ","تَمِيمٍ",0,"Il appartenait à Quraysh, du clan des Banū Hāshim."],
["وِلَادَتُهُ ﷺ وَعَامُ الْفِيلِ","Le Prophète ﷺ naquit à La Mecque durant l’année appelée Année de l’Éléphant. Ce nom rappelle l’expédition d’Abraha contre la Kaʿbah, évoquée dans la sourate al-Fīl. Les historiens situent généralement sa naissance vers 570 ou 571, tandis que le jour exact est discuté. Il faut donc distinguer les faits connus des dates faisant l’objet de divergences. Sa naissance fut le début d’une vie par laquelle Allah allait guider l’humanité vers le monothéisme, la miséricorde et la justice.","The Prophet ﷺ was born in Makkah in the year known as the Year of the Elephant. This name recalls Abraha’s expedition against the Kaʿbah, mentioned in Sūrat al-Fīl. Historians generally place his birth around 570 or 571 CE, while the exact day is disputed. We should distinguish established facts from debated dates. His birth began a life through which Allah would guide humanity towards monotheism, mercy and justice.","Yonnente ﷺ juddu na Màkka ci at mi ñu tudde Atum Elefant. Tudd googu dafay fàttali yoonu Abraha ngir yàq Kaaba, bi suura Al-Fil wax. Tarixkat yi dañuy teg juddu gi ci lu tollook 570 walla 571, waaye bés bi am na wuute. War nañu ràññee li ñu xam ak li ñu wuute ci moom. Dundam moo doon yoonu gindi nit ñi ci tawhiid, yërmande ak jub.","وُلِدَ النَّبِيُّ ﷺ بِمَكَّةَ فِي عَامِ الْفِيلِ. وَيُذَكِّرُ هَذَا الِاسْمُ بِحَمْلَةِ أَبْرَهَةَ عَلَى الْكَعْبَةِ، وَقَدْ ذُكِرَتْ فِي سُورَةِ الْفِيلِ. وَيَضَعُ الْمُؤَرِّخُونَ مَوْلِدَهُ نَحْوَ سَنَةِ ٥٧٠ أَوْ ٥٧١م، أَمَّا الْيَوْمُ الدَّقِيقُ فَقَدِ اخْتُلِفَ فِيهِ. فَيَنْبَغِي التَّمْيِيزُ بَيْنَ الْمَعْلُومِ وَمَا فِيهِ خِلَافٌ. وَكَانَ مَوْلِدُهُ بَدَايَةَ حَيَاةٍ يَهْدِي اللَّهُ بِهَا النَّاسَ إِلَى التَّوْحِيدِ وَالرَّحْمَةِ وَالْعَدْلِ.","فِي أَيِّ عَامٍ وُلِدَ النَّبِيُّ ﷺ؟","عَامِ الْفِيلِ","عَامِ الْهِجْرَةِ","عَامِ بَدْرٍ",0,"Il naquit durant l’Année de l’Éléphant."],
["طُفُولَتُهُ وَكَفَالَةُ جَدِّهِ وَعَمِّهِ","Après le décès de sa mère Āminah, le jeune Muhammad ﷺ fut confié à son grand-père ʿAbd al-Muṭṭalib, qui l’aimait et veillait sur lui. À la mort de son grand-père, son oncle Abū Ṭālib prit soin de lui et le protégea. Le Prophète ﷺ connut donc très tôt l’épreuve de la perte de proches, mais il grandit entouré de personnes qui le soutenaient. Cette période nous enseigne à protéger les orphelins, à respecter les aînés et à aider les enfants privés de leurs parents.","After his mother Āminah died, young Muhammad ﷺ was cared for by his grandfather ʿAbd al-Muṭṭalib, who loved and protected him. When his grandfather died, his uncle Abū Ṭālib took responsibility for him. The Prophet ﷺ experienced the loss of close family members at an early age, yet he grew up among people who supported him. This period teaches us to care for orphans, respect elders and help children who have lost their parents.","Gannaaw dee gu yaayam Aminah, Muhammad ﷺ nekkoon ci toppatoo maamam Abd al-Muttalib, mi ko bëggoon te aar ko. Bi maamam dee, baayam-ndey Abou Talib moo jël toppatoo gi. Yonnente bi dafa xam metitug ñàkk mbokk ci ndawtalam, waaye nit ñu dimbali ko moo ko wër. Mbir mii dafay jàngal nu aar way-or, teral mag ñi ak dimbali xale yi ñàkk seen waajur.","بَعْدَ وَفَاةِ أُمِّهِ آمِنَةَ، كَفَلَهُ جَدُّهُ عَبْدُ الْمُطَّلِبِ وَكَانَ يُحِبُّهُ وَيَرْعَاهُ. فَلَمَّا تُوُفِّيَ جَدُّهُ، تَوَلَّى عَمُّهُ أَبُو طَالِبٍ كَفَالَتَهُ وَحِمَايَتَهُ. وَقَدْ عَرَفَ النَّبِيُّ ﷺ فِي صِغَرِهِ أَلَمَ فَقْدِ الْأَقَارِبِ، وَلَكِنَّهُ نَشَأَ بَيْنَ أُنَاسٍ يَرْعَوْنَهُ. وَتُعَلِّمُنَا هَذِهِ الْمَرْحَلَةُ رِعَايَةَ الْيَتِيمِ وَاحْتِرَامَ الْكِبَارِ وَمُسَاعَدَةَ الْمُحْتَاجِينَ.","مَنْ كَفَلَ النَّبِيَّ ﷺ بَعْدَ وَفَاةِ جَدِّهِ؟","عَمُّهُ أَبُو طَالِبٍ","أَبُو لَهَبٍ","أَبُو بَكْرٍ",0,"Son oncle Abū Ṭālib prit soin de lui."],
["الصِّدْقُ وَالْأَمَانَةُ قَبْلَ الْبِعْثَةِ","Avant la révélation, Muhammad ﷺ était connu à La Mecque pour sa sincérité et sa fiabilité. Il travailla dans le commerce et les habitants lui confiaient leurs biens. On le surnommait al-Amīn, le digne de confiance. Il évitait les pratiques injustes et les comportements honteux. Son exemple nous apprend à être honnête dans nos paroles, nos ventes, nos achats et nos engagements. Le bon comportement est une invitation à l’islam, même avant de prononcer un discours.","Before revelation, Muhammad ﷺ was known in Makkah for honesty and trustworthiness. He worked in trade, and people entrusted their property to him. He was called al-Amīn, the trustworthy one. He avoided injustice and shameful conduct. His example teaches us to be honest in speech, trade and promises. Good character invites people to Islam even before a speech is made.","Bala wàhiy wi, nit ñi Màkka xamoon nañu Muhammad ﷺ ci dëgg ak kóolute. Mu liggéeyoon ci jaay ak jënd, te nit ñi daan dénk ko seen alal. Ñu tudde ko Al-Amiin, ku ñu wóolu. Mu moytu tooñ ak jikko yu ñaaw. Misaalam dafay jàngal nu dëgg ci wax, jaay, jënd ak li nu dig. Jikko ju baax mooy dawal Lislaam sax bala nit waxee.","قَبْلَ الْبِعْثَةِ، عُرِفَ مُحَمَّدٌ ﷺ فِي مَكَّةَ بِالصِّدْقِ وَالْأَمَانَةِ. عَمِلَ فِي التِّجَارَةِ، وَكَانَ النَّاسُ يَأْمَنُونَهُ عَلَى أَمْوَالِهِمْ، وَلُقِّبَ بِالْأَمِينِ. وَكَانَ يَجْتَنِبُ الظُّلْمَ وَالْأَخْلَاقَ الْقَبِيحَةَ. وَيُعَلِّمُنَا مِثَالُهُ أَنْ نَصْدُقَ فِي الْكَلَامِ وَالْبَيْعِ وَالشِّرَاءِ وَالْوَعْدِ. فَالْخُلُقُ الْحَسَنُ دَعْوَةٌ إِلَى الْإِسْلَامِ.","بِمَاذَا لُقِّبَ النَّبِيُّ ﷺ قَبْلَ الْبِعْثَةِ؟","الْأَمِينُ","الْفَارُوقُ","ذُو النُّورَيْنِ",0,"On le surnommait al-Amīn."],
["زَوَاجُهُ ﷺ مِنْ خَدِيجَةَ وَمُسَانَدَتُهَا","Khadījah bint Khuwaylid était une femme honorable et une commerçante. Ayant entendu parler de la sincérité de Muhammad ﷺ, elle lui confia une mission commerciale. Elle apprécia son honnêteté et son bon comportement, puis ils se marièrent. Lorsque la révélation commença et qu’il revint bouleversé de Ḥirā’, Khadījah le rassura et le soutint. Elle fut la première à croire en lui. Son histoire enseigne la fidélité, l’entraide entre époux et l’importance de réconforter une personne éprouvée.","Khadījah bint Khuwaylid was an honourable businesswoman. Hearing of Muhammad’s ﷺ honesty, she entrusted him with a trading journey. She appreciated his integrity and character, and they married. When revelation began and he returned distressed from Ḥirā’, Khadījah comforted and supported him. She was the first to believe in him. Her story teaches loyalty, mutual support between spouses and comforting someone in hardship.","Khadijah bint Khuwaylid jigéen ju tedd la woon te daan liggéey ci jaay ak jënd. Bi mu dégg dëggug Muhammad ﷺ, mu dénk ko yoonu jaay. Mu gis kóoluteem ak jikkoom ju baax, ñu séy. Bi wàhiy tàmbalee te Yonnente bi dellusi ci Hira ak tiitaange, Khadijah dëfël na ko te taxaw ci wetam. Moo jëkk a gëm ko. Nettali ba dafay jàngal ngor, dimbante diggante séy ak dëfël ku am metit.","كَانَتْ خَدِيجَةُ بِنْتُ خُوَيْلِدٍ امْرَأَةً شَرِيفَةً تَعْمَلُ فِي التِّجَارَةِ. فَلَمَّا بَلَغَهَا صِدْقُ مُحَمَّدٍ ﷺ، اسْتَأْمَنَتْهُ عَلَى تِجَارَتِهَا، فَرَأَتْ أَمَانَتَهُ وَحُسْنَ خُلُقِهِ، ثُمَّ تَزَوَّجَتْهُ. وَعِنْدَمَا بَدَأَ الْوَحْيُ وَعَادَ مِنْ غَارِ حِرَاءَ وَهُوَ مُتَأَثِّرٌ، طَمْأَنَتْهُ خَدِيجَةُ وَوَاسَتْهُ، وَكَانَتْ أَوَّلَ مَنْ آمَنَ بِهِ. وَفِي سِيرَتِهَا دَرْسٌ فِي الْوَفَاءِ وَالتَّعَاوُنِ بَيْنَ الزَّوْجَيْنِ وَمُوَاسَاةِ الْمَبْتَلَى.","مَنْ كَانَتْ أَوَّلَ مَنْ آمَنَ بِالنَّبِيِّ ﷺ؟","خَدِيجَةُ بِنْتُ خُوَيْلِدٍ","حَفْصَةُ بِنْتُ عُمَرَ","أُمُّ سَلَمَةَ",0,"Khadījah fut la première à croire en lui."],
["نُزُولُ الْوَحْيِ وَأَوَّلُ آيَاتِ الْقُرْآنِ","À quarante ans, Muhammad ﷺ se retirait dans la grotte de Ḥirā’ pour méditer et adorer Allah. L’ange Jibrīl vint lui transmettre les premiers versets de la sourate al-ʿAlaq : « Lis, au nom de ton Seigneur qui a créé ». Le Prophète ﷺ retourna auprès de Khadījah, qui le réconforta et l’accompagna auprès de Waraqah ibn Nawfal. Cet événement marque le début de la mission prophétique. La révélation du Coran se poursuivit ensuite progressivement pendant vingt-trois ans, afin d’éduquer les croyants et de guider la communauté.","At forty, Muhammad ﷺ would retreat to the cave of Ḥirā’ to reflect and worship Allah. The angel Jibrīl conveyed the opening verses of Sūrat al-ʿAlaq: “Read in the name of your Lord who created.” The Prophet ﷺ returned to Khadījah, who comforted him and took him to Waraqah ibn Nawfal. This marked the beginning of his prophetic mission. The Qur’an was then revealed gradually over twenty-three years to teach believers and guide the community.","Bi Muhammad ﷺ amee ñeent-fukk at, daan na dem xunt Hira ngir xalaat ak jaamu Yàlla. Malaaka Jibriil ñëw na yégal ko aaya yi njëkk ci suura Al-Alaq: «Jàngal ci turu sa Boroom mi bind». Yonnente bi dellu ci Khadijah, moo ko dëfël te ànd ak moom ba ca Waraqah ibn Nawfal. Mbir mii moo tàmbali liggéeyu Yonnente bi. Al-Qur'aan wàccoon na ndànk-ndànk ci lu tollook ñaar-fukk ak ñett at ngir jàngal jullit yi ak gindi mbooloo mi.","لَمَّا بَلَغَ مُحَمَّدٌ ﷺ أَرْبَعِينَ سَنَةً، كَانَ يَخْلُو فِي غَارِ حِرَاءَ لِلتَّفَكُّرِ وَالْعِبَادَةِ. فَجَاءَهُ جِبْرِيلُ عَلَيْهِ السَّلَامُ بِأَوَائِلِ سُورَةِ الْعَلَقِ: ﴿اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ﴾. فَرَجَعَ النَّبِيُّ ﷺ إِلَى خَدِيجَةَ فَطَمْأَنَتْهُ وَذَهَبَتْ بِهِ إِلَى وَرَقَةَ بْنِ نَوْفَلٍ. وَكَانَ ذَلِكَ بَدْءَ الرِّسَالَةِ، ثُمَّ نَزَلَ الْقُرْآنُ مُنَجَّمًا فِي ثَلَاثٍ وَعِشْرِينَ سَنَةً لِتَرْبِيَةِ الْمُؤْمِنِينَ وَهِدَايَةِ الْأُمَّةِ.","أَيْنَ نَزَلَ الْوَحْيُ أَوَّلَ مَرَّةٍ؟","فِي غَارِ حِرَاءَ","فِي غَارِ ثَوْرٍ","فِي مَسْجِدِ قُبَاءَ",0,"La première révélation eut lieu dans la grotte de Ḥirā’."],
["الدَّعْوَةُ السِّرِّيَّةُ ثُمَّ الْجَهْرِيَّةُ","Au début, le Prophète ﷺ invita discrètement à l’islam les personnes en qui il avait confiance. Khadījah, Abū Bakr, ʿAlī ibn Abī Ṭālib et Zayd ibn Ḥārithah comptent parmi les premiers croyants. Puis Allah lui ordonna d’avertir ses proches et de proclamer le message. Il appela les habitants à abandonner les idoles et à adorer Allah seul. La prédication publique provoqua l’opposition de certains chefs, mais le Prophète ﷺ continua avec patience, sagesse et confiance en Allah.","At first, the Prophet ﷺ quietly invited trusted people to Islam. Khadījah, Abū Bakr, ʿAlī ibn Abī Ṭālib and Zayd ibn Ḥārithah were among the earliest believers. Allah then commanded him to warn his relatives and proclaim the message openly. He called people to abandon idols and worship Allah alone. Some leaders opposed the public preaching, but he continued with patience, wisdom and trust in Allah.","Ci ndoorte, Yonnente ﷺ woo na nit ñi mu wóolu ci kumpa ngir ñu dugg Lislaam. Khadijah, Abou Bakr, Ali ibn Abi Talib ak Zayd ibn Harithah bokkoon nañu ci ñi jëkk a gëm. Gannaaw loolu Yàlla sant ko mu artu njabootam te yégle xibaar bi ci kanam nit ñépp. Mu woo nit ñi ñu bàyyi ay nataal te jaamu Yàlla rekk. Ay njiit bañ nañu ko, waaye mu sax ci muñ, xam-xam ak wóolu Yàlla.","فِي أَوَّلِ الْأَمْرِ، دَعَا النَّبِيُّ ﷺ مَنْ يَثِقُ بِهِمْ إِلَى الْإِسْلَامِ سِرًّا. وَكَانَتْ خَدِيجَةُ وَأَبُو بَكْرٍ وَعَلِيُّ بْنُ أَبِي طَالِبٍ وَزَيْدُ بْنُ حَارِثَةَ مِنْ أَوَائِلِ الْمُؤْمِنِينَ. ثُمَّ أَمَرَهُ اللَّهُ بِإِنْذَارِ أَقَارِبِهِ وَإِعْلَانِ الدَّعْوَةِ، فَدَعَا النَّاسَ إِلَى تَرْكِ الْأَصْنَامِ وَعِبَادَةِ اللَّهِ وَحْدَهُ. فَعَارَضَهُ بَعْضُ الزُّعَمَاءِ، فَاسْتَمَرَّ بِالصَّبْرِ وَالْحِكْمَةِ وَالتَّوَكُّلِ عَلَى اللَّهِ.","مَا أَصْلُ الدَّعْوَةِ الَّتِي دَعَا إِلَيْهَا النَّبِيُّ ﷺ؟","عِبَادَةُ اللَّهِ وَحْدَهُ","عِبَادَةُ الْأَصْنَامِ","طَلَبُ الْمَالِ",0,"Il appelait à adorer Allah seul."],
["الْهِجْرَةُ وَبِنَاءُ الْمُجْتَمَعِ فِي الْمَدِينَةِ","Après des années d’opposition à La Mecque, le Prophète ﷺ émigra à Yathrib, qui prit ensuite le nom de Médine. Il voyagea avec Abū Bakr et ils se réfugièrent un temps dans la grotte de Thawr. À Médine, il construisit la mosquée, établit la fraternité entre les Muhājirūn et les Anṣār et organisa une communauté fondée sur la foi, l’entraide et le respect des engagements. L’Hégire ne fut pas seulement un déplacement : elle ouvrit une nouvelle étape dans la construction de la communauté musulmane.","After years of opposition in Makkah, the Prophet ﷺ migrated to Yathrib, later known as Madinah. He travelled with Abū Bakr and they sheltered for a time in the cave of Thawr. In Madinah, he built the mosque, established brotherhood between the Muhājirūn and Anṣār and organised a community based on faith, mutual help and keeping agreements. The Hijrah was not merely a journey; it opened a new stage in building the Muslim community.","Gannaaw ay at yu bañ ci Màkka, Yonnente ﷺ hijra na dem Yathrib, bi ñu gannaaw tudde Madinah. Mu ànd ak Abou Bakr, ñu nëbb seen bopp ci xunt Thawr ci yenn waxtu. Ci Madinah, mu tabax masjid, dëppale Muhajirun ak Ansar ci mbokk, te tabax mbooloo gu sukkandiku ci ngëm, dimbante ak sàmm kóllëre. Hijra du tukki rekk: moo ubbi jamono bu bees ngir tabax askanu jullit yi.","بَعْدَ سِنِينَ مِنَ الْمُعَارَضَةِ فِي مَكَّةَ، هَاجَرَ النَّبِيُّ ﷺ إِلَى يَثْرِبَ الَّتِي سُمِّيَتْ بَعْدَ ذَلِكَ الْمَدِينَةَ. وَهَاجَرَ مَعَهُ أَبُو بَكْرٍ، وَمَكَثَا مُدَّةً فِي غَارِ ثَوْرٍ. وَبَعْدَ وُصُولِهِ بَنَى الْمَسْجِدَ، وَآخَى بَيْنَ الْمُهَاجِرِينَ وَالْأَنْصَارِ، وَأَقَامَ مُجْتَمَعًا يَقُومُ عَلَى الْإِيمَانِ وَالتَّعَاوُنِ وَالْوَفَاءِ بِالْعُهُودِ. فَلَمْ تَكُنِ الْهِجْرَةُ مُجَرَّدَ انْتِقَالٍ، بَلْ كَانَتْ مَرْحَلَةً جَدِيدَةً فِي بِنَاءِ الْمُجْتَمَعِ الْمُسْلِمِ.","مَعَ مَنْ هَاجَرَ النَّبِيُّ ﷺ؟","أَبِي بَكْرٍ الصِّدِّيقِ","عُمَرَ بْنِ الْخَطَّابِ","عُثْمَانَ بْنِ عَفَّانَ",0,"Il émigra avec Abū Bakr aṣ-Ṣiddīq."],
["حَجَّةُ الْوَدَاعِ وَالْوَصَايَا الْعَظِيمَةُ","Lors du pèlerinage d’adieu, le Prophète ﷺ rappela des principes essentiels : le caractère sacré de la vie, des biens et de l’honneur, le respect des droits, la responsabilité envers les femmes, l’abandon des injustices et l’attachement au Livre d’Allah. Il rappela que les croyants sont frères et que la supériorité ne repose pas sur l’origine, mais sur la piété. Les formulations détaillées de ses discours sont rapportées par plusieurs voies ; il faut étudier chaque version avec ses sources. Ce pèlerinage fut l’une des dernières grandes rencontres publiques de sa mission.","During the Farewell Pilgrimage, the Prophet ﷺ reminded Muslims of essential principles: the sanctity of life, property and honour; respect for rights; responsibility towards women; abandoning injustice; and holding firmly to Allah’s Book. He reminded them that believers are brothers and that superiority is not based on ancestry but on piety. The detailed wordings of his sermons come through several reports, so each version should be studied with its sources. This pilgrimage was one of the final major public gatherings of his mission.","Ci Hajj gu Muju, Yonnente ﷺ fàttali jullit yi teddal dund, alal ak màggug nit; sàmm sañ-sañ yi; toppatoo jigéen; bàyyi tooñ; ak jàpp Al-Qur'aan. Mu fàttali leen ne jullit yi ay mbokk lañu, te kenn ëppul moroomam ndax askanam, waaye ragal Yàlla moo am solo. Nettali yi ci waxam dañuy jóge ay yoon yu wuute, kon war nañu seet seen dalil. Hajj boobu bokkoon na ci ndaje yu mag yi mu mujje def ci liggéeyu Yonnente.","فِي حَجَّةِ الْوَدَاعِ، ذَكَّرَ النَّبِيُّ ﷺ الْمُسْلِمِينَ بِحُرْمَةِ الدِّمَاءِ وَالْأَمْوَالِ وَالْأَعْرَاضِ، وَبِأَدَاءِ الْحُقُوقِ وَالْإِحْسَانِ إِلَى النِّسَاءِ وَتَرْكِ الظُّلْمِ وَالِاعْتِصَامِ بِكِتَابِ اللَّهِ. وَبَيَّنَ أَنَّ الْمُؤْمِنِينَ إِخْوَةٌ، وَأَنَّ التَّفَاضُلَ لَيْسَ بِالنَّسَبِ، وَإِنَّمَا بِالتَّقْوَى. وَقَدْ رُوِيَتْ خُطَبُهُ بِأَلْفَاظٍ وَطُرُقٍ مُتَعَدِّدَةٍ، فَيَنْبَغِي دِرَاسَةُ كُلِّ رِوَايَةٍ مَعَ مَصْدَرِهَا.","مَا الْمِعْيَارُ الَّذِي بَيَّنَهُ النَّبِيُّ ﷺ لِلتَّفَاضُلِ؟","التَّقْوَى","الْمَالُ","النَّسَبُ وَحْدَهُ",0,"Le critère de valeur est la piété (at-taqwā)."]
];
window.tahaSirahCurriculum=L; // Programme partagé avec l’atelier du professeur et l’envoi des leçons.


/* Recherche générale persistante : rubriques du site + dossiers accessibles. */
function installTahaGlobalStudentSearch(){
 const header=document.querySelector(".topbar")||document.querySelector("#dashboardPanel .dashboard-top")||document.querySelector("#dashboardPanel");
 if(!header)return;
 let wrap=header.querySelector("#tahaGlobalStudentSearch");
 if(!wrap){
  wrap=document.createElement("div");wrap.id="tahaGlobalStudentSearch";
  wrap.style.cssText="position:relative;min-width:190px;max-width:330px;flex:1 1 230px;z-index:60";
  wrap.innerHTML="<label class='sr-only' for='tahaGlobalStudentSearchInput'>Rechercher dans TAHA ACADEMY</label><input id='tahaGlobalStudentSearchInput' type='search' autocomplete='off' placeholder='🔎 Rechercher dans le site…' aria-label='Rechercher dans TAHA ACADEMY' style='width:100%;padding:11px 13px;border:1px solid #b8cdbd;border-radius:12px;background:#fff;color:#173d2c'><div id='tahaGlobalStudentSearchResults' hidden style='position:absolute;top:calc(100% + 6px);left:0;right:0;min-width:250px;max-height:360px;overflow:auto;background:#fff;border:1px solid #d8e3da;border-radius:12px;box-shadow:0 12px 32px #1233;padding:7px'></div>";
  const controls=header.querySelector(".header-controls");(controls||header).prepend(wrap);
 }
 const input=wrap.querySelector("#tahaGlobalStudentSearchInput"),results=wrap.querySelector("#tahaGlobalStudentSearchResults");
 if(wrap.dataset.bound==="yes")return;wrap.dataset.bound="yes";
 function draw(){
  const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr").replace(/\s+/g," ").trim();
  const q=normalize(input.value);results.replaceChildren();
  if(!q){results.hidden=true;return;}
  const items=[],seen=new Set();
  const add=(el,title,kind)=>{
   if(!el||seen.has(el)||!normalize(title+" "+(el.textContent||"")).includes(q))return;
   seen.add(el);items.push({el,title,kind});
  };
  document.querySelectorAll("main section[id],main article[id],#studentFolder .taha-student-content-panel,#studentFolder [data-exercise-card],#studentFolder [data-subject-folder],#tahaSirahSpecialLessonBox,#tahaSirahSpecialLessonBox details").forEach(el=>{
   const title=el.querySelector("h1,h2,h3,h4,h5")?.textContent?.trim()||el.getAttribute("aria-label")||el.id;
   add(el,title,"section");
  });
  document.querySelectorAll("#mainNav a,.taha-home-box").forEach(el=>{
   const title=(el.textContent||"").trim();if(normalize(title).includes(q))add(el,title,"link");
  });
  const students=Array.isArray(window.tahaAdminStudents)?window.tahaAdminStudents:[];
  students.forEach(student=>{
   const name=String(student.full_name||"");if(normalize(name).includes(q))items.push({student,title:"Élève · "+name,kind:"student"});
  });
  items.slice(0,10).forEach(item=>{
   const button=document.createElement("button");button.type="button";button.style.cssText="display:block;width:100%;text-align:left;padding:11px;border:0;border-radius:8px;background:#fff;color:#174b39;cursor:pointer";button.textContent="🔎 "+item.title+" · ouvrir";
   button.addEventListener("click",()=>{
    results.hidden=true;
    if(item.kind==="student"){
     const target=[...document.querySelectorAll("#studentList [data-student][data-student-section='info']")].find(el=>el.dataset.student===String(item.student.id));
     if(target)target.click();else document.querySelector("#studentDirectory")?.scrollIntoView({behavior:"smooth",block:"start"});
    }else if(item.kind==="link"){
     const panel=item.el.closest(".taha-student-home-card");
     if(panel){panel.click();return;}
     const href=item.el.getAttribute("href");if(href&&href.startsWith("#")){const target=document.querySelector(href);if(target){target.hidden=false;target.scrollIntoView({behavior:"smooth",block:"start"});}}
    }else{
     let ancestor=item.el;while(ancestor&&ancestor!==document.body){if(ancestor.tagName==="DETAILS")ancestor.open=true;ancestor=ancestor.parentElement;}
     const panel=item.el.closest(".taha-student-content-panel");
     if(panel){const open=document.querySelector('#studentFolder [data-open-student-panel="'+panel.dataset.studentPanel+'"]');if(open)open.click();else{panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});}}
     else{item.el.hidden=false;item.el.scrollIntoView({behavior:"smooth",block:"start"});}
    }
   });
   results.appendChild(button);
  });
  if(!items.length){const empty=document.createElement("p");empty.style.cssText="margin:0;padding:10px;color:#53665c";empty.textContent="Aucun résultat. Essayez un autre mot.";results.appendChild(empty);}
  results.hidden=false;
 }
 input.addEventListener("input",draw);
 input.addEventListener("keydown",e=>{if(e.key==="Escape"){results.hidden=true;input.blur();}if(e.key==="Enter"){const first=results.querySelector("button");if(first){e.preventDefault();first.click();}}});
 document.addEventListener("click",e=>{if(!wrap.contains(e.target))results.hidden=true;});
}
const adminStyle=document.createElement("style");adminStyle.textContent=".taha-sirah-teacher-bank{border:1px solid #d7e4d9;border-radius:14px;background:#f3f8f3;padding:16px;margin:14px 0}.taha-sirah-teacher-bank select{display:block;width:100%;padding:10px;margin:8px 0;border:1px solid #cbd9ce;border-radius:9px}.taha-sirah-teacher-bank button{padding:10px 14px;border:0;border-radius:9px;background:#176347;color:white;cursor:pointer}.taha-sirah-teacher-bank .answer-key{margin-top:10px;padding:10px;background:#fff;border-radius:9px;line-height:1.6}";document.head.appendChild(adminStyle);

function addTeacherBank(root){ /* Le studio Sīrah unique ci-dessous remplace les anciens panneaux en double. */ }

const folder=document.querySelector("#studentFolder");if(folder){const mo=new MutationObserver(()=>addTeacherBank(folder));mo.observe(folder,{childList:true,subtree:true});addTeacherBank(folder);}

/* Bouton de programmation Sīrah directement dans le formulaire Mes leçons du dossier élève. */
function installSirahProgramButton(){ /* Le bouton unique est fourni par le studio Sīrah dans la rubrique Leçons. */ }

const sirahInlinePlannerObserver=new MutationObserver(installSirahProgramButton);
if(document.body){sirahInlinePlannerObserver.observe(document.body,{childList:true,subtree:true});installSirahProgramButton();}

/* Boîte Sīrah dédiée dans la rubrique Leçons de chaque dossier élève. */
window.tahaSirahCurriculum=L;
function installSirahLessonBox(){
 /* The lesson view is also rendered for the signed-in student outside the
    teacher's directory in some sessions. Resolve the visible lesson area
    globally as a fallback so the Sīrah box is mounted in both views. */
 const folder=document.querySelector("#studentFolder")||document;
 /* Always mount the prepared Sīrah curriculum directly inside the student's
    existing Leçons box, not inside a transient mastery sub-list. */
 const lessonsBox=folder.querySelector("#student-box-lessons")||document.querySelector("#student-box-lessons");
 const lessonsPanel=folder.querySelector('.taha-student-content-panel[data-student-panel="lessons"]')||document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
 const library=folder.querySelector(".student-mastery-library")||document.querySelector(".student-mastery-library");
 const studentRoot=folder.querySelector("#studentFolder")||folder.querySelector("#student-box-lessons")||folder.querySelector("#student-box-courses")||folder.querySelector(".student-folder-content")||folder.querySelector(".student-box-grid")||folder;
 let sirahSubjectFolder=lessonsBox?.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]')||document.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]');
 if(!sirahSubjectFolder&&lessonsBox){
  let wrap=lessonsBox.querySelector(".student-subject-folders");
  if(!wrap){wrap=document.createElement("div");wrap.className="student-subject-folders";const holder=lessonsBox.querySelector(".student-mastery-subjects")||lessonsBox;holder.appendChild(wrap);}
  sirahSubjectFolder=document.createElement("details");sirahSubjectFolder.className="student-subject-folder";sirahSubjectFolder.dataset.subjectFolder="Sīrah du Prophète";
  sirahSubjectFolder.innerHTML="<summary class='student-subject-folder-summary'><div class='student-subject-folder-title'><h5>Sīrah du Prophète Muhammad ﷺ</h5><span>Leçons envoyées à cet élève</span></div></summary>";
  wrap.appendChild(sirahSubjectFolder);
 }
 /* Installer les 35 leçons dans le dossier Sīrah lui-même, pas au-dessus de toutes les matières. */
 const target=sirahSubjectFolder||lessonsBox||lessonsPanel||library||studentRoot;
 if(!target||target===document)return;
 const already=document.querySelector("#tahaSirahSpecialLessonBox");
 if(already){
  if(sirahSubjectFolder&&already.parentElement!==sirahSubjectFolder){const summary=sirahSubjectFolder.querySelector(":scope > summary");if(summary)summary.insertAdjacentElement("afterend",already);else sirahSubjectFolder.appendChild(already);}else if(already.parentElement!==target)target.appendChild(already);
  if(sirahSubjectFolder)sirahSubjectFolder.open=true;
  const form=folder.querySelector("#studentExerciseForm")||document.querySelector("#studentExerciseForm");
  const teacherMode=isTahaSirahTeacher();
  const teacher=already.querySelector(".sirah-box-teacher");
  if(teacher){teacher.hidden=!teacherMode;teacher.style.display=teacherMode?"block":"none";}
  const topics=already.querySelector(".sirah-box-topics");
  if(topics){topics.hidden=!teacherMode;topics.style.display=teacherMode?"grid":"none";}
  /* Le catalogue des 35 thèmes est strictement réservé au professeur.
     L'élève ne voit que les leçons publiées dans son propre dossier. */
  already.hidden=!teacherMode;
  already.style.display=teacherMode?"block":"none";
  already.style.visibility=teacherMode?"visible":"hidden";
  const summary=sirahSubjectFolder?.querySelector(":scope > summary .student-subject-folder-title span");
  if(summary)summary.textContent=teacherMode?"35 thèmes disponibles":"Leçons envoyées à cet élève";
  return;
 }
 const box=document.createElement("section");
 box.id="tahaSirahSpecialLessonBox";
 box.style.cssText="display:block;margin:18px 0;padding:18px;border:2px solid #b8d7c2;border-radius:20px;background:linear-gradient(145deg,#f0f8f1,#fff);color:#173d2c;box-shadow:0 8px 24px rgba(23,61,44,.08)";
 box.innerHTML="<div style='font-size:12px;font-weight:800;letter-spacing:.06em'>TAHA ACADEMY · PARCOURS SPÉCIAL</div><h3 style='margin:7px 0;font-family:Amiri,serif;font-size:25px'>السِّيرَةُ النَّبَوِيَّةُ ﷺ</h3><p style='margin:0 0 12px'>La vie du Prophète Muhammad ﷺ — apprenez thème par thème, en arabe vocalisé et dans la langue de votre choix.</p><label style='display:block;font-weight:700;margin:10px 0 6px'>اختيار اللغة · Choisir la langue</label><select class='sirah-box-language' aria-label='Choisir la langue' style='width:100%;padding:11px;border:1px solid #b8cdbd;border-radius:10px;background:white'><option value='fr'>🇫🇷 Français</option><option value='ar'>🇸🇦 العربية</option><option value='en'>🇬🇧 English</option><option value='wo'>🇸🇳 Wolof</option></select><div class='sirah-box-topics' style='display:grid;gap:9px;margin-top:14px'></div><div class='sirah-box-teacher' hidden style='margin-top:16px;padding:14px;border:1px solid #c8dccd;border-radius:14px;background:#fff'><h4 style='margin:0 0 8px'>📚 Préparer les leçons de Sīrah du Prophète ﷺ</h4><p>Choisissez l’un des thèmes et sous-thèmes, ouvrez la page complète, enregistrez votre explication au microphone, puis envoyez la leçon à l’élève dont le dossier est ouvert.</p><label style='display:block;margin:8px 0'>Thème<select class='sirah-exercise-topic' style='width:100%;padding:10px;border:1px solid #b8cdbd;border-radius:9px'></select></label><label style='display:block;margin:8px 0'>Langue de l’exercice<select class='sirah-exercise-language' style='width:100%;padding:10px;border:1px solid #b8cdbd;border-radius:9px'><option value='fr'>Français</option><option value='ar'>العربية</option><option value='en'>English</option><option value='wo'>Wolof</option></select></label><button type='button' class='sirah-launch-exercise' style='width:100%;padding:12px;border:0;border-radius:10px;background:#176347;color:white;font-weight:800'>🚀 Lancer cet exercice à l’élève</button><p class='sirah-launch-status' role='status' style='margin:8px 0 0'></p><details class='sirah-answer-key' style='margin-top:10px'><summary>Corrigé réservé au professeur</summary><p></p></details></div>";
 const language=box.querySelector(".sirah-box-language"),topics=box.querySelector(".sirah-box-topics");
 const labels={fr:1, en:2, wo:3, ar:4};
 L.forEach((item,index)=>{
  const details=document.createElement("details");details.style.cssText="border:1px solid #d8e6db;border-radius:12px;background:#fff;overflow:hidden";
  const summary=document.createElement("summary");summary.style.cssText="padding:13px;cursor:pointer;font-weight:800;line-height:1.7";summary.textContent=String(index+1).padStart(2,"0")+". "+item[0];
  const content=document.createElement("div");content.style.cssText="padding:12px 14px;border-top:1px solid #e4eee6";
  const arabic=document.createElement("p");arabic.lang="ar";arabic.dir="rtl";arabic.style.cssText="font-family:Amiri,'Noto Naskh Arabic',serif;font-size:25px;line-height:2.1;text-align:right;margin:0 0 12px";arabic.textContent=item[4];
  const translation=document.createElement("p");translation.style.cssText="margin:0;line-height:1.8;font-size:15px";
  const setLanguage=()=>{translation.lang=language.value;translation.dir=language.value==="ar"?"rtl":"ltr";translation.style.textAlign=language.value==="ar"?"right":"left";translation.style.fontFamily=language.value==="ar"?"Amiri,'Noto Naskh Arabic',serif":"inherit";translation.textContent=item[labels[language.value]];};
  language.addEventListener("change",setLanguage);setLanguage();
  const audioPanel=document.createElement("div");
  audioPanel.style.cssText="display:grid;gap:9px;margin-top:14px;padding:12px;border:1px solid #d7e5da;border-radius:12px;background:#f5faf5";
  audioPanel.innerHTML="<b>🔊 Son de cette leçon</b><div style='display:flex;gap:8px;flex-wrap:wrap'><button type='button' class='sirah-listen' style='padding:10px 13px;border:0;border-radius:9px;background:#176347;color:white;font-weight:700'>▶ Écouter la leçon</button><button type='button' class='sirah-pause' style='padding:10px 13px;border:1px solid #b8cdbd;border-radius:9px;background:white;color:#174b39'>⏸ Pause</button><button type='button' class='sirah-stop' style='padding:10px 13px;border:1px solid #b8cdbd;border-radius:9px;background:white;color:#174b39'>⏹ Arrêter</button></div><p class='sirah-audio-state' role='status' style='margin:0;font-size:13px'>Appuyez sur « Écouter » pour entendre le texte arabe puis sa traduction.</p>";
  const listen=audioPanel.querySelector(".sirah-listen"),pause=audioPanel.querySelector(".sirah-pause"),stop=audioPanel.querySelector(".sirah-stop"),audioState=audioPanel.querySelector(".sirah-audio-state");
  let utterances=[],utteranceIndex=0;
  const speakNext=()=>{if(utteranceIndex>=utterances.length){audioState.textContent="Lecture terminée.";return;}const u=utterances[utteranceIndex++];u.onend=speakNext;u.onerror=()=>{audioState.textContent="Lecture audio indisponible sur cet appareil. Vérifiez la synthèse vocale du téléphone.";};speechSynthesis.speak(u);};
  listen.addEventListener("click",()=>{if(!("speechSynthesis" in window)){audioState.textContent="La lecture vocale n’est pas prise en charge par ce navigateur.";return;}speechSynthesis.cancel();utteranceIndex=0;const arabicSpeech=new SpeechSynthesisUtterance(item[4]);arabicSpeech.lang="ar-SA";const translationSpeech=new SpeechSynthesisUtterance(item[labels[language.value]]);translationSpeech.lang=language.value==="fr"?"fr-FR":language.value==="en"?"en-US":language.value==="wo"?"fr-FR":"ar-SA";utterances=[arabicSpeech,translationSpeech];audioState.textContent="Lecture en cours : arabe puis traduction.";speakNext();});
  pause.addEventListener("click",()=>{if("speechSynthesis" in window){speechSynthesis.pause();audioState.textContent="Lecture mise en pause.";}});stop.addEventListener("click",()=>{if("speechSynthesis" in window)speechSynthesis.cancel();utterances=[];utteranceIndex=0;audioState.textContent="Lecture arrêtée.";});
  content.append(arabic,translation,audioPanel);
  const teacherMode=isTahaSirahTeacher();
  if(teacherMode){
   const mic=document.createElement("div");mic.style.cssText="margin-top:10px;padding:12px;border:1px solid #c8dccd;border-radius:12px;background:#fff";
   mic.innerHTML="<b>🎙️ Microphone du professeur</b><p style='margin:6px 0;font-size:13px'>Enregistrez votre explication pour ce thème, écoutez-la, puis envoyez-la à l’élève sélectionné.</p><div style='display:flex;gap:8px;flex-wrap:wrap'><button type='button' class='sirah-mic-start' style='padding:10px;border:0;border-radius:9px;background:#8b3b36;color:white;font-weight:700'>🎙️ Enregistrer</button><button type='button' class='sirah-mic-stop' disabled style='padding:10px;border:0;border-radius:9px;background:#53665a;color:white'>⏹ Arrêter</button></div><audio controls hidden style='width:100%;margin-top:9px'></audio><button type='button' class='sirah-mic-send' disabled style='width:100%;margin-top:9px;padding:11px;border:0;border-radius:9px;background:#176347;color:white;font-weight:700'>📨 Envoyer cette leçon et son vocal à l’élève</button><p class='sirah-mic-status' role='status' style='font-size:13px;margin:7px 0 0'>Microphone prêt.</p>";
   let rec=null,stream=null,chunks=[],recordedBlob=null;
   const start=mic.querySelector(".sirah-mic-start"),end=mic.querySelector(".sirah-mic-stop"),player=mic.querySelector("audio"),send=mic.querySelector(".sirah-mic-send"),micStatus=mic.querySelector(".sirah-mic-status");
   start.addEventListener("click",async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error("Microphone indisponible. Autorisez le microphone et ouvrez TAHA en HTTPS.");stream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t))||"";rec=new MediaRecorder(stream,mime?{mimeType:mime}:{});chunks=[];rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};rec.onstop=()=>{const type=rec.mimeType||"audio/webm";recordedBlob=new Blob(chunks,{type});player.src=URL.createObjectURL(recordedBlob);player.hidden=false;send.disabled=false;stream?.getTracks().forEach(t=>t.stop());stream=null;start.disabled=false;end.disabled=true;micStatus.textContent="Enregistrement terminé. Écoutez puis envoyez.";};rec.start(500);start.disabled=true;end.disabled=false;send.disabled=true;micStatus.textContent="Enregistrement en cours…";}catch(e){micStatus.textContent=e.message||"Impossible d’ouvrir le microphone.";}}); 
   end.addEventListener("click",()=>{if(rec&&rec.state!=="inactive")rec.stop();});
   send.addEventListener("click",()=>{const form=document.querySelector("#studentLessonRecordForm");if(!form){micStatus.textContent="Ouvrez d’abord le dossier de l’élève dans la boîte professeur.";return;}if(!recordedBlob){micStatus.textContent="Enregistrez d’abord votre explication.";return;}const set=(name,value)=>{const f=form.elements.namedItem(name);if(f)f.value=value;};set("lesson_title","Sīrah — "+item[0]);const subject=form.elements.namedItem("subject");if(subject){subject.value="Sīrah du Prophète";subject.dispatchEvent(new Event("input",{bubbles:true}));subject.dispatchEvent(new Event("change",{bubbles:true}));}set("lesson_notes","السِّيرَةُ النَّبَوِيَّةُ ﷺ\n"+item[0]+"\n\nالنَّصُّ الْعَرَبِيُّ\n"+item[4]+"\n\nLEÇON EN FRANÇAIS\n"+item[1]+"\n\nLESSON IN ENGLISH\n"+item[2]+"\n\nJÀNG CI WOLOF\n"+item[3]);const date=form.elements.namedItem("lesson_date");if(date&&!date.value)date.value=new Date().toISOString().slice(0,10);const input=form.elements.namedItem("audio_file");if(!input){micStatus.textContent="Champ audio introuvable dans le formulaire de leçon.";return;}const type=recordedBlob.type||"audio/webm",file=new File([recordedBlob],"sira-"+(index+1)+"."+(type.includes("mp4")?"mp4":"webm"),{type}),dt=new DataTransfer();dt.items.add(file);input.files=dt.files;micStatus.textContent="Envoi de la leçon et du vocal…";const submit=form.querySelector('button[type="submit"]');if(form.requestSubmit)form.requestSubmit(submit||undefined);else submit?.click();form.scrollIntoView({behavior:"smooth",block:"center"});});
   content.appendChild(mic);
  }
  details.append(summary,content);topics.appendChild(details);
 });
 const teacher=box.querySelector(".sirah-box-teacher"),exerciseTopic=box.querySelector(".sirah-exercise-topic"),exerciseLanguage=box.querySelector(".sirah-exercise-language"),launch=box.querySelector(".sirah-launch-exercise"),status=box.querySelector(".sirah-launch-status"),answer=box.querySelector(".sirah-answer-key p");
 L.forEach((item,index)=>{const option=document.createElement("option");option.value=String(index);option.textContent=String(index+1)+". "+item[0];exerciseTopic.appendChild(option);});
 const exerciseForm=folder.querySelector("#studentExerciseForm")||document.querySelector("#studentExerciseForm");
 if(exerciseForm){
  const teacherMode=isTahaSirahTeacher();
  teacher.hidden=!teacherMode;
  const subject=exerciseForm.elements.namedItem("subject");
  if(subject&&!Array.from(subject.options).some(o=>o.value==="Sīrah du Prophète")){const option=document.createElement("option");option.value="Sīrah du Prophète";option.textContent="Sīrah du Prophète";subject.appendChild(option);}
  function updateAnswer(){const item=L[Number(exerciseTopic.value)||0];answer.textContent="Réponse correcte : "+item[6+item[9]]+" — "+item[10];}
  exerciseTopic.addEventListener("change",updateAnswer);updateAnswer();
  launch.addEventListener("click",()=>{
   const item=L[Number(exerciseTopic.value)||0],lang=exerciseLanguage.value;
   const lessonText=item[{fr:1,en:2,wo:3,ar:4}[lang]];
   const prompt=lang==="ar"?"بَعْدَ قِرَاءَةِ الدَّرْسِ، اُكْتُبْ حَقِيقَتَيْنِ تَعَلَّمْتَهُمَا.":lang==="en"?"After reading the lesson, write two important facts you learned.":lang==="wo"?"Gannaaw bi nga jàngé leçon bi, bind ñaari xibaar yu am solo nga jàng.":"Après avoir lu la leçon, écrivez deux informations importantes que vous avez retenues.";
   const frenchChoices="\n\nQuestion : "+item[5]+"\nA. "+item[6]+"\nB. "+item[7]+"\nC. "+item[8];
   exerciseForm.elements.namedItem("title").value="Sīrah — "+item[0];
   subject.value="Sīrah du Prophète";
   exerciseForm.elements.namedItem("exercise_type").value="written";
   exerciseForm.elements.namedItem("instructions").value=item[0]+"\n\n"+lessonText+"\n\n"+prompt+(lang==="fr"?frenchChoices:"");
   exerciseForm.elements.namedItem("max_score").value="20";
   status.textContent="Exercice préparé. Envoi en cours…";
   if(typeof exerciseForm.requestSubmit==="function")exerciseForm.requestSubmit();else exerciseForm.querySelector('[type="submit"]')?.click();
   setTimeout(()=>{if(status.isConnected)status.textContent="L’exercice a été lancé si le formulaire a confirmé son enregistrement. Vérifiez le message de statut du formulaire ci-dessous.";},1200);
  });
 }
 const teacherMode=isTahaSirahTeacher();
 const teacherPanel=box.querySelector(".sirah-box-teacher");
 if(teacherPanel)teacherPanel.hidden=!teacherMode;
 if(topics){topics.hidden=!teacherMode;topics.style.display=teacherMode?"grid":"none";topics.style.visibility=teacherMode?"visible":"hidden";}
 box.hidden=!teacherMode;box.style.display=teacherMode?"block":"none";box.style.visibility=teacherMode?"visible":"hidden";
 const intro=box.querySelector("p");if(intro)intro.textContent=teacherMode?"Choisissez un thème parmi les 35, préparez la leçon dans le dossier de l’élève ouvert, puis envoyez son audio.":"Les leçons publiées par votre professeur apparaissent ci-dessous, uniquement dans votre dossier personnel.";box.setAttribute("aria-label","Boîte Sīrah du Prophète");
 const summary=sirahSubjectFolder?.querySelector(":scope > summary .student-subject-folder-title span");
 if(summary)summary.textContent=teacherMode?"35 thèmes disponibles":"Leçons envoyées à cet élève";
 const subjectSummary=target.matches('details.student-subject-folder')?target.querySelector(':scope > summary'):null;
 if(sirahSubjectFolder){const summary=sirahSubjectFolder.querySelector(":scope > summary");if(summary)summary.insertAdjacentElement("afterend",box);else sirahSubjectFolder.appendChild(box);}else target.appendChild(box);
 if(sirahSubjectFolder)sirahSubjectFolder.open=true;
}
window.tahaSirahMountLessonBox=installSirahLessonBox;
const sirahLessonBoxObserver=new MutationObserver(installSirahLessonBox);
const sirahLessonBoxRoot=document.body;
if(sirahLessonBoxRoot){/* Le dossier élève attribue parfois l’ID student-box-lessons après avoir inséré la rubrique. Observer aussi les changements d’ID/visibilité pour installer Sīra dès que la vraie boîte Leçons existe. */sirahLessonBoxObserver.observe(sirahLessonBoxRoot,{childList:true,subtree:true,attributes:true,attributeFilter:["id","hidden","class"]});installSirahLessonBox();}
const globalSearchObserver=new MutationObserver(installTahaGlobalStudentSearch);
globalSearchObserver.observe(document.body,{childList:true,subtree:true});
installTahaGlobalStudentSearch();

})();

/* Atelier professeur Sīrah : 35 leçons sélectionnables, pages de cours, microphone et envoi à l'élève ouvert. */
(()=>{"use strict";
 if(window.__tahaSirahTeacherStudio)return;window.__tahaSirahTeacherStudio=true;
 const curriculum=window.tahaSirahCurriculum||[];
 if(!curriculum.length)return;
 const titles=[
  "Qui est le Prophète Muhammad ﷺ ?",
  "Sa naissance et sa lignée",
  "Ses parents et leur décès",
  "Ceux qui l’ont élevé et protégé",
  "Ses nourrices",
  "Ses activités avant la prophétie",
  "Son mariage avec Khadījah",
  "Le début de la révélation",
  "Son caractère et ses qualités",
  "Ses épouses, les Mères des croyants",
  "Ses enfants",
  "L’Hégire vers Médine",
  "La bataille de Badr",
  "La bataille de Uḥud",
  "La bataille du Fossé (al-Khandaq)",
  "Le pacte d’al-Ḥudaybiyyah",
  "La conquête de La Mecque",
  "La bataille de Ḥunayn",
  "L’expédition de Tabūk",
  "Les miracles du Prophète ﷺ",
  "Ce qu’il a transmis à la communauté",
  "Son décès ﷺ",
  "Ses parents : ʿAbd Allāh et Āminah",
  "Son allaitement : sa mère et Thuwaybah",
  "Ḥalīmah as-Saʿdiyyah et les bénédictions de l’allaitement",
  "L’ouverture de sa poitrine pendant l’enfance",
  "Sa lignée et sa famille",
  "Sa naissance pendant l’année de l’Éléphant",
  "Son enfance et la protection de son grand-père et de son oncle",
  "La véracité et la loyauté avant la prophétie",
  "Son mariage avec Khadījah et son soutien",
  "La révélation et les premiers versets",
  "La prédication secrète puis publique",
  "L’Hégire et la construction de la communauté à Médine",
  "Le pèlerinage d’adieu et ses grandes recommandations"
 ];
  const groups=titles.map((title,index)=>[title,[index]]);
 function mount(){
  const box=document.querySelector("#tahaSirahSpecialLessonBox .sirah-box-teacher");
  if(!box)return;
  let studio=box.querySelector(".sirah-teacher-studio");
  if(studio)return;
  studio=document.createElement("section");studio.className="sirah-teacher-studio";
  studio.style.cssText="display:block;margin-top:14px;padding:16px;border:1px solid #c8dccd;border-radius:14px;background:#f7fbf7";
  studio.innerHTML="<h4 style='margin:0 0 8px'>📚 Préparer une leçon de Sīrah</h4><p style='margin:0 0 12px;line-height:1.6'>Choisissez un thème parmi les 35, sélectionnez la langue du cours, étudiez sa fiche puis enregistrez votre explication pour l’élève.</p><label style='display:block;font-weight:700;margin:10px 0 6px'>🌍 Langue du cours<select class='st-language' style='display:block;width:100%;padding:11px;border:1px solid #b8cdbd;border-radius:9px'><option value='fr'>🇫🇷 Français</option><option value='ar'>🇸🇦 العربية</option><option value='wo'>🇸🇳 Wolof</option><option value='en'>🇬🇧 English</option></select></label><label style='display:block;font-weight:700;margin:10px 0 6px'>🔎 Rechercher un thème parmi les 35<input class='st-search' type='search' placeholder='Naissance, Hégire, Badr, parents…' autocomplete='off' style='display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #b8cdbd;border-radius:9px'></label><p class='st-search-count' aria-live='polite' style='font-size:12px;margin:0 0 7px;color:#53665a'>35 thèmes disponibles</p><div class='st-theme-list' style='display:grid;grid-template-columns:1fr;gap:7px;margin:10px 0 14px'></div><label style='display:block;font-weight:700;margin:8px 0'>Thème choisi<select class='st-main' style='width:100%;padding:11px;border:1px solid #b8cdbd;border-radius:9px'></select></label><label style='display:block;font-weight:700;margin:8px 0'>Leçon sélectionnée<select class='st-sub' style='width:100%;padding:11px;border:1px solid #b8cdbd;border-radius:9px'></select></label><div class='st-page' style='margin:12px 0;padding:16px;border:1px solid #dce8de;border-radius:12px;background:#fff'><div style='font-size:11px;letter-spacing:.08em;color:#53725f;font-weight:800'>PAGE DE COURS · TAHA ACADEMY</div><h3 class='st-title' style='margin:8px 0;font-family:Amiri,serif;color:#174b39'></h3><div class='st-ar' lang='ar' dir='rtl' style='font-family:Amiri,serif;font-size:25px;line-height:2.1;text-align:right;margin:12px 0'></div><div class='st-fr' style='font-size:16px;line-height:1.85;color:#263d30'></div><div class='st-detail' style='margin-top:14px;padding:14px;background:#f5faf5;border:1px solid #dbe8dd;border-radius:10px;line-height:1.8'></div><div class='st-lesson-note' style='margin-top:12px;padding:10px;background:#f1f7f1;border-radius:8px;font-size:14px'></div></div><div class='st-controls' style='display:grid;gap:9px;margin-top:14px'><button type='button' class='st-prepare' style='padding:12px;border:0;border-radius:9px;background:#315f47;color:white;font-weight:700'>📄 Préparer cette leçon dans le dossier de l’élève</button><button type='button' class='st-exercise' style='padding:12px;border:1px solid #b8cdbd;border-radius:9px;background:white;color:#174b39;font-weight:700'>📝 Préparer l’exercice</button><div style='display:flex;gap:8px;flex-wrap:wrap'><button type='button' class='st-record' style='flex:1;min-width:130px;padding:12px;border:0;border-radius:9px;background:#9b3e37;color:white;font-weight:700'>🎙️ Enregistrer l’explication</button><button type='button' class='st-stop' disabled style='flex:1;min-width:100px;padding:12px;border:0;border-radius:9px;background:#53665a;color:white;font-weight:700'>⏹ Arrêter</button></div><audio class='st-playback' controls hidden style='width:100%'></audio><button type='button' class='st-send' style='padding:13px;border:0;border-radius:9px;background:#176347;color:white;font-weight:800'>📨 Envoyer la leçon et le vocal à l’élève</button><p class='st-status' role='status' aria-live='polite' style='margin:0;font-size:13px'>Choisissez un thème parmi les 35 pour commencer.</p></div>";
  const main=studio.querySelector(".st-main"),sub=studio.querySelector(".st-sub"),themeList=studio.querySelector(".st-theme-list"),language=studio.querySelector(".st-language");
  const title=studio.querySelector(".st-title"),ar=studio.querySelector(".st-ar"),fr=studio.querySelector(".st-fr"),detail=studio.querySelector(".st-detail"),note=studio.querySelector(".st-lesson-note"),status=studio.querySelector(".st-status");
  groups.forEach((g,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=String(i+1).padStart(2,"0")+" · "+g[0];main.appendChild(o);
   const b=document.createElement("button");b.type="button";b.textContent=String(i+1).padStart(2,"0")+" · "+g[0];b.style.cssText="width:100%;padding:10px 12px;text-align:left;border:1px solid #d5e3d8;border-radius:9px;background:#fff;color:#174b39;font-weight:700;cursor:pointer";b.addEventListener("click",()=>{main.value=String(i);main.dispatchEvent(new Event("change"));sub.focus();});themeList.appendChild(b);
  });
  const themeSearch=studio.querySelector('.st-search'),themeCount=studio.querySelector('.st-search-count');
  themeSearch.addEventListener('input',()=>{const q=themeSearch.value.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim();let visible=0;[...themeList.children].forEach((button,index)=>{const match=!q||button.textContent.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().includes(q);button.hidden=!match;if(match)visible++;});themeCount.textContent=visible+' thème(s) trouvé(s) sur 35';});
  let blob=null,recorder=null,stream=null,chunks=[];
  function selectedIndex(){return Number(sub.value)||0}
  function fillSubtopics(){
   const g=groups[Number(main.value)||0];sub.innerHTML="";
   g[1].forEach(idx=>{if(!curriculum[idx])return;const o=document.createElement("option");o.value=String(idx);o.textContent=(titles[idx]||curriculum[idx][0])+" · "+curriculum[idx][0];sub.appendChild(o);});
   render();
  }
  function render(){
   const x=curriculum[selectedIndex()];if(!x)return;
   const lang=language.value,contentIndex={fr:1,en:2,wo:3,ar:4}[lang]||1;
   title.textContent=lang==="ar"?(x[0]||titles[selectedIndex()]):(titles[selectedIndex()]||x[0]);title.lang=lang;title.dir=lang==="ar"?"rtl":"ltr";
   ar.textContent=x[4]||"";fr.textContent=x[contentIndex]||x[1]||"";fr.lang=lang;fr.dir=lang==="ar"?"rtl":"ltr";fr.style.textAlign=lang==="ar"?"right":"left";fr.style.fontFamily=lang==="ar"?"Amiri,'Noto Naskh Arabic',serif":"inherit";
   const labels={fr:["Question de compréhension","Réponse expliquée"],en:["Comprehension question","Explained answer"],wo:["Laaj ngir xam","Tontu ak leeral"],ar:["سُؤَالُ الْفَهْمِ","الْجَوَابُ وَالتَّوْضِيحُ"]}[lang];
   detail.dir=lang==="ar"?"rtl":"ltr";detail.innerHTML="";
   const qh=document.createElement("strong");qh.textContent=labels[0];detail.append(qh);
   const q=document.createElement("p");q.textContent=x[5]||"";q.style.margin="5px 0 12px";detail.append(q);
   const ah=document.createElement("strong");ah.textContent=labels[1];detail.append(ah);
   const answer=document.createElement("p");answer.textContent=(x[6+Number(x[9]||0)]||"")+" — "+(x[10]||"");answer.style.margin="5px 0 0";detail.append(answer);
   note.textContent=lang==="ar"?"خُلَاصَةُ الدَّرْسِ: "+(x[4]||""):lang==="en"?"Lesson summary: "+(x[2]||x[1]):lang==="wo"?"Tëŋk ci njàng mi: "+(x[3]||x[1]):"À retenir : "+(x[10]||x[1]);
   const player=studio.querySelector(".st-playback");player.pause?.();player.removeAttribute("src");player.load?.();player.hidden=true;blob=null;
   status.textContent=lang==="ar"?"اِخْتَرِ الدَّرْسَ، ثُمَّ سَجِّلْ شَرْحَكَ وَأَرْسِلْهُ.":lang==="en"?"Course displayed. Record your explanation and send it to the selected student.":lang==="wo"?"Jàng bi feeñ na. Dëkkal sa leeral ci mikro te yónnee ko taalibe bi.":"Cours affiché. Vous pouvez enregistrer votre explication puis l’envoyer à l’élève sélectionné.";
  }
  main.addEventListener("change",fillSubtopics);sub.addEventListener("change",render);language.addEventListener("change",render);main.value="0";fillSubtopics();
  const player=studio.querySelector(".st-playback"),record=studio.querySelector(".st-record"),stop=studio.querySelector(".st-stop");
  const setForm=(form,x)=>{
   const set=(name,value)=>{const field=form.elements.namedItem(name);if(field)field.value=value;};
   /* Keep the shared lesson form's Sīrah topic index in sync with the
      teacher studio selection; the form submit hook reads this exact field. */
   const topicField=form.elements.namedItem("sirah_topic_index");
   if(topicField){topicField.value=String(selectedIndex());topicField.dispatchEvent(new Event("change",{bubbles:true}));}
   set("lesson_title","Sīrah — "+(titles[selectedIndex()]||x[0]));
   const subject=form.elements.namedItem("subject");if(subject){subject.value="Sīrah du Prophète";subject.dispatchEvent(new Event("input",{bubbles:true}));subject.dispatchEvent(new Event("change",{bubbles:true}));}
   set("lesson_notes","SĪRAH DU PROPHÈTE ﷺ\nLANGUE CHOISIE : "+language.value+"\nTHÈME : "+(titles[selectedIndex()]||x[0])+"\n\nالنَّصُّ الْعَرَبِيُّ\n"+x[4]+"\n\nCOURS EN FRANÇAIS\n"+x[1]+"\n\nLESSON IN ENGLISH\n"+x[2]+"\n\nJÀNG CI WOLOF\n"+x[3]+"\n\nQUESTION DE RÉVISION\n"+x[5]+"\n\n"+x[10]);
   const date=form.elements.namedItem("lesson_date");if(date&&!date.value)date.value=new Date().toISOString().slice(0,10);
  };
  studio.querySelector(".st-prepare").addEventListener("click",()=>{
   const form=document.querySelector("#studentLessonRecordForm");if(!form){status.textContent="Ouvrez d’abord le dossier de l’élève et le formulaire d’ajout de leçon.";return;}
   setForm(form,curriculum[selectedIndex()]);form.scrollIntoView({behavior:"smooth",block:"center"});status.textContent="Fiche du cours préparée dans le dossier de cet élève. Vous pouvez maintenant enregistrer votre explication.";
  });
  studio.querySelector(".st-exercise").addEventListener("click",()=>{
   const selector=document.querySelector("#tahaSirahSpecialLessonBox .sirah-exercise-topic");
   const launch=document.querySelector("#tahaSirahSpecialLessonBox .sirah-launch-exercise");
   if(!selector||!launch){status.textContent="Le formulaire d’exercice n’est pas disponible dans ce dossier.";return;}
   selector.value=String(selectedIndex());selector.dispatchEvent(new Event("change"));launch.click();status.textContent="Préparation de l’exercice pour cet élève…";
  });
  record.addEventListener("click",async()=>{
   try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error("Microphone indisponible. Autorisez le microphone et ouvrez TAHA ACADEMY en HTTPS.");
    stream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t))||"";
    recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{});chunks=[];
    recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    recorder.onstop=()=>{const type=recorder.mimeType||"audio/webm";blob=new Blob(chunks,{type});player.src=URL.createObjectURL(blob);player.hidden=false;stream?.getTracks().forEach(t=>t.stop());stream=null;record.disabled=false;stop.disabled=true;status.textContent="Explication enregistrée. Écoutez-la, puis envoyez le cours à cet élève.";};
    recorder.start(500);record.disabled=true;stop.disabled=false;status.textContent="Enregistrement en cours… expliquez le thème choisi.";
   }catch(e){status.textContent=e.message||"Impossible d’ouvrir le microphone.";}
  });
  stop.addEventListener("click",()=>{if(recorder&&recorder.state!=="inactive")recorder.stop();});
  studio.querySelector(".st-send").addEventListener("click",()=>{
   const form=document.querySelector("#studentLessonRecordForm");if(!form){status.textContent="Ouvrez d’abord le dossier de l’élève et le formulaire d’ajout de leçon.";return;}
   if(!blob){status.textContent="Enregistrez d’abord votre explication, arrêtez puis écoutez l’audio avant l’envoi.";return;}
   try{
    const x=curriculum[selectedIndex()];setForm(form,x);
    const type=blob.type||"audio/webm",ext=type.includes("mp4")?"mp4":"webm",file=new File([blob],"explication-sirah-"+(selectedIndex()+1)+"."+ext,{type});
    const input=form.elements.namedItem("audio_file");if(!input){status.textContent="Le champ audio du formulaire n’est pas disponible. Votre enregistrement reste dans l’aperçu.";return;}
    const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;
    status.textContent="Envoi du cours et de l’audio à l’élève sélectionné…";
    const submit=form.querySelector('button[type="submit"]');if(form.requestSubmit)form.requestSubmit(submit||undefined);else submit?.click();
    form.scrollIntoView({behavior:"smooth",block:"center"});
   }catch(e){status.textContent="Envoi impossible : "+(e.message||"vérifiez le formulaire et le microphone.");}
  });
 }
 window.tahaSirahMountTeacherStudio=mount;
 window.tahaSirahOpenTeacherStudio=()=>{
  /* L'ouverture depuis « Leçons > Sīrah » doit fonctionner même si la boîte
     spéciale n'a pas encore été créée par l'observateur du dossier. */
  window.__tahaSirahTeacherStudioRequested=true;
  const subjectFolder=[...document.querySelectorAll(".student-subject-folder")].find(el=>String(el.dataset.subjectFolder||el.querySelector("h5")?.textContent||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().includes("sirah du prophete"));
  if(subjectFolder){subjectFolder.open=true;subjectFolder.hidden=false;subjectFolder.removeAttribute("hidden");subjectFolder.style.display="block";subjectFolder.style.visibility="visible";}
  const target=subjectFolder||document.querySelector("#student-box-lessons")||document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]')||document.querySelector("#studentFolder")||document.querySelector("#studentDirectory");
  let root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root){
   if(!target)return false;
   root=document.createElement("section");root.id="tahaSirahSpecialLessonBox";
   root.style.cssText="display:block;margin:18px 0;padding:18px;border:2px solid #b8d7c2;border-radius:18px;background:#f4faf5;color:#173d2c";
   root.innerHTML="<h3>السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète</h3><p>Choisissez un thème parmi les 35 leçons préparées, ouvrez le cours complet, enregistrez votre explication et envoyez-la à cet élève.</p><div class='sirah-box-topics' style='display:grid;gap:8px'></div><div class='sirah-box-teacher' style='display:block'></div>";
   target.appendChild(root);
  }else if(subjectFolder&&!subjectFolder.contains(root)){
   subjectFolder.appendChild(root);
  }
  root.hidden=false;root.removeAttribute("hidden");root.style.display="block";root.style.visibility="visible";
  let teacher=root.querySelector(".sirah-box-teacher");
  if(!teacher){teacher=document.createElement("div");teacher.className="sirah-box-teacher";root.appendChild(teacher);}
  teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.display="block";teacher.style.visibility="visible";
  const topicList=root.querySelector(".sirah-box-topics");if(topicList){topicList.hidden=false;topicList.removeAttribute("hidden");topicList.style.display="grid";}
  mount();
  const studio=root.querySelector(".sirah-teacher-studio");
  if(!studio){return false;}
  studio.hidden=false;studio.removeAttribute("hidden");studio.style.display="block";studio.style.visibility="visible";
  studio.scrollIntoView({behavior:"smooth",block:"center"});studio.querySelector(".st-main")?.focus();return true;
 };
 const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});mount();
})();

/* Accès rapide depuis le tableau de bord professeur vers la préparation Sīrah. */
(()=>{"use strict";
 if(window.__tahaSirahDashboardLauncher)return;window.__tahaSirahDashboardLauncher=true;
 function mount(){
  const admin=document.querySelector("#adminTools");
  if(!admin||admin.hidden||getComputedStyle(admin).display==="none")return;
  const actions=admin.querySelector(".dashboard-action-launcher");
  if(!actions||actions.querySelector("#tahaSirahDashboardLaunch"))return;
  const card=document.createElement("button");card.type="button";card.id="tahaSirahDashboardLaunch";card.className="dashboard-action-card";card.style.cssText="text-align:left;cursor:pointer;font:inherit";
  card.innerHTML="<span>📚</span><b>Préparer les leçons de Sīrah</b><small>1. Choisissez un élève dans ses dossiers. 2. Ouvrez « Leçons ». 3. Sélectionnez un thème, préparez la page et enregistrez votre explication au microphone.</small><strong>Choisir un élève et préparer →</strong>";
  card.addEventListener("click",()=>{const directory=document.querySelector("#studentDirectory");if(directory)directory.scrollIntoView({behavior:"smooth",block:"start"});const list=document.querySelector("#studentList");if(list){list.setAttribute("aria-label","Choisissez l’élève destinataire, ouvrez son dossier puis sa sous-boîte Leçons pour préparer et envoyer une leçon de Sīrah.");const hint=document.createElement("p");hint.className="taha-sirah-launch-hint";hint.textContent="Choisissez maintenant l’élève destinataire, puis appuyez sur « Leçons » dans sa boîte pédagogique. Le programme complet et le microphone du professeur s’y trouvent.";hint.style.cssText="margin:12px 0;padding:12px;border:1px solid #b8d7c2;border-radius:10px;background:#f3faf4;color:#174b39;font-weight:700";list.parentElement?.querySelector(".taha-sirah-launch-hint")?.remove();list.insertAdjacentElement("beforebegin",hint);}});
  actions.appendChild(card);
 }
 const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});mount();
})();

/* Ouverture directe et fiable de l'atelier depuis le bouton « Préparer les leçons de Sīrah ». */
(()=>{
 if(window.__tahaSirahPrepareClickFix)return;
 window.__tahaSirahPrepareClickFix=true;
 document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button||!/préparer les leçons de s[iī]rah/i.test(button.textContent||""))return;
  event.preventDefault();
  window.__tahaSirahTeacherStudioRequested=true;
  /* Ouvrir explicitement l’atelier complet au clic. Le simple affichage de
     l’ancien formulaire d’enregistrement ne suffit pas : il faut d’abord
     monter les 35 thèmes, puis afficher le cours choisi et son microphone. */
  const openStudio=()=>{
   const opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
   const root=document.querySelector("#tahaSirahSpecialLessonBox");
   const teacher=root?.querySelector(".sirah-box-teacher");
   if(root){root.hidden=false;root.removeAttribute("hidden");root.style.display="block";root.style.visibility="visible";}
   if(teacher){teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.display="block";teacher.style.visibility="visible";}
   const studio=root?.querySelector(".sirah-teacher-studio");
   if(studio){
    studio.hidden=false;studio.removeAttribute("hidden");studio.style.display="block";studio.style.visibility="visible";
    const list=studio.querySelector(".st-theme-list");
    if(list){list.hidden=false;list.style.display="grid";list.style.visibility="visible";}
    studio.scrollIntoView({behavior:"smooth",block:"start"});
    studio.querySelector(".st-main")?.focus();
    return true;
   }
   return !!opened;
  };
  if(!openStudio())setTimeout(openStudio,250);
 },true);
})();


/* TAHA SĪRAH — launcher « Ouvrir le programmateur » dans la boîte Leçons.
   Le studio existant (35 thèmes, page arabe/français, exercice et microphone)
   est conservé et simplement présenté derrière un bouton explicite. */
(()=>{"use strict";
 if(window.__tahaSirahPlannerLauncherV1)return;
 window.__tahaSirahPlannerLauncherV1=true;
 const visible=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=="none";
 function mount(){
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  const teacher=root?.querySelector(".sirah-box-teacher");
  if(!root||!teacher||!visible(root)||!visible(teacher))return;
  let studio=teacher.querySelector(".sirah-teacher-studio");
  if(!studio)return;
  let card=teacher.querySelector("#tahaSirahPlannerLaunchCard");
  if(!card){
   card=document.createElement("section");
   card.id="tahaSirahPlannerLaunchCard";
   card.style.cssText="display:block;margin:12px 0;padding:18px;border:1px solid #e2cf91;border-radius:18px;background:linear-gradient(135deg,#fffdf6,#f5faf5);color:#173d2c";
   card.innerHTML="<div style='font-size:12px;letter-spacing:.12em;font-weight:800;color:#a98b42'>COURS INDIVIDUEL · SĪRAH</div><h4 style='margin:9px 0 6px;font-size:19px'>📚 Programmateur des leçons de Sīrah du Prophète ﷺ</h4><p style='margin:0 0 14px;line-height:1.65'>Ouvrez le programmateur pour afficher tous les thèmes préparés. Choisissez un thème, consultez son cours en arabe et en français, puis préparez la leçon et enregistrez votre explication au microphone pour l’élève dont le dossier est ouvert.</p><button type='button' id='tahaSirahOpenPlannerBtn' style='display:block;width:100%;padding:15px 18px;border:0;border-radius:13px;background:#e9d18d;color:#173d2c;font-size:16px;font-weight:800;cursor:pointer'>Ouvrir le programmateur Sīrah →</button><p style='margin:9px 0 0;font-size:12px;color:#607568'>35 thèmes disponibles · Arabe · Français · Exercice · Microphone</p>";
   teacher.insertBefore(card,studio);
  }
  if(!studio.dataset.plannerInitiallyHidden){
   studio.dataset.plannerInitiallyHidden="yes";
   studio.hidden=true;
   studio.style.display="none";
  }
  const button=card.querySelector("#tahaSirahOpenPlannerBtn");
  if(button&&!button.dataset.bound){
   button.dataset.bound="yes";
   button.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    studio.hidden=false;studio.removeAttribute("hidden");
    studio.style.display="block";studio.style.visibility="visible";
    card.hidden=true;card.style.display="none";
    studio.scrollIntoView({behavior:"smooth",block:"start"});
    studio.querySelector(".st-main")?.focus();
   });
  }
 }
 const observer=new MutationObserver(()=>mount());
 const start=()=>{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});mount();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* TAHA SĪRAH — V2: bouton visible directement dans le cahier Sīrah.
   Le bouton ne dépend plus de la visibilité du panneau enseignant caché. */
(()=>{"use strict";
 if(window.__tahaSirahPlannerLauncherV2)return;
 window.__tahaSirahPlannerLauncherV2=true;
 const canTeach=()=>{
  const p=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||{};
  const role=String(p.role||"").toLowerCase();
  if(["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"].includes(role))return true;
  const admin=document.querySelector("#adminTools,.folder-admin-tools,#student-admin-courses,.student-box-manager");
  const adminVisible=!!(admin&&!admin.hidden&&getComputedStyle(admin).display!=="none"&&getComputedStyle(admin).visibility!=="hidden");
  return adminVisible||!!document.querySelector("#studentLessonRecordForm");
 };
 function mount(){
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root||root.hidden||getComputedStyle(root).display==="none"||!canTeach())return;
  let card=root.querySelector("#tahaSirahPlannerLaunchCardV2");
  if(!card){
   card=document.createElement("section");
   card.id="tahaSirahPlannerLaunchCardV2";
   card.style.cssText="display:block;margin:12px 0;padding:16px;border:1px solid #d9c27e;border-radius:16px;background:linear-gradient(135deg,#fffdf5,#f1f8f2);color:#173d2c";
   card.innerHTML="<div style='font-size:12px;letter-spacing:.1em;font-weight:800;color:#987b36'>COURS INDIVIDUEL · SĪRAH</div><h4 style='margin:8px 0;font-size:18px'>📚 Programmateur de cours de Sīrah du Prophète ﷺ</h4><p style='margin:0 0 12px;line-height:1.55'>Ouvrez les thèmes préparés, choisissez un chapitre, puis enregistrez votre explication audio pour l’élève.</p><button type='button' id='tahaSirahOpenPlannerBtnV2' style='display:block;width:100%;padding:15px 16px;border:0;border-radius:12px;background:#176347;color:#fff;font-size:16px;font-weight:800;cursor:pointer'>📚 Ouvrir le programmateur de cours de Sīrah</button><p style='margin:8px 0 0;font-size:12px;color:#607568'>35 thèmes · 4 langues · Microphone pour chaque cours · Envoi à l’élève</p>";
   const topics=root.querySelector(".sirah-box-topics");
   if(topics)root.insertBefore(card,topics);else root.insertBefore(card,root.firstChild);
  }
  const btn=card.querySelector("#tahaSirahOpenPlannerBtnV2");
  if(btn&&!btn.dataset.bound){
   btn.dataset.bound="yes";
   btn.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    const open=()=>{
     const ok=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
     const studio=root.querySelector(".sirah-teacher-studio");
     if(studio){
      const teacher=root.querySelector(".sirah-box-teacher");
      if(teacher){teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.display="block";teacher.style.visibility="visible";}
      studio.hidden=false;studio.removeAttribute("hidden");studio.style.display="block";studio.style.visibility="visible";
      const list=studio.querySelector(".st-theme-list");
      if(list){list.hidden=false;list.removeAttribute("hidden");list.style.display="grid";list.style.visibility="visible";}
      card.hidden=true;card.style.display="none";
      studio.scrollIntoView({behavior:"smooth",block:"start"});
      studio.querySelector(".st-main")?.focus();
      return true;
     }
     return !!ok;
    };
    if(!open())setTimeout(open,300);
   });
  }
 }
 const observer=new MutationObserver(mount);
 const start=()=>{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});mount();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* TAHA SĪRAH — V3: place the planner entry directly in the visible Sīrah lesson card.
   It no longer depends on role/profile detection or on the hidden teacher subpanel. */
(()=>{"use strict";
 if(window.__tahaSirahPlannerLauncherV3)return;
 window.__tahaSirahPlannerLauncherV3=true;
 function mount(){
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root||root.hidden||getComputedStyle(root).display==="none")return;
  const teacher=root.querySelector(".sirah-box-teacher");
  const teacherVisible=!!(teacher&&!teacher.hidden&&getComputedStyle(teacher).display!=="none");
  if(!teacherVisible)return;
  let card=root.querySelector("#tahaSirahPlannerLaunchCardV3");
  if(!card){
   card=document.createElement("section");card.id="tahaSirahPlannerLaunchCardV3";
   card.style.cssText="display:block;margin:14px 0;padding:16px;border:2px solid #d7c27e;border-radius:16px;background:#fffdf5;color:#173d2c";
   card.innerHTML="<h4 style='margin:0 0 8px;font-size:18px'>📚 Programmateur des cours de Sīrah du Prophète ﷺ</h4><p style='margin:0 0 12px;line-height:1.55'>Retrouvez les 35 leçons déjà préparées. Choisissez un thème pour afficher son cours en arabe et en français, puis enregistrez votre explication au microphone.</p><button type='button' id='tahaSirahOpenPlannerBtnV3' style='display:block;width:100%;padding:15px;border:0;border-radius:12px;background:#176347;color:white;font-size:16px;font-weight:800'>📚 Ouvrir le programmateur de cours de Sīrah</button>";
   root.insertBefore(card,root.firstChild);
  }
  const btn=card.querySelector("#tahaSirahOpenPlannerBtnV3");
  if(btn&&!btn.dataset.bound){
   btn.dataset.bound="yes";
   btn.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.display="block";teacher.style.visibility="visible";
    if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
    let tries=0;
    const reveal=()=>{
     const studio=root.querySelector(".sirah-teacher-studio");
     if(studio){
      studio.hidden=false;studio.removeAttribute("hidden");studio.style.display="block";studio.style.visibility="visible";
      const list=studio.querySelector(".st-theme-list");
      if(list){list.hidden=false;list.removeAttribute("hidden");list.style.display="grid";list.style.visibility="visible";}
      card.hidden=true;card.style.display="none";
      studio.scrollIntoView({behavior:"smooth",block:"start"});
      studio.querySelector(".st-main")?.focus();
     }else if(tries++<12){setTimeout(reveal,200);}
     else {const p=card.querySelector("p");if(p)p.textContent="Le programmateur n’a pas pu se charger. Rechargez la page pour réessayer; les 35 thèmes existants sont conservés.";}
    };
    reveal();
   });
  }
 }
 const observer=new MutationObserver(mount);
 const start=()=>{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});mount();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();


/* TAHA SĪRAH — V4: unconditional visible planner button inside the Sīrah box.
   Do not gate the button on teacher-panel visibility; that was the previous
   circular condition that kept the button hidden for the administrator. */
(()=>{"use strict";
 if(window.__tahaSirahPlannerAlwaysVisibleV4)return;
 window.__tahaSirahPlannerAlwaysVisibleV4=true;
 function addButton(){
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root)return;
  let card=root.querySelector("#tahaSirahPlannerAlwaysVisibleV4Card");
  if(!card){
   card=document.createElement("section");
   card.id="tahaSirahPlannerAlwaysVisibleV4Card";
   card.style.cssText="display:block!important;visibility:visible!important;opacity:1!important;margin:14px 0;padding:15px;border:2px solid #d5bf77;border-radius:15px;background:#fffdf3;color:#173d2c";
   card.innerHTML="<h4 style='margin:0 0 8px;font-size:18px'>📚 Programmateur de cours de Sīrah du Prophète ﷺ</h4><p style='margin:0 0 12px;line-height:1.55'>Tous les thèmes déjà préparés sont disponibles ici. Choisissez un thème, consultez son cours et enregistrez votre explication audio.</p><button type='button' id='tahaSirahPlannerAlwaysVisibleV4Button' style='display:block!important;visibility:visible!important;width:100%;padding:15px 12px;border:0;border-radius:11px;background:#176347;color:#fff;font-size:16px;font-weight:800'>📚 Ouvrir le programmateur de cours de Sīrah</button>";
   root.insertBefore(card,root.firstChild);
  }
  const btn=card.querySelector("#tahaSirahPlannerAlwaysVisibleV4Button");
  if(btn&&!btn.dataset.bound){
   btn.dataset.bound="yes";
   btn.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    const teacher=root.querySelector(".sirah-box-teacher");
    if(teacher){teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.setProperty("display","block","important");teacher.style.setProperty("visibility","visible","important");}
    if(typeof window.tahaSirahOpenTeacherStudio==="function")window.tahaSirahOpenTeacherStudio();
    if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
    let n=0;
    const reveal=()=>{
     const studio=root.querySelector(".sirah-teacher-studio");
     if(studio){
      studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");
      const list=studio.querySelector(".st-theme-list");if(list){list.hidden=false;list.removeAttribute("hidden");list.style.setProperty("display","grid","important");}
      studio.scrollIntoView({behavior:"smooth",block:"start"});
     }else if(n++<15){setTimeout(reveal,200);}
    };
    reveal();
   });
  }
 }
 const mo=new MutationObserver(addButton);
 const start=()=>{mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});addButton();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();


/* TAHA SĪRAH — launcher indépendant dans la rubrique Leçons. */
(()=>{"use strict";
 if(window.__tahaSirahLessonsEntryV1)return;
 window.__tahaSirahLessonsEntryV1=true;
 const canTeach=()=>{
  const p=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||{};
  const role=String(p.role||"").toLowerCase();
  if(["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"].includes(role))return true;
  const admin=document.querySelector("#adminTools,.folder-admin-tools,#student-admin-courses,.student-box-manager");
  return !!(admin&&!admin.hidden&&getComputedStyle(admin).display!=="none"&&getComputedStyle(admin).visibility!=="hidden")||!!document.querySelector("#studentLessonRecordForm");
 };
 function mount(){
  if(!canTeach())return;
  const lessons=document.querySelector("#student-box-lessons")||
    document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
  if(!lessons)return;
  let host=lessons.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]')||lessons;
  let card=host.querySelector("#tahaSirahLessonsEntry");
  if(!card){
   card=document.createElement("section");
   card.id="tahaSirahLessonsEntry";
   card.style.cssText="display:block;margin:14px 0;padding:16px;border:1px solid #dfca89;border-radius:16px;background:linear-gradient(135deg,#fffdf6,#f2f8f3);color:#173d2c";
   card.innerHTML="<div style='font-size:12px;font-weight:800;letter-spacing:.1em;color:#a1843f'>COURS INDIVIDUEL · SĪRAH DU PROPHÈTE ﷺ</div><h3 style='margin:8px 0;font-size:20px'>السِّيرَةُ النَّبَوِيَّةُ ﷺ</h3><p style='margin:0 0 12px;line-height:1.65'>35 thèmes préparés. Choisissez un thème, ouvrez sa fiche en arabe et en français, puis enregistrez et envoyez votre explication à l’élève dont le dossier est ouvert.</p><button type='button' id='tahaSirahLessonsOpen' style='width:100%;padding:14px;border:0;border-radius:11px;background:#e9d18d;color:#173d2c;font-weight:800;font-size:16px'>📚 Ouvrir le programmateur Sīrah →</button><p class='taha-sirah-entry-status' role='status' style='margin:8px 0 0;font-size:12px'></p>";
   host.prepend(card);
  }
  const button=card.querySelector("#tahaSirahLessonsOpen");
  if(button&&!button.dataset.bound){
   button.dataset.bound="yes";
   button.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    const status=card.querySelector(".taha-sirah-entry-status");
    const open=()=>{
     if(typeof window.tahaSirahOpenTeacherStudio!=="function"){if(status)status.textContent="Le programmateur charge. Réessayez dans un instant.";return;}
     const ok=window.tahaSirahOpenTeacherStudio();
     const studio=document.querySelector("#tahaSirahSpecialLessonBox .sirah-teacher-studio");
     if(ok&&studio){studio.hidden=false;studio.removeAttribute("hidden");studio.style.display="block";studio.style.visibility="visible";studio.scrollIntoView({behavior:"smooth",block:"start"});studio.querySelector(".st-main")?.focus();}
     else if(status)status.textContent="Le programmateur n’a pas pu s’ouvrir. Vérifiez que le dossier de l’élève et sa rubrique Leçons sont ouverts.";
    };
    open();
    if(!document.querySelector("#tahaSirahSpecialLessonBox .sirah-teacher-studio"))setTimeout(open,300);
   });
  }
 }
 const observer=new MutationObserver(mount);
 const start=()=>{observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});mount();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* TAHA SĪRAH — montage fiable dans la matière Sīrah et bouton unique du programmateur. */
(()=>{"use strict";
 if(window.__tahaSirahReliableMountV6)return;
 window.__tahaSirahReliableMountV6=true;
 const visible=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden";
 const canTeach=()=>{
  const p=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||window.currentUser||{};
  const role=String(p.role||p.user_role||p.account_role||p.type||"").toLowerCase().replace(/[\\s_-]+/g,"");
  const allowed=["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"];
  const flags=["is_admin","isAdmin","is_teacher","isTeacher","is_founder","isFounder","admin","teacher"].some(k=>p[k]===true||p[k]==="true");
  const permissions=Array.isArray(p.permissions)?p.permissions.map(x=>String(x).toLowerCase()):[];
  const privileged=permissions.some(x=>["admin","administrator","teacher","manage_students","manage_lessons"].includes(x));
  return allowed.includes(role)||flags||privileged||["#adminTools",".folder-admin-tools","#student-admin-courses",".student-box-manager","#studentLessonRecordForm"].some(sel=>[...document.querySelectorAll(sel)].some(visible));
 };
 function ensure(){
  const lessons=document.querySelector("#student-box-lessons")||document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
  if(!lessons||!canTeach())return;
  if(typeof window.tahaSirahMountLessonBox==="function")window.tahaSirahMountLessonBox();
  const subject=lessons.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]');
  let root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root)return;
  if(subject&&!subject.contains(root)){const summary=subject.querySelector(":scope > summary");if(summary)summary.insertAdjacentElement("afterend",root);else subject.appendChild(root);}
  root.hidden=false;root.removeAttribute("hidden");root.style.setProperty("display","block","important");root.style.setProperty("visibility","visible","important");
  if(subject)subject.open=true;
  root.querySelectorAll("#tahaSirahPlannerLaunchCard,#tahaSirahPlannerLaunchCardV2,#tahaSirahPlannerLaunchCardV3,#tahaSirahLessonsEntry").forEach(el=>el.remove());
  let teacher=root.querySelector(".sirah-box-teacher");
  if(!teacher){teacher=document.createElement("div");teacher.className="sirah-box-teacher";root.append(teacher);}
  teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.setProperty("display","block","important");teacher.style.setProperty("visibility","visible","important");
  let card=root.querySelector("#tahaSirahReliableOpenV6");
  if(!card){
   card=document.createElement("section");card.id="tahaSirahReliableOpenV6";
   card.style.cssText="margin:12px 0;padding:15px;border:2px solid #d5bf77;border-radius:14px;background:#fffdf3;color:#173d2c";
   card.innerHTML="<h4 style='margin:0 0 8px'>📚 Programmateur des leçons de Sīrah</h4><p style='margin:0 0 10px;line-height:1.6'>Choisissez l’un des 35 thèmes, sélectionnez le français, l’arabe, le wolof ou l’anglais, puis enregistrez votre explication au microphone pour le thème choisi.</p><button type='button' style='width:100%;padding:14px;border:0;border-radius:10px;background:#176347;color:white;font-weight:800;font-size:16px'>📚 Ouvrir le programmateur des leçons de Sīrah du Prophète ﷺ</button><p class='taha-sirah-reliable-status' role='status' style='margin:8px 0 0'></p>";
   root.insertBefore(card,teacher);
  }
  const button=card.querySelector("button");
  if(!button.dataset.bound){
   button.dataset.bound="yes";
   button.addEventListener("click",()=>{
    window.__tahaSirahTeacherStudioRequested=true;
    const status=card.querySelector(".taha-sirah-reliable-status");
    teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.setProperty("display","block","important");
    if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
    const studio=root.querySelector(".sirah-teacher-studio");
    if(!studio){if(status)status.textContent="Le programmateur charge. Réessayez dans un instant.";return;}
    studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");
    studio.scrollIntoView({behavior:"smooth",block:"start"});studio.querySelector(".st-main")?.focus();
  });
  }
 }
 const start=()=>{ensure();const mo=new MutationObserver(ensure);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",ensure);
})();;


/* TAHA SĪRAH — accès direct et unique au programmateur depuis la matière. */
(()=>{"use strict";
 if(window.__tahaSirahDirectPlannerV7)return;
 window.__tahaSirahDirectPlannerV7=true;
 const shown=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden";
 const isTeacher=()=>{
  const p=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||window.currentUser||{};
  const role=String(p.role||p.user_role||p.account_role||p.type||"").toLowerCase().replace(/[\s_-]+/g,"");
  const roles=["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"];
  const flags=["is_admin","isAdmin","is_teacher","isTeacher","is_founder","isFounder","admin","teacher"].some(k=>p[k]===true||p[k]==="true");
  return roles.includes(role)||flags||
   ["#adminTools",".folder-admin-tools","#student-admin-courses",".student-box-manager","#studentLessonRecordForm"].some(sel=>[...document.querySelectorAll(sel)].some(shown));
 };
 function mount(){
  const lessons=document.querySelector("#student-box-lessons")||
   document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
  if(!lessons||!isTeacher())return;
  if(typeof window.tahaSirahMountLessonBox==="function")window.tahaSirahMountLessonBox();
  const subject=lessons.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]')||
   [...lessons.querySelectorAll(".student-subject-folder")].find(el=>(el.textContent||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().includes("sirah du prophete"));
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!subject||!root)return;
  subject.open=true;subject.hidden=false;subject.removeAttribute("hidden");
  subject.style.setProperty("display","block","important");
  if(!subject.contains(root)){const summary=subject.querySelector(":scope > summary");if(summary)summary.insertAdjacentElement("afterend",root);else subject.appendChild(root);}
  root.hidden=false;root.removeAttribute("hidden");root.style.setProperty("display","block","important");
  let button=subject.querySelector("#tahaSirahPlannerDirectButton");
  if(!button){
   button=document.createElement("button");button.type="button";button.id="tahaSirahPlannerDirectButton";
   button.textContent="📚 OUVRIR LE PROGRAMMATEUR DES 35 COURS DE SĪRAH ﷺ";
   button.style.cssText="display:block;width:100%;box-sizing:border-box;margin:12px 0;padding:15px;border:0;border-radius:12px;background:#176347;color:#fff;font-size:16px;font-weight:800;cursor:pointer";
   const summary=subject.querySelector(":scope > summary");
   if(summary)summary.insertAdjacentElement("afterend",button);else subject.prepend(button);
  }
  if(!button.dataset.bound){
   button.dataset.bound="yes";
   button.addEventListener("click",()=>{
    const status=root.querySelector(".taha-sirah-reliable-status");
    button.disabled=true;
    try{
     subject.open=true;root.hidden=false;root.style.display="block";
     let opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
     if(!opened&&typeof window.tahaSirahMountTeacherStudio==="function"){
      window.tahaSirahMountTeacherStudio();
      opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
     }
     const studio=root.querySelector(".sirah-teacher-studio");
     if(studio){studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");studio.scrollIntoView({behavior:"smooth",block:"start"});}
     else if(status)status.textContent="Le programmateur se prépare. Vérifiez que le dossier de l’élève est bien ouvert dans sa rubrique Leçons.";
    }catch(e){if(status)status.textContent="Ouverture impossible : "+(e.message||"réessayez après avoir ouvert la boîte Leçons.");}
    finally{button.disabled=false;}
   });
  }
 }
 const start=()=>{mount();const observer=new MutationObserver(()=>mount());observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* TAHA SĪRAH — V5: bouton d'accès direct depuis le tableau de bord admin
   et depuis la rubrique Leçons. Le clic ouvre réellement la liste des 35 thèmes. */
(()=>{"use strict";
 if(window.__tahaSirahDirectPlannerV5)return;
 window.__tahaSirahDirectPlannerV5=true;
 const css="display:block!important;width:100%;box-sizing:border-box;margin:12px 0;padding:15px 16px;border:2px solid #d8c27d;border-radius:13px;background:#176347;color:#fff;font-size:16px;font-weight:800;text-align:left;cursor:pointer";
 function openPlanner(status){
  window.__tahaSirahTeacherStudioRequested=true;
  let ok=false;
  try{ok=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();}catch(e){ok=false;}
  const reveal=()=>{
   const root=document.querySelector("#tahaSirahSpecialLessonBox");
   const teacher=root?.querySelector(".sirah-box-teacher");
   if(root){root.hidden=false;root.removeAttribute("hidden");root.style.setProperty("display","block","important");root.style.visibility="visible";}
   if(teacher){teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.setProperty("display","block","important");teacher.style.visibility="visible";}
   if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
   const studio=root?.querySelector(".sirah-teacher-studio");
   if(studio){
    studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.visibility="visible";
    const list=studio.querySelector(".st-theme-list");
    if(list){list.hidden=false;list.removeAttribute("hidden");list.style.setProperty("display","grid","important");list.style.visibility="visible";}
    studio.scrollIntoView({behavior:"smooth",block:"start"});
    studio.querySelector(".st-main")?.focus();
    if(status)status.textContent="Les 35 thèmes sont ouverts. Choisissez votre thème et la langue du cours.";
    return;
   }
   if(status)status.textContent="Le programmateur se charge. Ouvrez la rubrique Leçons puis réessayez.";
  };
  reveal();
  if(!ok||!document.querySelector("#tahaSirahSpecialLessonBox .sirah-teacher-studio"))setTimeout(reveal,350);
 }
 function makeButton(id,label,statusText){
  const wrap=document.createElement("section");wrap.id=id;
  wrap.style.cssText="display:block!important;visibility:visible!important;margin:14px 0;padding:14px;border:1px solid #d8e5da;border-radius:15px;background:#f5faf5;color:#173d2c";
  const heading=document.createElement("h3");heading.textContent="السِّيرَةُ النَّبَوِيَّةُ ﷺ · Sīrah du Prophète";
  heading.style.cssText="margin:0 0 8px;font-size:19px";
  const desc=document.createElement("p");desc.textContent="Accédez aux 35 thèmes préparés en arabe, français, wolof et anglais. Choisissez le thème à enseigner, puis préparez votre cours avec le microphone.";
  desc.style.cssText="margin:0 0 10px;line-height:1.6";
  const btn=document.createElement("button");btn.type="button";btn.textContent=label;btn.style.cssText=css;
  const status=document.createElement("p");status.setAttribute("role","status");status.style.cssText="margin:8px 0 0;font-size:12px;color:#52685a";status.textContent=statusText||"35 thèmes · 4 langues · Microphone · Envoi à l’élève";
  btn.addEventListener("click",()=>openPlanner(status));
  wrap.append(heading,desc,btn,status);return wrap;
 }
 function mount(){
  const admin=document.querySelector("#adminTools");
  const actions=admin?.querySelector(".dashboard-action-launcher");
  if(actions&&!actions.querySelector("#tahaSirahDirectDashboardV5")){
   const card=makeButton("tahaSirahDirectDashboardV5","📚 OUVRIR LE PROGRAMMATEUR SĪRAH →");
   actions.appendChild(card);
  }
  const lessons=document.querySelector("#student-box-lessons")||document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
  if(lessons&&!lessons.querySelector("#tahaSirahDirectLessonsV5")){
   const card=makeButton("tahaSirahDirectLessonsV5","📚 Ouvrir le programmateur Sīrah →");
   const subject=lessons.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]');
   (subject||lessons).prepend(card);
  }
 }
 const start=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();

/* TAHA SĪRAH — V8: le programmateur s'ouvre sans dépendre d'une boîte élève préalablement montée. */
(()=>{
 if(window.__tahaSirahPlannerIndependentV8)return;
 window.__tahaSirahPlannerIndependentV8=true;
 function ensureRoot(){
  let root=document.querySelector('#tahaSirahSpecialLessonBox');
  if(!root){
   const host=document.querySelector('#adminTools .dashboard-action-launcher')||document.querySelector('#adminTools')||document.querySelector('#student-box-lessons')||document.querySelector('main')||document.body;
   root=document.createElement('section');root.id='tahaSirahSpecialLessonBox';
   root.style.cssText='display:block!important;visibility:visible!important;margin:16px 0;padding:16px;border:2px solid #b8d7c2;border-radius:16px;background:#f4faf5;color:#173d2c';
   root.innerHTML='<h3>السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète Muhammad ﷺ</h3><p>Programmateur des 35 thèmes en quatre langues. Choisissez un thème, préparez votre explication au microphone, puis envoyez-la au dossier de l’élève ouvert.</p><div class="sirah-box-topics" style="display:grid;gap:8px"></div><div class="sirah-box-teacher" style="display:block!important;visibility:visible!important"></div>';
   host.appendChild(root);
  }
  root.hidden=false;root.removeAttribute('hidden');root.style.setProperty('display','block','important');root.style.setProperty('visibility','visible','important');
  let teacher=root.querySelector('.sirah-box-teacher');
  if(!teacher){teacher=document.createElement('div');teacher.className='sirah-box-teacher';root.appendChild(teacher);}
  teacher.hidden=false;teacher.removeAttribute('hidden');teacher.style.setProperty('display','block','important');teacher.style.setProperty('visibility','visible','important');
  if(typeof window.tahaSirahMountTeacherStudio==='function')window.tahaSirahMountTeacherStudio();
  const studio=root.querySelector('.sirah-teacher-studio');
  if(studio){studio.hidden=false;studio.removeAttribute('hidden');studio.style.setProperty('display','block','important');studio.style.setProperty('visibility','visible','important');const list=studio.querySelector('.st-theme-list');if(list){list.hidden=false;list.removeAttribute('hidden');list.style.setProperty('display','grid','important');}studio.scrollIntoView({behavior:'smooth',block:'start'});studio.querySelector('.st-main')?.focus();return true;}
  return false;
 }
 function mountButton(){
  const admin=document.querySelector('#adminTools');
  const actions=admin?.querySelector('.dashboard-action-launcher')||admin;
  if(actions&&!actions.querySelector('#tahaSirahPlannerOpenV8')){
   const card=document.createElement('section');card.id='tahaSirahPlannerOpenV8';card.style.cssText='display:block;margin:12px 0;padding:14px;border:1px solid #d8e5da;border-radius:14px;background:#f5faf5;color:#173d2c';
   card.innerHTML='<h3 style="margin:0 0 8px">السِّيرَةُ النَّبَوِيَّةُ ﷺ</h3><p style="margin:0 0 10px">Ouvrez directement le programmateur et choisissez parmi les 35 thèmes préparés en arabe, français, wolof et anglais.</p><button type="button" id="tahaSirahPlannerOpenV8Button" style="width:100%;padding:14px;border:0;border-radius:10px;background:#176347;color:white;font-weight:800;font-size:16px">📚 OUVRIR LE PROGRAMMATEUR — SĪRAH DU PROPHÈTE MUHAMMAD ﷺ</button><p id="tahaSirahPlannerOpenV8Status" role="status" style="margin:8px 0 0;font-size:13px"></p>';
   actions.appendChild(card);
   card.querySelector('button').addEventListener('click',()=>{const status=card.querySelector('#tahaSirahPlannerOpenV8Status');const ok=ensureRoot();status.textContent=ok?'Les 35 thèmes sont affichés. Choisissez un thème, puis utilisez le microphone.':'Le programmateur est en cours de chargement. Appuyez encore une fois dans un instant.';});
  }
  const old=admin?.querySelector('#tahaSirahDashboardLaunch');
  if(old){const b=old.querySelector('b');if(b)b.textContent='Ouvrir le programmateur Sīrah du Prophète Muhammad ﷺ';const sm=old.querySelector('small');if(sm)sm.textContent='Accès direct aux 35 thèmes, choix de la langue, microphone et envoi au dossier de l’élève.';}
 }
 const start=()=>{mountButton();new MutationObserver(mountButton).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style','class']});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.addEventListener('taha-dashboard-ready',mountButton);
})();

/* V9 — Bouton visible dans la boîte Leçons et commandes complètes du programmateur. */
(()=>{
 if(window.__tahaSirahBoxLauncherV9)return;window.__tahaSirahBoxLauncherV9=true;
 const selectors=['#student-box-lessons','.taha-student-content-panel[data-student-panel="lessons"]','.student-subject-folder'];
 function plannerRoot(){return document.querySelector('#tahaSirahSpecialLessonBox');}
 function openPlanner(host){
  let root=plannerRoot();
  if(!root){root=document.createElement('section');root.id='tahaSirahSpecialLessonBox';root.style.cssText='display:block!important;visibility:visible!important;margin:14px 0;padding:15px;border:2px solid #b8d7c2;border-radius:16px;background:#f4faf5;color:#173d2c';root.innerHTML='<h3>السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète Muhammad ﷺ</h3><p>35 thèmes préparés — français, arabe, wolof et anglais.</p><div class="sirah-box-topics" style="display:grid;gap:8px"></div><div class="sirah-box-teacher" style="display:block"></div>';}
  if(host&&!host.contains(root))host.appendChild(root);
  root.hidden=false;root.removeAttribute('hidden');root.style.setProperty('display','block','important');
  const teacher=root.querySelector('.sirah-box-teacher');if(teacher){teacher.hidden=false;teacher.style.setProperty('display','block','important');}
  if(typeof window.tahaSirahMountTeacherStudio==='function')window.tahaSirahMountTeacherStudio();
  const studio=root.querySelector('.sirah-teacher-studio');
  if(studio){studio.hidden=false;studio.removeAttribute('hidden');studio.style.setProperty('display','block','important');studio.querySelector('.st-theme-list')?.style.setProperty('display','grid','important');studio.scrollIntoView({behavior:'smooth',block:'start'});return true;}return false;
 }
 function addButton(host,id,label){if(!host||host.querySelector('#'+id))return;const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:14px;border:0;border-radius:11px;background:#176347;color:white;font-weight:800;font-size:15px;text-align:center;cursor:pointer';b.addEventListener('click',()=>{const ok=openPlanner(host);if(!ok){const status=document.createElement('p');status.textContent='Le programmateur charge. Réessayez dans un instant.';host.appendChild(status);}});host.prepend(b);}
 function mount(){
  const admin=document.querySelector('#adminTools');if(admin)addButton(admin,'tahaSirahPlannerBoxButton','📚 OUVRIR LE PROGRAMMATEUR — SĪRAH DU PROPHÈTE MUHAMMAD ﷺ');
  selectors.forEach((sel,i)=>document.querySelectorAll(sel).forEach((host,j)=>addButton(host,'tahaSirahPlannerLessonButton'+i+'_'+j,'📚 Ouvrir le programmateur Sīrah du Prophète Muhammad ﷺ — 35 thèmes')));
  const folder=[...document.querySelectorAll('.student-subject-folder')].find(el=>(el.dataset.subjectFolder||el.querySelector('h5')?.textContent||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().includes('sirah'));if(folder)addButton(folder,'tahaSirahPlannerSubjectButton','📚 Ouvrir le programmateur Sīrah — 35 thèmes');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
})();

/* V10 — point d'entrée unique et robuste dans la matière Sīrah de chaque boîte élève. */
(()=>{"use strict";
 if(window.__tahaSirahSubjectEntryV10)return;window.__tahaSirahSubjectEntryV10=true;
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 function mount(){
  const lessons=document.querySelector("#student-box-lessons")||document.querySelector('.taha-student-content-panel[data-student-panel="lessons"]');
  if(!lessons)return;
  let subject=lessons.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]');
  if(!subject)subject=[...lessons.querySelectorAll(".student-subject-folder")].find(x=>norm(x.dataset.subjectFolder||x.textContent).includes("sirah du prophete"));
  if(!subject){
   const wrap=lessons.querySelector(".student-subject-folders")||lessons;
   subject=document.createElement("details");subject.className="student-subject-folder";subject.dataset.subjectFolder="Sīrah du Prophète";
   subject.innerHTML="<summary class='student-subject-folder-summary'><div class='student-subject-folder-title'><h5>السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète Muhammad ﷺ</h5><span>35 thèmes · 4 langues · cours et exercices</span></div></summary>";
   wrap.appendChild(subject);
  }
  subject.hidden=false;subject.removeAttribute("hidden");
  let launch=subject.querySelector("#tahaSirahPlannerOpenV10");
  if(!launch){
   launch=document.createElement("button");launch.id="tahaSirahPlannerOpenV10";launch.type="button";
   launch.textContent="📚 OUVRIR LE PROGRAMMATEUR DES 35 THÈMES DE SĪRAH ﷺ";
   launch.style.cssText="display:block;width:100%;box-sizing:border-box;margin:12px 0;padding:15px;border:0;border-radius:12px;background:#176347;color:#fff;font-size:16px;font-weight:800;cursor:pointer";
   subject.appendChild(launch);
  }
  let status=subject.querySelector("#tahaSirahPlannerStatusV10");
  if(!status){status=document.createElement("p");status.id="tahaSirahPlannerStatusV10";status.setAttribute("role","status");status.style.cssText="font-size:13px;margin:8px 0;color:#496452";launch.insertAdjacentElement("afterend",status);}
  if(!launch.dataset.bound){
   launch.dataset.bound="yes";
   launch.addEventListener("click",()=>{
    subject.open=true;
    if(typeof window.tahaSirahMountLessonBox==="function")window.tahaSirahMountLessonBox();
    const root=document.querySelector("#tahaSirahSpecialLessonBox");
    if(!root){status.textContent="Le contenu des 35 thèmes est en cours de chargement. Réessayez dans un instant.";return;}
    root.hidden=false;root.removeAttribute("hidden");root.style.setProperty("display","block","important");
    const topics=root.querySelector(".sirah-box-topics");if(topics){topics.hidden=false;topics.style.setProperty("display","grid","important");}
    const teacher=root.querySelector(".sirah-box-teacher");
    const profile=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||{};
    const role=norm(profile.role||profile.user_role||profile.account_role||profile.type);
    const admin=["admin","administrator","administrateur","founder","superadmin","owner","teacher","director","staff"].includes(role)||!!document.querySelector("#adminTools:not([hidden])");
    if(admin){
     window.__tahaSirahTeacherStudioRequested=true;
     if(teacher){teacher.hidden=false;teacher.style.setProperty("display","block","important");}
     if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
     const studio=root.querySelector(".sirah-teacher-studio");
     if(studio){studio.hidden=false;studio.style.setProperty("display","block","important");studio.scrollIntoView({behavior:"smooth",block:"start"});status.textContent="35 thèmes chargés. Choisissez un thème et l’une des quatre langues : arabe, français, anglais ou wolof.";}
     else status.textContent="Le programmateur se charge. Réessayez dans un instant.";
    }else{
     root.scrollIntoView({behavior:"smooth",block:"start"});
     status.textContent="Programme Sīrah ouvert : choisissez un thème pour consulter la leçon.";
    }
   });
  }
  const root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(root&&root.parentElement!==subject){const summary=subject.querySelector(":scope > summary");if(summary)summary.insertAdjacentElement("afterend",root);else subject.appendChild(root);}
 }
 const start=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();

/* V11 — entrée Sīrah toujours visible dans la boîte Leçons de l'administrateur.
   Ne dépend ni d'une leçon déjà enregistrée ni de la présence préalable d'un dossier matière. */
(()=>{
 "use strict";
 if(window.__tahaSirahVisibleEntryV11)return;
 window.__tahaSirahVisibleEntryV11=true;
 const css="display:block!important;width:100%;box-sizing:border-box;margin:12px 0;padding:15px;border:0;border-radius:12px;background:#176347;color:#fff;font-size:16px;font-weight:800;cursor:pointer";
 function showPlanner(status){
  let root=document.querySelector("#tahaSirahSpecialLessonBox");
  if(!root){
   root=document.createElement("section");root.id="tahaSirahSpecialLessonBox";
   root.innerHTML='<h3>السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète Muhammad ﷺ</h3><p>35 thèmes · arabe · français · anglais · wolof</p><div class="sirah-box-topics" style="display:grid;gap:8px"></div><div class="sirah-box-teacher" style="display:block!important;visibility:visible!important"></div>';
  }
  root.hidden=false;root.removeAttribute("hidden");
  root.style.cssText="display:block!important;visibility:visible!important;margin:14px 0;padding:16px;border:2px solid #b8d7c2;border-radius:16px;background:#f4faf5;color:#173d2c";
  const host=document.querySelector("#student-box-lessons")||document.querySelector("#adminTools .dashboard-action-launcher")||document.querySelector("#adminTools");
  if(host&&!host.contains(root))host.appendChild(root);
  const teacher=root.querySelector(".sirah-box-teacher");
  if(teacher){teacher.hidden=false;teacher.removeAttribute("hidden");teacher.style.setProperty("display","block","important");}
  window.__tahaSirahTeacherStudioRequested=true;
  if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
  const studio=root.querySelector(".sirah-teacher-studio");
  if(studio){
   studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");
   const list=studio.querySelector(".st-theme-list");if(list){list.hidden=false;list.removeAttribute("hidden");list.style.setProperty("display","grid","important");}
   studio.scrollIntoView({behavior:"smooth",block:"start"});
   if(status)status.textContent="Les 35 thèmes sont ouverts. Choisissez un thème et une langue.";
  }else if(status)status.textContent="Le programmateur est en cours de chargement. Appuyez de nouveau dans quelques secondes.";
 }
 function add(host,id,label){
  if(!host||host.querySelector("#"+id))return;
  const card=document.createElement("section");card.id=id;
  card.style.cssText="display:block!important;visibility:visible!important;margin:12px 0;padding:14px;border:1px solid #d8e5da;border-radius:14px;background:#f5faf5;color:#173d2c";
  const h=document.createElement("h3");h.textContent="السِّيرَةُ النَّبَوِيَّةُ ﷺ — Sīrah du Prophète Muhammad ﷺ";
  const p=document.createElement("p");p.textContent="35 thèmes préparés en arabe, français, anglais et wolof. Préparez votre cours au microphone et envoyez-le à l'élève.";
  const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText=css;
  const st=document.createElement("p");st.setAttribute("role","status");st.style.cssText="font-size:13px;margin:8px 0 0";
  b.addEventListener("click",()=>showPlanner(st));card.append(h,p,b,st);host.prepend(card);
 }
 function mount(){
  const lessons=document.querySelector("#student-box-lessons");
  if(lessons)add(lessons,"tahaSirahVisibleLessonsV11","📚 OUVRIR LE PROGRAMMATEUR DES 35 THÈMES DE SĪRAH ﷺ");
  const admin=document.querySelector("#adminTools");
  if(admin&&!admin.hidden)add(admin.querySelector(".dashboard-action-launcher")||admin,"tahaSirahVisibleAdminV11","📚 OUVRIR LE PROGRAMMATEUR DES 35 THÈMES DE SĪRAH ﷺ");
 }
 const start=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* V12 — boîte Sīrah autonome au tableau de bord, hors Matières et hors Leçons. */
(()=>{"use strict";
 if(window.__tahaSirahStandaloneBoxV12)return;window.__tahaSirahStandaloneBoxV12=true;
 const cardId="tahaSirahStandaloneDashboardCardV12", sectionId="tahaSirahStandaloneWorkspaceV12";
 function cleanOldEntries(){
  ["tahaSirahVisibleLessonsV11","tahaSirahVisibleAdminV11","tahaSirahDashboardLaunch","tahaSirahPlannerOpenV8","tahaSirahPlannerOpenV10","tahaSirahPlannerBoxButton","tahaSirahPlannerLessonButton0_0","tahaSirahPlannerSubjectButton"].forEach(id=>document.getElementById(id)?.remove());
  document.querySelectorAll(".student-subject-folder #tahaSirahPlannerOpenV10, #student-box-lessons #tahaSirahPlannerOpenV10").forEach(el=>el.remove());
  document.querySelectorAll("#student-box-lessons #tahaSirahVisibleLessonsV11").forEach(el=>el.remove());
 }
 function mount(){
  const admin=document.querySelector("#adminTools");
  const actions=admin?.querySelector(".dashboard-action-launcher");
  if(!admin||!actions)return;
  cleanOldEntries();
  let card=actions.querySelector("#"+cardId);
  if(!card){
   card=document.createElement("button");card.type="button";card.id=cardId;card.className="dashboard-action-card";
   card.style.cssText="text-align:left;cursor:pointer;font:inherit";
   card.innerHTML="<span>ﷺ</span><b>Sīrah du Prophète Muhammad ﷺ</b><small>Boîte indépendante · 35 thèmes · cours multilingues · préparation et microphone.</small><strong>Ouvrir la boîte Sīrah →</strong>";
   actions.prepend(card);
  }
  let section=document.getElementById(sectionId);
  if(!section){
   section=document.createElement("section");section.id=sectionId;section.className="taha-sirah-standalone-workspace";
   section.style.cssText="display:none;margin:18px 0;padding:18px;border:2px solid #b8d7c2;border-radius:18px;background:#f4faf5;color:#173d2c";
   section.innerHTML="<div style='display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap'><div><span class='eyebrow'>BOÎTE PÉDAGOGIQUE INDÉPENDANTE</span><h2 style='margin:6px 0'>السِّيرَةُ النَّبَوِيَّةُ ﷺ</h2><p style='margin:0'>Sīrah du Prophète Muhammad ﷺ · 35 thèmes · العربية · Français · Wolof · English</p></div><button type='button' class='secondary-btn' id='tahaSirahStandaloneBackV12'>← Retour au tableau de bord</button></div><div id='tahaSirahStandaloneMountV12' style='margin-top:14px'></div>";
   actions.insertAdjacentElement("afterend",section);
  }
  const back=section.querySelector("#tahaSirahStandaloneBackV12");
  if(back&&!back.dataset.bound){back.dataset.bound="1";back.addEventListener("click",()=>{section.style.display="none";actions.scrollIntoView({behavior:"smooth",block:"start"});});}
  if(!card.dataset.bound){
   card.dataset.bound="1";
   card.addEventListener("click",()=>{
    section.style.display="block";
    const opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
    const root=document.querySelector("#tahaSirahSpecialLessonBox");
    const mountPoint=section.querySelector("#tahaSirahStandaloneMountV12");
    if(root&&mountPoint&&!mountPoint.contains(root))mountPoint.appendChild(root);
    if(root){root.hidden=false;root.removeAttribute("hidden");root.style.cssText="display:block!important;visibility:visible!important;margin:14px 0;padding:16px;border:1px solid #c9ddce;border-radius:14px;background:#fff;color:#173d2c";}
    const studio=root?.querySelector(".sirah-teacher-studio");
    if(studio){studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");}
    section.scrollIntoView({behavior:"smooth",block:"start"});
    if(!opened&&!studio){let msg=section.querySelector("#tahaSirahStandaloneStatusV12");if(!msg){msg=document.createElement("p");msg.id="tahaSirahStandaloneStatusV12";section.appendChild(msg);}msg.textContent="Le programmateur se charge. Patientez quelques secondes puis appuyez de nouveau sur la boîte.";}
   });
  }
 }
 const start=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* V14 — entrée Sīrah toujours visible en tête du tableau de bord administrateur. */
(()=>{"use strict";
 if(window.__tahaSirahTopDashboardV14)return;window.__tahaSirahTopDashboardV14=true;
 const cardId="tahaSirahTopDashboardCardV14", sectionId="tahaSirahTopDashboardWorkspaceV14";
 const shown=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden";
 function isAdmin(){
  const p=window.tahaCallContext?.profile||window.currentTahaProfile||window.tahaCurrentProfile||window.currentUser||{};
  const role=String(p.role||p.user_role||p.account_role||p.type||"").toLowerCase().replace(/[\\s_-]+/g,"");
  const roles=["admin","administrator","administrateur","director","teacher","founder","superadmin","owner","staff"];
  const flags=["is_admin","isAdmin","is_teacher","isTeacher","is_founder","isFounder","admin","teacher"].some(k=>p[k]===true||p[k]==="true");
  return roles.includes(role)||flags||shown(document.querySelector("#adminTools"));
 }
 function mount(){
  const panel=document.querySelector("#dashboardPanel");
  const top=panel?.querySelector(".dashboard-top");
  if(!panel||!top||!shown(panel)||!isAdmin())return;
  let card=document.getElementById(cardId);
  if(!card){
   card=document.createElement("button");card.type="button";card.id=cardId;card.className="dashboard-action-card";
   card.style.cssText="display:block!important;visibility:visible!important;width:100%;box-sizing:border-box;margin:14px 0;padding:18px;text-align:left;cursor:pointer;font:inherit;border:2px solid #c5a85b;border-radius:16px;background:linear-gradient(120deg,#f5fbf6,#fffdf4);color:#174b39;position:relative;z-index:2";
   card.innerHTML="<span style='font-size:24px'>ﷺ</span><b style='display:block;font-size:18px;margin:5px 0'>SĪRAH DU PROPHÈTE MUHAMMAD ﷺ</b><small style='display:block;margin:5px 0'>Boîte indépendante · 35 thèmes · العربية · Français · Wolof · English</small><strong style='display:block;margin-top:8px'>📚 OUVRIR LE PROGRAMMATEUR SĪRAH →</strong>";
   top.insertAdjacentElement("afterend",card);
  }
  let section=document.getElementById(sectionId);
  if(!section){
   section=document.createElement("section");section.id=sectionId;section.style.cssText="display:none;margin:12px 0 22px;padding:18px;border:2px solid #b8d7c2;border-radius:18px;background:#f4faf5;color:#173d2c";
   section.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap'><div><b>السِّيرَةُ النَّبَوِيَّةُ ﷺ</b><h2 style='margin:6px 0'>Sīrah du Prophète Muhammad ﷺ</h2><p>35 thèmes · quatre langues · programmateur et microphone</p></div><button type='button' id='tahaSirahTopBackV14' class='secondary-btn'>← Retour au tableau de bord</button></div><div id='tahaSirahTopMountV14'></div>";
   card.insertAdjacentElement("afterend",section);
   section.querySelector("#tahaSirahTopBackV14").addEventListener("click",()=>{section.style.display="none";card.scrollIntoView({behavior:"smooth",block:"start"});});
  }
  if(!card.dataset.bound){card.dataset.bound="1";card.addEventListener("click",()=>{
   section.style.display="block";const mountPoint=section.querySelector("#tahaSirahTopMountV14");
   let opened=false;try{opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();}catch(e){}
   const root=document.querySelector("#tahaSirahSpecialLessonBox");
   if(root&&mountPoint&&!mountPoint.contains(root))mountPoint.appendChild(root);
   if(root){root.hidden=false;root.removeAttribute("hidden");root.style.cssText="display:block!important;visibility:visible!important;margin:14px 0;padding:16px;border:1px solid #c9ddce;border-radius:14px;background:#fff;color:#173d2c";}
   const studio=root?.querySelector(".sirah-teacher-studio");if(studio){studio.hidden=false;studio.removeAttribute("hidden");studio.style.setProperty("display","block","important");studio.style.setProperty("visibility","visible","important");}
   if(!opened&&!studio&&typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
   section.scrollIntoView({behavior:"smooth",block:"start"});
  });}
 }
 const start=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();


/* V15 — carte Sīrah statique dans le HTML admin, ouverture robuste du programmateur. */
(()=>{"use strict";
 const id="tahaSirahStaticAdminCardV15";
 function bind(){
  const card=document.getElementById(id);if(!card||card.dataset.sirahBound==="1")return;
  card.dataset.sirahBound="1";
  card.addEventListener("click",()=>{
   try{if(typeof window.tahaSirahOpenTeacherStudio==="function")window.tahaSirahOpenTeacherStudio();}catch(e){}
   const root=document.getElementById("tahaSirahSpecialLessonBox");
   if(root){root.hidden=false;root.removeAttribute("hidden");root.style.setProperty("display","block","important");root.style.setProperty("visibility","visible","important");root.scrollIntoView({behavior:"smooth",block:"start"});}
   else if(typeof window.tahaSirahMountTeacherStudio==="function"){try{window.tahaSirahMountTeacherStudio();}catch(e){}}
  });
 }
 const start=()=>{bind();new MutationObserver(bind).observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
