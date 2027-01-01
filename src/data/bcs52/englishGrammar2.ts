import type { Bcs52Question } from './types';

type RawQ = [
  number,
  string,
  [string, string, string, string],
  number | null,
  string,
  ('cancelled')?,
];

function mkChapter(
  chapterId: string,
  rows: RawQ[],
  mappedTopic?: Bcs52Question['mappedTopic'],
): Bcs52Question[] {
  return rows.map(([num, question, options, correctIndex, edition, flag]) => ({
    id: `bcs52-${chapterId}-${num}`,
    chapterId,
    subjectId: 'english',
    partId: 'english-grammar',
    number: num,
    question,
    options,
    correctIndex,
    edition,
    ...(flag === 'cancelled' ? { cancelled: true } : {}),
    ...(mappedTopic ? { mappedTopic } : {}),
  }));
}

// 8. Sentence Correction (17 Qs, p. 36–37)
const sentenceCorrection: RawQ[] = [
  [1, 'Which sentence is correct?', ['The picture was hanged on the wall.', 'The picture was hung on the wall.', 'The picture was hunged on the wall.', 'The picture had hanged on the wall.'], 1, '49তম বিসিএস'],
  [2, 'Choose the correct sentence.', ['He resembles like his father.', 'He resembles with his father.', 'He resembles his father.', 'He resembles similar to his father.'], 2, '48তম বিসিএস'],
  [3, 'Choose the correct sentence.', ['Where have you born?', 'Where are you born?', 'Where were you born?', 'Where did you born?'], 2, '48তম বিসিএস'],
  [4, 'Which sentence is correct?', ['One of my sisters are a nurse.', 'One of my sister is a nurse.', 'One of my sisters is a nurse.', "One of my sister's are a nurse."], 2, '47তম বিসিএস'],
  [5, 'Identify the correct sentences:', ['There are trees on the both sides of the road.', 'There are trees on both the sides of the road.', 'There are trees, on both side of the road.', 'There are trees on either sides of the road.'], 1, '46তম বিসিএস'],
  [6, 'Identify the correct sentences:', ['Had you been there on time, you could have had the information.', 'If you had been there on time, you could have the information.', 'If you had been there on time, you might get the information.', 'Had been you there, you could have got the information.'], 0, '46তম বিসিএস'],
  [7, 'Identify the correct sentences:', ['The room was darkened by switching off all the lights.', 'The room was darkened switching off all the lights.', 'The room was darkened to switch off all the lights.', 'Switching off all the lights the room was darkened.'], 0, '46তম বিসিএস'],
  [8, 'Identify the correct sentences:', ['He has said to me that I will go but you will stay there in Dhaka.', 'He has told me that he will go but I will stay here in Dhaka.', 'He has told me that I would go but you would stay there in Dhaka.', 'He has told me that he would go but I would stay here in Dhaka.'], 1, '46তম বিসিএস'],
  [9, 'Choose the correct sentence:', ['He discussed the matter.', 'He discussed about the mater.', 'He discussed on the matter.', 'None of the above'], 0, '45তম বিসিএস'],
  [10, 'Identify the correct sentence:', ['She speaks English like English', 'She speaks the English like English', 'She speaks the English like the English', 'She speaks English like the English'], 3, '45তম বিসিএস'],
  [11, 'Identify the correct sentence:', ['The girl burst out tears.', 'The girl burst into tears.', 'The girl burst with tears.', 'The girl bursted out tears.'], 1, '43তম বিসিএস'],
  [12, 'Which one is the correct sentence?', ['The doctor found my pulse.', 'The doctor took my pulse.', 'The doctor examined my pulse.', 'The doctor saw my pulse.'], 1, '41তম বিসিএস'],
  [13, 'Choose the correct sentence?', ['He refrained to take any drastic action', 'He refrained to taking any drastic action', 'He refrained i taking any drastic actions', 'He refrained from taking any drastic action'], 3, '38তম বিসিএস'],
  [14, 'Choose the correct sentence:', ['All of it depend on you', 'All of it are depending on you', 'All of it depends on you', 'All of it are depended on you'], 2, '37তম বিসিএস'],
  [15, 'Which one is a correct sentence?', ['Paper is made of wood', 'Paper is made from wood', 'Paper is made by wood', 'Paper is made on wood'], 1, '36তম বিসিএস'],
  [16, 'Identify the correct sentence?', ['Yesterday, he has gone home', 'Yesterday, he did gone home', 'Yesterday, he had gone home', 'Yesterday, he went home'], 3, '36তম বিসিএস'],
  [17, 'Which is the correct sentence?', ['He insisted on seeing her', 'He insisted for seeing her', 'He insisted in seeing her', 'He insisted to seeing her'], 0, '35তম বিসিএস'],
];

