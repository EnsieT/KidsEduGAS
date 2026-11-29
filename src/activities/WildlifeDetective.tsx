import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Eye, Sparkles, Search, Camera, Lightbulb } from 'lucide-react';
import { ActivityProps } from '../types';
import { ActivityHeader } from '../components/ActivityHeader';
import { playAudio, playFeedback, playSfx, playCreatureSound, type CreatureSoundType } from '../lib/audio';

import lionImg from '../assets/images/wildlife_lion_1795971645286.jpg';
import elephantImg from '../assets/images/wildlife_elephant_1795971646915.jpg';
import giraffeImg from '../assets/images/wildlife_giraffe_1795971644419.jpg';
import zebraImg from '../assets/images/wildlife_zebra_1795971648285.jpg';
import peacockImg from '../assets/images/wildlife_peacock_1795971650372.jpg';
import owlImg from '../assets/images/wildlife_owl_1795971775073.jpg';
import penguinImg from '../assets/images/wildlife_penguin_1795971777625.jpg';
import clownfishImg from '../assets/images/wildlife_clownfish_1795971778272.jpg';
import sharkImg from '../assets/images/wildlife_shark_1795971778522.jpg';
import goldfishImg from '../assets/images/wildlife_goldfish_1795971779222.jpg';

type CreatureGroup = 'all' | 'animal' | 'bird' | 'fish';
type GameMode = 'clues' | 'photo';

interface Creature {
  id: string;
  group: 'animal' | 'bird' | 'fish';
  image: string;
  initialTiles: number[]; // 2 tiles out of 0..8 opened at start in Partial Photo mode
  sound: CreatureSoundType;
  name: { en: string; hi: string; gu: string };
  firstLetter: { en: string; hi: string; gu: string };
  clue: { en: string; hi: string; gu: string };
  soundCue: { en: string; hi: string; gu: string };
  funFact: { en: string; hi: string; gu: string };
}

