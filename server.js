const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const app = express();
const PORT = 3000;

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || 'AIzaSyDQRdTJOAgIsSnEEI9XSdw-7v4fIzAhfiw'); // Replace with your free Google AI API key
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Middleware to parse JSON bodies
app.use(bodyParser.json());
// Serve static files from the current directory
// IMPORTANT: This should generally come AFTER your API routes
// so that API requests don't accidentally get served index.html
app.use(express.static(__dirname)); 


// --- Nodemailer Transporter Configuration ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'kanchiakshitha333@gmail.com', // Your email
    pass: 'uujw wbnk cuxy phpl' // Your App Password
  }
});

// --- Student Mailer Endpoint ---
app.post('/send-custom-mail', (req, res) => {
  const { name, email, subject, message } = req.body;
  
  if (!email || !subject || !message) {
      return res.status(400).json({ message: 'Missing required fields: email, subject, and message.' });
  }

  let subjectLine = `Exam Result for ${subject}`;
  if (message.includes("not passed")) {
      subjectLine = `Important: Exam Result for ${subject}`;
  } else if (message.includes("Excellent work")) {
      subjectLine = `Congratulations on Your Exam Result for ${subject}!`;
  }

  const mailOptions = {
    from: '"University Admin" <kanchiakshitha333@gmail.com>',
    to: email,
    subject: subjectLine,
    text: message
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error(`Failed to send email to ${email}:`, error);
      // Always send JSON response
      return res.status(500).json({ message: 'Mail error', error: error.message });
    }
    console.log(`Email sent to ${email}: ${info.response}`);
    res.status(200).json({ message: 'Mail sent successfully' });
  });
});

// --- Question Paper Generator Data and Endpoint ---

