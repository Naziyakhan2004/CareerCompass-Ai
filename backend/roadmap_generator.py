import re
from typing import Dict, List

# Practical, fresher-friendly learning tasks mapped to canonical skills from analyzer.py
SKILL_TASKS: Dict[str, List[str]] = {
    "Node.js": [
        "Learn Node.js runtime fundamentals, modules, npm scripts, and async/await patterns",
        "Build a backend server in Node.js with routing, middleware, and environment variables",
    ],
    "Express": [
        "Build CRUD REST endpoints in Express with structured controllers and error handling",
        "Add JWT authentication and input validation middleware to an Express API",
    ],
    "REST APIs": [
        "Study REST API principles (HTTP methods, status codes, pagination, and JSON schemas)",
        "Design, document, and test a multi-endpoint REST API using Postman or Swagger",
    ],
    "TypeScript": [
        "Master TypeScript types, interfaces, generics, and strict compiler configuration",
        "Convert an existing JavaScript or React project to TypeScript with typed API responses",
    ],
    "React": [
        "Strengthen React hooks (useState, useEffect, custom hooks) and component state architecture",
        "Build a responsive multi-page React app connected to a live REST API",
    ],
    "Next.js": [
        "Learn Next.js App Router, server vs. client components, and dynamic routing",
        "Build and deploy a full-stack Next.js application with API routes",
    ],
    "Tailwind CSS": [
        "Learn Tailwind utility-first layout patterns (Flexbox, Grid, responsive breakpoints)",
        "Recreate a clean, responsive dashboard UI using Tailwind CSS components",
    ],
    "FastAPI": [
        "Learn FastAPI path/query parameters, Pydantic models, and automatic OpenAPI docs",
        "Build a modular FastAPI backend connected to a relational database",
    ],
    "Django": [
        "Learn Django MTV architecture, ORM models, migrations, and Django REST Framework",
        "Create a full-featured Django backend with admin panel and token authentication",
    ],
    "Flask": [
        "Learn Flask blueprints, routing, request handling, and SQLAlchemy integration",
        "Build a lightweight REST microservice using Flask",
    ],
    "SQL": [
        "Practice core SQL queries: JOINs, GROUP BY, subqueries, and window functions",
        "Design a normalized relational schema (3NF) and write analytical queries on sample datasets",
    ],
    "PostgreSQL": [
        "Set up PostgreSQL, learn indexing, constraints, and transactions using psql/pgAdmin",
        "Connect a backend API to PostgreSQL with persistent CRUD tables",
    ],
    "MySQL": [
        "Practice MySQL schema design, foreign keys, stored procedures, and query optimization",
        "Integrate MySQL with a backend project and verify data persistence",
    ],
    "MongoDB": [
        "Learn MongoDB document modeling, CRUD operations, and aggregation pipelines",
        "Connect MongoDB Atlas to a backend API with schema validation",
    ],
    "DBMS": [
        "Revise DBMS core concepts: normalization, ACID properties, indexing, and concurrency",
        "Solve 20+ interview-style SQL and database schema design problems",
    ],
    "Docker": [
        "Learn Docker fundamentals: images, containers, volumes, and writing clean Dockerfiles",
        "Containerize a full-stack frontend + backend app using Docker Compose",
    ],
    "Kubernetes": [
        "Understand Kubernetes architecture: pods, deployments, services, and ConfigMaps",
        "Deploy a containerized web app locally using Minikube or Kind",
    ],
    "AWS": [
        "Learn core AWS services: IAM, EC2, S3, and RDS on the AWS Free Tier",
        "Host a web application and static assets on AWS with secure IAM policies",
    ],
    "Azure": [
        "Explore Azure App Service, Azure Storage, and Azure SQL fundamentals",
        "Deploy a sample backend API to Azure App Service",
    ],
    "GCP": [
        "Learn Google Cloud Run, Cloud Storage, and IAM basics",
        "Deploy a containerized FastAPI or Node.js service to Cloud Run",
    ],
    "Linux": [
        "Practice essential Linux CLI commands, file permissions, processes, and shell scripting",
        "Configure a virtual Linux environment with SSH, services, and environment variables",
    ],
    "CI/CD": [
        "Learn CI/CD workflows and automate linting + unit tests with GitHub Actions",
        "Set up an automated build-and-deploy pipeline triggered on Git pushes",
    ],
    "Git": [
        "Master Git branching, merging, rebasing, pull requests, and resolving merge conflicts",
        "Maintain clean commit history and feature branches across your portfolio repositories",
    ],
    "Data Structures": [
        "Practice core data structures: arrays, strings, linked lists, stacks, queues, trees, and hash maps",
        "Solve 40+ curated DSA problems focusing on time and space complexity trade-offs",
    ],
    "Algorithms": [
        "Master sorting, binary search, recursion, two pointers, sliding window, and graph traversal",
        "Solve 30+ medium-level algorithmic problems under timed interview conditions",
    ],
    "OOP": [
        "Revise OOP pillars (encapsulation, inheritance, polymorphism, abstraction) and SOLID principles",
        "Refactor an existing project into clean modular classes with clear responsibilities",
    ],
    "System Design": [
        "Learn system design basics: load balancing, caching, databases, and API scaling",
        "Practice low-level and high-level design diagrams for 3 real-world apps (e.g., URL shortener)",
    ],
    "Operating Systems": [
        "Revise OS fundamentals: processes vs. threads, scheduling, deadlocks, and virtual memory",
        "Review top 30 OS technical interview questions with real-world examples",
    ],
    "Computer Networks": [
        "Revise HTTP/HTTPS, TCP/IP, DNS, OSI layers, and REST communication lifecycles",
        "Trace live API requests using browser DevTools and curl to inspect headers and status codes",
    ],
    "Python": [
        "Strengthen Python fundamentals: comprehensions, OOP, virtual environments, and file I/O",
        "Build a modular Python automation or API script with clean error handling",
    ],
    "Java": [
        "Practice Java OOP, Collections Framework, exception handling, and Streams API",
        "Build a small backend service or CLI project in Java using Maven/Gradle",
    ],
    "C++": [
        "Master C++ STL containers, pointers/references, and memory management",
        "Implement common data structures and solve competitive programming problems in C++",
    ],
    "Machine Learning": [
        "Learn supervised vs. unsupervised learning, train/test splits, cross-validation, and evaluation metrics",
        "Train, evaluate, and compare 3 ML models on a real dataset with a documented pipeline",
    ],
    "Deep Learning": [
        "Understand neural networks, backpropagation, activation functions, and CNN/RNN basics",
        "Train a small image or text classification neural network using a public dataset",
    ],
    "NLP": [
        "Learn text preprocessing, tokenization, TF-IDF, named entity recognition, and text similarity",
        "Build an end-to-end NLP feature (resume parser, classifier, or semantic matcher)",
    ],
    "Pandas": [
        "Practice Pandas DataFrames: cleaning missing values, merges, groupby, and pivot tables",
        "Perform an end-to-end Exploratory Data Analysis (EDA) notebook on a real-world CSV dataset",
    ],
    "NumPy": [
        "Learn NumPy arrays, vectorized operations, broadcasting, and basic linear algebra",
        "Optimize a Python data-processing routine using NumPy vectorization",
    ],
    "Scikit-learn": [
        "Master Scikit-learn Pipelines, ColumnTransformer, hyperparameter tuning, and joblib model saving",
        "Build and serialize a reusable Scikit-learn prediction pipeline connected to an API",
    ],
    "TensorFlow": [
        "Learn Keras Sequential/Functional APIs, callbacks, and model evaluation in TensorFlow",
        "Build and export a working TensorFlow model for classification",
    ],
    "PyTorch": [
        "Learn PyTorch tensors, autograd, DataLoaders, and custom nn.Module training loops",
        "Train and evaluate a clean PyTorch model with logged validation accuracy",
    ],
    "Power BI": [
        "Learn Power Query transformations, star-schema data modeling, and core DAX measures",
        "Create an interactive 3-page business dashboard in Power BI with KPI cards and filters",
    ],
    "Tableau": [
        "Learn Tableau calculated fields, filters, joins, and interactive dashboard stories",
        "Publish a polished analytics dashboard to Tableau Public for your portfolio",
    ],
    "Excel": [
        "Master XLOOKUP, Pivot Tables, conditional formatting, and data cleaning formulas in Excel",
        "Build a dynamic KPI tracker spreadsheet from raw sales or operations data",
    ],
    "Data Analysis": [
        "Practice framing business questions, cleaning messy datasets, and interpreting KPI trends",
        "Publish a complete case study report combining SQL/Python findings with clear charts",
    ],
    "Figma": [
        "Learn Figma auto-layout, reusable components, spacing grids, and interactive prototypes",
        "Design a responsive wireframe and UI style guide before coding your next frontend project",
    ],
    "HTML": [
        "Master semantic HTML5 elements, accessible forms, and ARIA landmarks",
        "Audit an existing web page for semantic structure and keyboard accessibility",
    ],
    "CSS": [
        "Strengthen modern CSS Flexbox, Grid, custom properties, and responsive media queries",
        "Build a mobile-first landing page layout without relying on heavy frameworks",
    ],
    "JavaScript": [
        "Master ES6+ syntax, closures, promises, async/await, and DOM manipulation",
        "Build an interactive client-side web app consuming a public JSON API",
    ],
    "GraphQL": [
        "Learn GraphQL schemas, queries, mutations, and resolvers",
        "Build a simple GraphQL endpoint and test queries against structured data",
    ],
    "GitHub": [
        "Learn GitHub pull requests, issue tracking, README documentation, and repository hygiene",
        "Polish your GitHub profile with pinned projects, setup guides, and screenshots",
    ],
}


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "plan"