const CREATURES: Creature[] = [
  {
    id: 'lion',
    group: 'animal',
    image: lionImg,
    initialTiles: [5, 7],
    sound: 'roar',
    name: { en: 'Lion', hi: 'शेर', gu: 'સિંહ' },
    firstLetter: { en: 'L', hi: 'श', gu: 'સિ' },
    clue: {
      en: 'I am a big golden cat with a fluffy mane around my head, and I live in the grassy savanna!',
      hi: 'मैं सुनहरे रंग की बड़ी बिल्ली हूँ, मेरे सिर के चारों ओर घने बाल हैं और मैं जंगल का राजा हूँ!',
      gu: 'હું સોનેરી રંગનું મોટું પ્રાણી છું, મારા માથા ફરતે ઘટ્ટ કેશવાળી છે અને હું જંગલનો રાજા છું!',
    },
    soundCue: {
      en: 'ROAR! My mighty roar can be heard far across the grasslands!',
      hi: 'दहाड़! मेरी ज़ोरदार दहाड़ दूर तक सुनाई देती है!',
      gu: 'ગર્જના! મારી જોરદાર ગર્જના દૂર દૂર સુધી સંભળાય છે!',
    },
    funFact: {
      en: 'A lion’s roar is so powerful it can be heard up to 8 kilometers away!',
      hi: 'शेर की दहाड़ 8 किलोमीटर दूर तक सुनी जा सकती है!',
      gu: 'સિંહની ગર્જના 8 કિલોમીટર દૂર સુધી સંભળાઈ શકે છે!',
    },
  },
  {
    id: 'elephant',
    group: 'animal',
    image: elephantImg,
    initialTiles: [3, 7],
    sound: 'trumpet',
    name: { en: 'Elephant', hi: 'हाथी', gu: 'હાથી' },
    firstLetter: { en: 'E', hi: 'हा', gu: 'હા' },
    clue: {
      en: 'I am the largest animal on land! I have huge flapping ears and a long trunk to spray water.',
      hi: 'मैं ज़मीन का सबसे बड़ा जानवर हूँ! मेरे बड़े-बड़े कान और पानी छिड़कने के लिए लंबी सूँड है।',
      gu: 'હું જમીન પરનું સૌથી મોટું પ્રાણી છું! મારા મોટા કાન અને પાણી છાંટવા માટે લાંબી સૂંઢ છે.',
    },
    soundCue: {
      en: 'PAWOOO! I lift my long trunk and make a loud trumpet call!',
      hi: 'चिंघाड़! मैं अपनी लंबी सूँड उठाकर ज़ोर से चिंघाड़ता हूँ!',
      gu: 'ચીંઘાડ! હું મારી લાંબી સૂંઢ ઊંચી કરીને જોરથી અવાજ કરું છું!',
    },
    funFact: {
      en: 'Elephants use their trunks like a nose, a hand, and a snorkel when swimming!',
      hi: 'हाथी अपनी सूँड का उपयोग सूँघने, चीज़ें पकड़ने और पानी पीने के लिए करते हैं!',
      gu: 'હાથી પોતાની સૂંઢનો ઉપયોગ સૂંઘવા, વસ્તુ પકડવા અને પાણી પીવા માટે કરે છે!',
    },
  },
  {
    id: 'giraffe',
    group: 'animal',
    image: giraffeImg,
    initialTiles: [4, 7],
    sound: 'snort',
    name: { en: 'Giraffe', hi: 'जिराफ़', gu: 'જિરાફ' },
    firstLetter: { en: 'G', hi: 'जि', gu: 'જિ' },
    clue: {
      en: 'I am the tallest animal in the world! My super long spotted neck helps me munch leaves from treetops.',
      hi: 'मैं दुनिया का सबसे लंबा जानवर हूँ! मेरी लंबी धब्बेदार गर्दन से मैं ऊँचे पेड़ों की पत्तियाँ खाता हूँ।',
      gu: 'હું દુનિયાનું સૌથી ઊંચું પ્રાણી છું! મારી લાંબી ટપકાંવાળી ડોકથી હું ઊંચા ઝાડના પાંદડા ખાઉં છું.',
    },
    soundCue: {
      en: 'Hummm-chuff! I am very quiet, making gentle low hums and soft snorts.',
      hi: 'हम्म्-फुस! मैं बहुत शांत रहता हूँ और धीमी गुनगुनाती आवाज़ निकालता हूँ।',
      gu: 'હમ્મ! હું ખૂબ શાંત રહું છું અને ધીમો ગુંજન જેવો અવાજ કરું છું.',
    },
    funFact: {
      en: 'Every giraffe has its own unique pattern of brown spots—just like human fingerprints!',
      hi: 'हर जिराफ़ के शरीर के धब्बों का डिज़ाइन एकदम अनोखा होता है!',
      gu: 'દરેક જિરાફના શરીરના ટપકાંની ભાત એકદમ અનોખી હોય છે!',
    },
  },
  {
    id: 'zebra',
    group: 'animal',
    image: zebraImg,
    initialTiles: [4, 7],
    sound: 'bark',
    name: { en: 'Zebra', hi: 'ज़ेबरा', gu: 'ઝીબ્રા' },
    firstLetter: { en: 'Z', hi: 'ज़े', gu: 'ઝી' },
    clue: {
      en: 'I look like a wild horse wearing dazzling black-and-white striped pajamas!',
      hi: 'मैं एक जंगली घोड़े जैसा दिखता हूँ और मेरे शरीर पर काली और सफ़ेद धारियाँ हैं!',
      gu: 'હું જંગલી ઘોડા જેવું દેખાઉં છું અને મારા શરીર પર કાળા અને સફેદ પટ્ટા છે!',
    },
    soundCue: {
      en: 'Kwa-ha-ha! Unlike a horse that neighs, I make a lively barking bray!',
      hi: 'क्वा-हा-हा! मैं घोड़े की तरह नहीं, बल्कि तेज़ आवाज़ में बोलता हूँ!',
      gu: 'ક્વા-હા-હા! હું મારા ટોળાને બોલાવવા માટે ખાસ અવાજ કરું છું!',
    },
    funFact: {
      en: 'Zebra stripes confuse hungry predators when a whole herd runs together!',
      hi: 'ज़ेबरा की धारियाँ उन्हें झुंड में दौड़ते समय शिकारियों से बचाती हैं!',
      gu: 'ઝીબ્રાના પટ્ટા તેમને ટોળામાં દોડતી વખતે શિકારીઓથી બચાવે છે!',
    },
  },
  {
    id: 'peacock',
    group: 'bird',
    image: peacockImg,
    initialTiles: [1, 5],
    sound: 'peacock',
    name: { en: 'Peacock', hi: 'मोर', gu: 'મોર' },
    firstLetter: { en: 'P', hi: 'मो', gu: 'મો' },
    clue: {
      en: 'I am a dazzling blue-and-green bird who loves to dance in the rain and open my tail like a giant fan!',
      hi: 'मैं नीले और हरे रंग का सुंदर पक्षी हूँ, जो बारिश में अपने बड़े पंख फैलाकर नाचता है!',
      gu: 'હું વાદળી અને લીલા રંગનું સુંદર પક્ષી છું, જે વરસાદમાં કળા કરીને નાચે છે!',
    },
    soundCue: {
      en: 'May-awe! May-awe! Listen to my bright echoing call across the garden!',
      hi: 'म्याऊँ-म्याऊँ! बारिश आने पर मेरी तेज़ आवाज़ बगीचे में गूँजती है!',
      gu: 'ટેહુક-ટેહુક! વરસાદ આવે ત્યારે મારો મધુર અવાજ બગીચામાં ગુંજે છે!',
    },
    funFact: {
      en: 'A peacock’s shimmering tail train can grow longer than a grown-up person!',
      hi: 'मोर के सुंदर पंखों पर आँख जैसे चमकदार निशान बने होते हैं!',
      gu: 'મોરના સુંદર પીંછા પર આંખ જેવા ચમકતા નિશાન હોય છે!',
    },
  },
  {
    id: 'owl',
    group: 'bird',
    image: owlImg,
    initialTiles: [5, 7],
    sound: 'hoot',
    name: { en: 'Owl', hi: 'उल्लू', gu: 'ઘુવડ' },
    firstLetter: { en: 'O', hi: 'उ', gu: 'ઘુ' },
    clue: {
      en: 'I am a wise night bird with big round golden eyes and silent wings that fly smoothly in the dark.',
      hi: 'मैं रात में जागने वाला पक्षी हूँ, मेरी बड़ी गोल आँखें हैं और मैं बिना आवाज़ किए उड़ता हूँ।',
      gu: 'હું રાત્રે જાગતું પક્ષી છું, મારી મોટી ગોળ આંખો છે અને હું અવાજ વગર ઊડું છું.',
    },
    soundCue: {
      en: 'Hoo... hoo-hoo! Listen to my gentle hooting from the tall tree branch!',
      hi: 'हू... हू-हू! रात में पेड़ की डाल से मेरी हू-हू आवाज़ सुनाई देती है!',
      gu: 'હૂ... હૂ-હૂ! રાત્રે ઝાડની ડાળી પરથી મારો હૂ-હૂ અવાજ સંભળાય છે!',
    },
    funFact: {
      en: 'Owls cannot move their eyeballs, so they can turn their heads almost all the way around!',
      hi: 'उल्लू अपनी गर्दन को लगभग पूरा घुमाकर चारों तरफ़ देख सकते हैं!',
      gu: 'ઘુવડ પોતાની ડોકને લગભગ પૂરી ફેરવીને ચારેબાજુ જોઈ શકે છે!',
    },
  },
  {
    id: 'penguin',
    group: 'bird',
    image: penguinImg,
    initialTiles: [4, 7],
    sound: 'penguin',
    name: { en: 'Penguin', hi: 'पेंगुइन', gu: 'પેંગ્વિન' },
    firstLetter: { en: 'P', hi: 'पें', gu: 'પેં' },
    clue: {
      en: 'I am a bird dressed in a black-and-white tuxedo! I cannot fly in the sky, but I zoom underwater in icy seas.',
      hi: 'मैं काले और सफ़ेद कोट जैसा दिखने वाला पक्षी हूँ! मैं उड़ नहीं सकता, पर बर्फीले पानी में तेज़ तैरता हूँ।',
      gu: 'હું કાળા અને સફેદ કોટ જેવું દેખાતું પક્ષી છું! હું ઊડી શકતું નથી, પણ બરફના પાણીમાં ઝડપથી તરું છું.',
    },
    soundCue: {
      en: 'Honk-chirp! I waddle on the snow and greet my snowy friends with happy honks!',
      hi: 'हॉन्क-चर्प! मैं बर्फ पर मटककर चलता हूँ और अपने दोस्तों को आवाज़ देता हूँ!',
      gu: 'હોન્ક-ચર્પ! હું બરફ પર ચાલું છું અને મારા મિત્રોને ખુશીથી બોલાવું છું!',
    },
    funFact: {
      en: 'Penguins slide on their smooth bellies across the snow like a sled—called tobogganing!',
      hi: 'पेंगुइन बर्फ पर अपने पेट के बल फिसलकर तेज़ी से आगे बढ़ते हैं!',
      gu: 'પેંગ્વિન બરફ પર પોતાના પેટ પર લપસીને ઝડપથી આગળ વધે છે!',
    },
  },
  {
    id: 'clownfish',
    group: 'fish',
    image: clownfishImg,
    initialTiles: [3, 4],
    sound: 'bubbles',
    name: { en: 'Clownfish', hi: 'क्लाउनफ़िश', gu: 'ક્લાઉનફિશ' },
    firstLetter: { en: 'C', hi: 'क्ला', gu: 'ક્લા' },
    clue: {
      en: 'I am a tiny bright orange ocean fish with white stripes who lives safely inside wavy sea anemones!',
      hi: 'मैं चमकीले नारंगी और सफ़ेद धारियों वाली छोटी समुद्री मछली हूँ जो कोरल रीफ़ में रहती है!',
      gu: 'હું ચમકતા નારંગી અને સફેદ પટ્ટાવાળી નાની દરિયાઈ માછલી છું જે પરવાળામાં રહે છે!',
    },
    soundCue: {
      en: 'Blub-blub-pop! Listen to my tiny coral reef bubbles and gentle clicking sounds!',
      hi: 'ब्लब-ब्लब! कोरल रीफ़ के पानी में मेरे छोटे-छोटे बुलबुले सुनें!',
      gu: 'બ્લબ-બ્લબ! દરિયાના પાણીમાં મારા નાના પરપોટાનો અવાજ સાંભળો!',
    },
    funFact: {
      en: 'Clownfish have a special coating that keeps sea anemones from stinging them!',
      hi: 'क्लाउनफ़िश समुद्री एनीमोन के बीच एकदम सुरक्षित घर बनाती हैं!',
      gu: 'ક્લાઉનફિશ દરિયાઈ એનિમોનની વચ્ચે સુરક્ષિત ઘર બનાવીને રહે છે!',
    },
  },
  {
    id: 'shark',
    group: 'fish',
    image: sharkImg,
    initialTiles: [4, 5],
    sound: 'splash',
    name: { en: 'Shark', hi: 'शार्क', gu: 'શાર્ક' },
    firstLetter: { en: 'S', hi: 'शा', gu: 'શા' },
    clue: {
      en: 'I am a fast, mighty ocean fish with a famous triangle fin on my back and rows of sharp teeth!',
      hi: 'मैं समुद्र की सबसे तेज़ और ताकतवर मछली हूँ, मेरी पीठ पर तिकोना पंख और तेज़ दाँत हैं!',
      gu: 'હું દરિયાની સૌથી ઝડપી અને મજબૂત માછલી છું, મારી પીઠ પર ત્રિકોણ પાંખ અને તીક્ષ્ણ દાંત છે!',
    },
    soundCue: {
      en: 'Whoosh-splash! I glide silently through deep blue waves with my powerful tail fin!',
      hi: 'छपाक! मैं अपनी ताकतवर पूँछ से गहरे नीले समुद्र में तेज़ी से तैरती हूँ!',
      gu: 'છપાક! હું મારી મજબૂત પૂંછડીથી ઊંડા વાદળી દરિયામાં ઝડપથી તરું છું!',
    },
    funFact: {
      en: 'Sharks do not have a single bone in their bodies—their skeletons are made of flexible cartilage!',
      hi: 'शार्क के शरीर में एक भी हड्डी नहीं होती, उनका शरीर लचीले कार्टिलेज से बना होता है!',
      gu: 'શાર્કના શરીરમાં એક પણ હાડકું હોતું નથી, તેમનું શરીર લવચીક કાર્ટિલેજનું બનેલું હોય છે!',
    },
  },
  {
    id: 'goldfish',
    group: 'fish',
    image: goldfishImg,
    initialTiles: [3, 4],
    sound: 'bubbles',
    name: { en: 'Goldfish', hi: 'गोल्डफ़िश', gu: 'ગોલ્ડફિશ' },
    firstLetter: { en: 'G', hi: 'गो', gu: 'ગો' },
    clue: {
      en: 'I am a shiny orange-gold pet fish with flowing fan-like fins who swims happily in ponds and tanks!',
      hi: 'मैं चमकदार सुनहरे रंग की प्यारी मछली हूँ जो तालाब और एक्वेरियम में तैरती है!',
      gu: 'હું ચમકતા સોનેરી રંગની સુંદર માછલી છું જે તળાવ અને એક્વેરિયમમાં ખુશીથી તરે છે!',
    },
    soundCue: {
      en: 'Bloop-bloop! I blow shiny little bubbles up to the sunny pond surface!',
      hi: 'ब्लूप-ब्लूप! मैं तालाब के पानी में छोटे-छोटे चमकदार बुलबुले छोड़ती हूँ!',
      gu: 'બ્લૂપ-બ્લૂપ! હું તળાવના પાણીમાં નાના ચમકતા પરપોટા બનાવું છું!',
    },
    funFact: {
      en: 'Goldfish actually have great memories and can even recognize the person who feeds them!',
      hi: 'गोल्डफ़िश की याददाश्त अच्छी होती है और वे खाना खिलाने वाले को पहचान सकती हैं!',
      gu: 'ગોલ્ડફિશની યાદશક્તિ સારી હોય છે અને તેઓ ખોરાક આપનારને ઓળખી શકે છે!',
    },
  },
];