// 9. Spelling (16 Qs, p. 37)
const spelling: RawQ[] = [
  [1, 'Identify the incorrect spelling:', ['diletante', 'homonym', 'cromulent', 'accubation'], 0, '50তম বিসিএস'],
  [2, 'Pick the correctly spelt word:', ['Conscintious', 'Consientious', 'Concientious', 'Conscientious'], 3, '49তম বিসিএস'],
  [3, 'কোনটি অশুদ্ধ বানান?', ['Pneumonia', 'Dyspepsia', 'Gastritis', 'Diarrhoea'], 2, '48তম বিসিএস'],
  [4, 'Choose the correct spelling.', ['Repeatition', 'Repeatation', 'Repetition', 'Ripitition'], 2, '48তম বিসিএস'],
  [5, 'Find out the correctly spelt word:', ['reminiscence', 'reminescence', 'remeniscence', 'reminicence'], 0, '47তম বিসিএস'],
  [6, 'Identify the correctly spelt word.', ['Horroscope', 'Pneumonia', 'Occasion', 'Embarass'], 1, '45তম বিসিএস'],
  [7, 'Which of the following words is spelt incorrectly?', ['reminescence', 'glycerin', 'idiosyncrasy', 'lexicography'], 0, '44তম বিসিএস'],
  [8, 'Which of the following words is spelt correctly?', ['authoratative', 'autheritative', 'authoritative', 'authoratitive'], 2, '44তম বিসিএস'],
  [9, 'Identify the word which is spelt incorrectly:', ['fluctuation', 'remission', 'ocassion', 'decision'], 2, '43তম বিসিএস'],
  [10, 'Identify the correctly spelled one.', ['Caesarian', 'Ceasarian', 'Ciserian', 'Scissorian'], 0, '42তম বিসিএস'],
  [11, 'Which word is correct?', ['Furnitures', 'Informations', 'Sceneries', 'Proceeds'], 3, '42তম বিসিএস'],
  [12, 'Identify the correct spelling', ['questionaire', 'questionoir', 'questionnaire', 'questionair'], 2, '41তম বিসিএস'],
  [13, 'Identify the word which is spelt incorrectly:', ['conscientious', 'perseverance', 'convalescence', 'maintenance'], 2, '40তম বিসিএস'],
  [14, 'লেফটেন্যান্ট জেনারেল শব্দের সঠিক ইংরেজি বানান কোনটি?', ['Lieaftenant', 'Leaftenant', 'Leiftenant', 'Lieutenant'], 3, '39তম বিসিএস'],
  [15, 'Select the word with right spelling-', ['Schizophrenia', 'Seizophrania', 'Scizofrenia', 'Schizophrania'], 0, '39তম বিসিএস'],
  [16, 'Select the correctly spelt word :', ['heterogeneous', 'hetarogeneous', 'hetrogeneous', 'hetroganeous'], 0, '38তম বিসিএস'],
];

