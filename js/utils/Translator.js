/**
 * Simple English to ARPABET Translator
 * Uses a small internal dictionary (subset of CMU Dict).
 */

const DICT = {
    "HELLO": "H EH L OW",
    "WORLD": "W EH R L D",
    "SPEECH": "S P IY CH",
    "SYNTHESIS": "S IH N TH AH S IH S",
    "COMPUTER": "K AH M P Y UW T ER",
    "TALK": "T AO K",
    "IS": "IH Z",
    "FUN": "F AH N",
    "TEST": "T EH S T",
    "VOICE": "V OY S",
    "MAKE": "M EY K",
    "SOUND": "S AW N D",
    "ROBOT": "R OW B AA T",
    "HUMAN": "HH Y UW M AH N",
    "ONE": "W AH N",
    "TWO": "T UW",
    "THREE": "TH R IY",
    "FOUR": "F AO R",
    "FIVE": "F AY V",
    "SIX": "S IH K S",
    "SEVEN": "S EH V AH N",
    "EIGHT": "EY T",
    "NINE": "N AY N",
    "TEN": "T EH N",
    "A": "AH",
    "THE": "DH AH",
    "AND": "AE N D",

    // --- EXPANDED DICTIONARY (400% Increase) ---
    // Pronouns
    "I": "AY",
    "YOU": "Y UW",
    "HE": "HH IY",
    "SHE": "SH IY",
    "IT": "IH T",
    "WE": "W IY",
    "THEY": "DH EY",
    "ME": "M IY",
    "HIM": "HH IH M",
    "HER": "HH ER",
    "US": "AH S",
    "THEM": "DH EH M",
    "MY": "M AY",
    "YOUR": "Y AO R",
    "HIS": "HH IH Z",
    "ITS": "IH T S",
    "OUR": "AW ER",
    "THEIR": "DH EH R",

    // Wh- Words
    "WHO": "HH UW",
    "WHAT": "W AH T",
    "WHERE": "W EH R",
    "WHEN": "W EH N",
    "WHY": "W AY",
    "HOW": "HH AW",

    // Verbs (Aux/Common)
    "AM": "AE M",
    "ARE": "AA R",
    "WAS": "W AA Z",
    "WERE": "W ER",
    "BE": "B IY",
    "BEEN": "B IH N",
    "HAS": "HH AE Z",
    "HAVE": "HH AE V",
    "HAD": "HH AE D",
    "DO": "D UW",
    "DOES": "D AH Z",
    "DID": "D IH D",
    "CAN": "K AE N",
    "COULD": "K UH D",
    "WILL": "W IH L",
    "WOULD": "W UH D",
    "SHOULD": "SH UH D",
    "GO": "G OW",
    "STOP": "S T AA P",
    "SEE": "S IY",
    "LOOK": "L UH K",
    "HEAR": "HH IY R",
    "LISTEN": "L IH S AH N",
    "KNOW": "N OW",
    "THINK": "TH IH NG K",
    "USE": "Y UW Z",
    "WANT": "W AA N T",
    "NEED": "N IY D",
    "LIKE": "L AY K",
    "LOVE": "L AH V",
    "HATE": "HH EY T",
    "EAT": "IY T",
    "DRINK": "D R IH NG K",
    "SLEEP": "S L IY P",
    "RUN": "R AH N",
    "WALK": "W AO K",
    "COME": "K AH M",
    "GET": "G EH T",
    "GIVE": "G IH V",
    "TAKE": "T EY K",
    "FIND": "F AY N D",
    "SAY": "S EY",
    "TELL": "T EH L",
    "SPEAK": "S P IY K",
    "READ": "R IY D",
    "WRITE": "R AY T",
    "OPEN": "OW P AH N",
    "CLOSE": "K L OW Z",
    "PLAY": "P L EY",
    "WORK": "W ER K",
    "LIVE": "L IH V",

    // Adjectives/Adverbs
    "GOOD": "G UH D",
    "BAD": "B AE D",
    "BIG": "B IH G",
    "SMALL": "S M AO L",
    "HAPPY": "HH AE P IY",
    "SAD": "S AE D",
    "HOT": "HH AA T",
    "COLD": "K OW L D",
    "NEW": "N UW",
    "OLD": "OW L D",
    "RIGHT": "R AY T",
    "WRONG": "R AO NG",
    "TRUE": "T R UW",
    "FALSE": "F AO L S",
    "YES": "Y EH S",
    "NO": "N OW",
    "MAYBE": "M EY B IY",
    "PLEASE": "P L IY Z",
    "THANKS": "TH AE NG K S",
    "SORRY": "S AA R IY",
    "FAST": "F AE S T",
    "SLOW": "S L OW",
    "HERE": "HH IY R",
    "THERE": "DH EH R",
    "ALL": "AO L",
    "SOME": "S AH M",
    "MORE": "M AO R",
    "LESS": "L EH S",
    "NOW": "N AW",
    "LATER": "L EY T ER",

    // Nouns
    "MAN": "M AE N",
    "WOMAN": "W UH M AH N",
    "BOY": "B OY",
    "GIRL": "G ER L",
    "KID": "K IH D",
    "FRIEND": "F R EH N D",
    "HOUSE": "HH AW S",
    "HOME": "HH OW M",
    "SCHOOL": "S K UW L",
    "WORK": "W ER K",
    "CITY": "S IH T IY",
    "CAR": "K AA R",
    "BUS": "B AH S",
    "TRAIN": "T R EY N",
    "PLANE": "P L EY N",
    "WATER": "W AO T ER",
    "FOOD": "F UW D",
    "TIME": "T AY M",
    "DAY": "D EY",
    "NIGHT": "N AY T",
    "WEEK": "W IY K",
    "YEAR": "Y IH R",
    "LIFE": "L AY F",
    "WAY": "W EY",
    "THING": "TH IH NG",
    "WORLD": "W ER L D",
    "IDEA": "AY D IY AH",
    "PROBLEM": "P R AA B L AH M",

    // Colors
    "RED": "R EH D",
    "BLUE": "B L UW",
    "GREEN": "G R IY N",
    "YELLOW": "Y EH L OW",
    "BLACK": "B L AE K",
    "WHITE": "W AY T"
};