const GROUP_META: { id: CreatureGroup; en: string; hi: string; gu: string }[] = [
  { id: 'all', en: 'All Wildlife', hi: 'सभी जीव', gu: 'બધા જીવો' },
  { id: 'animal', en: 'Animals', hi: 'जानवर', gu: 'પ્રાણીઓ' },
  { id: 'bird', en: 'Birds', hi: 'पक्षी', gu: 'પક્ષીઓ' },
  { id: 'fish', en: 'Fish', hi: 'मछलियाँ', gu: 'માછલીઓ' },
];

function getLocalizedName(c: Creature, lang: ActivityProps['language']) {
  return lang === 'en-IN' ? c.name.en : lang === 'hi-IN' ? c.name.hi : c.name.gu;
}

function getGroupLabel(group: Creature['group'], lang: ActivityProps['language']) {
  if (group === 'animal') return lang === 'en-IN' ? 'Animal' : lang === 'hi-IN' ? 'जानवर' : 'પ્રાણી';
  if (group === 'bird') return lang === 'en-IN' ? 'Bird' : lang === 'hi-IN' ? 'पक्षी' : 'પક્ષી';
  return lang === 'en-IN' ? 'Fish' : lang === 'hi-IN' ? 'मछली' : 'માછલી';
}

function buildOptions(target: Creature): Creature[] {
  const sameGroup = CREATURES.filter((c) => c.id !== target.id && c.group === target.group);
  const others = CREATURES.filter((c) => c.id !== target.id && c.group !== target.group);
  const picked: Creature[] = [...sameGroup.slice(0, 2), ...others.slice(0, 3)].slice(0, 3);
  // Deterministic shuffle based on target id so options don't jump on re-render
  const all = [target, ...picked];
  const seed = target.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return all.sort((a, b) => {
    const ha = (a.id.charCodeAt(0) * 31 + seed) % 97;
    const hb = (b.id.charCodeAt(0) * 31 + seed) % 97;
    return ha - hb;
  });
}