// 10. Voice (15 Qs, p. 38–39)
const voice: RawQ[] = [
  [1, "'The villagers believed that he was an honest leader.' Passive form of this sentence is:", ['He was believed to be an honest leader', 'He was believed to have been an honest leader', 'He has been believed to be an honest leader', 'He was believed he was an honest leader'], 0, '50তম বিসিএস'],
  [2, 'Identify the correct passive form, "People thought that the despot was corrupt"', ['The despot had been thought to be corrupt.', 'It was thought that the despot was corrupt.', 'The despot was thought to be corrupt.', 'The despot is thought to be corrupt.'], 2, '49তম বিসিএস'],
  [3, 'The passive form of the sentence, "Who did the work?" is -', ['By whom the work was done?', 'Whom had the work done by?', 'By whom was the work done?', 'Who was the work done?'], 2, '48তম বিসিএস'],
  [4, "Identify the correct passive form: 'I heard her sing.'", ['She was heard sing by me.', 'She was heard to be sung by me.', 'She was heard sung by me.', 'She was heard to sing by me.'], 3, '47তম বিসিএস'],
  [5, 'She played on the flute. Passive form is—', ['The flute was played by her.', 'The flute was played on by her.', 'The flute was played to her.', 'The flute was being played by her.'], 1, '45তম বিসিএস'],
  [6, 'Identify the passive form of the following sentence: "Who has broken this Jug?"', ['By whom has this Jug been broken?', 'By whom has this Jug broken?', 'By whom this Jug has been broken?', 'Whom has this Jug been broken?'], 0, '45তম বিসিএস'],
  [7, "Identify the correct passive form: 'Do not close the door.'", ['Let not the door close.', 'Let not the door be closed.', 'Let not the door closed.', 'Let not door closed.'], 1, '44তম বিসিএস'],
  [8, 'Find out the active form of the sentence: "By whom can our country be saved?"', ['Who can save our country?', 'Our country has been saved by who?', 'Who save our country?', 'Who will save our country?'], 0, '44তম বিসিএস'],
  [9, "Change the voice: 'Nobody trusts a traitor.'", ['A traitor is trusted..', 'A traitor should not be trusted.', 'Everybody hates a traitor.', 'A traitor is not trusted by anybody.'], 3, '43তম বিসিএস'],
  [10, "Find out the correct passive form of the sentence 'Who taught you French?'", ['By whom you were taught French?', 'By whom French was taught you?', 'French was taught you by whom?', 'By whom were you taught French?'], 3, '41তম বিসিএস'],
  [11, "Change the voice: 'Who is calling me?'", ['By whom am I called?', 'By whom I am called?', 'By whom am I being called?', 'Whom am I called by?'], 2, '40তম বিসিএস'],
  [12, "Identify the correct passive form of the sentence below: 'Do you know them?'", ['Are they known by you?', 'Would they be known by you?', 'Are they known with you?', 'Are they known to you?'], 3, '39তম বিসিএস'],
  [13, 'Identify the right passive voice of "It is impossible to do this".', ['Doing this is impossible', 'This is impossible to be done', 'This is must be done', "This can't be done"], 1, '38তম বিসিএস'],
  [14, '"Who planted this tree here?" The correct passive voice of this sentence is-', ['By whom was the tree planted here?', 'Who the tree had been planted hereby?', 'The tree was planted here by whom?', 'By whom had the tree been planted here?'], 0, '37তম বিসিএস'],
  [15, 'The correct passive form of "You must shut these doors" is------', ['These must be shut doors', 'Shut the doors you must', 'Shut must be the doors', 'These doors must be shut'], 3, '35তম বিসিএস'],
];