// Simple Question Bank (for demonstration)
const questionBank = {
    Math: {
        '1': {
            easy: [
                "What is 2 + 3?", "Count the number of circles: O O O O", "Write the number after 7.",
                "Draw 5 stars.", "Fill in the blank: 1, 2, __, 4, 5.", "What is 10 - 4?"
            ],
            moderate: [
                "If you have 3 apples and get 4 more, how many do you have?", "Count by 2s up to 10.",
                "Draw a triangle and a square.", "Solve: 5 + 6 = ?", "What is the value of two dimes?",
                "Which number is greater: 12 or 21?"
            ],
            hard: [
                "You have 8 cookies. You eat half of them. How many are left?", "What comes next in the pattern: A, B, A, B, __?",
                "If a pencil costs 5 rupees, how much do 3 pencils cost?", "Write numbers from 15 to 25.",
                "A farmer has 10 chickens. 3 run away. How many are left?", "What is 7 + 8 - 2?"
            ]
        },
        '2': {
            easy: [
                "What is 10 + 5?", "Count by 5s up to 25.", "Write the number between 19 and 21.",
                "Solve: 15 - 7 = ?", "If a basket has 6 red balls and 3 blue balls, how many balls are there?",
                "What is 2 x 4?"
            ],
            moderate: [
                "A book has 20 pages. You read 12 pages. How many pages are left?", "Draw a rectangle and divide it into two equal parts.",
                "What is 3 x 5 + 2?", "Write the number in words: 34.",
                "What is the largest two-digit number?", "If it's 3 o'clock now, what time will it be in 2 hours?"
            ],
            hard: [
                "A baker bakes 2 dozen cookies. How many cookies are there?", "What is 100 - 45?",
                "If a car travels 10 km in an hour, how much will it travel in 3 hours?", "Write the even numbers between 10 and 20.",
                "What is the sum of the smallest two-digit number and the largest single-digit number?", "Solve: (4 + 6) * 2 = ?"
            ]
        },
        '3': { easy: ["30 + 15 = ?", "What is 4 * 7?", "Divide 18 by 3."], moderate: ["If a bus has 25 seats and 18 are taken, how many are empty?", "What is the perimeter of a square with side 5cm?"], hard: ["Solve: (7 * 8) - (4 * 5)", "A shopkeeper sells 35 pens and 20 erasers. How many items did he sell?"]},
        '4': { easy: ["Multiply 12 by 5.", "What is 72 / 9?", "Add 120 and 80."], moderate: ["A factory makes 150 toys per day. How many toys in 5 days?", "What is 3/4 of 100?"], hard: ["Calculate 25% of 200.", "A rectangular garden is 10m long and 8m wide. What is its area?"]},
        '5': { easy: ["What is 0.5 + 0.3?", "Convert 2 meters to centimeters.", "Find the average of 10, 20, 30."], moderate: ["If a train leaves at 8:15 AM and arrives at 10:45 AM, how long was the journey?", "Calculate the volume of a cube with side 4cm."], hard: ["Simplify the fraction 15/25.", "A student scored 75% in an exam of 120 marks. How many marks did they score?"]}
    },
    Science: {
        '1': {
            easy: ["Name a fruit.", "What sound does a cat make?", "Is the sun hot or cold?",
                "Name one animal that flies.", "What do plants need to grow?", "Which animal lays eggs?"],
            moderate: [
                "Name two sources of light.", "What is the color of the sky?", "What do we use our nose for?",
                "Is a tree a living or non-living thing?", "Name a part of your body.", "What helps us see in the dark?"
            ],
            hard: [
                "Why do we wear warm clothes in winter?", "Name two things that float in water.",
                "What is the difference between a bird and a fish?", "How do seeds grow into plants?",
                "What keeps our bones strong?", "Name two healthy foods."
            ]
        },
        '2': {
            easy: ["Name the largest animal on land.", "What part of a plant grows underground?", "Where does honey come from?",
                "What do birds build to lay eggs?", "What is a baby dog called?", "Is water liquid, solid, or gas?"],
            moderate: [
                "Why do we need sunlight?", "Name two animals that live in water.",
                "What is the difference between a wild animal and a pet?", "What are the three states of water?",
                "Name a planet in our solar system.", "What does a bee collect from flowers?"
            ],
            hard: [
                "Explain the water cycle simply.", "What are producers, consumers, and decomposers?",
                "Name two ways to save electricity.", "What is photosynthesis?",
                "Why do some animals hibernate?", "Describe the life cycle of a butterfly."
            ]
        },
        '3': { easy: ["Name the five senses.", "What is the main source of energy for Earth?", "Which gas do plants take in?"], moderate: ["What are omnivores, carnivores, and herbivores?", "Explain gravity in simple terms."], hard: ["Describe the process of evaporation and condensation.", "What is a food chain? Give an example."]},
        '4': { easy: ["Name the layers of the Earth.", "What causes day and night?", "What is an ecosystem?"], moderate: ["Explain the difference between weather and climate.", "Name different types of energy."], hard: ["Describe how a volcano erupts.", "What is pollution and name its types?"]},
        '5': { easy: ["What is the solar system?", "Name the largest planet.", "What is a galaxy?"], moderate: ["Explain the phases of the moon.", "Describe the structure of a plant cell."], hard: ["How does global warming affect the Earth?", "What is the difference between physical and chemical changes?"]}
    },
    Social: {
        '1': { easy: ["Name your country.", "What is your school's name?", "Name a festival."], moderate: ["What is a family?", "Who is your class teacher?"], hard: ["Why do we celebrate national holidays?", "What are good manners?"]},
        '2': { easy: ["Name the capital of your country.", "What is a map?", "What do police do?"], moderate: ["Name different types of houses.", "What is community helper?"], hard: ["Explain why rules are important.", "What are basic needs?"]},
        '3': { easy: ["What is a continent?", "Name two means of transport.", "What are duties of a good citizen?"], moderate: ["Name the cardinal directions.", "What is a democracy?"], hard: ["Describe different types of climate zones.", "Explain the importance of conserving resources."]},
        '4': { easy: ["Name the oceans.", "What is a government?", "What is history?"], moderate: ["Explain the concept of latitude and longitude.", "Name important historical monuments."], hard: ["Discuss the impact of deforestation.", "Explain different forms of governance."]},
        '5': { easy: ["What is a culture?", "Name famous explorers.", "What is a timeline?"], moderate: ["Explain the role of the UN.", "Describe the major types of landforms."], hard: ["Discuss the causes and effects of industrial revolution.", "What are human rights?"]}
    },
    English: {
        '1': { easy: ["Name two fruits starting with 'A'.", "Write your name.", "Identify the vowel in 'cat'."], moderate: ["Write a simple sentence about a dog.", "Spell 3 colors.", "Match big and small letters."], hard: ["Write 3 rhyming words for 'sun'.", "Fill in the blanks with 'a' or 'an': __ apple, __ car."]},
        '2': { easy: ["Name 3 nouns.", "Write a sentence using 'and'.", "What is the opposite of 'hot'?"], moderate: ["Write 5 words that rhyme with 'tree'.", "Identify adjectives in a sentence.", "Correct the sentence: 'i like cats.'"], hard: ["Write a short story about your pet.", "Use 'is' or 'are' correctly: The boys __ playing."]},
        '3': { easy: ["What is a verb?", "Give a plural of 'child'.", "Write a sentence with a question mark."], moderate: ["Identify pronouns in a paragraph.", "Write a descriptive paragraph about your favorite place.", "Change to past tense: 'I run fast.'"], hard: ["Write a letter to a friend about your holiday.", "Explain the difference between 'there', 'their', and 'they're'."]},
        '4': { easy: ["What is an adverb?", "Write a sentence with a comma.", "Give antonyms for 'happy', 'loud', 'fast'."], moderate: ["Identify metaphors in sentences.", "Write a short poem about nature.", "Combine two sentences using a conjunction."], hard: ["Write an essay on 'My Favorite Season'.", "Explain active and passive voice."]},
        '5': { easy: ["What is a conjunction?", "Write 5 complex words.", "Identify prepositions."], moderate: ["Write a paragraph summarizing a short story you read.", "Use idioms in sentences.", "Analyze a character from a book."], hard: ["Write a debate on 'Technology is Good for Education'.", "Explain the use of direct and indirect speech."]}
    }
};

