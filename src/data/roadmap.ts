import type { Level, SideTrack } from "@/types/curriculum";

export interface RoadmapModuleMeta {
  id: string;
  number: string;
  title: string;
  slug: string;
  levelId: string;
  description: string;
  plannedLessonCount: number;
}

export const ROADMAP_LEVELS: Level[] = [
  {
    id: "level-1",
    numeral: "LEVEL I",
    category: "FOUNDATION",
    title: "The Building Blocks",
    summary:
      "Master Go's syntax, toolchain, type system, operators, control flow, and functions so you can write clean, idiomatic Go from day one.",
    moduleIds: [
      "01-go-fundamentals",
      "02-operators",
      "03-control-flow-statements",
      "04-functions",
    ],
  },
  {
    id: "level-2",
    numeral: "LEVEL II",
    category: "ENGINEERING",
    title: "Core Data & OOP",
    summary:
      "Understand slices, maps, UTF-8 strings and runes, pointers, structs, Go's composition-first OOP, interfaces, error handling, and modules.",
    moduleIds: [
      "05-data-structures",
      "06-strings-and-runes",
      "07-pointers",
      "08-structs-and-methods",
      "09-oop-concepts",
      "10-interfaces",
      "11-error-handling",
      "12-packages-and-modules",
    ],
  },
  {
    id: "level-3",
    numeral: "LEVEL III",
    category: "CONCURRENCY & SYSTEMS",
    title: "Parallelism, Memory & I/O",
    summary:
      "Build concurrent systems with goroutines, channels, and context; tune memory & GC; handle files, JSON/XML, the standard library, and DSA.",
    moduleIds: [
      "13-concurrency-in-go",
      "14-memory-management-and-gc",
      "15-file-handling",
      "16-json-xml-serialization",
      "17-standard-library",
      "18-dsa-using-go",
    ],
  },
  {
    id: "level-4",
    numeral: "LEVEL IV",
    category: "BACKEND & MICROSERVICES",
    title: "Testing, APIs & Distributed Systems",
    summary:
      "Ship reliable backend services with table-driven tests, HTTP/REST APIs, microservices, gRPC, Redis/Kafka caching & messaging, and security.",
    moduleIds: [
      "19-testing-and-debugging",
      "20-http-and-networking",
      "21-microservices-architecture",
      "22-grpc-development",
      "23-caching-and-messaging",
      "24-security",
    ],
  },
  {
    id: "level-5",
    numeral: "LEVEL V",
    category: "PRODUCTION & ARCHITECTURE",
    title: "Performance, DevOps & Design",
    summary:
      "Profile and optimize hot paths with pprof, containerize and deploy with Docker/Kubernetes, and apply generics, runtime internals, and Clean Architecture.",
    moduleIds: [
      "25-go-performance-optimization",
      "26-devops-and-deployment",
      "27-advanced-go-concepts",
      "28-software-architecture-and-design-patterns",
    ],
  },
];

