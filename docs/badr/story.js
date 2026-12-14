// The time axis is editorial. Each chapter gets 14 seconds of screen time.
const library = {
  campaigns:['Sahih al-Bukhari · Kitab al-Maghazi', 'Book 64 · Reports on events in the Prophet’s lifetime', 'https://sunnah.com/bukhari/64'],
  ibn:['Ibn Hisham · Al-Sirah al-Nabawiyyah','A biography of the Prophet ﷺ · Arabic','https://usul.ai/t/al-sira-al-nabawiyya-1'],
  tab:['Al-Tabari · Tarikh al-Tabari','A chronicle of political and religious events · Arabic','https://usul.ai/t/tarikh-al-tabari'],
  kathir:['Ibn Kathir · Al-Bidayah wa’l-Nihayah','A broader history of the prophets and Muslim communities · Arabic','https://usul.ai/t/bidaya-1'],
  studies:['Görke & Schoeler · The Earliest Writings on the Life of Muhammad','Chapter 4 · Comparing early reports of Badr. The full chapter may require access.','https://www.cambridge.org/core/books/abs/earliest-writings-on-the-life-of-muhammad/battle-of-badr-and-the-events-leading-to-it/A04F9150194073517E469BF5E619F1EF']
};
const sources = {
  travellers:['Al-Tabari · Commentary on Al-Anfal 8:7','Report 15720 from Ibn Ishaq on the travellers’ warning and Damdam’s journey · Arabic','https://quran.ksu.edu.sa/tafseer/tabary/sura8-aya7.html'],
  call:['Ibn Hisham · Al-Sirah al-Nabawiyyah','Ibn Ishaq’s account of the call to Quraysh from camelback · Arabic','https://www.islamweb.net/ar/library/content/58/709/ما-جرى-بين-أبي-جهل-والعباس-بسبب-الرؤيا'],
  scouts:['Ibn Kathir · Al-Bidayah wa’l-Nihayah','Ibn Ishaq’s account of the two riders, Majdi ibn Amr and the date stones near Badr · Arabic','https://islamweb.net/ar/library/content/59/260/غزوة-بدر-العظمى'],
  caravanRoad:['Islam Museum · The build-up to Badr','English summary of the reports about the warning, the wells and the coastal road','https://islam.museum/en/event/badr-expedition-setup/'],
  wounded:['Ibn Hisham · The opening encounter','Ibn Ishaq’s account of Hamzah and Ali carrying Ubaydah back · Arabic','https://islamweb.net/ar/library/content/58/738/دعاء-عتبة-إلى-المبارزة'],
  trade:['Ibn Ishaq, preserved by Ibn Hisham · Al-Sirah al-Nabawiyyah','The departure for Badr and the goods belonging to Quraysh · Arabic','https://islamweb.net/ar/library/index.php?ID=382&bk_no=58&idfrom=703&idto=909&page=bookcontents'],
  convoy:['The great expedition of Badr · Islamic history collection','Abu Sufyan’s two messages, the caravan and those who turned back · Arabic','https://www.islamweb.net/ar/library/content/200/17023/ملخص-ما-جاء-في-غزوة-بدر-الكبرى'],
  tradecontext:['TDV İslâm Ansiklopedisi · Kervan','Quraysh trade with Syria and the value of the returning caravan · Turkish','https://islamansiklopedisi.org.tr/kervan'],
  losses:['Sahih al-Bukhari 3986','Al-Bara on those killed and taken captive at Badr','https://sunnah.com/bukhari:3986'],
  exile:['Qur’an · Al-Hashr 59:8','The emigrants’ loss of homes and property','https://quran.com/59/8'],
  caravan:['Sahih al-Bukhari 3951','Ka‘b ibn Malik on the original purpose of the journey','https://sunnah.com/bukhari:3951'],
  two:['Qur’an · Al-Anfal 8:7','The group the believers hoped to meet','https://quran.com/8/7'],
  arrival:['Sahih Muslim 1901','Anas on Busaisah’s report, the call to leave Madinah and the arrival at Badr','https://sunnah.com/muslim:1901'],
  loss:['Sahih al-Bukhari 3963','Ibn Masud’s account of the death of Abu Jahl','https://sunnah.com/bukhari:3963'],
  unity:['Qur’an · Al-Anfal 8:46','The importance of perseverance and the danger of division','https://quran.com/8/46'],
  leadership:['Nawaf Bedah Al-Fughom · University of Leeds','Historical interpretation · Chapter 7, section 1 on morale and divided leadership at Badr','https://etheses.whiterose.ac.uk/id/eprint/162/1/uk_bl_ethos_275523.pdf#page=219'],

  count: ['Sahih Muslim 1763', 'Umar’s account of 319 and 1,000, the prayer and angelic aid', 'https://sunnah.com/muslim:1763'],
  variants: ['Islamic Relief UK · Battle of Badr', 'An overview reporting 313–317 Muslims and about 1,000 Quraysh', 'https://www.islamic-relief.org.uk/giving/islamic-giving/ramadan/battle-of-badr/'],
  participants: ['Sahih al-Bukhari 3956', 'Al-Bara’s account of the participants at Badr', 'https://sunnah.com/bukhari:3956'],
  consultation: ['Sahih Muslim 1779', 'Anas on consultation and the water carrier’s testimony', 'https://sunnah.com/muslim:1779'],
  ridge: ['Ibn Kathir · Al-Sirah al-Nabawiyyah', 'Ibn Ishaq’s account of the water carriers and the sand ridge of al-‘Aqanqal · vol. 2, p. 397 · Arabic', 'https://ablibrary.net/book_content/b/5547/397?lang=ar'],
  descent: ['Ibn Hisham · The morning at Badr', 'Ibn Ishaq describes Quraysh coming down from al-‘Aqanqal · Arabic', 'https://www.islamweb.net/ar/library/content/58/733/ارتحال-قريش'],
  support: ['Sahih al-Bukhari 3952', 'Ibn Masud on al-Miqdad’s pledge', 'https://sunnah.com/bukhari:3952'],
  angels: ['Sahih al-Bukhari 3992', 'Jibril speaks of the angels who took part at Badr', 'https://sunnah.com/bukhari:3992'],
  peace: ['Qur’an · Al-Anfal 8:10', 'Reassurance and the source of victory', 'https://quran.com/8/10'],
  wells: ['Al-Bayhaqi · Dala’il al-Nubuwwah', 'Historical report · volume 3, page 35, on al-Hubab’s advice · Arabic', 'https://islamweb.net/ar/library/content/1005/801/%D8%A8%D8%A7%D8%A8-%D8%B0%D9%83%D8%B1-%D8%B3%D8%A8%D8%A8-%D8%AE%D8%B1%D9%88%D8%AC-%D8%A7%D9%84%D9%86%D8%A8%D9%8A-%D8%B5%D9%84%D9%89-%D8%A7%D9%84%D9%84%D9%87-%D8%B9%D9%84%D9%8A%D9%87-%D9%88%D8%B3%D9%84%D9%85-%D9%88%D8%B1%D8%A4%D9%8A%D8%A7-%D8%B9%D8%A7%D8%AA%D9%83%D8%A9-%D8%A8%D9%86%D8%AA-%D8%B9%D8%A8%D8%AF-%D8%A7%D9%84%D9%85%D8%B7%D9%84%D8%A8-%D9%81%D9%8A-%D8%AE%D8%B1%D9%88%D8%AC-%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%83%D9%8A%D9%86'],

  valley: ['Qur’an · Al-Anfal 8:42', 'The two sides of the valley and the caravan', 'https://quran.com/8/42'],
  rain: ['Qur’an · Al-Anfal 8:11', 'Rest, purification, strengthened hearts and firm steps', 'https://quran.com/8/11'],
  footing: ['Tafsir Ibn Kathir · Al-Anfal 8:11', 'Ibn Ishaq’s account of how the rain affected each camp, and the report from Ibn Abbas on drinking and washing', 'https://quran.com/al-anfal/11/tafsirs/en-tafisr-ibn-kathir'],
  prayer: ['Qur’an · Al-Anfal 8:9', 'A prayer for help', 'https://quran.com/8/9'],
  victory: ['Qur’an · Ali ‘Imran 3:123', 'Badr named in the Qur’an', 'https://quran.com/3/123'],
  number: ['Sahih al-Bukhari 3957', 'Al-Bara’s report on the number at Badr', 'https://sunnah.com/bukhari:3957'],
  duels: ['Sahih al-Bukhari 3965', 'The six men named in the account', 'https://sunnah.com/bukhari:3965'],
  tdv: ['TDV İslâm Ansiklopedisi', 'Bedir Gazvesi · historical overview in Turkish', 'https://islamansiklopedisi.org.tr/bedir-gazvesi'],
  history: ['Islam Museum · The Battle of Badr', 'A comparison of accounts and their sources', 'https://islam.museum/en/event/battle-of-badr/']
};
const chapters = [
  {
    label:'Madinah',title:'A scout returns to Madinah',
    summary:'Busaisah brought news of Abu Sufyan’s caravan. On the way home from Syria, the caravan would pass near the wells of Badr, within reach of the Muslims in Madinah.',
    text:[
      'In Madinah in 624 CE, the Prophet Muhammad ﷺ sent Busaisah to find out about Abu Sufyan’s caravan. Anas ibn Malik recalls being at the Prophet’s home when the scout returned with news.',
      'The caravan was travelling south from Syria to Makkah. Southwest of Madinah, near the wells of Badr, the road from the city met the trade route. The Muslims hoped to reach the caravan there.',
      'Anas recalls how quickly the Prophet ﷺ called for companions who had mounts ready. Some asked for time to fetch animals grazing outside Madinah. The party would leave without waiting for them.'
    ],refs:['arrival','tdv','caravan','two']
  },
  {
    label:'Caravan',title:'The Muslims set out for Badr',
    summary:'The Prophet ﷺ left to intercept the caravan with {n} companions, including the Ansar of Madinah and those who had migrated from Makkah.',
    text:[
      'Quraysh families in Makkah had invested in a large cargo travelling with a small escort. Ibn Ishaq’s account, preserved by Ibn Hisham, says the Muslims hoped to take those goods.',
      'Al-Hashr 59:8 recalls the loss of homes and property suffered by the emigrants. Intercepting the caravan could put economic pressure on Quraysh. The sources do not establish that the caravan carried the emigrants’ own belongings.',
      'Ka‘b ibn Malik later explained why those who stayed behind faced no blame. The party had expected to meet a caravan. The encounter with the Meccan army came as a surprise.'
    ],refs:['participants','number','count','caravan','two','arrival','trade','convoy','tradecontext','exile','tdv']
  },
  {
    label:'Warning',title:'Abu Sufyan sends for help',
    summary:'Travellers warned Abu Sufyan that the Muslims were on the road. He sent a messenger to Makkah. At Badr, traces of scouts from Madinah prompted him to take the coastal road.',
    text:[
      'Ibn Ishaq relates that Abu Sufyan asked travellers for news as he approached the Hejaz. Some told him that the Prophet ﷺ had called his companions to intercept the caravan. Abu Sufyan sent Damdam ibn Amr al-Ghifari to ask Quraysh for help. Al-Tabari preserves this report in his commentary on Al-Anfal 8:7.',
      'Ibn Hisham preserves an account of Damdam calling out to Quraysh from his camel in Makkah. The short run to the camel, the gestures and the gathering in the street are imagined details. The crowd represents the response to the warning, before the army set out.',
      'Meanwhile, Abu Sufyan rode ahead to the wells of Badr. A local man named Majdi ibn Amr told him about two riders who had stopped by a nearby hill, drawn water and ridden off.',
      'Ibn Kathir quotes Ibn Ishaq’s account of what happened next. Abu Sufyan broke apart some camel droppings where the riders had stopped and found date stones, the hard pits inside dates. He recognised the feed as that of Yathrib, another name for Madinah. The account identifies the riders as two Muslim scouts.',
      'Abu Sufyan hurried back to the caravan and led it towards the Red Sea, away from Badr. His second message told the Meccans their goods were safe. Would the army turn back?'
    ],refs:['travellers','call','scouts','caravanRoad','convoy','valley']
  },
  {
    label:'Split',title:'Quraysh split over the journey',
    summary:'Once the caravan was safe, some Meccans turned home. Abu Jahl wanted the tribes to see the strength of Quraysh. Most of the army pressed on towards Badr.',
    text:[
      'Members of the Banu Zuhrah returned to Makkah. Other leaders, including Abu Jahl, wanted the surrounding tribes to see the strength of the Quraysh.',
      'The force that continued numbered about a thousand in the account recorded by Muslim. They moved towards Badr while the caravan passed farther west.',
      'This disagreement matters because the original purpose of protecting the caravan no longer united everyone. It cannot by itself explain the outcome of the battle.'
    ],refs:['tdv','convoy','history','count','leadership']
  },
  {
    label:'Counsel', title:'The Muslims face a decision',
    summary:'News of the Meccan army reached the companions. The Prophet ﷺ asked whether to continue. Sa‘d ibn Ubadah pledged the support of the Ansar.',
    text:[
      'The companions had expected to meet a caravan. Now an army was approaching, and the Prophet ﷺ asked whether they should continue. In Anas’s account, this consultation took place before the companions camped at Badr.',
      'Anas reports in Sahih Muslim that Abu Bakr and Umar spoke. Sa‘d ibn Ubadah then understood that the Prophet ﷺ wanted to hear from the people of Madinah too. He spoke up and pledged their support.',
      'In a separate account in Sahih al-Bukhari, Ibn Masud recalls how al-Miqdad’s promise to stand with the Prophet ﷺ visibly pleased him. These reports show how the companions made their commitment known before the encounter.'
    ],refs:['consultation','support']
  },
  {
    label:'Wells', title:'A water carrier confirms the news',
    summary:'At the wells of Badr, a Quraysh water carrier knew nothing about the caravan. He did know that Abu Jahl and other Meccan leaders were nearby. The Prophet ﷺ confirmed the man was telling the truth.',
    text:[
      'Anas relates in Sahih Muslim that some companions questioned a Quraysh water carrier at Badr. He knew nothing of Abu Sufyan’s caravan but said Abu Jahl, Utbah, Shaybah and Umayyah ibn Khalaf were nearby.',
      'Some companions struck him when he named the leaders and stopped when he offered to tell them about Abu Sufyan. The Prophet ﷺ rebuked them for striking him when he told the truth. The men had heard that an army was coming. Now they knew it had reached the valley.',
      'In a separate account preserved by Ibn Kathir, Ibn Ishaq describes two water carriers who placed Quraysh behind the sand ridge of al-‘Aqanqal. The film takes us beyond that ridge to see the camp. This view shows the audience what the companions had learned from the water carrier.',
      'A historical report in al-Bayhaqi’s Dala’il al-Nubuwwah describes another decision. Al-Hubab ibn al-Mundhir asked whether the campsite was a matter of revelation or human judgment. When told it was judgment, he proposed a site closer to the water. The Prophet ﷺ accepted his advice.',
      'The campsite story comes from a separate historical narration. The account in Sahih Muslim concerns consultation and the water carrier. It does not establish the exact location of the camp.'
    ],refs:['consultation','ridge','arrival','valley','wells','tdv']
  },
  {
    label:'Rain', title:'Rain falls on both camps',
    summary:'That night, rain packed the loose sand under the Muslims’ feet. Ibn Ishaq relates that the same rain made the ground harder for Quraysh to cross.',
    text:[
      'The Qur’an recalls how Allah gave the believers a sense of safety as they grew drowsy. He sent rain to purify them, ease their doubts, strengthen their hearts and steady their steps.',
      'What did that mean underfoot? Ibn Kathir quotes an account that Ibn Ishaq traced to Urwah ibn al-Zubayr. At the Muslim camp, the rain packed down the loose sand so the men could walk on it easily. At the Quraysh camp, the rain made the ground harder to cross.',
      'Ibn Kathir also records a report from Ibn Abbas that the Muslims drank from the rainwater and used it to wash. The firmer sand supported both the men and their animals.',
      'Al-Anfal 8:42 places the Muslims on the near side of the valley and Quraysh on the far side. Ibn Hisham preserves Ibn Ishaq’s account of the Prophet ﷺ seeing Quraysh descend from al-‘Aqanqal that morning. The exact sightlines between the camps overnight are unknown.'
    ],refs:['rain','footing','valley','descent','tdv']
  },
  {
    label:'Angels',title:'The Prophet ﷺ prays for help',
    summary:'By morning the armies faced each other. The Prophet ﷺ prayed for help, and the Qur’an recalls Allah’s promise of a thousand angels coming in succession.',
    text:[
      'Umar relates that the Prophet ﷺ looked at the two groups, turned towards the qiblah and raised his hands in prayer. His cloak slipped from his shoulders. Abu Bakr put it back and reassured him.',
      'Al-Anfal 8:9–10 speaks of a thousand angels and of reassurance for the believers. It attributes victory to Allah. Sahih Muslim relates this passage directly to the Prophet’s prayer at Badr.',
      'In Sahih al-Bukhari, Jibril asks the Prophet ﷺ about the standing of the Muslims who were present at Badr. The Prophet ﷺ counts them among the best of the Muslims. Jibril says the same of the angels who took part.',
      'The light in this scene is symbolic. The animation makes no claim about the angels’ appearance, direction or exact time of arrival. The army counts include people only.'
    ],refs:['prayer','peace','count','angels']
  },
  {
    label:'Duels',title:'Three men from each side step forward',
    summary:'Hamzah, Ali and Ubaydah faced Utbah, Shaybah and al-Walid. All three men of Quraysh fell. Ubaydah was wounded and later attained martyrdom.',
    text:[
      'The traditional date of the encounter is 17 Ramadan in the second year after the Hijrah, in March 624 CE. Accounts describe individual contests before the wider fighting began.',
      'Hamzah, Ali and Ubaydah ibn al-Harith represented the Muslims. Opposite them were Utbah, his brother Shaybah and Utbah’s son al-Walid.',
      'Ibn Hisham relates that Hamzah and Ali carried Ubaydah back after he was wounded. Ubaydah later attained martyrdom. The positions of the six participants are illustrative.'
    ],refs:['duels','wounded','tdv','history','number','count','variants']
  },
  {
    label:'Battle', title:'The two armies meet',
    summary:'After the duels, Quraysh advanced. The Muslims waited for the Prophet ﷺ to lead them forward. The armies met and the Quraysh line broke.',
    text:[
      'Anas describes the Prophet ﷺ asking his companions to wait for his lead. The Quraysh came forward, and the Muslims faced them together. The precise paths and timings shown on the map are illustrative.',
      'Accounts put the force from Makkah at around a thousand and the Muslims at a little over three hundred. The reports vary, but they agree on the difference in numbers.',
      'The Qur’an remembers a plea for help and Allah’s response. For Muslims, this is central to the meaning of Badr. Surah Ali ‘Imran names Badr when it recalls the victory.',
      'Abu Jahl was among the leaders of Quraysh who died. As the encounter ended, the surviving members of the Meccan force withdrew.'
    ],refs:['arrival','loss','victory','count','number','history']
  },
  {
    label:'Retreat',title:'Quraysh withdraw towards Makkah',
    summary:'Abu Jahl was among the Quraysh leaders killed. The surviving Meccan force withdrew while messengers carried news of the Muslim victory to Madinah.',
    text:[
      'According to traditional accounts, fourteen Muslims were martyred. Around seventy men of Quraysh were killed and another seventy were taken captive.',
      'The Prophet ﷺ consulted his companions about the captives. Many were released in return for a ransom, and some were released without payment.',
      'For the young Muslim community in Madinah, the victory brought greater recognition across Arabia. Badr also entered the community’s religious memory. In the Qur’an, the recollection of victory is followed by a call to gratitude.'
    ],refs:['loss','victory','count','losses','tdv','history']
  },
  {
    label:'Why?',title:'How did the Muslims prevail?',
    summary:'The Qur’an attributes the victory to Allah’s help. The Ansar kept their pledge and rain gave the Muslims firm footing. Disagreement and the loss of leaders may have weakened Quraysh.',
    text:[
      'How could a group of just over three hundred prevail against about a thousand? For Muslims the starting point is the Qur’an. Ali ‘Imran 3:123 names Badr and reminds believers of Allah’s help when they were few. Al-Anfal 8:9–10 describes the angels as reassurance and attributes victory to Allah.',
      'The accounts also describe a contrast in commitment. When the situation changed, the Prophet ﷺ heard from his companions. The Ansar pledged their support. Anas describes how the Muslims waited for their leader as the Quraysh approached.',
      'The Quraysh had already achieved their original purpose. Their caravan was safe, and some wanted to return home. Other leaders pressed on. Several prominent Meccans died in the opening contests and Abu Jahl was killed during the wider battle.',
      'Anas reports that the Muslims arrived first. The Qur’an recalls how Allah steadied their hearts and their steps. Ibn Ishaq describes a practical advantage. The rain packed the sand under the Muslims’ feet while making movement harder for Quraysh. Al-Bayhaqi separately relates the change of campsite.',
      'Historians can consider how morale, leadership and disagreement shaped the outcome. No surviving account lets us measure the contribution of each factor or reduce the victory to a single manoeuvre.'
    ],refs:['victory','peace','angels','consultation','arrival','rain','footing','wells','loss','leadership','unity']
  }
];
const landmarks = {
  muslim:{tag:'From Madinah',title:'The Muslim army',text:['The companions set out with the Prophet Muhammad ﷺ to intercept a caravan.', 'Al-Bara reported a number above 310. Different accounts count participants differently, including some who were absent on other duties. The green marker represents the group as a whole.'],refs:['number','count','variants']},
  quraysh:{tag:'From Makkah',title:'The Quraysh army',text:['The Quraysh were the leading tribe of Makkah. Many families there had an interest in the trade caravan returning from Syria under Abu Sufyan.', 'About a thousand men are said to have reached Badr. Abu Jahl urged the group to continue even after word arrived that the caravan had escaped. The red marker represents this force.'],refs:['count','history']},
  well:{tag:'Landmark',title:'The wells of Badr',text:['Badr lay southwest of Madinah, where the route between Madinah and Makkah met a caravan road to Syria. Its wells made it a stopping place for travellers and traders.', 'At the wells, a Quraysh water carrier told the companions that Abu Jahl and other Meccan leaders were nearby. He knew nothing about the caravan. The Prophet ﷺ confirmed that he was telling the truth. The single well in the illustration stands for the wider group of wells.', 'Al-Bayhaqi relates that the Prophet ﷺ reconsidered the campsite after al-Hubab spoke up about access to water. This is a historical report. Sahih Muslim separately records what happened when the companions questioned a water carrier.'],refs:['consultation','wells','tdv']},
  valley:{tag:'Landscape',title:'The near ridge',text:['“Near” and “far” in the account of Badr refer to the two sides of the valley. The near side, al-‘Udwa al-Dunya, was the one closer to Madinah.', 'The caravan had passed closer to the coast. The illustration brings the two sides of the valley together in one view, with the coastal route beyond the scene.'],refs:['valley','tdv']}
};

const routeNotes={
  madinah:{title:'Madinah',tag:'The Muslim community',text:['After the Hijrah, Madinah became home to the emigrants and their hosts, the Ansar. The party that set out from here expected to intercept a caravan.'],refs:['caravan','exile','arrival']},
  makkah:{title:'Makkah',tag:'The Quraysh',text:['The caravan carried goods belonging to many Meccan families. The appeal for help initially drew members of several clans together. They later disagreed over whether to continue.'],refs:['tdv','history']},
  coast:{title:'The coastal route',tag:'Abu Sufyan’s caravan',text:['Abu Sufyan brought the caravan south along the Red Sea, away from Badr. The Qur’an recalls that it passed below the two groups in the valley. The routes here show relative positions, not exact tracks.'],refs:['valley','tdv']}
};