// Helper function to get random questions without repetition
// It now takes a pool and a count, and ensures no more than available questions are returned
function getRandomQuestions(pool, count) {
    let questions = [...pool]; // Create a shallow copy to modify
    let selected = [];
    const actualCount = Math.min(count, questions.length); // Don't try to get more than available

    for (let i = 0; i < actualCount; i++) {
        const randomIndex = Math.floor(Math.random() * questions.length);
        selected.push(questions[randomIndex]);
        questions.splice(randomIndex, 1); // Remove selected question to avoid repetition
    }
    return selected;
}

app.post('/generate-question-paper', async (req, res) => {
    try {
        const { subject, classLevel, difficulty, totalMarks, numSections, marksPerQuestion } = req.body;

        // Input validation
        if (!subject || !classLevel || !difficulty || totalMarks == null || numSections == null || marksPerQuestion == null) {
            return res.status(400).json({ message: 'Missing one or more required configuration parameters.' });
        }
        if (totalMarks <= 0 || numSections <= 0 || marksPerQuestion <= 0) {
            return res.status(400).json({ message: 'Total marks, number of sections, and marks per question must be positive.' });
        }
        if (classLevel < 1 || classLevel > 5) {
            return res.status(400).json({ message: 'Class level must be between 1 and 5.' });
        }

        // Generate dynamic questions using Google Generative AI
        const prompt = `Generate ${numSections * 5} unique questions for ${subject} subject, class ${classLevel}, difficulty level ${difficulty}. Each question should be suitable for 1-5th grade students. Provide questions in a numbered list format.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const generatedText = response.text();

        // Parse the generated questions
        const questions = generatedText.split('\n').filter(line => line.trim() && /^\d+\./.test(line.trim())).map(line => line.replace(/^\d+\.\s*/, '').trim());

        if (questions.length === 0) {
            return res.status(500).json({ message: 'Failed to generate questions. Please try again.' });
        }

        let generatedPaper = {
            subject: subject,
            classLevel: classLevel,
            difficulty: difficulty,
            totalMarks: 0, // Will be calculated
            sections: [],
            time: "2 hours" // Default time
        };

        let currentRemainingMarks = totalMarks;
        let availableQuestions = [...questions]; // Use generated questions

        for (let i = 0; i < numSections; i++) {
            if (currentRemainingMarks <= 0) break; // Stop if marks are already fulfilled

            const section = {
                title: `Section ${String.fromCharCode(65 + i)}`, // e.g., Section A, Section B
                totalSectionMarks: 0, // Will be calculated
                questions: []
            };

            // Distribute marks roughly evenly, ensuring last section gets remainder
            let targetSectionMarks = Math.round(currentRemainingMarks / (numSections - i));
            targetSectionMarks = Math.max(targetSectionMarks, marksPerQuestion); // Ensure at least one question's worth of marks if possible
            targetSectionMarks = Math.min(targetSectionMarks, currentRemainingMarks); // Don't exceed remaining marks

            let sectionQuestionsCount = Math.ceil(targetSectionMarks / marksPerQuestion);
            sectionQuestionsCount = Math.min(sectionQuestionsCount, availableQuestions.length); // Don't ask for more questions than available

            let questionsForSection = getRandomQuestions(availableQuestions, sectionQuestionsCount);

            // Remove selected questions from the general pool to avoid repetition across sections
            questionsForSection.forEach(qText => {
                const index = availableQuestions.indexOf(qText);
                if (index > -1) {
                    availableQuestions.splice(index, 1);
                }
            });

            // Assign marks to questions in this section
            let actualSectionMarks = 0;
            if (questionsForSection.length > 0) {
                // Distribute marks as evenly as possible among questions in this section
                const baseMarksPerQ = Math.floor(targetSectionMarks / questionsForSection.length);
                let remainderMarks = targetSectionMarks % questionsForSection.length;

                questionsForSection.forEach(qText => {
                    let qMarks = baseMarksPerQ;
                    if (remainderMarks > 0) {
                        qMarks++;
                        remainderMarks--;
                    }
                    section.questions.push({ text: qText, marks: qMarks });
                    actualSectionMarks += qMarks;
                });
            } else {
                // If no questions could be generated for this section, ensure it doesn't try to use marks
                actualSectionMarks = 0;
            }

            section.totalSectionMarks = actualSectionMarks;
            generatedPaper.sections.push(section);
            currentRemainingMarks -= actualSectionMarks;
            generatedPaper.totalMarks += actualSectionMarks;
        }

        // After all sections, if there are still remaining marks due to complex rounding or lack of questions,
        // try to add them to existing questions or adjust
        if (currentRemainingMarks > 0 && generatedPaper.sections.length > 0) {
             // Try to add remaining marks to the last questions in the last section
            const lastSection = generatedPaper.sections[generatedPaper.sections.length - 1];
            if (lastSection && lastSection.questions.length > 0) {
                const lastQuestion = lastSection.questions[lastSection.questions.length - 1];
                lastQuestion.marks += currentRemainingMarks;
                lastSection.totalSectionMarks += currentRemainingMarks;
                generatedPaper.totalMarks += currentRemainingMarks;
                currentRemainingMarks = 0; // All marks accounted for
            }
        }

        // Final check: if total generated marks are still less than requested, and we have available questions
        // This scenario is rare if logic is sound, but good for robustness.
        if (generatedPaper.totalMarks < totalMarks) {
            console.warn(`Could not reach requested total marks. Generated: ${generatedPaper.totalMarks}, Requested: ${totalMarks}`);
        }

        res.json({ questionPaper: generatedPaper });

    } catch (error) {
        console.error('Error in /generate-question-paper:', error);
        // Ensure error response is always JSON
        res.status(500).json({ message: 'Internal server error during question paper generation.', error: error.message });
    }
});


// --- Server Listener ---
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});