function buildBalancedAllDeck(): Creature[] {
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
  const animals = shuffle(CREATURES.filter((c) => c.group === 'animal')).slice(0, 2);
  const birds = shuffle(CREATURES.filter((c) => c.group === 'bird')).slice(0, 2);
  const fish = shuffle(CREATURES.filter((c) => c.group === 'fish')).slice(0, 2);
  return [animals[0], birds[0], fish[0], animals[1], birds[1], fish[1]].filter(Boolean);
}

export default function WildlifeDetective({ language, onComplete, onBack, onScore }: ActivityProps) {
  const [mode, setMode] = useState<GameMode>('clues');
  const [groupFilter, setGroupFilter] = useState<CreatureGroup>('all');
  const [deck, setDeck] = useState<Creature[]>(() => buildBalancedAllDeck());
  const [roundIdx, setRoundIdx] = useState(0);

  // Mode 1: progressive hint stage (1 = Fact clue, 2 = First letter, 3 = Sound, 4 = Photo)
  const [hintLevel, setHintLevel] = useState<1 | 2 | 3 | 4>(1);

  // Mode 2: Partial photo revealed tile indices (0..8) + optional helper
  const [revealedTiles, setRevealedTiles] = useState<number[]>(() => deck[0].initialTiles);
  const [photoLetterHint, setPhotoLetterHint] = useState(false);

  const [pickedId, setPickedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const current = deck[Math.min(roundIdx, deck.length - 1)] || CREATURES[0];
  const options = useMemo(() => buildOptions(current), [current]);

  const resetForCreature = (nextCreature: Creature) => {
    setHintLevel(1);
    setRevealedTiles(nextCreature.initialTiles);
    setPhotoLetterHint(false);
    setPickedId(null);
    setSolved(false);
    setWrongIds([]);
  };

  const handleModeSwitch = (nextMode: GameMode) => {
    if (nextMode === mode) return;
    playSfx('pop');
    const nextDeck = groupFilter === 'all' ? buildBalancedAllDeck() : CREATURES.filter((c) => c.group === groupFilter);
    setMode(nextMode);
    setDeck(nextDeck);
    setRoundIdx(0);
    resetForCreature(nextDeck[0]);
  };

  const handleGroupSwitch = (nextGroup: CreatureGroup) => {
    if (nextGroup === groupFilter) return;
    playSfx('pop');
    const nextDeck = nextGroup === 'all' ? buildBalancedAllDeck() : CREATURES.filter((c) => c.group === nextGroup);
    setGroupFilter(nextGroup);
    setDeck(nextDeck);
    setRoundIdx(0);
    resetForCreature(nextDeck[0]);
  };

  const triggerSoundHint = () => {
    playCreatureSound(current.sound);
    const cue = language === 'en-IN' ? current.soundCue.en : language === 'hi-IN' ? current.soundCue.hi : current.soundCue.gu;
    window.setTimeout(() => playAudio(cue, language), 520);
  };

  const unlockNextHint = () => {
    if (solved || hintLevel >= 4) return;
    const next = (hintLevel + 1) as 2 | 3 | 4;
    setHintLevel(next);
    if (next === 3) {
      triggerSoundHint();
    } else {
      playSfx('pop');
    }
  };

  const revealTile = (tileIdx: number) => {
    if (solved || revealedTiles.includes(tileIdx)) return;
    playSfx('pop');
    setRevealedTiles((prev) => [...prev, tileIdx]);
  };

  const revealRandomTile = () => {
    if (solved) return;
    const hidden = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !revealedTiles.includes(i));
    if (hidden.length === 0) return;
    // Prefer center tile (4) early if hidden, then random
    const nextTile = hidden.includes(4) ? 4 : hidden[Math.floor(Math.random() * hidden.length)];
    revealTile(nextTile);
  };

  const potentialStars =
    mode === 'clues'
      ? hintLevel === 1
        ? 20
        : hintLevel === 2
          ? 15
          : hintLevel === 3
            ? 12
            : 10
      : revealedTiles.length <= 3
        ? 20
        : revealedTiles.length <= 5
          ? 15
          : 10;

  const handleGuess = (choice: Creature) => {
    if (solved) return;
    setPickedId(choice.id);

    if (choice.id === current.id) {
      setSolved(true);
      setRevealedTiles([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      onScore?.(potentialStars);
      playCreatureSound(current.sound);
      window.setTimeout(() => playFeedback(true, language), 350);
    } else {
      playFeedback(false, language);
      setWrongIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
    }
  };

  const handleNext = () => {
    playSfx('pop');
    if (roundIdx + 1 < deck.length) {
      const nextIdx = roundIdx + 1;
      setRoundIdx(nextIdx);
      resetForCreature(deck[nextIdx]);
    } else {
      onComplete();
    }
  };

  const clueText = language === 'en-IN' ? current.clue.en : language === 'hi-IN' ? current.clue.hi : current.clue.gu;
  const soundCueText =
    language === 'en-IN' ? current.soundCue.en : language === 'hi-IN' ? current.soundCue.hi : current.soundCue.gu;
  const funFactText =
    language === 'en-IN' ? current.funFact.en : language === 'hi-IN' ? current.funFact.hi : current.funFact.gu;
  const startLetter =
    language === 'en-IN'
      ? current.firstLetter.en
      : language === 'hi-IN'
        ? current.firstLetter.hi
        : current.firstLetter.gu;

  const maskedWord = `${current.name.en[0]} ${'_ '.repeat(current.name.en.length - 1).trim()}`;

  const headerInstruction =
    mode === 'clues'
      ? clueText
      : language === 'en-IN'
        ? 'Look closely at the partial photo! Tap tiles to peek more pieces, then guess the creature.'
        : language === 'hi-IN'
          ? 'आधी तस्वीर ध्यान से देखें! और हिस्से देखने के लिए टाइल दबाएँ और जीव का नाम पहचानें।'
          : 'અધૂરો ફોટો ધ્યાનથી જુઓ! વધુ ભાગ જોવા ટાઇલ દબાવો અને જીવનું નામ ઓળખો.';

  return (
    <div className="flex flex-col flex-1">
      <ActivityHeader
        title={
          language === 'en-IN'
            ? 'Wildlife Detective'
            : language === 'hi-IN'
              ? 'वन्यजीव जासूस'
              : 'વન્યજીવ જાસૂસ'
        }
        instruction={headerInstruction}
        language={language}
        onBack={onBack}
        progress={{ current: roundIdx + 1, total: deck.length }}
      />

      {/* Mode Switcher + Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl gap-1 self-start">
          <button
            onClick={() => handleModeSwitch('clues')}
            className={`px-4 py-2 rounded-lg text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'clues' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search size={16} />
            {language === 'en-IN' ? 'Mystery Clues' : language === 'hi-IN' ? 'पहेली सुराग' : 'રહસ્ય સંકેત'}
          </button>
          <button
            onClick={() => handleModeSwitch('photo')}
            className={`px-4 py-2 rounded-lg text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'photo' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera size={16} />
            {language === 'en-IN' ? 'Partial Photo' : language === 'hi-IN' ? 'आधी तस्वीर' : 'અધૂરો ફોટો'}
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {GROUP_META.map((g) => (
            <button
              key={g.id}
              onClick={() => handleGroupSwitch(g.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                groupFilter === g.id
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              {language === 'en-IN' ? g.en : language === 'hi-IN' ? g.hi : g.gu}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
        {/* Left Stage: Progressive Hints (Clues Mode) OR Partial Photo Grid (Photo Mode) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {mode === 'clues' ? (
            <div className="bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-2 border-emerald-200 rounded-3xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600">
                <span>
                  {language === 'en-IN' ? 'Category:' : language === 'hi-IN' ? 'श्रेणी:' : 'શ્રેણી:'}{' '}
                  <strong className="text-emerald-800">{getGroupLabel(current.group, language)}</strong>
                </span>
                <span className="font-mono-num text-amber-700">
                  {language === 'en-IN' ? `Reward: +${potentialStars} ★` : `+${potentialStars} ★`}
                </span>
              </div>

              {/* Hint 1: Always visible fact & habitat clue */}
              <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-2xs">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                    {language === 'en-IN' ? 'Hint 1 · Fact Clue' : language === 'hi-IN' ? 'सुराग 1 · पहचान' : 'સંકેત 1 · ઓળખ'}
                  </span>
                  <button
                    onClick={() => playAudio(clueText, language)}
                    className="text-indigo-600 hover:text-indigo-800 p-1 rounded-lg hover:bg-indigo-50 cursor-pointer"
                    aria-label="Read clue aloud"
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">{clueText}</p>
              </div>

              {/* Hint 2: First Alphabet & Word Pattern */}
              {hintLevel >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-amber-50/90 rounded-2xl p-4 border border-amber-200 flex items-center gap-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white font-extrabold text-3xl flex items-center justify-center shadow-xs shrink-0">
                    {startLetter}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
                      {language === 'en-IN' ? 'Hint 2 · First Letter' : language === 'hi-IN' ? 'सुराग 2 · पहला अक्षर' : 'સંકેત 2 · પહેલો અક્ષર'}
                    </div>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      {language === 'en-IN'
                        ? `Starts with "${startLetter}" · ${maskedWord} (${current.name.en.length} letters)`
                        : language === 'hi-IN'
                          ? `पहला अक्षर "${startLetter}" है (English: ${current.firstLetter.en})`
                          : `પહેલો અક્ષર "${startLetter}" છે (English: ${current.firstLetter.en})`}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Hint 3: Sound Clue */}
              {hintLevel >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-sky-50/95 rounded-2xl p-4 border border-sky-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-sky-800">
                      {language === 'en-IN' ? 'Hint 3 · Sound Clue' : language === 'hi-IN' ? 'सुराग 3 · आवाज़' : 'સંકેત 3 · અવાજ'}
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{soundCueText}</p>
                  </div>
                  <button
                    onClick={triggerSoundHint}
                    className="h-11 px-4 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Volume2 size={16} />
                    {language === 'en-IN' ? 'Replay' : language === 'hi-IN' ? 'सुनें' : 'સાંભળો'}
                  </button>
                </motion.div>
              )}

              {/* Hint 4 or Solved: Real Wildlife Photo Reveal */}
              {(hintLevel >= 4 || solved) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative w-full max-w-[300px] aspect-square mx-auto rounded-2xl overflow-hidden border-4 border-white shadow-md"
                >
                  <img
                    src={current.image}
                    alt={solved ? getLocalizedName(current, language) : 'Mystery creature'}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}

              {/* Next Hint Unlock Button */}
              {!solved && hintLevel < 4 && (
                <button
                  onClick={unlockNextHint}
                  className="w-full py-3.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <Lightbulb size={18} />
                  {hintLevel === 1
                    ? language === 'en-IN'
                      ? 'Need a hint? Show First Letter'
                      : language === 'hi-IN'
                        ? 'सुराग चाहिए? पहला अक्षर देखें'
                        : 'સંકેત જોઈએ છે? પહેલો અક્ષર જુઓ'
                    : hintLevel === 2
                      ? language === 'en-IN'
                        ? 'Next Hint: Hear Creature Sound'
                        : language === 'hi-IN'
                          ? 'अगला सुराग: आवाज़ सुनें'
                          : 'આગળનો સંકેત: અવાજ સાંભળો'
                      : language === 'en-IN'
                        ? 'Final Hint: Show Picture'
                        : language === 'hi-IN'
                          ? 'आखिरी सुराग: तस्वीर देखें'
                          : 'છેલ્લો સંકેત: ફોટો જુઓ'}
                </button>
              )}
            </div>
          ) : (
            /* Mode 2: Partial Photo 3x3 Interactive Shutter */
            <div className="bg-gradient-to-br from-amber-50 via-white to-emerald-50 border-2 border-emerald-200 rounded-3xl p-4 sm:p-5 flex flex-col items-center gap-4">
              <div className="w-full flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  {getGroupLabel(current.group, language)} ·{' '}
                  <span className="font-mono-num">
                    {revealedTiles.length}/9 {language === 'en-IN' ? 'tiles open' : language === 'hi-IN' ? 'हिस्से खुले' : 'ભાગ ખુલ્લા'}
                  </span>
                </span>
                <span className="font-mono-num text-amber-700">+{potentialStars} ★</span>
              </div>

              {/* Photo with 3x3 Mystery Tile Overlay */}
              <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-md select-none bg-slate-900">
                <img
                  src={current.image}
                  alt={solved ? getLocalizedName(current, language) : 'Partial mystery wildlife photo'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tileIdx) => {
                    const isOpen = solved || revealedTiles.includes(tileIdx);
                    return (
                      <div key={tileIdx} className="relative w-full h-full">
                        <AnimatePresence>
                          {!isOpen && (
                            <motion.button
                              type="button"
                              initial={{ opacity: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              transition={{ duration: 0.22 }}
                              onClick={() => revealTile(tileIdx)}
                              className="w-full h-full bg-gradient-to-br from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 border border-white/40 text-white font-extrabold text-xl flex items-center justify-center cursor-pointer transition-colors"
                              aria-label={`Peek photo tile ${tileIdx + 1}`}
                            >
                              ?
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Partial Photo Helper Actions */}
              {!solved && (
                <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                  <button
                    onClick={revealRandomTile}
                    disabled={revealedTiles.length >= 9}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye size={16} />
                    {language === 'en-IN' ? 'Peek 1 More Piece' : language === 'hi-IN' ? '1 और हिस्सा खोलें' : '1 વધુ ભાગ ખોલો'}
                  </button>
                  <button
                    onClick={() => {
                      playSfx('pop');
                      setPhotoLetterHint(true);
                    }}
                    className="px-3.5 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
                  >
                    {photoLetterHint
                      ? `${language === 'en-IN' ? 'Starts with' : language === 'hi-IN' ? 'अक्षर' : 'અક્ષર'}: ${startLetter}`
                      : language === 'en-IN'
                        ? 'First Letter Hint'
                        : language === 'hi-IN'
                          ? 'पहला अक्षर'
                          : 'પહેલો અક્ષર'}
                  </button>
                  <button
                    onClick={triggerSoundHint}
                    className="px-3.5 py-2.5 bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 size={16} />
                    {language === 'en-IN' ? 'Hear Sound' : language === 'hi-IN' ? 'आवाज़ सुनें' : 'અવાજ સાંભળો'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Stage: 4 Answer Choices + Solved Celebration Card */}
        <div className="lg:col-span-5 flex flex-col gap-3.5">
          <h3 className="text-sm font-extrabold text-slate-700">
            {language === 'en-IN'
              ? 'Who is hiding? Tap your guess:'
              : language === 'hi-IN'
                ? 'यह कौन है? सही नाम चुनें:'
                : 'આ કોણ છે? સાચું નામ પસંદ કરો:'}
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {options.map((opt) => {
              const optName = getLocalizedName(opt, language);
              const isCorrectChoice = solved && opt.id === current.id;
              const isWrong = wrongIds.includes(opt.id);
              const isSelected = pickedId === opt.id;

              return (
                <div
                  key={opt.id}
                  className={`rounded-2xl border-2 flex items-center gap-2 transition-all ${
                    isCorrectChoice
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm'
                      : isWrong
                        ? 'bg-rose-50/70 border-rose-300 text-rose-800 opacity-65'
                        : isSelected
                          ? 'bg-indigo-50 border-indigo-400'
                          : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleGuess(opt)}
                    disabled={solved || isWrong}
                    className="flex-1 text-left px-5 py-4 cursor-pointer disabled:cursor-default"
                  >
                    <div className="text-lg sm:text-xl font-extrabold">{optName}</div>
                    <div className="text-xs font-semibold text-slate-500">
                      {getGroupLabel(opt.group, language)}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => playAudio(optName, language)}
                    className="mr-3 w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={`Read ${optName} aloud`}
                    title="Hear name"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Solved Fun Fact + Next Button */}
          {solved && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base">
                <Sparkles size={18} />
                <span>
                  {language === 'en-IN'
                    ? `It’s a ${current.name.en}! +${potentialStars} ★`
                    : language === 'hi-IN'
                      ? `सही जवाब: ${current.name.hi}! +${potentialStars} ★`
                      : `સાચો જવાબ: ${current.name.gu}! +${potentialStars} ★`}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-700 leading-relaxed">{funFactText}</p>
              <button
                onClick={handleNext}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-base cursor-pointer transition-colors"
              >
                {roundIdx + 1 < deck.length
                  ? language === 'en-IN'
                    ? 'Next Creature →'
                    : language === 'hi-IN'
                      ? 'अगला जीव →'
                      : 'આગળનો જીવ →'
                  : language === 'en-IN'
                    ? 'Finish Mission 🏆'
                    : language === 'hi-IN'
                      ? 'मिशन पूरा करें 🏆'
                      : 'મિશન પૂર્ણ કરો 🏆'}
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