def _tasks_for_skill(skill: str) -> List[str]:
    for canonical, tasks in SKILL_TASKS.items():
        if canonical.lower() == skill.strip().lower():
            return tasks
    clean_skill = skill.strip()
    return [
        f"Learn core concepts, syntax, and best practices of {clean_skill}",
        f"Build a small hands-on mini-project applying {clean_skill} to a real use case",
    ]


def generate_roadmap(
    target_role: str,
    missing_skills: List[str],
    current_skills: List[str],
) -> Dict:
    """Generates a structured 3-month personalized learning roadmap from actual skill gaps."""
    role_title = target_role.strip() or "Software Engineering Role"

    # Deduplicate missing skills while preserving priority order
    unique_gaps: List[str] = []
    seen = set()
    for skill in missing_skills:
        cleaned = skill.strip()
        if cleaned and cleaned.lower() not in seen:
            seen.add(cleaned.lower())
            unique_gaps.append(cleaned)

    plan_key = _slugify(f"{role_title}-{'-'.join(unique_gaps[:4])}" if unique_gaps else role_title)

    month1_tasks: List[Dict[str, str]] = []
    month2_tasks: List[Dict[str, str]] = []
    month3_tasks: List[Dict[str, str]] = []

    if unique_gaps:
        primary_gaps = unique_gaps[:3]
        secondary_gaps = unique_gaps[3:6]

        # Month 1: Learn fundamentals of top priority missing skills
        for idx, skill in enumerate(primary_gaps, start=1):
            foundation_task = _tasks_for_skill(skill)[0]
            month1_tasks.append(
                {
                    "id": f"{plan_key}-m1-{idx}",
                    "label": foundation_task,
                    "skill": skill,
                }
            )

        # Month 2: Hands-on implementation of primary gaps + secondary gap skills
        m2_idx = 1
        for skill in primary_gaps[:2]:
            applied_task = _tasks_for_skill(skill)[1]
            month2_tasks.append(
                {
                    "id": f"{plan_key}-m2-{m2_idx}",
                    "label": applied_task,
                    "skill": skill,
                }
            )
            m2_idx += 1

        for skill in secondary_gaps:
            task_label = _tasks_for_skill(skill)[0]
            month2_tasks.append(
                {
                    "id": f"{plan_key}-m2-{m2_idx}",
                    "label": task_label,
                    "skill": skill,
                }
            )
            m2_idx += 1

        if len(month2_tasks) < 3:
            existing_hint = ", ".join(current_skills[:3]) if current_skills else "your existing skills"
            month2_tasks.append(
                {
                    "id": f"{plan_key}-m2-{m2_idx}",
                    "label": f"Combine {', '.join(primary_gaps[:2])} with {existing_hint} in a guided mini-project",
                    "skill": primary_gaps[0],
                }
            )

        # Month 3: Capstone project, deployment, resume & interview prep
        gap_summary = ", ".join(unique_gaps[:3])
        month3_tasks = [
            {
                "id": f"{plan_key}-m3-1",
                "label": f"Build and deploy a portfolio capstone project for {role_title} showcasing {gap_summary}",
                "skill": "Portfolio",
            },
            {
                "id": f"{plan_key}-m3-2",
                "label": f"Write clean documentation, unit tests, and measurable outcomes on GitHub for your {role_title} project",
                "skill": "Quality",
            },
            {
                "id": f"{plan_key}-m3-3",
                "label": f"Update your resume with newly built skills and complete 3 mock technical interviews for {role_title}",
                "skill": "Interview Prep",
            },
        ]

        phases = [
            {
                "phase": f"Month 1 — Core Foundations ({', '.join(primary_gaps[:2])})",
                "tasks": month1_tasks,
            },
            {
                "phase": "Month 2 — Applied Practice & Skill Integration",
                "tasks": month2_tasks,
            },
            {
                "phase": "Month 3 — Capstone Project, Deployment & Interviews",
                "tasks": month3_tasks,
            },
        ]
    else:
        # Graceful plan when user already matches all listed skills for the role/JD
        top_existing = ", ".join(current_skills[:3]) if current_skills else "core engineering skills"
        phases = [
            {
                "phase": f"Month 1 — Deepen {role_title} Architecture",
                "tasks": [
                    {
                        "id": f"{plan_key}-m1-1",
                        "label": f"Audit and optimize an existing project using best practices in {top_existing}",
                        "skill": "Architecture",
                    },
                    {
                        "id": f"{plan_key}-m1-2",
                        "label": "Add automated unit and integration tests to improve code reliability",
                        "skill": "Testing",
                    },
                    {
                        "id": f"{plan_key}-m1-3",
                        "label": "Study system design patterns and performance bottlenecks relevant to production apps",
                        "skill": "System Design",
                    },
                ],
            },
            {
                "phase": "Month 2 — Production-Grade Portfolio Build",
                "tasks": [
                    {
                        "id": f"{plan_key}-m2-1",
                        "label": f"Build an end-to-end production-ready project tailored specifically to {role_title}",
                        "skill": "Capstone",
                    },
                    {
                        "id": f"{plan_key}-m2-2",
                        "label": "Deploy the project with CI/CD, live demo link, and clear architecture diagrams",
                        "skill": "Deployment",
                    },
                    {
                        "id": f"{plan_key}-m2-3",
                        "label": "Contribute a meaningful pull request to an open-source repository",
                        "skill": "Open Source",
                    },
                ],
            },
            {
                "phase": "Month 3 — Resume Polish & Interview Readiness",
                "tasks": [
                    {
                        "id": f"{plan_key}-m3-1",
                        "label": "Add quantified impact metrics to all projects on your resume and LinkedIn",
                        "skill": "Resume",
                    },
                    {
                        "id": f"{plan_key}-m3-2",
                        "label": f"Practice timed coding and role-specific technical questions for {role_title}",
                        "skill": "Interviews",
                    },
                    {
                        "id": f"{plan_key}-m3-3",
                        "label": "Apply consistently to target openings and refine answers after every mock interview",
                        "skill": "Job Search",
                    },
                ],
            },
        ]

    total_tasks = sum(len(phase["tasks"]) for phase in phases)

    return {
        "plan_id": plan_key,
        "target_role": role_title,
        "missing_skills": unique_gaps,
        "total_tasks": total_tasks,
        "phases": phases,
    }