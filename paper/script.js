document.addEventListener('DOMContentLoaded', function() {
    const backBtn = document.getElementById('back-btn');
    const chatMessages = document.getElementById('chat-messages');
    const optionsContainer = document.getElementById('options-container');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');

    backBtn.addEventListener('click', function() {
        window.location.href = '../index.html';
    });

    let currentStep = 0;
    let userData = {
        subject: '',
        level: '',
        totalMarks: 0,
        numSections: 0,
        sections: []
    };

    const steps = [
        { message: 'Welcome! Let\'s create a question paper. First, select a subject:', options: ['Science', 'Math', 'Social', 'English'] },
        { message: 'Great! Now, select the exam level:', options: ['Easy', 'Moderate', 'Hard'] },
        { message: 'Enter the total marks for the question paper:', input: true },
        { message: 'Enter the number of sections:', input: true },
        { message: 'For each section, enter the number of questions and marks per question (e.g., "5,2" for 5 questions of 2 marks each):', input: true, repeat: true }
    ];

    function addMessage(text, isBot = true) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isBot ? 'bot-message' : 'user-message'}`;
        messageDiv.textContent = text;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showOptions(options) {
        optionsContainer.innerHTML = '';
        options.forEach(option => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = option;
            btn.addEventListener('click', () => handleOptionClick(option));
            optionsContainer.appendChild(btn);
        });
    }

    function handleOptionClick(option) {
        addMessage(option, false);
        processStep(option);
    }

    function processStep(input) {
        switch (currentStep) {
            case 0:
                userData.subject = input.toLowerCase();
                break;
            case 1:
                userData.level = input.toLowerCase();
                break;
            case 2:
                userData.totalMarks = parseInt(input);
                break;
            case 3:
                userData.numSections = parseInt(input);
                userData.sections = [];
                break;
            case 4:
                const [numQuestions, marksPerQuestion] = input.split(',').map(x => parseInt(x.trim()));
                userData.sections.push({ numQuestions, marksPerQuestion });
                if (userData.sections.length < userData.numSections) {
                    addMessage(`Section ${userData.sections.length + 1}: Enter number of questions and marks per question (e.g., "5,2"):`, true);
                    return;
                }
                generateQuestionPaper();
                return;
        }
        currentStep++;
        nextStep();
    }

    function nextStep() {
        if (currentStep < steps.length) {
            const step = steps[currentStep];
            addMessage(step.message, true);
            if (step.options) {
                showOptions(step.options);
            } else if (step.input) {
                userInput.style.display = 'block';
                sendBtn.style.display = 'block';
                userInput.focus();
            }
        }
    }

    function generateQuestionPaper() {
        addMessage('Generating your question paper...', true);
        const paper = generatePaper(userData);
        displayPaper(paper);
    }

    function generatePaper(data) {
        const questions = getQuestions(data.subject, data.level);
        let paper = {
            subject: data.subject,
            level: data.level,
            totalMarks: data.totalMarks,
            sections: []
        };

        let questionIndex = 0;
        data.sections.forEach((section, index) => {
            const sectionQuestions = [];
            for (let i = 0; i < section.numQuestions && questionIndex < questions.length; i++) {
                sectionQuestions.push({
                    text: questions[questionIndex],
                    marks: section.marksPerQuestion
                });
                questionIndex++;
            }
            paper.sections.push({
                title: `Section ${index + 1}`,
                questions: sectionQuestions
            });
        });

        return paper;
    }

    function getQuestions(subject, level) {
        // Predefined question banks (simplified for demo)
        const questionBanks = {
            science: {
                easy: [
                    'What is the color of the sky?',
                    'How many legs does a spider have?',
                    'What do plants need to grow?',
                    'What is water made of?',
                    'How do bees make honey?'
                ],
                moderate: [
                    'Explain the water cycle.',
                    'What are the three states of matter?',
                    'How does photosynthesis work?',
                    'What is the solar system?',
                    'Why do we have seasons?'
                ],
                hard: [
                    'Describe the process of cellular respiration.',
                    'Explain Newton\'s laws of motion.',
                    'What is the periodic table?',
                    'How does electricity work?',
                    'What is evolution?'
                ]
            },
            math: {
                easy: [
                    'What is 2 + 2?',
                    'How many sides does a triangle have?',
                    'What comes after 9?',
                    'How many minutes in an hour?',
                    'What is half of 10?'
                ],
                moderate: [
                    'Solve: 5 + 3 * 2',
                    'What is the area of a rectangle 4cm x 5cm?',
                    'How many degrees in a right angle?',
                    'What is 25% of 100?',
                    'Solve for x: 2x + 3 = 7'
                ],
                hard: [
                    'Solve: x^2 + 5x + 6 = 0',
                    'What is the Pythagorean theorem?',
                    'Calculate the volume of a sphere with radius 3cm.',
                    'What is the derivative of x^2?',
                    'Solve the system: 2x + y = 5, x - y = 1'
                ]
            },
            social: {
                easy: [
                    'What is the capital of India?',
                    'Who is the Prime Minister?',
                    'What is our national animal?',
                    'How many continents are there?',
                    'What is democracy?'
                ],
                moderate: [
                    'Explain the three branches of government.',
                    'What are the fundamental rights?',
                    'Describe the history of independence.',
                    'What is the constitution?',
                    'How does voting work?'
                ],
                hard: [
                    'Analyze the impact of globalization.',
                    'Discuss economic policies.',
                    'Explain international relations.',
                    'What are human rights?',
                    'Describe the evolution of society.'
                ]
            },
            english: {
                easy: [
                    'What is a noun?',
                    'Write the opposite of big.',
                    'How many vowels are there?',
                    'What is a sentence?',
                    'Name a color.'
                ],
                moderate: [
                    'Write a short paragraph about your school.',
                    'Explain the difference between a and an.',
                    'What is a synonym for happy?',
                    'Correct the grammar: He go to school.',
                    'What is a metaphor?'
                ],
                hard: [
                    'Analyze a poem.',
                    'Write an essay on climate change.',
                    'Explain literary devices.',
                    'Discuss Shakespeare\'s works.',
                    'What is rhetoric?'
                ]
            }
        };

        return questionBanks[subject][level] || [];
    }

    function displayPaper(paper) {
        const paperDiv = document.createElement('div');
        paperDiv.id = 'question-paper';
        paperDiv.innerHTML = `
            <h2>Question Paper</h2>
            <p><strong>Subject:</strong> ${paper.subject.charAt(0).toUpperCase() + paper.subject.slice(1)}</p>
            <p><strong>Level:</strong> ${paper.level.charAt(0).toUpperCase() + paper.level.slice(1)}</p>
            <p><strong>Total Marks:</strong> ${paper.totalMarks}</p>
            ${paper.sections.map(section => `
                <div class="section">
                    <h3>${section.title}</h3>
                    ${section.questions.map((q, i) => `
                        <div class="question">
                            <p>${i + 1}. ${q.text} (${q.marks} marks)</p>
                        </div>
                    `).join('')}
                </div>
            `).join('')}
        `;
        document.querySelector('.container').appendChild(paperDiv);
    }

    sendBtn.addEventListener('click', function() {
        const input = userInput.value.trim();
        if (input) {
            addMessage(input, false);
            processStep(input);
            userInput.value = '';
        }
    });

    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendBtn.click();
        }
    });

    // Start the chat
    nextStep();
});
