export type StudyEntry = { date: string; dsa: number; system: number; ai: number };
export type JapaEntry = { date: string; completed: boolean; repetitions: number };
export type TempleVisit = { date: string; name: string };
export type WeeklyReview = { id: string; week: string; career: string; spiritual: string; personal: string };
export type Manifestation = { id: string; status: string; progress: number; fields: Record<string, string | number | boolean> };
export type Quarter = { id: string; theme: string; objective: string; milestones: string[]; progress: number };
export type AppData = {
  version: 1;
  quarters: Quarter[];
  manifestations: Manifestation[];
  studies: StudyEntry[];
  japa: JapaEntry[];
  templeVisits: TempleVisit[];
  shambhaviStart: string;
  weeklyReviews: WeeklyReview[];
  yearEnd: Record<string, string>;
};

export const initialData: AppData = {
  version: 1,
  shambhaviStart: "",
  yearEnd: {},
  studies: [], japa: [], templeVisits: [], weeklyReviews: [],
  quarters: [
    { id: "Q1", theme: "Foundation", objective: "Build the daily engine for engineering excellence.", milestones: ["DSA every day", "System design every day", "Four focused learning hours daily", "Complete an AI course"], progress: 0 },
    { id: "Q2", theme: "Career Breakthrough", objective: "Convert preparation into career opportunities.", milestones: ["Advanced DSA", "In-depth system design", "Mock interviews", "Apply for ₹30 LPA remote roles", "Target Atlassian-like organisations"], progress: 0 },
    { id: "Q3", theme: "AI Mastery", objective: "Move from fundamentals to practical AI systems.", milestones: ["AI fundamentals", "LLMs and embeddings", "Vector databases and RAG", "Agentic and multi-agent systems", "Tool calling and orchestration", "Practical AI projects"], progress: 0 },
    { id: "Q4", theme: "Multi-cloud DevOps", objective: "Engineer and deploy resilient systems across clouds.", milestones: ["AWS, Azure and GCP", "Docker and Kubernetes", "Terraform", "CI/CD", "Monitoring and observability", "Multi-cloud deployment projects"], progress: 0 }
  ],
  manifestations: [
    { id:"job", status:"Not started", progress:0, fields:{applications:0,interviews:0,preparation:"",offer:""} },
    { id:"bike", status:"Not started", progress:0, fields:{planning:"",purchase:""} },
    { id:"home", status:"Not started", progress:0, fields:{planning:false,financial:false,initiation:false,progress:""} },
    { id:"shivanga", status:"Not started", progress:0, fields:{date:"",preparation:""} },
    { id:"japa", status:"Daily practice", progress:0, fields:{weekday:"108",weekend:"1008"} },
    { id:"temple", status:"Weekly practice", progress:0, fields:{name:"",date:""} },
    { id:"shambhavi", status:"Not started", progress:0, fields:{startDate:""} },
    { id:"shoonya", status:"Not started", progress:0, fields:{reminder:false,registered:false,confirmed:false,completed:false} }
  ]
};
