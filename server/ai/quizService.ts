import { GoogleGenAI } from '@google/genai';
import { db, StoredQuiz, QuizQuestionItem } from '../db/database';

export interface GenerateQuizOptions {
  userId: string;
  subject: string;
  chapter?: string;
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
  questionType?: 'mcq' | 'true_false' | 'short' | 'mixed';
  questionCount?: number;
  language?: 'English' | 'Urdu' | 'Roman Urdu';
  timerEnabled?: boolean;
  durationMinutes?: number;
}

class QuizService {
  private getClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    if (!apiKey || apiKey.includes('MY_GEMINI_API_KEY')) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  public async generateQuiz(options: GenerateQuizOptions): Promise<StoredQuiz> {
    const subject = options.subject || 'General Science';
    const topic = options.topic || options.chapter || `${subject} Core Concepts`;
    const count = Math.min(Math.max(options.questionCount || 5, 3), 20);
    const difficulty = options.difficulty || 'medium';
    const language = options.language || 'English';
    const questionType = options.questionType || 'mcq';
    const timerEnabled = options.timerEnabled ?? true;
    const durationMinutes = options.durationMinutes || (count <= 5 ? 5 : count <= 10 ? 10 : 20);

    let questions: QuizQuestionItem[] = [];

    const client = this.getClient();
    if (client) {
      try {
        questions = await this.generateWithGemini(client, {
          subject,
          chapter: options.chapter,
          topic,
          difficulty,
          questionType,
          count,
          language,
        });
      } catch (err) {
        console.warn('[QuizService] Gemini quiz generation failed or malformed, using fallback generator:', err);
      }
    }

    // Fallback if AI not configured or failed to produce valid questions
    if (!questions || questions.length === 0) {
      questions = this.generateFallbackQuestions(subject, topic, count, difficulty, questionType, language);
    }

    const quiz: StoredQuiz = {
      id: `quiz-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: options.userId,
      title: `${subject}: ${topic} Quiz`,
      subject,
      chapter: options.chapter,
      topic,
      difficulty,
      language,
      questionCount: questions.length,
      questionType,
      timerEnabled,
      durationMinutes,
      createdAt: new Date().toISOString(),
      questions,
    };

    return db.createQuiz(quiz);
  }

  private async generateWithGemini(
    client: GoogleGenAI,
    params: {
      subject: string;
      chapter?: string;
      topic: string;
      difficulty: string;
      questionType: string;
      count: number;
      language: string;
    }
  ): Promise<QuizQuestionItem[]> {
    const model = process.env.AI_MODEL || 'gemini-3.8-flash';

    const prompt = `You are TaleemAI's Expert Educational Assessment Engine.
Generate an authentic, academically rigorous practice quiz for students studying the subject "${params.subject}".
Topic/Chapter: "${params.topic}" (Chapter: "${params.chapter || 'All Chapters'}").
Target Difficulty: ${params.difficulty}.
Target Questions Count: ${params.count}.
Target Question Format: ${params.questionType} (if mcq, provide 4 options; if true_false, provide True and False options).
Language Preference: ${params.language}.

Format requirements:
Output MUST be a valid JSON array containing exactly ${params.count} question objects with this schema:
[
  {
    "question": "Question text...",
    "type": "mcq",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Detailed explanation showing why option A is correct and why other choices are misconceptions.",
    "difficulty": "${params.difficulty === 'mixed' ? 'medium' : params.difficulty}",
    "topic": "${params.topic}",
    "subject": "${params.subject}"
  }
]

For 'correctAnswer', for 'mcq' provide the 0-based integer index of the correct option (0, 1, 2, or 3).
For 'true_false', options must be ["True", "False"], and correctAnswer 0 for True or 1 for False.
Do NOT include markdown formatting outside the JSON array if possible. Return raw JSON.`;

    const response = await client.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    let parsed: any[] = [];

    try {
      parsed = JSON.parse(rawText);
    } catch {
      // Try extracting json array regex
      const match = rawText.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (match) {
        parsed = JSON.parse(match[0]);
      }
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('AI did not return a valid quiz array');
    }

    // Validate and sanitize each question item
    return parsed.map((item, idx) => {
      const qType = item.type === 'true_false' ? 'true_false' : item.type === 'short' ? 'short' : 'mcq';
      let options = item.options;
      if (qType === 'true_false') {
        options = ['True', 'False'];
      } else if (qType === 'mcq') {
        if (!Array.isArray(options) || options.length < 2) {
          options = ['Option A', 'Option B', 'Option C', 'Option D'];
        }
      }

      let correctAns = item.correctAnswer;
      if (typeof correctAns !== 'number' && typeof correctAns !== 'string') {
        correctAns = 0;
      }

      return {
        id: `q-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        question: item.question || `Question ${idx + 1} regarding ${params.topic}`,
        type: qType,
        options,
        correctAnswer: correctAns,
        explanation: item.explanation || 'Review textbook core definitions for this topic.',
        difficulty: (['easy', 'medium', 'hard'].includes(item.difficulty) ? item.difficulty : 'medium') as any,
        topic: item.topic || params.topic,
        subject: item.subject || params.subject,
      };
    });
  }

  private generateFallbackQuestions(
    subject: string,
    topic: string,
    count: number,
    difficulty: string,
    questionType: string,
    language: string
  ): QuizQuestionItem[] {
    const isUrdu = language === 'Urdu';
    const isRoman = language === 'Roman Urdu';

    const subjectBanks: Record<string, Array<{ q: string; opts: string[]; a: number; exp: string; topic: string }>> = {
      Biology: [
        {
          q: isUrdu ? 'پودوں میں خوراک بنانے کا عمل کیا کہلاتا ہے؟' : isRoman ? 'Podon me khorak banane ka amal kya kehlata hai?' : 'Which organelle is considered the powerhouse of eukaryotic cells?',
          opts: ['Chloroplast', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
          a: 1,
          exp: 'Mitochondria produce cellular ATP through oxidative phosphorylation during aerobic cellular respiration.',
          topic: 'Cell Biology',
        },
        {
          q: 'During which phase of meiosis does crossing over take place between homologous chromosomes?',
          opts: ['Prophase I (Pachytene)', 'Metaphase I', 'Anaphase II', 'Telophase I'],
          a: 0,
          exp: 'Crossing over and chiasmata formation occur specifically during the pachytene sub-stage of Prophase I.',
          topic: 'Genetics & Cell Division',
        },
        {
          q: 'What gas is evolved during the photolysis of water in the light reaction of photosynthesis?',
          opts: ['Carbon Dioxide', 'Oxygen (O₂)', 'Nitrogen', 'Methane'],
          a: 1,
          exp: 'Water splitting at Photosystem II produces oxygen gas as an essential byproduct.',
          topic: 'Photosynthesis',
        },
        {
          q: 'Which enzyme is responsible for catalyzing carbon fixation in the Calvin cycle?',
          opts: ['DNA Polymerase', 'RuBisCO', 'Amylase', 'ATP Synthase'],
          a: 1,
          exp: 'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase) fixes atmospheric CO₂ into 3-PGA.',
          topic: 'Bioenergetics',
        },
        {
          q: 'What is the structural unit of nucleic acids (DNA and RNA)?',
          opts: ['Amino Acid', 'Nucleotide', 'Fatty Acid', 'Monosaccharide'],
          a: 1,
          exp: 'A nucleotide comprises a nitrogenous base, a pentose sugar, and a phosphate group.',
          topic: 'Molecular Biology',
        },
      ],
      Physics: [
        {
          q: isUrdu ? 'نیوٹن کا دوسرا قانون حرکت کیا بیان کرتا ہے؟' : isRoman ? 'Newton ka doosra qanoon kya bayan karta hai?' : "Which equation represents Newton's Second Law of Motion?",
          opts: ['F = m × a', 'E = mc²', 'p = m × v', 'W = F × d'],
          a: 0,
          exp: 'Net force equals mass multiplied by acceleration (F = ma) in SI units of Newtons.',
          topic: "Newton's Laws",
        },
        {
          q: 'A ball is thrown horizontally from a cliff. Neglecting air resistance, its horizontal velocity:',
          opts: ['Increases steadily', 'Decreases to zero', 'Remains constant', 'First decreases then increases'],
          a: 2,
          exp: 'Since no horizontal forces act on the projectile, ax = 0 and horizontal velocity vx remains constant.',
          topic: 'Projectile Motion',
        },
        {
          q: 'What is the SI unit of electric potential difference (voltage)?',
          opts: ['Ampere', 'Volt (Joule/Coulomb)', 'Ohm', 'Watt'],
          a: 1,
          exp: 'One volt equals one joule of energy per coulomb of electric charge (1 V = 1 J/C).',
          topic: 'Current Electricity',
        },
        {
          q: 'Two vectors of equal magnitude are perpendicular to each other. Their scalar (dot) product is:',
          opts: ['Zero', 'Unity', 'Equal to square of magnitude', 'Negative'],
          a: 0,
          exp: 'Dot product is A · B = |A||B| cos(90°). Since cos(90°) = 0, the scalar product is zero.',
          topic: 'Vectors & Equilibrium',
        },
        {
          q: 'What phenomenon occurs when light bends as it passes from air into water?',
          opts: ['Refraction', 'Total Internal Reflection', 'Diffraction', 'Polarization'],
          a: 0,
          exp: 'Refraction is the bending of light caused by a change in speed between differing optical media.',
          topic: 'Geometrical Optics',
        },
      ],
      Mathematics: [
        {
          q: 'What is the discriminant of the quadratic equation ax² + bx + c = 0?',
          opts: ['b² - 4ac', 'b² + 4ac', '-b ± √(4ac)', '4ac - b²'],
          a: 0,
          exp: 'The discriminant Δ = b² - 4ac determines the nature of the roots.',
          topic: 'Quadratic Equations',
        },
        {
          q: 'If the roots of a quadratic equation are real and equal, the discriminant must be:',
          opts: ['Greater than 0', 'Less than 0', 'Equal to 0', 'Complex'],
          a: 2,
          exp: 'When b² - 4ac = 0, both roots equal -b / (2a) (single repeated real root).',
          topic: 'Quadratic Equations',
        },
        {
          q: 'What is the derivative of sin(x) with respect to x?',
          opts: ['cos(x)', '-cos(x)', 'tan(x)', 'sec²(x)'],
          a: 0,
          exp: 'd/dx [sin(x)] = cos(x) by standard calculus differentiation rules.',
          topic: 'Calculus & Derivatives',
        },
        {
          q: 'What is the value of i⁴ where i is the imaginary unit √(-1)?',
          opts: ['-1', '1', 'i', '-i'],
          a: 1,
          exp: 'i² = -1, hence i⁴ = (i²)² = (-1)² = 1.',
          topic: 'Complex Numbers',
        },
        {
          q: 'What is the determinant of a 2x2 identity matrix [ [1, 0], [0, 1] ]?',
          opts: ['0', '1', '2', '-1'],
          a: 1,
          exp: 'Determinant = (1)(1) - (0)(0) = 1.',
          topic: 'Matrices & Determinants',
        },
      ],
      Chemistry: [
        {
          q: 'Which type of chemical bond involves the sharing of electron pairs between nonmetal atoms?',
          opts: ['Ionic Bond', 'Covalent Bond', 'Metallic Bond', 'Hydrogen Bond'],
          a: 1,
          exp: 'Covalent bonds form when electronegative atoms share valence electrons to achieve stable octets.',
          topic: 'Chemical Bonding',
        },
        {
          q: 'What is the pH value of a neutral aqueous solution at 25°C?',
          opts: ['0', '7', '14', '1'],
          a: 1,
          exp: 'At 25°C, [H⁺] = [OH⁻] = 10⁻⁷ M, meaning pH = -log(10⁻⁷) = 7.0.',
          topic: 'Acids & Bases',
        },
        {
          q: 'What is the general formula for straight-chain aliphatic alkanes?',
          opts: ['CnH2n', 'CnH2n+2', 'CnH2n-2', 'CnHn'],
          a: 1,
          exp: 'Alkanes are saturated hydrocarbons with single C-C bonds with general formula CnH2n+2.',
          topic: 'Organic Hydrocarbons',
        },
        {
          q: 'Which element has the highest electronegativity on the Pauling scale?',
          opts: ['Oxygen', 'Fluorine', 'Chlorine', 'Nitrogen'],
          a: 1,
          exp: 'Fluorine has a Pauling electronegativity of 3.98, the highest of all chemical elements.',
          topic: 'Periodic Table Trends',
        },
        {
          q: "What is Avogadro's constant, representing particles per mole of substance?",
          opts: ['6.022 × 10²³', '3.00 × 10⁸', '9.81 × 10¹', '1.602 × 10⁻¹⁹'],
          a: 0,
          exp: "Avogadro's number is 6.022 × 10²³ particles/mol.",
          topic: 'Stoichiometry & Mole Concept',
        },
      ],
    };

    const bank = subjectBanks[subject] || subjectBanks['Biology'];
    const results: QuizQuestionItem[] = [];

    for (let i = 0; i < count; i++) {
      const template = bank[i % bank.length];
      results.push({
        id: `q-fb-${Date.now()}-${i}`,
        question: template.q,
        type: 'mcq',
        options: template.opts,
        correctAnswer: template.a,
        explanation: template.exp,
        difficulty: (difficulty === 'mixed' ? (i % 2 === 0 ? 'easy' : 'medium') : difficulty) as any,
        topic: template.topic || topic,
        subject,
      });
    }

    return results;
  }
}

export const quizService = new QuizService();