// 11. Gerund, Participle, Infinitive (15 Qs, p. 39) -> gerund-participle
const gerundParticiple: RawQ[] = [
  [1, "'It is no good falling in love at first sight'. Here the word 'falling' is a/an -", ['participle', 'infinitive', 'gerund', 'verbal noun'], 2, '50তম বিসিএস'],
  [2, "'They talked about going on a vacation'. Here 'going' is a/an-", ['participle', 'infinitive', 'verbal noun', 'gerund'], 3, '49তম বিসিএস'],
  [3, '______ others is a great deed.', ['To help', 'Help', 'To helping', 'To have helped'], 0, '48তম বিসিএস'],
  [4, "'We met Medha carrying a bouquet of red roses.' Here 'carrying' is a/an ______.", ['gerund', 'infinitive', 'verbal noun', 'participle'], 3, '47তম বিসিএস'],
  [5, "'He started teaching Hamlet.' Here 'teaching' is a/an-", ['participle', 'infinitive', 'verbal noun', 'gerund'], 3, '47তম বিসিএস'],
  [6, 'Fill in the blank with the correct word. ______ he lay on the ground groaning.', ['Injured', 'Injuring', 'Having injured', 'Be injured'], 0, '46তম বিসিএস'],
  [7, 'She insisted on _ leaving the house.', ['he', 'him', 'himself', 'his'], 3, '45তম বিসিএস'],
  [8, "'He contemplated marrying his cousin.' Here 'marrying' is a/an-", ['present participle', 'gerund', 'verb', 'infinitive'], 1, '43তম বিসিএস'],
  [9, 'The word "flying" in the sentence "Look at the flying bird" is-', ['gerund', 'participle', 'verbal noun', 'gerundial infinitive'], 1, '42তম বিসিএস'],
  [10, "'I will not let you go'. In this sentence 'go' is a/an-", ['infinitive', 'gerund', 'participle', 'verbal noun'], 0, '41তম বিসিএস'],
  [11, '"The old man was tired of walking". Here \'walking\' is a/an-', ['present participle', 'adjective', 'common noun', 'gerund'], 3, '41তম বিসিএস'],
  [12, "A lost opportunity never returns. Here 'lost' is a -", ['gerund', 'verbal noun', 'gerundial infinitive', 'participle'], 3, '40তম বিসিএস'],
  [13, 'Reading is an excellent habit, Here, the "Reading" word is a -----', ['Verbal Noun', 'Praticiple', 'Verb', 'Greund'], 3, '38তম বিসিএস'],
  [14, 'A retired officer lives next door. Here "retired" word is used as a/an :', ['Gerund', 'adverb', 'preposition', 'participle'], 3, '38তম বিসিএস'],
  [15, 'Education is "enlightening". Here \'enlightening\' is ----:', ['A gerund', 'A participle', 'An infinitive', 'A finite verb'], 1, '37তম বিসিএস'],
];

