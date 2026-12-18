export const PATH_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export const LEVEL_LABELS = Object.fromEntries(
  PATH_LEVELS.map((level) => [level.value, level.label]),
)

/**
 * Curated official paths.
 *
 * Every step links to the language or framework's own documentation, guide,
 * or specification. They are read-only templates: joining clones the path
 * into the user's `paths` / `path_steps` rows so progress, commit links, and
 * leaving stay per-user. Custom paths remain fully editable.
 */
const TRACKS = [
  {
    id: 'javascript',
    language: 'JavaScript',
    sourceName: 'MDN Web Docs',
    sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    keywords: ['js', 'ecmascript', 'web', 'browser', 'frontend'],
    levels: {
      beginner: {
        title: 'JavaScript foundations',
        description:
          'Learn the core language — variables, control flow, functions, and arrays — from MDN’s official JavaScript guide.',
        steps: [
          {
            title: 'Grammar, variables, and data types',
            resourceLabel: 'MDN: JavaScript grammar and types',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types',
          },
          {
            title: 'Control flow and error handling',
            resourceLabel: 'MDN: Control flow and error handling',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling',
          },
          {
            title: 'Write and compose functions',
            resourceLabel: 'MDN: Functions guide',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions',
          },
          {
            title: 'Work with arrays and indexed collections',
            resourceLabel: 'MDN: Indexed collections',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections',
          },
          {
            title: 'Practice the first steps of JavaScript',
            resourceLabel: 'MDN: JavaScript first steps',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting',
          },
        ],
      },
      intermediate: {
        title: 'JavaScript in real programs',
        description:
          'Move from syntax to structure: objects, prototypes, classes, modules, asynchronous code, and iterators.',
        steps: [
          {
            title: 'Model data with objects and prototypes',
            resourceLabel: 'MDN: Working with objects',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects',
          },
          {
            title: 'Handle async work with promises',
            resourceLabel: 'MDN: Using promises',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises',
          },
          {
            title: 'Split code into ES modules',
            resourceLabel: 'MDN: JavaScript modules',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
          },
          {
            title: 'Use classes and private fields',
            resourceLabel: 'MDN: Classes reference',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes',
          },
          {
            title: 'Iterate lazily with iterators and generators',
            resourceLabel: 'MDN: Iterators and generators',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators',
          },
        ],
      },
      advanced: {
        title: 'JavaScript under the hood',
        description:
          'Understand closures, the event loop, metaprogramming, memory, and the ECMAScript standard itself.',
        steps: [
          {
            title: 'Reason about closures and lexical scope',
            resourceLabel: 'MDN: Closures',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures',
          },
          {
            title: 'Trace the event loop and task queues',
            resourceLabel: 'MDN: The event loop',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
          },
          {
            title: 'Intercept operations with Proxy and Reflect',
            resourceLabel: 'MDN: Proxy reference',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy',
          },
          {
            title: 'Understand memory management and garbage collection',
            resourceLabel: 'MDN: Memory management',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management',
          },
          {
            title: 'Read the ECMAScript language specification',
            resourceLabel: 'ECMAScript specification (TC39)',
            url: 'https://tc39.es/ecma262/',
          },
        ],
      },
    },
  },
  {
    id: 'typescript',
    language: 'TypeScript',
    sourceName: 'TypeScript Documentation',
    sourceUrl: 'https://www.typescriptlang.org/docs/',
    keywords: ['ts', 'types', 'typing', 'javascript'],
    levels: {
      beginner: {
        title: 'TypeScript essentials',
        description:
          'Add types to JavaScript with the official handbook: everyday types, narrowing, functions, and project setup.',
        steps: [
          {
            title: 'TypeScript for JavaScript programmers',
            resourceLabel: 'TypeScript Handbook: TS in 5 minutes',
            url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html',
          },
          {
            title: 'Annotate everyday types',
            resourceLabel: 'TypeScript Handbook: Everyday types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
          },
          {
            title: 'Narrow union types safely',
            resourceLabel: 'TypeScript Handbook: Narrowing',
            url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
          },
          {
            title: 'Type functions and callbacks',
            resourceLabel: 'TypeScript Handbook: More on functions',
            url: 'https://www.typescriptlang.org/docs/handbook/2/functions.html',
          },
        ],
      },
      intermediate: {
        title: 'TypeScript for applications',
        description:
          'Design reusable types with objects, generics, utility types, type-level transformations, and modules.',
        steps: [
          {
            title: 'Model shapes with object types',
            resourceLabel: 'TypeScript Handbook: Object types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/objects.html',
          },
          {
            title: 'Write reusable generic code',
            resourceLabel: 'TypeScript Handbook: Generics',
            url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html',
          },
          {
            title: 'Transform types with utility types',
            resourceLabel: 'TypeScript Handbook: Utility types',
            url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html',
          },
          {
            title: 'Derive types from other types',
            resourceLabel: 'TypeScript Handbook: Creating types from types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/types-from-types.html',
          },
          {
            title: 'Organize code with modules',
            resourceLabel: 'TypeScript Handbook: Modules',
            url: 'https://www.typescriptlang.org/docs/handbook/2/modules.html',
          },
        ],
      },
      advanced: {
        title: 'Advanced TypeScript type system',
        description:
          'Go deep with conditional, mapped, and template literal types, declaration files, and compiler configuration.',
        steps: [
          {
            title: 'Compose logic in the type system with conditional types',
            resourceLabel: 'TypeScript Handbook: Conditional types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/conditional-types.html',
          },
          {
            title: 'Build types from unions with mapped types',
            resourceLabel: 'TypeScript Handbook: Mapped types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/mapped-types.html',
          },
          {
            title: 'Encode string patterns with template literal types',
            resourceLabel: 'TypeScript Handbook: Template literal types',
            url: 'https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html',
          },
          {
            title: 'Author declaration files for untyped code',
            resourceLabel: 'TypeScript Handbook: Declaration files',
            url: 'https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html',
          },
          {
            title: 'Configure the compiler with the TSConfig reference',
            resourceLabel: 'TypeScript: TSConfig reference',
            url: 'https://www.typescriptlang.org/tsconfig/',
          },
        ],
      },
    },
  },
  {
    id: 'react',
    language: 'React',
    sourceName: 'React Documentation',
    sourceUrl: 'https://react.dev/learn',
    keywords: ['jsx', 'hooks', 'frontend', 'ui', 'components'],
    levels: {
      beginner: {
        title: 'React basics',
        description:
          'Learn components, JSX, props, state, and events directly from the official react.dev tutorial.',
        steps: [
          {
            title: 'Quick start: think in components',
            resourceLabel: 'react.dev: Quick start',
            url: 'https://react.dev/learn',
          },
          {
            title: 'Describe the UI with components and props',
            resourceLabel: 'react.dev: Describing the UI',
            url: 'https://react.dev/learn/describing-the-ui',
          },
          {
            title: 'Add interactivity with state and events',
            resourceLabel: 'react.dev: Adding interactivity',
            url: 'https://react.dev/learn/adding-interactivity',
          },
          {
            title: 'Manage state as the app grows',
            resourceLabel: 'react.dev: Managing state',
            url: 'https://react.dev/learn/managing-state',
          },
          {
            title: 'Build the Tic-Tac-Toe tutorial',
            resourceLabel: 'react.dev: Tic-Tac-Toe tutorial',
            url: 'https://react.dev/learn/tutorial-tic-tac-toe',
          },
        ],
      },
      intermediate: {
        title: 'React patterns and hooks',
        description:
          'Use effects and refs deliberately, share logic with custom hooks, and avoid unnecessary effect chains.',
        steps: [
          {
            title: 'Reach outside React with refs and effects',
            resourceLabel: 'react.dev: Escape hatches',
            url: 'https://react.dev/learn/escape-hatches',
          },
          {
            title: 'Remove unnecessary effects',
            resourceLabel: 'react.dev: You might not need an effect',
            url: 'https://react.dev/learn/you-might-not-need-an-effect',
          },
          {
            title: 'Scale state with reducers and context',
            resourceLabel: 'react.dev: Scaling up with reducer and context',
            url: 'https://react.dev/learn/scaling-up-with-reducer-and-context',
          },
          {
            title: 'Extract reusable custom hooks',
            resourceLabel: 'react.dev: Reusing logic with custom hooks',
            url: 'https://react.dev/learn/reusing-logic-with-custom-hooks',
          },
        ],
      },
      advanced: {
        title: 'Advanced React and architecture',
        description:
          'Study the reference API, server components, the compiler, and the rules that keep apps predictable.',
        steps: [
          {
            title: 'Study the React API reference',
            resourceLabel: 'react.dev: React API reference',
            url: 'https://react.dev/reference/react',
          },
          {
            title: 'Understand React Server Components',
            resourceLabel: 'react.dev: Server Components',
            url: 'https://react.dev/reference/rsc/server-components',
          },
          {
            title: 'Learn how the React Compiler optimizes components',
            resourceLabel: 'react.dev: React Compiler',
            url: 'https://react.dev/learn/react-compiler',
          },
          {
            title: 'Avoid pitfalls with Strict Mode and the Rules of React',
            resourceLabel: 'react.dev: Strict Mode',
            url: 'https://react.dev/reference/react/StrictMode',
          },
        ],
      },
    },
  },
  {
    id: 'html-css',
    language: 'HTML & CSS',
    sourceName: 'MDN Web Docs',
    sourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
    keywords: ['html', 'css', 'web', 'layout', 'accessibility', 'frontend'],
    levels: {
      beginner: {
        title: 'HTML and CSS foundations',
        description:
          'Structure pages with HTML and style them with CSS, using MDN’s core web development curriculum.',
        steps: [
          {
            title: 'Structure content with HTML',
            resourceLabel: 'MDN: Structuring content with HTML',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
          },
          {
            title: 'Style with the CSS basics',
            resourceLabel: 'MDN: CSS styling basics',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics',
          },
          {
            title: 'Style text and fonts',
            resourceLabel: 'MDN: CSS text and font styling',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling',
          },
          {
            title: 'Lay out pages with flexbox and grid',
            resourceLabel: 'MDN: CSS layout',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout',
          },
        ],
      },
      intermediate: {
        title: 'Responsive and accessible interfaces',
        description:
          'Build interfaces that adapt to screens and work for everyone with responsive design, forms, and a11y.',
        steps: [
          {
            title: 'Design responsive layouts',
            resourceLabel: 'MDN: Responsive design',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design',
          },
          {
            title: 'Build accessible forms',
            resourceLabel: 'MDN: Web forms',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms',
          },
          {
            title: 'Make pages accessible',
            resourceLabel: 'MDN: Accessibility',
            url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility',
          },
          {
            title: 'Theme with CSS custom properties',
            resourceLabel: 'MDN: Using CSS custom properties',
            url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties',
          },
        ],
      },
      advanced: {
        title: 'Advanced CSS and web platform',
        description:
          'Deepen your understanding of the cascade, container queries, scroll-driven animation, and web components.',
        steps: [
          {
            title: 'Master the cascade, specificity, and inheritance',
            resourceLabel: 'MDN: CSS cascade',
            url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade',
          },
          {
            title: 'Build components with container queries',
            resourceLabel: 'MDN: CSS container queries',
            url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries',
          },
          {
            title: 'Animate with scroll-driven animations',
            resourceLabel: 'MDN: Scroll-driven animations',
            url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations',
          },
          {
            title: 'Build reusable elements with Web Components',
            resourceLabel: 'MDN: Web Components',
            url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components',
          },
        ],
      },
    },
  },
  {
    id: 'python',
    language: 'Python',
    sourceName: 'Python Documentation',
    sourceUrl: 'https://docs.python.org/3/tutorial/',
    keywords: ['py', 'scripting', 'data', 'automation'],
    levels: {
      beginner: {
        title: 'Python fundamentals',
        description:
          'Follow the official Python Tutorial from the interpreter through control flow, data structures, and modules.',
        steps: [
          {
            title: 'Use the Python interpreter',
            resourceLabel: 'Python Tutorial: Using the interpreter',
            url: 'https://docs.python.org/3/tutorial/interpreter.html',
          },
          {
            title: 'Learn informal Python basics',
            resourceLabel: 'Python Tutorial: An informal introduction',
            url: 'https://docs.python.org/3/tutorial/introduction.html',
          },
          {
            title: 'Control flow: if, loops, and functions',
            resourceLabel: 'Python Tutorial: More control flow tools',
            url: 'https://docs.python.org/3/tutorial/controlflow.html',
          },
          {
            title: 'Use lists, tuples, sets, and dictionaries',
            resourceLabel: 'Python Tutorial: Data structures',
            url: 'https://docs.python.org/3/tutorial/datastructures.html',
          },
          {
            title: 'Organize code with modules and packages',
            resourceLabel: 'Python Tutorial: Modules',
            url: 'https://docs.python.org/3/tutorial/modules.html',
          },
        ],
      },
      intermediate: {
        title: 'Python for real programs',
        description:
          'Work with files, handle exceptions, design classes, explore the standard library, and isolate environments.',
        steps: [
          {
            title: 'Read and write files',
            resourceLabel: 'Python Tutorial: Input and output',
            url: 'https://docs.python.org/3/tutorial/inputoutput.html',
          },
          {
            title: 'Handle errors and exceptions',
            resourceLabel: 'Python Tutorial: Errors and exceptions',
            url: 'https://docs.python.org/3/tutorial/errors.html',
          },
          {
            title: 'Model problems with classes',
            resourceLabel: 'Python Tutorial: Classes',
            url: 'https://docs.python.org/3/tutorial/classes.html',
          },
          {
            title: 'Tour the standard library',
            resourceLabel: 'Python Tutorial: Brief tour of the standard library',
            url: 'https://docs.python.org/3/tutorial/stdlib.html',
          },
          {
            title: 'Create isolated environments with venv',
            resourceLabel: 'Python Tutorial: Virtual environments and packages',
            url: 'https://docs.python.org/3/tutorial/venv.html',
          },
        ],
      },
      advanced: {
        title: 'Advanced Python and internals',
        description:
          'Explore the standard library, functional tools, concurrency, the data model, and the language reference.',
        steps: [
          {
            title: 'Navigate the Python Standard Library',
            resourceLabel: 'Python Standard Library reference',
            url: 'https://docs.python.org/3/library/index.html',
          },
          {
            title: 'Use functional programming modules',
            resourceLabel: 'Python Library: Functional programming modules',
            url: 'https://docs.python.org/3/library/functional.html',
          },
          {
            title: 'Write concurrent code',
            resourceLabel: 'Python Library: Concurrent execution',
            url: 'https://docs.python.org/3/library/concurrency.html',
          },
          {
            title: 'Master the Python data model',
            resourceLabel: 'Python Reference: Data model',
            url: 'https://docs.python.org/3/reference/datamodel.html',
          },
          {
            title: 'Read the Python language reference',
            resourceLabel: 'Python Language Reference',
            url: 'https://docs.python.org/3/reference/index.html',
          },
        ],
      },
    },
  },
  {
    id: 'go',
    language: 'Go',
    sourceName: 'Go Documentation',
    sourceUrl: 'https://go.dev/doc/',
    keywords: ['golang', 'goroutines', 'backend', 'systems'],
    levels: {
      beginner: {
        title: 'Go fundamentals',
        description:
          'Take the official Tour of Go, learn how to write Go code, and absorb idiomatic Go with Effective Go.',
        steps: [
          {
            title: 'Take A Tour of Go',
            resourceLabel: 'go.dev: A Tour of Go',
            url: 'https://go.dev/tour/welcome/1',
          },
          {
            title: 'Write Go code: packages, modules, and builds',
            resourceLabel: 'go.dev: How to write Go code',
            url: 'https://go.dev/doc/code',
          },
          {
            title: 'Read Effective Go basics',
            resourceLabel: 'go.dev: Effective Go',
            url: 'https://go.dev/doc/effective_go',
          },
          {
            title: 'Write tests with the testing package',
            resourceLabel: 'pkg.go.dev: testing package',
            url: 'https://pkg.go.dev/testing',
          },
        ],
      },
      intermediate: {
        title: 'Go in production',
        description:
          'Use goroutines, channels, generics, modules, and diagnostics to build reliable Go programs.',
        steps: [
          {
            title: 'Use concurrency in the Tour of Go',
            resourceLabel: 'go.dev: Tour — Concurrency',
            url: 'https://go.dev/tour/concurrency/1',
          },
          {
            title: 'Tutorial: generics in Go',
            resourceLabel: 'go.dev: Generics tutorial',
            url: 'https://go.dev/doc/tutorial/generics',
          },
          {
            title: 'Manage dependencies with Go modules',
            resourceLabel: 'go.dev: Go modules reference',
            url: 'https://go.dev/ref/mod',
          },
          {
            title: 'Diagnose programs with Go diagnostics',
            resourceLabel: 'go.dev: Diagnostics',
            url: 'https://go.dev/doc/diagnostics',
          },
        ],
      },
      advanced: {
        title: 'Advanced Go internals',
        description:
          'Study the memory model, the race detector, the Go specification, and production profiling.',
        steps: [
          {
            title: 'Understand the Go memory model',
            resourceLabel: 'go.dev: The Go memory model',
            url: 'https://go.dev/ref/mem',
          },
          {
            title: 'Catch data races with the race detector',
            resourceLabel: 'go.dev: Race detector',
            url: 'https://go.dev/doc/articles/race_detector',
          },
          {
            title: 'Read the Go language specification',
            resourceLabel: 'go.dev: Go language specification',
            url: 'https://go.dev/ref/spec',
          },
          {
            title: 'Explore the Go standard library',
            resourceLabel: 'pkg.go.dev: Standard library',
            url: 'https://pkg.go.dev/std',
          },
        ],
      },
    },
  },
  {
    id: 'rust',
    language: 'Rust',
    sourceName: 'The Rust Programming Language',
    sourceUrl: 'https://doc.rust-lang.org/book/',
    keywords: ['cargo', 'ownership', 'borrow', 'systems'],
    levels: {
      beginner: {
        title: 'Rust fundamentals',
        description:
          'Work through the official Rust Book: setup, the guessing game, common concepts, and ownership.',
        steps: [
          {
            title: 'Getting started with Rust and Cargo',
            resourceLabel: 'Rust Book: Getting started',
            url: 'https://doc.rust-lang.org/book/ch01-00-getting-started.html',
          },
          {
            title: 'Build the guessing game',
            resourceLabel: 'Rust Book: Programming a guessing game',
            url: 'https://doc.rust-lang.org/book/ch02-00-guessing-game-tutorial.html',
          },
          {
            title: 'Common programming concepts',
            resourceLabel: 'Rust Book: Common programming concepts',
            url: 'https://doc.rust-lang.org/book/ch03-00-common-programming-concepts.html',
          },
          {
            title: 'Understand ownership',
            resourceLabel: 'Rust Book: Understanding ownership',
            url: 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html',
          },
        ],
      },
      intermediate: {
        title: 'Structuring Rust programs',
        description:
          'Use structs, enums, modules, collections, error handling, generics, traits, and lifetimes.',
        steps: [
          {
            title: 'Model data with structs',
            resourceLabel: 'Rust Book: Using structs',
            url: 'https://doc.rust-lang.org/book/ch05-00-structs.html',
          },
          {
            title: 'Grow projects with packages, crates, and modules',
            resourceLabel: 'Rust Book: Packages, crates, and modules',
            url: 'https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html',
          },
          {
            title: 'Use vectors, strings, and hash maps',
            resourceLabel: 'Rust Book: Common collections',
            url: 'https://doc.rust-lang.org/book/ch08-00-common-collections.html',
          },
          {
            title: 'Handle errors without exceptions',
            resourceLabel: 'Rust Book: Error handling',
            url: 'https://doc.rust-lang.org/book/ch09-00-error-handling.html',
          },
          {
            title: 'Write generic types, traits, and lifetimes',
            resourceLabel: 'Rust Book: Generic types, traits, and lifetimes',
            url: 'https://doc.rust-lang.org/book/ch10-00-generics.html',
          },
        ],
      },
      advanced: {
        title: 'Advanced Rust and concurrency',
        description:
          'Go deeper with smart pointers, fearless concurrency, async Rust, unsafe code, and Cargo.',
        steps: [
          {
            title: 'Use smart pointers',
            resourceLabel: 'Rust Book: Smart pointers',
            url: 'https://doc.rust-lang.org/book/ch15-00-smart-pointers.html',
          },
          {
            title: 'Write fearless concurrent code',
            resourceLabel: 'Rust Book: Fearless concurrency',
            url: 'https://doc.rust-lang.org/book/ch16-00-concurrency.html',
          },
          {
            title: 'Understand async and await',
            resourceLabel: 'Rust Book: Fundamentals of async and await',
            url: 'https://doc.rust-lang.org/book/ch17-00-async-await.html',
          },
          {
            title: 'Study unsafe Rust',
            resourceLabel: 'Rust Book: Unsafe Rust',
            url: 'https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html',
          },
          {
            title: 'Read The Cargo Book',
            resourceLabel: 'The Cargo Book',
            url: 'https://doc.rust-lang.org/cargo/',
          },
        ],
      },
    },
  },
  {
    id: 'java',
    language: 'Java',
    sourceName: 'dev.java',
    sourceUrl: 'https://dev.java/learn/',
    keywords: ['jvm', 'oracle', 'oop', 'spring'],
    levels: {
      beginner: {
        title: 'Java fundamentals',
        description:
          'Learn Java from the official dev.java site: first steps, language basics, object-oriented programming, and collections.',
        steps: [
          {
            title: 'Your first steps in Java',
            resourceLabel: 'dev.java: Your first steps in Java',
            url: 'https://dev.java/learn/first-steps/',
          },
          {
            title: 'Learn Java language basics',
            resourceLabel: 'dev.java: Language basics',
            url: 'https://dev.java/learn/language/constructs/',
          },
          {
            title: 'Object-oriented programming in Java',
            resourceLabel: 'dev.java: Object-oriented programming',
            url: 'https://dev.java/learn/language/oop/',
          },
          {
            title: 'Work with collections and streams',
            resourceLabel: 'dev.java: Collections and streams',
            url: 'https://dev.java/learn/api/collections-and-streams/',
          },
        ],
      },
      intermediate: {
        title: 'Java object-oriented and functional',
        description:
          'Use generics, lambdas, pattern matching, annotations, exceptions, date-time APIs, and the JDK documentation.',
        steps: [
          {
            title: 'Generics, lambdas, and pattern matching',
            resourceLabel: 'dev.java: Generics, lambda, and pattern matching',
            url: 'https://dev.java/learn/language/fp/',
          },
          {
            title: 'Handle annotations and exceptions',
            resourceLabel: 'dev.java: Annotations and exceptions',
            url: 'https://dev.java/learn/language/annotations-exceptions/',
          },
          {
            title: 'Manage dates and regular expressions',
            resourceLabel: 'dev.java: Managing dates and regular expressions',
            url: 'https://dev.java/learn/api/date-time-regex/',
          },
          {
            title: 'Use the Java SE API documentation',
            resourceLabel: 'Oracle: Java SE API documentation',
            url: 'https://docs.oracle.com/en/java/javase/21/docs/api/',
          },
        ],
      },
      advanced: {
        title: 'Modern Java and concurrency',
        description:
          'Explore virtual threads, core JDK tools, JVM monitoring and troubleshooting, and the Java SE specifications.',
        steps: [
          {
            title: 'Write concurrent programs with virtual threads',
            resourceLabel: 'dev.java: Virtual threads',
            url: 'https://dev.java/learn/api/virtual-threads/',
          },
          {
            title: 'Master the core JDK tools',
            resourceLabel: 'dev.java: The core JDK tools',
            url: 'https://dev.java/learn/jvm/core-tools/',
          },
          {
            title: 'Monitor and troubleshoot the JVM',
            resourceLabel: 'dev.java: JFR, monitoring and troubleshooting',
            url: 'https://dev.java/learn/jvm/monitoring-troubleshooting/',
          },
          {
            title: 'Read the Java SE specifications',
            resourceLabel: 'Oracle: Java SE specifications',
            url: 'https://docs.oracle.com/javase/specs/',
          },
        ],
      },
    },
  },
  {
    id: 'csharp',
    language: 'C#',
    sourceName: 'Microsoft Learn',
    sourceUrl: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    keywords: ['dotnet', 'csharp', '.net', 'unity'],
    levels: {
      beginner: {
        title: 'C# fundamentals',
        description:
          'Start with Microsoft’s official C# tour, tutorials, type system, and object-oriented basics.',
        steps: [
          {
            title: 'Take a tour of C#',
            resourceLabel: 'Microsoft Learn: Tour of C#',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/',
          },
          {
            title: 'Follow the C# tutorials',
            resourceLabel: 'Microsoft Learn: C# tutorials',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tutorials/',
          },
          {
            title: 'Understand types and variables',
            resourceLabel: 'Microsoft Learn: C# types',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/',
          },
          {
            title: 'Classes and objects',
            resourceLabel: 'Microsoft Learn: Classes and objects',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/tutorials/classes',
          },
        ],
      },
      intermediate: {
        title: 'C# for applications',
        description:
          'Apply object-oriented design, query data with LINQ, and write asynchronous code with async/await.',
        steps: [
          {
            title: 'Object-oriented programming in C#',
            resourceLabel: 'Microsoft Learn: Object-oriented C#',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/',
          },
          {
            title: 'Query data with LINQ',
            resourceLabel: 'Microsoft Learn: LINQ',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/linq/',
          },
          {
            title: 'Write asynchronous programs',
            resourceLabel: 'Microsoft Learn: Asynchronous programming',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/',
          },
          {
            title: 'Use generics',
            resourceLabel: 'Microsoft Learn: Generics',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/generics',
          },
        ],
      },
      advanced: {
        title: 'Advanced C# and .NET',
        description:
          'Explore reflection, pattern matching, memory management, high-performance spans, and advanced C# topics.',
        steps: [
          {
            title: 'Use reflection and attributes',
            resourceLabel: 'Microsoft Learn: Reflection and attributes',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/advanced-topics/reflection-and-attributes/',
          },
          {
            title: 'Use pattern matching',
            resourceLabel: 'Microsoft Learn: Pattern matching',
            url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/functional/pattern-matching',
          },
          {
            title: 'Understand garbage collection',
            resourceLabel: 'Microsoft Learn: Garbage collection',
            url: 'https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/',
          },
          {
            title: 'Work with memory and spans',
            resourceLabel: 'Microsoft Learn: Memory and spans',
            url: 'https://learn.microsoft.com/en-us/dotnet/standard/memory-and-spans/',
          },
        ],
      },
    },
  },
  {
    id: 'cpp',
    language: 'C++',
    sourceName: 'cppreference & Standard C++',
    sourceUrl: 'https://en.cppreference.com/w/cpp',
    keywords: ['cplusplus', 'cpp', 'systems', 'stl'],
    levels: {
      beginner: {
        title: 'C++ fundamentals',
        description:
          'Get a C++ program running, then learn the core language from cppreference and Microsoft Learn.',
        steps: [
          {
            title: 'Build a console app with C++',
            resourceLabel: 'Microsoft Learn: C++ console tutorial',
            url: 'https://learn.microsoft.com/en-us/cpp/get-started/tutorial-console-cpp',
          },
          {
            title: 'Learn basic concepts and syntax',
            resourceLabel: 'cppreference: Basic concepts',
            url: 'https://en.cppreference.com/w/cpp/language/basic_concepts.html',
          },
          {
            title: 'Control flow statements',
            resourceLabel: 'cppreference: Statements',
            url: 'https://en.cppreference.com/w/cpp/language/statements.html',
          },
          {
            title: 'Declare and overload functions',
            resourceLabel: 'cppreference: Functions',
            url: 'https://en.cppreference.com/w/cpp/language/functions.html',
          },
        ],
      },
      intermediate: {
        title: 'C++ classes and the STL',
        description:
          'Use classes, RAII and smart pointers, standard containers, and templates effectively.',
        steps: [
          {
            title: 'Define classes and objects',
            resourceLabel: 'cppreference: Classes',
            url: 'https://en.cppreference.com/w/cpp/language/classes.html',
          },
          {
            title: 'Manage resources with RAII and smart pointers',
            resourceLabel: 'cppreference: Dynamic memory management',
            url: 'https://en.cppreference.com/w/cpp/memory',
          },
          {
            title: 'Use standard containers',
            resourceLabel: 'cppreference: Containers library',
            url: 'https://en.cppreference.com/w/cpp/container',
          },
          {
            title: 'Write generic code with templates',
            resourceLabel: 'cppreference: Templates',
            url: 'https://en.cppreference.com/w/cpp/language/templates.html',
          },
        ],
      },
      advanced: {
        title: 'Modern C++ and guidelines',
        description:
          'Master move semantics, value categories, concurrency, and the C++ Core Guidelines.',
        steps: [
          {
            title: 'Understand value categories and move semantics',
            resourceLabel: 'cppreference: Value categories',
            url: 'https://en.cppreference.com/w/cpp/language/value_category.html',
          },
          {
            title: 'Follow the C++ Core Guidelines',
            resourceLabel: 'C++ Core Guidelines (Standard C++)',
            url: 'https://isocpp.github.io/CppCoreGuidelines/',
          },
          {
            title: 'Write concurrent C++',
            resourceLabel: 'cppreference: Concurrency support library',
            url: 'https://en.cppreference.com/w/cpp/thread',
          },
          {
            title: 'Read the C++ language reference',
            resourceLabel: 'cppreference: C++ language',
            url: 'https://en.cppreference.com/w/cpp/language',
          },
        ],
      },
    },
  },
  {
    id: 'sql',
    language: 'SQL & PostgreSQL',
    sourceName: 'PostgreSQL Documentation',
    sourceUrl: 'https://www.postgresql.org/docs/current/',
    keywords: ['postgres', 'postgresql', 'database', 'db', 'queries'],
    levels: {
      beginner: {
        title: 'SQL and PostgreSQL basics',
        description:
          'Learn SQL with the official PostgreSQL tutorial: querying, tables, and modifying data.',
        steps: [
          {
            title: 'Get started with PostgreSQL',
            resourceLabel: 'PostgreSQL Tutorial: Getting started',
            url: 'https://www.postgresql.org/docs/current/tutorial.html',
          },
          {
            title: 'Write SELECT queries',
            resourceLabel: 'PostgreSQL: Queries',
            url: 'https://www.postgresql.org/docs/current/queries.html',
          },
          {
            title: 'Create and populate tables',
            resourceLabel: 'PostgreSQL Tutorial: Creating a table',
            url: 'https://www.postgresql.org/docs/current/tutorial-table.html',
          },
          {
            title: 'Insert, update, and delete rows',
            resourceLabel: 'PostgreSQL: Data manipulation',
            url: 'https://www.postgresql.org/docs/current/dml.html',
          },
        ],
      },
      intermediate: {
        title: 'Relational modeling and queries',
        description:
          'Join tables, aggregate results, enforce constraints, and index the queries you run.',
        steps: [
          {
            title: 'Join tables',
            resourceLabel: 'PostgreSQL Tutorial: Joins between tables',
            url: 'https://www.postgresql.org/docs/current/tutorial-join.html',
          },
          {
            title: 'Aggregate data',
            resourceLabel: 'PostgreSQL Tutorial: Aggregate functions',
            url: 'https://www.postgresql.org/docs/current/tutorial-agg.html',
          },
          {
            title: 'Design tables with constraints',
            resourceLabel: 'PostgreSQL: Constraints',
            url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
          },
          {
            title: 'Create and use indexes',
            resourceLabel: 'PostgreSQL: Indexes',
            url: 'https://www.postgresql.org/docs/current/indexes.html',
          },
        ],
      },
      advanced: {
        title: 'Advanced PostgreSQL',
        description:
          'Handle concurrency, window functions, query planning, and row-level security.',
        steps: [
          {
            title: 'Understand transaction isolation',
            resourceLabel: 'PostgreSQL: Transaction isolation',
            url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
          },
          {
            title: 'Analyze queries with EXPLAIN',
            resourceLabel: 'PostgreSQL: Using EXPLAIN',
            url: 'https://www.postgresql.org/docs/current/using-explain.html',
          },
          {
            title: 'Use window functions',
            resourceLabel: 'PostgreSQL Tutorial: Window functions',
            url: 'https://www.postgresql.org/docs/current/tutorial-window.html',
          },
          {
            title: 'Implement row-level security',
            resourceLabel: 'PostgreSQL: Row security policies',
            url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html',
          },
        ],
      },
    },
  },
  {
    id: 'nodejs',
    language: 'Node.js',
    sourceName: 'Node.js Documentation',
    sourceUrl: 'https://nodejs.org/en/learn',
    keywords: ['node', 'server', 'backend', 'npm', 'javascript'],
    levels: {
      beginner: {
        title: 'Node.js foundations',
        description:
          'Start with the official Node.js learn guides: the runtime, async work, modules, and the CLI.',
        steps: [
          {
            title: 'Introduction to Node.js',
            resourceLabel: 'Node.js: Introduction to Node.js',
            url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
          },
          {
            title: 'Run Node.js scripts from the command line',
            resourceLabel: 'Node.js: Run scripts from the CLI',
            url: 'https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line',
          },
          {
            title: 'Understand the Node.js event loop',
            resourceLabel: 'Node.js: The event loop',
            url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick',
          },
          {
            title: 'Use CommonJS modules and the module API',
            resourceLabel: 'Node.js: Modules API',
            url: 'https://nodejs.org/api/modules.html',
          },
        ],
      },
      intermediate: {
        title: 'Building with Node.js',
        description:
          'Work with the file system, HTTP servers, streams, and events using the Node.js API docs.',
        steps: [
          {
            title: 'Read and write files',
            resourceLabel: 'Node.js: File system API',
            url: 'https://nodejs.org/api/fs.html',
          },
          {
            title: 'Build an HTTP server',
            resourceLabel: 'Node.js: HTTP API',
            url: 'https://nodejs.org/api/http.html',
          },
          {
            title: 'Process data with streams',
            resourceLabel: 'Node.js: Stream API',
            url: 'https://nodejs.org/api/stream.html',
          },
          {
            title: 'Emit and handle events',
            resourceLabel: 'Node.js: Events API',
            url: 'https://nodejs.org/api/events.html',
          },
        ],
      },
      advanced: {
        title: 'Scaling Node.js',
        description:
          'Go beyond a single thread with worker threads, clusters, child processes, and performance hooks.',
        steps: [
          {
            title: 'Use worker threads for CPU-bound work',
            resourceLabel: 'Node.js: Worker threads',
            url: 'https://nodejs.org/api/worker_threads.html',
          },
          {
            title: 'Scale across CPU cores with cluster',
            resourceLabel: 'Node.js: Cluster API',
            url: 'https://nodejs.org/api/cluster.html',
          },
          {
            title: 'Spawn child processes',
            resourceLabel: 'Node.js: Child process API',
            url: 'https://nodejs.org/api/child_process.html',
          },
          {
            title: 'Measure performance',
            resourceLabel: 'Node.js: Performance hooks',
            url: 'https://nodejs.org/api/perf_hooks.html',
          },
        ],
      },
    },
  },
]