export const ALL_MODULE_META: RoadmapModuleMeta[] = [
  {
    id: "01-go-fundamentals",
    number: "1.1",
    title: "Go Fundamentals",
    slug: "go-fundamentals",
    levelId: "level-1",
    description:
      "Install Go, configure VS Code, understand packages, variables, constants, zero values, type conversions, and idiomatic naming.",
    plannedLessonCount: 22,
  },
  {
    id: "02-operators",
    number: "1.2",
    title: "Operators",
    slug: "operators",
    levelId: "level-1",
    description:
      "Work with arithmetic, relational, logical, assignment, bitwise, unary operators, inc/dec statements, and operator precedence.",
    plannedLessonCount: 8,
  },
  {
    id: "03-control-flow-statements",
    number: "1.3",
    title: "Control Flow Statements",
    slug: "control-flow-statements",
    levelId: "level-1",
    description:
      "Direct execution with if/else, expression & type switches, Go's unified for loop, break, continue, goto, and defer.",
    plannedLessonCount: 13,
  },
  {
    id: "04-functions",
    number: "1.4",
    title: "Functions",
    slug: "functions",
    levelId: "level-1",
    description:
      "Multiple and named returns, variadic functions, closures, higher-order functions, defer execution order, panic, and recover.",
    plannedLessonCount: 16,
  },
  {
    id: "05-data-structures",
    number: "2.1",
    title: "Data Structures",
    slug: "data-structures",
    levelId: "level-2",
    description:
      "Arrays, slice internals (backing arrays, len/cap, reallocation), and hash maps including nil behavior and iteration.",
    plannedLessonCount: 28,
  },
  {
    id: "06-strings-and-runes",
    number: "2.2",
    title: "Strings and Runes",
    slug: "strings-and-runes",
    levelId: "level-2",
    description:
      "UTF-8 encoding, bytes vs runes, string indexing vs range iteration, and the strings, strconv, and bytes packages.",
    plannedLessonCount: 15,
  },
  {
    id: "07-pointers",
    number: "2.3",
    title: "Pointers",
    slug: "pointers",
    levelId: "level-2",
    description:
      "Address (&) and dereference (*) operators, nil safety, value vs pointer semantics, pointer receivers, new(), and make().",
    plannedLessonCount: 11,
  },
  {
    id: "08-structs-and-methods",
    number: "2.4",
    title: "Structs and Methods",
    slug: "structs-and-methods",
    levelId: "level-2",
    description:
      "Struct composition, embedding, struct tags, method sets, value vs pointer receivers, and constructor patterns.",
    plannedLessonCount: 14,
  },
  {
    id: "09-oop-concepts",
    number: "2.5",
    title: "Object-Oriented Programming Concepts",
    slug: "oop-concepts",
    levelId: "level-2",
    description:
      "How Go models encapsulation, abstraction, polymorphism, dependency injection, and composition over inheritance without classes.",
    plannedLessonCount: 9,
  },
  {
    id: "10-interfaces",
    number: "2.6",
    title: "Interfaces",
    slug: "interfaces",
    levelId: "level-2",
    description:
      "Implicit satisfaction, any, type assertions, type switches, nil interface traps, Stringer, error, and interface segregation.",
    plannedLessonCount: 16,
  },
  {
    id: "11-error-handling",
    number: "2.7",
    title: "Error Handling",
    slug: "error-handling",
    levelId: "level-2",
    description:
      "Errors as values, %w wrapping, errors.Is / errors.As, custom and sentinel errors, propagation, and panic/recover boundaries.",
    plannedLessonCount: 14,
  },
  {
    id: "12-packages-and-modules",
    number: "2.8",
    title: "Packages and Modules",
    slug: "packages-and-modules",
    levelId: "level-2",
    description:
      "Exported identifiers, init() order, go.mod & go.sum, semantic versioning, vendoring, internal packages, and avoiding cycles.",
    plannedLessonCount: 17,
  },
  {
    id: "13-concurrency-in-go",
    number: "3.1",
    title: "Concurrency in Go",
    slug: "concurrency-in-go",
    levelId: "level-3",
    description:
      "Goroutines, WaitGroups, Mutex/RWMutex, race detector, buffered/unbuffered channels, select, worker pools, pipelines, and context.",
    plannedLessonCount: 33,
  },
  {
    id: "14-memory-management-and-gc",
    number: "3.2",
    title: "Memory Management and Garbage Collection",
    slug: "memory-management-and-gc",
    levelId: "level-3",
    description:
      "Stack vs heap, escape analysis, tri-color GC, GOGC and GOMEMLIMIT tuning, leak prevention, and reducing allocations.",
    plannedLessonCount: 13,
  },
  {
    id: "15-file-handling",
    number: "3.3",
    title: "File Handling",
    slug: "file-handling",
    levelId: "level-3",
    description:
      "Create, read, write, append, permissions, directory traversal, buffered I/O, JSON/CSV files, io, os, and bufio.",
    plannedLessonCount: 15,
  },
  {
    id: "16-json-xml-serialization",
    number: "3.4",
    title: "JSON, XML and Serialization",
    slug: "json-xml-serialization",
    levelId: "level-3",
    description:
      "Struct tags, omitempty, custom MarshalJSON/UnmarshalJSON, XML encoding, and binary Gob serialization.",
    plannedLessonCount: 11,
  },
  {
    id: "17-standard-library",
    number: "3.5",
    title: "Standard Library",
    slug: "standard-library",
    levelId: "level-3",
    description:
      "Deep tour of fmt, time, sort, slices, maps, reflect, regexp, net/http, log/slog, testing, database/sql, and crypto.",
    plannedLessonCount: 28,
  },
  {
    id: "18-dsa-using-go",
    number: "3.6",
    title: "Data Structures and Algorithms Using Go",
    slug: "dsa-using-go",
    levelId: "level-3",
    description:
      "Big O, two pointers, sliding window, stacks/queues, trees, heaps, tries, graphs (BFS/DFS/Dijkstra), DP, and Union-Find.",
    plannedLessonCount: 31,
  },
  {
    id: "19-testing-and-debugging",
    number: "4.1",
    title: "Testing and Debugging",
    slug: "testing-and-debugging",
    levelId: "level-4",
    description:
      "Table-driven tests, subtests, coverage, benchmarks, fuzzing, mocking, Delve debugging, race detection, and test profiling.",
    plannedLessonCount: 16,
  },
  {
    id: "20-http-and-networking",
    number: "4.2",
    title: "HTTP and Networking",
    slug: "http-and-networking",
    levelId: "level-4",
    description:
      "net/http servers and clients, routing, middleware, CORS, TLS, WebSockets, TCP/UDP sockets, REST APIs, and rate limiting.",
    plannedLessonCount: 27,
  },
  {
    id: "21-microservices-architecture",
    number: "4.3",
    title: "Microservices Architecture",
    slug: "microservices-architecture",
    levelId: "level-4",
    description:
      "Service discovery, API gateways, event-driven patterns, Saga, circuit breakers, retries, idempotency, and distributed tracing.",
    plannedLessonCount: 20,
  },
  {
    id: "22-grpc-development",
    number: "4.4",
    title: "gRPC Development",
    slug: "grpc-development",
    levelId: "level-4",
    description:
      "Protocol Buffers, unary & streaming RPCs, interceptors, deadlines, metadata, error status codes, and load balancing.",
    plannedLessonCount: 15,
  },
  {
    id: "23-caching-and-messaging",
    number: "4.5",
    title: "Caching and Messaging",
    slug: "caching-and-messaging",
    levelId: "level-4",
    description:
      "Redis, cache-aside & write-through patterns, TTL invalidation, Pub/Sub, RabbitMQ, Kafka, and NATS async pipelines.",
    plannedLessonCount: 14,
  },
  {
    id: "24-security",
    number: "4.6",
    title: "Security",
    slug: "security",
    levelId: "level-4",
    description:
      "SQLi/XSS/CSRF defense, JWT & authn/authz, bcrypt/Argon2 hashing, TLS, secrets management, rate limiting, and OWASP Top 10.",
    plannedLessonCount: 16,
  },
  {
    id: "25-go-performance-optimization",
    number: "5.1",
    title: "Go Performance Optimization",
    slug: "go-performance-optimization",
    levelId: "level-5",
    description:
      "CPU & memory pprof, flame graphs, benchmark-driven tuning, lock contention, goroutine leak hunting, and compiler inlining.",
    plannedLessonCount: 14,
  },
  {
    id: "26-devops-and-deployment",
    number: "5.2",
    title: "DevOps and Deployment",
    slug: "devops-and-deployment",
    levelId: "level-5",
    description:
      "Linux/Bash, Git, multi-stage Docker builds, Kubernetes & Helm, CI/CD pipelines, Prometheus, Grafana, and OpenTelemetry.",
    plannedLessonCount: 23,
  },
  {
    id: "27-advanced-go-concepts",
    number: "5.3",
    title: "Advanced Go Concepts",
    slug: "advanced-go-concepts",
    levelId: "level-5",
    description:
      "Generics & constraints, iterators (iter), reflection, build tags, codegen, unsafe/CGO, GMP scheduler, and the Go memory model.",
    plannedLessonCount: 23,
  },
  {
    id: "28-software-architecture-and-design-patterns",
    number: "5.4",
    title: "Software Architecture and Design Patterns",
    slug: "software-architecture-and-design-patterns",
    levelId: "level-5",
    description:
      "SOLID, Clean & Hexagonal Architecture, DDD, Repository/Service/Factory/Strategy/Functional Options patterns, CQRS, and Event Sourcing.",
    plannedLessonCount: 18,
  },
];

export const SIDE_TRACKS: SideTrack[] = [
  {
    id: "track-vscode",
    title: "Setting up Go in VS Code",
    description:
      "Configure gopls, Delve debugging, format-on-save, and workspace settings for peak Go productivity.",
    badge: "Tooling",
    href: "/learn/go-fundamentals/setting-up-go-in-vs-code",
    icon: "vscode",
  },
  {
    id: "track-cli",
    title: "Go Commands & CLI",
    description:
      "Master go run, go build, go install, go test, and go mod tidy to ship static binaries effortlessly.",
    badge: "Workflow",
    href: "/learn/go-fundamentals/go-commands-go-run-go-build-go-install",
    icon: "terminal",
  },
  {
    id: "track-devops",
    title: "DevOps & Docker/K8s",
    description:
      "Package tiny scratch/distroless multi-stage Docker images and deploy Go services to Kubernetes.",
    badge: "Level V",
    href: "/learn/devops-and-deployment",
    icon: "container",
  },
];
