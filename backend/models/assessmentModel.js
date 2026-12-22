
const { getDB } = require("../config/db");

function assessmentsCollection() {
  return getDB().collection("assessments");
}

function assessmentResultsCollection() {
  return getDB().collection("assessmentResults");
}

// Each supported skill has exactly five questions:
// 2 beginner, 2 intermediate, and 1 challenging.
const questionBanks = {
  react: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What is React?",
      options: ["A JavaScript library", "A programming language", "A database", "A CSS framework"],
      correctAnswer: 0,
      explanation: "React is a JavaScript library used to build user interfaces."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which hook is used to manage state in a function component?",
      options: ["useEffect", "useState", "useRef", "useContext"],
      correctAnswer: 1,
      explanation: "useState allows function components to store and update state."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "What is the purpose of useEffect?",
      options: ["To style components", "To handle side effects", "To create HTML elements", "To define routes"],
      correctAnswer: 1,
      explanation: "useEffect handles side effects such as fetching data and synchronizing with external systems."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "Which method is commonly used to render a list of items in React?",
      options: ["filter()", "reduce()", "map()", "join()"],
      correctAnswer: 2,
      explanation: "map() creates a new array by transforming each item, commonly into React elements."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "Why should each element in a rendered React list have a unique key?",
      options: [
        "To apply CSS styles",
        "To help React identify which items changed, were added, or removed",
        "To prevent all component re-renders",
        "To make JavaScript execute faster"
      ],
      correctAnswer: 1,
      explanation: "Keys help React efficiently track elements between renders and update the correct items."
    }
  ],

  javascript: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "Which keyword declares a block-scoped variable that can be reassigned?",
      options: ["const", "let", "static", "final"],
      correctAnswer: 1,
      explanation: "let declares a block-scoped variable that can be reassigned."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which method converts a JSON string into a JavaScript object?",
      options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"],
      correctAnswer: 1,
      explanation: "JSON.parse() converts a valid JSON string into a JavaScript value."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "What does the map() method return?",
      options: [
        "The original array only",
        "A new array containing transformed elements",
        "A single number",
        "An object containing array indexes"
      ],
      correctAnswer: 1,
      explanation: "map() returns a new array containing the result of calling a callback on each element."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "What is a Promise used for in JavaScript?",
      options: [
        "Styling web pages",
        "Handling asynchronous operations",
        "Declaring classes",
        "Creating HTML elements"
      ],
      correctAnswer: 1,
      explanation: "A Promise represents the eventual success or failure of an asynchronous operation."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "What will this code output?\n\nconsole.log(typeof null);",
      options: ["null", "undefined", "object", "boolean"],
      correctAnswer: 2,
      explanation: "JavaScript returns 'object' for typeof null. This is a long-standing language behavior."
    }
  ],

  html: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What does HTML stand for?",
      options: [
        "HyperText Markup Language",
        "HighText Machine Language",
        "Hyper Transfer Main Language",
        "Home Tool Markup Language"
      ],
      correctAnswer: 0,
      explanation: "HTML stands for HyperText Markup Language and structures web content."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which HTML element creates a hyperlink?",
      options: ["<link>", "<a>", "<href>", "<url>"],
      correctAnswer: 1,
      explanation: "The <a> element creates hyperlinks using its href attribute."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "What is the purpose of the alt attribute on an image?",
      options: [
        "To change image size",
        "To provide alternative text",
        "To create a hyperlink",
        "To add animation"
      ],
      correctAnswer: 1,
      explanation: "Alternative text describes an image for screen readers and when the image cannot load."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "Which element is most appropriate for the main content of a page?",
      options: ["<section>", "<main>", "<footer>", "<aside>"],
      correctAnswer: 1,
      explanation: "The <main> element identifies the primary content of a document."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "Why is semantic HTML important?",
      options: [
        "It automatically makes websites responsive",
        "It improves meaning, accessibility, and document structure",
        "It replaces JavaScript",
        "It automatically encrypts form data"
      ],
      correctAnswer: 1,
      explanation: "Semantic elements communicate the purpose of content to browsers, assistive technologies, and developers."
    }
  ],

  css: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What does CSS stand for?",
      options: [
        "Computer Style Sheets",
        "Cascading Style Sheets",
        "Creative Styling System",
        "Colorful Style Syntax"
      ],
      correctAnswer: 1,
      explanation: "CSS stands for Cascading Style Sheets and controls the presentation of web pages."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which CSS property changes the text color?",
      options: ["background-color", "font-style", "color", "text-decoration"],
      correctAnswer: 2,
      explanation: "The color property sets the foreground color of text."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "Which CSS layout system is designed for arranging items in rows or columns?",
      options: ["Flexbox", "Float only", "Text alignment", "Position static"],
      correctAnswer: 0,
      explanation: "Flexbox is a one-dimensional layout system for arranging items in rows or columns."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "What is the difference between margin and padding?",
      options: [
        "They are identical",
        "Margin is outside the border; padding is inside it",
        "Padding is outside the border; margin is inside it",
        "Margin controls text size"
      ],
      correctAnswer: 1,
      explanation: "Margin creates space outside an element's border, while padding creates space between the content and border."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "An element has width: 200px and padding: 20px. With the default content-box model, what is its total width, excluding margins and borders?",
      options: ["200px", "220px", "240px", "260px"],
      correctAnswer: 2,
      explanation: "With content-box, total width is 200px + 20px left padding + 20px right padding = 240px."
    }
  ],

  nodejs: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What is Node.js?",
      options: [
        "A JavaScript runtime",
        "A database",
        "A CSS framework",
        "A browser"
      ],
      correctAnswer: 0,
      explanation: "Node.js allows JavaScript to run outside the browser."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which command initializes a Node.js project?",
      options: ["node start", "npm init", "npm build", "node create"],
      correctAnswer: 1,
      explanation: "npm init initializes a Node.js project and creates a package.json file."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "What is the purpose of package.json?",
      options: [
        "To store CSS styles",
        "To describe project metadata, scripts, and dependencies",
        "To store database records",
        "To replace the Node.js runtime"
      ],
      correctAnswer: 1,
      explanation: "package.json stores project information, dependencies, and useful npm scripts."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "What does the require() function commonly do in CommonJS?",
      options: [
        "Deletes a module",
        "Imports a module",
        "Starts a database",
        "Creates an HTML page"
      ],
      correctAnswer: 1,
      explanation: "require() loads modules so their exported functionality can be used."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "Why is Node.js often described as non-blocking?",
      options: [
        "It never waits for any operation",
        "It can handle other work while asynchronous operations are pending",
        "It executes every operation on a separate thread",
        "It does not support file operations"
      ],
      correctAnswer: 1,
      explanation: "Node.js uses asynchronous I/O so the event loop can continue processing other work while I/O operations are pending."
    }
  ],

  express: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What is Express.js?",
      options: [
        "A Node.js web framework",
        "A database",
        "A frontend programming language",
        "A CSS library"
      ],
      correctAnswer: 0,
      explanation: "Express.js is a web framework for building applications and APIs with Node.js."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "Which method defines a GET route in Express?",
      options: ["app.fetch()", "app.get()", "app.request()", "app.load()"],
      correctAnswer: 1,
      explanation: "app.get() registers a route that handles HTTP GET requests."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "What does express.json() middleware do?",
      options: [
        "Connects to MongoDB",
        "Parses incoming JSON request bodies",
        "Creates JSON files",
        "Encrypts passwords"
      ],
      correctAnswer: 1,
      explanation: "express.json() parses JSON request bodies and makes the resulting data available through req.body."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "What is middleware in Express?",
      options: [
        "A function that can access the request, response, and next function",
        "A database collection",
        "A frontend component",
        "A type of HTTP status code"
      ],
      correctAnswer: 0,
      explanation: "Middleware functions can process requests, modify request or response objects, and pass control using next()."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "Why should a 404 handler generally be placed after the application's routes?",
      options: [
        "To make the server start faster",
        "To handle requests that were not matched by earlier routes",
        "To connect the database",
        "To prevent all POST requests"
      ],
      correctAnswer: 1,
      explanation: "Express processes middleware and routes in registration order, so a final 404 handler catches requests not handled earlier."
    }
  ],

  mongodb: [
    {
      id: "q1",
      difficulty: "Beginner",
      question: "What type of database is MongoDB?",
      options: [
        "Relational database",
        "Document-oriented NoSQL database",
        "Graph database only",
        "Spreadsheet database"
      ],
      correctAnswer: 1,
      explanation: "MongoDB is a NoSQL document database that stores records as BSON documents."
    },
    {
      id: "q2",
      difficulty: "Beginner",
      question: "What is a collection in MongoDB?",
      options: [
        "A group of databases",
        "A group of documents",
        "A single field",
        "A JavaScript function"
      ],
      correctAnswer: 1,
      explanation: "A collection is a group of MongoDB documents, similar in concept to a table in relational databases."
    },
    {
      id: "q3",
      difficulty: "Intermediate",
      question: "Which MongoDB method retrieves multiple matching documents?",
      options: ["insertOne()", "updateOne()", "find()", "deleteOne()"],
      correctAnswer: 2,
      explanation: "find() retrieves documents matching the supplied query filter."
    },
    {
      id: "q4",
      difficulty: "Intermediate",
      question: "What is the purpose of the _id field?",
      options: [
        "To store passwords",
        "To uniquely identify a document",
        "To define a collection name",
        "To connect two databases automatically"
      ],
      correctAnswer: 1,
      explanation: "Every MongoDB document has a unique _id field, which acts as its identifier."
    },
    {
      id: "q5",
      difficulty: "Challenging",
      question: "Why might you create an index on a frequently queried field?",
      options: [
        "To reduce the number of documents stored",
        "To improve query performance",
        "To automatically encrypt the field",
        "To remove duplicate documents"
      ],
      correctAnswer: 1,
      explanation: "Indexes help MongoDB locate matching documents more efficiently, although they require additional storage and maintenance."
    }
  ]
};