function buildOfficialPath(track, level) {
  const template = track.levels[level]
  return {
    templateId: `${track.id}-${level}`,
    trackId: track.id,
    language: track.language,
    level,
    levelLabel: LEVEL_LABELS[level],
    title: template.title,
    description: template.description,
    sourceName: track.sourceName,
    sourceUrl: track.sourceUrl,
    keywords: track.keywords ?? [],
    steps: template.steps.map((step, index) => ({
      position: index,
      title: step.title,
      notes: `Official resource: ${step.resourceLabel}`,
      resource_url: step.url,
      resource_label: step.resourceLabel,
    })),
  }
}

export const OFFICIAL_PATHS = TRACKS.flatMap((track) =>
  PATH_LEVELS.map((level) => buildOfficialPath(track, level.value)),
)

export const OFFICIAL_LANGUAGES = Array.from(
  new Set(OFFICIAL_PATHS.map((path) => path.language)),
).sort((a, b) => a.localeCompare(b))

export const OFFICIAL_TRACK_COUNT = TRACKS.length

export function getOfficialPath(templateId, level) {
  return (
    OFFICIAL_PATHS.find(
      (path) => path.templateId === `${templateId}-${level}`,
    ) ?? null
  )
}

export function getOfficialPathForRow(path) {
  if (!path?.template_id || !path?.template_level) return null
  return getOfficialPath(path.template_id, path.template_level)
}

export function filterOfficialPaths({ query = '', level = '', language = '' } = {}) {
  const term = String(query || '').trim().toLowerCase()
  return OFFICIAL_PATHS.filter((path) => {
    if (level && path.level !== level) return false
    if (language && path.language !== language) return false
    if (!term) return true
    const haystack = [
      path.language,
      path.levelLabel,
      path.title,
      path.description,
      path.sourceName,
      ...path.keywords,
      ...path.steps.map((step) => step.title),
    ]
      .join(' ')
      .toLowerCase()
    return term.split(/\s+/).every((token) => haystack.includes(token))
  })
}