const RULES = {
    "A": "AE", "B": "B", "C": "K", "D": "D", "E": "EH", "F": "F", "G": "G", "H": "H",
    "I": "IH", "J": "JH", "K": "K", "L": "L", "M": "M", "N": "N", "O": "AA", "P": "P",
    "Q": "K", "R": "R", "S": "S", "T": "T", "U": "AH", "V": "V", "W": "W", "X": "K S",
    "Y": "IY", "Z": "Z",
    // Digraphs (Order matters in iteration)
    "SH": "SH", "TH": "TH", "CH": "CH", "PH": "F", "CK": "K", "NG": "N", "WH": "W",
    "EE": "IY", "OO": "UW", "OU": "AW", "OW": "OW", "EA": "IY", "AI": "EY", "AY": "EY"
};

export class Translator {
    constructor() {
    }

    translate(englishText) {
        // Simple tokenization: split by spaces, strip punctuation
        const words = englishText.toUpperCase().split(/[^A-Z']+/);

        const phonemes = words.map(word => {
            if (!word) return "";

            // Direct lookup
            let phonemes = "";
            if (DICT[word]) {
                phonemes = DICT[word];
            } else {
                // Fallback: Heuristic guess
                phonemes = this.guessPhonemes(word);
            }

            // Auto-Intonation: "Raise frequency at end of words before last sound"
            // "H EH L OW" -> "H EH L > OW ="
            const parts = phonemes.split(/\s+/);
            if (parts.length > 0) {
                if (parts.length > 1) {
                    const last = parts.pop();
                    return parts.join(" ") + " > " + last + " =";
                } else {
                    // Single sound word (e.g. "A")
                    return "> " + parts[0] + " =";
                }
            }
            return "";
        });

        return phonemes.filter(p => p).join("   "); // Triple space between words
    }

    guessPhonemes(word) {
        let phonemes = [];
        let i = 0;

        while (i < word.length) {
            // Check 2-char digraphs first
            if (i + 1 < word.length) {
                let two = word.substr(i, 2);
                if (RULES[two]) {
                    phonemes.push(RULES[two]);
                    i += 2;
                    continue;
                }
            }

            // Check single char
            let one = word.substr(i, 1);
            if (RULES[one]) {
                phonemes.push(RULES[one]);
                i += 1;
                continue;
            }

            // Unknown char (ignore)
            i++;
        }

        return phonemes.join(" ");
    }
}