// Match common variations of supported skill names.
const skillAliases = {
  react: "react",
  "react.js": "react",
  "reactjs": "react",

  javascript: "javascript",
  js: "javascript",

  html: "html",
  html5: "html",

  css: "css",
  css3: "css",

  node: "nodejs",
  "node.js": "nodejs",
  nodejs: "nodejs",

  express: "express",
  "express.js": "express",
  expressjs: "express",

  mongodb: "mongodb",
  mongo: "mongodb"
};

function getSkillBank(skillName) {
  const normalizedName = String(skillName || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  const bankKey = skillAliases[normalizedName];

  return bankKey ? questionBanks[bankKey] : null;
}

async function getOrCreateAssessment(skill) {
  if (!skill || !skill._id || !skill.name) {
    throw new Error("A valid skill is required");
  }

  const questions = getSkillBank(skill.name);

  // Unsupported custom skills should not receive unrelated questions.
  if (!questions) {
    return null;
  }

  const collection = assessmentsCollection();

  // Each user's skill has its own assessment document.
  let assessment = await collection.findOne({
    skillId: skill._id
  });

  if (assessment) {
    return assessment;
  }

  const now = new Date();

  const document = {
    skillId: skill._id,
    skillName: skill.name,
    title: `${skill.name} Assessment`,
    description: `Test your knowledge of ${skill.name} with five questions.`,
    questions,
    createdAt: now,
    updatedAt: now
  };

  const result = await collection.insertOne(document);

  return {
    ...document,
    _id: result.insertedId
  };
}

module.exports = {
  assessmentsCollection,
  assessmentResultsCollection,
  getOrCreateAssessment,
  getSkillBank
};
