import type { SolutionBlock } from './mcqBank';

export interface RightFormOfVerbLectureSection {
  id:
    | 'present-tenses'
    | 'past-tenses'
    | 'future-conditionals'
    | 'unreal-past-since'
    | 'causative-perception'
    | 'gerund-infinitive'
    | 'modals-idioms'
    | 'passive-quasi-butfor'
    | 'subject-verb-agreement'
    | 'verb-forms-wordclass';
  label: string;
  title: string;
  subtitle: string;
  blocks: SolutionBlock[];
}

export const RIGHT_FORM_OF_VERB_LECTURE_SECTIONS: RightFormOfVerbLectureSection[] = [
  {
    id: 'present-tenses',
    label: 'Present Tenses',
    title: 'Present Indefinite, Continuous, Perfect & Stative Verbs',
    subtitle: 'MASTER (pp. 461–466) · Preceptors’ Digest (pp. 336–338)',
    blocks: [
      { type: 'heading', text: '1. Present Indefinite Tense (সাধারণ বর্তমান ও চিরন্তন সত্য)' },
      {
        type: 'bullets',
        items: [
          '**Time Markers:** `always, regularly, sometimes, often, generally, daily, everyday, occasionally, usually, normally, seldom, hardly, scarcely, on Fridays, nowadays, twice a week` থাকলে **Present Indefinite** হয়।',
          '**Frequency Adverb-এর অবস্থান:** Subject-এর পর ও **Main Verb-এর আগে** বসে (`He usually plays cricket` / `She always arrives on time`), তবে `to be` বা auxiliary থাকলে তার **পরে** বসে (`He is always late`).',
          '**Negative ও WH-Question Rule:** `do / does / did`-এর পর Main Verb সর্বদা **Base Form (`V1`)** হয় (`Yesterday, he went home`, NOT `did gone`)। WH-word (`what, when, where, who, how, why`)-এর ঠিক পরেই Auxiliary Verb বসে (`Why have you done this?` [27th BCS])।',
          '**Universal Truth / Scientific Fact / Habit:** Subject ৩য় পুরুষ Singular (`he, she, it, singular noun, gerund, infinitive`) হলে verb-এর শেষে `-s/-es` যুক্ত হয় (`The earth moves round the sun` · `Refrigerating meat retards bacterial growth`).',
          '**`When + Universal Fact` Rule:** দুটি clause-ই সাধারণ বা বৈজ্ঞানিক সত্য বোঝালে উভয় অংশই **Present Indefinite** হয় (`When water freezes, it turns into ice` [38th BCS]).',
          '**Past State Trap:** `He is a professor now, before that he — in the army` এরূপ অতীত অবস্থা বোঝালে `was` হবে, `is` নয়।',
          '**Newspaper Headlines:** খুব নিকট অতীতের ঘটনার **সংবাদপত্রের শিরোনাম** লিখতে Present Indefinite ব্যবহৃত হয় (`Britain wins another Olympic Gold medal!`).',
        ],
      },
      { type: 'heading', text: '2. Present Continuous ও Stative Verbs (Non-Progressive Verbs)' },
      {
        type: 'table',
        rows: [
          [
            { text: 'ধরন (Type)', bold: true },
            { text: 'মূল নিয়ম (Rule)', bold: true },
            { text: 'উদাহরণ (Examples)', bold: true },
          ],
          [
            { text: 'Ongoing Markers', bold: true },
            { text: '`now, right now, at present, at this moment, today, still, day by day, look!, listen!` → Present Continuous (`am/is/are + V-ing`).' },
            { text: '`Prices are rising day by day.` · `It is raining right now.`' },
          ],
          [
            { text: 'Arranged Near Future', bold: true },
            { text: 'নিকট ভবিষ্যতের পূর্ব-পরিকল্পিত কাজ বোঝালে `next week / in May / tomorrow` থাকলেও Present Continuous হয়।' },
            { text: '`We aren’t taking the car next month.` · `She is getting married in May.`' },
          ],
          [
            { text: 'Stative Verbs (No `-ing`)', bold: true },
            { text: 'ইন্দ্রিয়, অনুভূতি, চিন্তা, অধিকার ও অবস্থা সূচক verb-এর সাধারণত Continuous হয় না (`Present Indefinite` হয়)।' },
            { text: '`know, understand, believe, realize, love, hate, want, wish, seem, appear, belong, possess, own, contain, consist, cost, resemble` (`I understand you`, NOT `am understanding`).' },
          ],
          [
            { text: 'অর্থভেদে ব্যতিক্রম `-ing`', bold: true },
            { text: '`see` = সাক্ষাৎ/চিকিৎসক দেখানো, `think` = মতামত ভাবা, `taste/smell` = স্বাদ/গন্ধ পরীক্ষা করা হলে Continuous হয়।' },
            { text: '`Dr. Anis is seeing a patient.` · `Waiter is tasting the soup.`' },
          ],
        ],
      },
      { type: 'heading', text: '3. Present Perfect vs Present Perfect Continuous & `Yet to`' },
      {
        type: 'bullets',
        items: [
          '**Present Perfect Markers:** `just, just now, already, yet, ever, never, lately, recently, so far, up to now, since/for + non-action/stative verb`, এবং `This is the first/second time + Subject + have/has + V3`।',
          '**`Yet` ও Passive Trap:** `yet` সাধারণত Negative ও Interrogative বাক্যে বসে (`The car hasn’t been repaired yet` · `Have you seen her lately?`).',
          '**`Been to` vs `Gone to`:** ঘুরে ফিরে এসেছে বোঝালে `have/has been to` (`Have you ever been to Cox’s Bazar?`), আর গিয়ে এখনো ফেরেনি বোঝালে `has gone to`।',
          '**Stative + `for/since` Rule:** `know, be, have, like, live, belong` প্রভৃতি verb-এর সাথে `for/since` থাকলে Continuous-এর বদলে **Present Perfect** (`have/has + V3`) হয় (`I have known him for ten years` · `He has not been here since Christmas`).',
          '**Action + `for/since/all day/how long`:** ক্রিয়াটি অতীত থেকে চলমান বোঝালে **Present Perfect Continuous** (`have/has been + V-ing`) হয় (`I have been shopping all day` · `It has been raining all week`).',
          '**`Have/Has yet to + V1`:** কোনো কাজ এখনো বাকি বা করা হয়নি অর্থে `have/has yet to + V1` বসে (বাক্যে `not` লাগে না; কারণ `yet to = not + V3`) (`We have yet to decide` · `Intelligent life has yet to be discovered`).',
        ],
      },
    ],
  },
  {
    id: 'past-tenses',
    label: 'Past & Before/After',
    title: 'Past Indefinite, Continuous, Past Perfect & Before/After',
    subtitle: 'MASTER (pp. 466–473, 529–536)',
    blocks: [
      { type: 'heading', text: '1. Past Indefinite, অসমান্তরাল `Verb Forms` ও Intransitive Traps' },
      {
        type: 'bullets',
        items: [
          '**Time Markers:** `yesterday, ago, long ago, last night/week/year, in 1971, once, formerly, the other day` থাকলে **Past Indefinite (`V2`)** হয়। মনে রাখবেন `ago` থাকলেও যদি সাথে `just` থাকে (`He went out just ten minutes ago`), তবুও **Past Indefinite** হয়!',
          '**তিন রূপ একই এমন Verb (V1 = V2 = V3):** `bet, broadcast, burst, cast, cost, cut, hit, hurt, let, put, quit, read (উচ্চারণ র‍্যেড), set, shed, shut, split, spread, thrust` — এগুলোতে `-ed` যোগ করা ভুল (`The fire spread in a jiffy`, NOT `spreaded`).',
          '**Strike / Hang / Catch Tricks:** `strike → struck → struck` (`The batsman struck the ball`); `catch → caught` (`The house caught fire`); ফাঁসি দেওয়া = `hang → hanged`, আর ছবি/অন্য কিছু ঝোলানো = `hang → hung`।',
          '**Never Passive (Intransitive Verbs):** `happen, occur, take place, appear, disappear, die, belong, consist` কখনো Passive (`was happened/was died`) হয় না (`The accident happened last night`). তবে `He was killed in an accident` ও `He was born in 1990` সর্বদা Passive।',
          '**Past Question Possession:** `Did + Subject + have` (`Did they have any problem?`) এবং Present Perfect-এ `Have you got a car?`।',
        ],
      },
      { type: 'heading', text: '2. Past Continuous (`While / When / As`)' },
      {
        type: 'bullets',
        items: [
          '**চলমান কাজের মাঝে আরেকটি ঘটনা:** একটি কাজ অতীতে চলছিল (`was/were + V-ing`) এবং হঠাৎ আরেকটি কাজ ঘটল (`V2`) — `When the thief entered, everyone was sleeping` / `He came while I was reading`.',
          '**`Past Indefinite + as + Past Continuous`:** `as` যখন কোনো চলমান কারণের সাথে অতীতের ঘটনা যুক্ত করে — `I soon lost interest in Nadia’s story as she was repeating herself.`',
          '**`While` Rule:** `While` + **Subject ছাড়া** সরাসরি `V-ing` (`While walking in the garden, a snake bit him`) এবং `While` + **Subject থাকলে** `was/were + V-ing` (বা Present প্রাসঙ্গিক হলে `am/is/are + V-ing`)।',
          '**অতীতে সমান্তরাল দুটি চলমান কাজ:** `While I was studying, my brother was watching TV.`',
          '**Passive Past Continuous:** `As he was being taken to the hospital` · `I thought we were being followed` · `A 79-year-old man was slightly injured while driving his car.`',
        ],
      },
      { type: 'heading', text: '3. Past Perfect, Indirect Speech, `Before / After` ও `No sooner`' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Structure / Clue', bold: true },
            { text: 'Formula (গঠন)', bold: true },
            { text: 'Example (উদাহরণ)', bold: true },
          ],
          [
            { text: 'Before সূত্র', bold: true },
            { text: '`Sub + had + V3` + **before** + `Sub + V2`' },
            { text: '`The patient had died before the doctor came.`' },
          ],
          [
            { text: 'After সূত্র', bold: true },
            { text: '`Sub + V2` + **after** + `Sub + had + V3`' },
            { text: '`After Harry had finished his work, he called Jude.`' },
          ],
          [
            { text: 'No sooner ... than', bold: true },
            { text: '`No sooner had + Sub + V3 ... than + Sub + V2`' },
            { text: '`No sooner had we arrived at the station than the train left.`' },
          ],
          [
            { text: 'Hardly / Scarcely', bold: true },
            { text: '`Hardly/Scarcely had + Sub + V3 ... when/before + Sub + V2`' },
            { text: '`Hardly had the train stopped when we got down.`' },
          ],
          [
            { text: 'Indirect Speech (Past Reporting)', bold: true },
            { text: 'Reporting verb `said/told/knew/discovered/asserted` Past হলে `that`-এর ভেতর `had + V3` (পূর্ববর্তী কাজ) অথবা `would + V1` (`the next day/month`) হয়।' },
            { text: '`When I arrived home, I discovered Jane had prepared dinner.` · `They asserted that he had conducted the test the previous day.`' },
          ],
          [
            { text: 'Past Perfect Continuous', bold: true },
            { text: 'অতীতের দুটি ঘটনার আগের কাজটি সময় (`all morning / for / miles`) ধরে চলছিল বোঝালে `had been + V-ing`।' },
            { text: '`Sheela had been riding her bike 12 miles; now she was sore.`' },
          ],
        ],
      },
      {
        type: 'note',
        title: '`As soon as` ও `Until` (Past Reference)',
        text: '• দুটি ঘটনা অতীতে পরপর ঘটলে `As soon as` যুক্ত উভয় অংশই **Past Indefinite (`V2`)** হয় (`As soon as the teacher entered, the students stood up`).\n• `Until my brother went to Sri Lanka last year, he had never been outside Bangladesh.` (পূর্ববর্তী অভিজ্ঞতা না থাকা = `had never been`).',
      },
    ],
  },
  {
    id: 'future-conditionals',
    label: 'Future & Conditionals',
    title: 'Future Tenses, Time Clauses, Conditionals & `In case`',
    subtitle: 'MASTER (pp. 474–476, 511–536)',
    blocks: [
      { type: 'heading', text: '1. Future Time Clauses (ভবিষ্যতের দুটি কাজ)' },
      {
        type: 'bullets',
        items: [
          '**Time/Condition Conjunctions:** `when, while, before, after, as soon as, until, till, unless, if, provided (that), in case` যুক্ত Subordinate Clause-এ **কখনো `will/shall` বসে না** — এখানে **Present Indefinite** (বা `has + V3`) বসে এবং Main Clause-এ **Future (`will/shall + V1`)** বা **Imperative** বসে।',
          '**Example:** `I will call you as soon as I arrive.` · `Wait here until I come back.` · `Take an umbrella before you go out.`',
          '**`Unless` & `Until` Negative Trap:** `unless` (= if not) এবং `until` নিজেই নেতিবাচক অর্থ দেয়; তাই এদের নিজস্ব clause-এ কখনো `not / don’t / doesn’t / didn’t` বসে না (`Unless you work hard, you will fail`).',
          '**`In case` Rule:** Main clause Present/Imperative হলে `in case + Present Indefinite` (`Take an umbrella in case it rains`), কিন্তু Main clause **Past** হলে `in case + Past Indefinite` হয় (`He took an umbrella in case it rained`).',
        ],
      },
      { type: 'heading', text: '2. Future Perfect & Future Continuous' },
      {
        type: 'bullets',
        items: [
          '**Future Perfect Markers:** `by + time` (`by 2030, by tomorrow, by next month`), `by the time + Present Indefinite`, `before + future point` থাকলে Main Clause-এ **Future Perfect (`will/shall have + V3`)** হয় (`By the time the guests arrive, I will have cleaned the room`).',
          '**Duration in Future (`Next month ... for 10 years`):** ভবিষ্যতের কোনো নির্দিষ্ট সময়ে কাজের ব্যাপ্তি পূরণ হবে বোঝালে `will have + V3` বা `will have been + V-ing` হয় (`Next month we will have been married for ten years`).',
          '**Future Continuous:** ভবিষ্যতে কোনো নির্দিষ্ট মুহূর্তে কাজটি চলতে থাকবে বোঝালে `will be + V-ing` হয় (`Professor Zahir cannot attend tonight because he will be teaching a class`).',
        ],
      },
      { type: 'heading', text: '3. Conditional Sentences (শর্তবাচক বাক্য — ৪টি ধাপ)' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Conditional', bold: true },
            { text: 'If-Clause (শর্ত)', bold: true },
            { text: 'Main Clause (ফল)', bold: true },
            { text: 'Example & Inversion', bold: true },
          ],
          [
            { text: 'Zero Conditional', bold: true },
            { text: '`If + Present Indef`' },
            { text: '`Present Indef` (বৈজ্ঞানিক সত্য/অভ্যাস)' },
            { text: '`If water reaches 100°C, it boils.`' },
          ],
          [
            { text: '1st Conditional', bold: true },
            { text: '`If + Present Indef`' },
            { text: '`will / can / may / shall + V1` (বা Imperative)' },
            { text: '`If he comes, I will go.` · Inversion: `Should you have any question, ask me.`' },
          ],
          [
            { text: '2nd Conditional', bold: true },
            { text: '`If + Past Indef (V2 / were)`' },
            { text: '`would / could / might + V1`' },
            { text: '`If I were a bird, I would fly.` · Inversion: `Were I rich, I would help.`' },
          ],
          [
            { text: '3rd Conditional', bold: true },
            { text: '`If + Past Perfect (had + V3)`' },
            { text: '`would / could / might + have + V3`' },
            { text: '`If I had seen him, I would have told him.` · Inversion: `Had I been a king, I would have helped.`' },
          ],
        ],
      },
      {
        type: 'note',
        title: 'Special Traps: `If + Passive` & `Had + Noun`',
        text: '• **Ellipsis in If-clause:** `If detected early, cancer can be cured` (অর্থাৎ `If it is detected early`).\n• **২য় নাকি ৩য় শর্ত?** `Had I the wings of a dove` (= If I had + Noun → ২য় শর্ত → `would fly`), কিন্তু `Had I seen him` (= If I had + V3 → ৩য় শর্ত → `would have told`).',
      },
    ],
  },
  {
    id: 'unreal-past-since',
    label: 'Unreal Past & Since',
    title: 'Unreal Past (`Wish, High time, As if`), Subjunctive & `Since`',
    subtitle: 'MASTER (pp. 477–481, 508) · Eminent (pp. 270–277)',
    blocks: [
      { type: 'heading', text: '1. `Since`-এর Tense Sequence' },
      {
        type: 'table',
        rows: [
          [
            { text: '১ম অংশ (Main Clause)', bold: true },
            { text: 'সংযোজক', bold: true },
            { text: '২য় অংশ (`Since`-Clause)', bold: true },
            { text: 'উদাহরণ', bold: true },
          ],
          [
            { text: 'Present Indefinite / Present Perfect' },
            { text: '`since`' },
            { text: '**Past Indefinite (`V2`)**' },
            { text: '`Many years have passed since I met you.`' },
          ],
          [
            { text: 'Past Indefinite (`V2`)' },
            { text: '`since`' },
            { text: '**Past Perfect (`had + V3`)**' },
            { text: '`It was long since we had met last.`' },
          ],
          [
            { text: 'সময়ব্যাপী (`Since I was ten`)' },
            { text: 'বিন্দু-সময়' },
            { text: 'Main clause = **Present Perfect (`have + V3`)**' },
            { text: '`We have been friends since we were children.`' },
          ],
        ],
      },
      { type: 'heading', text: '2. `As if / As though` (যেন)' },
      {
        type: 'bullets',
        items: [
          '**Present + `as if / as though` + Past Indefinite (`V2` / সর্বদা `were`)**: `He talks as if he knew everything.` · `Rishan walks as if he were lame.` [30th BCS]',
          '**Past + `as if / as though` + Past Perfect (`had + V3`)**: `He spoke as though he had seen a ghost.` · `She described the event as though she had been present there.`',
        ],
      },
      { type: 'heading', text: '3. `I wish / If only / Fancy / Would that / It is high time`' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Expression', bold: true },
            { text: 'Structure (গঠন)', bold: true },
            { text: 'Example & Nuance', bold: true },
          ],
          [
            { text: 'I wish / If only / Fancy' },
            { text: '+ `Sub + V2` (`were` / `could + V1`)' },
            { text: '`I wish I were a king.` · `I wish I could speak English fluently.` (বর্তমান অবাস্তব ইচ্ছা)' },
          ],
          [
            { text: 'I wish (অতীত আফসোস)' },
            { text: '+ `Sub + had + V3` (যদি `earlier / last night / yesterday` থাকে)' },
            { text: '`I wish I had studied harder earlier.`' },
          ],
          [
            { text: 'I wish (বিরক্তি / আশা)' },
            { text: '+ `Sub + would + V1` / `-ing`' },
            { text: '`I am fed up with this rain. I wish it would stop.`' },
          ],
          [
            { text: 'Would that / Oh that' },
            { text: '+ `Sub + could + V1` (বা `were`)' },
            { text: '`Would that I could fly in the sky!` · `Would that she were not married.`' },
          ],
          [
            { text: 'It is time / It is high time' },
            { text: '+ `Sub + V2` **অথবা** সরাসরি `+ to + V1` (Sub ছাড়া)' },
            { text: '`It is high time we changed our bad habits.` · `It is high time to start the work.`' },
          ],
        ],
      },
      { type: 'heading', text: '4. Mandative Subjunctive Verbs & Adjectives Table' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Subjunctive Verb', bold: true },
            { text: 'Subjunctive Verb', bold: true },
            { text: 'Subjunctive Verb', bold: true },
            { text: 'Subjunctive Adjective', bold: true },
          ],
          [
            { text: '`Ask / Demand`' },
            { text: '`Insist / Prefer`' },
            { text: '`Recommend / Suggest`' },
            { text: '`Essential / Important`' },
          ],
          [
            { text: '`Desire / Command`' },
            { text: '`Propose / Order`' },
            { text: '`Request / Require / Urge`' },
            { text: '`Imperative / Mandatory / Vital`' },
          ],
        ],
      },
      {
        type: 'note',
        title: 'Subjunctive Passive & Negative Trap (`that + Sub + V1 / be + V3`)',
        text: '• উপরের যেকোনো Subjunctive Verb বা Adjective এরপর **`that + Subject + Base Verb (V1)`** বসে (৩য় পুরুষ Singular হলেও `-s/-es` বা `is/was` হয় না)।\n• Active: `The board insisted that the CEO submit a revised plan.` · `The doctor advised that he take more rest.`\n• Passive Trap: `The jury insists that the criminal be hung by Saturday.` (`be + V3`, কখনো `is/was hung` নয়!)\n• Negative Subjunctive: `not + V1` (`recommended that he not smoke`).',
      },
    ],
  },
  {
    id: 'causative-perception',
    label: 'Causative & Participles',
    title: 'Causative Verbs (`Have, Get, Make, Let, Help`) & Perception / Participles',
    subtitle: 'MASTER (pp. 482–487, 513, 529–534)',
    blocks: [
      { type: 'heading', text: '1. Causative Verbs Master Table (অন্যকে দিয়ে কাজ করানো)' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Causative Verb', bold: true },
            { text: 'Active (Doer / ব্যক্তি থাকলে)', bold: true },
            { text: 'Passive (Receiver / বস্তু থাকলে)', bold: true },
          ],
          [
            { text: 'Have / Has / Had', bold: true },
            { text: '`have + Person + V1` (বা চলমান বোঝালে `V-ing`)\n`I had him wash the car.`' },
            { text: '`have + Thing + V3`\n`I had my car washed.` · `She had her hair cut.` · `I had the book Xeroxed.`' },
          ],
          [
            { text: 'Get / Gets / Got', bold: true },
            { text: '`get + Person + to + V1`\n`I got him to wash the car.`' },
            { text: '`get + Thing + V3`\n`I got my car repaired.` · `She got her transcripts sent.`' },
          ],
          [
            { text: 'Make / Made', bold: true },
            { text: '`make + Object + V1` (No `to`!)\n`The mariner made the guest listen.`' },
            { text: '**Passive Sentence-এ `to + V1`!**\n`He was made to clean the room.`' },
          ],
          [
            { text: 'Let', bold: true },
            { text: '`let + Object + V1` (No `to`!)\n`Let me go.`' },
            { text: '`let + Object + be + V3`\n`Let the work be done.`' },
          ],
          [
            { text: 'Help', bold: true },
            { text: '`help + Object + V1` **অথবা** `to + V1`\n`She helped me finish / to finish the task.`' },
            { text: '— (Active structure follows `help`)' },
          ],
        ],
      },
      { type: 'heading', text: '2. Perception Verbs & Non-Finite Participle Clauses' },
      {
        type: 'bullets',
        items: [
          '**Verbs of Perception:** `see, hear, watch, notice, observe, feel, smell, listen to` + Object + **`V1` (পূর্ণ কাজ)** অথবা **`V-ing` (চলমান কাজ)** — Active বাক্যে এদের পর কখনো `to + V1` বসে না! যেমন: `I heard the baby cry/crying.` · `He had watched me riding along the ground.`',
          '**Passive Perception:** `He was seen leaving the building` / `was found lying`.',
          '**Always `+ V-ing` Verbs:** `catch, find, imagine, keep, leave, start, prevent` + Object + **`V-ing`** (`She caught him stealing` · `Don’t keep me waiting`).',
          '**Dangling / Participle Opening:**\n• Active কাজ শেষ করে আরেকটি কাজ করলে **`Having + V3`** (`Having locked the door, she went out` · `Having failed thrice, he gave up`).\n• Passive অবস্থা বোঝালে **`Being + V3`** বা **`V3`** (`Being injured, he lay on the ground` · `Born in 1970, he grew up in Dhaka`).\n• দুটি অংশের Subject ভিন্ন হলে **Nominative Absolute** (`It being a very hot day, I remained in my tent` · `The sun having set, we returned` · `Everyone having left, we locked the room`).',
        ],
      },
    ],
  },
  {
    id: 'gerund-infinitive',
    label: 'Gerund vs Infinitive',
    title: 'Gerund, Infinitive, `...to + V-ing` & Special Verbs',
    subtitle: 'MASTER (pp. 488–497) · Eminent & Preceptors’ Digest (p. 337)',
    blocks: [
      { type: 'heading', text: '1. যেসব Verb ও Phrase-এর পর সর্বদা Gerund (`V-ing`) বসে' },
      {
        type: 'bullets',
        items: [
          '**Gerund-taking Verbs:** `admit, avoid, appreciate, consider, delay, deny, detest, dislike, enjoy, escape, excuse, fancy, finish, imagine, keep (on), mind, miss, postpone, practice, put off, quit, recall, resist, risk, stop, suggest, tolerate`. (`Would you mind lending me your pen?` · `Avoid making any commitment`).',
          '**Negative & Passive Gerund:** Negative = `not + V-ing` (`I suggested not going there`); Passive = `being + V3` (`After being repaired, my car looked as good as new` · `The thief escaped being caught`).',
          '**Idioms + `V-ing`:** `feel like` (`I feel like having a cup of tea`), `can’t stand/bear, can’t help, It is no use/good (+ in), It’s a waste of time/money, worth, busy, have difficulty/trouble (in), succeed in, spend/waste + time/money` (`I succeeded in doing the task myself` · `She spends hours surfing`).',
          '**`Preposition` ও `...to + V-ing` Complete List:** Preposition-এর পর verb সর্বদা `V-ing`। বিশেষত **নিচের `to` যুক্ত phrase-গুলোতে `to` হলো Preposition, তাই এরপর `V-ing` বসে**: `with a view to, look forward to, with an eye to, be/get used to, become used to, accustomed to, addicted to, adhere to, adverse to, approve of, confess to, committed to, devoted to, object to, objection to, take to, insist on, think of, count on, get through, prefer ... to ...`। (`Preceptors’ is committed to providing quality materials.` · `After a decade, she got used to the humid climate.` [অভ্যস্ত হয়ে যাওয়া = `get used to`])',
        ],
      },
      { type: 'heading', text: '2. অর্থের পরিবর্তনে Gerund vs Infinitive & Special Verbs' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Verb / Pattern', bold: true },
            { text: 'Gerund (`V-ing`) ব্যবহার', bold: true },
            { text: 'Infinitive (`to + V1`) ব্যবহার', bold: true },
          ],
          [
            { text: 'stop', bold: true },
            { text: 'কোনো কাজ একেবারে বন্ধ করা (`Stop talking`)' },
            { text: 'অন্য কাজ করার জন্য একটু থামা (`He stopped to buy a pen`)' },
          ],
          [
            { text: 'remember / forget / regret', bold: true },
            { text: 'অতীতে করা কাজ বা স্মৃতি (`I’ll never forget seeing Ronaldo score` · `regret having spent`)' },
            { text: 'ভবিষ্যতে করতে হবে এমন দায়িত্ব (`Remember to lock the door`)' },
          ],
          [
            { text: 'need / require / want (বস্তু)', bold: true },
            { text: 'বস্তু Subject হলে Active দেখতে হয়েও Passive অর্থ (`My shirt needs washing`)' },
            { text: 'সমান Passive Infinitive (`needs to be washed` · `does not need to be polished`)' },
          ],
          [
            { text: 'prefer', bold: true },
            { text: '`prefer + V-ing + to + V-ing` (`I prefer writing to reading`)' },
            { text: '`prefer + to V1 + rather than + V1` (`prefer to read rather than write`)' },
          ],
          [
            { text: 'know / learn / teach / show', bold: true },
            { text: '—' },
            { text: '**`how + to + V1`** (`He knows how to swim`, সরাসরি `to swim` নয়)' },
          ],
          [
            { text: 'forbid / advise / want / would like', bold: true },
            { text: '`forbid + from + V-ing` অথবা `advise` (no Obj) + `V-ing`' },
            { text: '`forbid + Obj + to + V1` (`forbade students to copy`, `not` ভুল!); `would like + Obj + to + V1` (`I would like you to tell me`)' },
          ],
          [
            { text: 'cannot help / cannot but', bold: true },
            { text: '`cannot help + V-ing` (`couldn’t help laughing`)' },
            { text: '`cannot but + V1` (`couldn’t but laugh`)' },
          ],
        ],
      },
      {
        type: 'note',
        title: 'Perfect Infinitive (`to have + V3`) & Split Infinitive',
        text: '• `seem, appear, pretend, expect` (নির্ধারিত সময়ের আগেই কাজ শেষ হওয়া বোঝাতে: `The professor expected the student to have completed their research before the seminar`) বা `is said / is thought / is believed`-এর পর পূর্ববর্তী ঘটনা হলে **`to have + V3`** হয় (`He is thought to have been a spy`), আর ভবিষ্যৎ হলে `to + V1` (`The queen is said to visit Australia next year`).\n• Negative Infinitive = **`not to + V1`** (`He asked me not to leave`), কখনো `to not leave` নয়।',
      },
    ],
  },
  {
    id: 'modals-idioms',
    label: 'Modals & Idioms',
    title: 'Modals, Semi-Modals (`Need/Dare`), `Lest`, `Had better`, `Would rather` & `Used to`',
    subtitle: 'MASTER (pp. 498–508, 533–536)',
    blocks: [
      { type: 'heading', text: '1. Modals ও Past Deduction / Regret Forms' },
      {
        type: 'bullets',
        items: [
          '**`can` / `be able to` Overlap Trap:** কখনো একসাথে `can be able to` বসে না! অতীতে কোনো একক বিশেষ প্রচেষ্টায় সফল হওয়া বোঝালে `could`-এর বদলে `was/were able to` ব্যবহৃত হয় (`He was able to escape yesterday`).',
          '**`Must` (দৃঢ় অনুমান / নিশ্চিত সিদ্ধান্ত):**\n• বর্তমানে নিশ্চিত অনুমান = `must + be + noun/adj/V-ing` (`It’s 11 pm; he must be sleeping`).\n• অতীতে নিশ্চিতভাবে ঘটেছে অনুমান = **`must have + V3`** (`The ring is gone; someone else must have bought it`).\n• বিপরীত অর্থ (অবশ্যই নয়) = `can’t be / can’t have + V3`।',
          '**`Should / Ought to / Might / Could + have + V3`:** অতীতে যা করা উচিত ছিল কিন্তু করা হয়নি (`You should have called me`) বা যা ঘটতে পারত কিন্তু ঘটেনি (`We could have been killed`). মনে রাখবেন `ought` এর পর **`to`** আবশ্যক (`ought to respect`), কিন্তু `should`-এর পর `to` বসে না।',
          '**`Lest` (পাছে / ভয়ে):** `lest + Subject + should / might + V1` — `lest` clause-এ কখনো `not / no / never` বসে না (`Walk fast lest you should miss the train`).',
        ],
      },
      { type: 'heading', text: '2. Semi-Modals (`Need` ও `Dare`) vs Main Verb' },
      {
        type: 'bullets',
        items: [
          '**Semi-Modal হিসেবে `need` ও `dare` (শুধু Negative ও Interrogative-এ):** `do/does/did` ছাড়া বসে, ৩য় পুরুষে `-s` নেয় না এবং পরে **`bare infinitive (V1)`** বসে — `Need he go there?` · `You needn’t worry.` · `He dare not do it.` · `How dare you say that?`',
          '**Main Verb হিসেবে `need` ও `dare`:** `do/does/did` বা `-s` নেয় এবং পরে **`to + V1`** বসে — `He doesn’t need to go.` · `She didn’t dare to speak.`',
        ],
      },
      { type: 'heading', text: '3. `Had better`, `Would rather` & `Used to` — ৩টি নিশ্চিত প্রশ্ন-ফাঁদ' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Idiom', bold: true },
            { text: 'Exact Formula', bold: true },
            { text: 'Negative / Two-Subject / Contrast', bold: true },
          ],
          [
            { text: 'had better', bold: true },
            { text: '`Sub + had better + V1` (অর্থ বর্তমান/ভবিষ্যৎ পরামর্শ!)' },
            { text: 'Negative = `had better not + V1` (`I had better not be late`, NOT `had not better` বা `didn’t have better`).' },
          ],
          [
            { text: 'would rather', bold: true },
            { text: '`Sub + would rather + V1 + than + V1`' },
            { text: '• Negative = `would rather not + V1`\n• অতীত অনুতাপ = `would rather have + V3`\n• **২টি ভিন্ন Subject (`Sub1 + would rather + Sub2 + V2`)**: `I would rather you went home today.`' },
          ],
          [
            { text: 'used to vs be used to', bold: true },
            { text: '`Sub + used to + V1` (অতীত অভ্যাস, এখন আর নেই)' },
            { text: '• **`be/get/become used to + Noun / V-ing`** (বর্তমান/অতীত অভ্যস্ততা): `He is used to working hard.` · `Jahanara was used to living in Dhaka.`\n• Negative/Q: `didn’t use to + V1` / `Did you use to...?`' },
          ],
        ],
      },
    ],
  },
  {
    id: 'passive-quasi-butfor',
    label: 'Passive & But for',
    title: 'Passive Contexts, Quasi-Passive, Inversion & `But for`',
    subtitle: 'MASTER (pp. 508–510, 530–536)',
    blocks: [
      { type: 'heading', text: '1. Passive Contexts ও `Be + Going to / Supposed to / About to`' },
      {
        type: 'bullets',
        items: [
          '**অচেতন/কর্ম-Subject = Passive:** Subject নিজে কাজটি করতে না পারলে Active-এর বদলে Passive (`be + V3`) বসবে (`The news is broadcast every evening` · `Many accidents are caused by careless driving` · `Iron was generally used in the Bronze Age`).',
          '**Continuous Passive (`am/is/are/was/were + being + V3`):** কাজটি এখনো চলছে এবং Subject-এর ওপর করা হচ্ছে বোঝালে (`The building is being built` · `Our house is being repaired at the moment`).',
          '**`Found` vs `Founded`:** খুঁজে পাওয়া (`find → found → found`), কিন্তু প্রতিষ্ঠা করা (`found → founded → founded`: `The university was founded in 1921`).',
          '**`The + Adjective` = Plural Subject:** `The rich, the poor, the weak, the virtuous` সর্বদা Plural verb নেয় (`The weak are oppressed by the strong`). কিন্তু `Each and every + Sing N + and + Sing N` সর্বদা **Singular verb** নেয় (`Each and every student and instructor hopes...`).',
          '**Imminent / Scheduled Future:** `is going to + V1` (দৃঢ় লক্ষণ: `The pressure cooker is going to explode`), `be supposed to + V1` (প্রত্যাশিত দায়িত্ব), `was/were to + V1` (নির্ধারিত ছিল)।',
        ],
      },
      { type: 'heading', text: '2. Quasi-Passive, Inversion ও `But for`' },
      {
        type: 'bullets',
        items: [
          '**Quasi-Passive Verb:** যে verb দেখতে Active কিন্তু অর্থ Passive (`taste, smell, feel, look, read, sell, sound`) — যেমন `Honey tastes sweet` (= Honey is sweet when it is tasted), `Iron feels hard`, `The bed feels soft`. তবে `sell/print/read` অর্থে `The house is building` / `The book sells well`.',
          '**Negative / Time Adverbial Inversion:** বাক্যের শুরুতে `Never before, Only then, Only after + time/event, Only once, Only later, Only rarely, Seldom, Hardly, Scarcely, Not only` থাকলে Auxiliary verb Subject-এর আগে বসে (`Never before have so many people been interested...` · `Only after the meeting did the issue become clear`).',
          '**`But for` (= Without / যদি না থাকত):**\n• অতীতের ঘটনা হলে: **`But for + Noun/Pronoun, Sub + would (not) have + V3`** (`But for your help, I would have failed`).\n• বর্তমান অবস্থা বোঝালে: **`But for + Noun/Pronoun, Sub + would + V1`** (`But for water, no life would exist`).',
          '**Tag Question & Obligation Extras:** `Let’s` থাকলে Tag-এ সর্বদা **`shall we?`** (`Let’s dance on the floor, shall we?`); অতীতে বাধ্যবাধকতা = `had to + V1` (`I had to go to the hospital last Saturday`).',
        ],
      },
    ],
  },
  {
    id: 'subject-verb-agreement',
    label: 'Subject-Verb Agreement',
    title: 'Subject-Verb Agreement & Quantitative Concord (Eminent Bank Solution)',
    subtitle: 'Eminent 7 in 1 (pp. 269–284) & Preceptors’ Digest (pp. 336–338)',
    blocks: [
      { type: 'heading', text: '1. Distributive, Compound & Quantitative Concord Table' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Subject Pattern', bold: true },
            { text: 'Verb Form Rule', bold: true },
            { text: 'Bank / BCS Exam Example', bold: true },
          ],
          [
            { text: '`Each / One / Any / Either / Neither + of + Plural N`' },
            { text: '**Singular Verb**' },
            { text: '`One of my friends is coming.` · `Each of the scripts has been scrutinized.`' },
          ],
          [
            { text: '`One of + Plural N + who/that/which`' },
            { text: 'Relative Clause-এ **Plural Verb**, তবে পুরো বাক্যের Main Verb **Singular**!' },
            { text: '`One of the proposals that were submitted last week is still under review.`' },
          ],
          [
            { text: '`Neither...nor / Either...or / Not only...but also / Not...but`' },
            { text: '২য় / নিকটবর্তী (`nor / or / but` পরের) Subject অনুযায়ী Verb' },
            { text: '`Neither the candidates nor the interviewer was prepared.` vs `Neither Rahim nor his friends have been found guilty.`' },
          ],
          [
            { text: '`along with, together with, as well as, with, accompanied by, in addition to`' },
            { text: '**১ম Subject** অনুযায়ী Verb' },
            { text: '`The proposal, along with its attachments, was reviewed.` · `The players, as well as the coach, were required.`' },
          ],
          [
            { text: '`A number of` vs `The number of`' },
            { text: '`A number of + Plural V` · `The number of + Singular V`' },
            { text: '`A number of students were absent, but the number of absentees was small.`' },
          ],
          [
            { text: '`A series of / The list of + Plural N`' },
            { text: '**Singular Verb** (মূল head `series / list`)' },
            { text: '`A series of unexpected events has forced...` · `The list of marks was found.`' },
          ],
        ],
      },
      { type: 'heading', text: '2. Amounts, Diseases, Paired Idioms, `Here/There` & `Few vs Little`' },
      {
        type: 'bullets',
        items: [
          '**Measurement / Time / Weight / Money:** বহুবচন রূপে একক পরিমাণ বোঝালে **Singular Verb** বসে (`Ten thousand dollars is a lot of money`).',
          '**রোগ/বিষয়/সংবাদ (Singular despite `-s`):** `Mumps, measles, news, physics, politics, mathematics, statistics` সর্বদা **Singular Verb** নেয় (`Mumps is a very common disease`, `are` ভুল)।',
          '**একক ধারণাযুক্ত জোড়া Subject:** `Slow and steady wins the race` [36th BCS] · `Bread and butter is my breakfast`.',
          '**`Here / There` Inversion:** `Here / There`-এর পরের মূল Noun Singular হলে Singular verb (`There is a high school`), Plural হলে Plural verb (`Here are two high schools`).',
          '**`Few` vs `Little` (Pre-modifier Concord):** Plural countable noun-এর সাথে `fewer / very few` (`We had fewer applicants`), আর uncountable noun (`money, time, water`) হলে `very little` (`For an investor who has very little money`).',
        ],
      },
    ],
  },
  {
    id: 'verb-forms-wordclass',
    label: 'Verb Forms & Word Class',
    title: 'Confusing Irregular Verbs, Verb Formation & Functional Word Class',
    subtitle: 'Eminent 7 in 1 (pp. 275–284) & 45th BCS',
    blocks: [
      { type: 'heading', text: '1. `Lie` vs `Lay` এবং Bank-BCS Irregular Verb Forms' },
      {
        type: 'table',
        rows: [
          [
            { text: 'Base (V1) ও অর্থ', bold: true },
            { text: 'Past (V2)', bold: true },
            { text: 'Past Participle (V3)', bold: true },
            { text: 'Exam Traps & Notes', bold: true },
          ],
          [
            { text: '`lie` (শোয়া / পড়ে থাকা — Intransitive)', bold: true },
            { text: '`lay`' },
            { text: '`lain`' },
            { text: '`The boy lay on the floor yesterday` [45th BCS] · `uprooted trees were lying` [BB AD]' },
          ],
          [
            { text: '`lay` (রাখা / ডিম পাড়া — Transitive)', bold: true },
            { text: '`laid`' },
            { text: '`laid`' },
            { text: '`Lay the book on the table.` (`layed` বলে কোনো শব্দ নেই!)' },
          ],
          [
            { text: '`lie` (মিথ্যা বলা)', bold: true },
            { text: '`lied`' },
            { text: '`lied`' },
            { text: '`He lied about his age.`' },
          ],
          [
            { text: '`dive` (ডুব দেওয়া)', bold: true },
            { text: '`dived / dove`' },
            { text: '**`dived` (only!)**' },
            { text: 'V2-তে `dove` (US) চলে, কিন্তু V3 সর্বদা `dived` (`diven` ভুল!) [BB AD 2021]' },
          ],
          [
            { text: '`beat / begin / draw`', bold: true },
            { text: '`beat / began / drew`' },
            { text: '`beaten / begun / drawn`' },
            { text: '`fly→flew→flown` · `grow→grew→grown` · `forget→forgot→forgotten`' },
          ],
          [
            { text: '`spit / wear / tear`', bold: true },
            { text: '`spat / wore / tore`' },
            { text: '`spat / worn / torn`' },
            { text: 'V3 of `wear` = `worn` [SPCBL/BB AD] · V3 of `spit` = `spat` [IBA 2019]' },
          ],
        ],
      },
      { type: 'heading', text: '2. Noun/Adj থেকে Verb রূপান্তর ও Parts of Speech Identification' },
      {
        type: 'bullets',
        items: [
          '**Noun/Adjective → Verb Derivation (Eminent Bank Special):**\n• `Ability` (N) / `Able` (Adj) → **`Enable`** (V) [8 Banks SO 2025]\n• `Politics` (N) / `Political` (Adj) → **`Politicize`** (V) [BKB OC 2017]\n• `Number` (N) → **`Number`** এবং **`Enumerate`** (V — উভয়ই Verb) [Karmasangsthan Bank 2021]\n• Pure Verb Check: **`Annihilate`** (ধ্বংস করা = Verb; `Publication/Postponement` = Noun, `Childish` = Adj); **`Interest`** (আকৃষ্ট করা = Verb; `Intellect/Intention` = Noun, `Interim` = Adj).',
          '**Functional Shift (বাক্যে অবস্থান দেখে Verb চেনা):**\n• `They while their evening with books and games` → Subject-এর পর সময় কাটানো অর্থে **`while`** এখানে **Verb**।\n• `The dark skies cleared and the sun shone` → **`cleared`** এখানে **Main Verb**।\n• `They will host the annual conference` → `will`-এর পর **`host`** হলো **Verb**।\n• **Preposition/Adv/Adj Trap:** `inside` শব্দটি Noun, Adjective, Adverb ও Preposition হতে পারে, কিন্তু **কখনো Verb হতে পারে না** [PKB 2021]।',
        ],
      },
    ],
  },
];