// 12. Transformation, Degree (13 Qs, p. 39–40) -> sentence
const transformationDegree: RawQ[] = [
  [1, 'Identify the compound sentence:', ['Either you do it or you will be fined', 'Unless you do it, you will be fined', 'Do it or I shall fine you', 'You have to do it, otherwise I will fine you'], null, '50তম বিসিএস', 'cancelled'],
  [2, "What type of sentence is 'Do or die'?", ['Complex', 'Simple', 'Compound', 'Exclamatory'], 2, '48তম বিসিএস'],
  [3, "'Five years have passed since his father died'. Identify the correct simple form of the sentence from the following options:", ['His father has died five years ago.', 'His father died five years ago.', 'His father has died for five years.', 'His father died since five years.'], 1, '47তম বিসিএস'],
  [4, "Find out the correct positive form of the sentence : 'Who else is the better player than Zaman in the team'?", ['Is there any other player in this team who is as good as Zaman?', 'Who is the best player than Zaman in this team?', 'Is there any other players in this team who is as good as Zaman?', 'Are there any other player in this team who are as good as Zaman?'], 0, '46তম বিসিএস'],
  [5, "Which is the correct complex form of the sentence? 'A corrupt man cannot win the respect of others.'", ['A man who is corrupt cannot respect others.', 'A man does not respect others who are corrupt.', 'A man who is corrupt cannot win the respect of others.', 'A man who can win the respect of others cannot be corrupt.'], 2, '46তম বিসিএস'],
  [6, 'Which of the following is a correct simple sentence?', ['All that glitters is not gold', "All's well that ends well", 'Do or die', 'I saw an old man walking past me'], 3, '46তম বিসিএস'],
  [7, "'Walk fast lest you should miss the train'. This is a—", ['Simple sentence', 'Compound sentence', 'Complex sentence', 'Interrogative sentence'], 2, '45তম বিসিএস'],
  [8, 'Identify the imperative sentence:', ['Shut up!', 'Shahin is playing football.', 'I shall cook dinner now.', 'What is your name?'], 0, '45তম বিসিএস'],
  [9, "Choose the correct comparative form of the sentence: 'Very few boys are as industrious as Zaman.'", ['Zaman is one of the most industrious boys.', 'Zaman is more industrious than most other boys.', 'Zaman is really industrious like other boys.', 'Zaman is as industrious as other boys.'], 1, '44তম বিসিএস'],
  [10, "Select the correct comparative form of the sentence. 'A string of pearls was not so bright as her teeth.'", ['Her teeth was more brighter than a string of pearls.', 'Her teeth were brighter than a string of pearls.', 'A string of pearls was brighter than her teeth.', 'A string of pearls were very bright than her teeth.'], 1, '41তম বিসিএস'],
  [11, "'We must not be late, else we will miss the train.' This is a -", ['compound sentence', 'complex sentence', 'simple sentence', 'interrogative sentence'], 0, '40তম বিসিএস'],
  [12, 'Select the right compound structure of the sentence : "Though he is poor, he is honest"', ['He is poor and honest', 'As he is poor, he is honest', 'He is poor but honest', 'Since he is poor, he is honest'], 2, '38তম বিসিএস'],
  [13, 'A rolling stone gathers no moss. The complex form of the sentence is ----', ['Since a stone is rolling, it gathers no moss.', 'Though a stone rolls, it gathers no moss.', 'A stone what rolls gathers no moss.', 'A stone that rolls gathers no moss.'], 3, '37তম বিসিএস'],
];

// 13. Phrase and Clause (12 Qs, p. 40–41)
const phraseClause: RawQ[] = [
  [1, 'The book that she recommended turned out to be very helpful. Here the underlined clause is a-', ['relative clause', 'noun clause', 'adverbial clause', 'independent clause'], 0, '50তম বিসিএস'],
  [2, "'We know that the earth is a planet'. The underlined part (that the earth is a planet) is a/an-", ['noun clause', 'adverbial clause', 'adjective clause', 'principal clause'], 0, '49তম বিসিএস'],
  [3, 'Tell me frankly why you did this. the underlined part is a/an-', ['adjective clause', 'noun clause', 'adverbial clause', 'adverbial phrase'], 1, '47তম বিসিএস'],
  [4, 'His dream that he will be a B.C.S cadre finally came true. The underlined part is -', ['a noun clause', 'an adjective clause', 'an independent clause', 'a co-ordinate clause'], 0, '46তম বিসিএস'],
  [5, 'He is a man to depend on. The underlined part is ______.', ['a noun phrase', 'an adjective phrase', 'an adverbial phrase', 'a prepositional phrase'], 1, '46তম বিসিএস'],
  [6, 'Writing a diary is a very good practice to develop the writing skill. The underlined part is a/an-', ['noun phrase', 'verbal phrase', 'adjective phrase', 'adverbial phrase'], 0, '46তম বিসিএস'],
  [7, 'Sitting happily, the chicken laid eggs.', ['noun clause', 'subordinate clause', 'independent clause', 'coordinate clause'], 1, '44তম বিসিএস'],
  [8, '“To win a prize is my ambition”. The underlined part of the sentence is a/an-', ['adjective phrase', 'noun phrase', 'adverb phrase', 'conjunctional phrase'], 1, '41তম বিসিএস'],
  [9, 'He ran with great speed. The underlined part of the sentence is a -', ['noun phrase', 'adverb phrase', 'adjective phrase', 'participle phrase'], 1, '40তম বিসিএস'],
  [10, '"Strike while the iron is hot" is an example of ---', ['Noun clause', 'Adjective clause', 'Adverbial clause', 'Subordinate clause'], 2, '38তম বিসিএস'],
  [11, "This is the book I lost. Here 'I lost' is-", ['A noun clause', 'An adverbial clause', 'An adjective clause', 'None of the three'], 2, '37তম বিসিএস'],
  [12, "He worked with all sincerity. Here the phrase 'with all sincerity' is _.", ['A noun phrase', 'An adjective phrase', 'An infinitive phrase', 'An adverbial phrase'], 3, '37তম বিসিএস'],
];

// 14. Word Formation, Paragraph (10 Qs, p. 41)
const wordFormation: RawQ[] = [
  [1, 'An element required in a paragraph for smooth flow of ideas is called a-', ['transition sentence', 'topic sentence', 'supporting sentence', 'concluding sentence'], 0, '50তম বিসিএস'],
  [2, "The prefix 'non' can be added to ______.", ['office', 'regular', 'partisan', 'obey'], 2, '47তম বিসিএস'],
  [3, 'The controlling sentence of a paragraph is known as—', ['content modulator', 'terminator', 'thesis statement', 'topic sentence'], 3, '44তম বিসিএস'],
  [4, "What is the verb form of the word 'ability'?", ['capable', 'inability', 'enable', 'unable'], 2, '44তম বিসিএস'],
  [5, "What is the noun form of the word 'laugh'?", ['laughing', 'laughable', 'laughter', 'laughingly'], 2, '43তম বিসিএস'],
  [6, "What is the adjective form of the word 'people'?", ['populous', 'popular', 'popularity', 'popularize'], 0, '43তম বিসিএস'],
  [7, 'What is the function of a topic sentence?', ['To introduce the topic', 'To analyse the topic', 'To present the main idea', 'To expand the idea'], 2, '42তম বিসিএস'],
  [8, 'What is the noun form of the word “know”?', ['knowing', 'knowledge', 'knowledgeable', 'Known'], 1, '41তম বিসিএস'],
  [9, 'Which of the following words has been formed with a prefix?', ['amoral', 'authentic', 'amnesia', 'aspersions'], 0, '39তম বিসিএস'],
  [10, 'In English grammar, deals with formation of sentences.', ['Morphology', 'Etymology', 'Syntax', 'Semantics'], 2, '36তম বিসিএস'],
];

// 15. Narration (3 Qs, p. 41–42)
const narration: RawQ[] = [
  [1, "'Helena said I took the laptop home with me.' Its indirect form is-", ['Helena said that she took the laptop home with her', 'Helena said that she had taken the laptop home with her', 'Helena confirmed that she has taken the laptop home with her', 'Helena told that she had the laptop taken home with her'], 1, '50তম বিসিএস'],
  [2, 'What is the correct indirect form of: He said, "You had better see a doctor."', ['He advised him to see a doctor.', 'He advised that he should see a doctor.', 'He suggested that he seen a doctor.', 'He proposed to see a doctor.'], 0, '42তম বিসিএস'],
  [3, 'Which one in the correct indirect narration? "Why have you beaten my dog?" he said to me.', ['He demanded me why had I beaten his dog', 'He asked me why I have had beaten his dog', 'He enquired me why had I had beaten his dog', 'He demanded of me why I had beaten his dog'], 3, '38তম বিসিএস'],
];

export const BCS52_ENGLISH_GRAMMAR_2: Bcs52Question[] = [
  ...mkChapter('en-gr-correction', sentenceCorrection),
  ...mkChapter('en-gr-spelling', spelling),
  ...mkChapter('en-gr-voice', voice),
  ...mkChapter('en-gr-gerund', gerundParticiple, 'gerund-participle'),
  ...mkChapter('en-gr-transformation', transformationDegree, 'sentence'),
  ...mkChapter('en-gr-phrase-clause', phraseClause),
  ...mkChapter('en-gr-word-formation', wordFormation),
  ...mkChapter('en-gr-narration', narration),
];
